import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  BookmarkPlus,
  Calendar,
  ChevronDown,
  Copy,
  Keyboard,
  RefreshCw,
  Share2,
  SlidersHorizontal,
  WifiOff,
} from 'lucide-react';
import Decimal from 'decimal.js';
import { getCurrencyMeta } from '../../core/currencies';
import {
  applyMarkupFee,
  convertForward,
  convertReverse,
  decimalToEditableString,
  formatEditableAmount,
  formatExchangeRate,
  formatMoney,
  getLocaleDecimalSeparator,
  invertRate,
  parseAmountDecimal,
  sanitizeAmountInput,
} from '../../core/decimalMath';
import { NumericKeypad } from '../../components/NumericKeypad';
import type {
  AppLanguage,
  AppSettings,
  CurrencyMeta,
  MultiRatesResult,
  RateResult,
} from '../../data/types';
import {
  formatDisplayDate,
  tReplace,
  type TranslationStrings,
} from '../../l10n/translations';

interface ConverterViewProps {
  fromCode: string;
  toCode: string;
  activeSide: 'from' | 'to';
  fromRaw: string;
  toRaw: string;
  selectedDate: string | null;
  rateResult: RateResult | null;
  rateLoading: boolean;
  rateError: string | null;
  nbkPairUnavailable: boolean;
  multiRates: MultiRatesResult | null;
  multiLoading: boolean;
  settings: AppSettings;
  catalog: CurrencyMeta[];
  t: TranslationStrings;
  onChangeSide: (side: 'from' | 'to') => void;
  onUpdateAmount: (side: 'from' | 'to', normalized: string) => void;
  onSwap: () => void;
  onOpenPicker: (side: 'from' | 'to') => void;
  onRefresh: () => void;
  onResetDate: () => void;
  onSwitchToConsolidated: () => void;
  onSelectWatchlistCurrency: (code: string) => void;
  onOpenWatchlistSettings: () => void;
  onSaveHistory: (payload: {
    fromAmount: string;
    toAmount: string;
    toAmountWithFee: string | null;
  }) => void;
  onNotify: (msg: string) => void;
}

export const ConverterView: React.FC<ConverterViewProps> = ({
  fromCode,
  toCode,
  activeSide,
  fromRaw,
  toRaw,
  selectedDate,
  rateResult,
  rateLoading,
  rateError,
  nbkPairUnavailable,
  multiRates,
  multiLoading,
  settings,
  catalog,
  t,
  onChangeSide,
  onUpdateAmount,
  onSwap,
  onOpenPicker,
  onRefresh,
  onResetDate,
  onSwitchToConsolidated,
  onSelectWatchlistCurrency,
  onOpenWatchlistSettings,
  onSaveHistory,
  onNotify,
}) => {
  const [showKeypad, setShowKeypad] = useState(true);
  const [pullOffset, setPullOffset] = useState(0);
  const touchStartYRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const lang: AppLanguage = settings.language;
  const decimalSep: ',' | '.' = getLocaleDecimalSeparator(lang);

  const fromMeta = getCurrencyMeta(fromCode, catalog);
  const toMeta = getCurrencyMeta(toCode, catalog);

  const currentRate = fromCode === toCode ? 1 : rateResult?.rate ?? null;
  const inverseRate = currentRate ? invertRate(currentRate) : null;

  // Compute displayed values for both sides using Decimal
  let displayFrom = '';
  let displayTo = '';
  let computedToDecimal: Decimal | null = null;
  let computedFromDecimal: Decimal | null = null;

  if (activeSide === 'from') {
    displayFrom = formatEditableAmount(fromRaw, decimalSep);
    if (currentRate && fromRaw) {
      computedToDecimal = convertForward(fromRaw, currentRate);
      displayTo = computedToDecimal
        ? formatMoney(computedToDecimal, toMeta.digits, lang)
        : '';
    }
  } else {
    displayTo = formatEditableAmount(toRaw, decimalSep);
    if (currentRate && toRaw) {
      computedFromDecimal = convertReverse(toRaw, currentRate);
      displayFrom = computedFromDecimal
        ? formatMoney(computedFromDecimal, fromMeta.digits, lang)
        : '';
    }
  }

  // Numeric strings for copy/share/history
  const effectiveFromDecimal =
    activeSide === 'from' ? parseAmountDecimal(fromRaw) : computedFromDecimal;
  const effectiveToDecimal =
    activeSide === 'from' ? computedToDecimal : parseAmountDecimal(toRaw);

  const formattedFromFinal = effectiveFromDecimal
    ? formatMoney(effectiveFromDecimal, fromMeta.digits, lang)
    : '';
  const formattedToFinal = effectiveToDecimal
    ? formatMoney(effectiveToDecimal, toMeta.digits, lang)
    : '';

  const feeDecimal =
    settings.feeEnabled && settings.feePercent > 0 && effectiveToDecimal
      ? applyMarkupFee(effectiveToDecimal, settings.feePercent)
      : null;
  const formattedToWithFee = feeDecimal
    ? formatMoney(feeDecimal, toMeta.digits, lang)
    : null;

  // Custom keypad handlers apply to whichever side is active
  const getEditableRawForActive = (): string => {
    if (activeSide === 'from') return fromRaw;
    return toRaw;
  };

  const handleKeypadDigit = (digit: string) => {
    const cur = getEditableRawForActive();
    const next = sanitizeAmountInput(cur + digit);
    onUpdateAmount(activeSide, next);
  };

  const handleKeypadDecimal = () => {
    const cur = getEditableRawForActive();
    if (cur.includes('.')) return;
    const next = cur === '' ? '0.' : `${cur}.`;
    onUpdateAmount(activeSide, next);
  };

  const handleKeypadBackspace = () => {
    const cur = getEditableRawForActive();
    if (!cur) return;
    onUpdateAmount(activeSide, cur.slice(0, -1));
  };

  const handleKeypadClear = () => {
    onUpdateAmount(activeSide, '');
  };

  const handlePhysicalInput = (side: 'from' | 'to', value: string) => {
    onChangeSide(side);
    onUpdateAmount(side, sanitizeAmountInput(value));
  };

  const handleCardFocus = (side: 'from' | 'to') => {
    if (side === activeSide) return;
    // Populate raw editable string for the newly focused side from current computed value
    if (side === 'to' && computedToDecimal) {
      onUpdateAmount('to', decimalToEditableString(computedToDecimal, toMeta.digits));
    } else if (side === 'from' && computedFromDecimal) {
      onUpdateAmount('from', decimalToEditableString(computedFromDecimal, fromMeta.digits));
    }
    onChangeSide(side);
  };

  const triggerHaptic = (ms = 10) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  };

  const handleCopy = async () => {
    if (!formattedToFinal) return;
    triggerHaptic(10);
    const copyText = `${formattedToFinal} ${toCode}`;
    try {
      await navigator.clipboard?.writeText(copyText);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    if (formattedFromFinal) {
      onSaveHistory({
        fromAmount: formattedFromFinal,
        toAmount: formattedToFinal,
        toAmountWithFee: formattedToWithFee,
      });
    }
    onNotify(t.converter.copiedToast);
  };

  const handleShare = async () => {
    if (!formattedFromFinal || !formattedToFinal || !rateResult) return;
    triggerHaptic(10);
    const shareText = tReplace(t.converter.shareTemplate, {
      fromAmount: formattedFromFinal,
      from: fromCode,
      toAmount: formattedToFinal,
      to: toCode,
      rate: formatExchangeRate(currentRate, lang),
      date: formatDisplayDate(rateResult.date),
      source: t.sources[rateResult.provider],
    });
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${fromCode} → ${toCode}`,
          text: shareText,
        });
        return;
      } catch {
        // User cancelled or share unsupported, fall through to clipboard
      }
    }
    try {
      await navigator.clipboard?.writeText(shareText);
    } catch {
      // Ignore
    }
    onNotify(t.converter.copiedToast);
  };

  const handleSaveExplicit = () => {
    if (!formattedFromFinal || !formattedToFinal) return;
    triggerHaptic(8);
    onSaveHistory({
      fromAmount: formattedFromFinal,
      toAmount: formattedToFinal,
      toAmountWithFee: formattedToWithFee,
    });
    onNotify(t.converter.savedToast);
  };

  // Pull-to-refresh touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY <= 4 && e.touches.length === 1) {
      touchStartYRef.current = e.touches[0].clientY;
    } else {
      touchStartYRef.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const dy = e.touches[0].clientY - touchStartYRef.current;
    if (dy > 0 && dy < 110) {
      setPullOffset(dy);
    }
  };

  const handleTouchEnd = () => {
    if (pullOffset > 64) {
      triggerHaptic(10);
      onRefresh();
    }
    touchStartYRef.current = null;
    setPullOffset(0);
  };

  // Long press to copy on output display
  const startLongPress = () => {
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      void handleCopy();
    }, 520);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  // Multi-currency watchlist computation
  const watchlistCodes = settings.watchlist.filter((c) => c !== fromCode);
  const amountForMulti = effectiveFromDecimal;

  return (
    <div
      className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0 items-start"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull-to-refresh indicator */}
      {pullOffset > 16 && (
        <div className="lg:col-span-12 flex items-center justify-center py-1 text-xs font-medium text-[#0D7A5F] dark:text-[#22B892]">
          <RefreshCw
            className={`w-4 h-4 mr-1.5 ${pullOffset > 64 ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {t.converter.pullToRefreshHint}
        </div>
      )}

      {/* Left Column: Primary Converter Cards + Custom Keypad */}
      <div className="lg:col-span-7 space-y-3">
        {/* Offline Banner */}
        {rateResult?.isOfflineCache && (
          <div
            role="status"
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FEF3C7] dark:bg-[#3A280A] border border-[#F59E0B]/40 text-[#92400E] dark:text-[#FDE68A] text-sm font-medium"
          >
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {tReplace(t.converter.offlineBanner, {
                date: formatDisplayDate(rateResult.date),
              })}
            </span>
          </div>
        )}

        {/* NBK Fallback Warning */}
        {rateResult?.isNbkFallbackNotice && (
          <div
            role="alert"
            className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#FEF3C7] dark:bg-[#3A280A] border border-[#F59E0B]/40 text-[#92400E] dark:text-[#FDE68A] text-xs sm:text-sm font-medium"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.converter.nbkFallbackWarning}</span>
          </div>
        )}

        {/* Historical date notice */}
        {selectedDate && (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#E6F4F0] dark:bg-[#0D7A5F]/20 border border-[#0D7A5F]/25 text-xs sm:text-sm text-[#0A5E49] dark:text-[#5EEAD4]">
            <div className="flex items-center gap-2 min-w-0">
              <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate font-medium">
                {t.converter.historicalDateLabel}: {formatDisplayDate(selectedDate)}
              </span>
            </div>
            <button
              type="button"
              onClick={onResetDate}
              className="shrink-0 font-semibold underline underline-offset-2 cursor-pointer min-h-[36px] px-2"
            >
              {t.converter.resetDate}
            </button>
          </div>
        )}

        {/* Dual Input Stack */}
        <div className="relative space-y-2">
          {/* FROM Card */}
          <div
            className={`rounded-2xl p-3.5 sm:p-4 bg-white dark:bg-[#131C26] border transition-colors ${
              activeSide === 'from'
                ? 'border-[#0D7A5F] dark:border-[#22B892] ring-1 ring-[#0D7A5F]/20 dark:ring-[#22B892]/20'
                : 'border-[#E2E8F0] dark:border-[#1E293B]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="amount-from"
                className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]"
              >
                {t.converter.giveLabel}
              </label>
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                {fromMeta.names[lang]}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenPicker('from')}
                aria-label={`${t.converter.selectCurrencyAria}: ${fromCode}`}
                data-testid="picker-from"
                className="min-h-[48px] px-2.5 py-1.5 -ml-1 rounded-xl flex items-center gap-2 bg-[#F4F6F5] dark:bg-[#1B2633] hover:bg-[#E8ECEA] dark:hover:bg-[#243242] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F]"
              >
                <span className="text-xl leading-none" aria-hidden="true">
                  {fromMeta.flag}
                </span>
                <span className="font-bold text-base text-[#0F172A] dark:text-[#F8FAFC]">
                  {fromCode}
                </span>
                <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" aria-hidden="true" />
              </button>

              <input
                id="amount-from"
                data-testid="input-from"
                type="text"
                inputMode="none"
                value={displayFrom}
                placeholder="0"
                onFocus={() => handleCardFocus('from')}
                onChange={(e) => handlePhysicalInput('from', e.target.value)}
                aria-label={`${t.converter.giveLabel} (${fromCode})`}
                className="w-full min-w-0 text-right text-2xl sm:text-3xl font-bold font-mono-num bg-transparent text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#CBD5E1] dark:placeholder-[#334155] focus:outline-none"
              />
            </div>
          </div>

          {/* Swap Button */}
          <div className="flex justify-center -my-3 relative z-10 pointer-events-none">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(12);
                onSwap();
              }}
              aria-label={t.converter.swapAria}
              data-testid="swap-button"
              className="pointer-events-auto min-w-[48px] min-h-[48px] w-12 h-12 rounded-full bg-white dark:bg-[#17212B] border border-[#CBD5E1] dark:border-[#2A3B4D] shadow-sm hover:bg-[#F8FAFC] dark:hover:bg-[#1F2D3B] active:scale-95 transition-all flex items-center justify-center text-[#0D7A5F] dark:text-[#22B892] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F]"
            >
              <ArrowUpDown className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* TO Card */}
          <div
            onPointerDown={startLongPress}
            onPointerUp={cancelLongPress}
            onPointerLeave={cancelLongPress}
            className={`rounded-2xl p-3.5 sm:p-4 bg-white dark:bg-[#131C26] border transition-colors ${
              activeSide === 'to'
                ? 'border-[#0D7A5F] dark:border-[#22B892] ring-1 ring-[#0D7A5F]/20 dark:ring-[#22B892]/20'
                : 'border-[#E2E8F0] dark:border-[#1E293B]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="amount-to"
                className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]"
              >
                {t.converter.receiveLabel}
              </label>
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                {toMeta.names[lang]}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onOpenPicker('to')}
                aria-label={`${t.converter.selectCurrencyAria}: ${toCode}`}
                data-testid="picker-to"
                className="min-h-[48px] px-2.5 py-1.5 -ml-1 rounded-xl flex items-center gap-2 bg-[#F4F6F5] dark:bg-[#1B2633] hover:bg-[#E8ECEA] dark:hover:bg-[#243242] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F]"
              >
                <span className="text-xl leading-none" aria-hidden="true">
                  {toMeta.flag}
                </span>
                <span className="font-bold text-base text-[#0F172A] dark:text-[#F8FAFC]">
                  {toCode}
                </span>
                <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" aria-hidden="true" />
              </button>

              {rateLoading && !currentRate ? (
                <div className="h-9 w-36 rounded-lg bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse" />
              ) : (
                <input
                  id="amount-to"
                  data-testid="input-to"
                  type="text"
                  inputMode="none"
                  value={displayTo}
                  placeholder="0"
                  onFocus={() => handleCardFocus('to')}
                  onChange={(e) => handlePhysicalInput('to', e.target.value)}
                  aria-label={`${t.converter.receiveLabel} (${toCode})`}
                  className="w-full min-w-0 text-right text-2xl sm:text-3xl font-bold font-mono-num bg-transparent text-[#0D7A5F] dark:text-[#22B892] placeholder-[#CBD5E1] dark:placeholder-[#334155] focus:outline-none"
                />
              )}
            </div>

            {/* Optional Bank Markup Fee Line */}
            {formattedToWithFee && (
              <div
                className="mt-2.5 pt-2.5 border-t border-[#F1F5F9] dark:border-[#1E293B] flex items-center justify-between gap-2 text-xs sm:text-sm"
                data-testid="fee-result"
              >
                <span className="text-[#64748B] dark:text-[#94A3B8]">
                  {tReplace(t.converter.withFeeLabel, { fee: settings.feePercent })}
                </span>
                <span className="font-mono-num font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {formattedToWithFee} {toMeta.symbol}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* NBK Missing Pair Explicit State */}
        {nbkPairUnavailable && (
          <div
            role="alert"
            data-testid="nbk-unavailable-box"
            className="rounded-2xl p-4 bg-[#FEF2F2] dark:bg-[#2C1215] border border-[#FECACA] dark:border-[#5C2329] space-y-2.5"
          >
            <div className="font-semibold text-sm text-[#991B1B] dark:text-[#FCA5A5]">
              {t.converter.nbkMissingTitle}
            </div>
            <p className="text-xs sm:text-sm text-[#7F1D1D] dark:text-[#FECACA]">
              {tReplace(t.converter.nbkMissingDesc, { from: fromCode, to: toCode })}
            </p>
            <button
              type="button"
              onClick={onSwitchToConsolidated}
              className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#0D7A5F] text-white hover:bg-[#0A634D] transition-colors cursor-pointer"
            >
              {t.converter.switchToConsolidated}
            </button>
          </div>
        )}

        {/* Generic Error State with Retry */}
        {rateError && !nbkPairUnavailable && (
          <div
            role="alert"
            className="rounded-2xl p-4 bg-[#FEF2F2] dark:bg-[#2C1215] border border-[#FECACA] dark:border-[#5C2329] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="text-sm text-[#991B1B] dark:text-[#FCA5A5]">
              {t.converter.errorTitle}
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold bg-[#991B1B] text-white hover:bg-[#7F1D1D] transition-colors cursor-pointer"
            >
              {t.converter.retry}
            </button>
          </div>
        )}

        {/* Rate Metadata & Actions Card */}
        <div className="rounded-2xl p-3.5 sm:p-4 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
          {fromCode === toCode ? (
            <p className="text-sm font-medium text-[#334155] dark:text-[#CBD5E1]">
              {t.converter.sameCurrencyNote}
            </p>
          ) : (
            <div
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm"
              aria-live="polite"
            >
              <div className="font-mono-num font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                1 {fromCode} = {formatExchangeRate(currentRate, lang)} {toCode}
              </div>
              <div className="font-mono-num text-xs sm:text-sm text-[#64748B] dark:text-[#94A3B8]">
                1 {toCode} = {formatExchangeRate(inverseRate, lang)} {fromCode}
              </div>
            </div>
          )}

          {/* Unboxed clean metadata line */}
          {rateResult && fromCode !== toCode && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <span>
                {tReplace(t.converter.rateOfDate, {
                  date: formatDisplayDate(rateResult.date),
                })}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t.sources[rateResult.provider]}</span>
            </div>
          )}

          {/* Action buttons: compact single row on 390px, wraps cleanly at 320px */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!formattedToFinal}
              className="min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#F4F6F5] dark:bg-[#1B2633] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#E6ECE9] dark:hover:bg-[#243242] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.converter.copyResult}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              disabled={!formattedToFinal || !rateResult}
              className="min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#F4F6F5] dark:bg-[#1B2633] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#E6ECE9] dark:hover:bg-[#243242] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.converter.shareResult}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveExplicit}
              disabled={!formattedToFinal}
              aria-label={t.converter.saveToHistory}
              className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#F4F6F5] dark:bg-[#1B2633] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#E6ECE9] dark:hover:bg-[#243242] disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
            >
              <BookmarkPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.converter.saveToHistory}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowKeypad((prev) => !prev)}
              aria-expanded={showKeypad}
              aria-label={showKeypad ? t.converter.keypadToggleHide : t.converter.keypadToggleShow}
              className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white flex items-center justify-center gap-1.5 ml-auto cursor-pointer transition-colors shrink-0"
            >
              <Keyboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {showKeypad ? t.converter.keypadToggleHide : t.converter.keypadToggleShow}
              </span>
            </button>
          </div>

          <p className="text-[11px] sm:text-xs text-[#64748B] dark:text-[#94A3B8] pt-1 border-t border-[#F1F5F9] dark:border-[#1E293B]">
            {t.converter.disclaimer}
          </p>
        </div>

        {/* Custom Digital Keypad */}
        {showKeypad && (
          <NumericKeypad
            decimalSeparator={decimalSep}
            labels={t.keypad}
            onDigit={handleKeypadDigit}
            onDecimal={handleKeypadDecimal}
            onBackspace={handleKeypadBackspace}
            onClear={handleKeypadClear}
          />
        )}
      </div>

      {/* Right Column: Multi-Currency Quick Watchlist */}
      <aside className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#F1F5F9] dark:border-[#1E293B]">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.converter.multiCurrencyTitle}
            </h2>
            {amountForMulti && (
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono-num">
                {formattedFromFinal} {fromCode}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenWatchlistSettings}
            className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#0D7A5F] dark:text-[#22B892] hover:bg-[#E6F4F0] dark:hover:bg-[#0D7A5F]/15 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.converter.customizeList}</span>
          </button>
        </div>

        <div className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B]" data-testid="watchlist-rows">
          {watchlistCodes.map((code) => {
            const meta = getCurrencyMeta(code, catalog);
            const r = multiRates?.rates?.[code];
            const converted =
              amountForMulti && typeof r === 'number'
                ? amountForMulti.times(new Decimal(r))
                : null;
            const isActiveTarget = code === toCode;

            return (
              <button
                key={code}
                type="button"
                onClick={() => onSelectWatchlistCurrency(code)}
                className={`w-full min-h-[58px] px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  isActiveTarget
                    ? 'bg-[#E6F4F0]/70 dark:bg-[#0D7A5F]/15'
                    : 'hover:bg-[#F8FAFC] dark:hover:bg-[#192430]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl leading-none shrink-0" aria-hidden="true">
                    {meta.flag}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                      {code}
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                      {meta.names[lang]}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {multiLoading && !r ? (
                    <div className="h-5 w-20 rounded bg-[#E2E8F0] dark:bg-[#1E293B] animate-pulse ml-auto" />
                  ) : (
                    <>
                      <div className="font-mono-num font-semibold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                        {converted ? `${formatMoney(converted, meta.digits, lang)} ${meta.symbol}` : '—'}
                      </div>
                      <div className="font-mono-num text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {typeof r === 'number' ? `1 ${fromCode} = ${formatExchangeRate(r, lang)}` : '—'}
                      </div>
                    </>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
