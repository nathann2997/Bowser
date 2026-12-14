import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type TextLayoutEvent,
  type TextProps,
  useWindowDimensions,
  type ViewStyle,
} from 'react-native';
import { RefreshControl as GHRefreshControl, ScrollView as GHScrollView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, segRadius, Spacing, type Palette } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { HttpError } from '@/lib/api';
import { track } from '@/lib/analytics';
import { BAR_FUELS, FUELS, fuelName, nice, segmentsFit, shortFuel, splitsAWord, sydneyToday } from '@/lib/format';
import type { Tone } from '@/lib/outlook';
import { getSettings, setSettings, useSettings } from '@/lib/settings';
import type { Fuel } from '@/lib/types';

/** Background, text and accent colour for a decision tone */
export function toneColors(c: Palette, tone: Tone) {
  return tone === 'act'
    ? { bg: c.actBg, fg: c.actFg, strong: c.actStrong }
    : tone === 'wait'
      ? { bg: c.waitBg, fg: c.waitFg, strong: c.waitStrong }
      : { bg: c.calmBg, fg: c.calmFg, strong: c.calmStrong };
}

/** Widest a column of text and cards gets (dp). On a tablet, a foldable or a phone on its side the content stays a
 *  readable column, centred, instead of stretching across the window (Play: large-screen support, 1.1.1). */
export const CONTENT_MAX = 640;

/** Scrolling screen with a title and the fuel chip (and the app wordmark above the title on Today). Android applies the bottom tab inset itself; we handle the top. */
export function Screen({
  title, subtitle, brand, children, onRefresh, refreshing = false, fuel = true, onBack, stack = !!onBack,
}: {
  title: string; subtitle?: string; brand?: ReactNode; children: ReactNode; onRefresh?: () => void; refreshing?: boolean; fuel?: boolean;
  onBack?: () => void;
  /** A stack screen (no tab bar below): pad for the system navigation bar on Android too */
  stack?: boolean;
}) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  // Android SDK 58 is edge-to-edge, so the window no longer resizes for the keyboard: pad for it here.
  // Gesture-handler's ScrollView, not react-native's: the station rows' swipe (station-row.tsx) is a gesture-handler
  // pan, which a react-native ScrollView can't cancel, so a scroll that drifted sideways turned into a swipe mid-way.
  // This one takes part in gesture arbitration: once it starts scrolling, it cancels the rows' pending swipes.
  // Its RefreshControl must come from gesture-handler too.
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.bg }} behavior="padding">
    <GHScrollView
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + Spacing.four,
        paddingBottom: Spacing.six + (stack ? insets.bottom : Platform.OS === 'ios' ? insets.bottom + 50 : 0),
        paddingHorizontal: Spacing.four,
        gap: Spacing.four,
        width: '100%',
        maxWidth: CONTENT_MAX + 2 * Spacing.four,
        alignSelf: 'center',
      }}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <GHRefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.muted} /> : undefined}>
      {/* The fuel chip sits beside the title only: beside the whole block it squeezed the subtitle ("Refreshed 2:15 / pm") */}
      <View style={{ gap: 2 }}>
        {onBack ? (
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={12} style={styles.back}>
            <Text style={{ color: c.fg, fontSize: 26, lineHeight: 28 }}>‹</Text>
          </Pressable>
        ) : null}
        {brand ? <View style={{ marginBottom: Spacing.two }}>{brand}</View> : null}
        {subtitle ? <T kind="small">{subtitle}</T> : null}
        <View style={styles.header}>
          <T kind="title" style={{ flex: 1 }}>{title}</T>
          {fuel ? <FuelChip /> : null}
        </View>
      </View>
      {children}
    </GHScrollView>
    </KeyboardAvoidingView>
  );
}

type Kind = 'title' | 'h2' | 'body' | 'small' | 'eyebrow' | 'num' | 'bignum' | 'hero';
export function T({ kind = 'body', color, style, ...rest }: TextProps & { kind?: Kind; color?: string }) {
  const c = useTheme();
  const tab = { fontVariant: ['tabular-nums'] };
  const base = {
    title: { fontSize: 28, fontWeight: '800', color: c.fg, letterSpacing: -0.5 },
    h2: { fontSize: 18, fontWeight: '700', color: c.fg, letterSpacing: -0.2 },
    body: { fontSize: 15, lineHeight: 22, color: c.fg2 },
    small: { fontSize: 13, lineHeight: 18, color: c.muted },
    // A quiet sentence-case label (2026-11-24): no small caps with tracking, which read as template UI
    eyebrow: { fontSize: 13, fontWeight: '600', color: c.muted },
    num: { ...tab, fontSize: 15, fontWeight: '600', color: c.fg },
    bignum: { ...tab, fontSize: 24, fontWeight: '800', color: c.fg, letterSpacing: -0.3 },
    hero: { ...tab, fontSize: 30, lineHeight: 36, fontWeight: '800', color: c.fg, letterSpacing: -0.6 },
  }[kind] as object;
  return <Text style={[base, color ? { color } : null, style]} {...rest} />;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.line }, style]}>{children}</View>;
}

export function Section({
  title, action, children,
}: { title: string; action?: { label: string; onPress: () => void }; children: ReactNode }) {
  const c = useTheme();
  return (
    <View style={{ gap: Spacing.three }}>
      <View style={styles.sectionHead}>
        <T kind="h2" style={{ flexShrink: 1 }}>{title}</T>
        {action ? (
          <Pressable onPress={action.onPress} accessibilityRole="button" hitSlop={8}>
            <T kind="small" color={c.link} style={{ fontWeight: '700' }}>{action.label}</T>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function Segmented<K extends string>({
  options, value, onChange, fill = false, label,
}: {
  options: readonly (readonly [K, string])[]; value: K; onChange: (k: K) => void;
  /** Full width (the fuel bar). One row: each segment as wide as its name, the room left over shared out, and only a
   *  two-word name ("Premium Diesel") giving way, onto two lines; the one-word names (U91 … Diesel) never shrink.
   *  Where even that can't fit a name whole (a narrow window, large text or a big Display size: Android would break
   *  "Premiu / m Diesel", and only shrinks text past its line limit), two rows of three. Labels capped at 1.2x font. */
  fill?: boolean;
  label?: string;
}) {
  const c = useTheme();
  // fill: two rows when the names can't fit one row whole (from the measured width and the text size), or once a
  // segment's text breaks inside a word all the same (onTextLayout, the safety net); one row again when the width changes
  const { fontScale } = useWindowDimensions();
  const [rows, setRows] = useState({ w: 0, two: false });
  const two = fill && (rows.two || (rows.w > 0 && !segmentsFit(options.map((o) => o[1]), rows.w, fontScale)));
  return (
    <View
      onLayout={fill ? (e) => {
        const w = Math.round(e.nativeEvent.layout.width);
        // The first measurement isn't a change of width: keep a mid-word break onTextLayout caught before it (Fabric
        // sends that first, and won't send the same lines again)
        setRows((x) => (x.w === w ? x : { w, two: x.w === 0 && x.two }));
      } : undefined}
      style={[
        styles.seg, fill && (two ? styles.segTwoRows : styles.segFill), { backgroundColor: c.sunk },
        fill && rows.w === 0 && { opacity: 0 },   // hidden for the frame before it's measured: no squeezed row flashing up
      ]}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}>
      {options.map(([k, name]) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            hitSlop={{ top: 3, bottom: 3 }}   // with the control's 3 px padding: a 44 dp target
            style={[
              styles.segBtn,
              fill ? (two ? styles.segBtnThird : [styles.segBtnFill, { flexShrink: name.includes(' ') ? 1 : 0 }]) : styles.segBtnWrap,
              on && (fill ? { backgroundColor: c.brand, borderColor: c.brand } : { backgroundColor: c.raised, borderColor: c.raisedLine }),
            ]}>
            <Text
              onTextLayout={fill && !two ? (e) => {
                if (splitsAWord(e.nativeEvent.lines.map((l) => l.text), name)) setRows((x) => (x.two ? x : { ...x, two: true }));
              } : undefined}
              numberOfLines={fill ? 2 : undefined}
              maxFontSizeMultiplier={fill ? 1.2 : undefined}
              adjustsFontSizeToFit={fill}   // the last resort on a very narrow window: a little smaller rather than clipped
              minimumFontScale={0.85}
              style={[
                { color: on ? (fill ? c.onBrand : c.fg) : c.muted, fontWeight: on ? '700' : '600', fontSize: fill ? 14 : 13, textAlign: 'center' },
                fill && { lineHeight: 16 },   // two lines still fit the 38 dp segment
              ]}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Toggleable filter chip */
export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      hitSlop={{ top: 4, bottom: 4 }}   // 36 dp chip, 44 dp target (chip rows have an 8 dp gap)
      style={[styles.chip, { borderColor: on ? c.selLine : c.line, backgroundColor: on ? c.selBg : c.surface }]}>
      <Text style={{ color: on ? c.selFg : c.fg2, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

/** Small filled label in a decision tone. The call ("Fill by Thu 17 Dec") wraps rather than being cut short at large
 *  text; 11 dp corners keep one line a full pill and make two lines a neat rounded box. */
export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  const c = useTheme();
  const t = toneColors(c, tone);
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Text style={{ color: t.fg, fontSize: 12, fontWeight: '700', flexShrink: 1 }} numberOfLines={2}>{children}</Text>
    </View>
  );
}

export function Button({
  label, onPress, kind = 'primary', busy, disabled,
}: { label: string; onPress: () => void; kind?: 'primary' | 'secondary'; busy?: boolean; disabled?: boolean }) {
  const c = useTheme();
  const primary = kind === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={busy || disabled}
      accessibilityRole="button"
      accessibilityState={disabled ? { disabled: true } : undefined}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: primary ? c.brand : c.surface, borderColor: primary ? c.brand : c.line, opacity: disabled ? 0.4 : pressed || busy ? 0.7 : 1 },
      ]}>
      <Text style={{ color: primary ? c.onBrand : c.fg, fontWeight: '700', fontSize: 15, textAlign: 'center' }}>{busy ? 'Locating…' : label}</Text>
    </Pressable>
  );
}

/** About how wide an action button is (dp): its label at `fontSize` and the text size (0.5 em a character, Roboto
 *  Bold's average), plus up to 56 dp of icon, gap, padding and border. A wider font (Samsung's) can need more: then a
 *  label wraps in the one row and `useActionLabel` stacks it. */
export const actionWidth = (label: string, fontSize: number, fontScale: number) =>
  label.length * fontSize * 0.5 * Math.max(1, fontScale) + 56;

const ActionLines = createContext<((lines: number) => void) | null>(null);

/** For an ActionRow button's label: onTextLayout that tells the row when the label had to wrap, so it stacks */
export function useActionLabel() {
  const report = useContext(ActionLines);
  return report ? (e: TextLayoutEvent) => report(e.nativeEvent.lines.length) : undefined;
}

/** A primary action and its companions: the map card's Directions, Filled up and Pin; the station page's Map, Pin and
 *  Filled up. One row when every label fits whole; otherwise the primary on a row of its own and the rest sharing the
 *  next (a narrow phone, large text, the side panel). Buttons are sized by their label (`ACTION_BTN`) and grow to fill
 *  their row, so a label is never cut short or pushed into the border (user feedback 2026-12-14).
 *  The choice is made here, from the measured width and `labels` (the longest form of each, "Unpin" not "Pin", so
 *  pinning doesn't rearrange the row), not left to flexWrap: React Native lays out with Yoga's legacy errata, under
 *  which a wrapping row of growing buttons measured two rows tall even when it showed one (QA, 2026-12-14). If a label
 *  still wraps in the one row (a wider font), the row stacks. */
export function ActionRow({ labels, fontSize, primary, children }: {
  labels: readonly string[]; fontSize: number; primary: ReactNode; children: ReactNode;
}) {
  const { width: winW, fontScale } = useWindowDimensions();
  // `wrapped`: a label wrapped in the one row at this text size (`fs`), so the row stacks
  const [m, setM] = useState({ w: 0, wrapped: false, fs: fontScale });
  const need = labels.reduce((t, l) => t + actionWidth(l, fontSize, fontScale), 0) + Spacing.two * (labels.length - 1);
  const wrapped = m.wrapped && m.fs === fontScale;   // a new text size: try one row again
  // Before it's measured (hidden), a guess from the window less the usual 16 dp sides, so a card that shows one row
  // doesn't open a frame taller (stacked) and then shrink
  const one = !wrapped && need <= (m.w || winW - 2 * Spacing.four);
  const report = useCallback((lines: number) => {
    if (lines > 1) setM((x) => (x.wrapped && x.fs === fontScale ? x : { ...x, wrapped: true, fs: fontScale }));
  }, [fontScale]);
  return (
    <ActionLines.Provider value={one ? report : null}>
      <View
        onLayout={(e) => {
          const w = Math.round(e.nativeEvent.layout.width);
          // Fabric can send a label's wrap before the first width: keep it. Wider (the phone turned): try one row again.
          // Narrower keeps a wrap: a label that wrapped at this width wraps at a smaller one.
          setM((x) => (x.w === w ? x : x.w === 0 || w < x.w ? { ...x, w } : { w, wrapped: false, fs: fontScale }));
        }}
        style={[one ? styles.actionsOne : styles.actionsStack, m.w === 0 && { opacity: 0 }]}>
        {one ? (
          <>{primary}{children}</>
        ) : (
          <>
            <View style={styles.actionsOne}>{primary}</View>
            <View style={styles.actionsOne}>{children}</View>
          </>
        )}
      </View>
    </ActionLines.Provider>
  );
}
/** Layout for a button in an ActionRow: as wide as its icon and label, then growing to share the row. It may shrink, so
 *  a label too wide for the one row wraps (and the row stacks) instead of running past the card's edge. */
export const ACTION_BTN = { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', paddingHorizontal: 14 } as const;

/** Whether `count` cells, each about `each` dp wide at normal text size (they grow with it), fit one row of the
 *  measured width with `gap` between them. When they don't (a narrow phone, large text) the caller puts them two to a
 *  row, so a figure like "+10.2c" never breaks inside itself ("+10.2 / c", 2026-12-14). Pass `onLayout` to the row. */
export function useCellsFit(count: number, each: number, gap: number = Spacing.two) {
  const { fontScale } = useWindowDimensions();
  const [w, setW] = useState(0);
  const fits = w === 0 || w >= count * each * Math.max(1, fontScale) + (count - 1) * gap;
  return { fits, onLayout: (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width)) };
}

/** Collapsible block for the "why" and the details most people skip */
export function Disclosure({ title, children, open: initial = false }: { title: string; children: ReactNode; open?: boolean }) {
  const c = useTheme();
  const [open, setOpen] = useState(initial);
  return (
    <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.line, padding: 0 }]}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.discHead}>
        <T style={{ fontWeight: '700', flex: 1 }} color={c.fg}>{title}</T>
        <T color={c.muted}>{open ? '−' : '+'}</T>
      </Pressable>
      {open ? <View style={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.four, gap: Spacing.three }}>{children}</View> : null}
    </View>
  );
}

/** Bottom sheet over a scrim (the fuel picker, the station filters). Content always scrolls when it's taller than the
 *  sheet (a phone on its side is about 360 dp tall, less with the keyboard up); `footer` stays pinned. `scroll`: the
 *  roomier spacing of the long sheets. */
export function Sheet({
  title, visible, onClose, children, footer, scroll = false,
}: { title: string; visible: boolean; onClose: () => void; children: ReactNode; footer?: ReactNode; scroll?: boolean }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {/* Edge-to-edge (SDK 58): the window doesn't resize for the keyboard, so lift the sheet above it (the fill and
          discount sheets have inputs and a Save button at the bottom) */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      {/* Side insets: in landscape the camera cutout or the 3-button navigation bar is on the left or right */}
      <Pressable
        style={[styles.scrim, { paddingLeft: insets.left, paddingRight: insets.right }]}
        onPress={onClose}
        accessible={false}
        importantForAccessibility="no">
        <Pressable
          style={[styles.sheet, { backgroundColor: c.surface, paddingBottom: (footer ? Spacing.four : Spacing.six + Spacing.four) + insets.bottom }]}
          accessible={false}>
          <View style={styles.between}>
            <T kind="h2" style={{ flex: 1 }} accessibilityRole="header">{title}</T>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} style={styles.close}>
              <T color={c.muted} style={{ fontSize: 20 }}>✕</T>
            </Pressable>
          </View>
          <ScrollView
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ gap: scroll ? Spacing.five : Spacing.four, paddingBottom: scroll ? Spacing.two : 0 }}
            keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          {footer}
        </Pressable>
      </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** The fuel in use, shown on every screen; tap to switch */
export function FuelChip() {
  const c = useTheme();
  const { fuel } = useSettings();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Fuel: ${fuelName(fuel)}. Change fuel`}
        style={[styles.fuelChip, { backgroundColor: c.surface, borderColor: c.line }]}>
        {/* "Fuel:" so it reads as a control, not a tag (user feedback 2026-11: people missed how to change fuel) */}
        <Text style={{ color: c.fg, fontWeight: '700', fontSize: 14 }}>
          <Text style={{ color: c.muted, fontWeight: '600' }}>Fuel: </Text>{shortFuel(fuel)} ▾
        </Text>
      </Pressable>
      <Sheet title="Your fuel" visible={open} onClose={() => setOpen(false)}>
        <View style={{ gap: Spacing.two }}>
          {FUELS.map(([k, label]) => (
            <Pressable
              key={k}
              onPress={() => { changeFuel(k, 'header_chip'); setOpen(false); }}
              accessibilityRole="radio"
              accessibilityState={{ selected: k === fuel }}
              style={[styles.option, { borderColor: k === fuel ? c.brand : c.line, backgroundColor: k === fuel ? c.sunk : c.surface }]}>
              <T style={{ fontWeight: '700', flex: 1 }} color={c.fg}>{label}</T>
              {k === fuel ? <T color={c.fg}>✓</T> : null}
            </Pressable>
          ))}
        </View>
      </Sheet>
    </>
  );
}

// Every fuel is one tap, premium diesel included (owner, 2026-12-10: on 8 Dec it went behind a Regular / Premium
// switch that only showed once Diesel was picked, and a P98 driver never saw it). Six segments sized to their names:
// "Premium Diesel" is on one line from about 390 dp, on two on a 360 dp phone, and the bar takes two rows where even that
// won't fit (Segmented `fill`). BAR_FUELS: lib/format.ts

/** Set the fuel, and log where it was changed from: the fuel bar on the Stations tab was added because people
 *  missed the header chip (2026-11), and `source` shows which control people use. */
export function changeFuel(fuel: Fuel, source: string) {
  if (fuel === getSettings().fuel) return;
  setSettings({ fuel }, { silent: true });   // logged once, here, with its source (not again as settings.changed)
  track('fuel.changed', { fuel, source });
}

/** The fuel picker as a segmented control, for the settings screen */
export function FuelPicker({ source = 'settings' }: { source?: string }) {
  const { fuel } = useSettings();
  // The fuel bar's control: in a card (More, welcome) it takes two rows of three rather than leave Premium Diesel alone
  return <Segmented fill label="Fuel" options={BAR_FUELS} value={fuel} onChange={(f) => changeFuel(f, source)} />;
}

/** The Stations tab's fuel bar: one tap, full width, at the top of both the map and the list, so the fuel is in
 *  sight where people look first (the map) instead of behind a small chip in the corner */
export function FuelBar({ source, label = 'Fuel type' }: { source: string; label?: string }) {
  const { fuel } = useSettings();
  return <Segmented fill label={label} options={BAR_FUELS} value={fuel} onChange={(f) => changeFuel(f, source)} />;
}

/** What went wrong, for people: the technical message goes to analytics (data.fetch_failed), not the screen */
const errorText = (e: unknown) =>
  e instanceof Error && /app expects/.test(e.message)
    ? 'This version of Bowser can’t read today’s data. Update the app to keep getting prices.'
    : e instanceof HttpError && e.status >= 400
      ? 'Something went wrong on our end. Try again soon.'
      : 'Check your connection and try again.';

/** Loading / error placeholder while a query has no data yet */
export function Loading({ error, onRetry }: { error?: unknown; onRetry?: () => void }) {
  const c = useTheme();
  if (!error) return <ActivityIndicator style={{ marginTop: Spacing.six }} color={c.muted} />;
  return (
    <Card style={{ gap: Spacing.two }}>
      <T kind="h2">Couldn’t load prices</T>
      <T>{errorText(error)}</T>
      {onRetry ? (
        <Pressable onPress={onRetry} accessibilityRole="button">
          <T color={c.link} style={{ fontWeight: '700' }}>Try again</T>
        </Pressable>
      ) : null}
    </Card>
  );
}

/** Banner when the data on screen isn't today's (offline cache, or the daily run hasn't landed yet) */
export function StaleBanner({ asof }: { asof: string | undefined }) {
  const c = useTheme();
  if (!asof || asof === sydneyToday()) return null;
  return (
    <View style={[styles.banner, { backgroundColor: c.noteBg }]}>
      <T kind="small" color={c.noteFg}>
        Showing prices from {nice(asof)}. Today’s update hasn’t arrived yet.
      </T>
    </View>
  );
}

/** 38 dp segments in a 3 dp track: 19 and 22 dp corners (theme.ts segRadius) */
const SEG = segRadius(38, 3);

const styles = StyleSheet.create({
  between: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  header: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.three },
  back: { width: 44, height: 36, justifyContent: 'center', marginLeft: -Spacing.two, paddingLeft: Spacing.two },
  sectionHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: Spacing.two },
  card: { borderWidth: StyleSheet.hairlineWidth, borderRadius: Radius.card, padding: Spacing.four },
  seg: { flexDirection: 'row', flexWrap: 'wrap', borderRadius: SEG.track, padding: 3, gap: 2, alignSelf: 'flex-start' },
  segFill: { flexWrap: 'nowrap', alignSelf: 'stretch' },
  segBtnFill: { flexGrow: 1, flexBasis: 'auto', minWidth: 44, paddingHorizontal: 6, alignItems: 'center' },
  segTwoRows: { flexWrap: 'wrap', alignSelf: 'stretch' },
  segBtnThird: { flexGrow: 1, flexBasis: '30%', paddingHorizontal: 6, alignItems: 'center' },   // three to a row
  segBtn: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 12, borderRadius: SEG.seg, borderWidth: StyleSheet.hairlineWidth, borderColor: 'transparent' },
  // No flexGrow: under React Native's Yoga errata a growing segment stretched a one-row control to the full width
  segBtnWrap: { alignItems: 'center' },
  chip: { borderWidth: 1, borderRadius: Radius.chip, paddingHorizontal: 12, minHeight: 36, justifyContent: 'center' },
  badge: { borderRadius: 11, paddingVertical: 3, paddingHorizontal: 9, alignSelf: 'flex-start', maxWidth: '100%' },
  button: { borderWidth: 1, borderRadius: Radius.input, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  actionsOne: { flexDirection: 'row', gap: Spacing.two },
  actionsStack: { gap: Spacing.two },
  discHead: { flexDirection: 'row', alignItems: 'center', padding: Spacing.four, gap: Spacing.two },
  fuelChip: { borderWidth: 1, borderRadius: Radius.chip, paddingHorizontal: 14, paddingVertical: 8, marginBottom: 2 },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: Spacing.five, gap: Spacing.four, maxHeight: '90%', width: '100%', maxWidth: 640, alignSelf: 'center' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -Spacing.three },
  option: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: Radius.input, padding: Spacing.four },
  banner: { borderRadius: Radius.input, paddingVertical: Spacing.three, paddingHorizontal: Spacing.four },
});
