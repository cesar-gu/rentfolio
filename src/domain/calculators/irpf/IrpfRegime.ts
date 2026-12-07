import type { RegionId } from '../../types';

/** Rental figures of a scenario that each IRPF regime treats differently. */
export interface RentalIncomeFacts {
  /** Rent actually collected (annual rent minus vacancy periods). */
  grossRent: number;
  /** Community, maintenance, insurances and IBI. */
  operatingExpenses: number;
  /** Repair and conservation part of the operating expenses (maintenance). */
  repairs: number;
  /** Rent default insurance premium (part of the operating expenses). */
  defaultInsurance: number;
  mortgageInterest: number;
  /** Mortgage set-up costs deductible this year. */
  financingCosts: number;
  /** Tax depreciation of the building, purchase costs and renovation. */
  depreciation: number;
}

export interface RentalTaxResult {
  /** Depreciation actually deducted (some regimes do not allow it). */
  depreciation: number;
  /** Net rental income that is taxed (negative when a loss lowers the general base). */
  netRentalIncome: number;
  /** Approximate general taxable base from the salary alone. */
  workTaxableBase: number;
  /** Marginal rate applied to the last euro of rental income. */
  marginalRate: number;
  /** Extra IRPF caused by the rental income (negative when it lowers the IRPF). */
  taxes: number;
}

/** IRPF rules of a territory (common regime or a foral one). */
export interface IrpfRegime {
  /** Marginal rate of the salary alone. */
  salaryMarginalRate(grossAnnualSalary: number): number;
  /** IRPF caused by adding the rental income to the salary. */
  rentalTax(grossAnnualSalary: number, rental: RentalIncomeFacts): RentalTaxResult;
}

/** Provides the IRPF regime of the taxpayer's autonomous community of residence. */
export interface IrpfRegimeProvider {
  getRegime(residenceRegion: RegionId): IrpfRegime;
}

/** Employee social security contributions (capped at the maximum contribution base). */
export function socialSecurityContributions(
  grossAnnualSalary: number,
  rules: { socialSecurityRate: number; maxAnnualContributionBase: number },
): number {
  return Math.min(grossAnnualSalary, rules.maxAnnualContributionBase) * rules.socialSecurityRate;
}
