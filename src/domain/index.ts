export * from './types';
export * from './draft';
export * from './formSections';
export * from './providers';
export { createRentabilityService, RentabilityService } from './RentabilityService';
export { DEFAULT_TAX_RULES, type TaxRules } from './config/taxRules';
export { REGIONS, findRegion, isRegionId } from './data/regions';
export {
  FORAL_IRPF_SCALES,
  IRPF_QUOTA_DEDUCTIONS,
  REGIONAL_IRPF_SCALES,
  STATE_IRPF_SCALE,
  type IrpfBracket,
  type IrpfScale,
} from './data/irpfBrackets';
export {
  DEFAULT_WORK_INCOME_RULES,
  GROSS_SALARY_RULES,
  type WorkIncomeRules,
} from './config/workIncomeRules';
export { CommonIrpfRegime } from './calculators/irpf/CommonIrpfRegime';
export { BasqueIrpfRegime, NavarreIrpfRegime } from './calculators/irpf/ForalIrpfRegimes';
export type {
  IrpfRegime,
  IrpfRegimeProvider,
  RentalIncomeFacts,
  RentalTaxResult,
} from './calculators/irpf/IrpfRegime';
export { BASQUE_IRPF_RULES, NAVARRE_IRPF_RULES } from './data/foralIrpf';
export { annualFinancingCostsDeduction } from './calculators/TaxCalculator';
export { combineScales, marginalRateAt, taxFromScale } from './finance/irpfScale';
export { pmt, amortizationSchedule, aggregateByYear } from './finance/amortization';
