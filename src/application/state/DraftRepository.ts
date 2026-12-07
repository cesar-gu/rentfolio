import type { CalculatorDraft } from '@/domain';
import { decodeDraft, encodeDraft, sanitizeDraft } from './draftCodec';

/** Storage abstraction for the form draft (DIP). */
export interface DraftRepository {
  load(): CalculatorDraft | null;
  save(draft: CalculatorDraft): void;
  clear(): void;
}

/** Persists the draft in the browser's local storage. */
export class LocalStorageDraftRepository implements DraftRepository {
  constructor(
    private readonly storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null,
    private readonly key = 'rentfolio:draft:v1',
  ) {}

  load(): CalculatorDraft | null {
    try {
      const raw = this.storage?.getItem(this.key);
      return raw ? sanitizeDraft(JSON.parse(raw)) : null;
    } catch {
      return null;
    }
  }

  save(draft: CalculatorDraft): void {
    try {
      this.storage?.setItem(this.key, JSON.stringify(draft));
    } catch {
      // Storage full or blocked (private mode): persistence is optional.
    }
  }

  clear(): void {
    try {
      this.storage?.removeItem(this.key);
    } catch {
      // Ignored: see `save`.
    }
  }
}

interface LocationLike {
  href: string;
}

interface HistoryLike {
  replaceState(data: unknown, unused: string, url?: string | URL | null): void;
}

/** Reads and writes the draft in a URL parameter so calculations can be shared. */
export class UrlDraftRepository implements DraftRepository {
  constructor(
    private readonly location: LocationLike,
    private readonly history: HistoryLike,
    private readonly param = 'd',
  ) {}

  load(): CalculatorDraft | null {
    const encoded = new URL(this.location.href).searchParams.get(this.param);
    return encoded ? decodeDraft(encoded) : null;
  }

  /** Builds a shareable URL without modifying the current one. */
  buildUrl(draft: CalculatorDraft): string {
    const url = new URL(this.location.href);
    url.searchParams.set(this.param, encodeDraft(draft));
    url.hash = '';
    return url.toString();
  }

  save(draft: CalculatorDraft): void {
    this.history.replaceState(null, '', this.buildUrl(draft));
  }

  clear(): void {
    const url = new URL(this.location.href);
    if (!url.searchParams.has(this.param)) return;
    url.searchParams.delete(this.param);
    this.history.replaceState(null, '', url.toString());
  }
}
