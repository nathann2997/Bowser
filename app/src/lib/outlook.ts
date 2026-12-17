// The plain-language outlook on Today: the day Sydney prices are likely to rise, the expected path, and what the
// week means in dollars for one tank. The rise day is market() in sydney/pipeline/build.py, ported so the headline
// and the station "Fill by" chips point at the same date. Keep the two in step.
import { addDays } from './format';
import type { LiveRow, VerdictCls } from './types';

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-10-24" -> "Sat 24 Oct", as dow() in build.py */
export function dayLabel(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]} ${d} ${MO[m - 1]}`;
}

/** Expected change in the median for days 0..14, linear between the model's 1/3/7/14-day horizons */
export function path(r: LiveRow, key: 'd' | 'lo' | 'hi' = 'd'): number[] {
  const xs = [0, 1, 3, 7, 14];
  const ys = [0, r[`${key}1`], r[`${key}3`], r[`${key}7`], r[`${key}14`]];
  return Array.from({ length: 15 }, (_, h) => {
    let k = 1;
    while (xs[k] < h) k++;
    const t = (h - xs[k - 1]) / (xs[k] - xs[k - 1]);
    return ys[k - 1] + t * (ys[k] - ys[k - 1]);
  });
}

/** First day (1..14) Sydney prices are likely to rise: the path is 5c+ higher, or the cumulative jump risk passes 25% */
export function riseDay(r: LiveRow): number | null {
  const d = path(r);
  let J: number | null = null;
  for (let h = 1; h <= 14; h++) if (d[h] >= 5) { J = h; break; }
  const p7 = Math.min(Math.max(r.p_jump7, 1e-3), 0.99);
  const lam = 1 - (1 - p7) ** (1 / 7);
  const k = Math.floor(Math.log(0.75) / Math.log(1 - lam)) + 1;
  if (k <= 14) J = Math.min(J ?? 99, k);
  return J;
}

export type Tone = 'act' | 'wait' | 'calm';
export const toneOf = (cls: VerdictCls): Tone => (cls === 'up' ? 'act' : cls === 'down' ? 'wait' : 'calm');

export type Outlook = {
  tone: Tone;
  head: string;          // the shared verdict headline
  deadline: string | null;  // "Prices likely to rise from Sat 24 Oct"
  riseDate: string | null;  // ISO date of the rise day
  detail: string;        // what the week means in dollars
  move7: number;         // expected change by day 7, c/L: the figure the detail quotes
};

export const dollars = (cents: number, litres: number) => {
  const v = (Math.abs(cents) * litres) / 100;
  return v >= 10 ? `$${v.toFixed(0)}` : `$${v.toFixed(2)}`;
};

/** " (likely 188c to 202c)": the week's likely range in prices, as on the site's card and search pages; '' without it.
 *  In prices, not dollars: its low end is often below today's price, and "saves -$1.75" reads as nonsense. */
const range7 = (r: LiveRow) =>
  Number.isFinite(r.lo7) && Number.isFinite(r.hi7) ? ` (likely ${(r.now + r.lo7).toFixed(0)}c to ${(r.now + r.hi7).toFixed(0)}c)` : '';

/**
 * The detail sentence quotes the week (user feedback by email, 2026-12-17; outlook() in template.html says the same): it
 * quoted the 14-day mean (8c, $4.20 on 17 Dec) while the verdict rule, "Why we think this", the forecast page and the
 * track record all work on 7 days (3c), so the saving looked inflated. A dollar figure from a 1c move (the track record's
 * mark for a Fill that came good); a Fill on the jump chance alone says the chance, which is its reason, rather than a
 * saving of a few cents; No rush quotes no saving. "Now" only under "Fill up today".
 */
export function outlook(r: LiveRow, asof: string, tankL: number): Outlook {
  const tone = toneOf(r.verdict.cls);
  const J = riseDay(r);
  const riseDate = J == null ? null : addDays(asof, J);
  const wk = dayLabel(addDays(asof, 7));
  const d7 = r.d7;
  const risk = riseDate ? ` Some chance of a jump from ${dayLabel(riseDate)}.` : '';
  const today = r.verdict.head === 'Fill up today';
  let detail: string;
  if (tone === 'act')
    detail = d7 >= 1
      ? `About ${d7.toFixed(0)}c higher by ${wk}${range7(r)}. Filling ${today ? 'now' : 'before then'} saves about ${dollars(d7, tankL)} on a ${tankL} L tank.`
      : r.p_jump7 >= 0.35
        ? `A ${Math.round(r.p_jump7 * 100)}% chance of a 5c+ jump by ${wk}, so filling ${today ? 'now' : 'soon'} is the safer bet.`
        : 'Prices should rise over the next few days.';
  else if (tone === 'wait' && d7 <= -2)
    detail = `About ${Math.abs(d7).toFixed(0)}c lower by ${wk}${range7(r)}. Waiting saves about ${dollars(d7, tankL)} on a ${tankL} L tank.${risk}`;
  else if (tone === 'wait')
    detail = `Prices should ease over the next few days.${risk}`;
  // No rush with the week 2c to 3c down (Wait needs 3c): no saving, which would argue for waiting under "No rush"
  else if (d7 <= -2)
    detail = `Prices may ease about ${Math.abs(d7).toFixed(0)}c by ${wk}. Fill up whenever suits.${risk}`;
  else
    detail = `Little change expected by ${wk}. Fill up whenever suits.${risk}`;
  return {
    tone,
    head: r.verdict.head,
    // A firm deadline only when the verdict says to act; otherwise the rise risk is a softer line in the detail
    deadline: tone !== 'act' || J == null ? null : J <= 1 ? 'Prices likely to rise from tomorrow' : `Prices likely to rise from ${dayLabel(riseDate!)}`,
    riseDate,
    detail,
    move7: d7,
  };
}

/** The week's move in a few words: "about 3c higher by Thu 24 Dec" (1c or more either way), else "little changed by …" */
export function weekMove(r: LiveRow, asof: string): string {
  const wk = dayLabel(addDays(asof, 7));
  return r.d7 >= 1 ? `about ${r.d7.toFixed(0)}c higher by ${wk}`
    : r.d7 <= -1 ? `about ${Math.abs(r.d7).toFixed(0)}c lower by ${wk}`
    : `little changed by ${wk}`;
}

/** Sydney's call in one sentence, for a card about somewhere else (localHero() in template.html): "Fill up today: the
 *  Sydney U91 median is 191.9c, about 3c higher by Thu 24 Dec." Premium diesel's row is diesel's, and says so. */
export const sydneyCall = (r: LiveRow, asof: string) =>
  `${r.verdict.head}: the Sydney ${r.fuel === 'DL' ? 'diesel' : r.fuel} median is ${r.now.toFixed(1)}c, ${weekMove(r, asof)}.`;

/** Dollars saved on a tank by paying `delta` c/L less (positive = saving) */
export const tankSaving = (deltaC: number, tankL: number) => (deltaC * tankL) / 100;
