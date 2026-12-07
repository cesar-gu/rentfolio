import { describe, expect, it } from 'vitest';
import {
  CommonIrpfRegime,
  DEFAULT_TAX_RULES,
  GROSS_SALARY_RULES,
  RegionTableItpProvider,
  UniformIrpfRegimeProvider,
  createRentabilityService,
} from '@/domain';
import { excelReferenceInput } from './fixtures';

/**
 * Tables exactly as in the spreadsheet (a single general IRPF scale applied to the gross salary),
 * so the test does not depend on the updated tax tables.
 */
const service = createRentabilityService({
  itpProvider: new RegionTableItpProvider([
    { id: 'pais-vasco', name: 'País Vasco', itpRate: 0.04 },
  ]),
  irpfRegimes: new UniformIrpfRegimeProvider(
    new CommonIrpfRegime(
      [
        { from: 0, rate: 0.19 },
        { from: 12_450, rate: 0.24 },
        { from: 20_200, rate: 0.3 },
        { from: 35_200, rate: 0.37 },
        { from: 60_000, rate: 0.45 },
      ],
      GROSS_SALARY_RULES,
      DEFAULT_TAX_RULES.rentalIncomeReduction,
    ),
  ),
});

describe('RentabilityService – spreadsheet reference case', () => {
  const result = service.calculate(excelReferenceInput);

  it('computes the purchase costs', () => {
    expect(result.purchase.price).toBe(86_000);
    expect(result.purchase.itpRate).toBe(0.04);
    expect(result.purchase.itpAmount).toBeCloseTo(3_440, 2);
    expect(result.purchase.propertyTotal).toBeCloseTo(93_190, 2);
    expect(result.purchase.mortgageCostsTotal).toBeCloseTo(500, 2);
    expect(result.purchase.totalInvestment).toBeCloseTo(93_690, 2);
    expect(result.purchase.loanAmount).toBeCloseTo(77_400, 2);
    expect(result.purchase.ownCapital).toBeCloseTo(16_290, 2);
  });

  it('computes the mortgage', () => {
    expect(result.mortgage.monthlyPayment).toBeCloseTo(245.2688, 3);
    expect(result.mortgage.annualPayment).toBeCloseTo(2_943.2251, 3);
    expect(result.mortgage.firstYearInterest).toBeCloseTo(684.2421, 3);
    expect(result.mortgage.firstYearPrincipal).toBeCloseTo(2_258.983, 3);
    expect(result.mortgage.totalInterest).toBeCloseTo(10_896.7536, 2);
    expect(result.mortgage.yearly).toHaveLength(30);
  });

  it('computes the annual expenses', () => {
    expect(result.expenses.annualRent).toBe(9_300);
    expect(result.expenses.maintenance).toBeCloseTo(930, 6);
    expect(result.expenses.vacancy).toBeCloseTo(465, 6);
    expect(result.expenses.total).toBeCloseTo(3_554.2421, 3);
  });

  it('estimates the prudent scenario taxes', () => {
    const { tax } = result.scenarios.prudent;
    expect(tax.profitBeforeTax).toBeCloseTo(5_745.7579, 3);
    expect(tax.constructionShare).toBe(0.3);
    // 3 % × 30 % × (86,000 price + 7,190 purchase costs)
    expect(tax.depreciation).toBeCloseTo(838.71, 6);
    // 500 € of mortgage set-up costs over 30 years
    expect(tax.financingCostsDeduction).toBeCloseTo(16.6667, 4);
    expect(tax.netRentalIncome).toBeCloseTo(2_445.1906, 3);
    expect(tax.workTaxableBase).toBe(45_000);
    expect(tax.marginalRate).toBe(0.37);
    expect(tax.taxes).toBeCloseTo(904.7205, 3);
    expect(tax.profitAfterTax).toBeCloseTo(4_841.0374, 3);
  });

  it('computes the prudent scenario metrics', () => {
    const { prudent } = result.scenarios;
    expect(prudent.grossYield).toBeCloseTo(0.099263, 5);
    // Operating income excludes mortgage interest, life insurance and taxes.
    expect(prudent.operatingIncome).toBeCloseTo(6_580, 6);
    // 6,580 / 93,190 property total (mortgage costs excluded)
    expect(prudent.netYield).toBeCloseTo(0.070609, 5);
    expect(prudent.annualCashflow).toBeCloseTo(2_582.05, 1);
    expect(prudent.roce).toBeCloseTo(0.158505, 4);
  });

  it('recomputes the IRPF in the optimistic scenario', () => {
    const { optimistic, prudent } = result.scenarios;
    expect(optimistic.tax.profitBeforeTax).toBeCloseTo(7_140.7579, 3);
    expect(optimistic.tax.taxes).toBeCloseTo(1_162.7955, 3);
    expect(optimistic.tax.taxes).toBeGreaterThan(prudent.tax.taxes);
  });

  it('computes the optimistic scenario metrics', () => {
    const { optimistic } = result.scenarios;
    expect(optimistic.grossYield).toBeCloseTo(0.099263, 5);
    expect(optimistic.operatingIncome).toBeCloseTo(7_975, 6);
    expect(optimistic.netYield).toBeCloseTo(0.085578, 5);
    expect(optimistic.annualCashflow).toBeCloseTo(3_718.98, 1);
    expect(optimistic.roce).toBeCloseTo(0.228298, 4);
  });
});

describe('RentabilityService – edge cases', () => {
  it('supports purchases without financing (ROCE = cashflow / total investment)', () => {
    const result = service.calculate({
      ...excelReferenceInput,
      financing: { ...excelReferenceInput.financing, financedShare: 0 },
    });
    expect(result.purchase.loanAmount).toBe(0);
    expect(result.mortgage.monthlyPayment).toBe(0);
    expect(result.mortgage.firstYearInterest).toBe(0);
    expect(result.scenarios.prudent.roce).toBeCloseTo(
      result.scenarios.prudent.annualCashflow / result.purchase.totalInvestment,
      10,
    );
  });

  it('lets a rental loss lower the IRPF of the salary', () => {
    const result = service.calculate({ ...excelReferenceInput, rental: { monthlyRent: 100 } });
    const { tax } = result.scenarios.prudent;
    // 1,140 collected − 1,595 operating − 684.24 interest − 16.67 set-up costs − 838.71
    expect(tax.netRentalIncome).toBeCloseTo(-1_994.62, 2);
    expect(tax.taxes).toBeCloseTo(tax.netRentalIncome * 0.37, 6);
    expect(tax.profitAfterTax).toBeGreaterThan(tax.profitBeforeTax);
  });

  it('caps interest, financing and repair costs at the gross rent', () => {
    const result = service.calculate({
      ...excelReferenceInput,
      rental: { monthlyRent: 100 },
      expenses: { ...excelReferenceInput.expenses, maintenance: { mode: 'amount', value: 2_000 } },
    });
    const { tax } = result.scenarios.prudent;
    const grossRent = 1_200 - 60;
    const interest = result.mortgage.firstYearInterest;
    const limited = interest + tax.financingCostsDeduction + 2_000;
    const operating = 600 + 2_000 + 100 + 150 + 465 + 160;
    expect(tax.netRentalIncome).toBeCloseTo(
      grossRent -
        operating -
        interest -
        tax.financingCostsDeduction -
        tax.depreciation +
        (limited - grossRent),
      6,
    );
  });

  it('uses the building share of the IBI receipt when provided', () => {
    const result = service.calculate({
      ...excelReferenceInput,
      property: { ...excelReferenceInput.property, constructionShare: 0.5 },
    });
    const { tax } = result.scenarios.prudent;
    expect(tax.constructionShare).toBe(0.5);
    expect(tax.depreciation).toBeCloseTo(0.03 * 0.5 * 93_190, 6);
  });

  it('depreciates the renovation in full', () => {
    const result = service.calculate({
      ...excelReferenceInput,
      property: { ...excelReferenceInput.property, renovation: 10_000 },
    });
    expect(result.scenarios.prudent.tax.depreciation).toBeCloseTo(838.71 + 300, 6);
  });

  it('net yield does not depend on how the purchase is financed', () => {
    const cash = service.calculate({
      ...excelReferenceInput,
      financing: { ...excelReferenceInput.financing, financedShare: 0 },
    });
    expect(cash.scenarios.prudent.operatingIncome).toBeCloseTo(
      service.calculate(excelReferenceInput).scenarios.prudent.operatingIncome,
      6,
    );
    expect(cash.scenarios.prudent.netYield).toBeCloseTo(
      service.calculate(excelReferenceInput).scenarios.prudent.netYield,
      10,
    );
    expect(cash.scenarios.prudent.tax.financingCostsDeduction).toBe(0);
  });

  it('adds the rental income to the base so it can jump to the next bracket', () => {
    const result = service.calculate({
      ...excelReferenceInput,
      income: { ...excelReferenceInput.income, grossAnnualSalary: 34_000 },
    });
    const { tax } = result.scenarios.prudent;
    expect(tax.marginalRate).toBe(0.37);
    // 1,200 € taxed at 30 % and the rest at 37 %.
    expect(tax.taxes).toBeCloseTo(1_200 * 0.3 + (tax.netRentalIncome - 1_200) * 0.37, 6);
  });

  it('returns a null ROCE when there is no own capital', () => {
    const result = service.calculate({
      ...excelReferenceInput,
      property: {
        ...excelReferenceInput.property,
        notaryFees: 0,
        registryFees: 0,
        agencyFee: 0,
        itpRateOverride: 0,
      },
      mortgageCosts: { ...excelReferenceInput.mortgageCosts, managementFee: 0, appraisalFee: 0 },
      financing: { ...excelReferenceInput.financing, financedShare: 1 },
    });
    expect(result.purchase.ownCapital).toBe(0);
    expect(result.scenarios.prudent.roce).toBeNull();
  });

  it('uses the updated regional ITP rate when not overridden', () => {
    const result = createRentabilityService().calculate({
      ...excelReferenceInput,
      property: { ...excelReferenceInput.property, region: 'madrid', itpRateOverride: null },
    });
    expect(result.purchase.itpRate).toBe(0.06);
    expect(result.purchase.itpAmount).toBeCloseTo(5_160, 6);
  });

  it('applies the opening fee when the bank does not pay it', () => {
    const result = service.calculate({
      ...excelReferenceInput,
      mortgageCosts: {
        ...excelReferenceInput.mortgageCosts,
        openingFeePaidByBank: false,
        openingFee: 700,
      },
    });
    expect(result.purchase.mortgageCostsTotal).toBe(1_200);
  });

  it('uses the IRPF rules of the residence, not of the property region', () => {
    const regional = createRentabilityService();
    const base = {
      ...excelReferenceInput,
      property: { ...excelReferenceInput.property, region: 'madrid' as const },
    };
    const madrid = regional.calculate({
      ...base,
      income: { grossAnnualSalary: 45_000, residenceRegion: 'madrid' },
    });
    const catalonia = regional.calculate({
      ...base,
      income: { grossAnnualSalary: 45_000, residenceRegion: 'cataluna' },
    });
    expect(madrid.purchase.itpRate).toBe(catalonia.purchase.itpRate);
    expect(madrid.scenarios.prudent.tax.marginalRate).toBeCloseTo(0.359, 10);
    expect(catalonia.scenarios.prudent.tax.marginalRate).toBeCloseTo(0.375, 10);
  });

  it('applies the Basque foral rules to Basque residents', () => {
    const result = createRentabilityService().calculate(excelReferenceInput);
    const { tax } = result.scenarios.prudent;
    // 70 % of the 8,835 € collected − interest − set-up costs − default insurance (max. 300 €)
    const net = 8_835 * 0.7 - result.mortgage.firstYearInterest - tax.financingCostsDeduction - 300;
    expect(tax.depreciation).toBe(0);
    expect(tax.netRentalIncome).toBeCloseTo(net, 6);
    expect(tax.marginalRate).toBe(0.19);
    expect(tax.taxes).toBeCloseTo(net * 0.19, 6);
  });

  it('applies the Navarre foral rules to Navarre residents', () => {
    const result = createRentabilityService().calculate({
      ...excelReferenceInput,
      income: { grossAnnualSalary: 45_000, residenceRegion: 'navarra' },
    });
    const { tax } = result.scenarios.prudent;
    // No reduction and no depreciation (rate pending verification).
    expect(tax.depreciation).toBe(0);
    expect(tax.netRentalIncome).toBeCloseTo(tax.profitBeforeTax - tax.financingCostsDeduction, 6);
    // 45,000 − 6.5 % social security = 42,075 → 36.5 % bracket
    expect(tax.workTaxableBase).toBeCloseTo(42_075, 6);
    expect(tax.marginalRate).toBe(0.365);
  });
});
