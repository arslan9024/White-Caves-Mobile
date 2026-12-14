import { describe, expect, it } from 'vitest';
import {
  buildLindaFollowUpPayload,
  createOfflineViewingRecord,
  deduplicateViewingQueue,
  maskPhoneNumber,
  sanitizeViewingNotes,
  transitionViewingSyncStatus,
} from './fieldCompanion.fp';

describe('fieldCompanion.fp', () => {
  it('masks phone numbers and strips unit/door/plot numbers per AEG-043-P', () => {
    expect(maskPhoneNumber('+971 50 123 4567')).toBe('+971*******67');
    expect(maskPhoneNumber('12')).toBe('***');

    const sanitized = sanitizeViewingNotes(
      'Client liked Villa 14B and Unit #A204; owner called from +971 55 999 8888 or owner@example.com',
    );
    expect(sanitized).not.toContain('14B');
    expect(sanitized).not.toContain('A204');
    expect(sanitized).not.toContain('999 8888');
    expect(sanitized).not.toContain('owner@example.com');
    expect(sanitized).toContain('[UNIT MASKED]');
    expect(sanitized).toContain('[CONTACT MASKED]');
    expect(sanitized).toContain('[EMAIL MASKED]');
  });

  it('creates validated offline viewing records with deterministic idempotency keys', () => {
    const now = '2026-12-15T10:30:00.000Z';
    const record = createOfflineViewingRecord(
      {
        cluster: 'Pacifica',
        propertyType: 'Townhouse (3BR)',
        budgetTier: 'AED 1.2M - 1.8M',
        outcome: 'HIGH_INTEREST',
        clientName: 'Tariq Al Mansoor',
        clientPhone: '+971 50 123 4567',
        notes: 'Liked corner plot 42 near park',
      },
      now,
    );

    expect(record.privacyMaskedCommunity).toBe('DAMAC Hills 2 — Pacifica');
    expect(record.maskedPhone).toBe('+971*******67');
    expect(record.sanitizedNotes).not.toContain('42');
    expect(record.syncStatus).toBe('PENDING_SYNC');
    expect(record.idempotencyKey).toMatch(/^vw_[0-9a-f]{8}$/);
  });

  it('enforces valid offline queue state transitions and deduplication', () => {
    const base = createOfflineViewingRecord(
      {
        cluster: 'Zinnia',
        propertyType: 'Villa (4BR)',
        budgetTier: 'AED 1.8M - 2.5M',
        outcome: 'OFFER_READY',
        clientName: 'Sara Khan',
        clientPhone: '+971 52 765 4321',
      },
      '2026-12-15T10:30:00.000Z',
    );

    const syncing = transitionViewingSyncStatus(
      base,
      'SYNCING',
      '2026-12-15T10:31:00.000Z',
    );
    const failed = transitionViewingSyncStatus(
      syncing,
      'FAILED',
      '2026-12-15T10:31:05.000Z',
      'Timeout',
    );
    expect(failed.retryCount).toBe(1);
    expect(failed.lastError).toBe('Timeout');

    const retrying = transitionViewingSyncStatus(
      failed,
      'SYNCING',
      '2026-12-15T10:32:00.000Z',
    );
    const synced = transitionViewingSyncStatus(
      retrying,
      'SYNCED',
      '2026-12-15T10:32:02.000Z',
    );
    expect(synced.syncStatus).toBe('SYNCED');

    expect(() => transitionViewingSyncStatus(base, 'SYNCED')).toThrow();

    const deduped = deduplicateViewingQueue([base, synced]);
    expect(deduped).toHaveLength(1);
    expect(deduped[0].syncStatus).toBe('SYNCED');
  });

  it('formats compliant WhatsApp Linda follow-up payloads with wa.me fallback', () => {
    const record = createOfflineViewingRecord(
      {
        cluster: 'Albizia',
        propertyType: 'Townhouse (3BR)',
        budgetTier: 'Rent: AED 95K - 140K/yr',
        outcome: 'FOLLOW_UP_NEEDED',
        clientName: 'Omar Haddad',
        clientPhone: '+971 55 111 2233',
      },
      '2026-12-15T11:00:00.000Z',
    );

    const payload = buildLindaFollowUpPayload(record, '+971 55 111 2233');
    expect(payload.idempotencyKey).toBe(`linda_${record.idempotencyKey}`);
    expect(payload.messageBody).toContain('Hi Omar, this is Linda from White Caves Real Estate.');
    expect(payload.messageBody).toContain('DAMAC Hills 2 — Albizia');
    expect(payload.waMeDeepLink).toMatch(/^https:\/\/wa\.me\/971551112233\?text=/);
  });
});
