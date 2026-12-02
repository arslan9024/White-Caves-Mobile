import { describe, expect, it } from 'vitest';
import {
  REDACTED_VALUE,
  maskPhoneNumber,
  redactSensitivePropertyFields,
  sanitizeErrorLogPayload,
} from './privacyMask.fp';

describe('privacyMask.fp (AEG-043-P)', () => {
  it('redacts all sensitive fields for public/guest views', () => {
    const masked = redactSensitivePropertyFields(
      {
        doorNumber: 'V-14',
        plotNumber: 'PL-9921',
        sdNumber: 'SD-112',
        municipalityNo: 'MUN-554',
        dewaPremiseNo: 'DEWA-88123',
        ownerPhone: '+971501234567',
      },
      false,
    );

    expect(masked.doorNumber).toBe(REDACTED_VALUE);
    expect(masked.plotNumber).toBe(REDACTED_VALUE);
    expect(masked.sdNumber).toBe(REDACTED_VALUE);
    expect(masked.municipalityNo).toBe(REDACTED_VALUE);
    expect(masked.dewaPremiseNo).toBe(REDACTED_VALUE);
    expect(masked.ownerPhone).toBe('***-***-4567');
  });

  it('allows authenticated brokers to view unmasked fields', () => {
    const unmasked = redactSensitivePropertyFields(
      {
        doorNumber: 'V-14',
        ownerPhone: '+971501234567',
      },
      true,
    );
    expect(unmasked.doorNumber).toBe('V-14');
    expect(unmasked.ownerPhone).toBe('+971501234567');
  });

  it('sanitizes error log payloads to prevent PII leaks', () => {
    const sanitized = sanitizeErrorLogPayload({
      propertyId: 'dh2-101',
      doorNumber: 'V-14',
      dewaPremiseNo: 'DEWA-88123',
      ownerPhone: '+971501234567',
    });
    expect(sanitized.propertyId).toBe('dh2-101');
    expect(sanitized.doorNumber).toBe(REDACTED_VALUE);
    expect(sanitized.dewaPremiseNo).toBe(REDACTED_VALUE);
    expect(sanitized.ownerPhone).toBe(REDACTED_VALUE);
  });

  it('handles short or missing phone numbers safely', () => {
    expect(maskPhoneNumber(null)).toBe(REDACTED_VALUE);
    expect(maskPhoneNumber('12')).toBe(REDACTED_VALUE);
  });
});
