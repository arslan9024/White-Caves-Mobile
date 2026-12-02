/**
 * AEG-043-P Public Privacy Law — Pure Functional Redaction Utilities
 * Never render, cache unencrypted, or log doorNumber, plotNumber, sdNumber,
 * municipalityNo, dewaPremiseNo, or unmasked owner phone numbers in public/guest views.
 */

export interface RawPropertySensitiveFields {
  doorNumber?: string | null;
  plotNumber?: string | null;
  sdNumber?: string | null;
  municipalityNo?: string | null;
  dewaPremiseNo?: string | null;
  ownerPhone?: string | null;
}

export interface MaskedPropertyPublicView {
  doorNumber: string;
  plotNumber: string;
  sdNumber: string;
  municipalityNo: string;
  dewaPremiseNo: string;
  ownerPhone: string;
}

export const REDACTED_VALUE = '[REDACTED_AEG_043_P]';

export function maskPhoneNumber(phone?: string | null): string {
  if (!phone || phone.trim().length < 4) {
    return REDACTED_VALUE;
  }
  const digits = phone.replace(/\s+/g, '');
  const last4 = digits.slice(-4);
  return `***-***-${last4}`;
}

export function redactSensitivePropertyFields(
  raw: RawPropertySensitiveFields,
  isAuthenticatedBroker: boolean,
): MaskedPropertyPublicView {
  if (isAuthenticatedBroker) {
    return {
      doorNumber: raw.doorNumber ?? 'N/A',
      plotNumber: raw.plotNumber ?? 'N/A',
      sdNumber: raw.sdNumber ?? 'N/A',
      municipalityNo: raw.municipalityNo ?? 'N/A',
      dewaPremiseNo: raw.dewaPremiseNo ?? 'N/A',
      ownerPhone: raw.ownerPhone ?? 'N/A',
    };
  }

  return {
    doorNumber: REDACTED_VALUE,
    plotNumber: REDACTED_VALUE,
    sdNumber: REDACTED_VALUE,
    municipalityNo: REDACTED_VALUE,
    dewaPremiseNo: REDACTED_VALUE,
    ownerPhone: maskPhoneNumber(raw.ownerPhone),
  };
}

export function sanitizeErrorLogPayload<T extends Record<string, unknown>>(payload: T): Record<string, unknown> {
  const sensitiveKeys = new Set([
    'doorNumber',
    'plotNumber',
    'sdNumber',
    'municipalityNo',
    'dewaPremiseNo',
    'ownerPhone',
  ]);
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    sanitized[key] = sensitiveKeys.has(key) ? REDACTED_VALUE : value;
  }
  return sanitized;
}
