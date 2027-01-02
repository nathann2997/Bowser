import { useQuery } from '@tanstack/react-query';

import { unmergeDetail, unmergeStations } from './diesel';
import type { Forecast, History, Meta, StationDetail, Stations, Track } from './types';

// The API is on checkbowser.app. Up to 1.0.0 the app also carried the host's own address as a fallback; it was taken
// out on 2026-11-18 because the owner wants nothing in the app to point at the source code. apiFetch still tries
// several bases in order, should a second address ever be added. EXPO_PUBLIC_API_BASE points a build at another copy
// of the API instead.
const BASES = ['https://checkbowser.app/api/v1'];
export const API_BASES = process.env.EXPO_PUBLIC_API_BASE ? [process.env.EXPO_PUBLIC_API_BASE] : BASES;
/** The address for links people share and for labels; fetches go through apiFetch() */
export const API_BASE = API_BASES[0];

/**
 * A fetch over `bases`: the base that last answered OK is asked first; if it fails, the others are tried in order. With
 * none OK, the first HTTP response is returned (so a 404 still reads as a 404), or the first network error is thrown.
 */
export function baseFetcher(bases: readonly string[]) {
  let good = -1;   // the base that last answered OK, tried first
  const get = async (path: string, init?: RequestInit): Promise<Response> => {
    const order = good >= 0 ? [good, ...bases.map((_, i) => i).filter((i) => i !== good)] : bases.map((_, i) => i);
    let bad: Response | undefined;
    let err: unknown;
    for (const i of order) {
      try {
        const r = await fetch(`${bases[i]}/${path}`, init);
        if (r.ok) {
          good = i;
          return r;
        }
        bad ??= r;
      } catch (e) {
        err ??= e;
      }
    }
    if (bad) return bad;
    throw err;
  };
  return { get, reset: () => { good = -1; } };
}

const api = baseFetcher(API_BASES);
/** Test hook: forget which base answered */
export const resetApiBase = () => api.reset();

/** fetch() of an API file from whichever base serves it (baseFetcher) */
export const apiFetch = (path: string, init?: RequestInit): Promise<Response> => api.get(path, init);
const SCHEMA = 1;

/** A non-OK HTTP response; `status` lets callers treat a missing file (404) differently from a network error */
export class HttpError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}
export const isNotFound = (e: unknown) => e instanceof HttpError && e.status === 404;

/** Far above any real file (stations.json is under 1 MB): a bigger declared size isn't parsed */
export const MAX_JSON_BYTES = 25 * 1024 * 1024;
export const tooBig = (r: Response) => Number(r.headers.get('content-length') ?? 0) > MAX_JSON_BYTES;

const str = (v: unknown) => typeof v === 'string';
const rows = (v: unknown, ok: (x: Record<string, unknown>) => boolean) =>
  Array.isArray(v) && v.every((x) => !!x && typeof x === 'object' && ok(x as Record<string, unknown>));
/**
 * The fields every screen relies on, checked before anything is shown or saved on the phone: a damaged or tampered
 * file is an error (the saved copy stays), not a crash or bad data kept for days. Light on purpose: types, not values.
 */
export function shapeOk(name: string, j: Record<string, unknown>): boolean {
  if (name.startsWith('station/')) return str(j.id) && str(j.n);
  switch (name) {
    case 'meta': return str(j.asof);
    case 'forecast': return str(j.asof) && rows(j.live, (r) => str(r.fuel));
    case 'stations': return str(j.asof) && rows(j.stations, (s) => str(s.id) && str(s.n)) && Array.isArray(j.suburbs);
    case 'history': return str(j.start) && !!j.hist && typeof j.hist === 'object';
    case 'track': return str(j.asof);
    default: return true;
  }
}

/**
 * Deadlines for an API request, so a stalled connection fails the query (which retries, then shows "Check your
 * connection") instead of spinning for ever: React Native's Android HTTP client has no connect or read timeout of its
 * own (OkHttpClientProvider sets both to 0). fetch() (expo/fetch on native) resolves when the headers arrive, so there
 * are two: the server has HEADERS_TIMEOUT_MS to answer, then the body BODY_TIMEOUT_MS to download. The body's is
 * generous because a slow link that is still moving must get there: stations.json is about 1.3 MB, 180 KB gzipped, and
 * about 250 KB of files load at once on first open. The widget's fetch has its own 15 s (widget/data.ts).
 */
export const HEADERS_TIMEOUT_MS = 20_000;
export const BODY_TIMEOUT_MS = 90_000;

/**
 * `p`, or a rejection with `message` once `ms` pass without it settling; the request is aborted then too, so the socket
 * isn't held open. A race, so the deadline holds even if `p` ignores the abort.
 */
function within<T>(p: Promise<T>, ms: number, ctl: AbortController, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, no) => {
    timer = setTimeout(() => {
      no(new Error(message));   // first, so the race reports the deadline even if aborting rejects `p` straight away
      ctl.abort();
    }, ms);
  });
  return Promise.race([p, late]).finally(() => clearTimeout(timer));
}

async function getJson<T extends { schema: number }>(name: string): Promise<T> {
  const ctl = new AbortController();
  const r = await within(apiFetch(`${name}.json`, { headers: { Accept: 'application/json' }, signal: ctl.signal }),
    HEADERS_TIMEOUT_MS, ctl, `${name}.json: no answer in ${HEADERS_TIMEOUT_MS / 1000} s`);
  // Expo's native fetch downloads the body as soon as the headers arrive, read or not: stop it before giving up
  if (!r.ok) { ctl.abort(); throw new HttpError(`${name}.json: HTTP ${r.status}`, r.status); }
  if (tooBig(r)) { ctl.abort(); throw new Error(`${name}.json: too large`); }
  const j = await within(r.json() as Promise<T>, BODY_TIMEOUT_MS, ctl, `${name}.json: not downloaded in ${BODY_TIMEOUT_MS / 1000} s`);
  if (j.schema !== SCHEMA) throw new Error(`${name}.json: schema ${j.schema}, app expects ${SCHEMA}. Update the app.`);
  if (!shapeOk(name, j as unknown as Record<string, unknown>)) throw new Error(`${name}.json: unexpected shape`);
  return j;
}

// Data changes once a day; the CDN caches for 10 minutes. Refetch on focus at most every 15 minutes.
const opts = { staleTime: 15 * 60 * 1000 };

export const useMeta = () => useQuery({ queryKey: ['meta'], queryFn: () => getJson<Meta>('meta'), ...opts });
export const useForecast = () => useQuery({ queryKey: ['forecast'], queryFn: () => getJson<Forecast>('forecast'), ...opts });
// unmergeStations in `select` too: a copy saved on the phone (persisted cache) by a build from before the premium diesel
// split holds premium diesel folded into Diesel (lib/diesel.ts)
export const useStations = () =>
  useQuery({ queryKey: ['stations'], queryFn: () => getJson<Stations>('stations').then(unmergeStations), select: unmergeStations, ...opts });
export const useHistory = () => useQuery({ queryKey: ['history'], queryFn: () => getJson<History>('history'), ...opts });
/** The track record; a 404 (an API from before 0.7, or a day track.json failed soft) isn't retried */
export const useTrack = () =>
  useQuery({ queryKey: ['track'], queryFn: () => getJson<Track>('track'), retry: (n, e) => !isNotFound(e) && n < 2, ...opts });
/** NSW station codes are digits; anything else (a mistyped deep link) is never fetched */
export const isStationId = (id: string | undefined): id is string => !!id && /^\d+$/.test(id);

/** One station file, outside React (the background drop check, lib/drops.ts) */
export const getStationDetail = (id: string) =>
  isStationId(id) ? getJson<StationDetail>(`station/${id}`).then(unmergeDetail) : Promise.reject(new Error('bad station id'));

export const useStationDetail = (id: string | undefined) =>
  useQuery({
    queryKey: ['station', id],
    queryFn: () => getJson<StationDetail>(`station/${id}`).then(unmergeDetail),
    select: unmergeDetail,
    enabled: isStationId(id),
    // A 404 means the per-station export failed soft today (stations.json still lists it): don't retry that
    retry: (n, e) => !isNotFound(e) && n < 2,
    ...opts,
    // Long enough to reopen a recently visited station offline, short enough that the persisted cache
    // doesn't keep every station ever opened
    gcTime: 6 * 60 * 60 * 1000,
  });
