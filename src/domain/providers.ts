import { DEFAULT_TAX_RULES, type TaxRules } from './config/taxRules';
import { DEFAULT_WORK_INCOME_RULES, type WorkIncomeRules } from './config/workIncomeRules';
import { CommonIrpfRegime } from './calculators/irpf/CommonIrpfRegime';
import { BasqueIrpfRegime, NavarreIrpfRegime } from './calculators/irpf/ForalIrpfRegimes';
import type { IrpfRegime, IrpfRegimeProvider } from './calculators/irpf/IrpfRegime';
import { BASQUE_IRPF_RULES, NAVARRE_IRPF_RULES } from './data/foralIrpf';
import {
  FORAL_IRPF_SCALES,
  IRPF_QUOTA_DEDUCTIONS,
  REGIONAL_IRPF_SCALES,
  STATE_IRPF_SCALE,
  type IrpfScale,
} from './data/irpfBrackets';
import { REGIONS } from './data/regions';
import { combineScales } from './finance/irpfScale';
import type { Region, RegionId } from './types';

/** Provides the ITP rate by autonomous community. */
export interface ItpRateProvider {
  getRate(region: RegionId): number;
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

/**
 * Common regime scale of a region in force (see `data/irpfBrackets.ts`): state + regional scale,
 * with the quota deduction (Ceuta and Melilla) applied to every rate.
 */
export function commonRegimeScale(region: RegionId): IrpfScale {
  const regional = REGIONAL_IRPF_SCALES[region];
  if (!regional) throw new Error(`No regional IRPF scale for autonomous community: ${region}`);
  const deduction = IRPF_QUOTA_DEDUCTIONS[region] ?? 0;
  return combineScales(STATE_IRPF_SCALE, regional).map((bracket) => ({
    from: bracket.from,
    rate: bracket.rate * (1 - deduction),
  }));
}

/** IRPF regimes in force: foral ones in the Basque Country and Navarre, common elsewhere. */
export class RegionalIrpfRegimeProvider implements IrpfRegimeProvider {
  private readonly cache = new Map<RegionId, IrpfRegime>();

  constructor(
    private readonly workIncomeRules: WorkIncomeRules = DEFAULT_WORK_INCOME_RULES,
    private readonly taxRules: TaxRules = DEFAULT_TAX_RULES,
  ) {}

  getRegime(region: RegionId): IrpfRegime {
    const cached = this.cache.get(region);
    if (cached) return cached;
    const regime = this.createRegime(region);
    this.cache.set(region, regime);
    return regime;
  }

  private createRegime(region: RegionId): IrpfRegime {
    const foralScale = FORAL_IRPF_SCALES[region];
    if (region === 'pais-vasco' && foralScale)
      return new BasqueIrpfRegime(foralScale, this.workIncomeRules, BASQUE_IRPF_RULES);
    if (region === 'navarra' && foralScale)
      return new NavarreIrpfRegime(foralScale, this.workIncomeRules, NAVARRE_IRPF_RULES);
    return new CommonIrpfRegime(
      commonRegimeScale(region),
      this.workIncomeRules,
      this.taxRules.rentalIncomeReduction,
    );
  }
}

/** Same regime for every region (e.g. to reproduce the reference spreadsheet in tests). */
export class UniformIrpfRegimeProvider implements IrpfRegimeProvider {
  constructor(private readonly regime: IrpfRegime) {}

  getRegime(): IrpfRegime {
    return this.regime;
  }
}
