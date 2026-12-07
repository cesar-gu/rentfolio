import type { ItpRateProvider } from '../providers';
import type { FinancingInput, MortgageCostsInput, PropertyInput, PurchaseCosts } from '../types';

/** Computes the acquisition costs, the loan and the required own capital. */
export class PurchaseCostCalculator {
  constructor(private readonly itpProvider: ItpRateProvider) {}

  calculate(
    property: PropertyInput,
    mortgageCosts: MortgageCostsInput,
    financing: Pick<FinancingInput, 'financedShare'>,
  ): PurchaseCosts {
    const itpRate = property.itpRateOverride ?? this.itpProvider.getRate(property.region);
    const itpAmount = property.price * itpRate;

    const propertyTotal =
      property.price +
      itpAmount +
      property.notaryFees +
      property.registryFees +
      property.renovation +
      property.agencyFee;

    const openingFee = mortgageCosts.openingFeePaidByBank ? 0 : mortgageCosts.openingFee;
    const mortgageCostsTotal =
      mortgageCosts.managementFee + mortgageCosts.appraisalFee + openingFee;

    const totalInvestment = propertyTotal + mortgageCostsTotal;
    const loanAmount = property.price * financing.financedShare;

    return {
      price: property.price,
      itpRate,
      itpAmount,
      propertyTotal,
      mortgageCostsTotal,
      totalInvestment,
      loanAmount,
      ownCapital: totalInvestment - loanAmount,
    };
  }
}
