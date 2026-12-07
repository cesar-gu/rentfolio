import type { TaxRules } from '../config/taxRules';
import type { IrpfRateProvider } from '../providers';
import type { PropertyInput, PurchaseCosts, TaxEstimate } from '../types';

/** Estimates the personal income tax (IRPF) on rental income using simplified assumptions. */
export class TaxCalculator {
  constructor(
    private readonly irpfProvider: IrpfRateProvider,
    private readonly rules: TaxRules,
  ) {}

  calculate(
    profitBeforeTax: number,
    grossAnnualSalary: number,
    property: PropertyInput,
    purchase: Pick<PurchaseCosts, 'itpAmount'>,
  ): TaxEstimate {
    const marginalRate = this.irpfProvider.getMarginalRate(grossAnnualSalary);

    const amortizableAcquisitionCosts =
      purchase.itpAmount + property.notaryFees + property.registryFees + property.agencyFee;

    const depreciation =
      this.rules.depreciationRate *
      (this.rules.constructionShare * property.price +
        this.rules.acquisitionCostsShare * amortizableAcquisitionCosts +
        property.renovation);

    const taxableBase = Math.max(
      0,
      (profitBeforeTax - depreciation) * (1 - this.rules.rentalIncomeReduction),
    );
    const taxes = taxableBase * marginalRate;

    return {
      profitBeforeTax,
      marginalRate,
      depreciation,
      taxableBase,
      taxes,
      profitAfterTax: profitBeforeTax - taxes,
    };
  }
}
