/**
 * Pure FP Timestamped Multi-Photo Snagging & Handover Report Generator (Fix 97)
 * Zero I/O imports (AEG-046).
 */
export interface SnaggingPhotoItem {
  id: string;
  room: string;
  note: string;
  severity: 'minor' | 'major' | 'critical';
  capturedAtIso: string;
  photoUri: string;
}

export interface SnaggingReport {
  unitCode: string;
  generatedAtIso: string;
  totalItems: number;
  criticalCount: number;
  items: readonly SnaggingPhotoItem[];
}

export function buildSnaggingReport(
  unitCode: string,
  items: readonly SnaggingPhotoItem[],
  generatedAtIso: string
): SnaggingReport {
  const criticalCount = items.filter((i) => i.severity === 'critical').length;
  return {
    unitCode,
    generatedAtIso,
    totalItems: items.length,
    criticalCount,
    items,
  };
}
