import test from 'node:test';
import assert from 'node:assert/strict';
import { AppCache, MemoryStorageAdapter } from './cache';
import {
  FawazCurrencyProvider,
  FrankfurterProvider,
  NbkPairUnavailableError,
  RateRepository,
  computeDateRangeForPeriod,
} from './providers';
import type { RateProvider } from './types';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

test('same currency returns rate 1 without calling any provider', async () => {
  let called = false;
  const mockProvider: RateProvider = {
    id: 'frankfurter',
    async fetchRate() {
      called = true;
      throw new Error('Should not be called');
    },
    async fetchMultiRates() {
      called = true;
      throw new Error('Should not be called');
    },
  };
  const repo = new RateRepository({
    cache: new AppCache(new MemoryStorageAdapter()),
    consolidatedProvider: mockProvider,
  });

  const res = await repo.getRate('USD', 'USD', 'consolidated');
  assert.equal(res.rate, 1);
  assert.equal(called, false);
});

test('rejects empty array and malformed API responses rather than returning 0', async () => {
  const frankfurter = new FrankfurterProvider({
    fetchOptions: {
      retryDelayMs: 0,
      fetchFn: async (url) => {
        if (url.includes('/rates')) return jsonResponse([]);
        return jsonResponse({ date: '2026-12-13', base: 'USD', quote: 'KZT', rate: 0 });
      },
    },
  });

  await assert.rejects(() => frankfurter.fetchMultiRates('USD', ['KZT']), /Empty \/rates array/);
  await assert.rejects(() => frankfurter.fetchRate('USD', 'KZT'), /Invalid Frankfurter response/);
});

test('falls back from blocked Frankfurter -> jsDelivr -> pages.dev -> offline cache', async () => {
  const storage = new MemoryStorageAdapter();
  const cache = new AppCache(storage);

  // 1) Frankfurter fails, jsDelivr succeeds
  const failingFrankfurter: RateProvider = {
    id: 'frankfurter',
    async fetchRate() {
      throw new Error('Blocked');
    },
    async fetchMultiRates() {
      throw new Error('Blocked');
    },
  };
  const workingJsDelivr = new FawazCurrencyProvider('jsdelivr', {
    retryDelayMs: 0,
    fetchFn: async () => jsonResponse({ date: '2026-12-12', usd: { kzt: 468.5 } }),
  });
  const failingPagesDev: RateProvider = {
    id: 'pages_dev',
    async fetchRate() {
      throw new Error('Down');
    },
    async fetchMultiRates() {
      throw new Error('Down');
    },
  };

  const repo1 = new RateRepository({
    cache,
    consolidatedProvider: failingFrankfurter,
    jsDelivrProvider: workingJsDelivr,
    pagesDevProvider: failingPagesDev,
  });

  const res1 = await repo1.getRate('USD', 'KZT', 'consolidated');
  assert.equal(res1.provider, 'jsdelivr');
  assert.equal(res1.rate, 468.5);
  assert.equal(res1.isOfflineCache, false);

  // 2) jsDelivr also fails, pages.dev succeeds
  const workingPagesDev = new FawazCurrencyProvider('pages_dev', {
    retryDelayMs: 0,
    fetchFn: async () => jsonResponse({ date: '2026-12-13', usd: { kzt: 469.1 } }),
  });
  const repo2 = new RateRepository({
    cache,
    consolidatedProvider: failingFrankfurter,
    jsDelivrProvider: failingPagesDev,
    pagesDevProvider: workingPagesDev,
  });

  const res2 = await repo2.getRate('USD', 'KZT', 'consolidated', { forceRefresh: true });
  assert.equal(res2.provider, 'pages_dev');
  assert.equal(res2.rate, 469.1);

  // 3) Offline mode serves last saved cache with isOfflineCache: true
  const repoOffline = new RateRepository({
    cache,
    consolidatedProvider: failingFrankfurter,
    jsDelivrProvider: failingPagesDev,
    pagesDevProvider: failingPagesDev,
    isNavigatorOnline: () => false,
  });

  const resOffline = await repoOffline.getRate('USD', 'KZT', 'consolidated', { forceRefresh: true });
  assert.equal(resOffline.isOfflineCache, true);
  assert.equal(resOffline.rate, 469.1);
  assert.equal(resOffline.date, '2026-12-13');
});

test('NBK mode throws NbkPairUnavailableError on 404 without silent substitution, and flags fallback on outage', async () => {
  const cache = new AppCache(new MemoryStorageAdapter());

  const nbk404 = new FrankfurterProvider({
    providerKey: 'NBK',
    fetchOptions: {
      retryDelayMs: 0,
      fetchFn: async () => jsonResponse({ status: 404, message: 'not found' }, 404),
    },
  });

  const workingJsDelivr = new FawazCurrencyProvider('jsdelivr', {
    retryDelayMs: 0,
    fetchFn: async () => jsonResponse({ date: '2026-12-13', usd: { ars: 1630 } }),
  });

  const repoMissing = new RateRepository({
    cache,
    nbkProvider: nbk404,
    jsDelivrProvider: workingJsDelivr,
  });

  await assert.rejects(
    () => repoMissing.getRate('USD', 'ARS', 'nbk'),
    (err: unknown) => err instanceof NbkPairUnavailableError
  );

  const nbkNetworkDown = new FrankfurterProvider({
    providerKey: 'NBK',
    fetchOptions: {
      retryDelayMs: 0,
      fetchFn: async () => {
        throw new Error('Network timeout');
      },
    },
  });

  const repoOutage = new RateRepository({
    cache,
    nbkProvider: nbkNetworkDown,
    jsDelivrProvider: workingJsDelivr,
  });

  const fallbackRes = await repoOutage.getRate('USD', 'ARS', 'nbk');
  assert.equal(fallbackRes.provider, 'jsdelivr');
  assert.equal(fallbackRes.isNbkFallbackNotice, true);
});

test('computeDateRangeForPeriod never uses group=day and uses week/month for long ranges', () => {
  const ref = new Date('2026-12-13T00:00:00Z');
  assert.equal(computeDateRangeForPeriod('7d', ref).group, undefined);
  assert.equal(computeDateRangeForPeriod('1m', ref).group, undefined);
  assert.equal(computeDateRangeForPeriod('6m', ref).group, 'week');
  assert.equal(computeDateRangeForPeriod('1y', ref).group, 'week');
  assert.equal(computeDateRangeForPeriod('5y', ref).group, 'month');
});
