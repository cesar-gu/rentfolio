import type { YearlyAmortization } from '../types';

/**
 * Equivalent to Excel's PMT function for a French (annuity) loan:
 * constant periodic payment to repay `principal` over `periods` periods at `rate` per period.
 */
export function pmt(rate: number, periods: number, principal: number): number {
  if (periods <= 0 || principal <= 0) return 0;
  if (rate === 0) return principal / periods;
  const factor = Math.pow(1 + rate, periods);
  return (principal * rate * factor) / (factor - 1);
}

export interface AmortizationRow {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  remaining: number;
}

/** Monthly amortisation schedule (French system). */
export function amortizationSchedule(
  monthlyRate: number,
  months: number,
  principal: number,
): AmortizationRow[] {
  const payment = pmt(monthlyRate, months, principal);
  const rows: AmortizationRow[] = [];
  let remaining = principal;

  for (let month = 1; month <= months && remaining > 0; month++) {
    const interest = remaining * monthlyRate;
    const principalPaid = Math.min(payment - interest, remaining);
    remaining = Math.max(0, remaining - principalPaid);
    rows.push({
      month,
      payment: interest + principalPaid,
      interest,
      principal: principalPaid,
      remaining,
    });
  }

  return rows;
}

/** Aggregates a monthly amortisation schedule by year. */
export function aggregateByYear(rows: readonly AmortizationRow[]): YearlyAmortization[] {
  const years: YearlyAmortization[] = [];

  for (const row of rows) {
    const yearIndex = Math.floor((row.month - 1) / 12);
    const current = years[yearIndex] ?? {
      year: yearIndex + 1,
      interest: 0,
      principal: 0,
      remaining: 0,
    };
    current.interest += row.interest;
    current.principal += row.principal;
    current.remaining = row.remaining;
    years[yearIndex] = current;
  }

  return years;
}
