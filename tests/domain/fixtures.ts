import type { RentabilityInput } from '@/domain';

/**
 * Reference case taken from the original spreadsheet (sample values).
 * Note: the spreadsheet mistakenly adds the ITP rate (0.04 €) to the property total, so its
 * totals differ from ours by 0.04 €; assertions use a tolerance.
 */
export const excelReferenceInput: RentabilityInput = {
  property: {
    price: 86_000,
    region: 'pais-vasco',
    itpRateOverride: null,
    notaryFees: 500,
    registryFees: 250,
    renovation: 0,
    agencyFee: 3_000,
    constructionShare: null,
  },
  mortgageCosts: {
    managementFee: 300,
    appraisalFee: 200,
    openingFeePaidByBank: true,
    openingFee: 0,
  },
  rental: { monthlyRent: 775 },
  expenses: {
    community: { amount: 50, period: 'monthly' },
    maintenance: { mode: 'percent', value: 0.1 },
    homeInsurance: { amount: 100, period: 'yearly' },
    lifeInsurance: { amount: 150, period: 'yearly' },
    defaultInsurance: { amount: 465, period: 'yearly' },
    ibi: 160,
    vacancy: { mode: 'percent', value: 0.05 },
  },
  income: { grossAnnualSalary: 45_000, residenceRegion: 'pais-vasco' },
  financing: {
    financedShare: 0.9,
    termYears: 30,
    rateType: 'variable',
    fixedRate: 0.02,
    spread: 0.0099,
    euribor: -0.00094,
  },
};
