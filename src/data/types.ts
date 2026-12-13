export type AppLanguage = 'ru' | 'kk' | 'en';
export type AppTheme = 'system' | 'light' | 'dark';
export type SourceMode = 'consolidated' | 'nbk';
export type ProviderId = 'frankfurter' | 'frankfurter_nbk' | 'jsdelivr' | 'pages_dev' | 'cache';
export type ChartPeriod = '7d' | '1m' | '6m' | '1y' | '5y';
export type ActiveTab = 'converter' | 'chart' | 'history' | 'settings';

export interface CurrencyMeta {
  code: string;
  symbol: string;
  digits: number;
  flag: string;
  names: {
    ru: string;
    kk: string;
    en: string;
  };
  countries: {
    ru: string;
    kk: string;
    en: string;
  };
}

export interface RateResult {
  base: string;
  quote: string;
  rate: number;
  date: string; // YYYY-MM-DD
  provider: ProviderId;
  fetchedAt: number; // epoch ms
  isOfflineCache: boolean;
  isNbkFallbackNotice: boolean;
}

export interface MultiRatesResult {
  base: string;
  rates: Record<string, number>;
  date: string;
  provider: ProviderId;
  fetchedAt: number;
  isOfflineCache: boolean;
  isNbkFallbackNotice: boolean;
}

export interface HistoryPoint {
  date: string;
  rate: number;
}

export interface HistorySeriesResult {
  base: string;
  quote: string;
  period: ChartPeriod;
  points: HistoryPoint[];
  provider: ProviderId;
  fetchedAt: number;
  isOfflineCache: boolean;
  isNbkFallbackNotice: boolean;
}

export interface ConversionHistoryItem {
  id: string;
  timestamp: number;
  from: string;
  to: string;
  fromAmount: string;
  toAmount: string;
  rate: number;
  rateDate: string;
  provider: ProviderId;
  feePercent: number | null;
  toAmountWithFee: string | null;
}

export interface AppSettings {
  sourceMode: SourceMode;
  language: AppLanguage;
  theme: AppTheme;
  feeEnabled: boolean;
  feePercent: number;
  watchlist: string[];
  favorites: string[];
  recents: string[];
}

export interface RateProvider {
  readonly id: ProviderId;
  fetchRate(base: string, quote: string, date?: string): Promise<RateResult>;
  fetchMultiRates(base: string, quotes: string[], date?: string): Promise<MultiRatesResult>;
  fetchHistory?(
    base: string,
    quote: string,
    fromDate: string,
    toDate: string,
    group?: 'week' | 'month'
  ): Promise<HistoryPoint[]>;
  fetchCurrencies?(): Promise<CurrencyMeta[]>;
}
