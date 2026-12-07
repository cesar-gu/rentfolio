import { describe, expect, it } from 'vitest';
import {
  BracketIrpfProvider,
  MAX_TERM_YEARS,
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

describe('providers', () => {
  it('gets the marginal IRPF rate by bracket', () => {
    const provider = new BracketIrpfProvider();
    expect(provider.getMarginalRate(0)).toBe(0.19);
    expect(provider.getMarginalRate(12_450)).toBe(0.19);
    expect(provider.getMarginalRate(20_000)).toBe(0.24);
    expect(provider.getMarginalRate(35_200)).toBe(0.3);
    expect(provider.getMarginalRate(45_000)).toBe(0.37);
    expect(provider.getMarginalRate(100_000)).toBe(0.45);
    expect(provider.getMarginalRate(400_000)).toBe(0.47);
  });
  it('gets the ITP by region and fails for an unknown one', () => {
    const provider = new RegionTableItpProvider();
    expect(provider.getRate('madrid')).toBe(0.06);
    expect(() => provider.getRate('atlantida' as never)).toThrow();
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
