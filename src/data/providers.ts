import { CURATED_CURRENCIES, getCurrencyMeta } from '../core/currencies';
import { AppCache } from './cache';
import type {
  ChartPeriod,
  CurrencyMeta,
  HistoryPoint,
  HistorySeriesResult,
  MultiRatesResult,
  ProviderId,
  RateProvider,
  RateResult,
  SourceMode,
} from './types';

export class NbkPairUnavailableError extends Error {
  constructor(public readonly base: string, public readonly quote: string) {
    super(`NBK does not provide a rate for ${base}/${quote}`);
    this.name = 'NbkPairUnavailableError';
  }
}

export class EmptyOrInvalidResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EmptyOrInvalidResponseError';
  }
}

export class ProviderNetworkError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'ProviderNetworkError';
  }
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

interface FetchOptions {
  timeoutMs?: number;
  retryDelayMs?: number;
  fetchFn?: FetchLike;
}

const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_RETRY_DELAY_MS = 350;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithRetry<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const retryDelayMs = options.retryDelayMs ?? DEFAULT_RETRY_DELAY_MS;
  const fetchFn = options.fetchFn ?? fetch;

  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetchFn(url, { signal: controller.signal });
      clearTimeout(timer);

      if (response.status === 404) {
        throw new ProviderNetworkError(`HTTP 404 for ${url}`, 404);
      }

      if (!response.ok) {
        throw new ProviderNetworkError(`HTTP ${response.status} for ${url}`, response.status);
      }

      const json = (await response.json()) as T;
      return json;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      // Do not retry 404s (missing pair/currency on provider)
      if (err instanceof ProviderNetworkError && err.status === 404) {
        throw err;
      }
      if (attempt === 0) {
        await delay(retryDelayMs);
      }
    }
  }

  throw lastError instanceof Error ? lastError : new ProviderNetworkError('Network request failed');
}

interface FrankfurterSingleDto {
  date?: unknown;
  base?: unknown;
  quote?: unknown;
  rate?: unknown;
}

interface FrankfurterCurrencyDto {
  iso_code?: unknown;
  name?: unknown;
  symbol?: unknown;
  type?: unknown;
}

export class FrankfurterProvider implements RateProvider {
  readonly id: ProviderId;
  private readonly providerKey?: 'NBK';
  private readonly fetchOptions: FetchOptions;
  private readonly baseUrl = 'https://api.frankfurter.dev/v2';

  constructor(options?: { providerKey?: 'NBK'; fetchOptions?: FetchOptions }) {
    this.providerKey = options?.providerKey;
    this.id = this.providerKey === 'NBK' ? 'frankfurter_nbk' : 'frankfurter';
    this.fetchOptions = options?.fetchOptions ?? {};
  }

  async fetchRate(base: string, quote: string, date?: string): Promise<RateResult> {
    const b = base.toUpperCase();
    const q = quote.toUpperCase();
    const params = new URLSearchParams();
    if (date) params.set('date', date);
    if (this.providerKey) params.set('providers', this.providerKey);
    const qs = params.toString();
    const url = `${this.baseUrl}/rate/${encodeURIComponent(b)}/${encodeURIComponent(q)}${qs ? `?${qs}` : ''}`;

    try {
      const data = await fetchJsonWithRetry<FrankfurterSingleDto>(url, this.fetchOptions);
      if (
        !data ||
        typeof data.rate !== 'number' ||
        !Number.isFinite(data.rate) ||
        data.rate <= 0 ||
        typeof data.date !== 'string' ||
        data.date.length < 10
      ) {
        if (this.providerKey === 'NBK') {
          throw new NbkPairUnavailableError(b, q);
        }
        throw new EmptyOrInvalidResponseError(`Invalid Frankfurter response for ${b}/${q}`);
      }

      return {
        base: b,
        quote: q,
        rate: data.rate,
        date: data.date.slice(0, 10),
        provider: this.id,
        fetchedAt: Date.now(),
        isOfflineCache: false,
        isNbkFallbackNotice: false,
      };
    } catch (err) {
      if (err instanceof ProviderNetworkError && err.status === 404 && this.providerKey === 'NBK') {
        throw new NbkPairUnavailableError(b, q);
      }
      throw err;
    }
  }

  async fetchMultiRates(base: string, quotes: string[], date?: string): Promise<MultiRatesResult> {
    const b = base.toUpperCase();
    const targets = Array.from(new Set(quotes.map((q) => q.toUpperCase()))).filter((q) => q !== b);
    const rates: Record<string, number> = {};
    if (quotes.some((q) => q.toUpperCase() === b)) {
      rates[b] = 1;
    }

    if (targets.length === 0) {
      const today = new Date().toISOString().slice(0, 10);
      return {
        base: b,
        rates,
        date: date || today,
        provider: this.id,
        fetchedAt: Date.now(),
        isOfflineCache: false,
        isNbkFallbackNotice: false,
      };
    }

    const params = new URLSearchParams({
      base: b,
      quotes: targets.join(','),
    });
    if (date) params.set('date', date);
    if (this.providerKey) params.set('providers', this.providerKey);

    const url = `${this.baseUrl}/rates?${params.toString()}`;
    const data = await fetchJsonWithRetry<FrankfurterSingleDto[]>(url, this.fetchOptions);

    if (!Array.isArray(data) || data.length === 0) {
      if (this.providerKey === 'NBK') {
        throw new NbkPairUnavailableError(b, targets.join(','));
      }
      throw new EmptyOrInvalidResponseError(`Empty /rates array from Frankfurter for ${b}`);
    }

    let latestDate = '';
    for (const item of data) {
      if (
        item &&
        typeof item.quote === 'string' &&
        typeof item.rate === 'number' &&
        Number.isFinite(item.rate) &&
        item.rate > 0 &&
        typeof item.date === 'string'
      ) {
        rates[item.quote.toUpperCase()] = item.rate;
        if (item.date.slice(0, 10) > latestDate) {
          latestDate = item.date.slice(0, 10);
        }
      }
    }

    if (Object.keys(rates).length === 0 || !latestDate) {
      throw new EmptyOrInvalidResponseError(`No valid rates parsed from Frankfurter for ${b}`);
    }

    return {
      base: b,
      rates,
      date: latestDate,
      provider: this.id,
      fetchedAt: Date.now(),
      isOfflineCache: false,
      isNbkFallbackNotice: false,
    };
  }

  async fetchHistory(
    base: string,
    quote: string,
    fromDate: string,
    toDate: string,
    group?: 'week' | 'month'
  ): Promise<HistoryPoint[]> {
    const b = base.toUpperCase();
    const q = quote.toUpperCase();
    const params = new URLSearchParams({
      from: fromDate,
      to: toDate,
      base: b,
      quotes: q,
    });
    // Only week or month grouping allowed; never group=day
    if (group === 'week' || group === 'month') {
      params.set('group', group);
    }
    if (this.providerKey) {
      params.set('providers', this.providerKey);
    }

    const url = `${this.baseUrl}/rates?${params.toString()}`;
    const data = await fetchJsonWithRetry<FrankfurterSingleDto[]>(url, this.fetchOptions);

    if (!Array.isArray(data) || data.length === 0) {
      if (this.providerKey === 'NBK') {
        throw new NbkPairUnavailableError(b, q);
      }
      throw new EmptyOrInvalidResponseError(`Empty history array for ${b}/${q}`);
    }

    const points: HistoryPoint[] = [];
    for (const row of data) {
      if (
        row &&
        typeof row.date === 'string' &&
        typeof row.rate === 'number' &&
        Number.isFinite(row.rate) &&
        row.rate > 0
      ) {
        points.push({ date: row.date.slice(0, 10), rate: row.rate });
      }
    }

    if (points.length === 0) {
      throw new EmptyOrInvalidResponseError(`Invalid history points for ${b}/${q}`);
    }

    points.sort((a, bPoint) => a.date.localeCompare(bPoint.date));
    return points;
  }

  async fetchCurrencies(): Promise<CurrencyMeta[]> {
    const url = `${this.baseUrl}/currencies`;
    const data = await fetchJsonWithRetry<FrankfurterCurrencyDto[]>(url, this.fetchOptions);
    if (!Array.isArray(data) || data.length === 0) {
      throw new EmptyOrInvalidResponseError('Empty /currencies response');
    }

    const byCode = new Map<string, CurrencyMeta>();
    for (const curated of CURATED_CURRENCIES) {
      byCode.set(curated.code, curated);
    }

    for (const item of data) {
      if (!item || typeof item.iso_code !== 'string') continue;
      if (item.type !== 'currency') continue;
      const code = item.iso_code.toUpperCase();
      if (!byCode.has(code)) {
        const engName = typeof item.name === 'string' && item.name.trim() ? item.name.trim() : code;
        const symbol = typeof item.symbol === 'string' && item.symbol.trim() ? item.symbol.trim() : code;
        const baseMeta = getCurrencyMeta(code);
        byCode.set(code, {
          ...baseMeta,
          symbol,
          names: {
            ru: engName,
            kk: engName,
            en: engName,
          },
        });
      }
    }

    return Array.from(byCode.values());
  }
}

export class FawazCurrencyProvider implements RateProvider {
  readonly id: ProviderId;
  private readonly hostType: 'jsdelivr' | 'pages_dev';
  private readonly fetchOptions: FetchOptions;

  constructor(hostType: 'jsdelivr' | 'pages_dev', fetchOptions: FetchOptions = {}) {
    this.hostType = hostType;
    this.id = hostType;
    this.fetchOptions = fetchOptions;
  }

  private buildUrl(lowerBase: string, date?: string): string {
    const version = date ? date : 'latest';
    if (this.hostType === 'jsdelivr') {
      return `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${version}/v1/currencies/${lowerBase}.min.json`;
    }
    if (date) {
      return `https://${date}.currency-api.pages.dev/v1/currencies/${lowerBase}.json`;
    }
    return `https://latest.currency-api.pages.dev/v1/currencies/${lowerBase}.json`;
  }

  private async fetchBaseMap(
    base: string,
    date?: string
  ): Promise<{ date: string; map: Record<string, number> }> {
    const lowerBase = base.toLowerCase();
    const url = this.buildUrl(lowerBase, date);
    const data = await fetchJsonWithRetry<Record<string, unknown>>(url, this.fetchOptions);

    if (!data || typeof data !== 'object') {
      throw new EmptyOrInvalidResponseError(`Invalid fawaz response for ${base}`);
    }

    const rateDate = typeof data.date === 'string' ? data.date.slice(0, 10) : '';
    const mapRaw = data[lowerBase];
    if (!rateDate || !mapRaw || typeof mapRaw !== 'object') {
      throw new EmptyOrInvalidResponseError(`Missing base map in fawaz response for ${base}`);
    }

    const map: Record<string, number> = {};
    for (const [k, v] of Object.entries(mapRaw as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        map[k.toUpperCase()] = v;
      }
    }

    if (Object.keys(map).length === 0) {
      throw new EmptyOrInvalidResponseError(`Empty rate map from fawaz for ${base}`);
    }

    return { date: rateDate, map };
  }

  async fetchRate(base: string, quote: string, date?: string): Promise<RateResult> {
    const b = base.toUpperCase();
    const q = quote.toUpperCase();
    const { date: rateDate, map } = await this.fetchBaseMap(b, date);
    const rate = map[q];
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
      throw new EmptyOrInvalidResponseError(`Rate ${b}/${q} not found on ${this.id}`);
    }
    return {
      base: b,
      quote: q,
      rate,
      date: rateDate,
      provider: this.id,
      fetchedAt: Date.now(),
      isOfflineCache: false,
      isNbkFallbackNotice: false,
    };
  }

  async fetchMultiRates(base: string, quotes: string[], date?: string): Promise<MultiRatesResult> {
    const b = base.toUpperCase();
    const { date: rateDate, map } = await this.fetchBaseMap(b, date);
    const rates: Record<string, number> = {};
    for (const quote of quotes) {
      const q = quote.toUpperCase();
      if (q === b) {
        rates[q] = 1;
      } else if (typeof map[q] === 'number' && map[q] > 0) {
        rates[q] = map[q];
      }
    }
    if (Object.keys(rates).length === 0) {
      throw new EmptyOrInvalidResponseError(`No requested quotes found on ${this.id}`);
    }
    return {
      base: b,
      rates,
      date: rateDate,
      provider: this.id,
      fetchedAt: Date.now(),
      isOfflineCache: false,
      isNbkFallbackNotice: false,
    };
  }
}

export function computeDateRangeForPeriod(
  period: ChartPeriod,
  referenceDate: Date = new Date()
): { from: string; to: string; group?: 'week' | 'month' } {
  const to = referenceDate.toISOString().slice(0, 10);
  const start = new Date(referenceDate.getTime());

  let group: 'week' | 'month' | undefined;
  switch (period) {
    case '7d':
      start.setUTCDate(start.getUTCDate() - 7);
      break;
    case '1m':
      start.setUTCMonth(start.getUTCMonth() - 1);
      break;
    case '6m':
      start.setUTCMonth(start.getUTCMonth() - 6);
      group = 'week';
      break;
    case '1y':
      start.setUTCFullYear(start.getUTCFullYear() - 1);
      group = 'week';
      break;
    case '5y':
      start.setUTCFullYear(start.getUTCFullYear() - 5);
      group = 'month';
      break;
  }

  return {
    from: start.toISOString().slice(0, 10),
    to,
    group,
  };
}

export interface RepositoryConfig {
  cache?: AppCache;
  consolidatedProvider?: RateProvider;
  nbkProvider?: RateProvider;
  jsDelivrProvider?: RateProvider;
  pagesDevProvider?: RateProvider;
  isNavigatorOnline?: () => boolean;
}

export class RateRepository {
  readonly cache: AppCache;
  private readonly consolidatedProvider: RateProvider;
  private readonly nbkProvider: RateProvider;
  private readonly jsDelivrProvider: RateProvider;
  private readonly pagesDevProvider: RateProvider;
  private readonly isNavigatorOnline: () => boolean;

  constructor(config: RepositoryConfig = {}) {
    this.cache = config.cache ?? new AppCache();
    this.consolidatedProvider = config.consolidatedProvider ?? new FrankfurterProvider();
    this.nbkProvider = config.nbkProvider ?? new FrankfurterProvider({ providerKey: 'NBK' });
    this.jsDelivrProvider = config.jsDelivrProvider ?? new FawazCurrencyProvider('jsdelivr');
    this.pagesDevProvider = config.pagesDevProvider ?? new FawazCurrencyProvider('pages_dev');
    this.isNavigatorOnline =
      config.isNavigatorOnline ??
      (() =>
        typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean'
          ? navigator.onLine
          : true);
  }

  async getRate(
    base: string,
    quote: string,
    mode: SourceMode,
    options: { date?: string; forceRefresh?: boolean } = {}
  ): Promise<RateResult> {
    const b = base.toUpperCase();
    const q = quote.toUpperCase();
    const today = new Date().toISOString().slice(0, 10);

    // Identical currencies yield 1 without any network call
    if (b === q) {
      return {
        base: b,
        quote: q,
        rate: 1,
        date: options.date || today,
        provider: mode === 'nbk' ? 'frankfurter_nbk' : 'frankfurter',
        fetchedAt: Date.now(),
        isOfflineCache: false,
        isNbkFallbackNotice: false,
      };
    }

    const cached = this.cache.getRate(mode, b, q, options.date);
    if (!options.forceRefresh && cached && this.cache.isRateFresh(cached)) {
      return cached;
    }

    // If browser explicitly reports offline, return saved cache immediately
    if (!this.isNavigatorOnline() && cached) {
      return { ...cached, isOfflineCache: true };
    }

    const primary = mode === 'nbk' ? this.nbkProvider : this.consolidatedProvider;

    try {
      const fresh = await primary.fetchRate(b, q, options.date);
      this.cache.saveRate(mode, fresh, options.date);
      return fresh;
    } catch (primaryErr) {
      // In NBK mode, if NBK genuinely does not cover this pair, do NOT silently switch sources
      if (mode === 'nbk' && primaryErr instanceof NbkPairUnavailableError) {
        throw primaryErr;
      }

      // Failover chain: jsDelivr -> pages.dev -> local cache
      const fallbacks: RateProvider[] = [this.jsDelivrProvider, this.pagesDevProvider];
      for (const fallback of fallbacks) {
        try {
          const res = await fallback.fetchRate(b, q, options.date);
          const flagged: RateResult = {
            ...res,
            isNbkFallbackNotice: mode === 'nbk',
          };
          this.cache.saveRate(mode, flagged, options.date);
          return flagged;
        } catch {
          // Continue to next fallback
        }
      }

      if (cached) {
        return { ...cached, isOfflineCache: true };
      }

      throw primaryErr instanceof Error ? primaryErr : new ProviderNetworkError('All providers failed');
    }
  }

  async getMultiRates(
    base: string,
    quotes: string[],
    mode: SourceMode,
    options: { date?: string; forceRefresh?: boolean } = {}
  ): Promise<MultiRatesResult> {
    const b = base.toUpperCase();
    const cached = this.cache.getMultiRates(mode, b, options.date);

    const hasAllQuotes = (res: MultiRatesResult) =>
      quotes.every((q) => q.toUpperCase() === b || typeof res.rates[q.toUpperCase()] === 'number');

    if (!options.forceRefresh && cached && Date.now() - cached.fetchedAt < 60 * 60 * 1000 && hasAllQuotes(cached)) {
      return cached;
    }

    if (!this.isNavigatorOnline() && cached) {
      return { ...cached, isOfflineCache: true };
    }

    const primary = mode === 'nbk' ? this.nbkProvider : this.consolidatedProvider;

    try {
      const fresh = await primary.fetchMultiRates(b, quotes, options.date);
      this.cache.saveMultiRates(mode, fresh, options.date);
      return fresh;
    } catch (primaryErr) {
      if (mode === 'nbk' && primaryErr instanceof NbkPairUnavailableError) {
        // In watchlist, if NBK lacks one or more exotic pairs, still try fallbacks only if network failed,
        // otherwise return partial or let caller handle. For NBK missing all, rethrow.
        throw primaryErr;
      }

      const fallbacks: RateProvider[] = [this.jsDelivrProvider, this.pagesDevProvider];
      for (const fallback of fallbacks) {
        try {
          const res = await fallback.fetchMultiRates(b, quotes, options.date);
          const flagged: MultiRatesResult = {
            ...res,
            isNbkFallbackNotice: mode === 'nbk',
          };
          this.cache.saveMultiRates(mode, flagged, options.date);
          return flagged;
        } catch {
          // Next fallback
        }
      }

      if (cached) {
        return { ...cached, isOfflineCache: true };
      }

      throw primaryErr instanceof Error ? primaryErr : new ProviderNetworkError('Multi rates failed');
    }
  }

  async getHistorySeries(
    base: string,
    quote: string,
    period: ChartPeriod,
    mode: SourceMode,
    options: { forceRefresh?: boolean } = {}
  ): Promise<HistorySeriesResult> {
    const b = base.toUpperCase();
    const q = quote.toUpperCase();

    const cached = this.cache.getHistorySeries(mode, b, q, period);
    if (!options.forceRefresh && cached && this.cache.isHistoryFresh(cached.fetchedAt)) {
      return {
        base: b,
        quote: q,
        period,
        points: cached.points,
        provider: cached.provider,
        fetchedAt: cached.fetchedAt,
        isOfflineCache: false,
        isNbkFallbackNotice: cached.isNbkFallbackNotice,
      };
    }

    if (!this.isNavigatorOnline() && cached) {
      return {
        base: b,
        quote: q,
        period,
        points: cached.points,
        provider: 'cache',
        fetchedAt: cached.fetchedAt,
        isOfflineCache: true,
        isNbkFallbackNotice: cached.isNbkFallbackNotice,
      };
    }

    const { from, to, group } = computeDateRangeForPeriod(period);
    const primary = mode === 'nbk' ? this.nbkProvider : this.consolidatedProvider;

    try {
      if (!primary.fetchHistory) {
        throw new EmptyOrInvalidResponseError('Provider does not support history');
      }
      const points = await primary.fetchHistory(b, q, from, to, group);
      const now = Date.now();
      this.cache.saveHistorySeries(mode, b, q, period, {
        points,
        provider: primary.id,
        fetchedAt: now,
        isNbkFallbackNotice: false,
      });
      return {
        base: b,
        quote: q,
        period,
        points,
        provider: primary.id,
        fetchedAt: now,
        isOfflineCache: false,
        isNbkFallbackNotice: false,
      };
    } catch (err) {
      if (cached) {
        return {
          base: b,
          quote: q,
          period,
          points: cached.points,
          provider: 'cache',
          fetchedAt: cached.fetchedAt,
          isOfflineCache: true,
          isNbkFallbackNotice: cached.isNbkFallbackNotice,
        };
      }
      throw err;
    }
  }

  async getCurrenciesCatalog(): Promise<CurrencyMeta[]> {
    const cached = this.cache.getCurrencies();
    if (cached && this.cache.isCurrenciesFresh(cached.fetchedAt)) {
      return cached.items;
    }

    if (!this.isNavigatorOnline() && cached) {
      return cached.items;
    }

    try {
      if (this.consolidatedProvider.fetchCurrencies) {
        const items = await this.consolidatedProvider.fetchCurrencies();
        this.cache.saveCurrencies(items);
        return items;
      }
    } catch {
      if (cached) return cached.items;
    }
    return CURATED_CURRENCIES;
  }
}
