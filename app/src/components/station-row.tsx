import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type AccessibilityActionEvent, type PressableProps } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { MapPinIcon, PinIcon } from '@/components/icons';
import { notify, PINS_FULL } from '@/components/station-actions';
import { Badge, changeFuel, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStationDetail, useStations } from '@/lib/api';
import { marketFor } from '@/lib/market';
import { useSettings } from '@/lib/settings';
import { openInMaps } from '@/lib/directions';
import { offText } from '@/lib/discounts';
import { isHeld, isStale, STALE_DAYS } from '@/lib/filters';
import { track } from '@/lib/analytics';
import { isPinned, togglePin, usePins } from '@/lib/pins';
import { echoesSydney } from '@/lib/copy';
import { otherDiesel } from '@/lib/diesel';
import { brandSuburb, fuelName, shortFuel, stationName, unchangedText, updatedText } from '@/lib/format';
import type { StationRow } from '@/lib/geo';
import type { Tone } from '@/lib/outlook';
import type { AdviceCode, Fuel, Station } from '@/lib/types';

export const ADVICE_TONE: Record<AdviceCode, Tone> = { now: 'act', by: 'act', wait: 'wait', hi: 'wait', any: 'calm', ok: 'calm', chk: 'calm', na: 'calm' };

export { STALE_DAYS };

/** Open a station's page; `from` says where (the screen is on the event too) */
export function openStation(id: string, from: 'list' | 'map' | 'fill' = 'list') {
  track('station.opened', { from, pinned: isPinned(id) });
  router.push({ pathname: '/station/[id]', params: { id } });
}

/** React key for a row; rows from an old cached stations.json have no id */
export const rowKey = (r: { id?: string; n: string; la: number; lo: number }) => r.id || `${r.n}|${r.la}|${r.lo}`;


/** Sideways travel (dp, counted from the first touch) before a drag on a row becomes a swipe. The list's
 *  gesture-handler ScrollView (ui.tsx Screen) cancels a row's pending swipe once it starts scrolling; this threshold
 *  makes a diagonal start favour the scroll too. A deliberate swipe covers it in a few frames. */
const SWIPE_START = 24;

/** Swipe left on a row for Pin/Unpin and Map (the station on the map, not navigation). Screen readers get the same two as custom actions on the row. */
function SwipeRow({ id, name, la, lo, children }: { id?: string; name: string; la?: number; lo?: number; children: (a11y: A11y) => ReactNode }) {
  const c = useTheme();
  const pinned = usePins().includes(id ?? '');
  const canGo = la != null && lo != null;
  const pin = () => {
    if (id && !togglePin(id)) notify(PINS_FULL);
  };
  const go = () => {
    if (canGo) openInMaps(la, lo, name);
  };
  const then = (m: SwipeableMethods, f: () => void) => () => {
    m.close();
    f();
  };
  const a11y: A11y = {
    accessibilityActions: [
      ...(id ? [{ name: 'pin', label: pinned ? 'Unpin' : 'Pin' }] : []),
      ...(canGo ? [{ name: 'map', label: 'Show on map' }] : []),
    ],
    onAccessibilityAction: (e) => (e.nativeEvent.actionName === 'pin' ? pin() : e.nativeEvent.actionName === 'map' ? go() : undefined),
  };
  return (
    <Swipeable
      friction={2}
      rightThreshold={40}
      // Let vertical scrolling win: a swipe needs SWIPE_START dp sideways (default 10), so only a clearly horizontal
      // drag becomes one
      dragOffsetFromRight={-SWIPE_START}
      dragOffsetFromLeft={SWIPE_START}
      overshootRight={false}
      renderRightActions={(_p, _t, m) => (
        // Hidden from screen readers: the row's own accessibilityActions offer Pin and Show on map
        <View style={styles.swipe} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {id ? (
            <Pressable onPress={then(m, pin)} accessibilityRole="button" accessibilityLabel={pinned ? `Unpin ${name}` : `Pin ${name}`} style={[styles.swipeBtn, { backgroundColor: c.chip }]}>
              <PinIcon filled={!pinned} color={c.onChip} size={20} />
              <T kind="small" color={c.onChip} style={{ fontWeight: '700' }}>{pinned ? 'Unpin' : 'Pin'}</T>
            </Pressable>
          ) : null}
          {canGo ? (
            <Pressable onPress={then(m, go)} accessibilityRole="button" accessibilityLabel={`Show ${name} on the map`} style={[styles.swipeBtn, { backgroundColor: c.fg }]}>
              <MapPinIcon color={c.bg} size={22} />
              <T kind="small" color={c.bg} style={{ fontWeight: '700' }}>Map</T>
            </Pressable>
          ) : null}
        </View>
      )}>
      {children(a11y)}
    </Swipeable>
  );
}

type A11y = Pick<PressableProps, 'accessibilityActions' | 'onAccessibilityAction'>;

/** One station: name, where, the when-to-fill chip, price and gap to the Sydney median (Sydney stations only). Tapping opens the station page;
 *  swiping left shows Pin and Map. A pinned station shows a small pin by its name. */
export function StationItem({ r, median, sydney, last }: { r: StationRow; median: number | undefined; sydney?: Tone; last?: boolean }) {
  const c = useTheme();
  const [, , code, label] = r.adv;
  const name = stationName(r.n);
  // The gap is to the station's own market (lib/market.ts): `median` (Sydney's) in Sydney, its region's outside it
  const st = useStations().data;
  const fuel = useSettings().fuel;
  const mkt = marketFor(r, fuel, median, st?.regions);
  const gap = mkt ? r.price - mkt.med : null;
  const stale = isStale(r.age, r.out);
  const held = isHeld(r.age, r.out);   // outside Sydney, 8 to 20 days: still current there
  const asof = st?.asof;
  const hasId = !!r.id;   // an old cached stations.json has no ids: no station page and no pin, Map still works
  const pinned = usePins().includes(r.id);
  const quiet = echoesSydney(code, sydney);

  return (
    <View style={[styles.outer, { backgroundColor: c.surface }, !last && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <SwipeRow id={hasId ? r.id : undefined} name={name} la={r.la} lo={r.lo}>
        {(a11y) => (
          <Pressable
            onPress={hasId ? () => openStation(r.id) : undefined}
            disabled={!hasId}
            accessibilityRole={hasId ? 'button' : undefined}
            accessibilityLabel={`${name}${pinned ? ', pinned' : ''}, ${r.price.toFixed(1)} cents${r.off ? ` with your ${offText(r.off)} off, pump price ${r.pump.toFixed(1)}` : ''}, ${label}`}
            accessibilityHint={hasId ? "Opens the station’s prices and forecast" : undefined}
            {...a11y}
            style={({ pressed }) => [styles.item, { backgroundColor: pressed ? c.sunk : c.surface }]}>
            <View style={{ flex: 1, gap: 3 }}>
              <View style={[styles.row, { gap: 6 }]}>
                {/* Up to three lines for the name, and where it is in full: one line cut "Metro Petroleum Lansvale"
                    short (2026-12-14) */}
                <T style={{ fontWeight: '700', fontSize: 15, flexShrink: 1 }} color={c.fg} numberOfLines={3}>{name}</T>
                {pinned ? <PinIcon filled color={c.muted} size={14} /> : null}
              </View>
              <T kind="small">
                {brandSuburb(name, r.b, r.s)}{r.d != null ? ` · ${r.d.toFixed(1)}\u00a0km` : ''}{r.m ? ' · Members' : ''}
              </T>
              {!quiet || r.off || stale || held ? (
                <View style={[styles.row, styles.tags]}>
                  {!quiet ? <Badge tone={ADVICE_TONE[code] ?? 'calm'}>{label}</Badge> : null}
                  {r.off ? <OffTag off={r.off} /> : null}
                  {stale ? <T kind="small" color={c.up} style={{ flexShrink: 1 }}>{updatedText(r.age)}</T> : null}
                  {held ? <T kind="small" style={{ flexShrink: 1 }}>{unchangedText(r.age!, asof)}</T> : null}
                </View>
              ) : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 2 }}>
              <T kind="bignum" style={{ fontSize: 22 }}>{r.price.toFixed(1)}</T>
              {gap != null ? (
                <T kind="small" color={gap < -0.05 ? c.cheap : gap > 0.05 ? c.dear : c.muted} style={{ fontWeight: '600' }}>
                  {Math.abs(gap) < 0.05 ? 'at median' : `${gap < 0 ? '−' : '+'}${Math.abs(gap).toFixed(1)}c`}
                </T>
              ) : null}
            </View>
          </Pressable>
        )}
      </SwipeRow>
    </View>
  );
}

/** "4c off": your discount at this station's brand, beside the advice chip (the price shown already includes it) */
export function OffTag({ off }: { off: number }) {
  const c = useTheme();
  return (
    <View style={[styles.off, { borderColor: c.cheap }]}>
      <Text style={{ color: c.cheap, fontSize: 12, fontWeight: '700' }} numberOfLines={1}>{offText(off)} off</Text>
    </View>
  );
}

/** A pinned station with no price for this fuel in today's data (doesn't sell it, or not in today's list): greyed
 *  out, still tappable; swipe to unpin. A 7-Eleven pinned under Diesel lists only premium diesel since the split
 *  (lib/diesel.ts): it says so, with a link to switch to the kind it sells. */
export function MissingPinItem({ id, station, fuel, last }: { id: string; station: Station | null; fuel: Fuel; last?: boolean }) {
  const c = useTheme();
  const dq = useStationDetail(station ? undefined : id);   // name lookup only if the station left today's list
  const name = stationName(station?.n ?? dq.data?.n ?? 'Pinned station');
  const where = station ? brandSuburb(name, station.b, station.s) : dq.data ? brandSuburb(name, dq.data.b, dq.data.s) : null;
  const other = otherDiesel(fuel);
  const alt = other && station?.p[other]?.[0] != null ? other : null;   // the other kind of diesel, where it sells that
  const why = !station ? 'Not in today’s prices' : alt ? (alt === 'PDL' ? 'Premium Diesel only' : 'Regular diesel only') : `No ${shortFuel(fuel)} here`;
  const switchTo = () => { if (alt) changeFuel(alt, 'pin_switch'); };
  return (
    <View style={[styles.outer, { backgroundColor: c.surface }, !last && { borderBottomColor: c.line, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <SwipeRow id={id} name={name} la={station?.la} lo={station?.lo}>
        {(a11y) => (
          <Pressable
            onPress={() => openStation(id)}
            accessibilityRole="button"
            accessibilityLabel={`${name}, pinned, ${why}`}
            {...a11y}
            {...(alt ? {
              accessibilityActions: [...(a11y.accessibilityActions ?? []), { name: 'fuel', label: `Show ${fuelName(alt).toLowerCase()}` }],
              onAccessibilityAction: (e: AccessibilityActionEvent) => (e.nativeEvent.actionName === 'fuel' ? switchTo() : a11y.onAccessibilityAction?.(e)),
            } : {})}
            style={({ pressed }) => [styles.item, { backgroundColor: pressed ? c.sunk : c.surface }]}>
            <View style={{ flex: 1, gap: 3, opacity: 0.6 }}>
              <View style={[styles.row, { gap: 6 }]}>
                <T style={{ fontWeight: '700', fontSize: 15, flexShrink: 1 }} color={c.fg} numberOfLines={3}>{name}</T>
                <PinIcon filled color={c.muted} size={14} />
              </View>
              {where ? <T kind="small">{where}</T> : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 2 }}>
              <T kind="small" style={{ fontWeight: '600', opacity: 0.6 }}>{why}</T>
              {alt ? (
                // Screen readers get it as the row's "Show premium diesel" action instead
                <Pressable onPress={switchTo} hitSlop={10} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                  <T kind="small" color={c.link} style={{ fontWeight: '700' }}>Show {alt === 'PDL' ? 'premium' : 'regular'}</T>
                </Pressable>
              ) : null}
            </View>
          </Pressable>
        )}
      </SwipeRow>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {},
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.three, paddingHorizontal: Spacing.four },
  swipe: { flexDirection: 'row' },
  swipeBtn: { width: 76, alignItems: 'center', justifyContent: 'center', gap: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  tags: { flexWrap: 'wrap', columnGap: Spacing.two, rowGap: Spacing.one, marginTop: 2 },   // the call, the discount, the price's age: wrap, never squeeze
  off: { borderWidth: 1, borderRadius: 999, paddingVertical: 2, paddingHorizontal: 8, alignSelf: 'flex-start' },
});
