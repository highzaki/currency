import type { CurrencyMeta } from '../data/types';

/**
 * Curated multi-language currency catalog with RU / KK / EN names, countries,
 * decimal minor units (e.g., JPY=0, KWD=3), and flag codes.
 * Required because Intl.DisplayNames lacks Kazakh/consistent country search terms.
 */
export const CURATED_CURRENCIES: CurrencyMeta[] = [
  {
    code: 'KZT',
    symbol: '₸',
    digits: 2,
    flag: '🇰🇿',
    names: { ru: 'Казахстанский тенге', kk: 'Қазақстан теңгесі', en: 'Kazakhstani Tenge' },
    countries: { ru: 'Казахстан', kk: 'Қазақстан', en: 'Kazakhstan' },
  },
  {
    code: 'USD',
    symbol: '$',
    digits: 2,
    flag: '🇺🇸',
    names: { ru: 'Доллар США', kk: 'АҚШ доллары', en: 'US Dollar' },
    countries: { ru: 'США Соединённые Штаты', kk: 'АҚШ', en: 'United States' },
  },
  {
    code: 'EUR',
    symbol: '€',
    digits: 2,
    flag: '🇪🇺',
    names: { ru: 'Евро', kk: 'Еуро', en: 'Euro' },
    countries: { ru: 'Еврозона Европа', kk: 'Еуроаймақ', en: 'Eurozone Europe' },
  },
  {
    code: 'RUB',
    symbol: '₽',
    digits: 2,
    flag: '🇷🇺',
    names: { ru: 'Российский рубль', kk: 'Ресей рублі', en: 'Russian Ruble' },
    countries: { ru: 'Россия', kk: 'Ресей', en: 'Russia' },
  },
  {
    code: 'CNY',
    symbol: '¥',
    digits: 2,
    flag: '🇨🇳',
    names: { ru: 'Китайский юань', kk: 'Қытай юані', en: 'Chinese Yuan' },
    countries: { ru: 'Китай КНР', kk: 'Қытай', en: 'China' },
  },
  {
    code: 'TRY',
    symbol: '₺',
    digits: 2,
    flag: '🇹🇷',
    names: { ru: 'Турецкая лира', kk: 'Түрік лирасы', en: 'Turkish Lira' },
    countries: { ru: 'Турция', kk: 'Түркия', en: 'Turkey' },
  },
  {
    code: 'GBP',
    symbol: '£',
    digits: 2,
    flag: '🇬🇧',
    names: { ru: 'Фунт стерлингов', kk: 'Фунт стерлинг', en: 'British Pound' },
    countries: { ru: 'Великобритания Англия', kk: 'Ұлыбритания', en: 'United Kingdom' },
  },
  {
    code: 'AED',
    symbol: 'د.إ',
    digits: 2,
    flag: '🇦🇪',
    names: { ru: 'Дирхам ОАЭ', kk: 'БАӘ дирхамы', en: 'UAE Dirham' },
    countries: { ru: 'ОАЭ Дубай Эмираты', kk: 'БАӘ Дубай', en: 'United Arab Emirates Dubai' },
  },
  {
    code: 'KGS',
    symbol: 'с',
    digits: 2,
    flag: '🇰🇬',
    names: { ru: 'Киргизский сом', kk: 'Қырғыз сомы', en: 'Kyrgyzstani Som' },
    countries: { ru: 'Кыргызстан Киргизия', kk: 'Қырғызстан', en: 'Kyrgyzstan' },
  },
  {
    code: 'UZS',
    symbol: 'сўм',
    digits: 2,
    flag: '🇺🇿',
    names: { ru: 'Узбекский сум', kk: 'Өзбек сумы', en: 'Uzbekistani Som' },
    countries: { ru: 'Узбекистан', kk: 'Өзбекстан', en: 'Uzbekistan' },
  },
  {
    code: 'KRW',
    symbol: '₩',
    digits: 0,
    flag: '🇰🇷',
    names: { ru: 'Южнокорейская вона', kk: 'Оңтүстік Корея воны', en: 'South Korean Won' },
    countries: { ru: 'Южная Корея Сеул', kk: 'Оңтүстік Корея', en: 'South Korea' },
  },
  {
    code: 'JPY',
    symbol: '¥',
    digits: 0,
    flag: '🇯🇵',
    names: { ru: 'Японская иена', kk: 'Жапон иенасы', en: 'Japanese Yen' },
    countries: { ru: 'Япония', kk: 'Жапония', en: 'Japan' },
  },
  {
    code: 'CHF',
    symbol: 'CHF',
    digits: 2,
    flag: '🇨🇭',
    names: { ru: 'Швейцарский франк', kk: 'Швейцария франкі', en: 'Swiss Franc' },
    countries: { ru: 'Швейцария', kk: 'Швейцария', en: 'Switzerland' },
  },
  {
    code: 'GEL',
    symbol: '₾',
    digits: 2,
    flag: '🇬🇪',
    names: { ru: 'Грузинский лари', kk: 'Грузия лариі', en: 'Georgian Lari' },
    countries: { ru: 'Грузия', kk: 'Грузия', en: 'Georgia' },
  },
  {
    code: 'AZN',
    symbol: '₼',
    digits: 2,
    flag: '🇦🇿',
    names: { ru: 'Азербайджанский манат', kk: 'Әзербайжан манаты', en: 'Azerbaijani Manat' },
    countries: { ru: 'Азербайджан', kk: 'Әзербайжан', en: 'Azerbaijan' },
  },
  {
    code: 'BYN',
    symbol: 'Br',
    digits: 2,
    flag: '🇧🇾',
    names: { ru: 'Белорусский рубль', kk: 'Беларусь рублі', en: 'Belarusian Ruble' },
    countries: { ru: 'Беларусь Белоруссия', kk: 'Беларусь', en: 'Belarus' },
  },
  {
    code: 'UAH',
    symbol: '₴',
    digits: 2,
    flag: '🇺🇦',
    names: { ru: 'Украинская гривна', kk: 'Украина гривнасы', en: 'Ukrainian Hryvnia' },
    countries: { ru: 'Украина', kk: 'Украина', en: 'Ukraine' },
  },
  {
    code: 'THB',
    symbol: '฿',
    digits: 2,
    flag: '🇹🇭',
    names: { ru: 'Тайский бат', kk: 'Тай баты', en: 'Thai Baht' },
    countries: { ru: 'Таиланд', kk: 'Таиланд', en: 'Thailand' },
  },
  {
    code: 'VND',
    symbol: '₫',
    digits: 0,
    flag: '🇻🇳',
    names: { ru: 'Вьетнамский донг', kk: 'Вьетнам донгі', en: 'Vietnamese Dong' },
    countries: { ru: 'Вьетнам', kk: 'Вьетнам', en: 'Vietnam' },
  },
  {
    code: 'PLN',
    symbol: 'zł',
    digits: 2,
    flag: '🇵🇱',
    names: { ru: 'Польский злотый', kk: 'Польша злотыйы', en: 'Polish Zloty' },
    countries: { ru: 'Польша', kk: 'Польша', en: 'Poland' },
  },
  {
    code: 'CZK',
    symbol: 'Kč',
    digits: 2,
    flag: '🇨🇿',
    names: { ru: 'Чешская крона', kk: 'Чехия кронасы', en: 'Czech Koruna' },
    countries: { ru: 'Чехия', kk: 'Чехия', en: 'Czechia' },
  },
  {
    code: 'CAD',
    symbol: 'C$',
    digits: 2,
    flag: '🇨🇦',
    names: { ru: 'Канадский доллар', kk: 'Канада доллары', en: 'Canadian Dollar' },
    countries: { ru: 'Канада', kk: 'Канада', en: 'Canada' },
  },
  {
    code: 'AUD',
    symbol: 'A$',
    digits: 2,
    flag: '🇦🇺',
    names: { ru: 'Австралийский доллар', kk: 'Австралия доллары', en: 'Australian Dollar' },
    countries: { ru: 'Австралия', kk: 'Австралия', en: 'Australia' },
  },
  {
    code: 'SGD',
    symbol: 'S$',
    digits: 2,
    flag: '🇸🇬',
    names: { ru: 'Сингапурский доллар', kk: 'Сингапур доллары', en: 'Singapore Dollar' },
    countries: { ru: 'Сингапур', kk: 'Сингапур', en: 'Singapore' },
  },
  {
    code: 'HKD',
    symbol: 'HK$',
    digits: 2,
    flag: '🇭🇰',
    names: { ru: 'Гонконгский доллар', kk: 'Гонконг доллары', en: 'Hong Kong Dollar' },
    countries: { ru: 'Гонконг', kk: 'Гонконг', en: 'Hong Kong' },
  },
  {
    code: 'INR',
    symbol: '₹',
    digits: 2,
    flag: '🇮🇳',
    names: { ru: 'Индийская рупия', kk: 'Үнді рупиясы', en: 'Indian Rupee' },
    countries: { ru: 'Индия', kk: 'Үндістан', en: 'India' },
  },
  {
    code: 'SAR',
    symbol: '﷼',
    digits: 2,
    flag: '🇸🇦',
    names: { ru: 'Саудовский риял', kk: 'Сауд риялы', en: 'Saudi Riyal' },
    countries: { ru: 'Саудовская Аравия', kk: 'Сауд Арабиясы', en: 'Saudi Arabia' },
  },
  {
    code: 'QAR',
    symbol: 'QR',
    digits: 2,
    flag: '🇶🇦',
    names: { ru: 'Катарский риал', kk: 'Катар риалы', en: 'Qatari Riyal' },
    countries: { ru: 'Катар', kk: 'Катар', en: 'Qatar' },
  },
  {
    code: 'KWD',
    symbol: 'KD',
    digits: 3,
    flag: '🇰🇼',
    names: { ru: 'Кувейтский динар', kk: 'Кувейт динары', en: 'Kuwaiti Dinar' },
    countries: { ru: 'Кувейт', kk: 'Кувейт', en: 'Kuwait' },
  },
  {
    code: 'EGP',
    symbol: 'E£',
    digits: 2,
    flag: '🇪🇬',
    names: { ru: 'Египетский фунт', kk: 'Мысыр фунты', en: 'Egyptian Pound' },
    countries: { ru: 'Египет', kk: 'Мысыр', en: 'Egypt' },
  },
  {
    code: 'MYR',
    symbol: 'RM',
    digits: 2,
    flag: '🇲🇾',
    names: { ru: 'Малайзийский ринггит', kk: 'Малайзия ринггиті', en: 'Malaysian Ringgit' },
    countries: { ru: 'Малайзия', kk: 'Малайзия', en: 'Malaysia' },
  },
  {
    code: 'IDR',
    symbol: 'Rp',
    digits: 0,
    flag: '🇮🇩',
    names: { ru: 'Индонезийская рупия', kk: 'Индонезия рупиясы', en: 'Indonesian Rupiah' },
    countries: { ru: 'Индонезия Бали', kk: 'Индонезия Бали', en: 'Indonesia Bali' },
  },
  {
    code: 'AMD',
    symbol: '֏',
    digits: 2,
    flag: '🇦🇲',
    names: { ru: 'Армянский драм', kk: 'Армян драмы', en: 'Armenian Dram' },
    countries: { ru: 'Армения', kk: 'Армения', en: 'Armenia' },
  },
  {
    code: 'TJS',
    symbol: 'SM',
    digits: 2,
    flag: '🇹🇯',
    names: { ru: 'Таджикский сомони', kk: 'Тәжік сомониі', en: 'Tajikistani Somoni' },
    countries: { ru: 'Таджикистан', kk: 'Тәжікстан', en: 'Tajikistan' },
  },
  {
    code: 'NOK',
    symbol: 'kr',
    digits: 2,
    flag: '🇳🇴',
    names: { ru: 'Норвежская крона', kk: 'Норвегия кронасы', en: 'Norwegian Krone' },
    countries: { ru: 'Норвегия', kk: 'Норвегия', en: 'Norway' },
  },
  {
    code: 'SEK',
    symbol: 'kr',
    digits: 2,
    flag: '🇸🇪',
    names: { ru: 'Шведская крона', kk: 'Швеция кронасы', en: 'Swedish Krona' },
    countries: { ru: 'Швеция', kk: 'Швеция', en: 'Sweden' },
  },
  {
    code: 'DKK',
    symbol: 'kr',
    digits: 2,
    flag: '🇩🇰',
    names: { ru: 'Датская крона', kk: 'Дания кронасы', en: 'Danish Krone' },
    countries: { ru: 'Дания', kk: 'Дания', en: 'Denmark' },
  },
  {
    code: 'HUF',
    symbol: 'Ft',
    digits: 2,
    flag: '🇭🇺',
    names: { ru: 'Венгерский форинт', kk: 'Венгрия форинті', en: 'Hungarian Forint' },
    countries: { ru: 'Венгрия', kk: 'Венгрия', en: 'Hungary' },
  },
  {
    code: 'BRL',
    symbol: 'R$',
    digits: 2,
    flag: '🇧🇷',
    names: { ru: 'Бразильский реал', kk: 'Бразилия реалы', en: 'Brazilian Real' },
    countries: { ru: 'Бразилия', kk: 'Бразилия', en: 'Brazil' },
  },
  {
    code: 'MXN',
    symbol: 'MX$',
    digits: 2,
    flag: '🇲🇽',
    names: { ru: 'Мексиканское песо', kk: 'Мексика песосы', en: 'Mexican Peso' },
    countries: { ru: 'Мексика', kk: 'Мексика', en: 'Mexico' },
  },
  {
    code: 'ARS',
    symbol: 'AR$',
    digits: 2,
    flag: '🇦🇷',
    names: { ru: 'Аргентинское песо', kk: 'Аргентина песосы', en: 'Argentine Peso' },
    countries: { ru: 'Аргентина', kk: 'Аргентина', en: 'Argentina' },
  },
  {
    code: 'ZAR',
    symbol: 'R',
    digits: 2,
    flag: '🇿🇦',
    names: { ru: 'Южноафриканский рэнд', kk: 'Оңтүстік Африка рэнді', en: 'South African Rand' },
    countries: { ru: 'ЮАР', kk: 'ОАР', en: 'South Africa' },
  },
  {
    code: 'ILS',
    symbol: '₪',
    digits: 2,
    flag: '🇮🇱',
    names: { ru: 'Израильский шекель', kk: 'Израиль шекелі', en: 'Israeli New Shekel' },
    countries: { ru: 'Израиль', kk: 'Израиль', en: 'Israel' },
  },
  {
    code: 'NZD',
    symbol: 'NZ$',
    digits: 2,
    flag: '🇳🇿',
    names: { ru: 'Новозеландский доллар', kk: 'Жаңа Зеландия доллары', en: 'New Zealand Dollar' },
    countries: { ru: 'Новая Зеландия', kk: 'Жаңа Зеландия', en: 'New Zealand' },
  },
];

export const CURRENCY_MAP: Record<string, CurrencyMeta> = Object.fromEntries(
  CURATED_CURRENCIES.map((c) => [c.code, c])
);

const ZERO_DECIMAL_CODES = new Set(['JPY', 'KRW', 'VND', 'IDR', 'CLP', 'ISK', 'PYG', 'UGX', 'RWF']);
const THREE_DECIMAL_CODES = new Set(['KWD', 'BHD', 'OMR', 'JOD', 'TND', 'LYD']);

export function getCurrencyMeta(code: string, dynamicCatalog?: CurrencyMeta[]): CurrencyMeta {
  const upper = code.toUpperCase();
  if (CURRENCY_MAP[upper]) return CURRENCY_MAP[upper];
  const fromDynamic = dynamicCatalog?.find((c) => c.code === upper);
  if (fromDynamic) return fromDynamic;
  const digits = ZERO_DECIMAL_CODES.has(upper) ? 0 : THREE_DECIMAL_CODES.has(upper) ? 3 : 2;
  return {
    code: upper,
    symbol: upper,
    digits,
    flag: '🌐',
    names: { ru: upper, kk: upper, en: upper },
    countries: { ru: '', kk: '', en: '' },
  };
}

/**
 * Matches a currency against a search query across code, RU/KK/EN names, and country names.
 */
export function matchesCurrencyQuery(meta: CurrencyMeta, rawQuery: string): boolean {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return true;
  return (
    meta.code.toLowerCase().includes(q) ||
    meta.names.ru.toLowerCase().includes(q) ||
    meta.names.kk.toLowerCase().includes(q) ||
    meta.names.en.toLowerCase().includes(q) ||
    meta.countries.ru.toLowerCase().includes(q) ||
    meta.countries.kk.toLowerCase().includes(q) ||
    meta.countries.en.toLowerCase().includes(q)
  );
}
