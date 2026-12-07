import { describe, expect, it } from 'vitest';
import {
  BasqueIrpfRegime,
  CommonIrpfRegime,
  DEFAULT_WORK_INCOME_RULES,
  GROSS_SALARY_RULES,
  MAX_TERM_YEARS,
  NavarreIrpfRegime,
  RegionalIrpfRegimeProvider,
  STATE_IRPF_SCALE,
  UniformIrpfRegimeProvider,
  commonRegimeScale,
  type RentalIncomeFacts,
  annualFinancingCostsDeduction,
  combineScales,
  marginalRateAt,
  taxFromScale,
  RegionTableItpProvider,
  aggregateByYear,
  amortizationSchedule,
  completion,
  createDefaultDraft,
  draftAnnualRent,
  draftRentShareAnnual,
  financingFields,
  findRegion,
  hasFinancing,
  REGIONS,
  isRegionId,
  isSectionComplete,
  pmt,
  requiredFields,
  sectionsCompletion,
  validateDraft,
  type CalculatorDraft,
} from '@/domain';
import { MortgageCalculator } from '@/domain/calculators/MortgageCalculator';
import { resolveRentShare, toAnnual } from '@/domain/calculators/AnnualExpensesCalculator';

describe('pmt', () => {
  it('matches Excel PMT', () => {
    // Value of cell Hipoteca!B14 in the original spreadsheet.
    expect(pmt(0.00896 / 12, 360, 77_400)).toBeCloseTo(245.2687599262409, 9);
    expect(pmt(0.03 / 12, 300, 150_000)).toBeCloseTo(711.32, 2);
  });
  it('splits linearly with zero interest', () => {
    expect(pmt(0, 120, 12_000)).toBe(100);
  });
  it('returns 0 without principal or periods', () => {
    expect(pmt(0.01, 0, 1000)).toBe(0);
    expect(pmt(0.01, 12, 0)).toBe(0);
  });
});

describe('amortizationSchedule', () => {
  const rows = amortizationSchedule(0.03 / 12, 120, 50_000);
  it('pays off the loan at the end of the term', () => {
    expect(rows).toHaveLength(120);
    expect(rows.at(-1)?.remaining).toBeCloseTo(0, 6);
    expect(rows.reduce((sum, row) => sum + row.principal, 0)).toBeCloseTo(50_000, 6);
  });
  it('aggregates by year', () => {
    const years = aggregateByYear(rows);
    expect(years).toHaveLength(10);
    expect(years[0]?.year).toBe(1);
    expect(years[9]?.remaining).toBeCloseTo(0, 6);
  });
});

describe('MortgageCalculator', () => {
  it('uses the fixed rate when applicable', () => {
    const summary = new MortgageCalculator().calculate(100_000, {
      financedShare: 0.8,
      termYears: 25,
      rateType: 'fixed',
      fixedRate: 0.03,
      spread: 0.01,
      euribor: 0.02,
    });
    expect(summary.annualRate).toBe(0.03);
    expect(summary.monthlyPayment).toBeCloseTo(474.21, 2);
  });
});

describe('expenses', () => {
  it('converts monthly amounts to annual', () => {
    expect(toAnnual({ amount: 50, period: 'monthly' })).toBe(600);
    expect(toAnnual({ amount: 600, period: 'yearly' })).toBe(600);
  });
  it('resolves rent percentages or fixed amounts', () => {
    expect(resolveRentShare({ mode: 'percent', value: 0.1 }, 9_300)).toBeCloseTo(930, 6);
    expect(resolveRentShare({ mode: 'amount', value: 500 }, 9_300)).toBe(500);
  });
});

describe('IRPF scales', () => {
  const scale = [
    { from: 0, rate: 0.1 },
    { from: 10_000, rate: 0.2 },
    { from: 20_000, rate: 0.3 },
  ];

  it('gets the marginal rate of a base', () => {
    expect(marginalRateAt(scale, 0)).toBe(0.1);
    expect(marginalRateAt(scale, 9_999)).toBe(0.1);
    expect(marginalRateAt(scale, 10_000)).toBe(0.2);
    expect(marginalRateAt(scale, 50_000)).toBe(0.3);
  });

  it('applies the scale progressively', () => {
    expect(taxFromScale(scale, 0)).toBe(0);
    expect(taxFromScale(scale, 5_000)).toBeCloseTo(500, 6);
    expect(taxFromScale(scale, 25_000)).toBeCloseTo(1_000 + 2_000 + 1_500, 6);
  });

  it('adds two scales with different bounds', () => {
    const combined = combineScales(scale, [
      { from: 0, rate: 0.05 },
      { from: 15_000, rate: 0.1 },
    ]);
    expect(combined.map((b) => b.from)).toEqual([0, 10_000, 15_000, 20_000]);
    expect(combined.map((b) => b.rate)).toEqual([
      expect.closeTo(0.15),
      expect.closeTo(0.25),
      expect.closeTo(0.3),
      expect.closeTo(0.4),
    ]);
  });
});

describe('providers', () => {
  it('combines the state and regional IRPF scales', () => {
    expect(marginalRateAt(commonRegimeScale('madrid'), 0)).toBeCloseTo(0.18, 10);
    expect(marginalRateAt(commonRegimeScale('madrid'), 40_000)).toBeCloseTo(0.359, 10);
    expect(marginalRateAt(commonRegimeScale('cataluna'), 40_000)).toBeCloseTo(0.375, 10);
    expect(marginalRateAt(commonRegimeScale('cataluna'), 400_000)).toBeCloseTo(0.5, 10);
    expect(marginalRateAt(commonRegimeScale('ceuta'), 0)).toBeCloseTo(0.19 * 0.4, 10);
  });

  it('picks the IRPF regime of every autonomous community', () => {
    const provider = new RegionalIrpfRegimeProvider();
    expect(provider.getRegime('pais-vasco')).toBeInstanceOf(BasqueIrpfRegime);
    expect(provider.getRegime('navarra')).toBeInstanceOf(NavarreIrpfRegime);
    for (const region of REGIONS) {
      expect(provider.getRegime(region.id).salaryMarginalRate(45_000)).toBeGreaterThan(0);
    }
  });

  it('can use a single regime for every region', () => {
    const regime = new CommonIrpfRegime(STATE_IRPF_SCALE, GROSS_SALARY_RULES, 0.5);
    expect(new UniformIrpfRegimeProvider(regime).getRegime()).toBe(regime);
  });

  it('gets the ITP by region and fails for an unknown one', () => {
    const provider = new RegionTableItpProvider();
    expect(provider.getRate('madrid')).toBe(0.06);
    expect(() => provider.getRate('atlantida' as never)).toThrow();
  });
});

const rental = (overrides: Partial<RentalIncomeFacts> = {}): RentalIncomeFacts => ({
  grossRent: 10_000,
  operatingExpenses: 2_000,
  repairs: 500,
  defaultInsurance: 400,
  mortgageInterest: 1_000,
  financingCosts: 100,
  depreciation: 900,
  ...overrides,
});

describe('CommonIrpfRegime', () => {
  const scale = commonRegimeScale('madrid');
  const regime = new CommonIrpfRegime(scale, DEFAULT_WORK_INCOME_RULES, 0.5);

  it('approximates the taxable base of a salary', () => {
    expect(regime.workTaxableBase(0)).toBe(0);
    // 45,000 − 6.5 % social security − 2,000 other expenses
    expect(regime.workTaxableBase(45_000)).toBeCloseTo(40_075, 6);
    // Contributions are capped at the maximum base.
    expect(regime.workTaxableBase(100_000)).toBeCloseTo(100_000 - 61_214.4 * 0.065 - 2_000, 6);
  });

  it('applies the work income reduction to low salaries', () => {
    // 15,000 − 975 social security = 14,025 net → 7,302 reduction
    expect(regime.workTaxableBase(15_000)).toBeCloseTo(14_025 - 2_000 - 7_302, 6);
    // Without the reduction when other income exceeds 6,500 €
    expect(regime.workTaxableBase(15_000, 7_000)).toBeCloseTo(14_025 - 2_000, 6);
    expect(regime.workTaxableBase(3_000)).toBe(0);
  });

  it('computes the marginal rate of the salary with the regional scale', () => {
    expect(regime.salaryMarginalRate(45_000)).toBeCloseTo(0.359, 10);
    expect(regime.salaryMarginalRate(0)).toBeCloseTo(0.18, 10);
  });

  it('taxes the reduced rental income as a difference of quotas', () => {
    const result = regime.rentalTax(45_000, rental());
    // 10,000 − 2,000 − 1,000 − 100 − 900 = 6,000 net → 3,000 after the 50 % reduction
    expect(result.netRentalIncome).toBeCloseTo(3_000, 6);
    expect(result.taxes).toBeCloseTo(
      taxFromScale(scale, 40_075 + 3_000) - taxFromScale(scale, 40_075),
      6,
    );
    expect(result.marginalRate).toBeCloseTo(0.359, 10);
  });

  it('measures the 6,500 € other income limit before the rental reduction', () => {
    // 15,000 salary: 6,000 € of net rental income (≤ 6,500 €) keeps the reduction...
    const kept = regime.rentalTax(15_000, rental());
    // ...but 8,000 net rental income removes it, although only 4,000 are taxed.
    const lost = regime.rentalTax(15_000, rental({ grossRent: 12_000 }));
    expect(lost.netRentalIncome).toBeCloseTo(4_000, 6);
    expect(lost.taxes - kept.taxes).toBeGreaterThan(1_000 * 0.18);
  });
});

describe('BasqueIrpfRegime', () => {
  const regime = new RegionalIrpfRegimeProvider().getRegime('pais-vasco') as BasqueIrpfRegime;

  it('applies the work income bonificación', () => {
    // 15,000 − 975 social security = 14,025 ≤ 14,800 → 8,000 bonificación
    expect(regime.workTaxableBase(15_000)).toBeCloseTo(14_025 - 8_000, 6);
    // 3,000 € when other income exceeds 7,500 €
    expect(regime.workTaxableBase(15_000, 8_000)).toBeCloseTo(14_025 - 3_000, 6);
  });

  it('taxes housing rentals in the savings base without depreciation', () => {
    const result = regime.rentalTax(45_000, rental());
    // 70 % of 10,000 − 1,000 interest − 100 set-up costs − 300 insurance (capped)
    expect(result.depreciation).toBe(0);
    expect(result.netRentalIncome).toBeCloseTo(5_600, 6);
    expect(result.taxes).toBeCloseTo(5_600 * 0.19, 6);
    expect(result.marginalRate).toBe(0.19);
  });

  it('never produces a negative rental income', () => {
    expect(regime.rentalTax(45_000, rental({ mortgageInterest: 20_000 })).taxes).toBe(0);
  });
});

describe('NavarreIrpfRegime', () => {
  const regime = new RegionalIrpfRegimeProvider().getRegime('navarra') as NavarreIrpfRegime;

  it('deducts only social security from the salary', () => {
    expect(regime.workTaxableBase(45_000)).toBeCloseTo(42_075, 6);
  });

  it('taxes rentals in the general base without reduction nor losses', () => {
    const result = regime.rentalTax(45_000, rental());
    // 10,000 − 2,000 − 1,000 − 100 (depreciation not deducted)
    expect(result.netRentalIncome).toBeCloseTo(6_900, 6);
    // 42,075 + 6,900 = 48,975 → 36.5 % bracket
    expect(result.marginalRate).toBe(0.365);
    expect(regime.rentalTax(45_000, rental({ grossRent: 1_000 })).netRentalIncome).toBe(0);
  });
});

describe('annualFinancingCostsDeduction', () => {
  it('spreads the mortgage set-up costs over the loan term', () => {
    expect(
      annualFinancingCostsDeduction(
        { loanAmount: 100_000, mortgageCostsTotal: 600 },
        { termYears: 30 },
      ),
    ).toBe(20);
    expect(
      annualFinancingCostsDeduction({ loanAmount: 0, mortgageCostsTotal: 600 }, { termYears: 30 }),
    ).toBe(0);
  });
});

describe('validateDraft', () => {
  const complete = (): CalculatorDraft => ({
    ...createDefaultDraft(),
    price: 150_000,
    region: 'madrid',
    monthlyRent: 900,
    grossSalary: 40_000,
    rateType: 'variable',
    spreadPercent: 0.8,
    euriborPercent: 2.2,
  });

  it('flags the minimum fields as required', () => {
    const result = validateDraft(createDefaultDraft());
    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors)).toEqual(
      expect.arrayContaining(['price', 'region', 'monthlyRent', 'fixedRatePercent']),
    );
  });

  it('defaults to a fixed-rate mortgage', () => {
    expect(createDefaultDraft().rateType).toBe('fixed');
  });

  it('treats the gross salary as optional', () => {
    const result = validateDraft({ ...complete(), grossSalary: null });
    expect(result.valid).toBe(true);
    if (!result.valid) return;
    expect(result.input.income.grossAnnualSalary).toBe(0);
  });

  it('converts percentages to fractions', () => {
    const result = validateDraft(complete());
    expect(result.valid).toBe(true);
    if (!result.valid) return;
    expect(result.input.financing.financedShare).toBe(0.8);
    expect(result.input.financing.euribor).toBeCloseTo(0.022, 10);
    expect(result.input.expenses.maintenance).toEqual({ mode: 'percent', value: 0.1 });
    expect(result.input.property.itpRateOverride).toBeNull();
    expect(result.input.property.constructionShare).toBeNull();
  });

  it('converts and validates the building share of the IBI receipt', () => {
    const ok = validateDraft({ ...complete(), constructionPercent: 42 });
    expect(ok.valid).toBe(true);
    if (ok.valid) expect(ok.input.property.constructionShare).toBeCloseTo(0.42, 10);
    expect(
      validateDraft({ ...complete(), constructionPercent: 120 }).errors.constructionPercent,
    ).toBeDefined();
  });

  it('requires the fixed rate for fixed-rate mortgages', () => {
    const result = validateDraft({ ...complete(), rateType: 'fixed' });
    expect(result.errors.fixedRatePercent).toBeDefined();
  });

  it('does not require mortgage terms without financing', () => {
    const result = validateDraft({
      ...complete(),
      financedPercent: 0,
      spreadPercent: null,
      termYears: null,
    });
    expect(result.valid).toBe(true);
  });

  it('rejects out-of-range values', () => {
    const result = validateDraft({
      ...complete(),
      termYears: MAX_TERM_YEARS + 1,
      financedPercent: 120,
      price: -1,
      maintenance: { mode: 'percent', value: 150 },
    });
    expect(result.errors.termYears).toBeDefined();
    expect(result.errors.financedPercent).toBeDefined();
    expect(result.errors.price).toBeDefined();
    expect(result.errors.maintenance).toBeDefined();
  });

  it('computes the required-field progress', () => {
    expect(completion(createDefaultDraft())).toBeCloseTo(2 / 6, 6);
    expect(completion(complete())).toBe(1);
  });
});

describe('draft helpers', () => {
  it('detects financing and its fields by rate type', () => {
    const draft = createDefaultDraft();
    expect(hasFinancing(draft)).toBe(true);
    expect(financingFields(draft)).toEqual(['termYears', 'fixedRatePercent']);
    expect(requiredFields(draft)).toContain('fixedRatePercent');
    draft.rateType = 'variable';
    expect(financingFields(draft)).toEqual(['termYears', 'spreadPercent', 'euriborPercent']);
    draft.financedPercent = 0;
    expect(hasFinancing(draft)).toBe(false);
    expect(financingFields(draft)).toEqual([]);
  });

  it('computes the annual rent and %rent/€ expenses', () => {
    const draft = createDefaultDraft();
    expect(draftAnnualRent(draft)).toBeNull();
    draft.monthlyRent = 800;
    expect(draftAnnualRent(draft)).toBe(9_600);
    expect(draftRentShareAnnual({ mode: 'percent', value: 10 }, 9_600)).toBeCloseTo(960, 6);
    expect(draftRentShareAnnual({ mode: 'amount', value: 250 }, 9_600)).toBe(250);
    expect(draftRentShareAnnual({ mode: 'percent', value: null }, 9_600)).toBeNull();
    expect(draftRentShareAnnual({ mode: 'percent', value: 10 }, null)).toBeNull();
  });
});

describe('form sections', () => {
  it('marks a section complete only when its fields are filled and valid', () => {
    const draft = createDefaultDraft();
    expect(isSectionComplete('property', draft, {})).toBe(false);
    draft.price = 100_000;
    draft.region = 'madrid';
    expect(isSectionComplete('property', draft, {})).toBe(true);
    expect(isSectionComplete('property', draft, { price: 'error' })).toBe(false);
  });

  it('ignores mortgage costs without financing', () => {
    const draft = createDefaultDraft();
    expect(sectionsCompletion(draft, {}).mortgageCosts).toBe(false);
    draft.financedPercent = 0;
    const status = sectionsCompletion(draft, {});
    expect(status.mortgageCosts).toBe(true);
    expect(status.financing).toBe(true);
  });
});

describe('regions', () => {
  it('finds and validates autonomous communities', () => {
    expect(findRegion('madrid')?.name).toBe('Comunidad de Madrid');
    expect(findRegion(null)).toBeUndefined();
    expect(findRegion('atlantida')).toBeUndefined();
    expect(isRegionId('cataluna')).toBe(true);
    expect(isRegionId('atlantida')).toBe(false);
    expect(isRegionId(42)).toBe(false);
  });
});
