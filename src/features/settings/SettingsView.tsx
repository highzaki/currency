import React from 'react';
import { Check, Trash2 } from 'lucide-react';
import { CURATED_CURRENCIES } from '../../core/currencies';
import type { AppLanguage, AppSettings, AppTheme, SourceMode } from '../../data/types';
import type { TranslationStrings } from '../../l10n/translations';

interface SettingsViewProps {
  settings: AppSettings;
  t: TranslationStrings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearCache: () => void;
}

const FEE_PRESETS = [1, 2, 3, 5];
const WATCHLIST_CANDIDATES = CURATED_CURRENCIES.slice(0, 16);

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  t,
  onUpdateSettings,
  onClearCache,
}) => {
  const toggleWatchlistCode = (code: string) => {
    const exists = settings.watchlist.includes(code);
    if (exists && settings.watchlist.length <= 1) return;
    const next = exists
      ? settings.watchlist.filter((c) => c !== code)
      : [...settings.watchlist, code];
    onUpdateSettings({ watchlist: next });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
        {t.settings.title}
      </h1>

      {/* Source Mode */}
      <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
        <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          {t.settings.sourceSection}
        </h2>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {(
            [
              {
                id: 'consolidated' as SourceMode,
                title: t.settings.sourceConsolidated,
                desc: t.settings.sourceConsolidatedDesc,
              },
              {
                id: 'nbk' as SourceMode,
                title: t.settings.sourceNbk,
                desc: t.settings.sourceNbkDesc,
              },
            ] as const
          ).map((opt) => {
            const active = settings.sourceMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                data-testid={`source-mode-${opt.id}`}
                onClick={() => onUpdateSettings({ sourceMode: opt.id })}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0D7A5F] dark:border-[#22B892] bg-[#E6F4F0]/60 dark:bg-[#0D7A5F]/15'
                    : 'border-[#E2E8F0] dark:border-[#243242] hover:bg-[#F8FAFC] dark:hover:bg-[#1A2430]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                    {opt.title}
                  </span>
                  {active && (
                    <Check
                      className="w-4 h-4 text-[#0D7A5F] dark:text-[#22B892] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bank Fee Markup */}
      <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.settings.feeSection}
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              {t.settings.feeToggleDesc}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.feeEnabled}
            aria-label={t.settings.feeToggle}
            data-testid="toggle-fee"
            onClick={() => onUpdateSettings({ feeEnabled: !settings.feeEnabled })}
            className={`w-12 h-7 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
              settings.feeEnabled
                ? 'bg-[#0D7A5F] dark:bg-[#22B892]'
                : 'bg-[#CBD5E1] dark:bg-[#334155]'
            }`}
          >
            <span
              className={`block w-6 h-6 rounded-full bg-white shadow transition-transform ${
                settings.feeEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {settings.feeEnabled && (
          <div className="pt-2 border-t border-[#F1F5F9] dark:border-[#1E293B] flex flex-wrap items-center gap-2">
            <label
              htmlFor="fee-percent-input"
              className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]"
            >
              {t.settings.feePercentLabel}
            </label>
            <input
              id="fee-percent-input"
              type="number"
              min="0"
              max="25"
              step="0.5"
              value={settings.feePercent}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                onUpdateSettings({
                  feePercent: Number.isFinite(v) && v >= 0 ? Math.min(v, 25) : 0,
                });
              }}
              className="w-20 min-h-[40px] px-2.5 py-1 rounded-xl bg-[#F8FAFC] dark:bg-[#0D141C] border border-[#CBD5E1] dark:border-[#243242] font-mono-num text-sm text-[#0F172A] dark:text-[#F8FAFC]"
            />
            <div className="flex items-center gap-1.5">
              {FEE_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onUpdateSettings({ feePercent: p })}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-mono-num font-semibold cursor-pointer ${
                    settings.feePercent === p
                      ? 'bg-[#0D7A5F] text-white'
                      : 'bg-[#F1F5F9] dark:bg-[#1B2633] text-[#334155] dark:text-[#CBD5E1]'
                  }`}
                >
                  +{p}%
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Watchlist customization */}
      <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
        <div>
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.settings.watchlistSection}
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
            {t.settings.watchlistDesc}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {WATCHLIST_CANDIDATES.map((c) => {
            const checked = settings.watchlist.includes(c.code);
            return (
              <button
                key={c.code}
                type="button"
                aria-pressed={checked}
                onClick={() => toggleWatchlistCode(c.code)}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  checked
                    ? 'border-[#0D7A5F] dark:border-[#22B892] bg-[#E6F4F0]/60 dark:bg-[#0D7A5F]/15 text-[#0F172A] dark:text-[#F8FAFC]'
                    : 'border-[#E2E8F0] dark:border-[#243242] text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true">{c.flag}</span>
                  <span>{c.code}</span>
                </span>
                {checked && (
                  <Check className="w-3.5 h-3.5 text-[#0D7A5F] dark:text-[#22B892]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Language & Theme */}
      <div className="grid sm:grid-cols-2 gap-4">
        <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.settings.languageSection}
          </h2>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0D141C]">
            {(
              [
                { id: 'ru' as AppLanguage, label: 'Рус' },
                { id: 'kk' as AppLanguage, label: 'Қаз' },
                { id: 'en' as AppLanguage, label: 'Eng' },
              ] as const
            ).map((langOpt) => {
              const active = settings.language === langOpt.id;
              return (
                <button
                  key={langOpt.id}
                  type="button"
                  aria-pressed={active}
                  data-testid={`lang-${langOpt.id}`}
                  onClick={() => onUpdateSettings({ language: langOpt.id })}
                  className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-white dark:bg-[#1B2633] text-[#0D7A5F] dark:text-[#22B892] shadow-xs'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  {langOpt.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.settings.themeSection}
          </h2>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0D141C]">
            {(
              [
                { id: 'system' as AppTheme, label: t.settings.themeSystem },
                { id: 'light' as AppTheme, label: t.settings.themeLight },
                { id: 'dark' as AppTheme, label: t.settings.themeDark },
              ] as const
            ).map((themeOpt) => {
              const active = settings.theme === themeOpt.id;
              return (
                <button
                  key={themeOpt.id}
                  type="button"
                  aria-pressed={active}
                  data-testid={`theme-${themeOpt.id}`}
                  onClick={() => onUpdateSettings({ theme: themeOpt.id })}
                  className={`min-h-[42px] px-1 rounded-lg text-xs font-semibold truncate cursor-pointer transition-colors ${
                    active
                      ? 'bg-white dark:bg-[#1B2633] text-[#0D7A5F] dark:text-[#22B892] shadow-xs'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  {themeOpt.label}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Cache & Sources */}
      <section className="rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.settings.cacheSection}
          </h2>
          <button
            type="button"
            onClick={onClearCache}
            className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#F4F6F5] dark:bg-[#1B2633] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#E2E8F0] dark:hover:bg-[#243242] flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>{t.settings.clearCache}</span>
          </button>
        </div>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          {t.settings.dataSourcesInfo}
        </p>
      </section>
    </div>
  );
};
