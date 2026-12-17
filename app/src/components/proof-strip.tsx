// The evidence that Bowser is worth it, as tappable tiles on Today: your savings under the verdict (once you've logged a
// fill; opens /savings), and what following its calls was worth at the foot of the page (opens /track).
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useHistory, useTrack } from '@/lib/api';
import { useFills } from '@/lib/fills';
import { useSettings } from '@/lib/settings';
import { habitText, headline, worth } from '@/lib/track';
import { money, roundCents, summarise } from '@/lib/savings';

/** Your savings, under Today's verdict, once you've logged a fill */
export function SavingsStrip() {
  const fills = useFills();
  const hq = useHistory();
  const sum = useMemo(() => (fills.length ? summarise(fills, hq.data) : null), [fills, hq.data]);
  if (!sum) return null;
  const saved = roundCents(sum.total);
  return (
    <View style={styles.strip}>
      <Tile
        eyebrow={saved > 0 ? 'You saved' : 'Your fills'}
        big={money(sum.total)}
        tone={saved > 0 ? 'cheap' : saved < 0 ? 'dear' : 'flat'}
        sub={`${sum.n} fill${sum.n === 1 ? '' : 's'}`}
        a11y={`${saved > 0 ? 'You saved' : 'Your fills, against the Sydney median'}: ${money(sum.total)} over ${sum.n} fill${sum.n === 1 ? '' : 's'}. Opens your savings`}
        onPress={() => router.push('/savings')}
      />
    </View>
  );
}

/** What following Bowser’s calls saved on your tank against filling up the day you check, at the foot of Today (your
 *  stations come first): always the replay's past year (lib/track.ts headline), never the live calls, which the Track
 *  record screen quotes second. How often the calls were right, beside always giving the same call, when the dollars are
 *  too small to lead with or a track.json has none. */
export function TrackStrip({ sydney = false }: { sydney?: boolean }) {
  // sydney: under the "No forecast here" card (an area outside Sydney), the record says whose calls it is (QA 2026-12-18)
  const whose = sydney ? 'Sydney’s' : 'the';
  const tq = useTrack();
  const { fuel, tankL } = useSettings();
  const h = tq.data ? headline(tq.data, fuel) : null;
  if (!h) return null;
  const w = worth(h.save, tankL);
  const vs = h.lift ? `, ${habitText(h.lift)}` : '';
  if (w) {
    const verb = w.saved ? 'saved' : 'cost';
    return (
      <View style={styles.strip}>
        <Tile
          eyebrow={`Following ${whose} calls ${verb}`}
          big={`${w.amount} a tank`}
          tone={w.saved ? 'cheap' : 'dear'}
          sub={h.sub}
          a11y={`Following Bowser’s ${sydney ? 'Sydney ' : ''}calls ${verb} about ${w.amount} a tank on average against filling up the day you check, replayed over ${h.period}. Right ${h.pct}% of the time${vs}. Opens the track record`}
          onPress={() => router.push('/track')}
        />
      </View>
    );
  }
  return (
    <View style={styles.strip}>
      <Tile
        eyebrow={sydney ? 'Sydney’s calls right' : 'Calls right'}
        big={`${h.pct}%`}
        tone="flat"
        sub={h.lift ? `${h.sub} (always “${h.lift.rule}”: ${h.lift.basePct}%)` : h.sub}
        a11y={`Bowser’s ${sydney ? 'Sydney ' : ''}calls: right ${h.pct}% of the time${vs}, replayed over ${h.period}. Opens the track record`}
        onPress={() => router.push('/track')}
      />
    </View>
  );
}

export function Tile({
  eyebrow, big, sub, tone, a11y, onPress,
}: { eyebrow: string; big: string; sub: string; tone: 'cheap' | 'dear' | 'flat'; a11y: string; onPress: () => void }) {
  const c = useTheme();
  const color = tone === 'cheap' ? c.cheap : tone === 'dear' ? c.dear : c.fg;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={({ pressed }) => [styles.tile, { backgroundColor: c.surface, borderColor: c.line, opacity: pressed ? 0.75 : 1 }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <T kind="eyebrow" numberOfLines={1}>{eyebrow}</T>
        <T kind="bignum" color={color} numberOfLines={1}>{big}</T>
        <T kind="small" numberOfLines={2}>{sub}</T>
      </View>
      <T color={c.muted} style={{ fontSize: 22 }}>›</T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', gap: Spacing.three },
  tile: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.card, padding: Spacing.four },
});
