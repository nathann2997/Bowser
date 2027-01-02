// A stalled connection fails the query instead of spinning for ever (lib/api.ts getJson): React Native's Android HTTP
// client has no timeouts of its own, so without these a first load with no saved data never ends. Two deadlines: the
// server has HEADERS_TIMEOUT_MS to answer, then the body BODY_TIMEOUT_MS to download (a slow link still gets there).
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { BODY_TIMEOUT_MS, getStationDetail, HEADERS_TIMEOUT_MS, resetApiBase } from '../api';

/** A fetch that never answers, but gives up when its signal aborts, as React Native's does */
const stalled = jest.fn((_url: string, init?: RequestInit) => new Promise<Response>((_, no) => {
  init?.signal?.addEventListener('abort', () => no(new Error('Aborted')));
}));

const station = { schema: 1, asof: '2026-12-22', id: '123', n: 'BP Ryde', hist: {}, fc: {} };
const answer = (json: () => Promise<unknown>) => ({ ok: true, status: 200, headers: { get: () => null }, json }) as unknown as Response;
const ok = jest.fn(async () => answer(async () => station));

beforeEach(() => {
  jest.useFakeTimers();
  resetApiBase();
});
afterEach(() => {
  jest.useRealTimers();
});

/** Settles `p` into a spy, so a test can see it hasn't settled yet */
const watch = (p: Promise<unknown>) => {
  const done = jest.fn();
  p.then(done, done);
  return done;
};

describe('getJson deadlines', () => {
  it('gives up on a server that never answers, with an error the screens show as "Check your connection"', async () => {
    globalThis.fetch = stalled as never;
    const p = getStationDetail('123');
    const done = watch(p);
    await jest.advanceTimersByTimeAsync(HEADERS_TIMEOUT_MS - 1);
    expect(done).not.toHaveBeenCalled();   // still waiting just before the limit
    await jest.advanceTimersByTimeAsync(1);
    await expect(p).rejects.toThrow(`station/123.json: no answer in ${HEADERS_TIMEOUT_MS / 1000} s`);
    // the request itself is told to stop, so the socket isn't held open
    expect((stalled.mock.calls[0][1]?.signal as AbortSignal).aborted).toBe(true);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('gives a slow download its own, longer budget once the server has answered', async () => {
    let signal: AbortSignal | undefined;
    // headers at once, then a body that only finishes when aborted (as expo/fetch rejects a cancelled body)
    globalThis.fetch = jest.fn(async (_u: string, init?: RequestInit) => {
      signal = init?.signal ?? undefined;
      return answer(() => new Promise((_, no) => signal?.addEventListener('abort', () => no(new SyntaxError('JSON Parse error')))));
    }) as never;
    const p = getStationDetail('123');
    const done = watch(p);
    await jest.advanceTimersByTimeAsync(BODY_TIMEOUT_MS - 1);   // well past the headers' limit: still downloading
    expect(done).not.toHaveBeenCalled();
    await jest.advanceTimersByTimeAsync(1);
    await expect(p).rejects.toThrow(`station/123.json: not downloaded in ${BODY_TIMEOUT_MS / 1000} s`);
    expect(signal?.aborted).toBe(true);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('holds the body deadline even if the body ignores the abort', async () => {
    let signal: AbortSignal | undefined;
    globalThis.fetch = jest.fn(async (_u: string, init?: RequestInit) => {
      signal = init?.signal ?? undefined;
      return answer(() => new Promise(() => {}));
    }) as never;
    const p = getStationDetail('123');
    const done = watch(p);
    await jest.advanceTimersByTimeAsync(BODY_TIMEOUT_MS);
    expect(done).toHaveBeenCalled();
    await expect(p).rejects.toThrow('not downloaded in');
    expect(signal?.aborted).toBe(true);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('an HTTP error stops the download instead of leaving the body to arrive', async () => {
    let signal: AbortSignal | undefined;
    globalThis.fetch = jest.fn(async (_u: string, init?: RequestInit) => {
      signal = init?.signal ?? undefined;
      return { ok: false, status: 503, headers: { get: () => null }, json: async () => ({}) } as unknown as Response;
    }) as never;
    await expect(getStationDetail('123')).rejects.toThrow('HTTP 503');
    expect(signal?.aborted).toBe(true);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('a request that answers in time is untouched, and leaves no timer running', async () => {
    globalThis.fetch = ok as never;
    await expect(getStationDetail('123')).resolves.toMatchObject({ id: '123', n: 'BP Ryde' });
    expect(jest.getTimerCount()).toBe(0);
  });

  it('other failures keep their own message (offline is not a timeout; an old app is told to update)', async () => {
    globalThis.fetch = jest.fn(async () => { throw new Error('Network request failed'); }) as never;
    await expect(getStationDetail('123')).rejects.toThrow('Network request failed');
    globalThis.fetch = jest.fn(async () => answer(async () => ({ ...station, schema: 99 }))) as never;
    await expect(getStationDetail('123')).rejects.toThrow('app expects');
    expect(jest.getTimerCount()).toBe(0);
  });
});
