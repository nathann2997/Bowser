// Widget redraws asked for by the app (src/widget/render.android.ts requestWidgetRefresh) draw from the app's data and
// the widget's cache and never fetch: the app's queries fetch, and each success redraws the widget. Before, a redraw at
// app start downloaded stations.json (1.3 MB) a second time beside the app's own request whenever the widget's copy was
// over 2 h old. The background refresh fetches for itself, and doesn't fetch twice when it got nothing.
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { CACHE_KEY, setWidgetDataSource } from '../../widget/data';
import { compactForecast, compactStations, type WidgetSnapshot } from '../../widget/logic';
import { refreshNow, requestWidgetRefresh } from '../../widget/render.android';
import { addDays, sydneyToday } from '../format';
import type { Forecast, Station, Stations } from '../types';
import fixture from './forecast.fixture.json';

const mockStore = new Map<string, string>();
jest.mock('@/lib/storage', () => ({
  __esModule: true,
  default: {
    getItemSync: (k: string) => mockStore.get(k) ?? null,
    setItemSync: (k: string, v: string) => void mockStore.set(k, v),
    getItem: async (k: string) => mockStore.get(k) ?? null,
    setItem: async (k: string, v: string) => void mockStore.set(k, v),
    removeItem: async (k: string) => void mockStore.delete(k),
  },
}));
jest.mock('react-native-android-widget/src/NativeAndroidWidget', () => ({ __esModule: true, default: {} }));
const mockUpdates: string[] = [];
jest.mock('react-native-android-widget', () => ({
  ...(jest.requireActual('react-native-android-widget') as object),
  requestWidgetUpdate: async ({ widgetName }: { widgetName: string }) => void mockUpdates.push(widgetName),
}));

const yesterday = addDays(sydneyToday(), -1);
const F = { ...(fixture as unknown as Forecast), asof: yesterday };
const home = { label: 'Parramatta 2150', la: -33.815, lo: 151.003 };
const st: Station = { id: '1', n: 'Station 1', b: 'B', s: 'S', pc: 2150, la: home.la, lo: home.lo, m: 0, p: { U91: [230, 0, 'ok', 'Any time', 'r'] } };
const S: Stations = { schema: 1, asof: yesterday, suburbs: [], stations: [st] };
/** The widget's cache: yesterday's files, fetched 3 h ago, so not fresh enough to skip a fetch (logic.ts isFresh) */
const STALE: WidgetSnapshot = { forecast: compactForecast(F), stations: compactStations(structuredClone(S)), fetchedAt: Date.now() - 3 * 3600_000 };

const fetchSpy = jest.fn(async () => { throw new Error('offline'); });
/** Let the debounced redraw and its awaits run (real timers: the debounce is 500 ms) */
const settle = () => new Promise((r) => setTimeout(r, 700));

beforeEach(() => {
  mockStore.clear();
  mockUpdates.length = 0;
  fetchSpy.mockClear();
  globalThis.fetch = fetchSpy as never;
  mockStore.set(CACHE_KEY, JSON.stringify(STALE));
  mockStore.set('settings.v1', JSON.stringify({ fuel: 'U91', home, radiusKm: 5 }));
});
afterEach(() => setWidgetDataSource(null));

describe('in-app widget redraws', () => {
  it('draw from the cache without fetching, even when the cache is too old to skip a fetch', async () => {
    requestWidgetRefresh();
    await settle();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockUpdates).toEqual(['BowserSmall', 'BowserMedium']);
  });

  it('at app start, with only the app’s restored copy (yesterday’s, its refetch still running): no second download', async () => {
    setWidgetDataSource(() => ({ forecast: F, stations: structuredClone(S), updatedAt: STALE.fetchedAt - 3600_000 }));
    requestWidgetRefresh();
    await settle();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockUpdates).toHaveLength(2);
  });

  it('with nothing cached and no app data yet: nothing drawn and nothing fetched (the app’s first load redraws it)', async () => {
    mockStore.delete(CACHE_KEY);
    requestWidgetRefresh();
    await settle();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockUpdates).toEqual([]);
  });
});

describe('refreshNow (the background refresh)', () => {
  it('a run that loaded nothing (null) leaves the widgets as they are, without fetching again', async () => {
    mockStore.delete(CACHE_KEY);
    await refreshNow(null);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockUpdates).toEqual([]);
  });

  it('draws the snapshot it is given', async () => {
    await refreshNow(STALE);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(mockUpdates).toEqual(['BowserSmall', 'BowserMedium']);
  });

  it('with no snapshot given, still loads one and may fetch (the default)', async () => {
    await refreshNow();
    expect(fetchSpy).toHaveBeenCalled();   // offline here: falls back to the cache
    expect(mockUpdates).toEqual(['BowserSmall', 'BowserMedium']);
  });
});
