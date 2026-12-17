// The track record (track.json, sydney/pipeline/track_api.py) in words. Every surface quotes it in one fixed order, worded
// as the dashboard card (sydney/pipeline/template.html renderTrack) and the accuracy page (sydney/pipeline/seo_pages.py
// replay()/accuracy()): keep them in step. (1) The call replayed over the past year, against always giving the same call,
// led by what following it saved on your tank against filling up the day you check when that matters (since 2026-11-20:
// a hit rate flatters "always Wait", which is right half the time but costs money on the jump weeks); (2) the live calls,
// with a caveat while nearly all of them are one call; (3) the replay back to 2021, labelled as a backtest. Live calls
// never take the headline: until 2026-12-18 they did from 40 scored calls, and 49 of them (43 Waits) read "Right 76% of
// the time" with no baseline beside it, while the site led with the replay (user feedback by email, 2026-12-17, read
// the site's two replay figures as cherry-picking). Then what happened after each call.
import { nice } from './format';
import { dollars } from './outlook';
import { marketFuel } from './diesel';
import type { Call, CallStatus, Counts, Fuel, LiveTally, TestedTally, Track, VerdictCls } from './types';

/** The last year of the replay leads the tested figure when it really is about a year of days (else the whole replay does) */
export const RECENT_MIN = 300;

const pctOf = (c: Counts) => Math.round((c.right / c.n) * 100);

/** What the call said, in a few words: "Fill" / "Wait" / "No rush" */
export const callWord = (c: { cls: VerdictCls }) => (c.cls === 'up' ? 'Fill' : c.cls === 'down' ? 'Wait' : 'No rush');

export type Lift = { pts: number; rule: string; basePct: number };

/** How far the calls beat the best rule that ignores the forecast, in percentage points */
export function lift(t: TestedTally): Lift | null {
  if (!t.base || !t.n) return null;
  const basePct = Math.round((t.base.right / t.n) * 100);
  return { pts: pctOf(t) - basePct, rule: callWord(t.base), basePct };
}

export function liftText(l: Lift): string {
  const rule = `always saying “${l.rule}”`;
  if (l.pts >= 5) return `${l.pts} points better than ${rule}, which was right ${l.basePct}% of the time.`;
  if (l.pts <= -5) return `${-l.pts} points worse than ${rule}, which was right ${l.basePct}% of the time.`;
  // Only "always No rush" scoring well means quiet prices; a Fill or Wait base near the calls means they added little
  return `About the same as ${rule} (${l.basePct}%)${l.rule === 'No rush' ? ': prices rarely moved enough here to test the calls' : ''}.`;
}

/** "against 50% for always saying “Wait”": the base beside every replayed hit rate (seo_pages.py vs_habit) */
export const habitText = (l: Lift) => `against ${l.basePct}% for always saying “${l.rule}”`;

export type Tested = {
  pct: number; n: number;
  rate: number;                   // right / n, unrounded
  recent: boolean;                // the past year leads (else the whole replay does)
  label: string;                  // "The past year, replayed" / "2021–2026, replayed": the dashboard card's eyebrow
  period: string;                 // "the year to 19 Nov" / "2021–2026 prices": reads after "replayed over"
  by: TestedTally['by'];          // the counts per call type over the same period
  lift: Lift | null;
  gain: number | null;            // c/L a call, on average
  save: number | null;            // c/L saved a call against filling up the day you check (null before 2026-11-20)
  baseSave: number | null;        // the same for the hit-rate base (lift.rule), on the same days
  all: {                          // the whole replay, quoted third (wholeReplay)
    pct: number; rate: number; n: number; years: string; from: string | null; to: string | null; lift: Lift | null; save: number | null;
  };
};

/** The replayed backtest for a fuel: its last year when published (the like-for-like for live calls; the average
 *  from 2021 hid a weak 2026), else the whole replay, as the dashboard card and the accuracy page choose it (300+ days
 *  with an end date). The year is named by its last day, because the replay ends a week or more before today (and
 *  further back if the monthly backtest is late). */
export function tested(t: Track, fuel: Fuel): Tested | null {
  const r = t.replay?.[marketFuel(fuel)];   // premium diesel: diesel's calls (lib/diesel.ts)
  if (!r || !r.n) return null;
  const years = r.from && r.to ? `${r.from.slice(0, 4)}–${r.to.slice(0, 4)}` : null;
  const lead = r.recent && r.recent.n >= RECENT_MIN && r.recent.to ? r.recent : r;
  const recent = lead !== r;
  return {
    pct: pctOf(lead), rate: lead.right / lead.n, n: lead.n, recent,
    label: recent ? 'The past year, replayed' : years ? `${years}, replayed` : 'Replayed',
    period: recent ? `the year to ${nice(lead.to!, false)}` : `${years ?? 'past'} prices`,
    by: lead.by, lift: lift(lead), gain: lead.gain ?? null, save: lead.save ?? null, baseSave: lead.base?.save ?? null,
    all: { pct: pctOf(r), rate: r.right / r.n, n: r.n, years: years ?? 'past', from: r.from, to: r.to, lift: lift(r), save: r.save ?? null },
  };
}

/** save: c/L saved a call against filling up the day you check (null in a track.json without it); the tile leads with it
 *  in dollars when it matters (worth()). sub: the tile's label for the window ("The past year, replayed"); period: the
 *  same window for a sentence ("the year to 19 Nov"); lift: what the hit rate is set against. */
export type Headline = { pct: number; n: number; save: number | null; text: string; sub: string; period: string; lift: Lift | null };

/** The one number for Today's tile: always the replay's past year (tested()), never the live calls, which come second
 *  everywhere (the Track record screen, the share text, the site) */
export function headline(t: Track, fuel: Fuel): Headline | null {
  const x = tested(t, fuel);
  return x && { pct: x.pct, n: x.n, save: x.save, text: `Right ${x.pct}% of the time`, sub: x.label, period: x.period, lift: x.lift };
}

/** What following the calls saved on your tank against filling up the day you check, when it's worth leading with
 *  (50c a tank either way): { amount: "$1.10", saved } */
export function worth(save: number | null | undefined, tankL: number): { amount: string; saved: boolean } | null {
  if (save == null || (Math.abs(save) * tankL) / 100 < 0.5) return null;
  return { amount: dollars(save, tankL), saved: save > 0 };
}

/** The hit-rate base in dollars on the same scale: "Always saying “Wait” was right 48% of the time but cost about $0.33 a
 *  tank." Null in a track.json from before 2026-11-20 (no base saving): liftText stands alone then. Always Fill and
 *  always No rush save nothing on this scale (they fill the day you check), so they get no dollars. */
export function compareText(x: Tested, tankL: number): string | null {
  if (!x.lift || x.baseSave == null) return null;
  const g = x.baseSave, s = `Always saying “${x.lift.rule}” was right ${x.lift.basePct}% of the time`;
  return g <= -0.25 ? `${s} but cost about ${dollars(g, tankL)} a tank.` : g >= 0.25 ? `${s} and saved about ${dollars(g, tankL)} a tank.` : `${s}.`;
}

export const MARK: Record<CallStatus, string> = { right: '✓', close: '≈', wrong: '✗', pending: '…' };
/** "close" in the data is "Neutral" on screen: prices moved too little to say the call was right or wrong */
export const STATUS_WORD: Record<CallStatus, string> = { right: 'Right', close: 'Neutral', wrong: 'Wrong', pending: 'Awaiting result' };

/** "5 right · 8 neutral · 0 wrong" */
export const countsText = (c: Counts, sep = ' · ') => `${c.right} right${sep}${c.close} neutral${sep}${c.wrong} wrong`;

/** What following a call was worth on your tank on average; null when it's too small to matter (under 0.25c a litre).
 *  vsToday: the figure is Tally.save (against filling up the day you check), so the sentence says so */
export function gainText(gain: number | null | undefined, tankL: number, vsToday = false): string | null {
  if (gain == null || Math.abs(gain) < 0.25) return null;
  return `Following each call ${gain > 0 ? 'saved' : 'cost'} about ${dollars(gain, tankL)} a tank on average${vsToday ? ', against filling up the day you check' : ''}.`;
}

/** The call nearly every live call so far has been, by the accuracy page's rule (seo_pages.py accuracy()): all of them,
 *  or 80% or more of ten or more. Null while the calls are mixed enough to say something about each kind. */
export function dominant(l: LiveTally): { cls: VerdictCls; k: number; all: boolean } | null {
  if (!l.n || !l.by) return null;
  let cls: VerdictCls = 'up', k = -1;
  for (const c of ['up', 'down', 'flat'] as const) {
    const m = l.by[c]?.n ?? 0;
    if (m > k) { cls = c; k = m; }
  }
  if (k === l.n) return { cls, k, all: true };
  return l.n >= 10 && k >= 0.8 * l.n ? { cls, k, all: false } : null;
}

/** The caveat on a young live record that is nearly all one call, in the accuracy page's words: "43 of the 49 were
 *  “Wait” calls, so the live record says little yet about the other calls." */
export function liveNote(l: LiveTally): string | null {
  const d = dominant(l);
  if (!d) return null;
  const w = `“${callWord(d)}”`;
  if (!d.all) return `${d.k} of the ${l.n} were ${w} calls, so the live record says little yet about the other calls.`;
  return l.n === 1
    ? `The one call scored so far was ${w}, so the live record says nothing yet about the other calls.`
    : `All ${l.n} were ${w} calls, so the live record says nothing yet about the other calls.`;
}

/** The replay back to 2021, quoted after the past year and the live calls and labelled as a backtest, in the accuracy
 *  page's words (seo_pages.py accuracy(), "The replay back to 2021"). Null when the whole replay is what leads. */
export function wholeReplay(x: Tested, tankL: number): { title: string; text: string; why: string } | null {
  const a = x.all;
  if (!x.recent || !a.from || !a.to) return null;
  const w = worth(a.save, tankL);
  const gap = x.rate - a.rate;
  return {
    title: `The replay back to ${a.from.slice(0, 4)}`,
    text: `The same call, replayed on every day from ${nice(a.from)} to ${nice(a.to)} (${a.n.toLocaleString('en-AU')} days, a backtest using only what was known on each day), was right ${a.pct}% of the time${a.lift ? `, ${habitText(a.lift)}` : ''}.`
      + (w ? ` Following it would have ${w.saved ? 'saved' : 'cost'} about ${w.amount} a tank, against filling up the day you check.` : ''),
    why: (gap < -0.03 ? 'The past year was harder than the replay as a whole.' : gap > 0.03 ? 'The past year went better than the replay as a whole.'
      : 'The past year was in line with the replay as a whole.')
      // a fixed rule, said whichever way the year went, so the lead is never picked for looking better
      + ' Bowser always leads with the past year, because it is the nearest match to today’s prices and to the live calls.',
  };
}

/** What happened after a call, against the median on the day */
export function outcomeText(c: Call, window = 7): string {
  if (c.move == null) return 'Too early to tell';
  const m = Math.abs(c.move);
  const dir = m < 0.5 ? null : c.move > 0 ? 'higher' : 'lower';
  if (c.status === 'pending') return `So far ${dir ? `${m.toFixed(1)}c ${dir}` : 'about the same'} (${c.days} of ${window} days)`;
  return dir ? `Prices averaged ${m.toFixed(1)}c ${dir} the week after` : 'Prices held steady the week after';
}

/** Dollars that following the call was worth on a tank (positive = it paid off). A wrong "No rush" has a cost too:
 *  what the other call would have saved. Null with no outcome yet, or a "No rush" that wasn't wrong. */
export function callValue(c: Call, tankL: number): { text: string; good: boolean } | null {
  if (c.move == null || c.status === 'pending') return null;
  if (c.cls === 'flat') {
    if (c.status !== 'wrong') return null;
    return { text: `${c.move < 0 ? 'Waiting' : 'Filling up'} would have saved about ${dollars(c.move, tankL)} a tank`, good: false };
  }
  const gain = c.cls === 'up' ? c.move : -c.move;   // filling before a rise, or waiting through a fall
  if (Math.abs(gain) < 0.5) return null;
  return { text: `${gain > 0 ? 'Saved' : 'Cost'} about ${dollars(gain, tankL)} a tank`, good: gain > 0 };
}

/** Calls for one fuel, newest first */
export const callsFor = (t: Track, fuel: Fuel) => t.calls.filter((c) => c.fuel === marketFuel(fuel));

/** A stretch of days with the same call (newest first), so three weeks of "Wait" is one line, not 21 */
export type Run = Counts & { cls: VerdictCls; calls: Call[]; from: string; to: string };

/** One fuel's calls (newest first) as the ones still awaiting a result and the scored ones in runs of the same call */
export function runs(calls: Call[]): { pending: Call[]; scored: Run[] } {
  const scored: Run[] = [];
  for (const c of calls) {
    if (c.status === 'pending') continue;
    let r = scored[scored.length - 1];
    if (!r || r.cls !== c.cls) scored.push((r = { cls: c.cls, calls: [], from: c.date, to: c.date, n: 0, right: 0, close: 0, wrong: 0 }));
    r.calls.push(c); r.from = c.date; r.n++; r[c.status]++;
  }
  return { pending: calls.filter((c) => c.status === 'pending'), scored };
}

/** "22 Oct – 3 Nov" (or one date) */
export const rangeText = (from: string, to: string) => (from === to ? nice(from, false) : `${nice(from, false)} – ${nice(to, false)}`);

/** "13 calls: 5 right, 8 neutral" (only the counts that aren't zero) */
export function runText(r: Run): string {
  const parts = ([['right', 'right'], ['close', 'neutral'], ['wrong', 'wrong']] as const).filter(([k]) => r[k] > 0).map(([k, w]) => `${r[k]} ${w}`);
  return `${r.n} calls: ${parts.join(', ')}`;
}
