import { describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { createDefaultDraft, type CalculatorDraft } from '@/domain';
import { decodeDraft, encodeDraft, sanitizeDraft } from '@/application/state/draftCodec';
import {
  LocalStorageDraftRepository,
  UrlDraftRepository,
  type DraftRepository,
} from '@/application/state/DraftRepository';
import { useCalculator } from '@/application/composables/useCalculator';
import { formatCurrency, formatPercent, parseLocaleNumber } from '@/application/formatters';

const filledDraft = (): CalculatorDraft => ({
  ...createDefaultDraft(),
  price: 150_000,
  region: 'cataluna',
  monthlyRent: 950,
  grossSalary: 38_000,
  rateType: 'variable',
  spreadPercent: 0.75,
  euriborPercent: 2.25,
  community: { amount: 60, period: 'monthly' },
});

describe('formatters', () => {
  it('parses Spanish and international number formats', () => {
    expect(parseLocaleNumber('86.000')).toBe(86_000);
    expect(parseLocaleNumber('1.234,56')).toBe(1234.56);
    expect(parseLocaleNumber('2,5')).toBe(2.5);
    expect(parseLocaleNumber('2.5')).toBe(2.5);
    expect(parseLocaleNumber('1.000.000')).toBe(1_000_000);
    expect(parseLocaleNumber('-0,094')).toBe(-0.094);
    expect(parseLocaleNumber('')).toBeNull();
    expect(parseLocaleNumber('abc')).toBeNull();
  });
  it('formats currency and percentages', () => {
    expect(formatCurrency(86_000)).toMatch(/86\.000\s€/);
    expect(formatPercent(0.0993)).toMatch(/9,93\s%/);
    expect(formatPercent(null)).toBe('—');
    expect(formatCurrency(-0.001)).toMatch(/^0\s€$/);
  });
});

describe('draftCodec', () => {
  it('encodes and decodes losslessly', () => {
    const draft = filledDraft();
    expect(decodeDraft(encodeDraft(draft))).toEqual(draft);
  });
  it('discards corrupted or wrongly typed data', () => {
    expect(decodeDraft('%%%')).toBeNull();
    const sanitized = sanitizeDraft({
      price: 'mucho',
      region: 'atlantida',
      rateType: 'x',
      evil: 1,
    });
    expect(sanitized).toEqual(createDefaultDraft());
  });
});

describe('repositories', () => {
  it('LocalStorageDraftRepository saves, loads and clears', () => {
    const repo = new LocalStorageDraftRepository(window.localStorage);
    repo.save(filledDraft());
    expect(repo.load()).toEqual(filledDraft());
    repo.clear();
    expect(repo.load()).toBeNull();
  });
  it('LocalStorageDraftRepository tolerates unavailable storage', () => {
    const repo = new LocalStorageDraftRepository(null);
    expect(() => repo.save(filledDraft())).not.toThrow();
    expect(repo.load()).toBeNull();
  });
  it('UrlDraftRepository builds and reads shareable URLs', () => {
    const location = { href: 'https://example.com/rentfolio/calculadora/' };
    const history = {
      replaceState: vi.fn((_: unknown, __: string, url?: string | URL | null) => {
        location.href = String(url);
      }),
    };
    const repo = new UrlDraftRepository(location, history);
    const shareUrl = repo.buildUrl(filledDraft());
    expect(shareUrl).toContain('?d=');
    repo.save(filledDraft());
    expect(repo.load()).toEqual(filledDraft());
    repo.clear();
    expect(location.href).toBe('https://example.com/rentfolio/calculadora/');
  });
});

describe('useCalculator', () => {
  const memoryRepo = (
    initial: CalculatorDraft | null = null,
  ): DraftRepository & { saved: CalculatorDraft | null } => ({
    saved: initial,
    load() {
      return this.saved;
    },
    save(draft) {
      this.saved = structuredClone(draft);
    },
    clear() {
      this.saved = null;
    },
  });

  it('does not calculate until required fields are filled', () => {
    const calc = useCalculator();
    expect(calc.result.value).toBeNull();
    expect(calc.progress.value).toBeLessThan(1);
    Object.assign(calc.draft, filledDraft());
    expect(calc.progress.value).toBe(1);
    expect(calc.result.value?.scenarios.prudent.grossYield).toBeGreaterThan(0);
  });

  it('only shows errors for touched fields', () => {
    const calc = useCalculator();
    expect(calc.visibleErrors.value.price).toBeUndefined();
    calc.touch('price');
    expect(calc.visibleErrors.value.price).toBeDefined();
  });

  it('restores from the first available source and persists changes', async () => {
    vi.useFakeTimers();
    const url = memoryRepo(null);
    const local = memoryRepo(filledDraft());
    const calc = useCalculator({ sources: [url, local], persistence: local, persistDelayMs: 10 });
    calc.restore();
    expect(calc.draft.price).toBe(150_000);
    calc.draft.price = 200_000;
    await nextTick();
    vi.advanceTimersByTime(20);
    expect(local.saved?.price).toBe(200_000);
    calc.reset();
    expect(calc.draft.price).toBeNull();
    expect(local.saved).toBeNull();
    vi.useRealTimers();
  });

  it('exposes the regional ITP and the marginal rate', () => {
    const calc = useCalculator();
    calc.draft.region = 'madrid';
    calc.draft.grossSalary = 45_000;
    expect(calc.selectedRegion.value?.itpRate).toBe(0.06);
    // Taxable base ≈ 40,075 €: state 18.5 % + Madrid 17.4 %
    expect(calc.marginalRate.value).toBeCloseTo(0.359, 10);
    calc.draft.grossSalary = null;
    expect(calc.marginalRate.value).toBeCloseTo(0.18, 10);
    calc.draft.residenceRegion = 'navarra';
    expect(calc.residenceRegion.value?.id).toBe('navarra');
    expect(calc.marginalRate.value).toBe(0.13);
    calc.draft.residenceRegion = null;
    calc.draft.region = null;
    expect(calc.marginalRate.value).toBeNull();
  });

  it('exposes derived values for the view', () => {
    const calc = useCalculator();
    expect(calc.annualRent.value).toBeNull();
    expect(calc.rentShareAnnual.value.maintenance).toBeNull();
    calc.draft.monthlyRent = 1_000;
    calc.draft.vacancy = { mode: 'amount', value: 300 };
    expect(calc.annualRent.value).toBe(12_000);
    expect(calc.rentShareAnnual.value).toEqual({ maintenance: 1_200, vacancy: 300 });
    expect(calc.financed.value).toBe(true);
    calc.draft.financedPercent = 0;
    expect(calc.financed.value).toBe(false);
    expect(calc.sectionComplete.value.rental).toBe(true);
    expect(calc.sectionComplete.value.mortgageCosts).toBe(true);
  });

  it('distinguishes missing fields from filled fields with invalid values', () => {
    const calc = useCalculator();
    Object.assign(calc.draft, filledDraft());
    calc.draft.ibi = -10;
    expect(calc.progress.value).toBe(1);
    expect(calc.pendingRequired.value).toEqual([]);
    expect(calc.invalidFields.value).toEqual(['ibi']);
    expect(calc.result.value).toBeNull();
  });
});
