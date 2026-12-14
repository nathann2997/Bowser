// The station page ("ticker"): one station's price for a fuel, how it moved, its chart against the Sydney median
// with the 14-day forecast, what to do, and how the station tends to behave. Opened from a station row, a pinned
// station, or the widget via fuelforecast://station/<id>.
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { FillNote, FillSheet, type FillNoteData } from '@/components/fill-sheet';
import { MapPinIcon, PumpIcon, ShareIcon } from '@/components/icons';
import { SourceLine } from '@/components/source-line';
import { ADVICE_TONE } from '@/components/station-row';
import { TickerChart } from '@/components/ticker-chart';
import { ACTION_BTN, ActionRow, Badge, Card, CONTENT_MAX, Section, StaleBanner, T, useActionLabel, useCellsFit } from '@/components/ui';
import { Radius, segRadius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { track, useReady } from '@/lib/analytics';
import { isNotFound, isStationId, useForecast, useHistory, useStationDetail, useStations } from '@/lib/api';
import { offFor, offText, yourPrice } from '@/lib/discounts';
import { isHeld, isStale } from '@/lib/filters';
import { brandSuburb, fmt, fuelName, nice, stationName, sydneyToday, unchangedText, updatedText } from '@/lib/format';
import { liveFor, sydneyMedian } from '@/lib/diesel';
import { km } from '@/lib/geo';
import { dayLabel, toneOf } from '@/lib/outlook';
import { isPinned, MAX_PINS, togglePin, usePins } from '@/lib/pins';
import { useSettings } from '@/lib/settings';
import { canShare, dealMessage, shareText } from '@/lib/share';
import {
  behaviour, chartSummary, forecastTiles, fuelsSold, openInMaps, pickFuel, RANGES, rangeStats, riseText,
  tankText, ticker, tickerData, type Change, type RangeKey,
} from '@/lib/station';
import type { Fuel, Station } from '@/lib/types';
import { gapWords, marketFor, type Market } from '@/lib/market';

const SHORT: Record<Fuel, string> = { U91: 'U91', E10: 'E10', P95: 'P95', P98: 'P98', DL: 'Diesel', PDL: 'Premium Diesel' };

export default function StationPage() {
  const { id, src } = useLocalSearchParams<{ id: string; src?: string }>();
  // Opened from the widget or a shared link (fuelforecast://station/<id>?src=…): in-app opens log in openStation()
  useEffect(() => {
    if (src) track('station.opened', { from: src === 'widget' || src === 'share' || src === 'alert' ? src : 'link', pinned: isPinned(id ?? '') });
  }, [src, id]);
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const s = useSettings();
  const pins = usePins();
  const q = useStationDetail(id);
  const fq = useForecast();
  const hq = useHistory();
  const sq = useStations();
  useReady(!isStationId(id) || !q.isPending);   // a bad id is never fetched
  const d = q.data;
  const row: Station | undefined = useMemo(() => sq.data?.stations.find((x) => x.id === id), [sq.data, id]);

  // With today's list row, only the fuels it prices (or the file forecasts): a station that stopped listing regular
  // diesel keeps a forward-filled DL history in its file for weeks, and would show a Diesel tab it doesn't sell
  const sold = useMemo(() => (d ? fuelsSold(d).filter((f) => !row || row.p[f]?.[0] != null || !!d.fc[f]) : []), [d, row]);
  const [fuelSel, setFuel] = useState<Fuel | null>(null);
  const fuel = fuelSel && sold.includes(fuelSel) ? fuelSel : pickFuel(sold, s.fuel);
  const [range, setRange] = useState<RangeKey>('3M');
  const [scrubbing, setScrubbing] = useState(false);
  const [note, setNote] = useState<FillNoteData | null>(null);
  const [filling, setFilling] = useState(false);
  const tilesFit = useCellsFit(4, 64);   // the forecast tiles (below)
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), note.fill ? 7000 : note.text.length > 40 ? 5000 : 2500);   // time to read a fill's line and Undo
    return () => clearTimeout(t);
  }, [note]);

  const pinned = !!id && pins.includes(id);
  const onPin = () => {
    if (!id) return;
    if (!togglePin(id)) setNote({ text: `You can pin up to ${MAX_PINS} stations` });
  };

  // Header facts: from the station file, or from today's stations.json while it loads (or if it fails)
  const head = d ?? row;
  const name = head ? stationName(head.n) : 'Station';
  const dist = head && s.home ? km(s.home.la, s.home.lo, head.la, head.lo) : null;
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const live = fuel ? liveFor(fq.data?.live, fuel) : undefined;   // premium diesel: diesel's (lib/diesel.ts), for the rise wording
  // The Sydney median a price here is compared with: premium diesel's own (stations.json), never diesel's
  const sydMed = fuel ? sydneyMedian(fuel, fq.data?.live, sq.data) : undefined;
  // ...and whether it is today's (logged with a fill): premium diesel's comes with stations.json, the rest with the forecast
  const medAsof = fuel === 'PDL' ? sq.data?.asof : fq.data?.asof;
  // The lists read stations.json; this page reads the station's own file. If that file is an older saved copy, the
  // price comes from the newer stations.json, so the page never disagrees with the list the user tapped
  const listPrice = fuel && d && sq.data && sq.data.asof > d.asof ? row?.p[fuel]?.[0] ?? null : null;
  const out = d?.out ?? row?.out;   // outside Sydney: a price is old from day 21, not day 8 (filters.ts isStale)
  // Outside Sydney there is no gap to the Sydney median anywhere on the page: not in the ticker, the chart's median line
  // and "Avg gap" tile, or the shared message (PM/UX decision 2026-11-24; the site's station pages already do this)
  // The gap is to the station's own market (lib/market.ts): Sydney's median in Sydney, its region's (Canberra, Newcastle…)
  // outside it, or none. The chart's median line and "Avg gap" stay Sydney-only: there is no regional median history.
  // Unknown only with neither file: the station file alone says where it is (no `out` = Sydney)
  const mkt = marketFor(!d && !row ? null : { out, rg: row?.rg }, fuel, sydMed ?? null, sq.data?.regions);   // `rg` is on the list's row, not the station file
  const tk = d && fuel ? ticker(d, fuel, mkt?.med ?? null, listPrice) : null;
  const hasHist = !!(d && fuel && d.hist[fuel]?.some((v) => v != null));
  // The React Compiler memoizes this (and the paths in TickerChart key off its identity)
  const chart = d && fuel ? tickerData(d, out ? null : hq.data, fuel, hasHist ? range : '1W') : null;
  const stats = chart ? rangeStats(chart) : null;
  const fc = d && fuel ? d.fc[fuel] : undefined;
  const tone = live ? toneOf(live.verdict.cls) : undefined;   // Sydney verdict tone, for the rise wording
  const badId = !isStationId(id);
  const age = fuel ? row?.p[fuel]?.[1] ?? null : null;
  const off = head ? offFor(s.discounts, head.b) : 0;   // your discount at this brand; the ticker stays the pump price
  const refresh = () => { q.refetch(); fq.refetch(); hq.refetch(); sq.refetch(); };

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={[styles.topBar, { paddingTop: insets.top + 4, backgroundColor: c.bg, borderBottomColor: c.line }]}>
        {/* In the same column as the content on wide windows (CONTENT_MAX) */}
        <View style={styles.topBarRow}>
          <IconButton label="Back" onPress={goBack}>
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path d="M15 5l-7 7 7 7" stroke={c.fg} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
          </IconButton>
          <T numberOfLines={1} style={{ flex: 1, fontWeight: '700', fontSize: 16 }} color={c.fg}>{head ? name : ''}</T>
          {head && id && fuel && tk?.price != null && canShare() ? (
            <IconButton
              label="Share this price"
              onPress={() => shareText(dealMessage({
                id, n: head.n, s: head.s, fuel, pump: tk.price!, median: mkt?.med ?? null, market: mkt?.name, advice: fc?.adv[1] ?? row?.p[fuel]?.[3] ?? null,
              }), 'deal')}>
              <ShareIcon color={c.fg} size={22} />
            </IconButton>
          ) : null}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        scrollEnabled={!scrubbing}
        contentContainerStyle={{
          padding: Spacing.four, paddingBottom: Spacing.six + insets.bottom, gap: Spacing.five,
          width: '100%', maxWidth: CONTENT_MAX + 2 * Spacing.four, alignSelf: 'center',   // a column on wide windows (ui.tsx)
        }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={refresh} tintColor={c.muted} />}>

        {/* Header */}
        <View style={{ gap: Spacing.three }}>
          {head ? (
            <View style={{ gap: 4 }}>
              <T kind="title" style={{ fontSize: 26 }}>{name}</T>
              <T kind="small" color={c.fg2}>
                {[brandSuburb(name, head.b, head.s), dist != null ? `${dist.toFixed(1)}\u00a0km${s.home?.gps ? ' away' : ` from ${s.home!.label}`}` : null, head.m ? 'Members only' : null]
                  .filter(Boolean).join(' · ')}
              </T>
              {d?.addr ? <T kind="small">{d.addr}</T> : null}
            </View>
          ) : !badId && (q.isPending || sq.isPending) ? (
            <Skeleton h={58} w="70%" />
          ) : null}
          {head ? (
            // One row when the labels fit whole; otherwise Map on a row of its own (larger text, a narrow phone)
            <ActionRow
              labels={fuel && tk?.price != null ? ['Map', 'Pinned', 'Filled up'] : ['Map', 'Pinned']}
              fontSize={15}
              primary={
                <ActionButton
                  label="Map" primary
                  onPress={() => openInMaps(head.la, head.lo, name)}
                  icon={<MapPinIcon color={c.onBrand} size={18} />}
                />
              }>
              <ActionButton
                label={pinned ? 'Pinned' : 'Pin'} onPress={onPin} selected={pinned}
                icon={<PinIcon on={pinned} color={pinned ? c.selFg : c.fg} size={18} />}
              />
              {fuel && tk?.price != null ? (
                <ActionButton label="Filled up" onPress={() => setFilling(true)} icon={<PumpIcon color={c.fg} size={18} />} />
              ) : null}
            </ActionRow>
          ) : null}
          {filling && head && fuel && tk?.price != null ? (
            <FillSheet
              station={{ id: id ?? '', n: head.n, b: head.b, s: head.s }}
              fuel={fuel}
              price={yourPrice(tk.price, off)}
              pump={tk.price}
              median={!out && sydMed != null && medAsof === sydneyToday() ? sydMed : null}   // yesterday's median isn't today's; none outside Sydney
              tankL={s.tankL}
              onClose={() => setFilling(false)}
              onSaved={setNote}
            />
          ) : null}
          {note ? (
            <FillNote key={note.fill?.id ?? note.text} note={note} onDone={() => setNote(null)} />
          ) : null}
        </View>

        {!d ? (
          q.error || badId ? (
            row ? (
              <ListFallback row={row} preferred={s.fuel} off={off} medianOf={(f) => marketFor(row, f, sydneyMedian(f, fq.data?.live, sq.data), sq.data?.regions)}
                notFound={badId || isNotFound(q.error)} onRetry={() => q.refetch()} asof={sq.data?.asof} />
            ) : sq.isPending && !badId ? (
              <LoadingSkeleton />
            ) : (
              <Card style={{ gap: Spacing.two }}>
                <T kind="h2">Couldn’t load this station</T>
                <T>{badId || isNotFound(q.error) ? 'This station isn’t in today’s data.' : 'Check your connection and try again.'}</T>
                {!badId && (!isNotFound(q.error) || sq.isError) ? (
                  <Pressable onPress={refresh} accessibilityRole="button" style={styles.retry} hitSlop={8}>
                    <T color={c.link} style={{ fontWeight: '700' }}>Try again</T>
                  </Pressable>
                ) : null}
              </Card>
            )
          ) : (
            <LoadingSkeleton />
          )
        ) : !fuel || !tk ? (
          <Card><T>This station hasn’t reported any prices lately.</T></Card>
        ) : (
          <>
            {q.isError ? (
              <View style={[styles.banner, { backgroundColor: c.noteBg }]}>
                <T kind="small" color={c.noteFg}>
                  {isNotFound(q.error) ? 'Today’s station history isn’t available yet.' : 'Couldn’t refresh.'} Showing saved prices from {nice(d.asof)}.
                </T>
              </View>
            ) : (
              <StaleBanner asof={d.asof} />
            )}

            {sold.length > 1 ? (
              <Tabs
                label="Fuel"
                options={sold.map((f) => [f, SHORT[f]] as const)}
                value={fuel}
                onChange={setFuel}
              />
            ) : null}

            {/* Ticker block */}
            <View style={{ gap: 6 }} accessible accessibilityLabel={tickerA11y(fuelName(fuel), tk, mkt?.name)}>
              <T kind="eyebrow">{fuelName(fuel)} · {dayLabel(d.asof)}</T>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                <T kind="hero" style={{ fontSize: 44, lineHeight: 50, letterSpacing: -1.2 }}>
                  {tk.price != null ? tk.price.toFixed(1) : '–'}
                </T>
                <T kind="small" style={{ fontWeight: '600' }}>c/L</T>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: Spacing.four, rowGap: 4 }}>
                <Move ch={tk.d1} label="since yesterday" />
                <Move ch={tk.d7} label="over 7 days" />
              </View>
              {tk.gap != null && mkt ? (
                <T kind="small" color={c.fg2}>
                  <Text style={{ color: tk.gap < -0.05 ? c.cheap : tk.gap > 0.05 ? c.dear : c.fg2, fontWeight: '700' }}>{gapWords(tk.gap, mkt).lead}</Text>
                  {gapWords(tk.gap, mkt).rest}
                </T>
              ) : null}
              {off && tk.price != null ? (
                <T kind="small" color={c.fg2}>
                  You pay <Text style={{ color: c.cheap, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{yourPrice(tk.price, off).toFixed(1)}</Text>
                  {` with your ${offText(off)} off at ${head!.b}`}
                </T>
              ) : null}
              <T kind="small" color={isStale(age, out) ? c.up : c.muted}>
                {age != null
                  ? isHeld(age, out) ? unchangedText(age, sq.data?.asof) : `${updatedText(age)}${isStale(age, out) ? '. Check the price before you drive there.' : ''}`
                  : tk.unchangedDays != null && tk.unchangedDays > 0
                    ? `Price unchanged for ${tk.unchangedDays} day${tk.unchangedDays === 1 ? '' : 's'}`
                    : `Prices as of ${nice(d.asof)}`}
              </T>
            </View>

            {/* Chart */}
            {chart ? (
              <View style={{ gap: Spacing.three }}>
                {hasHist ? (
                  <Tabs label="Chart range" options={RANGES.map(([k]) => [k, k] as const)} value={range} onChange={setRange} stretch />
                ) : (
                  <Card style={{ paddingVertical: Spacing.three }}>
                    <T kind="small" color={c.fg2}>
                      No {fuelName(fuel)} price history for this station yet, so the chart shows the forecast only.
                    </T>
                  </Card>
                )}
                <TickerChart
                  t={chart}
                  color={lineColor(chart, c)}
                  summary={stats ? chartSummary(chart, stats, fuel, hasHist ? range : '1W') : ''}
                  onScrubbing={setScrubbing}
                />
                {hasHist && stats ? (
                  <StatRow cells={[
                    { label: 'Low', value: stats.low ? stats.low.v.toFixed(1) : '–', sub: stats.low ? nice(stats.low.date, false) : '' },
                    { label: 'High', value: stats.high ? stats.high.v.toFixed(1) : '–', sub: stats.high ? nice(stats.high.date, false) : '' },
                    ...(out ? [] : [{
                      label: 'Avg gap',
                      value: stats.avgGap != null ? `${fmt(stats.avgGap)}c` : '–',
                      sub: 'vs median',
                      color: stats.avgGap == null ? undefined : stats.avgGap < -0.05 ? c.cheap : stats.avgGap > 0.05 ? c.dear : undefined,
                    }]),
                    { label: 'Jumps', value: String(stats.jumps), sub: '5c or more' },
                  ]} />
                ) : null}
              </View>
            ) : null}

            {/* Forecast */}
            {fc ? (
              <Section title="Forecast for this station">
                <Card style={{ gap: Spacing.three }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, flexWrap: 'wrap' }}>
                    <Badge tone={ADVICE_TONE[fc.adv[0]] ?? 'calm'}>{fc.adv[1]}</Badge>
                    <T style={{ fontWeight: '700' }} color={c.fg}>{riseText(fc, d.asof, tone)}</T>
                  </View>
                  {/* One row, or two by two when "+10.2c" wouldn't fit a quarter of the card whole ("+10.2 / c") */}
                  <View onLayout={tilesFit.onLayout} style={[styles.tiles, !tilesFit.fits && styles.tilesWrap]}>
                    {forecastTiles(fc, d.asof).map((t) => (
                      <View key={t.h} style={[styles.tile, !tilesFit.fits && styles.tileHalf, { backgroundColor: c.sunk }]}
                        accessible accessibilityLabel={`In ${t.label}: about ${t.v.toFixed(1)} cents, ${fmt(t.delta)} cents`}>
                        <T kind="eyebrow" style={{ fontSize: 12 }}>{t.label}</T>
                        <T kind="num">{t.v.toFixed(1)}</T>
                        <T kind="small" color={t.delta > 0.05 ? c.dear : t.delta < -0.05 ? c.cheap : c.muted} style={{ fontWeight: '600' }}>
                          {fmt(t.delta)}c
                        </T>
                      </View>
                    ))}
                  </View>
                  <T color={c.fg2}>{tankText(fc, d.asof, s.tankL, tone)}</T>
                </Card>
              </Section>
            ) : (
              <Card>
                <T>
                  {(d.out ?? row?.out)
                    ? 'The fill-or-wait forecast covers Sydney only. Elsewhere in NSW and the ACT you get today’s prices.'
                    : `No forecast for ${fuelName(fuel)} at this station today.`}
                </T>
              </Card>
            )}

            {/* Behaviour */}
            <Section title="How this station behaves">
              <Card style={{ gap: Spacing.two }}>
                {(() => {
                  const lines = behaviour(d.profile, fuel);
                  if (!lines.length)
                    return <T color={c.fg2}>Not enough history yet.</T>;
                  return (
                    <>
                      {lines.map((l) => (
                        <View key={l} style={{ flexDirection: 'row', gap: Spacing.two }}>
                          <T color={c.muted}>•</T>
                          <T color={c.fg2} style={{ flex: 1 }}>{l}</T>
                        </View>
                      ))}
                    </>
                  );
                })()}
              </Card>
            </Section>
            <SourceLine />
          </>
        )}
      </ScrollView>
    </View>
  );
}

function lineColor(t: { px: (number | null)[]; today: number }, c: ReturnType<typeof useTheme>) {
  const vals = t.px.filter((v): v is number => v != null);
  if (vals.length < 2) return c.fg2;
  const ch = vals[vals.length - 1] - vals[0];
  return ch < -0.05 ? c.cheap : ch > 0.05 ? c.dear : c.fg2;
}

function tickerA11y(name: string, tk: ReturnType<typeof ticker>, market = 'Sydney') {
  const parts = [`${name} ${tk.price != null ? `${tk.price.toFixed(1)} cents a litre` : 'no price'}`];
  const say = (ch: Change, when: string) =>
    ch && parts.push(Math.abs(ch.c) < 0.05 ? `unchanged ${when}` : `${ch.c < 0 ? 'down' : 'up'} ${Math.abs(ch.c).toFixed(1)} cents ${when}`);
  say(tk.d1, 'since yesterday');
  say(tk.d7, 'over 7 days');
  if (tk.gap != null) parts.push(`${Math.abs(tk.gap).toFixed(1)} cents ${tk.gap < 0 ? 'below' : 'above'} the ${market} median`);
  return parts.join(', ');
}

/** Change in c/L and %, coloured like a stock (down = cheap colour, up = dear colour) */
function Move({ ch, label }: { ch: Change; label: string }) {
  const c = useTheme();
  if (!ch) return <T kind="small">– {label}</T>;
  const flat = Math.abs(ch.c) < 0.05;
  const color = flat ? c.muted : ch.c < 0 ? c.cheap : c.dear;
  return (
    <T kind="small">
      <Text style={{ color, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
        {flat ? '● 0.0c' : `${ch.c < 0 ? '▼' : '▲'} ${Math.abs(ch.c).toFixed(1)}c (${fmt(ch.pct)}%)`}
      </Text>
      {` ${label}`}
    </T>
  );
}

/** Today's price, gap and advice from stations.json, for when the station file is missing (404 on a day the
 *  per-station export failed soft) or can't load, and nothing is cached */
function ListFallback({
  row, preferred, off, medianOf, notFound, onRetry, asof,
}: { row: Station; preferred: Fuel; off: number; medianOf: (f: Fuel) => Market | null; notFound: boolean; onRetry: () => void; asof?: string }) {
  const c = useTheme();
  const sold = (Object.keys(row.p) as Fuel[]).filter((f) => row.p[f]?.[0] != null);
  const order = (['U91', 'E10', 'P95', 'P98', 'DL', 'PDL'] as Fuel[]).filter((f) => sold.includes(f));
  const [pick, setPick] = useState<Fuel | null>(null);
  const fuel = pick && order.includes(pick) ? pick : pickFuel(order, preferred);
  const p = fuel ? row.p[fuel] : undefined;
  const med = fuel ? medianOf(fuel) : null;
  const gap = p && med ? p[0] - med.med : null;
  return (
    <>
      {order.length > 1 && fuel ? (
        <Tabs label="Fuel" options={order.map((f) => [f, SHORT[f]] as const)} value={fuel} onChange={setPick} />
      ) : null}
      {p && fuel ? (
        <View style={{ gap: 6 }}>
          <T kind="eyebrow">{fuelName(fuel)} · today</T>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <T kind="hero" style={{ fontSize: 44, lineHeight: 50, letterSpacing: -1.2 }}>{p[0].toFixed(1)}</T>
            <T kind="small" style={{ fontWeight: '600' }}>c/L</T>
          </View>
          {gap != null ? (
            <T kind="small" color={c.fg2}>
              <Text style={{ color: gap < -0.05 ? c.cheap : gap > 0.05 ? c.dear : c.fg2, fontWeight: '700' }}>
                {gapWords(gap, med!).lead}
              </Text>
              {gapWords(gap, med!).rest}
            </T>
          ) : null}
          {off ? (
            <T kind="small" color={c.fg2}>
              You pay <Text style={{ color: c.cheap, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{yourPrice(p[0], off).toFixed(1)}</Text>
              {` with your ${offText(off)} off at ${row.b}`}
            </T>
          ) : null}
          <T kind="small" color={isStale(p[1], row.out) ? c.up : c.muted}>{isHeld(p[1], row.out) ? unchangedText(p[1]!, asof) : updatedText(p[1])}</T>
          <View style={{ gap: 6, marginTop: Spacing.two }}>
            <Badge tone={ADVICE_TONE[p[2]] ?? 'calm'}>{p[3]}</Badge>
            {p[4] ? <T color={c.fg2}>{p[4].replace(/\.$/, '')}.</T> : null}
          </View>
        </View>
      ) : null}
      <Card style={{ gap: Spacing.two }}>
        <T style={{ fontWeight: '700' }} color={c.fg}>Price history isn’t available right now</T>
        <T kind="small" color={c.fg2}>
          {notFound
            ? 'The chart and this station’s forecast should be back with the next daily update.'
            : 'The chart and forecast didn’t load. Check your connection.'}
        </T>
        {!notFound ? (
          <Pressable onPress={onRetry} accessibilityRole="button" style={styles.retry} hitSlop={8}>
            <T color={c.link} style={{ fontWeight: '700' }}>Try again</T>
          </Pressable>
        ) : null}
      </Card>
    </>
  );
}

/** Segmented control with 44dp targets (ui.tsx's Segmented is more compact than we want here) */
function Tabs<K extends string>({
  label, options, value, onChange, stretch,
}: { label: string; options: readonly (readonly [K, string])[]; value: K; onChange: (k: K) => void; stretch?: boolean }) {
  const c = useTheme();
  return (
    <View style={[styles.seg, { backgroundColor: c.sunk }]} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map(([k, text]) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            style={[styles.segBtn, stretch ? { flex: 1 } : styles.segBtnGrow, on && { backgroundColor: c.raised, borderColor: c.raisedLine }]}>
            <Text style={{ color: on ? c.fg : c.muted, fontWeight: on ? '700' : '600', fontSize: 14 }}>{text}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type StatCell = { label: string; value: string; sub: string; color?: string };

/** Low, High, Avg gap and Jumps under the chart: one row, or two to a row when they don't fit whole (one row clipped
 *  "5c or more" to "5c or m…" at larger text). A divider between the cells side by side. */
function StatRow({ cells }: { cells: StatCell[] }) {
  const c = useTheme();
  const { fits, onLayout } = useCellsFit(cells.length, 74, 0);
  const perRow = fits ? cells.length : 2;
  return (
    <View onLayout={onLayout} style={[styles.stats, !fits && styles.statsWrap, { borderColor: c.line }]}>
      {cells.map((x, i) => (
        <View
          key={x.label}
          style={[
            styles.stat, !fits && styles.statHalf,
            (i + 1) % perRow !== 0 && i < cells.length - 1 && { borderRightColor: c.line, borderRightWidth: StyleSheet.hairlineWidth },
          ]}>
          {/* 12 sp labels (were 10 and 11: under the 11 px legibility floor) */}
          <T kind="eyebrow" style={{ fontSize: 12 }}>{x.label}</T>
          <T kind="num" color={x.color}>{x.value}</T>
          <T kind="small" style={{ fontSize: 12 }}>{x.sub}</T>
        </View>
      ))}
    </View>
  );
}

function IconButton({ label, onPress, selected, children }: { label: string; onPress: () => void; selected?: boolean; children: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected != null ? { selected } : undefined}
      style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.6 }]}>
      {children}
    </Pressable>
  );
}

function ActionButton({ label, onPress, icon, primary, selected }: { label: string; onPress: () => void; icon: ReactNode; primary?: boolean; selected?: boolean }) {
  const c = useTheme();
  const onTextLayout = useActionLabel();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={selected != null ? { selected } : undefined}
      style={({ pressed }) => [
        styles.action, ACTION_BTN,
        primary ? { backgroundColor: c.brand, borderColor: c.brand } : { backgroundColor: selected ? c.selBg : c.surface, borderColor: selected ? c.selLine : c.line },
        pressed && { opacity: 0.7 },
      ]}>
      {icon}
      <Text onTextLayout={onTextLayout} style={{ color: primary ? c.onBrand : selected ? c.selFg : c.fg, fontWeight: '700', fontSize: 15, textAlign: 'center', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}

function PinIcon({ on, color, size = 22 }: { on: boolean; color: string; size?: number }) {
  // A push-pin: filled when pinned
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M9 3h6l-1 6 3.5 3.5v1.5H6.5v-1.5L10 9zM12 14v7"
        stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" fill={on ? color : 'none'}
      />
    </Svg>
  );
}

function Skeleton({ h, w = '100%', r = 10 }: { h: number; w?: number | `${number}%`; r?: number }) {
  const c = useTheme();
  return <View style={{ height: h, width: w, borderRadius: r, backgroundColor: c.sunk }} />;
}

function LoadingSkeleton() {
  return (
    <View style={{ gap: Spacing.five }} accessibilityLabel="Loading station" accessibilityRole="progressbar">
      <Skeleton h={44} w="60%" r={Radius.chip} />
      <View style={{ gap: 8 }}>
        <Skeleton h={12} w="35%" />
        <Skeleton h={48} w="45%" />
        <Skeleton h={14} w="70%" />
      </View>
      <Skeleton h={44} r={Radius.chip} />
      <Skeleton h={260} />
      <Skeleton h={160} />
    </View>
  );
}

/** 44 dp tabs in a 3 dp track: 22 and 25 dp corners */
const TAB = segRadius(44, 3);

const styles = StyleSheet.create({
  topBar: { paddingHorizontal: Spacing.two, paddingBottom: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  topBarRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, width: '100%', maxWidth: CONTENT_MAX + 2 * Spacing.four, alignSelf: 'center' },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  // Sized by the label (ui.tsx ACTION_BTN): Map, Pinned and Filled up share a row when they fit whole
  action: { minHeight: 46, borderWidth: 1, borderRadius: Radius.input, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  note: { borderRadius: Radius.input, paddingVertical: Spacing.two, paddingHorizontal: Spacing.three, alignSelf: 'flex-start' },
  banner: { borderRadius: Radius.input, paddingVertical: Spacing.three, paddingHorizontal: Spacing.four },
  retry: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  // Full width, like the range tabs under the chart. Wraps: six fuels, "Premium Diesel" among them, don't fit one row on a
  // phone; wrapped, each row fills the width. The corners are concentric (theme.ts segRadius), so the tabs sit inside the
  // track instead of across its curve. Full width on purpose: under React Native's Yoga errata, growing tabs in a track
  // that hugged its labels stretched it to the full width anyway.
  seg: { flexDirection: 'row', flexWrap: 'wrap', borderRadius: TAB.track, padding: 3, gap: 2, alignSelf: 'stretch' },
  segBtnGrow: { flexGrow: 1, flexBasis: 'auto' },
  segBtn: { minHeight: 44, minWidth: 52, paddingHorizontal: 14, borderRadius: TAB.seg, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: 'transparent' },
  stats: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: Spacing.three },
  statsWrap: { flexWrap: 'wrap', rowGap: Spacing.three },
  stat: { flex: 1, paddingHorizontal: Spacing.two, gap: 2 },
  statHalf: { flexBasis: '50%', flexGrow: 0 },
  tiles: { flexDirection: 'row', gap: Spacing.two },
  tilesWrap: { flexWrap: 'wrap' },
  tileHalf: { flexBasis: '40%' },
  tile: { flex: 1, borderRadius: Radius.input, paddingVertical: Spacing.three, paddingHorizontal: Spacing.two, gap: 2 },
});
