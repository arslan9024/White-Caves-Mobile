import { describe, expect, it } from 'vitest';
import { buildSnaggingReport } from './snaggingReport.fp';

describe('snaggingReport.fp', () => {
  it('builds a snagging report with accurate total and critical counts', () => {
    const report = buildSnaggingReport(
      'DH2-V-14',
      [
        {
          id: '1',
          room: 'Kitchen',
          note: 'Minor paint touchup',
          severity: 'minor',
          capturedAtIso: '2026-12-02T10:00:00Z',
          photoUri: 'file://photo1.jpg',
        },
        {
          id: '2',
          room: 'Master Bath',
          note: 'Water leak under sink',
          severity: 'critical',
          capturedAtIso: '2026-12-02T10:05:00Z',
          photoUri: 'file://photo2.jpg',
        },
      ],
      '2026-12-02T10:10:00Z',
    );

    expect(report.unitCode).toBe('DH2-V-14');
    expect(report.totalItems).toBe(2);
    expect(report.criticalCount).toBe(1);
  });
});
