import { describe, expect, it } from '@jest/globals';

import { trackMessage } from '../share';
import {
  callsFor, callValue, callWord, compareText, countsText, dominant, gainText, habitText, headline, lift, liftText, liveNote, outcomeText,
  rangeText, runs, runText, tested, wholeReplay, worth,
} from '../track';
import type { Call, Counts, LiveTally, ReplayTally, Tally, Track } from '../types';
import published from './track.fixture.json';

const counts = (n: number, right: number, wrong = n - right): Counts => ({ n, right, close: n - right - wrong, wrong });
const tally = (n: number, right: number, from = '2021-01-01', to = '2026-08-24'): Tally => ({ ...counts(n, right), from, to });
const none: LiveTally = { ...tally(0, 0), since: null };
const track = (liveU91: LiveTally, replayU91: ReplayTally = tally(2062, 1723)): Track => ({
  schema: 1, asof: '2026-10-22', window: 7, min_days: 5, calls: [],
  live: { U91: liveU91, E10: none, P98: none, DL: none },
  replay: { U91: replayU91, E10: tally(2062, 1719), P98: tally(2062, 1703), DL: tally(0, 0) },
});
const call = (over: Partial<Call>): Call => ({ date: '2026-10-13', fuel: 'U91', cls: 'up', head: 'Fill up today', now: 242.9, move: 3.4, days: 7, status: 'right', ...over });
/** A live record with `n` scored calls split over the call types */
const live = (n: number, right: number, by: Partial<Record<'up' | 'down' | 'flat', number>>): LiveTally => ({
  ...counts(n, right, 0), from: '2026-10-22', to: '2026-12-20', since: '2026-10-22', pending: 8, gain: 2.7,
  by: { up: counts(by.up ?? 0, 0), down: counts(by.down ?? 0, 0), flat: counts(by.flat ?? 0, 0) },
});
const recent: ReplayTally = {
  ...tally(2098, 1736, '2021-01-01', '2026-10-22'), gain: 5.98, base: { cls: 'down', right: 1322 },
  recent: { ...tally(342, 246, '2025-10-23', '2026-10-22'), gain: 5.21, base: { cls: 'down', right: 164 } },
};
/** U91 in the published track.json of 17 Dec 2026 (the record user feedback by email, 2026-12-17, was about): the past
 *  year 248 of 365 (68%, always Wait 50%), the replay since 2021 1,758 of 2,149 (82%), live 37 of 49, 43 of them Waits */
const dec17Replay: ReplayTally = {
  ...tally(2149, 1758, '2021-01-01', '2026-11-19'), wrong: 169, close: 222, save: 2.84, gain: 2.84, base: { cls: 'down', right: 1348, save: -0.16 },
  recent: { ...tally(365, 248, '2025-11-20', '2026-11-19'), close: 56, wrong: 61, save: 2.26, gain: 2.26, base: { cls: 'down', right: 181, save: -0.11 } },
};
const dec17Live: LiveTally = {
  n: 49, right: 37, close: 9, wrong: 3, from: '2026-10-22', to: '2026-12-09', since: '2026-10-22', pending: 8, save: 4.69, gain: 4.69,
  by: { up: counts(2, 1, 1), down: counts(43, 32, 2), flat: counts(4, 4, 0) },
};

describe('headline', () => {
  it('is the last year of the replay when published, else the whole replay, labelled as replayed', () => {
    expect(headline(track(live(13, 5, { down: 13 }), recent), 'U91')).toEqual({
      pct: 72, n: 342, save: null, text: 'Right 72% of the time', sub: 'The past year, replayed', period: 'the year to 22 Oct',
      lift: { pts: 24, rule: 'Wait', basePct: 48 },
    });
    // a track.json from before 2026-11-11 has no `recent`, `by` or `base`
    expect(headline(track({ ...tally(13, 5, '2026-10-22', '2026-11-03'), since: '2026-10-22' }), 'U91')).toEqual({
      pct: 84, n: 2062, save: null, text: 'Right 84% of the time', sub: '2021–2026, replayed', period: '2021–2026 prices', lift: null,
    });
  });
  it('13 Wait calls from one falling fortnight do not replace the replayed figure (the 38% tile of 2026-11-11)', () => {
    expect(headline(published as Track, 'U91')).toMatchObject({ pct: 72, sub: 'The past year, replayed', period: 'the year to 22 Oct' });
  });
  it('live calls never take the headline, however many there are or however mixed (user feedback by email, 2026-12-17)', () => {
    // 17 Dec: 49 live calls, 37 right (76%) and $2.35 a tank, used to lead from 40 calls with a Fill and a Wait among them
    expect(headline(track(dec17Live, dec17Replay), 'U91')).toMatchObject({
      pct: 68, n: 365, save: 2.26, sub: 'The past year, replayed', period: 'the year to 19 Nov', lift: { rule: 'Wait', basePct: 50 },
    });
    for (const l of [live(40, 30, { up: 12, down: 28 }), live(400, 390, { up: 130, down: 140, flat: 130 })]) {
      expect(headline(track(l, recent), 'U91')).toMatchObject({ pct: 72, n: 342, sub: 'The past year, replayed' });
    }
    for (const f of ['U91', 'E10', 'P95', 'P98', 'DL'] as const) expect(headline(published as Track, f)?.n).toBeGreaterThan(300);
  });
  it('is null with nothing to show (no replay for the fuel, or none at all)', () => {
    expect(headline(track(none), 'DL')).toBeNull();
    expect(headline({ ...track(none), replay: null }, 'U91')).toBeNull();
  });
});

describe('the tested figure', () => {
  it('leads with the last year of the replay and keeps the whole replay for later', () => {
    const x = tested(track(none, recent), 'U91')!;
    expect(x).toMatchObject({
      pct: 72, n: 342, recent: true, label: 'The past year, replayed', period: 'the year to 22 Oct', gain: 5.21, lift: { pts: 24, rule: 'Wait', basePct: 48 },
    });
    expect(x.all).toMatchObject({ pct: 83, n: 2098, years: '2021–2026', from: '2021-01-01', to: '2026-10-22', lift: { rule: 'Wait', basePct: 63 } });
  });
  it('falls back to the whole replay when the recent one is missing, thin or has no end date (as the site)', () => {
    expect(tested(track(none), 'U91')).toMatchObject({ pct: 84, recent: false, label: '2021–2026, replayed', period: '2021–2026 prices', lift: null, gain: null });
    const thin = { ...recent, recent: { ...tally(200, 100) } };   // not a year of days
    expect(tested(track(none, thin), 'U91')).toMatchObject({ pct: 83, period: '2021–2026 prices', lift: { pts: 20, rule: 'Wait' } });
    const undated = { ...recent, recent: { ...recent.recent!, to: null } };   // renderTrack and replay() need its last day
    expect(tested(track(none, undated), 'U91')).toMatchObject({ pct: 83, recent: false, period: '2021–2026 prices' });
    expect(habitText({ pts: 18, rule: 'Wait', basePct: 50 })).toBe('against 50% for always saying “Wait”');
  });
  it('says what the calls beat, and when they beat nothing', () => {
    expect(liftText(lift(recent.recent!)!)).toBe('24 points better than always saying “Wait”, which was right 48% of the time.');
    // diesel over 2021–26: "always No rush" was right 85% of the time, the calls 87%
    const dl = lift({ ...tally(2098, 1829), base: { cls: 'flat', right: 1790 } })!;
    expect(dl).toEqual({ pts: 2, rule: 'No rush', basePct: 85 });
    expect(liftText(dl)).toMatch(/^About the same as always saying “No rush” \(85%\)/);
    expect(liftText({ pts: -7, rule: 'Wait', basePct: 60 })).toMatch(/^7 points worse than/);
    // a Wait base near the calls means the calls added little, not that prices were quiet
    expect(liftText({ pts: 2, rule: 'Wait', basePct: 48 })).toBe('About the same as always saying “Wait” (48%).');
    expect(lift(tally(10, 5))).toBeNull();
  });
  it('leads with dollars saved against filling up the day you check (Reddit feedback 2026-11-20)', () => {
    // U91, the year to 22 Oct 2026: the calls saved 2.22c a litre; "always Wait", right 48%, cost 0.65c
    const money: ReplayTally = { ...recent, recent: { ...recent.recent!, save: 2.22, base: { cls: 'down', right: 164, save: -0.65 }, gss: 0.45 } };
    const x = tested(track(none, money), 'U91')!;
    expect(x).toMatchObject({ gain: 5.21, save: 2.22, baseSave: -0.65 });
    expect(compareText(x, 50)).toBe('Always saying “Wait” was right 48% of the time but cost about $0.33 a tank.');
    expect(headline(track(none, money), 'U91')).toMatchObject({ save: 2.22, sub: 'The past year, replayed', period: 'the year to 22 Oct' });
    expect(worth(2.22, 50)).toEqual({ amount: '$1.11', saved: true });
    expect(worth(-1.2, 50)).toEqual({ amount: '$0.60', saved: false });
    expect(worth(0.9, 50)).toBeNull();                                  // 45c a tank: too small to lead with
    expect(worth(null, 50)).toBeNull();
    expect(gainText(2.22, 50, true)).toBe('Following each call saved about $1.11 a tank on average, against filling up the day you check.');
    // always Fill and always No rush fill the day you check: no dollars
    const dl = tested(track(none, { ...tally(2098, 1829), save: 0.27, base: { cls: 'flat', right: 1790, save: 0 } }), 'U91')!;
    expect(compareText(dl, 50)).toBe('Always saying “No rush” was right 85% of the time.');
    // a track.json from before 2026-11-20 has no savings: the hit rate stays first
    expect(compareText(tested(track(none, recent), 'U91')!, 50)).toBeNull();
    expect(tested(track(none, recent), 'U91')).toMatchObject({ save: null, baseSave: null });
    expect(headline(track(none, recent), 'U91')).toMatchObject({ save: null });
  });
  it('puts the average value of a call on your tank', () => {
    expect(gainText(5.21, 50)).toBe('Following each call saved about $2.60 a tank on average.');
    expect(gainText(-1.2, 50)).toBe('Following each call cost about $0.60 a tank on average.');
    expect(gainText(0.19, 50)).toBeNull();
    expect(gainText(undefined, 50)).toBeNull();
  });
});

describe('the live record', () => {
  it('reads as counts, with the accuracy page’s caveat while nearly every scored call is the same call', () => {
    expect(countsText(counts(13, 5, 0))).toBe('5 right · 8 neutral · 0 wrong');
    // 17 Dec: 43 of 49 were Waits (P95: 37 of 44); diesel's 33 of 49 is mixed enough
    expect(liveNote(dec17Live)).toBe('43 of the 49 were “Wait” calls, so the live record says little yet about the other calls.');
    expect(liveNote(live(44, 36, { down: 37, flat: 7 }))).toBe('37 of the 44 were “Wait” calls, so the live record says little yet about the other calls.');
    expect(liveNote(live(49, 41, { down: 33, flat: 16 }))).toBeNull();
    expect(liveNote(live(10, 5, { down: 8, up: 2 }))).toMatch(/^8 of the 10 were “Wait” calls/);   // 80% of ten: the threshold
    expect(liveNote(live(9, 5, { down: 8, up: 1 }))).toBeNull();                                // under ten calls: too few to say
    expect(liveNote(live(13, 5, { down: 13 }))).toBe('All 13 were “Wait” calls, so the live record says nothing yet about the other calls.');
    expect(liveNote(live(3, 1, { up: 3 }))).toBe('All 3 were “Fill” calls, so the live record says nothing yet about the other calls.');
    expect(liveNote(live(1, 1, { flat: 1 }))).toBe('The one call scored so far was “No rush”, so the live record says nothing yet about the other calls.');
    expect(liveNote(live(13, 5, { down: 3, flat: 10 }))).toBeNull();
    expect(liveNote(live(0, 0, {}))).toBeNull();
    expect(liveNote({ ...tally(13, 5), since: '2026-10-22' })).toBeNull();   // an old API: no `by`
    expect(dominant(dec17Live)).toEqual({ cls: 'down', k: 43, all: false });
  });
  it('shares the past year first, with what always giving one call scored, then the live calls (never the other way round)', () => {
    expect(trackMessage(track(live(13, 5, { down: 13 }), recent), 'U91')).toBe(
      'Bowser’s fill-or-wait calls for Sydney Unleaded 91 were right 72% of the time, replayed over the year to 22 Oct, against 48% for always saying “Wait”. Live since 22 Oct: 5 of 13 right (all “Wait” calls).\nhttps://checkbowser.app/');
    expect(trackMessage(track(none), 'U91')).toBe(
      'Bowser’s fill-or-wait calls for Sydney Unleaded 91 were right 84% of the time, replayed over 2021–2026 prices.\nhttps://checkbowser.app/');
    expect(trackMessage(track(none), 'DL')).toBeNull();
    // with savings (track.json from 2026-11-20): dollars first, on your tank
    const money: ReplayTally = { ...recent, recent: { ...recent.recent!, save: 2.22, base: { cls: 'down', right: 164, save: -0.65 } } };
    expect(trackMessage(track(none, money), 'U91', 60)).toBe(
      'Following Bowser’s fill-or-wait calls for Sydney Unleaded 91 saved about $1.33 a 60 L tank on average, against filling up the day you check (replayed over the year to 22 Oct). Right 72% of the time, against 48% for always saying “Wait”, which would have cost about $0.39 a tank.\nhttps://checkbowser.app/');
    // 17 Dec: always Wait saved or cost almost nothing (−0.11c), so its hit rate still stands beside the calls'
    const msg = trackMessage(track(dec17Live, dec17Replay), 'U91')!;
    expect(msg).toBe(
      'Following Bowser’s fill-or-wait calls for Sydney Unleaded 91 saved about $1.13 a 50 L tank on average, against filling up the day you check (replayed over the year to 19 Nov). Right 68% of the time, against 50% for always saying “Wait”. Live since 22 Oct: 37 of 49 right (43 of the 49 were “Wait” calls).\nhttps://checkbowser.app/');
    expect(msg.indexOf('68%')).toBeLessThan(msg.indexOf('37 of 49'));
    expect(msg).not.toMatch(/76%|82%|tested/);
  });
});

describe('the replay back to 2021', () => {
  it('comes third, labelled as a backtest, with its own base and a fixed reason for leading with the past year', () => {
    const x = tested(track(dec17Live, dec17Replay), 'U91')!;
    expect(wholeReplay(x, 50)).toEqual({
      title: 'The replay back to 2021',
      text: 'The same call, replayed on every day from 1 Jan 2021 to 19 Nov 2026 (2,149 days, a backtest using only what was known on each day), was right 82% of the time, against 63% for always saying “Wait”. Following it would have saved about $1.42 a tank, against filling up the day you check.',
      why: 'The past year was harder than the replay as a whole. Bowser always leads with the past year, because it is the nearest match to today’s prices and to the live calls.',
    });
    // a year in line with the whole replay, no dollars (an old track.json): said the same fixed way
    const flat = tested(track(none, { ...recent, recent: { ...recent.recent!, right: 280 } }), 'U91')!;   // 82% against 83%
    expect(wholeReplay(flat, 50)).toMatchObject({ text: expect.stringMatching(/right 83% of the time, against 63% for always saying “Wait”\.$/), why: expect.stringMatching(/^The past year was in line/) });
    // the whole replay leads (no past year published): nothing to add after the live calls
    expect(wholeReplay(tested(track(none), 'U91')!, 50)).toBeNull();
  });
});

describe('what happened', () => {
  it('describes complete and pending windows', () => {
    expect(outcomeText(call({}))).toBe('Prices averaged 3.4c higher the week after');
    expect(outcomeText(call({ move: -2.3, status: 'wrong' }))).toBe('Prices averaged 2.3c lower the week after');
    expect(outcomeText(call({ move: 0.2, cls: 'flat', status: 'right' }))).toBe('Prices held steady the week after');
    expect(outcomeText(call({ move: -1.2, days: 4, status: 'pending' }))).toBe('So far 1.2c lower (4 of 7 days)');
    expect(outcomeText(call({ move: null, days: 0, status: 'pending' }))).toBe('Too early to tell');
  });
  it('a pending call never shows the whole window (today is a partial day and is not counted)', () => {
    for (const c of (published as Track).calls) if (c.status === 'pending') expect(c.days).toBeLessThan(7);
  });
  it('values following the call on your tank', () => {
    expect(callValue(call({}), 50)).toEqual({ text: 'Saved about $1.70 a tank', good: true });
    expect(callValue(call({ cls: 'down', move: -4, status: 'right' }), 50)).toEqual({ text: 'Saved about $2.00 a tank', good: true });
    expect(callValue(call({ move: -2.3, status: 'wrong' }), 50)).toEqual({ text: 'Cost about $1.15 a tank', good: false });
    expect(callValue(call({ status: 'pending' }), 50)).toBeNull();
    expect(callValue(call({ move: 0.3, status: 'close' }), 50)).toBeNull();
  });
  it('a wrong No rush has a cost too: what the other call would have saved', () => {
    expect(callValue(call({ cls: 'flat', move: -9.3, status: 'wrong' }), 50)).toEqual({ text: 'Waiting would have saved about $4.65 a tank', good: false });
    expect(callValue(call({ cls: 'flat', move: 6, status: 'wrong' }), 50)).toEqual({ text: 'Filling up would have saved about $3.00 a tank', good: false });
    expect(callValue(call({ cls: 'flat', move: 1, status: 'right' }), 50)).toBeNull();
    expect(callValue(call({ cls: 'flat', move: 4, status: 'close' }), 50)).toBeNull();
  });
  it('names the call and filters by fuel', () => {
    expect([callWord({ cls: 'up' }), callWord({ cls: 'down' }), callWord({ cls: 'flat' })]).toEqual(['Fill', 'Wait', 'No rush']);
    const t = { ...track(none), calls: [call({}), call({ fuel: 'DL' })] };
    expect(callsFor(t, 'DL')).toHaveLength(1);
  });
});

describe('runs of the same call', () => {
  const day = (d: number, over: Partial<Call> = {}) => call({ date: `2026-10-${d}`, cls: 'down', head: 'Wait if you can', ...over });
  it('groups scored calls by consecutive call, newest first, and sets the pending ones aside', () => {
    const r = runs([
      day(30, { status: 'pending', move: null }), day(29, { status: 'pending' }),
      day(28), day(27, { status: 'close' }), day(26, { status: 'wrong' }),
      day(25, { cls: 'flat', head: 'No rush either way' }),
      day(24), day(23),
    ]);
    expect(r.pending.map((c) => c.date)).toEqual(['2026-10-30', '2026-10-29']);
    expect(r.scored.map((x) => [x.cls, x.from, x.to, x.n, x.right, x.close, x.wrong])).toEqual([
      ['down', '2026-10-26', '2026-10-28', 3, 1, 1, 1], ['flat', '2026-10-25', '2026-10-25', 1, 1, 0, 0], ['down', '2026-10-23', '2026-10-24', 2, 2, 0, 0],
    ]);
    expect(runText(r.scored[0])).toBe('3 calls: 1 right, 1 neutral, 1 wrong');
    expect(runText(r.scored[2])).toBe('2 calls: 2 right');
    expect(rangeText(r.scored[0].from, r.scored[0].to)).toBe('26 Oct – 28 Oct');
    expect(rangeText('2026-10-25', '2026-10-25')).toBe('25 Oct');
    expect(runs([])).toEqual({ pending: [], scored: [] });
  });
  it('turns the published U91 record into one Wait run and one pending group', () => {
    const r = runs(callsFor(published as Track, 'U91'));
    expect(r.scored).toHaveLength(1);
    expect(r.scored[0]).toMatchObject({ cls: 'down', n: 13, right: 5, close: 8, wrong: 0, from: '2026-10-22', to: '2026-11-03' });
    expect(r.pending).toHaveLength(8);
  });
});
