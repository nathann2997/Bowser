// A stalled connection fails the query after FETCH_TIMEOUT_MS instead of spinning for ever (lib/api.ts getJson): React
// Native's Android HTTP client has no timeouts of its own, so without this a first load with no saved data never ends.
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { FETCH_TIMEOUT_MS, getStationDetail, resetApiBase } from '../api';

/** A fetch that never answers, but gives up when its signal aborts, as React Native's does */
const stalled = jest.fn((_url: string, init?: RequestInit) => new Promise<Response>((_, no) => {
  init?.signal?.addEventListener('abort', () => no(new Error('Aborted')));
}));

const station = { schema: 1, asof: '2026-12-22', id: '123', n: 'BP Ryde', hist: {}, fc: {} };
const ok = jest.fn(async () => ({ ok: true, status: 200, headers: { get: () => null }, json: async () => station }) as unknown as Response);

beforeEach(() => {
  jest.useFakeTimers();
  resetApiBase();
});
afterEach(() => {
  jest.useRealTimers();
});

describe('getJson timeout', () => {
  it('gives up on a request with no answer, with an error the screens show as "Check your connection"', async () => {
    globalThis.fetch = stalled as never;
    const p = getStationDetail('123');
    const done = jest.fn();
    p.then(done, done);
    await jest.advanceTimersByTimeAsync(FETCH_TIMEOUT_MS - 1);
    expect(done).not.toHaveBeenCalled();   // still waiting just before the limit
    await jest.advanceTimersByTimeAsync(1);
    await expect(p).rejects.toThrow(`station/123.json: no answer in ${FETCH_TIMEOUT_MS / 1000} s`);
    // the request itself is told to stop, so the socket isn't held open
    expect((stalled.mock.calls[0][1]?.signal as AbortSignal).aborted).toBe(true);
  });

  it('a request that answers in time is untouched, and leaves no timer running', async () => {
    globalThis.fetch = ok as never;
    await expect(getStationDetail('123')).resolves.toMatchObject({ id: '123', n: 'BP Ryde' });
    expect(jest.getTimerCount()).toBe(0);
  });

  it('other failures keep their own message (offline is not a timeout)', async () => {
    globalThis.fetch = jest.fn(async () => { throw new Error('Network request failed'); }) as never;
    await expect(getStationDetail('123')).rejects.toThrow('Network request failed');
    expect(jest.getTimerCount()).toBe(0);
  });
});
