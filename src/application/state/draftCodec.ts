import {
  NUMERIC_FIELDS,
  PERIODIC_FIELDS,
  RENT_SHARE_FIELDS,
  createDefaultDraft,
  isRegionId,
  type CalculatorDraft,
} from '@/domain';

/**
 * Normalises untrusted data (localStorage, URL) into a valid `CalculatorDraft`,
 * discarding unknown keys and values of the wrong type.
 */
export function sanitizeDraft(raw: unknown): CalculatorDraft | null {
  if (!isRecord(raw)) return null;
  const draft = createDefaultDraft();

  for (const key of NUMERIC_FIELDS) {
    if (key in raw) draft[key] = toNullableNumber(raw[key]);
  }

  if (isRegionId(raw.region)) draft.region = raw.region;
  if (isRegionId(raw.residenceRegion)) draft.residenceRegion = raw.residenceRegion;
  if (typeof raw.openingFeePaidByBank === 'boolean')
    draft.openingFeePaidByBank = raw.openingFeePaidByBank;
  if (raw.rateType === 'fixed' || raw.rateType === 'variable') draft.rateType = raw.rateType;

  for (const key of PERIODIC_FIELDS) {
    const value = raw[key];
    if (!isRecord(value)) continue;
    if ('amount' in value) draft[key].amount = toNullableNumber(value.amount);
    if (value.period === 'monthly' || value.period === 'yearly') draft[key].period = value.period;
  }

  for (const key of RENT_SHARE_FIELDS) {
    const value = raw[key];
    if (!isRecord(value)) continue;
    if ('value' in value) draft[key].value = toNullableNumber(value.value);
    if (value.mode === 'percent' || value.mode === 'amount') draft[key].mode = value.mode;
  }

  return draft;
}

/** Serialises the draft into a compact, URL-safe base64url string. */
export function encodeDraft(draft: CalculatorDraft): string {
  const bytes = new TextEncoder().encode(JSON.stringify(draft));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeDraft(encoded: string): CalculatorDraft | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return sanitizeDraft(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toNullableNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}
