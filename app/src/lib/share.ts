// Share a deal or your savings as plain text (React Native's Share sheet). A deal links to the share page published
// with the API (sydney/pipeline/share.html → <site>/s/?id=<code>&f=<fuel>), so friends without Bowser still see it.
// Shared prices are pump prices: your discounts are yours, not your friends'.
import { Platform, Share } from 'react-native';

import { track } from './analytics';
import { API_BASE } from './api';
import { fuelName, nice, stationName } from './format';
import { money, type SavingsSummary } from './savings';
import { dollars } from './outlook';
import { callWord, dominant, habitText, tested, worth } from './track';
import { marketFuel } from './diesel';
import type { Fuel, Track } from './types';

/** The share page sits beside the API: …/api/v1 → …/s/ */
export const SHARE_BASE = API_BASE.replace(/\/api\/v1\/?$/, '') + '/s/';

export const shareUrl = (id: string, fuel: Fuel) => `${SHARE_BASE}?id=${encodeURIComponent(id)}&f=${fuel}`;

export function dealMessage(d: {
  id: string; n: string; s: string; fuel: Fuel; pump: number; median: number | null; advice: string | null;
  market?: string;   // whose median: 'Sydney' (default) or a region such as 'Canberra'
}): string {
  const gap = d.median != null ? d.pump - d.median : null;
  const vs = gap == null || Math.abs(gap) < 0.05 ? '' : `, ${Math.abs(gap).toFixed(1)}c ${gap < 0 ? 'under' : 'over'} the ${d.market ?? 'Sydney'} median`;
  const adv = d.advice ? ` Bowser says: ${d.advice}.` : '';
  return `${stationName(d.n)} (${d.s}): ${fuelName(d.fuel)} ${d.pump.toFixed(1)}c/L today${vs}.${adv}\n${shareUrl(d.id, d.fuel)}`;
}

/** The dashboard, which shows the track record too: …/api/v1 → …/ */
export const SITE = API_BASE.replace(/\/api\/v1\/?$/, '') + '/';

/** Only a saving is worth bragging about: null when the total isn't positive. It ends with the site's address, as the
 *  other shares do: without it a friend has only the name "Bowser" to search for, and several fuel apps share it. The
 *  site opens with the Google Play banner on Android and still works on an iPhone (docs/ASO.md). */
export function savingsMessage(s: SavingsSummary): string | null {
  if (Math.round(s.total * 100) <= 0) return null;
  return `Bowser has saved me ${money(s.total)} on fuel${s.since ? ` since ${nice(s.since, false)}` : ''} (${s.n} fill${s.n === 1 ? '' : 's'}). It tells me when to fill up in Sydney and where it’s cheapest.\n${SITE}`;
}

/** The track record for a fuel, in the order every surface quotes it (lib/track.ts): the past year of the replay, led by
 *  what following the calls saved on your tank when track.json has it and it's worth leading with, always with the
 *  hit rate of always giving the same call beside it; then the live calls so far, with the caveat while nearly all are
 *  one call. As the site's line beside each call (seo_pages.py proof()), the replay back to 2021 isn't quoted here.
 *  Null with no replayed figure (a fuel the backtest doesn't cover). */
export function trackMessage(t: Track, fuel: Fuel, tankL = 50): string | null {
  fuel = marketFuel(fuel);   // premium diesel: diesel's calls, named as diesel's (lib/diesel.ts)
  const x = tested(t, fuel);
  if (!x) return null;
  const l = t.live?.[fuel];
  const d = l ? dominant(l) : null;
  const note = d ? ` (${d.all ? 'all' : `${d.k} of the ${l!.n} were`} “${callWord(d)}” calls)` : '';
  const live = l && l.n > 0 && l.since ? ` Live since ${nice(l.since, false)}: ${l.right} of ${l.n} right${note}.` : '';
  const vs = x.lift ? `, ${habitText(x.lift)}` : '';
  const w = worth(x.save, tankL);
  if (w?.saved) {
    const g = x.baseSave;
    const cost = !x.lift || g == null ? '' : g <= -0.25 ? `, which would have cost about ${dollars(g, tankL)} a tank` : g >= 0.25 ? `, which would have saved about ${dollars(g, tankL)} a tank` : '';
    return `Following Bowser’s fill-or-wait calls for Sydney ${fuelName(fuel)} saved about ${w.amount} a ${tankL} L tank on average, against filling up the day you check (replayed over ${x.period}). Right ${x.pct}% of the time${vs}${cost}.${live}\n${SITE}`;
  }
  return `Bowser’s fill-or-wait calls for Sydney ${fuelName(fuel)} were right ${x.pct}% of the time, replayed over ${x.period}${vs}.${live}\n${SITE}`;
}

/** Whether there's a share sheet: always on Android and iOS; on the web only where the browser has navigator.share
 *  (react-native-web's Share rejects without it, so the buttons are hidden there) */
export const canShare = () => Platform.OS !== 'web' || (typeof navigator !== 'undefined' && typeof navigator.share === 'function');

/** Opens the system share sheet; a dismissed sheet or a platform without one is not an error */
export async function shareText(message: string, kind: 'deal' | 'savings' | 'track') {
  try {
    const r = await Share.share({ message });
    track('share.opened', { kind, shared: r.action === Share.sharedAction });
  } catch {
    // nothing to do: the user can try again
  }
}
