import { AnnualExpensesCalculator } from './calculators/AnnualExpensesCalculator';
import { MortgageCalculator } from './calculators/MortgageCalculator';
import { ProfitabilityCalculator } from './calculators/ProfitabilityCalculator';
import { PurchaseCostCalculator } from './calculators/PurchaseCostCalculator';
import { TaxCalculator } from './calculators/TaxCalculator';
import { DEFAULT_TAX_RULES, type TaxRules } from './config/taxRules';
import {
  BracketIrpfProvider,
  RegionTableItpProvider,
  type IrpfRateProvider,
  type ItpRateProvider,
} from './providers';
import type { RentabilityInput, RentabilityResult } from './types';

export interface RentabilityServiceDeps {
  purchase: PurchaseCostCalculator;
  mortgage: MortgageCalculator;
  expenses: AnnualExpensesCalculator;
  tax: TaxCalculator;
  profitability: ProfitabilityCalculator;
}

/** Orchestrates the calculators to produce the full profitability result. */
export class RentabilityService {
  constructor(private readonly deps: RentabilityServiceDeps) {}

  calculate(input: RentabilityInput): RentabilityResult {
    const purchase = this.deps.purchase.calculate(
      input.property,
      input.mortgageCosts,
      input.financing,
    );
    const mortgage = this.deps.mortgage.calculate(purchase.loanAmount, input.financing);
    const expenses = this.deps.expenses.calculate(
      input.rental.monthlyRent,
      input.expenses,
      mortgage.firstYearInterest,
    );
    const tax = this.deps.tax.calculate(
      expenses.annualRent - expenses.total,
      input.income.grossAnnualSalary,
      input.property,
      purchase,
    );
    const scenarios = this.deps.profitability.calculate(purchase, expenses, tax, mortgage);

    return { purchase, mortgage, expenses, tax, scenarios };
  }
}

export interface RentabilityServiceOptions {
  itpProvider?: ItpRateProvider;
  irpfProvider?: IrpfRateProvider;
  taxRules?: TaxRules;
}

/** Domain composition root: creates the service with the default dependencies. */
export function createRentabilityService(
  options: RentabilityServiceOptions = {},
): RentabilityService {
  const itpProvider = options.itpProvider ?? new RegionTableItpProvider();
  const irpfProvider = options.irpfProvider ?? new BracketIrpfProvider();
  const taxRules = options.taxRules ?? DEFAULT_TAX_RULES;

  return new RentabilityService({
    purchase: new PurchaseCostCalculator(itpProvider),
    mortgage: new MortgageCalculator(),
    expenses: new AnnualExpensesCalculator(),
    tax: new TaxCalculator(irpfProvider, taxRules),
    profitability: new ProfitabilityCalculator(),
  });
}
