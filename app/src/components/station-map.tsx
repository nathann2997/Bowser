import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, useColorScheme, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type MapStyleElement } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Supercluster from 'supercluster';

import { FillNote, FillSheet, type FillNoteData } from '@/components/fill-sheet';
import { LocateIcon, MapPinIcon, PinIcon, PumpIcon } from '@/components/icons';
import { notify, PINS_FULL } from '@/components/station-actions';
import { ADVICE_TONE, OffTag, openStation } from '@/components/station-row';
import { ACTION_BTN, ActionRow, Badge, T, useActionLabel } from '@/components/ui';
import { Colors, Radius, Spacing, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useForecast, useStations } from '@/lib/api';
import { marketFor } from '@/lib/market';
import { openInMaps } from '@/lib/directions';
import { offText } from '@/lib/discounts';
import { isHeld, isStale, OUT_STALE_DAYS, STALE_DAYS } from '@/lib/filters';
import { track } from '@/lib/analytics';
import { otherDiesel } from '@/lib/diesel';
import { brandSuburb, FUELS, shortFuel, stationName, sydneyToday, unchangedText, updatedText } from '@/lib/format';
import type { Place, StationRow } from '@/lib/geo';
import type { Fuel, Station } from '@/lib/types';
import {
  areaMoved, bboxOf, brandLabel, cheapestOf, inBox, lonSpanAt, padBox, priceTiers, regionFor, regionOfBounds, SYDNEY, zoomOf, type Region, type Tier,
} from '@/lib/map';
import { togglePin, usePins } from '@/lib/pins';
import { useSettings } from '@/lib/settings';

// The Stations tab's map view, like NSW FuelCheck: every station on screen as a price tag, loaded as you pan and zoom,
// grouped into one pill per group ("from 189.9" and a count) when zoomed out. Only the cheapest third of the stations
// in view is coloured (green); tags show just the price until street level (decluttered 2026-11-24). The cheapest station in view is always its own, larger tag marked "Cheapest" (never inside a
// group), and a bar at the top of the map names it; a group shows the lowest price inside it. Tapping a tag opens a
// card over the bottom of the map with the price, the when-to-fill call and directions. Google Maps on Android, Apple
// Maps on iOS (no key needed there).
//
// Android draws each marker as a picture, and only reliably redraws it when the marker is added (react-native-maps'
// tracksViewChanges skips colour-only changes). So a tag whose look changes (colour, price, selection, theme) is keyed
// by that look and comes back as a new marker; the first moment after it mounts, it tracks its view so text is drawn.
//
// Privacy: the blue "you" dot is drawn from Bowser's own fix (the area), not the map SDK's location layer, so the map
// library never reads the phone's position. Google still serves the tiles for the area on screen.

type Props = {
  rows: StationRow[];              // every station for the fuel, filters applied (pinned ones left out); the map shows those in view
  pinned: StationRow[];            // pinned stations with a price, always shown
  unsold?: Station[];              // pinned stations that don't sell the fuel (Costco on U91): a grey "No U91" tag, so they don't just vanish
  footer?: ReactNode;              // the Map / List toggle, floating at the bottom of the map
  home: Place | null;
  live: boolean | null;            // false: the phone can't locate now, so `home` is only the last known fix
  radiusKm: number;                // the list's radius: how far the map shows when it opens
  median: number | undefined;
  refreshed?: string;              // "Refreshed 9:13 pm": in the strip above the map (the header gave its row to the fuel bar)
  // A phone on its side (lib/map.ts mapLayout): the Stations tab's controls (`head`: fuel bar, area, filters) go in a
  // panel `width` dp wide down the left, with the count, the legend and the cheapest station; a tapped station's card
  // takes the panel's place until it's closed. The map gets the rest at full height. Absent: the stacked layout.
  side?: { width: number; head: ReactNode };
};

/** Clustering stops at this zoom (about a suburb across a phone screen): past it every station has its own tag */
const CLUSTER_MAX_ZOOM = 13;
/** A group marker's padding, and its "from" label's height and gap (dp): fixed, so the anchor can be worked out */
/** From this zoom (about street level) every tag shows its brand; further out only the price (decluttered 2026-11-24) */
const BRAND_ZOOM = 14;
/** Room at the bottom of the map for the toggle; the Google logo sits above it */
const TOGGLE_ROOM = 72;

export function StationMap({ rows, pinned, unsold = [], footer, home, live, radiusKm, median, refreshed, side }: Props) {
  const c = useTheme();
  const fuelCode = useSettings().fuel;
  const fuel = shortFuel(fuelCode);   // named where the eye lands: the strip, the Cheapest bar, the card
  const dark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  // Larger text: the Cheapest bar takes the map's full width and the locate button sits under it. Beside the button
  // its words had about 110 dp at 2x text and broke "24Xpres / s" (2026-12-14). `barH` places the button under it.
  const wideBar = useWindowDimensions().fontScale >= 1.3;
  const [barH, setBarH] = useState(0);
  const ref = useRef<MapView>(null);
  const start = useMemo(() => regionFor(home ?? SYDNEY, home ? radiusKm : 12), []);   // eslint-disable-line react-hooks/exhaustive-deps
  const [region, setRegion] = useState<Region>(start);
  const [width, setWidth] = useState(360);   // dp, for the zoom level
  const [mapH, setMapH] = useState(0);       // dp: the station card covers at most 85% of the map (large text)
  const [selected, setSelected] = useState<string | null>(null);
  // The open card's height, and which layout measured it: a height from before the phone turned means nothing now (the
  // overlay card measures itself again), so it counts as none
  const [cardM, setCardM] = useState({ h: 0, side: false });
  const cardH = cardM.side === !!side ? cardM.h : 0;
  const setCardH = (h: number) => setCardM({ h, side: !!side });
  // A fill being logged from the card (its sheet) and the note after it, with Undo: kept here, not in the card, which
  // remounts when the phone turns (it moves between the map and the panel)
  const [filling, setFilling] = useState<StationRow | null>(null);
  const [note, setNote] = useState<{ id: string; data: FillNoteData } | null>(null);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(null), note.data.fill ? 7000 : 1500);   // time to read the line and Undo; "Fill removed." briefly
    return () => clearTimeout(t);
  }, [note]);
  const settings = useSettings();
  const fq = useForecast();   // the fill sheet takes the Sydney median only when it is today's
  const stq = useStations();
  const medAsof = settings.fuel === 'PDL' ? stq.data?.asof : fq.data?.asof;   // premium diesel's median comes with stations.json

  const all = useMemo(() => [...pinned, ...rows], [pinned, rows]);
  const pinIds = useMemo(() => new Set(pinned.map((p) => p.id)), [pinned]);
  const sel = selected ? all.find((r) => r.id === selected) ?? null : null;
  if (selected && !sel) setSelected(null);   // it left the map (fuel or filter change): don't reopen if it comes back

  // What's on screen: the count uses the exact view; tags load a little past the edges so they don't pop in and out
  const box = useMemo(() => bboxOf(region), [region]);
  const inView = useMemo(() => all.filter((r) => inBox(box, r.la, r.lo)), [all, box]);
  const zoom = zoomOf(region, width);
  const detail = zoom >= BRAND_ZOOM;   // brands on every tag from street level

  // Colours (thirds of the stations in view) and the cheapest fresh price, from exactly what's in view after every
  // settled move, the map centring a tapped tag included. Never held over from an earlier view: a held "Cheapest"
  // could name a dearer station than one on screen, and hide the cheaper groups' "from" prices.
  const tierOf = useMemo(
    () => priceTiers(inView.filter((r) => !isOld(r)).map((r) => r.price)),   // old prices don't set the colours
    [inView],
  );

  // The cheapest fresh price in view: its own tag (left out of the groups below), and named in the bar over the map
  const best = useMemo(() => cheapestOf(inView, STALE_DAYS, OUT_STALE_DAYS), [inView]);
  const bestId = best?.id ?? null;
  const close = () => {
    setSelected(null);
    setCardH(0);   // the next card measures itself: never padded or centred by this one's height
  };

  const index = useMemo(() => {
    // 60 of supercluster's 512 = 30 dp at Google's zoom: only tags that would sit on top of each other merge.
    // Each group carries the lowest fresh price inside it (`min`; an old price counts as none).
    const sc = new Supercluster<{ id: string; min: number }, { min: number }>({
      radius: 72,   // wider than before (60): one pill per group is wider than the old circle
      maxZoom: CLUSTER_MAX_ZOOM,
      map: (p) => ({ min: p.min }),
      reduce: (acc, p) => {
        acc.min = Math.min(acc.min, p.min);
      },
    });
    sc.load(
      rows.filter((r) => r.id !== bestId).map((r) => ({
        type: 'Feature', properties: { id: r.id, min: isOld(r) ? Infinity : r.price }, geometry: { type: 'Point', coordinates: [r.lo, r.la] },
      })),
    );
    return sc;
  }, [rows, bestId]);
  const byId = useMemo(() => new Map(rows.map((r) => [r.id, r])), [rows]);
  const clusters = useMemo(() => index.getClusters(padBox(box, 0.15, 0.25), Math.floor(zoom)), [index, box, zoom]);

  const goHome = () => {
    if (home) ref.current?.animateToRegion(regionFor(home, radiusKm), 350);
  };
  // Follow the area when the radius changes or the area really moves (a new suburb, a drive), not on every GPS
  // refresh: useArea re-reads the fix on each focus, and a small jitter shouldn't pull a panned map back
  const followed = useRef({ home, radiusKm });
  useEffect(() => {
    const f = followed.current;
    if (!areaMoved(f.home, home, radiusKm) && f.radiusKm === radiusKm) return;
    followed.current = { home, radiusKm };
    goHome();
  }, [home, radiusKm]);   // eslint-disable-line react-hooks/exhaustive-deps

  // A tapped tag is centred in the map above the card, once the card has its height (the map's bottom padding follows it).
  // Side by side the card is in the panel, not over the map: centre straight away, and never wait on (or pad for) a
  // height left over from a card opened before the phone was turned.
  useEffect(() => {
    if (!sel || (!side && !cardH)) return;
    ref.current?.animateCamera({ center: { latitude: sel.la, longitude: sel.lo } }, { duration: 250 });
  }, [selected, cardH, !!side]);   // eslint-disable-line react-hooks/exhaustive-deps

  const zoomInto = useCallback((id: number, la: number, lo: number) => {
    const z = Math.min(index.getClusterExpansionZoom(id), CLUSTER_MAX_ZOOM + 1) + 0.3;
    if (Platform.OS === 'android') {
      ref.current?.animateCamera({ center: { latitude: la, longitude: lo }, zoom: z }, { duration: 300 });
    } else {
      // Apple Maps cameras use altitude, not zoom: ask for the span instead, kept wide rather than tall
      const d = lonSpanAt(z, width);
      ref.current?.animateToRegion({ latitude: la, longitude: lo, latitudeDelta: d / 3, longitudeDelta: d }, 300);
    }
  }, [index, width]);

  // Google reports a camera move, not a resize: when the phone turns, the map's new edges would have no tags and the
  // count would describe the old view until a pan. So after a resize, read what's on screen now.
  const size = useRef('');
  const resizeT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(resizeT.current), []);
  const onMapLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setWidth(w);
    setMapH(Math.round(h));
    const k = `${Math.round(w)}x${Math.round(h)}`;
    if (size.current && size.current !== k) {
      clearTimeout(resizeT.current);
      resizeT.current = setTimeout(() => {
        ref.current?.getMapBoundaries().then((b) => {
          const r = regionOfBounds(b);
          if (r) setRegion(r);
        }).catch(() => {});
      }, 350);   // once the map has drawn at its new size
    }
    size.current = k;
  };

  const showBest = () => {
    if (!best) return;
    track('map.cheapest_opened');
    setSelected(best.id);
  };

  const n = inView.length;
  const iosTabs = Platform.OS === 'ios' ? insets.bottom + 50 : 0;
  const open = !!sel;

  const countText = n
    ? `${n} ${fuel} price${n === 1 ? '' : 's'} in view${refreshed ? ` · ${refreshed.charAt(0).toLowerCase()}${refreshed.slice(1)}` : ''}`
    : `No ${fuel} prices in view. Zoom out, or change fuel or filters.`;

  // The cheapest station in view: over the top of the map (stacked), or in the panel under the count (side by side)
  const bestEl = best ? (
    <Pressable
      onPress={showBest}
      onLayout={side ? undefined : (e) => setBarH(Math.round(e.nativeEvent.layout.height))}
      accessibilityRole="button"
      accessibilityLabel={`Cheapest ${fuel} in view: ${stationName(best.n)}, ${best.price.toFixed(1)} cents${best.d != null ? `, ${best.d.toFixed(1)} kilometres away` : ''}`}
      accessibilityHint="Shows it on the map"
      style={({ pressed }) => [
        styles.bestBar,
        side ? styles.bestInline : [styles.bestFloat, { right: home && !wideBar ? Spacing.four + 48 + Spacing.two : Spacing.four }],
        { backgroundColor: c.surface, borderColor: c.line, opacity: pressed ? 0.7 : 1 },
      ]}>
      <View style={[styles.bestPrice, { backgroundColor: tierColors(c, 'low').bg }]}>
        <Text style={[styles.bestPriceText, { color: tierColors(c, 'low').fg }]}>{best.price.toFixed(1)}</Text>
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text style={[styles.bestLabel, { color: c.muted }]} numberOfLines={2}>{`CHEAPEST ${fuel.toUpperCase()} IN VIEW`}</Text>
        {/* Room for the name and its distance: on one line, larger text left "24Xpres… · 4.1 km" */}
        <Text style={[styles.bestName, { color: c.fg }]} numberOfLines={3}>
          {stationName(best.n)}
          {best.d != null ? <Text style={{ color: c.fg2 }}>{` · ${best.d.toFixed(1)}\u00a0km`}</Text> : null}
        </Text>
      </View>
      <Text style={{ color: c.muted, fontSize: 20, fontWeight: '700' }}>›</Text>
    </Pressable>
  ) : null;

  const card = sel ? (
    <StationCard
      r={sel}
      pinned={pinIds.has(sel.id)}
      cheapest={sel.id === bestId}
      median={median}
      onClose={close}
      bottom={side ? 0 : iosTabs}
      maxH={side || !mapH ? undefined : Math.round(mapH * 0.85)}
      onHeight={side ? noop : setCardH}   // in the panel nothing covers the map: its height means nothing to it
      inline={!!side}
      onFill={() => setFilling(sel)}
      note={note?.id === sel.id ? note.data : null}
      onNoteDone={() => setNote(null)}
      onNoteUndone={() => setNote((n) => (n ? { ...n, data: { text: 'Fill removed.' } } : n))}
    />
  ) : null;

  // The map's container keeps its place in the tree in both layouts (the first child changes, not the second), so
  // turning the phone doesn't remount the map: it keeps where you'd panned to.
  return (
    <View style={{ flex: 1, flexDirection: side ? 'row' : 'column' }}>
      {side ? (
        <ScrollView
          style={[styles.panel, { width: side.width, backgroundColor: c.bg, borderRightColor: c.line }]}
          contentContainerStyle={{ paddingTop: insets.top + Spacing.three, paddingHorizontal: Spacing.four, paddingBottom: Spacing.four + iosTabs, gap: Spacing.three }}
          keyboardShouldPersistTaps="handled">
          {/* One thing at a time, as in a maps app: the controls, or the tapped station until it's closed */}
          {card ?? (
            <>
              {side.head}
              <View style={{ gap: Spacing.two }}>
                <T kind="small" numberOfLines={2}>{countText}</T>
                <MapLegend />
              </View>
              {bestEl}
            </>
          )}
        </ScrollView>
      ) : (
        <View style={[styles.info, { borderBottomColor: c.line, backgroundColor: c.bg }]}>
          <T kind="small" style={{ flexGrow: 1, flexShrink: 1 }} numberOfLines={2}>{countText}</T>
          <MapLegend />
        </View>
      )}

      <View style={{ flex: 1 }} onLayout={onMapLayout}>
        <MapView
          ref={ref}
          style={StyleSheet.absoluteFill}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          initialRegion={start}
          onRegionChangeComplete={setRegion}
          onPress={(e) => e.nativeEvent.action !== 'marker-press' && close()}
          customMapStyle={dark ? DARK_STYLE : LIGHT_STYLE}
          userInterfaceStyle={dark ? 'dark' : 'light'}
          showsPointsOfInterests={false}
          showsUserLocation={false}
          showsMyLocationButton={false}
          toolbarEnabled={false}
          moveOnMarkerPress={false}
          rotateEnabled={false}
          pitchEnabled={false}
          // The Google logo and the centre of the map sit above whatever covers the bottom: the toggle, or the card.
          // Side by side the map runs up under the status bar, so the centre sits below it.
          mapPadding={{ top: side ? insets.top : 0, right: 0, bottom: !side && open && cardH ? cardH : TOGGLE_ROOM + iosTabs, left: 0 }}>
          {home?.gps && live !== false ? <MeMarker key={`me${c.bg}`} home={home} c={c} /> : null}
          {clusters.map((f) => {
            const [lo, la] = f.geometry.coordinates;
            if ('cluster' in f.properties && f.properties.cluster) {
              const { point_count: count, cluster_id: id, min } = f.properties;
              // No "from" when it would undercut the Cheapest tag: a group at the edge can hold a station just out of view.
              // Then the pill shows its count only; "Old" is for a group with no current price at all.
              const old = !Number.isFinite(min);
              const from = !old && !(best && min < best.price) ? min : null;
              // Keyed by place, not supercluster's id: the ids shift when the cheapest station changes (it leaves the
              // index), and every group would be redrawn
              return (
                <ClusterMarker key={`c${la.toFixed(5)},${lo.toFixed(5)}|${count}|${from}|${old}|${c.bg}`} id={id} la={la} lo={lo} count={count} from={from} old={old} c={c} onPress={zoomInto} />
              );
            }
            const r = byId.get((f.properties as { id: string }).id);
            if (!r) return null;
            const tier = tierOf(r.price);
            const isSel = r.id === selected;
            return <PriceMarker key={`${r.id}|${tier}|${isSel}|${r.price}|${r.age}|${detail}|${c.bg}`} r={r} tier={tier} selected={isSel} pinned={false} cheapest={false} detail={detail} c={c} onPress={setSelected} />;
          })}
          {best && !pinIds.has(best.id) ? (
            <PriceMarker key={`b${best.id}|${best.id === selected}|${best.price}|${c.bg}`} r={best} tier="low" selected={best.id === selected} pinned={false} cheapest c={c} onPress={setSelected} />
          ) : null}
          {pinned.map((r) => {
            const tier = tierOf(r.price);
            const isSel = r.id === selected;
            const isBest = r.id === bestId;
            return <PriceMarker key={`p${r.id}|${tier}|${isSel}|${isBest}|${r.price}|${r.age}|${c.bg}`} r={r} tier={tier} selected={isSel} pinned cheapest={isBest} c={c} onPress={setSelected} />;
          })}
          {unsold.map((st) => <NoFuelMarker key={`n${st.id}|${fuelCode}|${c.bg}`} s={st} fuel={fuelCode} c={c} />)}
        </MapView>

        {!side && !open ? bestEl : null}

        {/* Side by side nothing covers the map, so the locate button and the toggle stay while a station is open. Under a
            full-width Cheapest bar it waits for the bar's height, so it never sits on the bar for a frame. */}
        {home && (side || !open) && (side || !wideBar || !best || barH) ? (
          <Pressable
            onPress={goHome}
            accessibilityRole="button"
            accessibilityLabel={home.gps ? 'Centre on you' : 'Centre on your area'}
            style={({ pressed }) => [
              styles.roundBtn,
              side ? { top: insets.top + Spacing.three } : wideBar && best && barH ? { top: Spacing.three + barH + Spacing.two } : null,
              { backgroundColor: c.surface, borderColor: c.line, opacity: pressed ? 0.7 : 1 },
            ]}>
            <LocateIcon color={c.fg} size={22} />
          </Pressable>
        ) : null}

        {side || !open ? (
          <View style={[styles.bottom, { bottom: Spacing.four + iosTabs }]} pointerEvents="box-none">
            {footer}
          </View>
        ) : null}

        {!side ? card : null}
      </View>
      {filling ? (
        <FillSheet
          station={{ id: filling.id, n: filling.n, b: filling.b, s: filling.s }}
          fuel={settings.fuel}
          price={filling.price}
          pump={filling.pump}
          median={!filling.out && median != null && medAsof === sydneyToday() ? median : null}   // the savings record is against today's Sydney median (as the station page)
          tankL={settings.tankL}
          onClose={() => setFilling(null)}
          onSaved={(d) => setNote({ id: filling.id, data: d })}
        />
      ) : null}
    </View>
  );
}

const noop = () => {};

// ---- Pieces

/** A pinned station that doesn't sell the fuel: a grey "No U91" tag in the pinned style. Tapping opens the station,
 *  which lists the fuels it does sell (design review 2026-11-23: a pin that vanished on a fuel change looked like a bug). */
const NoFuelMarker = memo(function NoFuelMarker({ s, fuel, c }: { s: Station; fuel: Fuel; c: Palette }) {
  const tracking = useFirstPaint();
  const sells = FUELS.map(([f]) => f).filter((f) => s.p[f]?.[0] != null).map(shortFuel);   // in the usual order
  const name = stationName(s.n);
  // Under Diesel, a 7-Eleven lists only premium diesel (since the split, lib/diesel.ts): say that, not "No Diesel"
  const other = otherDiesel(fuel);
  const alt = other && s.p[other]?.[0] != null ? other : null;
  const tagText = alt ? (alt === 'PDL' ? 'Premium only' : 'Regular only') : `No ${shortFuel(fuel)}`;
  return (
    <Marker
      coordinate={{ latitude: s.la, longitude: s.lo }}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={tracking}
      zIndex={20}   // with the other pinned tags: your station, so on top
      onPress={() => openStation(s.id, 'map')}
      accessibilityLabel={`${name}, pinned, doesn’t sell ${shortFuel(fuel)}${sells.length ? `; sells ${sells.join(', ')}` : ''}. Opens the station`}>
      <View style={[styles.tagWrap, { opacity: 0.85 }]}>
        <View style={[styles.tag, { backgroundColor: c.surface, borderColor: c.fg, borderWidth: 2 }]}>
          <View style={[styles.tagPrice, { backgroundColor: c.calmBg }]}>
            <Text style={[styles.tagNoFuel, { color: c.calmFg }]}>{tagText}</Text>
          </View>
          <View style={styles.tagBrand}>
            <PinIcon filled color={c.fg} size={11} />
            <Text style={[styles.tagBrandText, { color: c.fg2 }]} numberOfLines={1}>{brandLabel(s.b)}</Text>
          </View>
        </View>
        <View style={[styles.tagPoint, { borderTopColor: c.fg }]} />
      </View>
    </Marker>
  );
});

/** An old price (over 7 days in Sydney, 20 outside it: filters.ts isStale): shown grey, as a check-before-you-drive */
const isOld = (r: StationRow) => isStale(r.age, r.out);

/** One colour that means something (map declutter, 2026-11-24): the cheapest third in view is green, every other price
 *  a plain pill. Three colours across the whole map read as noise, and the dear third's orange as an alarm. Price text
 *  on green: white on the light theme's deep green, dark on the dark theme's bright one (contrast). */
const tierColors = (c: Palette, t: Tier) => {
  const on = c.bg === Colors.dark.bg ? c.onChip : '#ffffff';
  return t === 'low' ? { bg: c.cheap, fg: on } : { bg: c.surface, fg: c.fg };
};

/** True for a moment after mount, so Android draws the marker's view (text included) before it stops tracking it */
function useFirstPaint() {
  const [tracking, setTracking] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setTracking(false), 500);
    return () => clearTimeout(t);
  }, []);
  return tracking;
}

/** One station's price tag: the price, green in the cheapest third; the brand below only from street level (`detail`)
 *  or on a pinned, selected or cheapest tag. Pinned ones have a dark outline and a pin. The cheapest in view is green
 *  whatever its third, with a bigger price under the word "Cheapest" and a green outline, and sits above every tag but
 *  the selected one. */
const PriceMarker = memo(function PriceMarker({
  r, tier, selected, pinned, cheapest, detail, c, onPress,
}: { r: StationRow; tier: Tier; selected: boolean; pinned: boolean; cheapest: boolean; detail?: boolean; c: Palette; onPress: (id: string) => void }) {
  const tracking = useFirstPaint();
  const old = isOld(r);
  const col = cheapest ? tierColors(c, 'low') : old ? { bg: c.calmBg, fg: c.calmFg } : tierColors(c, tier);
  const name = stationName(r.n);
  const edge = selected || pinned ? c.fg : cheapest ? c.cheap : c.line;
  return (
    <Marker
      coordinate={{ latitude: r.la, longitude: r.lo }}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={tracking}
      zIndex={selected ? 30 : cheapest ? 25 : pinned ? 20 : old ? 9 : tier === 'low' ? 12 : tier === 'mid' ? 11 : 10}   // cheaper on top where they overlap
      onPress={() => onPress(r.id)}
      accessibilityLabel={`${name}, ${r.price.toFixed(1)} cents${old ? `, ${updatedText(r.age).toLowerCase()}` : ''}${pinned ? ', pinned' : ''}${cheapest ? ', cheapest in view' : ''}`}>
      {/* Selection is a thicker outline, not a scale: Android draws the marker at its layout size, so a scaled tag is clipped */}
      <View style={styles.tagWrap}>
        <View style={[styles.tag, { backgroundColor: c.surface, borderColor: edge, borderWidth: selected ? 3 : pinned || cheapest ? 2 : 1 }]}>
          <View style={[styles.tagPrice, { backgroundColor: col.bg }]}>
            {cheapest ? <Text style={[styles.tagBestText, { color: col.fg }]}>CHEAPEST</Text> : null}
            <Text style={[styles.tagPriceText, cheapest && styles.tagPriceBest, { color: col.fg }]}>{r.price.toFixed(1)}</Text>
          </View>
          {detail || pinned || selected || cheapest ? (
            <View style={styles.tagBrand}>
              {pinned ? <PinIcon filled color={c.fg} size={11} /> : null}
              <Text style={[styles.tagBrandText, { color: c.fg2 }]} numberOfLines={1}>{brandLabel(r.b)}</Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.tagPoint, { borderTopColor: edge }]} />
      </View>
    </Marker>
  );
});

/** A group of stations too close to show apart at this zoom: one neutral pill (decluttered 2026-11-24; it was a dark
 *  circle plus a "from" label under it). The lowest fresh price inside, so you can tell which group is worth opening,
 *  and the count in a dark dot so it reads as a group, not a station. Never green: a group's lowest price is nearly
 *  always in the cheapest third, so green there would mean nothing. Tapping zooms in until it splits. */
const ClusterMarker = memo(function ClusterMarker({
  id, la, lo, count, from, old, c, onPress,
}: {
  id: number; la: number; lo: number; count: number; from: number | null; old: boolean; c: Palette;
  onPress: (id: number, la: number, lo: number) => void;
}) {
  const tracking = useFirstPaint();
  return (
    <Marker
      coordinate={{ latitude: la, longitude: lo }}
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={tracking}
      zIndex={5}
      onPress={() => onPress(id, la, lo)}
      accessibilityLabel={`${count} stations${from != null ? `, from ${from.toFixed(1)} cents` : ''}. Zoom in`}>
      <View style={styles.clusterWrap}>
        <View style={[styles.cluster, { backgroundColor: c.surface, borderColor: c.line }, from == null && !old && { paddingLeft: 3 }]}>
          {/* the lowest price; "Old" only when no price in the group is current; count only when the lowest is hidden */}
          {from != null || old ? (
            <Text style={[styles.clusterFromText, { color: c.fg }]}>{from != null ? from.toFixed(1) : 'Old'}</Text>
          ) : null}
          <View style={[styles.clusterCount, { backgroundColor: c.fg }]}>
            <Text style={[styles.clusterText, { color: c.bg }]}>{count}</Text>
          </View>
        </View>
      </View>
    </Marker>
  );
});

/** Where you are: a small blue dot with a halo, drawn from Bowser's own fix */
function MeMarker({ home, c }: { home: Place; c: Palette }) {
  const tracking = useFirstPaint();
  return (
    <Marker coordinate={{ latitude: home.la, longitude: home.lo }} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={tracking} zIndex={1} accessibilityLabel="You">
      <View style={styles.meRing}><View style={[styles.meDot, { backgroundColor: ME_BLUE }]} /></View>
    </Marker>
  );
}

/** ● Cheapest third  ● Old: what the tag colours mean */
export function MapLegend() {
  const c = useTheme();
  return (
    <View
      style={styles.legend}
      accessible
      accessibilityLabel="Price colours: green is the cheapest third of the stations in view, grey a price over 7 days old">
      <View style={styles.legendItem}>
        <View style={[styles.legendDot, { backgroundColor: tierColors(c, 'low').bg }]} />
        <Text style={[styles.legendText, { color: c.muted }]}>Cheapest third in view</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendDot, { backgroundColor: c.calmStrong }]} />
        <Text style={[styles.legendText, { color: c.muted }]}>Old</Text>
      </View>
    </View>
  );
}

/** The tapped station, over the bottom of the map like the app's sheets: the name and where it is, the price and its
 *  gap to the median, the when-to-fill call and the 7-day forecast, then Directions, Filled up and Pin. The full
 *  forecast is on the station page.
 *  The name has the card's whole width (two lines) and the price a row of its own, upright and sideways alike: beside
 *  the name, "U91 179.5 −12.4c vs Sydney median" left it "U-GO C…" (user feedback 2026-12-14). */
function StationCard({
  r, pinned, cheapest, median, onClose, bottom, maxH, onHeight, inline = false, onFill, note, onNoteDone, onNoteUndone,
}: {
  r: StationRow; pinned: boolean; cheapest: boolean; median: number | undefined; onClose: () => void; bottom: number; onHeight: (h: number) => void;
  /** Over the map: the tallest the card gets (large text). Its details scroll; the buttons stay at the bottom. */
  maxH?: number;
  /** In the side panel (a phone on its side): a plain card in the column */
  inline?: boolean;
  /** "Filled up": the fill sheet and its note live in StationMap, so turning the phone (the card moves between the map
   *  and the panel, and remounts) doesn't close a half-typed fill or drop the Undo */
  onFill: () => void;
  note: FillNoteData | null;
  onNoteDone: () => void;
  onNoteUndone: () => void;
}) {
  const c = useTheme();
  const s = useSettings();
  const fuel = shortFuel(s.fuel);
  usePins();   // re-render when this station is pinned or unpinned from the card
  const [, , code, label, , fc7] = r.adv;
  const name = stationName(r.n);
  // to the station's own market (lib/market.ts): `median` (Sydney's) in Sydney, its region's outside it
  const mkt = marketFor(r, useSettings().fuel, median, useStations().data?.regions);
  const gap = mkt ? r.price - mkt.med : null;
  const stale = isStale(r.age, r.out);
  const held = isHeld(r.age, r.out);   // outside Sydney, 8 to 20 days: still current there
  const asof = useStations().data?.asof;
  const fcDelta = fc7 != null ? fc7 - r.pump : null;
  const pin = () => {
    if (!togglePin(r.id)) notify(PINS_FULL);
  };
  const priceBlock = (
    <View style={styles.cardPriceRow}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
        <T kind="small" style={{ fontWeight: '700' }}>{fuel}</T>
        <T kind="bignum">{r.price.toFixed(1)}</T>
      </View>
      {gap != null ? (
        <T kind="small" color={gap < -0.05 ? c.cheap : gap > 0.05 ? c.dear : c.muted} style={{ fontWeight: '600', flexShrink: 1 }}>
          {Math.abs(gap) < 0.05 ? 'at median' : `${gap < 0 ? '−' : '+'}${Math.abs(gap).toFixed(1)}c vs ${mkt!.name} median`}
        </T>
      ) : null}
    </View>
  );

  return (
    <View
      onLayout={(e) => onHeight(Math.round(e.nativeEvent.layout.height))}
      style={inline
        ? [styles.cardInline, { backgroundColor: c.surface, borderColor: c.line }]
        : [styles.card, { backgroundColor: c.surface, borderColor: c.line, paddingBottom: Spacing.four + bottom, maxHeight: maxH }]}>
      <Body inline={inline}>
      <View style={styles.cardHead}>
        <Pressable
          onPress={() => openStation(r.id, 'map')}
          accessibilityRole="button"
          accessibilityLabel={`${name}, ${fuel} ${r.price.toFixed(1)} cents${r.off ? ` with your ${offText(r.off)} off` : ''}, ${label}`}
          accessibilityHint="Opens the station’s prices and forecast"
          style={{ flex: 1, gap: 2 }}>
          <T style={{ fontWeight: '700', fontSize: 16 }} color={c.fg} numberOfLines={3}>{name}</T>
          <T kind="small" color={stale ? c.up : undefined}>
            {stale ? updatedText(r.age) : held ? unchangedText(r.age!, asof) : `${brandSuburb(name, r.b, r.s)}${r.d != null ? ` · ${r.d.toFixed(1)}\u00a0km` : ''}${r.m ? ' · Members' : ''}`}
          </T>
        </Pressable>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} style={styles.cardClose}>
          <T color={c.muted} style={{ fontSize: 18 }}>✕</T>
        </Pressable>
      </View>
      {priceBlock}

      <View style={styles.cardChips}>
        {cheapest ? (
          <View style={[styles.cardBest, { backgroundColor: tierColors(c, 'low').bg }]}>
            <Text style={{ color: tierColors(c, 'low').fg, fontSize: 12, fontWeight: '700' }}>Cheapest in view</Text>
          </View>
        ) : null}
        <Badge tone={ADVICE_TONE[code] ?? 'calm'}>{label}</Badge>
        {r.off ? <OffTag off={r.off} /> : null}
        {fcDelta != null ? (
          <T kind="small" color={c.fg2} style={{ flexShrink: 1 }}>
            7 days: ~{fc7!.toFixed(1)}{Math.abs(fcDelta) >= 0.5 ? ` (${fcDelta > 0 ? '+' : '−'}${Math.abs(fcDelta).toFixed(1)}c)` : ''}
          </T>
        ) : null}
      </View>

      </Body>

      {/* One row when the three fit whole; otherwise Directions on a row of its own (the side panel, larger text) */}
      <ActionRow labels={['Directions', 'Filled up', 'Unpin']} fontSize={14} primary={<CardButton label="Directions" onPress={() => openInMaps(r.la, r.lo, name)} c={c} primary icon={<MapPinIcon color={c.onBrand} size={18} />} />}>
        {/* Log a fill from the map, where people are at the pump (2026-11-24); the name above opens the station page */}
        <CardButton label="Filled up" onPress={onFill} c={c} icon={<PumpIcon color={c.fg} size={16} />} />
        <CardButton label={pinned ? 'Unpin' : 'Pin'} onPress={pin} c={c} icon={<PinIcon filled={!pinned} color={c.fg} size={16} />} />
      </ActionRow>
      {note ? <FillNote key={note.fill?.id ?? note.text} note={note} onDone={onNoteDone} onUndone={onNoteUndone} /> : null}
    </View>
  );
}

/** The card's details: in the side panel, plain (the panel scrolls); over the map, a scroll view that gives way first
 *  when the card reaches its `maxH` (large text), so the buttons under it stay on screen */
function Body({ inline, children }: { inline: boolean; children: ReactNode }) {
  if (inline) return <View style={styles.cardBody}>{children}</View>;
  return (
    <ScrollView style={{ flexShrink: 1, flexGrow: 0 }} contentContainerStyle={styles.cardBody} bounces={false} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

function CardButton({ label, onPress, c, primary, icon }: { label: string; onPress: () => void; c: Palette; primary?: boolean; icon?: ReactNode }) {
  const onTextLayout = useActionLabel();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.cardBtn, ACTION_BTN,
        { backgroundColor: primary ? c.brand : c.surface, borderColor: primary ? c.brand : c.line, opacity: pressed ? 0.7 : 1 },
      ]}>
      {icon}
      <Text onTextLayout={onTextLayout} style={{ color: primary ? c.onBrand : c.fg, fontWeight: '700', fontSize: 14, textAlign: 'center', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}

// ---- Google map styles (Android). Business places are hidden so Google's own petrol-station icons don't sit under
// the price tags; the dark one follows the app's dark palette.
/** "You are here" stays the blue every maps app uses; it is a convention, not a brand colour. */
const ME_BLUE = '#2a78d6';

const LIGHT_STYLE: MapStyleElement[] = [
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', elementType: 'labels.icon', stylers: [{ saturation: -60 }, { lightness: 20 }] },
];

const DARK_STYLE: MapStyleElement[] = [
  { elementType: 'geometry', stylers: [{ color: '#1b1e22' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8b9197' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#121417' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#2a2e33' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#20242a' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1a2a22' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c3137' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212529' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3a4047' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#a6abb0' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#262a30' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1a26' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#4e6d8c' }] },
];

const styles = StyleSheet.create({
  tagWrap: { alignItems: 'center', padding: 2 },
  tag: { borderRadius: 10, overflow: 'hidden', minWidth: 62, alignItems: 'stretch' },
  tagPrice: { paddingHorizontal: 8, paddingVertical: 3, alignItems: 'center' },
  tagNoFuel: { fontSize: 12, fontWeight: '800' },
  tagPriceText: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  tagBrand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 2 },
  tagBrandText: { fontSize: 10, fontWeight: '700', maxWidth: 76 },
  tagPoint: {
    width: 0, height: 0, marginTop: -1,
    borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 7, borderLeftColor: 'transparent', borderRightColor: 'transparent',
  },
  tagBestText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  tagPriceBest: { fontSize: 18 },
  clusterWrap: { padding: 2 },
  cluster: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 26, paddingLeft: 8, paddingRight: 3, borderRadius: 13, borderWidth: 1 },
  clusterFromText: { fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
  clusterCount: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center' },
  clusterText: { fontWeight: '800', fontSize: 11, fontVariant: ['tabular-nums'] },
  meRing: { width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(42,120,214,0.25)', alignItems: 'center', justifyContent: 'center' },
  meDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#ffffff' },
  info: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: Spacing.three, rowGap: Spacing.one,
    paddingHorizontal: Spacing.four, paddingBottom: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bottom: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  roundBtn: {
    position: 'absolute', top: Spacing.three, right: Spacing.four,
    width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  bestBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 48, paddingVertical: 6, paddingLeft: 6, paddingRight: Spacing.three,
    borderRadius: Radius.card, borderWidth: 1,
  },
  // Over the map, beside the locate button, the same height
  bestFloat: {
    position: 'absolute', top: Spacing.three, left: Spacing.four,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  // In the side panel: a card in the column, no shadow
  bestInline: { borderWidth: StyleSheet.hairlineWidth },
  // The side panel (a phone on its side): a fixed-width column down the left of the map
  panel: { flexGrow: 0, flexShrink: 0, borderRightWidth: StyleSheet.hairlineWidth },
  bestPrice: { borderRadius: 10, paddingHorizontal: 10, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  bestPriceText: { fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
  bestLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6 },
  bestName: { fontSize: 14, fontWeight: '700' },
  cardBest: { borderRadius: Radius.chip, paddingVertical: 3, paddingHorizontal: 9 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 11, rowGap: 2 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendText: { fontSize: 11, fontWeight: '700' },
  legendDot: { width: 9, height: 9, borderRadius: 5 },
  // Over the bottom of the map like the app's sheets (ui.tsx Sheet); the map's bottom padding follows its height
  card: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    borderTopLeftRadius: Radius.card, borderTopRightRadius: Radius.card, borderTopWidth: StyleSheet.hairlineWidth,
    padding: Spacing.four, gap: Spacing.three,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: -2 }, elevation: 12,
  },
  cardInline: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.card, padding: Spacing.four, gap: Spacing.three },
  cardBody: { gap: Spacing.three },
  cardPriceRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: Spacing.three },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.three },
  cardClose: { paddingLeft: Spacing.one, paddingTop: 2 },
  cardChips: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.two },
  cardBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderRadius: Radius.chip, minHeight: 44, paddingVertical: 6 },
});
