import type { Fuel } from './types';

export const FUELS: [Fuel, string][] = [
  ['U91', 'Unleaded 91'],
  ['E10', 'E10'],
  ['P95', 'Premium 95'],
  ['P98', 'Premium 98'],
  ['DL', 'Diesel'],
  ['PDL', 'Premium Diesel'],   // its own fuel since 2026-12; capital D as on station boards and FuelCheck (owner, 2026-12-10) (lib/diesel.ts); before, it was shown under Diesel
];

export const fuelName = (f: Fuel) => FUELS.find((x) => x[0] === f)![1];
/** The short name, as on the header chip and the map: U91, E10, P95, P98, Diesel, Premium Diesel (not PDL: a code few drivers know) */
export const shortFuel = (f: Fuel) => (f === 'DL' ? 'Diesel' : f === 'PDL' ? 'Premium Diesel' : f);
/** The fuel bar's and the settings picker's options: every fuel, in the usual order, by its short name. Premium diesel is
 *  a segment of its own (2026-12-10), not a Regular / Premium switch under Diesel. */
export const BAR_FUELS: readonly (readonly [Fuel, string])[] = FUELS.map(([f]) => [f, shortFuel(f)] as const);
/** Whether a full-width segmented control (ui.tsx Segmented `fill`) fits its labels on one row `width` dp wide. Each
 *  segment needs its longest word (a two-word name may wrap onto two lines) at about 8 dp a character at 14 sp, a bit
 *  over Roboto's average, plus 12 dp of padding, and at least 44 dp; then the control's padding and gaps, and 6 dp to
 *  spare. Font scale as the bar caps it (1.2). The six fuels: one row on a 360 dp phone at normal text size (328 dp of
 *  bar), two rows in a card on one (296 dp) or with larger text. */
/** Where a label may break: ordinary spaces, not no-break ones ("40\u00a0L" is one word; `\s` would split it) */
const BREAKS = /[ \t\n]+/;

export function segmentsFit(labels: readonly string[], width: number, fontScale = 1): boolean {
  const s = Math.min(fontScale, 1.2);
  const word = (l: string) => Math.max(...l.split(BREAKS).map((w) => w.length));
  const need = labels.reduce((t, l) => t + Math.max(44, word(l) * 8 * s + 12), 0) + 6 + 2 * (labels.length - 1) + 6;
  return width >= need;
}

/** Whether a label laid out as `lines` (a Text's onTextLayout) was broken inside a word ("Premiu" / "m Diesel") or cut
 *  short with an ellipsis: then the control needs more room for it (ui.tsx Segmented) */
export function splitsAWord(lines: readonly string[], label: string): boolean {
  const words = new Set(label.split(BREAKS).filter(Boolean));
  return lines.some((l) => l.trim().split(BREAKS).some((w) => w !== '' && !words.has(w)));
}

/** Signed number, e.g. +1.2 / -0.4 / 0.0 */
export const fmt = (v: number, d = 1) => (v > 0 ? '+' : '') + v.toFixed(d);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-10-21" -> "21 Oct 2026" (dates are Sydney calendar days; never shifted by device timezone) */
export function nice(s: string, withYear = true) {
  const [y, m, d] = s.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}${withYear ? ` ${y}` : ''}`;
}

export const dayMs = 864e5;
const utc = (s: string) => Date.parse(`${s}T00:00:00Z`);

/** ISO date k days after s */
export const addDays = (s: string, k: number) => new Date(utc(s) + k * dayMs).toISOString().slice(0, 10);

export const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / dayMs);

/** Today's date in Sydney as YYYY-MM-DD */
export function sydneyToday(now = new Date()) {
  // formatToParts, not format(): the en-CA string shape depends on the device's ICU data
  const parts = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

const SYD_TIME = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', hour: 'numeric', minute: '2-digit', hour12: true });
const SYD_DAY = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Sydney', weekday: 'short' });

/** "9:13 am" in Sydney time (formatToParts: the joined string's spacing and case vary by device ICU data) */
export function sydneyTime(d: Date) {
  const parts = SYD_TIME.formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type.toLowerCase() === t)?.value ?? '';
  const [h, m, ap] = [get('hour'), get('minute'), get('dayperiod')];
  if (!h || !m || !ap) return SYD_TIME.format(d);   // an engine without these parts: its own string
  return `${Number(h)}:${m} ${ap.toLowerCase().replace(/\./g, '')}`;
}

/**
 * When the published data was last refreshed (the API's `generated_at`), in Sydney time: "Refreshed 10:13 am",
 * "Refreshed yesterday, 9:13 pm", "Refreshed Tue 20 Oct, 9:13 pm". '' when unknown (an API file from before 0.6.0).
 */
export function refreshedText(iso: string | null | undefined, now = new Date()): string {
  const t = iso ? new Date(iso) : null;
  if (!t || Number.isNaN(t.getTime())) return '';
  const day = sydneyToday(t), today = sydneyToday(now);
  const time = sydneyTime(t).replace(' ', '\u00a0');   // a no-break space: "pm" never ends up alone on a line under a header
  if (day >= today) return `Refreshed ${time}`;   // today (or a clock a little behind the server's)
  if (day === addDays(today, -1)) return `Refreshed yesterday, ${time}`;
  return `Refreshed ${SYD_DAY.format(t)} ${nice(day, false)}, ${time}`;
}

export function updatedText(age: number | null) {
  if (age == null) return '';
  if (age === 0) return 'Updated today';
  if (age === 1) return 'Updated 1 day ago';
  return `Updated ${age} days ago`;
}

/** A price outside Sydney that is over a week old but still current there (filters.ts isHeld): "Unchanged since 12 Nov",
 *  from the stations file's date (`asof`) less the age, never the phone's clock, so a cached file still dates it right.
 *  "Unchanged for 12 days" when the file has no date. */
export function unchangedText(age: number, asof?: string | null) {
  if (asof && /^\d{4}-\d{2}-\d{2}$/.test(asof)) return `Unchanged since ${nice(addDays(asof, -age), false)}`;
  return `Unchanged for ${age} day${age === 1 ? '' : 's'}`;
}

/** Words kept in capitals when an ALL-CAPS station name is title-cased */
const ACRONYMS = new Set(['BP', 'EG', 'APW', 'NRMA', 'NSW', 'LPG', 'RD', 'ST', 'MT', 'CVRO', 'IGA', 'U-GO']);

/** A station's display name: no "(members only)" tag, single spaces, and ALL-CAPS names ("SHELL NORTH ROCKS") in
 *  title case, keeping known acronyms (BP, EG, APW…). Names with any lower case are left as written. */
export function stationName(n: string): string {
  const name = n.replace(/\s*\(members only\)/i, '').replace(/\s+/g, ' ').trim();
  if (/[a-z]/.test(name) || !/[A-Z]{4}/.test(name)) return name;
  return name
    .split(' ')
    .map((w) =>
      ACRONYMS.has(w)
        ? w
        : w
            .toLowerCase()
            .replace(/(^|[-(])([a-z])/g, (_, p: string, ch: string) => p + ch.toUpperCase())
            // after an apostrophe only in O'Connell-style names, not "Yogi's"
            .replace(/^([A-Z]['’])([a-z])/, (_, p: string, ch: string) => p + ch.toUpperCase()),
    )
    .join(' ');
}

/** "Brand · Suburb", without the brand when the station's name already contains it as whole words
 *  ("Enhance Merrylands", "Shell Reddy Express Parklea"). */
export function brandSuburb(name: string, brand: string, suburb: string): string {
  const esc = brand.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  return esc && new RegExp(`(^|\\W)${esc}(\\W|$)`, 'i').test(name) ? suburb : `${brand} · ${suburb}`;
}
