import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Star, X } from 'lucide-react';
import { getCurrencyMeta, matchesCurrencyQuery } from '../core/currencies';
import type { AppLanguage, CurrencyMeta } from '../data/types';
import type { TranslationStrings } from '../l10n/translations';

interface CurrencyPickerSheetProps {
  open: boolean;
  selectedCode: string;
  catalog: CurrencyMeta[];
  favorites: string[];
  recents: string[];
  language: AppLanguage;
  labels: TranslationStrings['picker'];
  onSelect: (code: string) => void;
  onToggleFavorite: (code: string) => void;
  onClose: () => void;
}

export const CurrencyPickerSheet: React.FC<CurrencyPickerSheetProps> = ({
  open,
  selectedCode,
  catalog,
  favorites,
  recents,
  language,
  labels,
  onSelect,
  onToggleFavorite,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const filteredAll = useMemo(() => {
    return catalog.filter((item) => matchesCurrencyQuery(item, query));
  }, [catalog, query]);

  const favoriteItems = useMemo(() => {
    if (query.trim()) return [];
    return favorites
      .map((code) => getCurrencyMeta(code, catalog))
      .filter((item, idx, arr) => arr.findIndex((x) => x.code === item.code) === idx);
  }, [favorites, catalog, query]);

  const recentItems = useMemo(() => {
    if (query.trim()) return [];
    const favSet = new Set(favorites);
    return recents
      .filter((code) => !favSet.has(code))
      .map((code) => getCurrencyMeta(code, catalog))
      .filter((item, idx, arr) => arr.findIndex((x) => x.code === item.code) === idx)
      .slice(0, 8);
  }, [recents, favorites, catalog, query]);

  if (!open) return null;

  const renderRow = (item: CurrencyMeta, sectionKey: string) => {
    const isSelected = item.code === selectedCode;
    const isFav = favorites.includes(item.code);
    const localizedName = item.names[language] || item.names.en;
    const localizedCountry = item.countries[language] || item.countries.en;

    return (
      <div
        key={`${sectionKey}-${item.code}`}
        className={`flex items-center justify-between gap-2 px-4 py-2 border-b border-[#F1F5F9] dark:border-[#1E293B] transition-colors ${
          isSelected
            ? 'bg-[#E6F4F0] dark:bg-[#0D7A5F]/20'
            : 'hover:bg-[#F8FAFC] dark:hover:bg-[#1A2430]'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelect(item.code)}
          className="flex-1 min-h-[48px] flex items-center gap-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F] rounded-lg px-1"
        >
          <span className="text-2xl leading-none select-none shrink-0" aria-hidden="true">
            {item.flag}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-sm text-[#0F172A] dark:text-[#F8FAFC]">
                {item.code}
              </span>
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono-num">
                {item.symbol}
              </span>
            </div>
            <p className="text-sm text-[#334155] dark:text-[#CBD5E1] truncate">
              {localizedName}
              {localizedCountry ? ` · ${localizedCountry}` : ''}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(item.code)}
          aria-label={isFav ? `${labels.removeFavoriteAria} ${item.code}` : `${labels.addFavoriteAria} ${item.code}`}
          aria-pressed={isFav}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#94A3B8] hover:text-[#D97706] dark:hover:text-[#FBBF24] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F]"
        >
          <Star
            className={`w-5 h-5 ${
              isFav ? 'fill-[#F59E0B] text-[#F59E0B]' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={labels.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-[#111922] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E2E8F0] dark:border-[#1E293B] flex flex-col max-h-[86vh] overflow-hidden">
        {/* Drag handle for mobile bottom sheet */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#CBD5E1] dark:bg-[#334155]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] dark:border-[#1E293B]">
          <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {labels.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeAria}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#64748B] hover:text-[#0F172A] dark:text-[#94A3B8] dark:hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-[#E2E8F0] dark:border-[#1E293B] bg-[#F8FAFC] dark:bg-[#0D141C]">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[#17212B] border border-[#CBD5E1] dark:border-[#243242] text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#0D7A5F]"
            />
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto flex-1 pb-safe">
          {favoriteItems.length > 0 && (
            <section>
              <div className="px-4 py-2 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] bg-[#F8FAFC] dark:bg-[#0E161E] border-b border-[#E2E8F0] dark:border-[#1E293B]">
                {labels.favorites}
              </div>
              {favoriteItems.map((item) => renderRow(item, 'fav'))}
            </section>
          )}

          {recentItems.length > 0 && (
            <section>
              <div className="px-4 py-2 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] bg-[#F8FAFC] dark:bg-[#0E161E] border-b border-[#E2E8F0] dark:border-[#1E293B]">
                {labels.recents}
              </div>
              {recentItems.map((item) => renderRow(item, 'rec'))}
            </section>
          )}

          <section>
            <div className="px-4 py-2 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] bg-[#F8FAFC] dark:bg-[#0E161E] border-b border-[#E2E8F0] dark:border-[#1E293B]">
              {labels.allCurrencies}
            </div>
            {filteredAll.length === 0 ? (
              <div className="py-12 px-4 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
                {labels.emptySearch}
              </div>
            ) : (
              filteredAll.map((item) => renderRow(item, 'all'))
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
