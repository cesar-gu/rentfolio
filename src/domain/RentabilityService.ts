import { AnnualExpensesCalculator } from './calculators/AnnualExpensesCalculator';
import type { IrpfRegimeProvider } from './calculators/irpf/IrpfRegime';
import { MortgageCalculator } from './calculators/MortgageCalculator';
import { ProfitabilityCalculator } from './calculators/ProfitabilityCalculator';
import { SCENARIO_IDS } from './calculators/scenarios';
import { PurchaseCostCalculator } from './calculators/PurchaseCostCalculator';
import { TaxCalculator } from './calculators/TaxCalculator';
import { DEFAULT_TAX_RULES, type TaxRules } from './config/taxRules';
import { DEFAULT_WORK_INCOME_RULES } from './config/workIncomeRules';
import {
  RegionalIrpfRegimeProvider,
  RegionTableItpProvider,
  type ItpRateProvider,
} from './providers';
import type { RentabilityInput, RentabilityResult, ScenarioId, ScenarioMetrics } from './types';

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
    // Each scenario has a different profit, so its IRPF is estimated separately.
    const scenario = (id: ScenarioId): ScenarioMetrics =>
      this.deps.profitability.calculate(
        purchase,
        expenses,
        mortgage,
        this.deps.tax.calculate({ scenario: id, input, purchase, expenses }),
      );
    const scenarios = Object.fromEntries(SCENARIO_IDS.map((id) => [id, scenario(id)])) as Record<
      ScenarioId,
      ScenarioMetrics
    >;

    return { purchase, mortgage, expenses, scenarios };
  }
}

export interface RentabilityServiceOptions {
  itpProvider?: ItpRateProvider;
  /** Share the provider with the UI so the marginal rate it shows matches the calculation. */
  irpfRegimes?: IrpfRegimeProvider;
  taxRules?: TaxRules;
}

/** Domain composition root: creates the service with the default dependencies. */
export function createRentabilityService(
  options: RentabilityServiceOptions = {},
): RentabilityService {
  const taxRules = options.taxRules ?? DEFAULT_TAX_RULES;
  const irpfRegimes =
    options.irpfRegimes ?? new RegionalIrpfRegimeProvider(DEFAULT_WORK_INCOME_RULES, taxRules);

  return new RentabilityService({
    purchase: new PurchaseCostCalculator(options.itpProvider ?? new RegionTableItpProvider()),
    mortgage: new MortgageCalculator(),
    expenses: new AnnualExpensesCalculator(),
    tax: new TaxCalculator(irpfRegimes, taxRules),
    profitability: new ProfitabilityCalculator(),
  });
}
