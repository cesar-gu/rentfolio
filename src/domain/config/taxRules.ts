/**
 * Simplified tax assumptions used to estimate the IRPF on rental income.
 * They are configurable so the model can be tuned without touching the calculators (OCP).
 */
export interface TaxRules {
  /** Annual tax depreciation rate of the building. */
  depreciationRate: number;
  /**
   * Building share of the acquisition value used when the user does not provide the one of the
   * IBI receipt (cadastral value of the building / total cadastral value).
   */
  defaultConstructionShare: number;
  /**
   * Reduction of the positive net income from residential rentals in the common regime
   * (art. 23.2 LIRPF): 50 % for leases signed between 26-05-2023 and 01-12-2026. RDL 29/2026
   * sets other rates (60 % for older leases, 15–100 % for newer ones) that are not modelled.
   */
  rentalIncomeReduction: number;
}

export const DEFAULT_TAX_RULES: TaxRules = {
  depreciationRate: 0.03,
  defaultConstructionShare: 0.3,
  rentalIncomeReduction: 0.5,
};
