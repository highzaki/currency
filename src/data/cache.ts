import type {
  AppSettings,
  ChartPeriod,
  ConversionHistoryItem,
  CurrencyMeta,
  HistoryPoint,
  MultiRatesResult,
  RateResult,
  SourceMode,
} from './types';

export const FRESH_RATE_TTL_MS = 60 * 60 * 1000; // 1 hour
export const HISTORY_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
export const CURRENCIES_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
export const MAX_HISTORY_ITEMS = 20;
export const MAX_RECENTS = 8;

export const DEFAULT_SETTINGS: AppSettings = {
  sourceMode: 'consolidated',
  language: 'ru',
  theme: 'system',
  feeEnabled: false,
  feePercent: 2,
  watchlist: ['USD', 'EUR', 'RUB', 'CNY', 'TRY', 'KZT'],
  favorites: ['KZT', 'USD', 'EUR', 'RUB'],
  recents: ['USD', 'KZT', 'EUR', 'RUB'],
};

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  keys(): string[];
}

export class MemoryStorageAdapter implements StorageAdapter {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  keys(): string[] {
    return Array.from(this.map.keys());
  }
}

export function createBrowserStorageAdapter(): StorageAdapter {
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    return {
      getItem: (key) => {
        try {
          return window.localStorage.getItem(key);
        } catch {
          return null;
        }
      },
      setItem: (key, value) => {
        try {
          window.localStorage.setItem(key, value);
        } catch {
          // Ignore quota or storage security errors gracefully
        }
      },
      removeItem: (key) => {
        try {
          window.localStorage.removeItem(key);
        } catch {
          // Ignore errors
        }
      },
      keys: () => {
        try {
          const result: string[] = [];
          for (let i = 0; i < window.localStorage.length; i++) {
            const k = window.localStorage.key(i);
            if (k) result.push(k);
          }
          return result;
        } catch {
          return [];
        }
      },
    };
  }
  return new MemoryStorageAdapter();
}

const PREFIX = 'tengerate:v1:';
const SETTINGS_KEY = `${PREFIX}settings`;
const HISTORY_LOG_KEY = `${PREFIX}conversions`;
const CURRENCIES_KEY = `${PREFIX}currencies`;

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export class AppCache {
  private storage: StorageAdapter;

  constructor(storage: StorageAdapter = createBrowserStorageAdapter()) {
    this.storage = storage;
  }

  private rateKey(mode: SourceMode, base: string, quote: string, date?: string): string {
    return `${PREFIX}rate:${mode}:${base}:${quote}:${date || 'latest'}`;
  }

  private multiRateKey(mode: SourceMode, base: string, date?: string): string {
    return `${PREFIX}multi:${mode}:${base}:${date || 'latest'}`;
  }

  private historySeriesKey(mode: SourceMode, base: string, quote: string, period: ChartPeriod): string {
    return `${PREFIX}series:${mode}:${base}:${quote}:${period}`;
  }

  getRate(mode: SourceMode, base: string, quote: string, date?: string): RateResult | null {
    const data = safeParseJson<RateResult>(
      this.storage.getItem(this.rateKey(mode, base, quote, date))
    );
    if (!data || typeof data.rate !== 'number' || !Number.isFinite(data.rate) || data.rate <= 0) {
      return null;
    }
    return data;
  }

  saveRate(mode: SourceMode, result: RateResult, date?: string): void {
    try {
      this.storage.setItem(this.rateKey(mode, result.base, result.quote, date), JSON.stringify(result));
    } catch {
      // Safe fallback on write errors
    }
  }

  isRateFresh(result: RateResult, now: number = Date.now()): boolean {
    return now - result.fetchedAt < FRESH_RATE_TTL_MS;
  }

  getMultiRates(mode: SourceMode, base: string, date?: string): MultiRatesResult | null {
    const data = safeParseJson<MultiRatesResult>(
      this.storage.getItem(this.multiRateKey(mode, base, date))
    );
    if (!data || !data.rates || typeof data.rates !== 'object') return null;
    return data;
  }

  saveMultiRates(mode: SourceMode, result: MultiRatesResult, date?: string): void {
    try {
      this.storage.setItem(this.multiRateKey(mode, result.base, date), JSON.stringify(result));
    } catch {
      // Safe fallback
    }
  }

  getHistorySeries(
    mode: SourceMode,
    base: string,
    quote: string,
    period: ChartPeriod
  ): { points: HistoryPoint[]; provider: RateResult['provider']; fetchedAt: number; isNbkFallbackNotice: boolean } | null {
    const data = safeParseJson<{
      points: HistoryPoint[];
      provider: RateResult['provider'];
      fetchedAt: number;
      isNbkFallbackNotice?: boolean;
    }>(this.storage.getItem(this.historySeriesKey(mode, base, quote, period)));
    if (!data || !Array.isArray(data.points) || data.points.length === 0) return null;
    return {
      points: data.points,
      provider: data.provider,
      fetchedAt: data.fetchedAt,
      isNbkFallbackNotice: Boolean(data.isNbkFallbackNotice),
    };
  }

  saveHistorySeries(
    mode: SourceMode,
    base: string,
    quote: string,
    period: ChartPeriod,
    payload: { points: HistoryPoint[]; provider: RateResult['provider']; fetchedAt: number; isNbkFallbackNotice: boolean }
  ): void {
    try {
      this.storage.setItem(this.historySeriesKey(mode, base, quote, period), JSON.stringify(payload));
    } catch {
      // Safe fallback
    }
  }

  isHistoryFresh(fetchedAt: number, now: number = Date.now()): boolean {
    return now - fetchedAt < HISTORY_CACHE_TTL_MS;
  }

  getCurrencies(): { items: CurrencyMeta[]; fetchedAt: number } | null {
    const data = safeParseJson<{ items: CurrencyMeta[]; fetchedAt: number }>(
      this.storage.getItem(CURRENCIES_KEY)
    );
    if (!data || !Array.isArray(data.items)) return null;
    return data;
  }

  saveCurrencies(items: CurrencyMeta[], now: number = Date.now()): void {
    try {
      this.storage.setItem(CURRENCIES_KEY, JSON.stringify({ items, fetchedAt: now }));
    } catch {
      // Safe fallback
    }
  }

  isCurrenciesFresh(fetchedAt: number, now: number = Date.now()): boolean {
    return now - fetchedAt < CURRENCIES_CACHE_TTL_MS;
  }

  loadSettings(): AppSettings {
    const parsed = safeParseJson<Partial<AppSettings>>(this.storage.getItem(SETTINGS_KEY));
    if (!parsed) return { ...DEFAULT_SETTINGS };
    return {
      sourceMode: parsed.sourceMode === 'nbk' ? 'nbk' : 'consolidated',
      language: parsed.language === 'kk' || parsed.language === 'en' ? parsed.language : 'ru',
      theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : 'system',
      feeEnabled: Boolean(parsed.feeEnabled),
      feePercent:
        typeof parsed.feePercent === 'number' && Number.isFinite(parsed.feePercent) && parsed.feePercent >= 0
          ? Math.min(parsed.feePercent, 50)
          : DEFAULT_SETTINGS.feePercent,
      watchlist:
        Array.isArray(parsed.watchlist) && parsed.watchlist.length > 0
          ? parsed.watchlist.filter((c) => typeof c === 'string')
          : [...DEFAULT_SETTINGS.watchlist],
      favorites:
        Array.isArray(parsed.favorites)
          ? parsed.favorites.filter((c) => typeof c === 'string')
          : [...DEFAULT_SETTINGS.favorites],
      recents:
        Array.isArray(parsed.recents)
          ? parsed.recents.filter((c) => typeof c === 'string').slice(0, MAX_RECENTS)
          : [...DEFAULT_SETTINGS.recents],
    };
  }

  saveSettings(settings: AppSettings): void {
    try {
      this.storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Safe fallback
    }
  }

  loadConversions(): ConversionHistoryItem[] {
    const parsed = safeParseJson<ConversionHistoryItem[]>(this.storage.getItem(HISTORY_LOG_KEY));
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_HISTORY_ITEMS);
  }

  addConversion(item: ConversionHistoryItem): ConversionHistoryItem[] {
    const existing = this.loadConversions();
    // Deduplicate consecutive identical calculation within 5 seconds
    const filtered = existing.filter(
      (entry) =>
        !(
          entry.from === item.from &&
          entry.to === item.to &&
          entry.fromAmount === item.fromAmount &&
          entry.provider === item.provider &&
          Math.abs(entry.timestamp - item.timestamp) < 5000
        )
    );
    const updated = [item, ...filtered].slice(0, MAX_HISTORY_ITEMS);
    try {
      this.storage.setItem(HISTORY_LOG_KEY, JSON.stringify(updated));
    } catch {
      // Safe fallback
    }
    return updated;
  }

  clearConversions(): void {
    this.storage.removeItem(HISTORY_LOG_KEY);
  }

  clearRateCaches(): void {
    const keys = this.storage.keys();
    for (const key of keys) {
      if (
        key.startsWith(`${PREFIX}rate:`) ||
        key.startsWith(`${PREFIX}multi:`) ||
        key.startsWith(`${PREFIX}series:`) ||
        key === CURRENCIES_KEY
      ) {
        this.storage.removeItem(key);
      }
    }
  }
}
