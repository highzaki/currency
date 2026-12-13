import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Clock,
  LineChart,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { CurrencyPickerSheet } from './components/CurrencyPickerSheet';
import { CURATED_CURRENCIES } from './core/currencies';
import { MAX_RECENTS } from './data/cache';
import { NbkPairUnavailableError, RateRepository } from './data/providers';
import type {
  ActiveTab,
  AppSettings,
  ConversionHistoryItem,
  CurrencyMeta,
  MultiRatesResult,
  RateResult,
} from './data/types';
import { ChartView } from './features/chart/ChartView';
import { ConverterView } from './features/converter/ConverterView';
import { HistoryView } from './features/history/HistoryView';
import { SettingsView } from './features/settings/SettingsView';
import { TRANSLATIONS } from './l10n/translations';

const VALID_TABS: ActiveTab[] = ['converter', 'chart', 'history', 'settings'];

function getTabFromHash(): ActiveTab {
  if (typeof window === 'undefined') return 'converter';
  const raw = window.location.hash.replace('#', '') as ActiveTab;
  return VALID_TABS.includes(raw) ? raw : 'converter';
}

export default function App() {
  const repoRef = useRef<RateRepository | null>(null);
  if (!repoRef.current) {
    repoRef.current = new RateRepository();
  }
  const repository = repoRef.current;

  const [settings, setSettings] = useState<AppSettings>(() =>
    repository.cache.loadSettings()
  );
  const [historyItems, setHistoryItems] = useState<ConversionHistoryItem[]>(() =>
    repository.cache.loadConversions()
  );
  const [catalog, setCatalog] = useState<CurrencyMeta[]>(CURATED_CURRENCIES);

  const [activeTab, setActiveTab] = useState<ActiveTab>(getTabFromHash);
  const [fromCode, setFromCode] = useState('USD');
  const [toCode, setToCode] = useState('KZT');
  const [activeSide, setActiveSide] = useState<'from' | 'to'>('from');
  const [fromRaw, setFromRaw] = useState('100');
  const [toRaw, setToRaw] = useState('');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [rateResult, setRateResult] = useState<RateResult | null>(null);
  const [rateLoading, setRateLoading] = useState(false);
  const [rateError, setRateError] = useState<string | null>(null);
  const [nbkPairUnavailable, setNbkPairUnavailable] = useState(false);

  const [multiRates, setMultiRates] = useState<MultiRatesResult | null>(null);
  const [multiLoading, setMultiLoading] = useState(false);

  const [pickerSide, setPickerSide] = useState<'from' | 'to' | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const t = TRANSLATIONS[settings.language];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Theme application
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldDark =
        settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
      root.classList.toggle('dark', shouldDark);
    };

    applyTheme();
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Language attribute sync
  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  // Back button / hash navigation support
  useEffect(() => {
    const onHashChange = () => {
      if (pickerSide) {
        setPickerSide(null);
      }
      setActiveTab(getTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [pickerSide]);

  const navigateTab = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.location.hash = `#${tab}`;
    }
  }, []);

  // Load dynamic currencies catalog once
  useEffect(() => {
    repository.getCurrenciesCatalog().then(setCatalog).catch(() => {});
  }, [repository]);

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        repository.cache.saveSettings(next);
        return next;
      });
    },
    [repository]
  );

  // Load primary rate
  const loadRate = useCallback(
    async (forceRefresh = false) => {
      setRateLoading(true);
      setRateError(null);
      setNbkPairUnavailable(false);

      try {
        const res = await repository.getRate(fromCode, toCode, settings.sourceMode, {
          date: selectedDate ?? undefined,
          forceRefresh,
        });
        setRateResult(res);
      } catch (err) {
        if (err instanceof NbkPairUnavailableError) {
          setNbkPairUnavailable(true);
          setRateResult(null);
        } else {
          setRateError(err instanceof Error ? err.message : 'Error');
        }
      } finally {
        setRateLoading(false);
      }
    },
    [repository, fromCode, toCode, settings.sourceMode, selectedDate]
  );

  // Load multi-currency watchlist
  const loadMultiRates = useCallback(
    async (forceRefresh = false) => {
      setMultiLoading(true);
      try {
        const res = await repository.getMultiRates(
          fromCode,
          settings.watchlist,
          settings.sourceMode,
          {
            date: selectedDate ?? undefined,
            forceRefresh,
          }
        );
        setMultiRates(res);
      } catch {
        // Watchlist gracefully keeps previous rates if a single pair fails
      } finally {
        setMultiLoading(false);
      }
    },
    [repository, fromCode, settings.watchlist, settings.sourceMode, selectedDate]
  );

  useEffect(() => {
    void loadRate(false);
  }, [loadRate]);

  useEffect(() => {
    void loadMultiRates(false);
  }, [loadMultiRates]);

  // Listen for network reconnection
  useEffect(() => {
    const onOnline = () => {
      void loadRate(true);
      void loadMultiRates(true);
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [loadRate, loadMultiRates]);

  const handleRefreshAll = useCallback(() => {
    void loadRate(true);
    void loadMultiRates(true);
  }, [loadRate, loadMultiRates]);

  const handleSwap = useCallback(() => {
    setFromCode(toCode);
    setToCode(fromCode);
  }, [fromCode, toCode]);

  const handleSelectCurrency = useCallback(
    (code: string) => {
      if (!pickerSide) return;
      if (pickerSide === 'from') {
        if (code === toCode) {
          setToCode(fromCode);
        }
        setFromCode(code);
      } else {
        if (code === fromCode) {
          setFromCode(toCode);
        }
        setToCode(code);
      }
      const nextRecents = [code, ...settings.recents.filter((c) => c !== code)].slice(
        0,
        MAX_RECENTS
      );
      updateSettings({ recents: nextRecents });
      setPickerSide(null);
    },
    [pickerSide, fromCode, toCode, settings.recents, updateSettings]
  );

  const handleToggleFavorite = useCallback(
    (code: string) => {
      const exists = settings.favorites.includes(code);
      const next = exists
        ? settings.favorites.filter((c) => c !== code)
        : [code, ...settings.favorites];
      updateSettings({ favorites: next });
    },
    [settings.favorites, updateSettings]
  );

  const handleUpdateAmount = useCallback((side: 'from' | 'to', normalized: string) => {
    if (side === 'from') {
      setFromRaw(normalized);
    } else {
      setToRaw(normalized);
    }
  }, []);

  const handleSaveHistory = useCallback(
    (payload: {
      fromAmount: string;
      toAmount: string;
      toAmountWithFee: string | null;
    }) => {
      if (!rateResult) return;
      const item: ConversionHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        from: fromCode,
        to: toCode,
        fromAmount: payload.fromAmount,
        toAmount: payload.toAmount,
        rate: rateResult.rate,
        rateDate: rateResult.date,
        provider: rateResult.provider,
        feePercent: settings.feeEnabled ? settings.feePercent : null,
        toAmountWithFee: payload.toAmountWithFee,
      };
      const updated = repository.cache.addConversion(item);
      setHistoryItems(updated);
    },
    [rateResult, fromCode, toCode, settings.feeEnabled, settings.feePercent, repository]
  );

  const handleRestoreHistoryItem = useCallback(
    (item: ConversionHistoryItem) => {
      setFromCode(item.from);
      setToCode(item.to);
      setActiveSide('from');
      setFromRaw(item.fromAmount.replace(/[\s\u00A0]/g, '').replace(',', '.'));
      setSelectedDate(null);
      navigateTab('converter');
    },
    [navigateTab]
  );

  const handleClearHistory = useCallback(() => {
    repository.cache.clearConversions();
    setHistoryItems([]);
  }, [repository]);

  const handleClearCache = useCallback(() => {
    repository.cache.clearRateCaches();
    showToast(t.settings.cacheCleared);
    void loadRate(true);
    void loadMultiRates(true);
  }, [repository, showToast, t.settings.cacheCleared, loadRate, loadMultiRates]);

  const navItems = useMemo(
    () => [
      { id: 'converter' as ActiveTab, label: t.nav.converter, Icon: ArrowLeftRight },
      { id: 'chart' as ActiveTab, label: t.nav.chart, Icon: LineChart },
      { id: 'history' as ActiveTab, label: t.nav.history, Icon: Clock },
      { id: 'settings' as ActiveTab, label: t.nav.settings, Icon: Settings },
    ],
    [t.nav]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] dark:bg-[#0B1117] text-[#0F172A] dark:text-[#F1F5F9]">
      {/* Top Bar: 3-zone desktop header / compact 52px mobile header */}
      <header className="sticky top-0 z-30 h-[52px] lg:h-16 bg-white/90 dark:bg-[#111922]/90 backdrop-blur-md border-b border-[#E2E8F0] dark:border-[#1E293B]">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Title */}
          <a
            href="#converter"
            onClick={(e) => {
              e.preventDefault();
              navigateTab('converter');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F] rounded-lg"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="64" height="64" rx="16" fill="#0D7A5F" />
              <path
                d="M18 23h28M32 23v23M22 16h20"
                stroke="#FFFFFF"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="46" cy="42" r="7" fill="#F59E0B" />
            </svg>
            <span className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
              {t.appName}
            </span>
          </a>

          {/* Zone 2: Desktop Single-Line Nav Links */}
          <nav
            className="hidden lg:flex items-center gap-6"
            aria-label="Primary navigation"
          >
            {navItems.map(({ id, label }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigateTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0D7A5F] dark:border-[#22B892] text-[#0D7A5F] dark:text-[#22B892]'
                      : 'border-transparent text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRefreshAll}
              aria-label={t.converter.refreshAria}
              className="min-h-[40px] lg:min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#0D7A5F] hover:bg-[#0A634D] text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0D7A5F]"
            >
              <RefreshCw
                className={`w-4 h-4 ${rateLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{t.converter.pullToRefreshHint}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 pt-4 pb-24 lg:pb-10">
        {activeTab === 'converter' && (
          <ConverterView
            fromCode={fromCode}
            toCode={toCode}
            activeSide={activeSide}
            fromRaw={fromRaw}
            toRaw={toRaw}
            selectedDate={selectedDate}
            rateResult={rateResult}
            rateLoading={rateLoading}
            rateError={rateError}
            nbkPairUnavailable={nbkPairUnavailable}
            multiRates={multiRates}
            multiLoading={multiLoading}
            settings={settings}
            catalog={catalog}
            t={t}
            onChangeSide={setActiveSide}
            onUpdateAmount={handleUpdateAmount}
            onSwap={handleSwap}
            onOpenPicker={setPickerSide}
            onRefresh={handleRefreshAll}
            onResetDate={() => setSelectedDate(null)}
            onSwitchToConsolidated={() => updateSettings({ sourceMode: 'consolidated' })}
            onSelectWatchlistCurrency={(code) => {
              setToCode(code);
              setActiveSide('from');
            }}
            onOpenWatchlistSettings={() => navigateTab('settings')}
            onSaveHistory={handleSaveHistory}
            onNotify={showToast}
          />
        )}

        {activeTab === 'chart' && (
          <ChartView
            fromCode={fromCode}
            toCode={toCode}
            sourceMode={settings.sourceMode}
            language={settings.language}
            catalog={catalog}
            repository={repository}
            t={t}
            onSwap={handleSwap}
            onOpenPicker={setPickerSide}
            onApplyDateToConverter={(date) => {
              setSelectedDate(date);
              navigateTab('converter');
            }}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            items={historyItems}
            t={t}
            onSelectItem={handleRestoreHistoryItem}
            onClearAll={handleClearHistory}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            t={t}
            onUpdateSettings={updateSettings}
            onClearCache={handleClearCache}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation (4 tabs, <= 60px + safe area) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#111922]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-[#1E293B] pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-4 h-[60px] items-center">
          {navItems.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => navigateTab(id)}
                aria-current={active ? 'page' : undefined}
                data-testid={`mobile-tab-${id}`}
                className={`h-full min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0D7A5F] dark:text-[#22B892]'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold tracking-tight truncate max-w-full">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Currency Picker Bottom Sheet */}
      <CurrencyPickerSheet
        open={pickerSide !== null}
        selectedCode={pickerSide === 'from' ? fromCode : toCode}
        catalog={catalog}
        favorites={settings.favorites}
        recents={settings.recents}
        language={settings.language}
        labels={t.picker}
        onSelect={handleSelectCurrency}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setPickerSide(null)}
      />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0F172A] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
