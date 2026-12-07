/**
 * Types of the profitability calculation domain.
 * Every domain percentage is a fraction (0.1 = 10 %).
 * Every amount is in euros.
 */

export type Period = 'monthly' | 'yearly';

/** Amount entered per month or per year. */
export interface PeriodicAmount {
  amount: number;
  period: Period;
}

export type RentShareMode = 'percent' | 'amount';

/** Expense expressed as a % of the annual rent or as a fixed annual amount. */
export interface RentShareAmount {
  mode: RentShareMode;
  /** Fraction of the annual rent if `mode === 'percent'`, euros/year if `mode === 'amount'`. */
  value: number;
}

export type RateType = 'fixed' | 'variable';

export type RegionId =
  | 'andalucia'
  | 'aragon'
  | 'asturias'
  | 'baleares'
  | 'canarias'
  | 'cantabria'
  | 'castilla-la-mancha'
  | 'castilla-y-leon'
  | 'cataluna'
  | 'ceuta'
  | 'madrid'
  | 'comunidad-valenciana'
  | 'extremadura'
  | 'galicia'
  | 'la-rioja'
  | 'melilla'
  | 'murcia'
  | 'navarra'
  | 'pais-vasco';

export interface Region {
  id: RegionId;
  name: string;
  /** General ITP rate for second-hand homes (fraction). */
  itpRate: number;
  /** Optional note shown to the user (brackets, allowances...). */
  note?: string;
}

export interface PropertyInput {
  price: number;
  region: RegionId;
  /** ITP rate to apply. When `null`, the autonomous community's rate is used. */
  itpRateOverride: number | null;
  notaryFees: number;
  registryFees: number;
  renovation: number;
  agencyFee: number;
}

export interface MortgageCostsInput {
  managementFee: number;
  appraisalFee: number;
  openingFeePaidByBank: boolean;
  openingFee: number;
}

export interface RentalInput {
  monthlyRent: number;
}

export interface AnnualExpensesInput {
  community: PeriodicAmount;
  maintenance: RentShareAmount;
  homeInsurance: PeriodicAmount;
  lifeInsurance: PeriodicAmount;
  defaultInsurance: PeriodicAmount;
  ibi: number;
  vacancy: RentShareAmount;
}

export interface IncomeInput {
  grossAnnualSalary: number;
}

export interface FinancingInput {
  /** Fraction of the purchase price financed by the bank. */
  financedShare: number;
  termYears: number;
  rateType: RateType;
  fixedRate: number;
  spread: number;
  euribor: number;
}

export interface RentabilityInput {
  property: PropertyInput;
  mortgageCosts: MortgageCostsInput;
  rental: RentalInput;
  expenses: AnnualExpensesInput;
  income: IncomeInput;
  financing: FinancingInput;
}

export interface PurchaseCosts {
  /** Purchase price. */
  price: number;
  itpRate: number;
  itpAmount: number;
  /** Price + ITP + notary + registry + renovation + agency. */
  propertyTotal: number;
  /** Paperwork agency + appraisal + opening fee. */
  mortgageCostsTotal: number;
  /** Total entry price (total investment). */
  totalInvestment: number;
  loanAmount: number;
  ownCapital: number;
}

export interface YearlyAmortization {
  year: number;
  interest: number;
  principal: number;
  remaining: number;
}

export interface MortgageSummary {
  annualRate: number;
  monthlyRate: number;
  months: number;
  monthlyPayment: number;
  annualPayment: number;
  totalPaid: number;
  totalInterest: number;
  firstYearInterest: number;
  firstYearPrincipal: number;
  yearly: YearlyAmortization[];
}

export interface AnnualExpenses {
  annualRent: number;
  community: number;
  maintenance: number;
  homeInsurance: number;
  lifeInsurance: number;
  defaultInsurance: number;
  ibi: number;
  mortgageInterest: number;
  vacancy: number;
  total: number;
}

export interface TaxEstimate {
  profitBeforeTax: number;
  marginalRate: number;
  depreciation: number;
  taxableBase: number;
  taxes: number;
  profitAfterTax: number;
}

export interface ScenarioMetrics {
  grossYield: number;
  netYield: number;
  annualCashflow: number;
  monthlyCashflow: number;
  /** `null` when no own capital is invested (division by zero). */
  roce: number | null;
}

export type ScenarioId = 'prudent' | 'optimistic';

export interface RentabilityResult {
  purchase: PurchaseCosts;
  mortgage: MortgageSummary;
  expenses: AnnualExpenses;
  tax: TaxEstimate;
  scenarios: Record<ScenarioId, ScenarioMetrics>;
}
