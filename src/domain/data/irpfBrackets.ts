import type { RegionId } from '../types';

/** IRPF scale bracket: `rate` applies to the taxable base above `from`. */
export interface IrpfBracket {
  from: number;
  rate: number;
}

/** Progressive IRPF scale: brackets sorted by `from`. */
export type IrpfScale = readonly IrpfBracket[];

/** Scale of each autonomous community (only the ones that have one). */
export type RegionalIrpfScales = Partial<Record<RegionId, IrpfScale>>;

type Pair = readonly [from: number, rate: number];
const scale = (pairs: readonly Pair[]): IrpfScale => pairs.map(([from, rate]) => ({ from, rate }));

/**
 * State general IRPF scale (art. 63.1 LIRPF), unchanged since 2021.
 *
 * Review date: December 2026.
 * Source: BOE consolidated LIRPF (https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764).
 */
export const STATE_IRPF_SCALE: IrpfScale = scale([
  [0, 0.095],
  [12_450, 0.12],
  [20_200, 0.15],
  [35_200, 0.185],
  [60_000, 0.225],
  [300_000, 0.245],
]);

/**
 * Regional (autonomous) general IRPF scales applicable in 2026, to be added to the state scale.
 * Ceuta and Melilla apply the art. 65 LIRPF scale (DA 32ª) plus a 60 % quota deduction
 * (art. 68.4 LIRPF, see `IRPF_QUOTA_DEDUCTIONS`).
 *
 * Review date: December 2026.
 * Sources: Ministerio de Hacienda (SGFAL), «Tributación Autonómica. Medidas 2026», chapters II
 * and IV (updated 23/09/2026):
 * https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-iv-tributacion-autonomica-2026.pdf
 * https://www.hacienda.gob.es/sgfal/financiacionterritorial/autonomica/capitulo-ii-tributacion-autonomica-2026.pdf
 * Only Extremadura (Ley 2/2026) and the Comunitat Valenciana (Ley 5/2026) changed their scale
 * for 2026; Valencia already has a different scale approved for 2027.
 */
const ART_65_SCALE: readonly Pair[] = [
  [0, 0.095],
  [12_450, 0.12],
  [20_200, 0.15],
  [35_200, 0.185],
  [60_000, 0.225],
];

export const REGIONAL_IRPF_SCALES: RegionalIrpfScales = {
  andalucia: scale([
    [0, 0.095],
    [13_000, 0.12],
    [21_100, 0.15],
    [35_200, 0.185],
    [60_000, 0.225],
  ]),
  aragon: scale([
    [0, 0.095],
    [13_072.5, 0.12],
    [21_210, 0.15],
    [36_960, 0.185],
    [52_500, 0.205],
    [60_000, 0.23],
    [80_000, 0.24],
    [90_000, 0.25],
    [130_000, 0.255],
  ]),
  asturias: scale([
    [0, 0.09],
    [12_450, 0.12],
    [17_707.2, 0.14],
    [33_007.2, 0.192],
    [53_407.2, 0.215],
    [70_000, 0.225],
    [90_000, 0.25],
    [175_000, 0.26],
  ]),
  baleares: scale([
    [0, 0.09],
    [10_000, 0.1125],
    [18_000, 0.1425],
    [30_000, 0.175],
    [48_000, 0.19],
    [70_000, 0.2175],
    [90_000, 0.2275],
    [120_000, 0.2375],
    [175_000, 0.2475],
  ]),
  canarias: scale([
    [0, 0.09],
    [13_748, 0.115],
    [19_422, 0.14],
    [35_924, 0.185],
    [57_566, 0.235],
    [93_268, 0.25],
    [123_745, 0.26],
  ]),
  cantabria: scale([
    [0, 0.085],
    [13_000, 0.11],
    [21_000, 0.145],
    [35_200, 0.18],
    [60_000, 0.225],
    [90_000, 0.245],
  ]),
  'castilla-la-mancha': scale([
    [0, 0.095],
    [12_450, 0.12],
    [20_200, 0.15],
    [35_200, 0.185],
    [60_000, 0.225],
  ]),
  'castilla-y-leon': scale([
    [0, 0.09],
    [12_450, 0.12],
    [20_200, 0.14],
    [35_200, 0.185],
    [53_407.2, 0.215],
  ]),
  cataluna: scale([
    [0, 0.095],
    [12_500, 0.125],
    [22_000, 0.16],
    [33_000, 0.19],
    [53_000, 0.215],
    [90_000, 0.235],
    [120_000, 0.245],
    [175_000, 0.255],
  ]),
  ceuta: scale(ART_65_SCALE),
  madrid: scale([
    [0, 0.085],
    [13_362.22, 0.107],
    [19_004.63, 0.128],
    [35_425.68, 0.174],
    [57_320.4, 0.205],
  ]),
  'comunidad-valenciana': scale([
    [0, 0.088],
    [12_000, 0.117],
    [22_000, 0.146],
    [32_000, 0.17],
    [42_000, 0.194],
    [52_000, 0.219],
    [62_000, 0.244],
    [72_000, 0.261],
    [100_000, 0.2735],
    [150_000, 0.2835],
    [200_000, 0.2935],
  ]),
  extremadura: scale([
    [0, 0.0775],
    [12_450, 0.0975],
    [20_200, 0.16],
    [24_200, 0.175],
    [35_200, 0.21],
    [60_000, 0.235],
    [80_200, 0.24],
    [99_200, 0.245],
    [120_200, 0.25],
  ]),
  galicia: scale([
    [0, 0.09],
    [12_985.35, 0.1165],
    [21_068.6, 0.149],
    [35_200, 0.184],
    [60_000, 0.225],
  ]),
  'la-rioja': scale([
    [0, 0.08],
    [12_450, 0.106],
    [20_200, 0.136],
    [35_200, 0.178],
    [40_000, 0.183],
    [50_000, 0.19],
    [60_000, 0.245],
    [120_000, 0.27],
  ]),
  melilla: scale(ART_65_SCALE),
  murcia: scale([
    [0, 0.095],
    [12_450, 0.112],
    [20_200, 0.133],
    [34_000, 0.179],
    [60_000, 0.225],
  ]),
};

/**
 * Deductions on the full quota (fraction of the state + regional quota).
 * Ceuta and Melilla: 60 % deduction for income obtained there (art. 68.4 LIRPF).
 *
 * Review date: December 2026.
 * Source: BOE consolidated LIRPF and AEAT, Manual práctico Renta 2025.
 */
export const IRPF_QUOTA_DEDUCTIONS: Partial<Record<RegionId, number>> = {
  ceuta: 0.6,
  melilla: 0.6,
};

/**
 * Full (integrated) scales of the foral territories, applied instead of state + regional.
 * Their work income rules differ from the common regime, so the result is an approximation.
 * - Navarra: art. 59.1 of the Navarre IRPF law (wording by Ley Foral 22/2023, in force in 2026).
 *   Source: https://www.boe.es/buscar/act.php?id=BON-n-2008-90013 (updated 20/04/2026).
 * - País Vasco: Bizkaia scale, art. 75 NF 13/2013, consolidated text updated to 01/01/2026.
 *   Source: https://www.bizkaia.eus/documents/880307/15187815/ca_13_2013.pdf. Gipuzkoa and Álava
 *   use the same scale according to secondary sources (not verified in BOG/BOTHA).
 *
 * Review date: December 2026.
 */
export const FORAL_IRPF_SCALES: RegionalIrpfScales = {
  navarra: scale([
    [0, 0.13],
    [4_458, 0.22],
    [10_030, 0.25],
    [21_175, 0.28],
    [35_663, 0.365],
    [51_266, 0.415],
    [66_869, 0.44],
    [89_159, 0.47],
    [139_310, 0.49],
    [195_034, 0.505],
    [334_344, 0.52],
  ]),
  'pais-vasco': scale([
    [0, 0.23],
    [18_080, 0.28],
    [36_160, 0.35],
    [54_240, 0.4],
    [77_450, 0.45],
    [107_260, 0.46],
    [142_960, 0.47],
    [208_390, 0.49],
  ]),
};
