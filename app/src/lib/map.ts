// The Stations map (components/station-map.tsx): which stations it shows, how their pins are coloured, and the region
// maths. Pure functions, no React or map library, so they can be tested.
import type { Discounts } from './discounts';
import { km, rankStations, type Place, type StationRow } from './geo';
import type { Fuel, Station } from './types';

export type Region = { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number };

/** Sydney CBD, for a map with no area set */
export const SYDNEY: Place = { label: 'Sydney', la: -33.8688, lo: 151.2093 };

const KM_PER_DEG = 111.32;

/** A region that shows a circle of `radiusKm` around a point, with a little margin */
export function regionFor(p: Place, radiusKm: number): Region {
  const latitudeDelta = ((2 * radiusKm) / KM_PER_DEG) * 1.2;
  return { latitude: p.la, longitude: p.lo, latitudeDelta, longitudeDelta: latitudeDelta / Math.cos((p.la * Math.PI) / 180) };
}

/**
 * How the Stations map is laid out in a window `w` x `h` dp (the side safe-area insets already taken off `w`).
 * Stacked: the controls above the map, full width (a phone upright). Side: a panel down the left holds the fuel bar, the
 * area, the count and the cheapest station (or the tapped station's card), and the map fills the rest at full height.
 * Height is what a phone on its side lacks: stacked, a 411 dp tall phone kept about 115 dp of map under the controls,
 * the tab bar and the overlays (owner, 2026-12-10). Wide windows only: in split screen (about 420 x 400) a panel would
 * leave a sliver of map, so that stays stacked; a tablet on its side (900+ wide) gets the panel too.
 */
export function mapLayout(w: number, h: number): { side: boolean; panel: number } {
  const side = w > h && w >= 640 && (h < 600 || w >= 900);
  // At least 360 dp, a small phone's width, so the panel's fuel bar, area row and cheapest bar look as they do on one
  // (at 320 "Premium diesel" broke mid-word); 40% of the width, at most 400, so the map keeps the larger part
  return { side, panel: side ? Math.round(Math.min(400, Math.max(360, w * 0.4))) : 0 };
}

type LatLng = { latitude: number; longitude: number };
/** The region a map's on-screen corners make (react-native-maps getMapBoundaries), or null for a map not drawn yet */
export function regionOfBounds(b: { northEast?: LatLng; southWest?: LatLng } | null | undefined): Region | null {
  const ne = b?.northEast;
  const sw = b?.southWest;
  if (!ne || !sw) return null;
  const latitudeDelta = ne.latitude - sw.latitude;
  const lonSpan = ne.longitude - sw.longitude;
  const longitudeDelta = lonSpan < 0 ? lonSpan + 360 : lonSpan;   // across the 180th meridian (never near Sydney)
  if (!(latitudeDelta > 0) || !(longitudeDelta > 0)) return null;
  const lo = sw.longitude + longitudeDelta / 2;
  return { latitude: sw.latitude + latitudeDelta / 2, longitude: lo > 180 ? lo - 360 : lo, latitudeDelta, longitudeDelta };
}

/** Google's zoom level for a region shown `widthDp` wide (0 = the whole world on one 256 dp tile), for clustering */
export const zoomOf = (r: Region, widthDp: number) =>
  Math.max(0, Math.min(21, Math.log2((360 * widthDp) / (256 * Math.max(r.longitudeDelta, 1e-9)))));

/** The longitude span that zoom `z` shows across `widthDp` */
export const lonSpanAt = (z: number, widthDp: number) => (360 * widthDp) / (256 * 2 ** z);

/** [west, south, east, north] of a region */
export const bboxOf = (r: Region): [number, number, number, number] => [
  r.longitude - r.longitudeDelta / 2, r.latitude - r.latitudeDelta / 2, r.longitude + r.longitudeDelta / 2, r.latitude + r.latitudeDelta / 2,
];

/** A box grown by `f` of its size on each side, and by `bottom` more at the bottom: tags hang above their point, so one
 *  just below the screen still shows */
export function padBox([w, so, e, n]: [number, number, number, number], f: number, bottom = 0): [number, number, number, number] {
  const dx = (e - w) * f;
  const dy = n - so;
  return [w - dx, so - dy * (f + bottom), e + dx, n + dy * f];
}

/** Whether a point is inside a [west, south, east, north] box */
export const inBox = ([w, so, e, n]: [number, number, number, number], la: number, lo: number) => lo >= w && lo <= e && la >= so && la <= n;

/**
 * Whether the area really changed from `a` to `b`: another suburb, GPS versus a suburb, or a GPS fix that moved more
 * than a quarter of the radius (at least 1 km). The map re-centres on such a change; a GPS re-read a few hundred metres
 * on (useArea refreshes on every focus) doesn't pull it back.
 */
export function areaMoved(a: Place | null, b: Place | null, radiusKm: number) {
  if (!a || !b) return a !== b;
  if (!!a.gps !== !!b.gps || (!a.gps && a.label !== b.label)) return true;
  return km(a.la, a.lo, b.la, b.lo) > Math.max(1, radiusKm / 4);
}

/** Every station the map can show for `fuel` (members and discount rules as the list, no radius: the map shows what's
 *  in view), with distances from `home`. */
export function mapStations(
  stations: Station[],
  fuel: Fuel,
  opts: { home: Place | null; members: boolean; discounts?: Discounts },
): StationRow[] {
  const h = opts.home;
  return rankStations(stations, fuel, { home: null, radiusKm: 0, members: opts.members, discounts: opts.discounts }).map((r) => ({
    ...r, d: h ? km(h.la, h.lo, r.la, r.lo) : null,
  }));
}

/** Pin colour: the cheapest third of the stations in view, the middle third, the dearest third */
export type Tier = 'low' | 'mid' | 'high';

/**
 * Splits the prices (what you pay) of the stations in view into thirds, and returns the colour for any price. Ties stay together, so a price never gets two
 * colours. When the spread is under 1c, or there are fewer than 3 stations, everything is 'mid': colours would claim
 * differences that aren't there.
 */
export function priceTiers(prices: number[]): (price: number) => Tier {
  const s = [...prices].sort((a, b) => a - b);
  const n = s.length;
  if (n < 3 || s[n - 1] - s[0] < 1) return () => 'mid';
  const lo = s[Math.floor((n - 1) / 3)];
  const hi = s[Math.ceil((2 * (n - 1)) / 3)];
  return (p) => (p <= lo ? 'low' : p >= hi && hi > lo ? 'high' : 'mid');
}

/**
 * The station to mark "Cheapest" among `rows` (the ones in view): the lowest price you pay, the nearest on a tie, then
 * the first. Prices over `staleDays` old (`outStaleDays` outside Sydney) don't count (they may be wrong, as with the tag colours). Null when fewer than
 * two fresh prices are in view, or they're all the same: there's nothing to compare.
 */
export function cheapestOf(rows: StationRow[], staleDays = 7, outStaleDays = 20): StationRow | null {
  let best: StationRow | null = null;
  let max = -Infinity;
  for (const r of rows) {
    if (r.age != null && r.age > (r.out ? outStaleDays : staleDays)) continue;
    if (r.price > max) max = r.price;
    if (!best || r.price < best.price || (r.price === best.price && (r.d ?? Infinity) < (best.d ?? Infinity))) best = r;
  }
  return best && max > best.price ? best : null;   // one fresh price, or all the same: max equals it
}

/** A short brand label for a price tag ("7-Eleven", "Ampol"); long names are cut */
export function brandLabel(b: string, max = 10) {
  const t = b.trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}
