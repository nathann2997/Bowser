// Is an area outside Sydney, and what is its local median? (user feedback by email, 2026-12-17). With a Canberra area
// Today, the widget and the rise alert gave Sydney's "Fill up today" as if it were Canberra's call. The forecast is
// fitted on Sydney prices and says nothing about anywhere else, so an area outside Sydney gets "No forecast here", its
// region's median, and Sydney's call labelled as Sydney's (localArea() and localHero() in template.html do the same).
//
// Where an area is comes from the stations' `out` (build.py, from is_syd() in update.py: the rule behind the station
// advice and the search pages), never a rule of its own: the station nearest the area decides. The site goes by every
// suburb a typed name matched; the app's suburb list carries no `out`, and on 17 Dec 2026 the nearest station gave every
// suburb the same answer. Nothing here is sent anywhere: an analytics event that fired only outside Sydney would itself
// say where someone is.
import { km } from './geo';
import type { Fuel, Region, Station } from './types';

/** With no station this close, an area isn't in Sydney (template.html NEAR_KM; seo_pages.py LOCAL_KM: "nearby" outside Sydney) */
export const NEAR_KM = 25;

/** An area outside Sydney: its region's name and median for the fuel, both null when local_median.py has none (a station
 *  in no region, a fuel with under 8 prices there, an area far from every station, or data saved before regions) */
export type LocalArea = { name: string | null; med: number | null };

/**
 * null when the area is in Sydney, or there is no area or no station list to tell by (Sydney's card, as before); else
 * the area's LocalArea. `fuel` is the user's own (premium diesel has its own regional median). Takes the fields the
 * widget's compact stations keep too.
 */
export function localArea(
  area: { la: number; lo: number } | null | undefined,
  stations: readonly Pick<Station, 'la' | 'lo' | 'out' | 'rg'>[] | null | undefined,
  fuel: Fuel,
  regions: Record<string, Region> | null | undefined,
): LocalArea | null {
  if (!area || !Number.isFinite(area.la) || !Number.isFinite(area.lo) || !stations?.length) return null;
  let near: Pick<Station, 'la' | 'lo' | 'out' | 'rg'> | null = null;
  let nd = Infinity;
  for (const s of stations) {
    const d = km(area.la, area.lo, s.la, s.lo);
    if (d < nd) { nd = d; near = s; }
  }
  if (near && !near.out && nd <= NEAR_KM) return null;
  const rg = near?.out && nd <= NEAR_KM && near.rg ? regions?.[near.rg] : undefined;
  const m = rg?.f?.[fuel];
  return rg && m && Number.isFinite(m[0]) ? { name: String(rg.name), med: m[0] } : { name: null, med: null };
}

/** "Canberra U91 median 200.9c/L" (the site's wording); null without a median */
export const localMedianText = (a: LocalArea, fuelShort: string) =>
  a.name && a.med != null ? `${a.name} ${fuelShort} median ${a.med.toFixed(1)}c/L` : null;

export const NO_FORECAST = 'No forecast here';
export const SYDNEY_ONLY = 'Bowser’s fill-or-wait call covers Sydney only, so compare prices nearby.';
