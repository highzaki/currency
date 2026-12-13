import type { AppLanguage } from '../data/types';

export interface TranslationStrings {
  appName: string;
  nav: {
    converter: string;
    chart: string;
    history: string;
    settings: string;
  };
  converter: {
    giveLabel: string;
    receiveLabel: string;
    swapAria: string;
    selectCurrencyAria: string;
    rateOfDate: string;
    historicalDateLabel: string;
    resetDate: string;
    todayRate: string;
    refreshAria: string;
    copyResult: string;
    copiedToast: string;
    shareResult: string;
    shareTemplate: string;
    disclaimer: string;
    withFeeLabel: string;
    feePercentShort: string;
    multiCurrencyTitle: string;
    customizeList: string;
    keypadToggleShow: string;
    keypadToggleHide: string;
    offlineBanner: string;
    loadingRate: string;
    errorTitle: string;
    retry: string;
    nbkMissingTitle: string;
    nbkMissingDesc: string;
    switchToConsolidated: string;
    nbkFallbackWarning: string;
    saveToHistory: string;
    savedToast: string;
    pullToRefreshHint: string;
    sameCurrencyNote: string;
  };
  picker: {
    title: string;
    searchPlaceholder: string;
    favorites: string;
    recents: string;
    allCurrencies: string;
    emptySearch: string;
    addFavoriteAria: string;
    removeFavoriteAria: string;
    closeAria: string;
  };
  chart: {
    title: string;
    subtitle: string;
    periods: {
      '7d': string;
      '1m': string;
      '6m': string;
      '1y': string;
      '5y': string;
    };
    minLabel: string;
    maxLabel: string;
    changeLabel: string;
    upDirection: string;
    downDirection: string;
    flatDirection: string;
    dateLookupTitle: string;
    dateLookupDesc: string;
    noData: string;
    loading: string;
    sameCurrencyChart: string;
    nbkChartNote: string;
  };
  history: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    clearAll: string;
    restoreAria: string;
    feeApplied: string;
  };
  settings: {
    title: string;
    sourceSection: string;
    sourceConsolidated: string;
    sourceConsolidatedDesc: string;
    sourceNbk: string;
    sourceNbkDesc: string;
    feeSection: string;
    feeToggle: string;
    feeToggleDesc: string;
    feePercentLabel: string;
    watchlistSection: string;
    watchlistDesc: string;
    languageSection: string;
    themeSection: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
    cacheSection: string;
    clearCache: string;
    cacheCleared: string;
    dataSourcesInfo: string;
  };
  sources: {
    frankfurter: string;
    frankfurter_nbk: string;
    jsdelivr: string;
    pages_dev: string;
    cache: string;
  };
  keypad: {
    backspaceAria: string;
    clearAria: string;
    decimalAria: string;
    digitAria: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  ru: {
    appName: 'TengeRate',
    nav: {
      converter: 'Конвертер',
      chart: 'График',
      history: 'История',
      settings: 'Настройки',
    },
    converter: {
      giveLabel: 'Отдаю',
      receiveLabel: 'Получаю',
      swapAria: 'Поменять валюты местами',
      selectCurrencyAria: 'Выбрать валюту',
      rateOfDate: 'Курс от {date}',
      historicalDateLabel: 'Дата курса',
      resetDate: 'На актуальную',
      todayRate: 'Актуальный',
      refreshAria: 'Обновить курс',
      copyResult: 'Копировать',
      copiedToast: 'Результат скопирован',
      shareResult: 'Поделиться',
      shareTemplate: '{fromAmount} {from} = {toAmount} {to}\nКурс: 1 {from} = {rate} {to}\nДата: {date} · Источник: {source}\nСправочный курс.',
      disclaimer: 'Справочный курс. Курс банка или обменника будет отличаться.',
      withFeeLabel: 'С наценкой банка (+{fee}%)',
      feePercentShort: '+{fee}%',
      multiCurrencyTitle: 'Несколько валют сразу',
      customizeList: 'Настроить',
      keypadToggleShow: 'Клавиатура',
      keypadToggleHide: 'Скрыть клавиатуру',
      offlineBanner: 'Офлайн, курс от {date}',
      loadingRate: 'Загрузка курса…',
      errorTitle: 'Не удалось загрузить курс',
      retry: 'Повторить',
      nbkMissingTitle: 'Нет данных в Нацбанке РК',
      nbkMissingDesc: 'Официальный курс Нацбанка РК не публикуется для пары {from}/{to}.',
      switchToConsolidated: 'Переключиться на Сводный',
      nbkFallbackWarning: 'Внимание: источник недоступен, показан резерв (не курс Нацбанка РК)',
      saveToHistory: 'В историю',
      savedToast: 'Сохранено в историю',
      pullToRefreshHint: 'Обновить',
      sameCurrencyNote: 'Одинаковые валюты — курс 1 к 1',
    },
    picker: {
      title: 'Выбор валюты',
      searchPlaceholder: 'Код, название или страна…',
      favorites: 'Избранное',
      recents: 'Недавние',
      allCurrencies: 'Все валюты',
      emptySearch: 'Валюта не найдена',
      addFavoriteAria: 'Добавить в избранное',
      removeFavoriteAria: 'Убрать из избранного',
      closeAria: 'Закрыть выбор валюты',
    },
    chart: {
      title: 'Динамика курса',
      subtitle: 'История изменения пары и курс на дату',
      periods: {
        '7d': '7 дн',
        '1m': '1 мес',
        '6m': '6 мес',
        '1y': '1 год',
        '5y': '5 лет',
      },
      minLabel: 'Минимум',
      maxLabel: 'Максимум',
      changeLabel: 'Изменение',
      upDirection: 'Рост',
      downDirection: 'Снижение',
      flatDirection: 'Без изменений',
      dateLookupTitle: 'Курс на выбранную дату',
      dateLookupDesc: 'Выберите день, чтобы пересчитать сумму по архивному курсу',
      noData: 'Нет данных за выбранный период',
      loading: 'Загрузка графика…',
      sameCurrencyChart: 'Выберите разные валюты для просмотра динамики',
      nbkChartNote: 'Данные Нацбанка РК за выбранный период',
    },
    history: {
      title: 'История конвертаций',
      subtitle: 'Последние 20 расчётов на этом устройстве',
      emptyTitle: 'История пока пуста',
      emptyDesc: 'Нажмите «В историю» на главном экране или скопируйте расчёт, чтобы сохранить его здесь.',
      clearAll: 'Очистить',
      restoreAria: 'Открыть расчёт в конвертере',
      feeApplied: 'С наценкой +{fee}%',
    },
    settings: {
      title: 'Настройки',
      sourceSection: 'Источник курсов',
      sourceConsolidated: 'Сводный',
      sourceConsolidatedDesc: 'Европейский ЦБ, Нацбанк РК и международные источники',
      sourceNbk: 'Нацбанк РК',
      sourceNbkDesc: 'Официальный рыночный курс Национального банка Республики Казахстан',
      feeSection: 'Наценка банка (комиссия)',
      feeToggle: 'Показывать итог с комиссией',
      feeToggleDesc: 'Добавляет заданный процент к расчёту для оценки конвертации по карте',
      feePercentLabel: 'Наценка, %',
      watchlistSection: 'Валюты в быстром списке',
      watchlistDesc: 'Выберите валюты, которые отображаются под конвертером',
      languageSection: 'Язык интерфейса',
      themeSection: 'Тема оформления',
      themeSystem: 'Системная',
      themeLight: 'Светлая',
      themeDark: 'Тёмная',
      cacheSection: 'Хранилище и офлайн-кэш',
      clearCache: 'Сбросить кэш курсов',
      cacheCleared: 'Кэш курсов очищен',
      dataSourcesInfo: 'Данные обновляются ориентировочно раз в сутки (в выходные действует последний рабочий курс). Порядок резерва: Frankfurter → jsDelivr → pages.dev → кэш.',
    },
    sources: {
      frankfurter: 'Сводный (Frankfurter)',
      frankfurter_nbk: 'Нацбанк РК (NBK)',
      jsdelivr: 'Резерв (jsDelivr)',
      pages_dev: 'Резерв (pages.dev)',
      cache: 'Локальный кэш',
    },
    keypad: {
      backspaceAria: 'Удалить последнюю цифру',
      clearAria: 'Очистить сумму',
      decimalAria: 'Десятичный разделитель',
      digitAria: 'Цифра {digit}',
    },
  },
  kk: {
    appName: 'TengeRate',
    nav: {
      converter: 'Конвертер',
      chart: 'График',
      history: 'Тарих',
      settings: 'Баптаулар',
    },
    converter: {
      giveLabel: 'Беремін',
      receiveLabel: 'Аламын',
      swapAria: 'Валюталарды ауыстыру',
      selectCurrencyAria: 'Валютаны таңдау',
      rateOfDate: '{date} күнгі бағам',
      historicalDateLabel: 'Бағам күні',
      resetDate: 'Соңғы күнге',
      todayRate: 'Өзекті',
      refreshAria: 'Бағамды жаңарту',
      copyResult: 'Көшіру',
      copiedToast: 'Нәтиже көшірілді',
      shareResult: 'Бөлісу',
      shareTemplate: '{fromAmount} {from} = {toAmount} {to}\nБағам: 1 {from} = {rate} {to}\nКүні: {date} · Дереккөз: {source}\nАнықтамалық бағам.',
      disclaimer: 'Анықтамалық бағам. Банк немесе айырбастау пунктінің бағамы өзгеше болады.',
      withFeeLabel: 'Банк үстемесімен (+{fee}%)',
      feePercentShort: '+{fee}%',
      multiCurrencyTitle: 'Бірден бірнеше валюта',
      customizeList: 'Баптау',
      keypadToggleShow: 'Пернетақта',
      keypadToggleHide: 'Пернетақтаны жасыру',
      offlineBanner: 'Офлайн, {date} күнгі бағам',
      loadingRate: 'Бағам жүктелуде…',
      errorTitle: 'Бағамды жүктеу мүмкін болмады',
      retry: 'Қайталау',
      nbkMissingTitle: 'ҚР Ұлттық банкінде дерек жоқ',
      nbkMissingDesc: 'ҚР Ұлттық банкінің ресми бағамы {from}/{to} жұбы үшін жарияланбайды.',
      switchToConsolidated: 'Жиынтық бағамға өту',
      nbkFallbackWarning: 'Назар аударыңыз: негізгі көз қолжетімсіз, резерв көрсетілді (ҚР ҰБ бағамы емес)',
      saveToHistory: 'Тарихқа',
      savedToast: 'Тарихқа сақталды',
      pullToRefreshHint: 'Жаңарту',
      sameCurrencyNote: 'Бірдей валюталар — бағам 1-ге 1',
    },
    picker: {
      title: 'Валютаны таңдау',
      searchPlaceholder: 'Код, атау немесе ел…',
      favorites: 'Таңдаулылар',
      recents: 'Соңғылар',
      allCurrencies: 'Барлық валюталар',
      emptySearch: 'Валюта табылмады',
      addFavoriteAria: 'Таңдаулыларға қосу',
      removeFavoriteAria: 'Таңдаулылардан өшіру',
      closeAria: 'Валюта таңдауын жабу',
    },
    chart: {
      title: 'Бағам динамикасы',
      subtitle: 'Жұптың өзгеру тарихы және таңдалған күн бағамы',
      periods: {
        '7d': '7 күн',
        '1m': '1 ай',
        '6m': '6 ай',
        '1y': '1 жыл',
        '5y': '5 жыл',
      },
      minLabel: 'Минимум',
      maxLabel: 'Максимум',
      changeLabel: 'Өзгеріс',
      upDirection: 'Өсу',
      downDirection: 'Төмендеу',
      flatDirection: 'Өзгеріссіз',
      dateLookupTitle: 'Таңдалған күннің бағамы',
      dateLookupDesc: 'Мұрағат бағамы бойынша есептеу үшін күнді таңдаңыз',
      noData: 'Таңдалған кезең бойынша дерек жоқ',
      loading: 'График жүктелуде…',
      sameCurrencyChart: 'Динамиканы көру үшін әртүрлі валюталарды таңдаңыз',
      nbkChartNote: 'Таңдалған кезеңдегі ҚР Ұлттық банкінің деректері',
    },
    history: {
      title: 'Есептеулер тарихы',
      subtitle: 'Осы құрылғыдағы соңғы 20 конвертация',
      emptyTitle: 'Тарих әзірше бос',
      emptyDesc: 'Сақтау үшін негізгі экранда «Тарихқа» батырмасын басыңыз немесе нәтижені көшіріңіз.',
      clearAll: 'Тазалау',
      restoreAria: 'Есептеуді конвертерде ашу',
      feeApplied: '+{fee}% үстемемен',
    },
    settings: {
      title: 'Баптаулар',
      sourceSection: 'Бағам дереккөзі',
      sourceConsolidated: 'Жиынтық',
      sourceConsolidatedDesc: 'ЕОБ, ҚР Ұлттық банкі және халықаралық дереккөздер',
      sourceNbk: 'ҚР Ұлттық банкі',
      sourceNbkDesc: 'Қазақстан Республикасы Ұлттық банкінің ресми нарықтық бағамы',
      feeSection: 'Банк үстемесі (комиссия)',
      feeToggle: 'Комиссиямен қорытындыны көрсету',
      feeToggleDesc: 'Картамен төлеу кезіндегі конвертацияны бағалау үшін пайыз қосады',
      feePercentLabel: 'Үстеме, %',
      watchlistSection: 'Жылдам тізімдегі валюталар',
      watchlistDesc: 'Конвертер астында көрсетілетін валюталарды таңдаңыз',
      languageSection: 'Тіл',
      themeSection: 'Тақырып',
      themeSystem: 'Жүйелік',
      themeLight: 'Жарық',
      themeDark: 'Қараңғы',
      cacheSection: 'Офлайн кэш',
      clearCache: 'Бағамдар кэшін тазалау',
      cacheCleared: 'Бағамдар кэші тазаланды',
      dataSourcesInfo: 'Деректер шамамен тәулігіне бір рет жаңартылады (демалыс күндері соңғы жұмыс күнінің бағамы қолданылады). Резерв реті: Frankfurter → jsDelivr → pages.dev → кэш.',
    },
    sources: {
      frankfurter: 'Жиынтық (Frankfurter)',
      frankfurter_nbk: 'ҚР Ұлттық банкі (NBK)',
      jsdelivr: 'Резерв (jsDelivr)',
      pages_dev: 'Резерв (pages.dev)',
      cache: 'Жергілікті кэш',
    },
    keypad: {
      backspaceAria: 'Соңғы санды өшіру',
      clearAria: 'Соманы тазалау',
      decimalAria: 'Ондық бөлгіш',
      digitAria: 'Сан {digit}',
    },
  },
  en: {
    appName: 'TengeRate',
    nav: {
      converter: 'Converter',
      chart: 'Chart',
      history: 'History',
      settings: 'Settings',
    },
    converter: {
      giveLabel: 'You send',
      receiveLabel: 'You get',
      swapAria: 'Swap currencies',
      selectCurrencyAria: 'Select currency',
      rateOfDate: 'Rate from {date}',
      historicalDateLabel: 'Rate date',
      resetDate: 'Use latest',
      todayRate: 'Latest',
      refreshAria: 'Refresh rate',
      copyResult: 'Copy',
      copiedToast: 'Result copied',
      shareResult: 'Share',
      shareTemplate: '{fromAmount} {from} = {toAmount} {to}\nRate: 1 {from} = {rate} {to}\nDate: {date} · Source: {source}\nReference rate.',
      disclaimer: 'Reference rate. Bank or exchange office rates will differ.',
      withFeeLabel: 'With bank markup (+{fee}%)',
      feePercentShort: '+{fee}%',
      multiCurrencyTitle: 'Multi-currency board',
      customizeList: 'Edit list',
      keypadToggleShow: 'Keypad',
      keypadToggleHide: 'Hide keypad',
      offlineBanner: 'Offline, rate from {date}',
      loadingRate: 'Loading rate…',
      errorTitle: 'Could not load exchange rate',
      retry: 'Retry',
      nbkMissingTitle: 'No data in NBK',
      nbkMissingDesc: 'National Bank of Kazakhstan does not publish a rate for {from}/{to}.',
      switchToConsolidated: 'Switch to Consolidated',
      nbkFallbackWarning: 'Notice: primary source unavailable, showing fallback (not NBK rate)',
      saveToHistory: 'Save',
      savedToast: 'Saved to history',
      pullToRefreshHint: 'Refresh',
      sameCurrencyNote: 'Identical currencies — 1:1 rate',
    },
    picker: {
      title: 'Select currency',
      searchPlaceholder: 'Code, name, or country…',
      favorites: 'Favorites',
      recents: 'Recent',
      allCurrencies: 'All currencies',
      emptySearch: 'No matching currency',
      addFavoriteAria: 'Add to favorites',
      removeFavoriteAria: 'Remove from favorites',
      closeAria: 'Close currency picker',
    },
    chart: {
      title: 'Exchange rate chart',
      subtitle: 'Pair history and rate lookup by date',
      periods: {
        '7d': '7D',
        '1m': '1M',
        '6m': '6M',
        '1y': '1Y',
        '5y': '5Y',
      },
      minLabel: 'Min',
      maxLabel: 'Max',
      changeLabel: 'Change',
      upDirection: 'Up',
      downDirection: 'Down',
      flatDirection: 'Flat',
      dateLookupTitle: 'Rate for a specific date',
      dateLookupDesc: 'Pick a date to convert using historical exchange rates',
      noData: 'No historical data for this period',
      loading: 'Loading chart…',
      sameCurrencyChart: 'Choose two different currencies to view the chart',
      nbkChartNote: 'National Bank of Kazakhstan historical series',
    },
    history: {
      title: 'Conversion history',
      subtitle: 'Last 20 conversions saved on this device',
      emptyTitle: 'No conversions yet',
      emptyDesc: 'Tap Save on the converter or copy a result to store it here.',
      clearAll: 'Clear all',
      restoreAria: 'Load conversion into converter',
      feeApplied: 'With +{fee}% markup',
    },
    settings: {
      title: 'Settings',
      sourceSection: 'Rate source',
      sourceConsolidated: 'Consolidated',
      sourceConsolidatedDesc: 'ECB, NBK, and global central bank rates',
      sourceNbk: 'NBK (Kazakhstan)',
      sourceNbkDesc: 'Official market rate of the National Bank of Kazakhstan',
      feeSection: 'Bank markup (fee)',
      feeToggle: 'Show total with markup',
      feeToggleDesc: 'Adds your bank card spread percentage alongside the base result',
      feePercentLabel: 'Markup, %',
      watchlistSection: 'Multi-currency watchlist',
      watchlistDesc: 'Currencies shown below the converter',
      languageSection: 'Language',
      themeSection: 'Appearance',
      themeSystem: 'System',
      themeLight: 'Light',
      themeDark: 'Dark',
      cacheSection: 'Storage & offline cache',
      clearCache: 'Clear rate cache',
      cacheCleared: 'Rate cache cleared',
      dataSourcesInfo: 'Rates update roughly once per day (weekends show the latest business day). Failover order: Frankfurter → jsDelivr → pages.dev → local cache.',
    },
    sources: {
      frankfurter: 'Consolidated (Frankfurter)',
      frankfurter_nbk: 'NBK (Kazakhstan)',
      jsdelivr: 'Fallback (jsDelivr)',
      pages_dev: 'Fallback (pages.dev)',
      cache: 'Local cache',
    },
    keypad: {
      backspaceAria: 'Delete last digit',
      clearAria: 'Clear amount',
      decimalAria: 'Decimal separator',
      digitAria: 'Digit {digit}',
    },
  },
};

export function tReplace(template: string, vars: Record<string, string | number>): string {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{${k}}`, String(v));
  }
  return out;
}

/**
 * Formats ISO YYYY-MM-DD as DD.MM.YYYY for clear local readability.
 */
export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}.${match[2]}.${match[1]}`;
}
