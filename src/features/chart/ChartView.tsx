import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  Calendar,
  Minus,
  RefreshCw,
} from 'lucide-react';
import { RateChartSvg } from '../../components/RateChartSvg';
import { getCurrencyMeta } from '../../core/currencies';
import { formatExchangeRate } from '../../core/decimalMath';
import { NbkPairUnavailableError, type RateRepository } from '../../data/providers';
import type {
  AppLanguage,
  ChartPeriod,
  CurrencyMeta,
  HistorySeriesResult,
  RateResult,
  SourceMode,
} from '../../data/types';
import { formatDisplayDate, tReplace, type TranslationStrings } from '../../l10n/translations';

interface ChartViewProps {
  fromCode: string;
  toCode: string;
  sourceMode: SourceMode;
  language: AppLanguage;
  catalog: CurrencyMeta[];
  repository: RateRepository;
  t: TranslationStrings;
  onSwap: () => void;
  onOpenPicker: (side: 'from' | 'to') => void;
  onApplyDateToConverter: (date: string) => void;
}

const PERIODS: ChartPeriod[] = ['7d', '1m', '6m', '1y', '5y'];

export const ChartView: React.FC<ChartViewProps> = ({
  fromCode,
  toCode,
  sourceMode,
  language,
  catalog,
  repository,
  t,
  onSwap,
  onOpenPicker,
  onApplyDateToConverter,
}) => {
  const [period, setPeriod] = useState<ChartPeriod>('1m');
  const [series, setSeries] = useState<HistorySeriesResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nbkUnavailable, setNbkUnavailable] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);
  const [lookupDate, setLookupDate] = useState<string>(todayIso);
  const [dateRate, setDateRate] = useState<RateResult | null>(null);
  const [dateLoading, setDateLoading] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);

  const fromMeta = getCurrencyMeta(fromCode, catalog);
  const toMeta = getCurrencyMeta(toCode, catalog);

  const loadSeries = async (forceRefresh = false) => {
    if (fromCode === toCode) {
      setSeries(null);
      setError(null);
      setNbkUnavailable(false);
      return;
    }
    setLoading(true);
    setError(null);
    setNbkUnavailable(false);
    try {
      const data = await repository.getHistorySeries(fromCode, toCode, period, sourceMode, {
        forceRefresh,
      });
      setSeries(data);
    } catch (err) {
      if (err instanceof NbkPairUnavailableError) {
        setNbkUnavailable(true);
      } else {
        setError(t.chart.noData);
      }
      setSeries(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSeries(false);
  }, [fromCode, toCode, period, sourceMode]);

  useEffect(() => {
    if (!lookupDate || fromCode === toCode) {
      setDateRate(null);
      return;
    }
    let cancelled = false;
    setDateLoading(true);
    setDateError(null);
    repository
      .getRate(fromCode, toCode, sourceMode, { date: lookupDate })
      .then((res) => {
        if (!cancelled) {
          setDateRate(res);
          setDateLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDateRate(null);
          setDateError(
            err instanceof NbkPairUnavailableError
              ? tReplace(t.converter.nbkMissingDesc, { from: fromCode, to: toCode })
              : t.converter.errorTitle
          );
          setDateLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [lookupDate, fromCode, toCode, sourceMode]);

  const stats = useMemo(() => {
    if (!series || series.points.length === 0) return null;
    const pts = series.points;
    let min = pts[0].rate;
    let max = pts[0].rate;
    for (const p of pts) {
      if (p.rate < min) min = p.rate;
      if (p.rate > max) max = p.rate;
    }
    const first = pts[0].rate;
    const last = pts[pts.length - 1].rate;
    const pct = first > 0 ? ((last - first) / first) * 100 : 0;
    const direction: 'up' | 'down' | 'flat' =
      pct > 0.005 ? 'up' : pct < -0.005 ? 'down' : 'flat';

    return { min, max, pct, direction };
  }, [series]);

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 items-start">
      {/* Main Chart Card */}
      <div className="lg:col-span-8 rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.chart.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#94A3B8]">
              {sourceMode === 'nbk' ? t.chart.nbkChartNote : t.chart.subtitle}
            </p>
          </div>

          {/* Pair switcher */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onOpenPicker('from')}
              className="min-h-[44px] px-3 rounded-xl bg-[#F4F6F5] dark:bg-[#1B2633] text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-1.5 cursor-pointer"
            >
              <span aria-hidden="true">{fromMeta.flag}</span>
              <span>{fromCode}</span>
            </button>
            <button
              type="button"
              onClick={onSwap}
              aria-label={t.converter.swapAria}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F4F6F5] dark:bg-[#1B2633] text-[#0D7A5F] dark:text-[#22B892] flex items-center justify-center cursor-pointer"
            >
              <ArrowUpDown className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenPicker('to')}
              className="min-h-[44px] px-3 rounded-xl bg-[#F4F6F5] dark:bg-[#1B2633] text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-1.5 cursor-pointer"
            >
              <span aria-hidden="true">{toMeta.flag}</span>
              <span>{toCode}</span>
            </button>
          </div>
        </div>

        {/* Period Tabs */}
        <div
          className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0D141C]"
          role="tablist"
          aria-label="Chart period"
        >
          {PERIODS.map((p) => {
            const active = p === period;
            return (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(p)}
                className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#1B2633] text-[#0D7A5F] dark:text-[#22B892] shadow-xs'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                {t.chart.periods[p]}
              </button>
            );
          })}
        </div>

        {/* Chart Area */}
        {fromCode === toCode ? (
          <div className="py-16 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
            {t.chart.sameCurrencyChart}
          </div>
        ) : loading ? (
          <div className="space-y-3 py-6">
            <div className="h-5 w-44 rounded bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse" />
            <div className="h-52 w-full rounded-xl bg-[#F1F5F9] dark:bg-[#1A2430] animate-pulse" />
          </div>
        ) : nbkUnavailable ? (
          <div className="py-12 px-4 text-center space-y-2">
            <p className="text-sm font-semibold text-[#991B1B] dark:text-[#FCA5A5]">
              {t.converter.nbkMissingTitle}
            </p>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              {tReplace(t.converter.nbkMissingDesc, { from: fromCode, to: toCode })}
            </p>
          </div>
        ) : error ? (
          <div className="py-12 px-4 text-center space-y-3">
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">{error}</p>
            <button
              type="button"
              onClick={() => void loadSeries(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-[#0D7A5F] text-white hover:bg-[#0A634D] inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.converter.retry}</span>
            </button>
          </div>
        ) : series && series.points.length > 0 ? (
          <>
            <RateChartSvg
              points={series.points}
              base={fromCode}
              quote={toCode}
              language={language}
            />

            {stats && (
              <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[#F1F5F9] dark:border-[#1E293B]">
                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0E161E]">
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {t.chart.minLabel}
                  </div>
                  <div className="mt-1 font-mono-num font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                    {formatExchangeRate(stats.min, language)}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0E161E]">
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {t.chart.maxLabel}
                  </div>
                  <div className="mt-1 font-mono-num font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                    {formatExchangeRate(stats.max, language)}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#0E161E]">
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {t.chart.changeLabel}
                  </div>
                  <div
                    className={`mt-1 font-mono-num font-bold text-sm sm:text-base flex items-center gap-1 ${
                      stats.direction === 'up'
                        ? 'text-[#0D7A5F] dark:text-[#22B892]'
                        : stats.direction === 'down'
                        ? 'text-[#DC2626] dark:text-[#F87171]'
                        : 'text-[#64748B] dark:text-[#94A3B8]'
                    }`}
                  >
                    {stats.direction === 'up' ? (
                      <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : stats.direction === 'down' ? (
                      <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Minus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {stats.pct > 0 ? '+' : ''}
                      {stats.pct.toFixed(2)}%
                    </span>
                    <span className="sr-only">
                      {stats.direction === 'up'
                        ? t.chart.upDirection
                        : stats.direction === 'down'
                        ? t.chart.downDirection
                        : t.chart.flatDirection}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>

      {/* Historical Date Rate Lookup Card */}
      <aside className="lg:col-span-4 rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-4">
        <div className="flex items-start gap-2.5">
          <Calendar className="w-5 h-5 text-[#0D7A5F] dark:text-[#22B892] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.chart.dateLookupTitle}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              {t.chart.dateLookupDesc}
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="historical-date-input" className="sr-only">
            {t.chart.dateLookupTitle}
          </label>
          <input
            id="historical-date-input"
            type="date"
            value={lookupDate}
            min="2000-01-01"
            max={todayIso}
            onChange={(e) => setLookupDate(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#0D141C] border border-[#CBD5E1] dark:border-[#243242] text-sm font-mono-num text-[#0F172A] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]"
          />
        </div>

        {fromCode === toCode ? (
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
            1 {fromCode} = 1 {toCode}
          </p>
        ) : dateLoading ? (
          <div className="h-16 rounded-xl bg-[#F1F5F9] dark:bg-[#1A2430] animate-pulse" />
        ) : dateError ? (
          <p className="text-xs sm:text-sm text-[#DC2626] dark:text-[#F87171]">{dateError}</p>
        ) : dateRate ? (
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0E161E] border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
            <div>
              <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                {formatDisplayDate(dateRate.date)} · {t.sources[dateRate.provider]}
              </div>
              <div className="mt-1 font-mono-num font-bold text-lg text-[#0F172A] dark:text-[#F8FAFC]">
                1 {fromCode} = {formatExchangeRate(dateRate.rate, language)} {toCode}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onApplyDateToConverter(lookupDate)}
              className="w-full min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-[#0D7A5F] text-white hover:bg-[#0A634D] transition-colors cursor-pointer"
            >
              {t.nav.converter} ({formatDisplayDate(lookupDate)})
            </button>
          </div>
        ) : null}
      </aside>
    </div>
  );
};
