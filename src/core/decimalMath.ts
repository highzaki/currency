import Decimal from 'decimal.js';

// Configure high precision for intermediate financial calculations
Decimal.set({ precision: 28, rounding: Decimal.ROUND_HALF_UP });

/**
 * Sanitizes raw user input for currency amounts.
 * Accepts dots and commas as decimal separator, ignores spaces (thousand separators),
 * strips negative signs and non-numeric characters, and ensures at most one decimal separator.
 */
export function sanitizeAmountInput(raw: string): string {
  if (!raw) return '';
  // Remove spaces and non-breaking spaces
  const noSpaces = raw.replace(/[\s\u00A0]/g, '');
  // Replace comma with dot for internal normalized string
  let normalized = '';
  let hasDot = false;

  for (const ch of noSpaces) {
    if (ch >= '0' && ch <= '9') {
      normalized += ch;
    } else if ((ch === '.' || ch === ',') && !hasDot) {
      normalized += normalized.length === 0 ? '0.' : '.';
      hasDot = true;
    }
  }

  // Strip unnecessary leading zeros (e.g. "007" -> "7", keep "0" or "0.5")
  if (normalized.length > 1 && normalized.startsWith('0') && normalized[1] !== '.') {
    normalized = normalized.replace(/^0+/, '');
    if (normalized === '' || normalized.startsWith('.')) {
      normalized = '0' + normalized;
    }
  }

  // Limit fractional length to 8 digits to prevent absurd inputs
  const dotIdx = normalized.indexOf('.');
  if (dotIdx !== -1 && normalized.length - dotIdx - 1 > 8) {
    normalized = normalized.slice(0, dotIdx + 9);
  }

  return normalized;
}

/**
 * Parses a sanitized or raw amount string into a Decimal.
 * Returns null when empty or invalid. Never returns NaN or negative values.
 */
export function parseAmountDecimal(raw: string): Decimal | null {
  const clean = sanitizeAmountInput(raw);
  if (!clean || clean === '.') return null;
  try {
    const d = new Decimal(clean);
    if (!d.isFinite() || d.isNegative()) return null;
    return d;
  } catch {
    return null;
  }
}

/**
 * Formats a normalized numeric string (e.g. "1000.5") for display in an active input field
 * while preserving trailing decimal dot or trailing zeros typed by the user.
 */
export function formatEditableAmount(normalized: string, decimalSep: ',' | '.' = ','): string {
  if (!normalized) return '';
  const [intPart, fracPart] = normalized.split('.');
  const spacedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  if (fracPart !== undefined) {
    return `${spacedInt}${decimalSep}${fracPart}`;
  }
  return spacedInt;
}

/**
 * Converts an amount in base currency to quote currency using exact Decimal math.
 */
export function convertForward(amountRaw: string, rate: number | string | Decimal): Decimal | null {
  const amount = parseAmountDecimal(amountRaw);
  if (!amount) return null;
  try {
    const r = new Decimal(rate);
    if (!r.isFinite() || r.lte(0)) return null;
    return amount.times(r);
  } catch {
    return null;
  }
}

/**
 * Converts an amount in quote currency back to base currency using exact Decimal math.
 */
export function convertReverse(quoteAmountRaw: string, rate: number | string | Decimal): Decimal | null {
  const amount = parseAmountDecimal(quoteAmountRaw);
  if (!amount) return null;
  try {
    const r = new Decimal(rate);
    if (!r.isFinite() || r.lte(0)) return null;
    return amount.dividedBy(r);
  } catch {
    return null;
  }
}

/**
 * Computes inverse rate (1 / rate) using Decimal.
 */
export function invertRate(rate: number | string | Decimal): Decimal | null {
  try {
    const r = new Decimal(rate);
    if (!r.isFinite() || r.lte(0)) return null;
    return new Decimal(1).dividedBy(r);
  } catch {
    return null;
  }
}

/**
 * Applies bank markup percentage (+fee%) to a converted Decimal amount.
 */
export function applyMarkupFee(amount: Decimal | null, feePercent: number): Decimal | null {
  if (!amount) return null;
  if (!Number.isFinite(feePercent) || feePercent <= 0) return amount;
  const factor = new Decimal(1).plus(new Decimal(feePercent).dividedBy(100));
  return amount.times(factor);
}

/**
 * Returns the decimal separator used by Intl.NumberFormat for the given app language.
 */
export function getLocaleDecimalSeparator(locale: 'ru' | 'kk' | 'en' = 'ru'): ',' | '.' {
  const intlLocale = locale === 'kk' ? 'kk-KZ' : locale === 'ru' ? 'ru-RU' : 'en-US';
  try {
    const parts = new Intl.NumberFormat(intlLocale).formatToParts(1.1);
    return parts.find((p) => p.type === 'decimal')?.value === ',' ? ',' : '.';
  } catch {
    return locale === 'en' ? '.' : ',';
  }
}

/**
 * Formats a Decimal monetary value using Intl.NumberFormat with locale awareness
 * and currency-specific fraction digits (e.g. JPY -> 0, KWD -> 3, KZT/USD -> 2).
 * Handles very small positive numbers with significant digits instead of "0.00".
 */
export function formatMoney(
  value: Decimal | number | null,
  fractionDigits = 2,
  locale: 'ru' | 'kk' | 'en' = 'ru'
): string {
  if (value === null) return '';
  let d: Decimal;
  try {
    d = value instanceof Decimal ? value : new Decimal(value);
  } catch {
    return '';
  }
  if (!d.isFinite()) return '';

  const intlLocale = locale === 'kk' ? 'kk-KZ' : locale === 'ru' ? 'ru-RU' : 'en-US';

  if (d.isZero()) {
    return new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(0);
  }

  // If the value is positive yet smaller than the smallest unit at fractionDigits (e.g. 0.0018 with 2 digits),
  // show 3-4 significant digits so it never renders as 0.00.
  const threshold = new Decimal(10).pow(-Math.max(fractionDigits, 2));
  if (d.abs().lt(threshold)) {
    return new Intl.NumberFormat(intlLocale, {
      minimumSignificantDigits: 2,
      maximumSignificantDigits: 4,
    }).format(d.toNumber());
  }

  const rounded = Number(d.toFixed(fractionDigits));
  return new Intl.NumberFormat(intlLocale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(rounded);
}

/**
 * Formats an exchange rate (e.g. 1 USD = 469.00 KZT or 1 KZT = 0.002132 USD)
 * ensuring small rates show meaningful significant digits rather than 0.00.
 */
export function formatExchangeRate(
  rate: Decimal | number | null,
  locale: 'ru' | 'kk' | 'en' = 'ru'
): string {
  if (rate === null) return '—';
  let d: Decimal;
  try {
    d = rate instanceof Decimal ? rate : new Decimal(rate);
  } catch {
    return '—';
  }
  if (!d.isFinite() || d.lte(0)) return '—';

  const intlLocale = locale === 'kk' ? 'kk-KZ' : locale === 'ru' ? 'ru-RU' : 'en-US';

  if (d.gte(100)) {
    return new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(d.toFixed(2)));
  }
  if (d.gte(1)) {
    return new Intl.NumberFormat(intlLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    }).format(Number(d.toFixed(4)));
  }
  // Small rates (< 1): use significant digits so 0.002132 never truncates to 0.00
  return new Intl.NumberFormat(intlLocale, {
    minimumSignificantDigits: 3,
    maximumSignificantDigits: 4,
  }).format(d.toNumber());
}

/**
 * Formats a Decimal into a plain dot-decimal string suitable for editing in an input field.
 */
export function decimalToEditableString(value: Decimal | null, fractionDigits = 2): string {
  if (!value || !value.isFinite()) return '';
  if (value.isZero()) return '0';
  const threshold = new Decimal(10).pow(-Math.max(fractionDigits, 2));
  if (value.abs().lt(threshold)) {
    return value.toSignificantDigits(4).toString();
  }
  // Strip trailing fractional zeros for cleaner editing
  const fixed = value.toFixed(fractionDigits);
  return fixed.includes('.') ? fixed.replace(/\.?0+$/, '') : fixed;
}
