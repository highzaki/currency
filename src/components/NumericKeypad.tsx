import React from 'react';
import { Delete } from 'lucide-react';
import type { TranslationStrings } from '../l10n/translations';
import { tReplace } from '../l10n/translations';

interface NumericKeypadProps {
  decimalSeparator: ',' | '.';
  labels: TranslationStrings['keypad'];
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onBackspace: () => void;
  onClear: () => void;
}

const DIGITS_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export const NumericKeypad: React.FC<NumericKeypadProps> = ({
  decimalSeparator,
  labels,
  onDigit,
  onDecimal,
  onBackspace,
  onClear,
}) => {
  const triggerHaptic = () => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(6);
    }
  };

  const btnClass =
    'min-h-[48px] h-12 rounded-xl text-xl font-semibold font-mono-num select-none ' +
    'bg-white dark:bg-[#17212B] text-[#0F172A] dark:text-[#F1F5F9] ' +
    'border border-[#E2E8F0] dark:border-[#243242] ' +
    'hover:bg-[#F1F5F9] dark:hover:bg-[#1E2B38] ' +
    'active:scale-[0.97] transition-all duration-150 ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F] dark:focus-visible:ring-[#22B892] ' +
    'flex items-center justify-center cursor-pointer';

  return (
    <div
      className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-[#EEF2F1] dark:bg-[#0F1720] border border-[#E2E8F0] dark:border-[#1E293B]"
      role="group"
      aria-label="Numeric keypad"
      data-testid="custom-keypad"
    >
      {DIGITS_ROWS.flat().map((digit) => (
        <button
          key={digit}
          type="button"
          className={btnClass}
          aria-label={tReplace(labels.digitAria, { digit })}
          onClick={() => {
            triggerHaptic();
            onDigit(digit);
          }}
        >
          {digit}
        </button>
      ))}

      <button
        type="button"
        className={btnClass}
        aria-label={labels.decimalAria}
        onClick={() => {
          triggerHaptic();
          onDecimal();
        }}
      >
        {decimalSeparator}
      </button>

      <button
        type="button"
        className={btnClass}
        aria-label={tReplace(labels.digitAria, { digit: '0' })}
        onClick={() => {
          triggerHaptic();
          onDigit('0');
        }}
      >
        0
      </button>

      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          className={
            'min-h-[48px] h-12 rounded-xl flex items-center justify-center select-none cursor-pointer ' +
            'bg-[#E4ECEA] dark:bg-[#1B2834] text-[#0F172A] dark:text-[#E2E8F0] ' +
            'border border-[#CBD5E1] dark:border-[#2A3B4D] ' +
            'hover:bg-[#D5E3DF] dark:hover:bg-[#233444] active:scale-[0.97] transition-all duration-150 ' +
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D7A5F]'
          }
          aria-label={labels.backspaceAria}
          onClick={() => {
            triggerHaptic();
            onBackspace();
          }}
        >
          <Delete className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          className={
            'min-h-[48px] h-12 rounded-xl text-sm font-bold flex items-center justify-center select-none cursor-pointer ' +
            'bg-[#FEE2E2] dark:bg-[#3B181C] text-[#991B1B] dark:text-[#FCA5A5] ' +
            'border border-[#FECACA] dark:border-[#5C2329] ' +
            'hover:bg-[#FECACA] dark:hover:bg-[#4D1F24] active:scale-[0.97] transition-all duration-150 ' +
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]'
          }
          aria-label={labels.clearAria}
          onClick={() => {
            triggerHaptic();
            onClear();
          }}
        >
          C
        </button>
      </div>
    </div>
  );
};
