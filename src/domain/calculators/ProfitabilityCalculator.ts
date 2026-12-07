import type {
  AnnualExpenses,
  MortgageSummary,
  PurchaseCosts,
  ScenarioId,
  ScenarioMetrics,
  TaxEstimate,
} from '../types';

/**
 * Computes the profitability metrics for each scenario.
 * - Prudent: includes every estimated expense.
 * - Optimistic: assumes no vacancy periods and no maintenance costs.
 */
export class ProfitabilityCalculator {
  calculate(
    purchase: PurchaseCosts,
    expenses: AnnualExpenses,
    tax: TaxEstimate,
    mortgage: MortgageSummary,
  ): Record<ScenarioId, ScenarioMetrics> {
    const avoidableExpenses = expenses.maintenance + expenses.vacancy;

    return {
      prudent: this.scenario(purchase, expenses, tax.profitAfterTax, mortgage, 0),
      optimistic: this.scenario(
        purchase,
        expenses,
        tax.profitAfterTax,
        mortgage,
        avoidableExpenses,
      ),
    };
  }

  private scenario(
    purchase: PurchaseCosts,
    expenses: AnnualExpenses,
    profitAfterTax: number,
    mortgage: MortgageSummary,
    savedExpenses: number,
  ): ScenarioMetrics {
    const netProfit = profitAfterTax + savedExpenses;
    const annualCashflow = netProfit - mortgage.firstYearPrincipal;

    return {
      grossYield: safeDivide(expenses.annualRent, purchase.totalInvestment) ?? 0,
      netYield: safeDivide(netProfit, purchase.totalInvestment) ?? 0,
      annualCashflow,
      monthlyCashflow: annualCashflow / 12,
      roce: purchase.ownCapital > 0 ? annualCashflow / purchase.ownCapital : null,
    };
  }
}

function safeDivide(numerator: number, denominator: number): number | null {
  return denominator === 0 ? null : numerator / denominator;
}
