import { aggregateByYear, amortizationSchedule, pmt } from '../finance/amortization';
import type { FinancingInput, MortgageSummary } from '../types';

/** Computes the payment and amortisation summary of a fixed or variable rate mortgage. */
export class MortgageCalculator {
  calculate(loanAmount: number, financing: FinancingInput): MortgageSummary {
    const annualRate =
      financing.rateType === 'variable'
        ? financing.spread + financing.euribor
        : financing.fixedRate;
    const monthlyRate = annualRate / 12;
    const months = Math.round(financing.termYears * 12);

    const schedule = amortizationSchedule(monthlyRate, months, loanAmount);
    const yearly = aggregateByYear(schedule);
    const monthlyPayment = pmt(monthlyRate, months, loanAmount);
    const totalPaid = schedule.reduce((sum, row) => sum + row.payment, 0);
    const firstYear = yearly[0];

    return {
      annualRate,
      monthlyRate,
      months,
      monthlyPayment,
      annualPayment: monthlyPayment * 12,
      totalPaid,
      totalInterest: totalPaid - loanAmount,
      firstYearInterest: firstYear?.interest ?? 0,
      firstYearPrincipal: firstYear?.principal ?? 0,
      yearly,
    };
  }
}
