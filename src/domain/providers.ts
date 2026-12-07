import { IRPF_BRACKETS_2026, type IrpfBracket } from './data/irpfBrackets';
import { REGIONS } from './data/regions';
import type { Region, RegionId } from './types';

/** Provides the ITP rate by autonomous community. */
export interface ItpRateProvider {
  getRate(region: RegionId): number;
}

/** Provides the marginal IRPF rate for a gross annual salary. */
export interface IrpfRateProvider {
  getMarginalRate(grossAnnualSalary: number): number;
}

export class RegionTableItpProvider implements ItpRateProvider {
  private readonly rates: ReadonlyMap<RegionId, number>;

  constructor(regions: readonly Region[] = REGIONS) {
    this.rates = new Map(regions.map((region) => [region.id, region.itpRate]));
  }

  getRate(region: RegionId): number {
    const rate = this.rates.get(region);
    if (rate === undefined) throw new Error(`Unknown autonomous community: ${region}`);
    return rate;
  }
}

export class BracketIrpfProvider implements IrpfRateProvider {
  private readonly brackets: readonly IrpfBracket[];

  constructor(brackets: readonly IrpfBracket[] = IRPF_BRACKETS_2026) {
    this.brackets = [...brackets].sort((a, b) => a.from - b.from);
  }

  getMarginalRate(grossAnnualSalary: number): number {
    let rate = this.brackets[0]?.rate ?? 0;
    for (const bracket of this.brackets) {
      if (grossAnnualSalary > bracket.from) rate = bracket.rate;
    }
    return rate;
  }
}
