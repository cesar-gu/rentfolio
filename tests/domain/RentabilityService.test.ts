import { describe, expect, it } from 'vitest';
import { BracketIrpfProvider, RegionTableItpProvider, createRentabilityService } from '@/domain';
import { excelReferenceInput } from './fixtures';

/** Tables exactly as in the spreadsheet, so the test does not depend on the updated tax tables. */
const service = createRentabilityService({
  itpProvider: new RegionTableItpProvider([
    { id: 'pais-vasco', name: 'País Vasco', itpRate: 0.04 },
  ]),
  irpfProvider: new BracketIrpfProvider([
    { from: 0, rate: 0.19 },
    { from: 12_450, rate: 0.24 },
    { from: 20_200, rate: 0.3 },
    { from: 35_200, rate: 0.37 },
    { from: 60_000, rate: 0.45 },
  ]),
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

  it('estimates the taxes', () => {
    expect(result.tax.profitBeforeTax).toBeCloseTo(5_745.7579, 3);
    expect(result.tax.marginalRate).toBe(0.37);
    expect(result.tax.depreciation).toBeCloseTo(881.85, 6);
    expect(result.tax.taxes).toBeCloseTo(899.823, 3);
    expect(result.tax.profitAfterTax).toBeCloseTo(4_845.9349, 3);
  });

  it('computes the prudent scenario metrics', () => {
    const { prudent } = result.scenarios;
    expect(prudent.grossYield).toBeCloseTo(0.099263, 5);
    expect(prudent.netYield).toBeCloseTo(0.051723, 5);
    expect(prudent.annualCashflow).toBeCloseTo(2_586.95, 1);
    expect(prudent.roce).toBeCloseTo(0.158806, 4);
  });

  it('computes the optimistic scenario metrics', () => {
    const { optimistic } = result.scenarios;
    expect(optimistic.grossYield).toBeCloseTo(0.099263, 5);
    expect(optimistic.netYield).toBeCloseTo(0.066613, 5);
    expect(optimistic.annualCashflow).toBeCloseTo(3_981.95, 1);
    expect(optimistic.roce).toBeCloseTo(0.244441, 4);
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

  it('does not produce negative taxes on losses', () => {
    const result = service.calculate({ ...excelReferenceInput, rental: { monthlyRent: 100 } });
    expect(result.tax.taxes).toBe(0);
    expect(result.tax.profitAfterTax).toBe(result.tax.profitBeforeTax);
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
});
