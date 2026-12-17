// The track record: how the daily call has done. Three figures, never blended, always in this order (lib/track.ts, as
// the site quotes them): the rule replayed over the past year (against the best rule that ignores the forecast), the
// live calls kept since launch, then the replay back to 2021, labelled as a backtest. Live calls never lead. Then
// accuracy by call, and the recent calls grouped into runs of the same call. Opened from Today's proof strip and More.
// Data: track.json (sydney/pipeline/track_api.py).
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, Disclosure, Loading, Screen, Section, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useReady } from '@/lib/analytics';
import { isNotFound, useTrack } from '@/lib/api';
import { fuelName, nice } from '@/lib/format';
import { useSettings } from '@/lib/settings';
import { marketFuel } from '@/lib/diesel';
import { canShare, shareText, trackMessage } from '@/lib/share';
import {
  callsFor, callValue, callWord, compareText, countsText, gainText, liftText, liveNote, MARK, outcomeText, rangeText, runs,
  runText, STATUS_WORD, tested, type Run, type Tested, wholeReplay, worth,
} from '@/lib/track';
import type { Call, CallStatus, Counts, LiveTally } from '@/lib/types';

export default function TrackRecord() {
  const c = useTheme();
  const s = useSettings();
  const q = useTrack();
  useReady(!q.isPending);
  const t = q.data;
  const fuel = marketFuel(s.fuel);   // premium diesel has no calls of its own: diesel's (lib/diesel.ts)
  const live = t?.live[fuel];
  const x = t ? tested(t, fuel) : null;
  const whole = x ? wholeReplay(x, s.tankL) : null;
  const { pending, scored } = runs(t ? callsFor(t, fuel) : []);
  const brag = t ? trackMessage(t, fuel, s.tankL) : null;

  return (
    <Screen
      title="Track record"
      subtitle={`Sydney ${fuelName(fuel)}`}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      onRefresh={() => q.refetch()}
      refreshing={q.isRefetching}>
      {!t ? (
        isNotFound(q.error) ? (
          <Card><T>The track record arrives with the next price update.</T></Card>
        ) : (
          <Loading error={q.error} onRetry={() => q.refetch()} />
        )
      ) : (
        <>
          {fuel !== s.fuel ? (
            <T kind="small">Premium diesel has no Sydney forecast of its own. It moves with diesel, so these are diesel’s calls.</T>
          ) : null}
          {x ? <TestedCard x={x} tankL={s.tankL} /> : null}
          {live?.since ? <LiveCard l={live} /> : null}
          {whole ? (
            <Card style={{ gap: Spacing.two }}>
              <T kind="eyebrow">{whole.title}</T>
              <T kind="small" color={c.fg2}>{whole.text}</T>
              <T kind="small">{whole.why}</T>
            </Card>
          ) : null}

          {x?.by ? <ByCall by={x.by} period={x.period} /> : null}

          <Section title="Recent calls">
            {scored.length || pending.length ? (
              <Card style={{ padding: 0, overflow: 'hidden' }}>
                {scored.map((r, i) => (
                  <RunRows key={`${r.to}|${r.cls}`} r={r} window={t.window} tankL={s.tankL} last={i === scored.length - 1 && !pending.length} />
                ))}
                {pending.length ? <PendingRows calls={pending} window={t.window} tankL={s.tankL} /> : null}
              </Card>
            ) : (
              <Card><T>Each morning’s call shows here, and is scored once the week after has played out.</T></Card>
            )}
          </Section>

          {brag && canShare() ? <Button label="Share the track record" kind="secondary" onPress={() => shareText(brag, 'track')} /> : null}

          <Disclosure title="How calls are scored">
            <T kind="small" color={c.fg2}>
              Each day’s first call is kept as it was made, with the Sydney median it was made at. Once the week after is over, it’s checked against the average Sydney median over those {t.window} days. Today is never counted while its prices are still coming in.
            </T>
            <T kind="small" color={c.fg2}>
              Fill: right if prices averaged 1c or more higher, wrong if 1c or more lower. Wait: the reverse. No rush: right if they moved less than 3c, wrong if 5c or more. Anything in between is neutral: prices moved too little to call it either way.
            </T>
            <T kind="small" color={c.fg2}>
              The replayed figures apply the same rule to the forecast model’s walk-forward test from 2021, a backtest: each day predicted only from data before it. Only the live calls were made at the time. Each replayed figure is compared with the best rule that ignores the forecast (always Fill, always Wait or always No rush), because some of those are right most days on their own.
            </T>
            <T kind="small" color={c.fg2}>
              The headline dollars are what following the calls saved on your tank against one habit, filling up the day you check: a Wait saves (or costs) the week’s move, a Fill or No rush means filling that day, so nothing either way. “Always Wait” is priced the same way. Beside each call, the dollars are what it was worth against doing the opposite: filling before a rise, or waiting through a fall; a wrong No rush shows what the other call would have saved.
            </T>
          </Disclosure>
        </>
      )}
    </Screen>
  );
}

/** Neutral is one grey in the bar, the legend and the row marks (its word in a row is text colour, to stay readable) */
function statusColor(c: ReturnType<typeof useTheme>, s: CallStatus) {
  return s === 'right' ? c.cheap : s === 'wrong' ? c.dear : s === 'close' ? c.calmStrong : c.muted;
}

function Big({ pct }: { pct: number }) {
  const c = useTheme();
  // Not coloured: the number can be good or bad, and what it beats is on the next line
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: Spacing.two, flexWrap: 'wrap' }}>
      <T kind="hero" style={styles.lead}>{pct}%</T>
      <T color={c.fg} style={{ fontWeight: '700' }}>of calls right</T>
    </View>
  );
}

/** Dollars a tank, the tested card's lead when it matters (lib/track.ts worth) */
function BigWorth({ w }: { w: NonNullable<ReturnType<typeof worth>> }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: Spacing.two, flexWrap: 'wrap' }}>
      <T kind="hero" color={w.saved ? c.cheap : c.dear} style={styles.lead}>{w.amount}</T>
      <T color={c.fg} style={{ fontWeight: '700' }}>{w.saved ? 'saved' : 'cost'} a tank, on average</T>
    </View>
  );
}

/** The rule replayed over the past year, against the rules that ignore the forecast: in dollars a tank first (since
 *  2026-11-20), then how often it was right. A track.json without the base's dollars keeps the hit rate first. Always
 *  the first figure, as the dashboard card (template.html renderTrack). */
function TestedCard({ x, tankL }: { x: Tested; tankL: number }) {
  const c = useTheme();
  const w = worth(x.save, tankL);
  const vs = compareText(x, tankL);
  const gain = x.save != null ? gainText(x.save, tankL, true) : gainText(x.gain, tankL);
  return (
    <View style={[styles.hero, { backgroundColor: c.surface, borderColor: c.line }]}>
      <T kind="eyebrow">{x.label}</T>
      {w && vs ? (
        <>
          <BigWorth w={w} />
          <T kind="small" color={c.fg2}>Following each call, against filling up the day you check. Right {x.pct}% of the time.</T>
          <T kind="small" color={c.fg2}>{vs}</T>
        </>
      ) : (
        <>
          <Big pct={x.pct} />
          {x.lift ? <T kind="small" color={c.fg2}>{liftText(x.lift)}</T> : null}
          {gain ? <T kind="small" color={c.fg2}>{gain}</T> : null}
        </>
      )}
      <T kind="small">
        Replayed over {x.period}: what Bowser would have said on each of {x.n.toLocaleString('en-AU')} days, using only data from before that day.
      </T>
    </View>
  );
}

/** The calls Bowser has actually made, the second figure: as counts, as the site words them ("37 of 49 right"), with the
 *  caveat while nearly all are one call (lib/track.ts liveNote). No dollars, as on the site: track.json has no baseline
 *  for the live calls, and in a falling month always waiting saves nearly as much (17 Dec: $2.35 a tank, 43 of 49 Waits) */
function LiveCard({ l }: { l: LiveTally }) {
  const c = useTheme();
  const note = liveNote(l);
  return (
    <View style={[styles.hero, { backgroundColor: c.surface, borderColor: c.line }]}>
      <T kind="eyebrow">Live calls since {nice(l.since!, false)}</T>
      {l.n ? <T kind="bignum">{l.right} of {l.n} right</T> : <T color={c.fg} style={{ fontWeight: '700' }}>No call scored yet</T>}
      {l.n ? <Bar t={l} /> : null}
      {note ? <T kind="small" color={c.fg2}>{note}</T> : null}
      <T kind="small">
        The calls Bowser actually made, each kept as it was made.
        {l.pending ? ` ${l.pending} more ${l.pending === 1 ? 'is' : 'are'} awaiting a result: each call is scored once the week after it is over.` : ''}
      </T>
    </View>
  );
}

/** Right / neutral / wrong as one stacked bar with counts */
function Bar({ t }: { t: Counts }) {
  const c = useTheme();
  const parts = (['right', 'close', 'wrong'] as const).filter((k) => t[k] > 0);
  return (
    <View style={{ gap: Spacing.two, marginTop: Spacing.one }}>
      <View style={[styles.bar, { backgroundColor: c.sunk }]} accessible accessibilityLabel={countsText(t, ', ')}>
        {parts.map((k) => (
          <View key={k} style={{ flex: t[k], backgroundColor: statusColor(c, k) }} />
        ))}
      </View>
      <View style={styles.legend} importantForAccessibility="no-hide-descendants">
        {(['right', 'close', 'wrong'] as const).map((k) => (
          <T key={k} kind="small" color={c.fg2}>
            <T kind="small" color={statusColor(c, k)} style={{ fontWeight: '800' }}>{MARK[k]} </T>
            {t[k].toLocaleString('en-AU')} {STATUS_WORD[k].toLowerCase()}
          </T>
        ))}
      </View>
    </View>
  );
}

/** How each kind of call has done in the replay, over the same period as the headline */
function ByCall({ by, period }: { by: NonNullable<Tested['by']>; period: string }) {
  const c = useTheme();
  const rows = (['up', 'down', 'flat'] as const).flatMap((k) => (by[k]?.n ? [[k, by[k]!] as const] : []));
  if (!rows.length) return null;
  return (
    <Section title="By call">
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {rows.map(([k, v], i) => {
          const pct = Math.round((v.right / v.n) * 100);
          return (
            <View
              key={k}
              accessible
              accessibilityLabel={`${callWord({ cls: k })}: right ${pct}% of the time, ${v.wrong} wrong of ${v.n} calls`}
              style={[styles.row, i < rows.length - 1 && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <T color={c.fg} style={{ fontWeight: '700' }}>{callWord({ cls: k })}</T>
                <T kind="small">{v.n.toLocaleString('en-AU')} calls, {v.wrong.toLocaleString('en-AU')} wrong</T>
              </View>
              <T kind="num">{pct}% right</T>
            </View>
          );
        })}
      </Card>
      <T kind="small">Replayed over {period}.</T>
    </Section>
  );
}

/** A run of the same call as one line that opens to its days; a single day is just its row */
function RunRows({ r, window, tankL, last }: { r: Run; window: number; tankL: number; last: boolean }) {
  const c = useTheme();
  const [open, setOpen] = useState(false);
  const line = { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth };
  if (r.n === 1) return <CallRow c={r.calls[0]} window={window} tankL={tankL} last={last} />;
  // The mark is the run's most common result (the counts beside it give the rest); a tie reads as neutral
  const top = Math.max(r.right, r.close, r.wrong);
  const worst: CallStatus = [r.right, r.close, r.wrong].filter((v) => v === top).length > 1 ? 'close' : r.right === top ? 'right' : r.wrong === top ? 'wrong' : 'close';
  return (
    <>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${callWord(r)}, ${rangeText(r.from, r.to)}. ${runText(r)}`}
        style={({ pressed }) => [styles.row, (!last || open) && line, { opacity: pressed ? 0.7 : 1 }]}>
        <Mark status={worst} />
        <View style={{ flex: 1, gap: 2 }}>
          <T color={c.fg} style={{ fontWeight: '700' }} numberOfLines={1}>{callWord(r)} · {rangeText(r.from, r.to)}</T>
          <T kind="small" color={c.fg2}>{runText(r)}</T>
        </View>
        <T color={c.muted}>{open ? '−' : '+'}</T>
      </Pressable>
      {open ? r.calls.map((x, i) => (
        <CallRow key={x.date} c={x} window={window} tankL={tankL} last={last && i === r.calls.length - 1} inset />
      )) : null}
    </>
  );
}

/** The calls whose week isn't over yet, under the scored ones: they say nothing about the record so far */
function PendingRows({ calls, window, tankL }: { calls: Call[]; window: number; tankL: number }) {
  const c = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`Awaiting a result: ${calls.length} call${calls.length === 1 ? '' : 's'}`}
        style={({ pressed }) => [styles.row, open && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth }, { opacity: pressed ? 0.7 : 1 }]}>
        <Mark status="pending" />
        <View style={{ flex: 1, gap: 2 }}>
          <T color={c.fg} style={{ fontWeight: '700' }} numberOfLines={1}>Awaiting a result · {rangeText(calls[calls.length - 1].date, calls[0].date)}</T>
          <T kind="small" color={c.fg2}>{calls.length} call{calls.length === 1 ? '' : 's'}, scored once the week after each is over</T>
        </View>
        <T color={c.muted}>{open ? '−' : '+'}</T>
      </Pressable>
      {open ? calls.map((x, i) => <CallRow key={x.date} c={x} window={window} tankL={tankL} last={i === calls.length - 1} inset />) : null}
    </>
  );
}

function Mark({ status }: { status: CallStatus }) {
  const c = useTheme();
  const col = statusColor(c, status);
  return (
    <View style={[styles.mark, { borderColor: col, backgroundColor: status === 'pending' ? 'transparent' : col }]}>
      <T style={{ fontWeight: '800', fontSize: 14, lineHeight: 18 }} color={status === 'pending' ? col : c.bg}>{MARK[status]}</T>
    </View>
  );
}

/** One day's call: the headline as it was shown, the median it was made at, and what happened */
function CallRow({ c: x, window, tankL, last, inset }: { c: Call; window: number; tankL: number; last: boolean; inset?: boolean }) {
  const c = useTheme();
  const v = callValue(x, tankL);
  const head = x.head || callWord(x);
  return (
    <View
      style={[styles.row, inset && { backgroundColor: c.sunk }, !last && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth }]}
      accessible
      accessibilityLabel={`${nice(x.date)}: ${head}, at a median of ${x.now.toFixed(1)} cents. ${outcomeText(x, window)}. ${STATUS_WORD[x.status]}.${v ? ` ${v.text}.` : ''}`}>
      <Mark status={x.status} />
      <View style={{ flex: 1, gap: 2 }}>
        <T color={c.fg} style={{ fontWeight: '700' }} numberOfLines={1}>{nice(x.date, false)} · {head}</T>
        <T kind="small" color={c.fg2}>Median {x.now.toFixed(1)}c. {outcomeText(x, window)}</T>
        {v ? <T kind="small" color={v.good ? c.cheap : c.dear} style={{ fontWeight: '600' }}>{v.text}</T> : null}
      </View>
      {x.status === 'pending' ? null : <T kind="small" color={x.status === 'close' ? c.fg2 : statusColor(c, x.status)} style={{ fontWeight: '700' }}>{STATUS_WORD[x.status]}</T>}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 20, padding: Spacing.five, gap: Spacing.two },
  lead: { fontSize: 44, lineHeight: 50, letterSpacing: -1.2 },
  bar: { flexDirection: 'row', height: 10, borderRadius: Radius.chip, overflow: 'hidden' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.four, rowGap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.three, paddingHorizontal: Spacing.four },
  mark: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
