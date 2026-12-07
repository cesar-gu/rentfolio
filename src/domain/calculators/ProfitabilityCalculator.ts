import type {
  AnnualExpenses,
  MortgageSummary,
  PurchaseCosts,
  ScenarioMetrics,
  TaxEstimate,
} from '../types';

/** Expenses caused by how the purchase is financed, not by the property itself. */
function financingExpenses(expenses: AnnualExpenses): number {
  return expenses.mortgageInterest + expenses.lifeInsurance;
}

/** Computes the profitability metrics of a scenario from its tax estimate. */
export class ProfitabilityCalculator {
  calculate(
    purchase: PurchaseCosts,
    expenses: AnnualExpenses,
    mortgage: MortgageSummary,
    tax: TaxEstimate,
  ): ScenarioMetrics {
    // The net yield measures the property itself: no financing costs (neither the annual ones
    // nor the mortgage set-up costs of the investment) and no taxes.
    const operatingIncome = tax.profitBeforeTax + financingExpenses(expenses);
    const annualCashflow = tax.profitAfterTax - mortgage.firstYearPrincipal;

    return {
      grossYield: safeDivide(expenses.annualRent, purchase.totalInvestment) ?? 0,
      netYield: safeDivide(operatingIncome, purchase.propertyTotal) ?? 0,
      operatingIncome,
      tax,
      annualCashflow,
      monthlyCashflow: annualCashflow / 12,
      roce: purchase.ownCapital > 0 ? annualCashflow / purchase.ownCapital : null,
    };
  }
}

function safeDivide(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}
