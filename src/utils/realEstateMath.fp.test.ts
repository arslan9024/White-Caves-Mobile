import { describe, expect, it } from 'vitest';
import {
  calculatePurchaseBreakdown,
  calculateRentalYield,
  generatePdcSchedule,
} from './realEstateMath.fp';

describe('realEstateMath.fp', () => {
  it('computes Dubai DLD 4% fee, 2% agency commission, and 5% FTA VAT', () => {
    const result = calculatePurchaseBreakdown(1_000_000, 0.02);
    expect(result.dldFeeAed).toBe(40_000);
    expect(result.agencyCommissionAed).toBe(20_000);
    expect(result.agencyVatAed).toBe(1_000);
    expect(result.totalClosingCostAed).toBe(61_000);
    expect(result.grandTotalAed).toBe(1_061_000);
  });

  it('computes gross and net rental yield', () => {
    const result = calculateRentalYield(1_000_000, 80_000, 5_000);
    expect(result.grossYieldPercent).toBe(8);
    expect(result.netYieldPercent).toBe(7.5);
    expect(result.annualNetIncomeAed).toBe(75_000);
  });

  it('handles zero property price safely', () => {
    const result = calculateRentalYield(0, 80_000, 5_000);
    expect(result.grossYieldPercent).toBe(0);
    expect(result.netYieldPercent).toBe(0);
  });

  it('generates 1-12 PDC cheque installment schedules summing to annual rent', () => {
    const schedule = generatePdcSchedule(100_000, 4);
    expect(schedule).toHaveLength(4);
    expect(schedule.reduce((acc, item) => acc + item.amountAed, 0)).toBe(100_000);
  });
});
