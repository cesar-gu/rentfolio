import type { IrpfScale } from './irpfBrackets';

/**
 * Basque Country (Bizkaia, Gipuzkoa and Álava share these rules in 2026).
 *
 * Review date: December 2026.
 * Sources:
 * - Rental income (arts. 32 and 63.a) and savings scale (art. 76): Bizkaia NF 2/2025
 *   (BOB nº 75, 22-04-2025), Álava NF 3/2025 (BOTHA nº 44, 16-04-2025), Gipuzkoa NF 1/2025
 *   (BOPV nº 151, 12-08-2025).
 *   https://www.bizkaia.eus/lehendakaritza/Bao_bob/2025/04/22/I-441_cas.pdf
 *   https://www.araba.eus/BOTHA/Boletines/2025/044/2025_044_01182_C.pdf
 *   https://www.euskadi.eus/web01-bopv/es/bopv2/datos/2025/08/2503513a.pdf
 * - Work income bonificación (art. 23): same norms (in force since 2025).
 * - General scale: see `FORAL_IRPF_SCALES` in `irpfBrackets.ts`.
 */
export interface BasqueIrpfRules {
  /** Bonificación on the gross rent of a dwelling let under the LAU (art. 32). */
  rentalBonus: number;
  /** Maximum deductible rent default insurance premium per year. */
  maxDefaultInsurance: number;
  /** Savings base scale (art. 76), where housing rental income is taxed. */
  savingsScale: IrpfScale;
  /** Other income above which the minimum work income bonificación applies. */
  maxOtherIncomeForWorkBonus: number;
  /** Minimum work income bonificación. */
  minWorkBonus: number;
  /** Work income bonificación (art. 23) for the net work income (gross − deductible expenses). */
  workBonus: (netWorkIncome: number) => number;
}

export const BASQUE_IRPF_RULES: BasqueIrpfRules = {
  // 30 % general rate. Not modelled: 35 % in Álava depopulation-risk areas and 70 % for capped
  // rents or public programmes.
  rentalBonus: 0.3,
  maxDefaultInsurance: 300,
  savingsScale: [
    { from: 0, rate: 0.19 },
    { from: 7_500, rate: 0.2 },
    { from: 15_000, rate: 0.22 },
    { from: 30_000, rate: 0.24 },
    { from: 50_000, rate: 0.255 },
    { from: 90_000, rate: 0.26 },
    { from: 120_000, rate: 0.265 },
    { from: 240_000, rate: 0.27 },
    { from: 300_000, rate: 0.28 },
  ],
  maxOtherIncomeForWorkBonus: 7_500,
  minWorkBonus: 3_000,
  workBonus: (net) => {
    if (net <= 14_800) return 8_000;
    if (net <= 23_000) return 8_000 - 0.6098 * (net - 14_800);
    return 3_000;
  },
};

/**
 * Navarre: rental income goes to the general base; all necessary expenses are deductible but the
 * total cannot exceed the gross rent (art. 25.1); there is no general reduction for housing
 * rentals (art. 25.2 reductions require registered leases in specific programmes or zones);
 * social security contributions are the only work income deduction modelled (the work tax credit
 * of art. 62.5 is a fixed amount that does not depend on the rental income).
 *
 * The building depreciation percentage of the Navarre regulation (DF 174/1999, art. 13) could not
 * be verified, so depreciation is not deducted.
 *
 * Review date: December 2026.
 * Source: Decreto Foral Legislativo 4/2008, consolidated text updated 20-04-2026,
 * https://www.boe.es/buscar/pdf/2008/BON-n-2008-90013-consolidado.pdf
 */
export interface NavarreIrpfRules {
  /** Whether the building depreciation is deducted (pending verification of its rate). */
  deductsDepreciation: boolean;
}

export const NAVARRE_IRPF_RULES: NavarreIrpfRules = {
  deductsDepreciation: false,
};
