export * from './types';
export * from './draft';
export * from './formSections';
export * from './providers';
export { createRentabilityService, RentabilityService } from './RentabilityService';
export { DEFAULT_TAX_RULES, type TaxRules } from './config/taxRules';
export { REGIONS, findRegion, isRegionId } from './data/regions';
export { IRPF_BRACKETS_2026, type IrpfBracket } from './data/irpfBrackets';
export { pmt, amortizationSchedule, aggregateByYear } from './finance/amortization';
