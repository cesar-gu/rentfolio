import type {
  AnnualExpenses,
  AnnualExpensesInput,
  PeriodicAmount,
  RentShareAmount,
} from '../types';

export function toAnnual({ amount, period }: PeriodicAmount): number {
  return period === 'monthly' ? amount * 12 : amount;
}

export function resolveRentShare({ mode, value }: RentShareAmount, annualRent: number): number {
  return mode === 'percent' ? annualRent * value : value;
}

/** Computes the annual rent and the estimated annual expenses (including mortgage interest). */
export class AnnualExpensesCalculator {
  calculate(
    monthlyRent: number,
    expenses: AnnualExpensesInput,
    mortgageInterest: number,
  ): AnnualExpenses {
    const annualRent = monthlyRent * 12;

    const breakdown = {
      community: toAnnual(expenses.community),
      maintenance: resolveRentShare(expenses.maintenance, annualRent),
      homeInsurance: toAnnual(expenses.homeInsurance),
      lifeInsurance: toAnnual(expenses.lifeInsurance),
      defaultInsurance: toAnnual(expenses.defaultInsurance),
      ibi: expenses.ibi,
      mortgageInterest,
      vacancy: resolveRentShare(expenses.vacancy, annualRent),
    };

    const total = Object.values(breakdown).reduce((sum, value) => sum + value, 0);

    return { annualRent, ...breakdown, total };
  }
}
