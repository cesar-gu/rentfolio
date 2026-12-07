const LOCALE = 'es-ES';

const currency = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'EUR',
  useGrouping: 'always',
  maximumFractionDigits: 0,
});

const currencyPrecise = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'EUR',
  useGrouping: 'always',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const percent = new Intl.NumberFormat(LOCALE, {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const decimal = new Intl.NumberFormat(LOCALE, { useGrouping: 'always', maximumFractionDigits: 2 });

/** Formats euros. `precise` shows cents. */
export function formatCurrency(value: number, precise = false): string {
  return (precise ? currencyPrecise : currency).format(normalizeZero(value));
}

/** Formats a fraction as a percentage (0.1 → "10,00 %"). */
export function formatPercent(value: number | null): string {
  return value === null ? '—' : percent.format(normalizeZero(value));
}

export function formatNumber(value: number): string {
  return decimal.format(normalizeZero(value));
}

/** Avoids displaying "-0". */
function normalizeZero(value: number): number {
  return Object.is(Math.round(value * 100) / 100, -0) || Math.abs(value) < 0.005 ? 0 : value;
}

/**
 * Parses user input into a number, accepting Spanish ("1.234,56") and international
 * ("1234.56") formats. Returns `null` when empty or invalid.
 */
export function parseLocaleNumber(raw: string): number | null {
  const text = raw.trim().replace(/\s|€|%/g, '');
  if (text === '' || text === '-') return null;

  const hasComma = text.includes(',');
  const normalized = hasComma ? text.replace(/\./g, '').replace(',', '.') : normalizeDots(text);
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** "86.000" → "86000" (thousands separator); "2.5" → "2.5" (decimal). */
function normalizeDots(text: string): string {
  const dots = text.split('.').length - 1;
  if (dots > 1) return text.replace(/\./g, '');
  if (dots === 1 && /^-?\d{1,3}\.\d{3}$/.test(text)) return text.replace('.', '');
  return text;
}

/** Editable representation of a number in Spanish format, without thousands separator. */
export function toEditableString(value: number | null): string {
  if (value === null) return '';
  return String(value).replace('.', ',');
}
