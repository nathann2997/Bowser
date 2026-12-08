// Shapes of the static API published by the daily GitHub Actions run (sydney/pipeline/export_api.py).

// PDL (premium diesel, its own fuel since 2026-12): a station-level fuel. Sydney-level data (forecast `live`, history,
// track record, backtest) has no PDL; lib/diesel.ts marketFuel() reads diesel's there. Its Sydney median is Stations.sydney.
export type Fuel = 'U91' | 'E10' | 'P95' | 'P98' | 'DL' | 'PDL';
/** A fuel Sydney's forecast, history and track record cover: every fuel but PDL */
export type MarketFuel = Exclude<Fuel, 'PDL'>;

export type Meta = {
  schema: number;
  generated_at: string;
  license?: { name: string; url: string; attribution: string; excluded: string; sources: { name: string; publisher: string; terms: string; url: string }[] };
  asof: string;
  stations_asof: string;
  tgp_last: string | null;
  fred_last: string | null;     // Brent and AUD/USD (EIA and RBA since 0.6.0; the key keeps its FRED-era name)
  history_last: string | null;
  live_model: string | null;
  snapshot_days: number | null;
  warnings: string[];
  files: Record<string, number>;
};

/** Added to every API file by export_api.py from 0.6.0 (absent in older files): when it was built, UTC ISO time */
export type Stamp = { generated_at?: string; attribution?: string; license_note?: string };

export type VerdictCls = 'up' | 'down' | 'flat';

export type LiveRow = {
  fuel: Fuel;
  now: number;
  p10: number;
  p90: number;
  tgp: number;
  margin: number;
  d1: number; lo1: number; hi1: number;
  d3: number; lo3: number; hi3: number;
  d7: number; lo7: number; hi7: number;
  d14: number; lo14: number; hi14: number;
  p_jump7: number;
  verdict: { cls: VerdictCls; head: string };
};

export type Ctx = {
  asof: string;
  tgp_last: string | null;
  fred_last: string | null;
  brent_aud: number | null;
  brent_usd: number | null;
  audusd: number | null;
  history_last: string | null;
  live_model: string | null;
  snapshot_days: number | null;
};

export type Stats = {
  cycles_by_year: { year: number | null; n: number | null; gap: number | null; amp: number | null }[];
  cycle_gap_calm: number | null;
  cycle_amp_calm: number | null;
  last_restore: string | null;
  dow: (number | null)[];
  shop_around: number | null;
  p98_prem: number | null;
  p95_prem?: number | null;      // added 2026-10 with P95
  e10_disc: number | null;
  dl_gap_now: number | null;
  dl_gap_2019_25: number | null;
  margin_now: number | null;
  margin_typ: number | null;
  low_2019: number | null;
  high_all: number | null;
  high_date: string | null;
};

export type BacktestRow = Record<string, number> & { naive: number; naive_shock: number; model_shock: number; dir: number };

export type Backtest = {
  summary: Record<string, BacktestRow>;   // key "U91|7"
  auc: Partial<Record<Fuel, number>>;
  prod: string;                            // key into BacktestRow for the production model's MAE
  test_from: string;
  test_to: string;
  bt7: { dates: string[]; actual: number[]; pred: number[] };
};

export type Forecast = Stamp & {
  schema: number;
  asof: string;
  live: LiveRow[];
  ctx: Ctx;
  stats: Stats;
  brands: { brand: string; n: number; prem: number }[];
  bt: Backtest;
};

// 'na' (2026-11-13): a station outside Sydney, where there is no forecast: its price only
export type AdviceCode = 'now' | 'by' | 'ok' | 'wait' | 'hi' | 'any' | 'chk' | 'na';
// [price c/L, days since update, advice code, advice label, advice reason]
export type StationPrice = [number, number | null, AdviceCode, string, string, number?];   // [5]: 7-day forecast price c/L (fc.now + fc.d7), absent if the station files failed, and outside Sydney

export type Station = {
  id: string;     // NSW FuelCheck station code, stable across days (key for pins and station/{id}.json)
  n: string;      // name
  b: string;      // brand
  s: string;      // suburb
  pc: number;     // postcode
  la: number;
  lo: number;
  m: 0 | 1;       // members only
  out?: 1;        // outside Sydney (2026-11-13: the list covers NSW and the ACT): prices only, no forecast. Absent in Sydney
  st?: string;    // the state when it isn't NSW ('ACT'), from the address (2026-11-24). Absent for NSW and in older files
  rg?: string;    // outside Sydney: the region whose median it is compared with (Stations.regions; 2026-11-24). Absent with none
  p: Partial<Record<Fuel, StationPrice>>;
};

export type Suburb = { s: string; pc: number; la: number; lo: number; n: number };

export type Stations = Stamp & {
  schema: number;
  asof: string;
  stations: Station[];
  suburbs: Suburb[];
  regions?: Record<string, Region>;   // 2026-11-24; absent in older files
  sydney?: { PDL?: SydneyFuel };       // 2026-12: Sydney's median for a station-level fuel (pipeline build.py); absent in older files
};

/** Sydney's median for a fuel the forecast doesn't cover (PDL): every Sydney price in the day's snapshot, as the daily
 *  medians are made; `market` is the fuel whose forecast it follows */
export type SydneyFuel = { now: number; p10: number; p90: number; n: number; market: MarketFuel };

/** A regional centre's median for each fuel with 8+ current prices: [c/L, number of prices] (pipeline local_median.py) */
export type Region = { name: string; f: Partial<Record<Fuel, [number, number]>> };

export type Series = (number | null)[];

export type History = Stamp & {
  schema: number;
  start: string;
  hist: Partial<Record<Fuel, { med: Series; p10: Series; p90: Series }>>;   // Partial: P95 joined in 2026-10
  tgp: { ulp: Series; dl: Series };
};

// ---- station/{id}.json: one station's price history and its own forecast (the "ticker" page and the widget)
export type StationForecast = {
  now: number;                    // today's price at this station, c/L
  d1: number; lo1: number; hi1: number;     // expected change vs now (c/L) and 80% range, as LiveRow but for this station
  d3: number; lo3: number; hi3: number;
  d7: number; lo7: number; hi7: number;
  d14: number; lo14: number; hi14: number;
  rise: string | null;            // ISO date this station is likely to rise from (Sydney rise date shifted by its lag), null if none in 14 days
  adv: [AdviceCode, string, string];        // same advice as stations.json [code, label, reason]
};

export type StationProfile = {
  typ: Partial<Record<Fuel, number>>;       // typical premium vs the Sydney median, last 365 days (c/L, negative = cheaper)
  lag: number | null;             // median hours after a price-jump wave starts before this station hikes
  part: number | null;            // share of jump waves it joined (0..1; low = steady pricer)
  n: number;                      // waves observed
};

export type StationDetail = Stamp & {
  schema: number;
  asof: string;
  id: string;
  n: string; b: string; s: string; pc: number; la: number; lo: number; m: 0 | 1;
  out?: 1;                        // outside Sydney: `fc` is empty and `profile` null
  addr: string | null;
  start: string;                  // ISO date of hist[*][0]
  hist: Partial<Record<Fuel, Series>>;      // end-of-day price c/L per day from start to asof, null = not sold / unknown
  profile: StationProfile | null;
  fc: Partial<Record<Fuel, StationForecast>>;
  pd?: 1;                         // pipeline: premium diesel is the only diesel it lists today. Unused since the split (lib/diesel.ts drops it)
};

// ---- track.json: Bowser's daily calls and how they turned out (sydney/pipeline/track_api.py). Added in 0.7; an older
// API has no track.json (404), and the app then hides the track record.
export type CallStatus = 'right' | 'close' | 'wrong' | 'pending';

export type Call = {
  date: string;                   // Sydney day of the call (the first call of that day)
  fuel: Fuel;
  cls: VerdictCls;                // up = fill, down = wait, flat = no rush
  head: string;                   // the headline shown that day
  now: number;                    // Sydney median when the call was made, c/L
  move: number | null;            // average median over the days after so far, less `now` (null before any day is known)
  days: number;                   // finished days of the window known so far (today, a partial day, never counts)
  status: CallStatus;             // pending until the whole window has passed
};

export type Counts = { n: number; right: number; close: number; wrong: number };

// `gain` and `by` (and `base`, `recent`, `pending` below) were added on 2026-11-11; a track.json from before has none
export type Tally = Counts & {
  from: string | null; to: string | null;
  gain?: number | null;           // the same as `save` since 2026-11-20 (before: fill +move, wait −move, no rush 0, two baselines)
  save?: number | null;           // (from 2026-11-20) average saving against filling up the day you check, c/L: wait −move, else 0
  by?: Partial<Record<VerdictCls, Counts>>;   // the counts per call type
};

/** The best rule that never looks at the forecast (always fill / wait / no rush), and how many of the same days it got right.
 *  `save` (from 2026-11-20): what that rule saved, on Tally.save's scale */
export type Baseline = { cls: VerdictCls; right: number; save?: number };
/** gss (from 2026-11-20): Gerrity skill score of the calls, a pipeline check (not shown) */
export type TestedTally = Tally & { base?: Baseline; gss?: number | null };
export type ReplayTally = TestedTally & { recent?: TestedTally };   // recent: the last 365 days of the replay
export type LiveTally = Tally & { since: string | null; pending?: number };   // pending: calls not scored yet

export type Track = Stamp & {
  schema: number;
  asof: string;
  window: number;                 // days after a call that it's scored on (7)
  min_days: number;
  calls: Call[];                  // live calls, last 60 days, newest first
  live: Partial<Record<Fuel, LiveTally>>;
  replay: Partial<Record<Fuel, ReplayTally>> | null;   // the same rule replayed on the walk-forward backtest
};
