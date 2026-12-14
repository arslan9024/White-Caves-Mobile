import { describe, expect, it } from 'vitest';
import {
  buildLindaFollowUp,
  createOfflineViewingLog,
  isTrakheesiPermitActive,
} from './fieldCompanion.fp';

describe('fieldCompanion.fp', () => {
  it('creates an offline viewing log and builds a WhatsApp Linda follow-up', () => {
    const log = createOfflineViewingLog({
      propertyId: 'dh2-amargo-102',
      cluster: 'Amargo',
      clientName: 'Sara Ahmed',
      clientPhone: '+971501112233',
      notes: 'Liked garden',
    });

    expect(log.synced).toBe(false);
    expect(log.cluster).toBe('Amargo');

    const followUp = buildLindaFollowUp(log);
    expect(followUp.template).toBe('DH2_VIEWING_FOLLOWUP');
    expect(followUp.recipientPhone).toBe('+971501112233');
  });

  it('validates Trakheesi permit active status', () => {
    const now = new Date('2026-12-15T00:00:00Z');
    expect(isTrakheesiPermitActive('TRK-123', '2027-01-01T00:00:00Z', now)).toBe(true);
    expect(isTrakheesiPermitActive('TRK-123', '2026-12-01T00:00:00Z', now)).toBe(false);
    expect(isTrakheesiPermitActive('', '2027-01-01T00:00:00Z', now)).toBe(false);
  });
});
