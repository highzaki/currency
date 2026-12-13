import React from 'react';
import { Clock, Trash2 } from 'lucide-react';
import type { ConversionHistoryItem } from '../../data/types';
import { formatDisplayDate, tReplace, type TranslationStrings } from '../../l10n/translations';

interface HistoryViewProps {
  items: ConversionHistoryItem[];
  t: TranslationStrings;
  onSelectItem: (item: ConversionHistoryItem) => void;
  onClearAll: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  items,
  t,
  onSelectItem,
  onClearAll,
}) => {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.history.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#94A3B8]">
            {t.history.subtitle}
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#DC2626] dark:text-[#F87171] hover:bg-[#FEE2E2]/60 dark:hover:bg-[#3B181C] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>{t.history.clearAll}</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl p-8 sm:p-12 bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] text-center space-y-2">
          <Clock
            className="w-9 h-9 text-[#94A3B8] mx-auto"
            aria-hidden="true"
          />
          <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {t.history.emptyTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#94A3B8] max-w-md mx-auto">
            {t.history.emptyDesc}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#131C26] border border-[#E2E8F0] dark:border-[#1E293B] divide-y divide-[#F1F5F9] dark:divide-[#1E293B] overflow-hidden">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(item)}
              aria-label={`${t.history.restoreAria}: ${item.fromAmount} ${item.from} = ${item.toAmount} ${item.to}`}
              className="w-full p-4 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#192430] transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="font-mono-num font-bold text-sm sm:text-base text-[#0F172A] dark:text-[#F8FAFC]">
                  {item.fromAmount} {item.from} → {item.toAmount} {item.to}
                </div>
                <div className="text-xs text-[#64748B] dark:text-[#94A3B8] flex flex-wrap items-center gap-x-2">
                  <span>{formatDisplayDate(item.rateDate)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t.sources[item.provider]}</span>
                  {item.feePercent && item.toAmountWithFee && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0D7A5F] dark:text-[#22B892] font-medium">
                        {tReplace(t.history.feeApplied, { fee: item.feePercent })}: {item.toAmountWithFee} {item.to}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="text-xs font-mono-num text-[#64748B] dark:text-[#94A3B8]">
                {new Date(item.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
