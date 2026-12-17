// "Cheaper just outside 5 km" (user feedback by email, 2026-12-17): the Stations map names the cheapest price in view,
// which on a phone reaches past the radius, while the list keeps to the radius, so the map could name a cheaper station
// than the top of the list. This finds the station a wider radius would put first. One rule for the Stations list and
// Today's "Cheapest near you", and the same rule as the website (template.html widerOf, WIDER_GAP). Pure, no React.
import type { Discounts } from './discounts';
import { applyFilters, RADII, type FilterSettings } from './filters';
import { stationName } from './format';
import { rankStations, type Place, type StationRow } from './geo';
import type { Fuel, Station } from './types';

/** Cents: about $1 on a 50 L tank, roughly what a few km more driving costs; less is noise. The site's WIDER_GAP. */
export const WIDER_GAP = 2;

/** The station a wider radius would put first (`row`, with its distance), the radius to widen to (`to`), and whether the
 *  list within the radius is empty (then it's the first step out with any fresh price, not a cheaper one). */
export type Wider = { row: StationRow; from: number; to: number; empty: boolean };

/** Tenths of a cent, so 182.9 - 2 against 180.9 isn't decided by floating-point noise (discounts can add more) */
const tenths = (c: number) => Math.round(c * 10);

/**
 * The cheapest fresh price between the radius and the next step (RADII), under the list's own fuel and filters (`f`:
 * members, brands, advice, max price; `discounts`, as the list ranks by the price you pay), when it beats every fresh
 * price in the list by WIDER_GAP or more. Once widened, it's the list's first row. Stations in `exclude` (the pinned
 * ones: they have their own group, whatever the radius) are neither the list nor a candidate.
 *
 * An empty list looks out to the first step with any fresh price. A list holding only older prices (shown with the
 * older-prices switch) isn't empty: it looks one step out, as the site does.
 *
 * Fresh only (filters.ts isStale: 7 days, 20 outside Sydney), as the map's Cheapest: an old price may be wrong. Null with
 * no area, at the largest radius, for "Pinned only", and when a non-empty list is sorted by Nearest (that asks for
 * distance, not price).
 */
export function widerOf(
  stations: Station[], fuel: Fuel, home: Place | null, f: FilterSettings,
  opts: { discounts?: Discounts; exclude?: ReadonlySet<string> } = {},
): Wider | null {
  const R = f.radiusKm;
  const steps = RADII.filter((r) => r > R);
  if (!home || f.pinnedOnly || !steps.length) return null;
  const keep = (r: StationRow) => !opts.exclude?.has(r.id);
  // One pass out to the largest step; the rings below are cut from it by distance
  const all = rankStations(stations, fuel, { home, radiusKm: steps[steps.length - 1], members: f.members, sort: 'price', discounts: opts.discounts }).filter(keep);
  const list = applyFilters(all.filter((r) => r.d! <= R), f);   // exactly the list's rows
  const empty = list.length === 0;
  if (!empty && f.sort === 'distance') return null;
  const fresh = applyFilters(all, { ...f, showStale: false });   // cheapest first, then nearest (rankStations)
  const inR = fresh.filter((r) => r.d! <= R);
  // Only older prices listed ("older prices" on): compare with those, as the site (QA 2026-12-18); an empty list: Infinity
  const low = Math.min(...(inR.length ? inR : list).map((r) => r.price));
  for (const to of steps) {
    // fresh is sorted cheapest first, nearest on a tie: the first in the ring is the one the widened list leads with
    const best = fresh.find((r) => r.d! > R && r.d! <= to);
    if (best && (empty || tenths(best.price) <= tenths(low) - WIDER_GAP * 10)) return { row: best, from: R, to, empty };
    if (!empty) return null;   // the next step only: further out isn't "just outside"
  }
  return null;
}

/** The bar's words (components/wider-bar.tsx; the site's widerNode): the lead ("Cheaper just outside 5 km", or "Cheapest
 *  within 5 km" for an empty list), the action, and the TalkBack name, led by what it does */
export function widerText(w: Wider) {
  const lead = w.empty ? `Cheapest within ${w.to} km` : `Cheaper just outside ${w.from} km`;
  const name = stationName(w.row.n);
  const price = w.row.price.toFixed(1);
  const dist = (w.row.d ?? 0).toFixed(1);
  return {
    lead, name, price, dist, action: `Widen to ${w.to} km`,
    a11y: `Widen to ${w.to} km. ${lead}: ${name}, ${price} cents, ${dist} kilometres away`,
  };
}
