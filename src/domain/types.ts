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
  /** Optional ITP note shown to the user (brackets, allowances...). */
  note?: string;
  /** Optional note about how the IRPF of residents is approximated. */
  irpfNote?: string;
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
  /**
   * Share of the cadastral value that corresponds to the building (from the IBI receipt).
   * When `null`, the default share of the tax rules is used.
   */
  constructionShare: number | null;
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
  /**
   * Autonomous community where the taxpayer lives: it sets the IRPF scale, which may differ from
   * the region of the property (the one used for the ITP).
   */
  residenceRegion: RegionId;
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
  /** Building share applied to the depreciation (IBI receipt or default). */
  constructionShare: number;
  /** Annual tax depreciation of the building, purchase costs and renovation. */
  depreciation: number;
  /** Mortgage set-up costs deducted this year (spread over the loan term). */
  financingCostsDeduction: number;
  /**
   * Net rental income added to the taxable base: after the residential rental reduction when
   * positive; a negative value lowers the tax on the salary.
   */
  netRentalIncome: number;
  /** Approximate general taxable base from the salary alone. */
  workTaxableBase: number;
  /** Marginal IRPF rate (state + regional) once the rental income is added. */
  marginalRate: number;
  /** Extra IRPF caused by the rental income (negative when a rental loss lowers the IRPF). */
  taxes: number;
  profitAfterTax: number;
}

export interface ScenarioMetrics {
  grossYield: number;
  /**
   * Operating income (no financing costs, no taxes) / property total (price + purchase costs,
   * without mortgage costs): the yield of the property regardless of how it is financed.
   */
  netYield: number;
  /** Annual rent minus operating expenses, before financing costs and taxes. */
  operatingIncome: number;
  tax: TaxEstimate;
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
  scenarios: Record<ScenarioId, ScenarioMetrics>;
}
