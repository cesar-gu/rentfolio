/** IRPF scale bracket: `rate` applies to the taxable base above `from`. */
export interface IrpfBracket {
  from: number;
  rate: number;
}

/**
 * Reference general IRPF scale (state + general regional) in force in 2026.
 * Each autonomous community applies its own regional scale and the foral territories
 * (Basque Country and Navarre) have their own scales, so the result is approximate.
 *
 * Review date: December 2026.
 * Source: Agencia Tributaria, general IRPF scale (no state-level changes for 2026).
 */
export const IRPF_BRACKETS_2026: readonly IrpfBracket[] = [
  { from: 0, rate: 0.19 },
  { from: 12_450, rate: 0.24 },
  { from: 20_200, rate: 0.3 },
  { from: 35_200, rate: 0.37 },
  { from: 60_000, rate: 0.45 },
  { from: 300_000, rate: 0.47 },
];
