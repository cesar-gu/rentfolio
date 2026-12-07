import type { IrpfBracket, IrpfScale } from '../data/irpfBrackets';

/** Sorts a scale by its lower bound. */
function sorted(scale: IrpfScale): IrpfBracket[] {
  return [...scale].sort((a, b) => a.from - b.from);
}

/** Rate of the bracket that contains `base` (the rate applied to the next euro). */
export function marginalRateAt(scale: IrpfScale, base: number): number {
  let rate = 0;
  for (const bracket of sorted(scale)) {
    if (base >= bracket.from) rate = bracket.rate;
  }
  return rate;
}

/** Tax due on `base` applying a progressive scale. */
export function taxFromScale(scale: IrpfScale, base: number): number {
  const brackets = sorted(scale);
  let tax = 0;
  brackets.forEach((bracket, index) => {
    const upper = brackets[index + 1]?.from ?? Infinity;
    if (base > bracket.from) tax += (Math.min(base, upper) - bracket.from) * bracket.rate;
  });
  return tax;
}

/**
 * Adds two progressive scales (e.g. state + regional) into a single one whose rate at any base
 * is the sum of both rates.
 */
export function combineScales(a: IrpfScale, b: IrpfScale): IrpfBracket[] {
  const bounds = [...new Set([0, ...a.map((x) => x.from), ...b.map((x) => x.from)])].sort(
    (x, y) => x - y,
  );
  return bounds.map((from) => ({ from, rate: marginalRateAt(a, from) + marginalRateAt(b, from) }));
}
