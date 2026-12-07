import type { AnnualExpenses, ScenarioId } from '../types';

export const SCENARIO_IDS: readonly ScenarioId[] = ['prudent', 'optimistic'];

/**
 * Whether the scenario expects maintenance costs and vacancy periods.
 * - Prudent: includes every estimated expense.
 * - Optimistic: assumes no vacancy periods and no maintenance costs.
 */
const EXPECTS_MAINTENANCE_AND_VACANCY: Record<ScenarioId, boolean> = {
  prudent: true,
  optimistic: false,
};

/** Maintenance cost the scenario expects to pay. */
export function scenarioMaintenance(scenario: ScenarioId, expenses: AnnualExpenses): number {
  return EXPECTS_MAINTENANCE_AND_VACANCY[scenario] ? expenses.maintenance : 0;
}

/** Rent the scenario expects to lose to vacancy periods. */
export function scenarioVacancy(scenario: ScenarioId, expenses: AnnualExpenses): number {
  return EXPECTS_MAINTENANCE_AND_VACANCY[scenario] ? expenses.vacancy : 0;
}

/** Annual expenses the scenario expects (mortgage interest and vacancy included). */
export function scenarioExpenses(scenario: ScenarioId, expenses: AnnualExpenses): number {
  return (
    expenses.total -
    (expenses.maintenance - scenarioMaintenance(scenario, expenses)) -
    (expenses.vacancy - scenarioVacancy(scenario, expenses))
  );
}

/** Annual rent minus the annual expenses the scenario expects. */
export function scenarioProfitBeforeTax(scenario: ScenarioId, expenses: AnnualExpenses): number {
  return expenses.annualRent - scenarioExpenses(scenario, expenses);
}
