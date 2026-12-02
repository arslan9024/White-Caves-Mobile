/**
 * Pure Functional Real Estate Math (AEG-046)
 * Dubai DLD 4% transfer fee, agency commission + 5% FTA VAT,
 * rental yield, and 1-12 PDC cheque installment breakdowns.
 */

export interface PurchaseBreakdown {
  propertyPriceAed: number;
  dldFeeAed: number;
  agencyCommissionAed: number;
  agencyVatAed: number;
  totalClosingCostAed: number;
  grandTotalAed: number;
}

export interface PdcChequeInstallment {
  chequeNumber: number;
  amountAed: number;
  dueMonthOffset: number;
}

export interface RentalYieldSummary {
  grossYieldPercent: number;
  netYieldPercent: number;
  annualNetIncomeAed: number;
}

const DLD_TRANSFER_RATE = 0.04;
const FTA_VAT_RATE = 0.05;

export function calculatePurchaseBreakdown(
  propertyPriceAed: number,
  commissionRate = 0.02,
): PurchaseBreakdown {
  const safePrice = Math.max(0, propertyPriceAed);
  const safeRate = Math.max(0, commissionRate);
  const dldFeeAed = Math.round(safePrice * DLD_TRANSFER_RATE);
  const agencyCommissionAed = Math.round(safePrice * safeRate);
  const agencyVatAed = Math.round(agencyCommissionAed * FTA_VAT_RATE);
  const totalClosingCostAed = dldFeeAed + agencyCommissionAed + agencyVatAed;

  return {
    propertyPriceAed: safePrice,
    dldFeeAed,
    agencyCommissionAed,
    agencyVatAed,
    totalClosingCostAed,
    grandTotalAed: safePrice + totalClosingCostAed,
  };
}

export function calculateRentalYield(
  propertyPriceAed: number,
  annualRentAed: number,
  annualServiceChargeAed = 0,
): RentalYieldSummary {
  if (propertyPriceAed <= 0) {
    return { grossYieldPercent: 0, netYieldPercent: 0, annualNetIncomeAed: 0 };
  }
  const annualNetIncomeAed = Math.max(0, annualRentAed - annualServiceChargeAed);
  const grossYieldPercent = Number(((annualRentAed / propertyPriceAed) * 100).toFixed(2));
  const netYieldPercent = Number(((annualNetIncomeAed / propertyPriceAed) * 100).toFixed(2));

  return {
    grossYieldPercent,
    netYieldPercent,
    annualNetIncomeAed,
  };
}

export function generatePdcSchedule(
  annualRentAed: number,
  chequeCount: number,
): PdcChequeInstallment[] {
  const clampedCount = Math.min(12, Math.max(1, Math.floor(chequeCount)));
  const safeRent = Math.max(0, Math.round(annualRentAed));
  const baseAmount = Math.floor(safeRent / clampedCount);
  const remainder = safeRent - baseAmount * clampedCount;
  const intervalMonths = Math.floor(12 / clampedCount);

  return Array.from({ length: clampedCount }, (_, index) => ({
    chequeNumber: index + 1,
    amountAed: index === 0 ? baseAmount + remainder : baseAmount,
    dueMonthOffset: index * intervalMonths,
  }));
}
