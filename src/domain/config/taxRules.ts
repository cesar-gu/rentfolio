/**
 * Simplified tax assumptions used to estimate the IRPF on rental income.
 * They are configurable so the model can be tuned without touching the calculators (OCP).
 */
export interface TaxRules {
  /** Annual tax depreciation rate of the property. */
  depreciationRate: number;
  /** Share of the purchase price considered as building (depreciable). */
  constructionShare: number;
  /** Share of the acquisition costs (ITP, notary, registry, agency) that is depreciated. */
  acquisitionCostsShare: number;
  /** Reduction applicable to the net income from residential rentals. */
  rentalIncomeReduction: number;
}

export const DEFAULT_TAX_RULES: TaxRules = {
  depreciationRate: 0.03,
  constructionShare: 0.3,
  acquisitionCostsShare: 0.5,
  rentalIncomeReduction: 0.5,
};
