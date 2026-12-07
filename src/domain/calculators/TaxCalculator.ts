import type { TaxRules } from '../config/taxRules';
import type { IrpfRegimeProvider } from './irpf/IrpfRegime';
import {
  scenarioExpenses,
  scenarioMaintenance,
  scenarioProfitBeforeTax,
  scenarioVacancy,
} from './scenarios';
import type {
  AnnualExpenses,
  FinancingInput,
  PurchaseCosts,
  RentabilityInput,
  ScenarioId,
  TaxEstimate,
} from '../types';

/**
 * Mortgage set-up costs (paperwork agency, appraisal, opening fee) are financing expenses: they
 * are deducted from the rental income spread evenly over the life of the loan.
 */
export function annualFinancingCostsDeduction(
  purchase: Pick<PurchaseCosts, 'loanAmount' | 'mortgageCostsTotal'>,
  financing: Pick<FinancingInput, 'termYears'>,
): number {
  if (purchase.loanAmount <= 0 || financing.termYears <= 0) return 0;
  return purchase.mortgageCostsTotal / financing.termYears;
}

export interface TaxCalculationInput {
  scenario: ScenarioId;
  input: RentabilityInput;
  purchase: PurchaseCosts;
  expenses: AnnualExpenses;
}

/** Estimates the personal income tax (IRPF) caused by the rental income of a scenario. */
export class TaxCalculator {
  constructor(
    private readonly regimes: IrpfRegimeProvider,
    private readonly rules: TaxRules,
  ) {}

  calculate({ scenario, input, purchase, expenses }: TaxCalculationInput): TaxEstimate {
    const { property, income } = input;
    const profitBeforeTax = scenarioProfitBeforeTax(scenario, expenses);
    const constructionShare = property.constructionShare ?? this.rules.defaultConstructionShare;

    const acquisitionCosts =
      purchase.itpAmount + property.notaryFees + property.registryFees + property.agencyFee;
    // Only the building depreciates: the acquisition value (price + purchase costs) is split
    // with the building share of the cadastral value. Renovations are improvements to the
    // building, so they depreciate in full.
    const depreciation =
      this.rules.depreciationRate *
      (constructionShare * (property.price + acquisitionCosts) + property.renovation);

    const financingCostsDeduction = annualFinancingCostsDeduction(purchase, input.financing);
    // Vacancy is rent not collected, not an expense.
    const vacancy = scenarioVacancy(scenario, expenses);
    const operatingExpenses =
      scenarioExpenses(scenario, expenses) - expenses.mortgageInterest - vacancy;

    const regime = this.regimes.getRegime(income.residenceRegion);
    const estimate = regime.rentalTax(income.grossAnnualSalary, {
      grossRent: expenses.annualRent - vacancy,
      operatingExpenses,
      repairs: scenarioMaintenance(scenario, expenses),
      defaultInsurance: expenses.defaultInsurance,
      mortgageInterest: expenses.mortgageInterest,
      financingCosts: financingCostsDeduction,
      depreciation,
    });

    return {
      profitBeforeTax,
      constructionShare,
      depreciation: estimate.depreciation,
      financingCostsDeduction,
      netRentalIncome: estimate.netRentalIncome,
      workTaxableBase: estimate.workTaxableBase,
      marginalRate: estimate.marginalRate,
      taxes: estimate.taxes,
      profitAfterTax: profitBeforeTax - estimate.taxes,
    };
  }
}
