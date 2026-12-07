import type { WorkIncomeRules } from '../../config/workIncomeRules';
import type { BasqueIrpfRules, NavarreIrpfRules } from '../../data/foralIrpf';
import type { IrpfScale } from '../../data/irpfBrackets';
import { marginalRateAt, taxFromScale } from '../../finance/irpfScale';
import {
  socialSecurityContributions,
  type IrpfRegime,
  type RentalIncomeFacts,
  type RentalTaxResult,
} from './IrpfRegime';

type SocialSecurityRules = Pick<
  WorkIncomeRules,
  'socialSecurityRate' | 'maxAnnualContributionBase'
>;

/**
 * Basque Country: housing rental income goes to the savings base. Only interest, financing
 * costs and the rent default insurance (capped) are deductible, after a bonificación on the gross
 * rent; depreciation is not deductible and the net income cannot be negative.
 */
export class BasqueIrpfRegime implements IrpfRegime {
  constructor(
    private readonly generalScale: IrpfScale,
    private readonly socialSecurity: SocialSecurityRules,
    private readonly rules: BasqueIrpfRules,
  ) {}

  workTaxableBase(grossAnnualSalary: number, otherIncome = 0): number {
    if (grossAnnualSalary <= 0) return 0;
    const netIncome = Math.max(
      0,
      grossAnnualSalary - socialSecurityContributions(grossAnnualSalary, this.socialSecurity),
    );
    const bonus =
      otherIncome > this.rules.maxOtherIncomeForWorkBonus
        ? this.rules.minWorkBonus
        : this.rules.workBonus(netIncome);
    return Math.max(0, netIncome - bonus);
  }

  salaryMarginalRate(grossAnnualSalary: number): number {
    return marginalRateAt(this.generalScale, this.workTaxableBase(grossAnnualSalary));
  }

  rentalTax(grossAnnualSalary: number, rental: RentalIncomeFacts): RentalTaxResult {
    const deductible =
      rental.mortgageInterest +
      rental.financingCosts +
      Math.min(rental.defaultInsurance, this.rules.maxDefaultInsurance);
    const netRentalIncome = Math.max(
      0,
      rental.grossRent * (1 - this.rules.rentalBonus) - deductible,
    );

    // The rental income does not share a base with the salary, but it can reduce the work
    // income bonificación.
    const workTaxableBase = this.workTaxableBase(grossAnnualSalary);
    const workBaseWithRental = this.workTaxableBase(grossAnnualSalary, netRentalIncome);
    const workTaxIncrease =
      taxFromScale(this.generalScale, workBaseWithRental) -
      taxFromScale(this.generalScale, workTaxableBase);

    return {
      depreciation: 0,
      netRentalIncome,
      workTaxableBase,
      marginalRate: marginalRateAt(this.rules.savingsScale, netRentalIncome),
      taxes: taxFromScale(this.rules.savingsScale, netRentalIncome) + workTaxIncrease,
    };
  }
}

/**
 * Navarre: rental income goes to the general base with no general reduction; the deductible
 * expenses cannot exceed the gross rent, so the net income is never negative.
 */
export class NavarreIrpfRegime implements IrpfRegime {
  constructor(
    private readonly scale: IrpfScale,
    private readonly socialSecurity: SocialSecurityRules,
    private readonly rules: NavarreIrpfRules,
  ) {}

  workTaxableBase(grossAnnualSalary: number): number {
    if (grossAnnualSalary <= 0) return 0;
    return Math.max(
      0,
      grossAnnualSalary - socialSecurityContributions(grossAnnualSalary, this.socialSecurity),
    );
  }

  salaryMarginalRate(grossAnnualSalary: number): number {
    return marginalRateAt(this.scale, this.workTaxableBase(grossAnnualSalary));
  }

  rentalTax(grossAnnualSalary: number, rental: RentalIncomeFacts): RentalTaxResult {
    const depreciation = this.rules.deductsDepreciation ? rental.depreciation : 0;
    const netRentalIncome = Math.max(
      0,
      rental.grossRent -
        rental.operatingExpenses -
        rental.mortgageInterest -
        rental.financingCosts -
        depreciation,
    );
    const workTaxableBase = this.workTaxableBase(grossAnnualSalary);
    const totalBase = workTaxableBase + netRentalIncome;

    return {
      depreciation,
      netRentalIncome,
      workTaxableBase,
      marginalRate: marginalRateAt(this.scale, totalBase),
      taxes: taxFromScale(this.scale, totalBase) - taxFromScale(this.scale, workTaxableBase),
    };
  }
}
