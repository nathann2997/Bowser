import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, T } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { track } from '@/lib/analytics';
import { FILTER_DEFAULTS } from '@/lib/filters';
import { stationName } from '@/lib/format';
import type { Place } from '@/lib/geo';
import { getSettings, setSettings, useSettings } from '@/lib/settings';
import type { Station } from '@/lib/types';
import { widerOf, widerText, type Wider } from '@/lib/wider';

// "Cheaper just outside 5 km" (lib/wider.ts; user feedback by email, 2026-12-17): one button that widens the radius,
// drawn like the map's "Cheapest in view" bar (station-map.tsx bestBar), so a price the map named looks the same here.
// Dashed: the station is outside the list. Same copy as the site (template.html widerNode).

/** Widen to `w.to`: the radius every list shares (Stations, Today, the widget), saved like the radius chips. Logged as
 *  its own event, not settings.changed (as filters.reset). No station, price or place is sent. */
export function widen(w: Wider, source: 'list' | 'today') {
  setSettings({ radiusKm: w.to }, { silent: true });
  track('stations.radius_widened', { from: w.from, to: w.to, empty: w.empty, source });
  // The bar is redrawn one step further out, or goes: say what changed rather than leave TalkBack on nothing
  // the station leads only when the list is cheapest first (an empty list sorted by Nearest still offers the bar)
  AccessibilityInfo.announceForAccessibility(`Now within ${w.to} km.${getSettings().sort === 'distance' ? '' : ` ${stationName(w.row.n)} first.`}`);
}

export function WiderBar({ w, onPress }: { w: Wider; onPress: () => void }) {
  const c = useTheme();
  const t = widerText(w);
  // The map's green for the cheapest price: white on the light theme's deep green, ink on the dark theme's bright one
  const on = c.bg === Colors.dark.bg ? c.onChip : '#ffffff';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t.a11y}
      style={({ pressed }) => [styles.bar, { backgroundColor: c.surface, borderColor: c.calmStrong, opacity: pressed ? 0.7 : 1 }]}>
      <View style={[styles.price, { backgroundColor: c.cheap }]}>
        <Text style={[styles.priceText, { color: on }]} maxFontSizeMultiplier={1.5}>{t.price}</Text>
      </View>
      {/* Three lines, not the map bar's "name · distance" row: at 320 dp and large text that row left the name a few dp
          (Yoga sim, 2026-12-18). The name has its own line and is cut first; the distance leads the action line, which
          wraps as one text, so it always shows. */}
      <View style={{ flex: 1 }}>
        <T kind="eyebrow">{t.lead}</T>
        <T color={c.fg} style={styles.name} numberOfLines={1}>{t.name}</T>
        <T kind="small">
          <T kind="small" color={c.fg2}>{`${t.dist} km · `}</T>
          <T kind="small" color={c.link} style={{ fontWeight: '700' }}>{`${t.action} ›`}</T>
        </T>
      </View>
    </Pressable>
  );
}

/** Today's "Cheapest near you" when nothing fresh is within the radius: the first wider radius with a price, in one tap.
 *  Today's own scope (fresh prices, members, discounts; no Stations filters), so the station it names leads Today's
 *  list once widened. */
export function NoRecentPrices({ stations, home }: { stations: Station[]; home: Place }) {
  const s = useSettings();
  const w = widerOf(stations, s.fuel, home, { ...FILTER_DEFAULTS, radiusKm: s.radiusKm, members: s.members }, { discounts: s.discounts });
  return (
    <Card style={{ gap: Spacing.three }}>
      <T>No recent prices within {s.radiusKm} km.</T>
      {w ? <WiderBar w={w} onPress={() => widen(w, 'today')} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 48, paddingVertical: 7, paddingLeft: 7, paddingRight: Spacing.three,
    borderRadius: Radius.input, borderWidth: 1, borderStyle: 'dashed',
  },
  price: { borderRadius: 10, paddingHorizontal: 10, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  priceText: { fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
  name: { fontSize: 15, lineHeight: 21, fontWeight: '700' },
});
