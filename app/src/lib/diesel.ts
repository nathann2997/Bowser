import type { Fuel, LiveRow, MarketFuel, Series, Station, StationDetail, StationForecast, Stations } from './types';

/**
 * Premium diesel (NSW FuelCheck code PDL) is its own fuel since 2026-12. From 2026-11-25 it was shown under Diesel
 * where a station listed no regular diesel; the owner split them because a premium price isn't a regular diesel price
 * (about 590 of the 850 Sydney stations that sell diesel list only premium: 7-Eleven, most BP, Metro, Ampol Foodary).
 * Diesel is now regular diesel only (p.DL), Premium diesel only p.PDL.
 *
 * PDL is a station-level fuel (pipeline fuels.py): each station's price, advice and 7-day price are in the API, but
 * Sydney's forecast, history, track record and backtest cover only the other five. PDL moves with diesel (its station
 * advice already uses diesel's forecast), so those views show diesel's, and say so: marketFuel(). Its own Sydney median,
 * for gaps and brand figures, is stations.json `sydney.PDL` (sydneyMedian()), never diesel's.
 */

/** The fuel whose Sydney forecast, history and track record a view shows: diesel's for premium diesel */
export const marketFuel = (f: Fuel): MarketFuel => (f === 'PDL' ? 'DL' : f);

/** Whether a fuel's Sydney-level figures are another fuel's (premium diesel shows diesel's) */
export const borrowsMarket = (f: Fuel) => f === 'PDL';

export const isDiesel = (f: Fuel) => f === 'DL' || f === 'PDL';

/** The other kind of diesel, for a pinned station that has only that one ("Sells premium diesel, not regular") */
export const otherDiesel = (f: Fuel): Fuel | null => (f === 'DL' ? 'PDL' : f === 'PDL' ? 'DL' : null);

/** The live forecast row a view shows for `fuel` (diesel's for premium diesel) */
export const liveFor = (live: readonly LiveRow[] | null | undefined, fuel: Fuel) => live?.find((x) => x.fuel === marketFuel(fuel));

/**
 * Sydney's median for `fuel`, what a Sydney station's price is compared with: the forecast's `now`, or for premium diesel
 * stations.json `sydney.PDL.now`. Absent (a stations.json from before the split, or not loaded yet): undefined, and the
 * caller shows no gap. Never diesel's median for premium diesel: every premium price would look 3-7c dear.
 */
export function sydneyMedian(fuel: Fuel, live: readonly LiveRow[] | null | undefined, st: Pick<Stations, 'sydney'> | null | undefined): number | undefined {
  if (fuel === 'PDL') {
    const m = st?.sydney?.PDL?.now;
    return typeof m === 'number' && Number.isFinite(m) ? m : undefined;
  }
  return live?.find((x) => x.fuel === fuel)?.now;
}

// ---- undoing the old merge. Builds from 2026-11-25 to the split folded PDL into DL as the data loaded, and the
// persisted query cache and the widget's snapshot on a phone hold that shape until the next fetch:
//   station row:   pd: 1 means p.DL is premium diesel (it lists no regular diesel); pdl: [...] is premium beside a real DL
//   station file:  pd: 1 and no PDL key means hist.DL and fc.DL are premium diesel
// A raw station file from the pipeline can carry pd: 1 as well (station_api.py), but with its PDL keys: those stay.
// Both are idempotent, and raw data passes through unchanged (bar the unused pd).

export function unmergeStation(s: Station): Station {
  const o = s as Station & { pd?: unknown; pdl?: unknown };
  const p = s.p as Record<string, unknown>;
  if (o.pd === 1) {
    if (!('PDL' in p) && 'DL' in p) p.PDL = p.DL;
    delete p.DL;   // the merged Diesel price was the premium one
  }
  if ('pdl' in o) {
    if (!('PDL' in p) && Array.isArray(o.pdl)) p.PDL = o.pdl;
    delete o.pdl;
  }
  delete o.pd;
  return s;
}

export function unmergeStations<T extends Stations>(j: T): T {
  if (j && Array.isArray(j.stations)) for (const s of j.stations) if (s && s.p && typeof s.p === 'object') unmergeStation(s);
  return j;
}

export function unmergeDetail<T extends StationDetail>(d: T): T {
  if (!d || typeof d !== 'object') return d;
  const hist = (d.hist ?? {}) as Record<string, Series | undefined>;
  const fc = (d.fc ?? {}) as Record<string, StationForecast | undefined>;
  if (d.pd === 1 && !('PDL' in hist) && !('PDL' in fc)) {
    // merged: DL holds the premium history and forecast (the regular diesel history it replaced is back at the next fetch)
    if ('DL' in hist) { hist.PDL = hist.DL; delete hist.DL; }
    if ('DL' in fc) { fc.PDL = fc.DL; delete fc.DL; }
  }
  delete d.pd;
  return d;
}
