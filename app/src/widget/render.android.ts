// Android: draw both widgets from the best data available. See ./render.ts for the no-op on other platforms.
import { requestWidgetUpdate } from 'react-native-android-widget';

import { reportError } from '@/lib/analytics';

import { loadSnapshot } from './data';
import { prepareLocation } from './location';
import type { WidgetSnapshot } from './logic';
import { modelFor } from './model';
import { WIDGET_NAMES, renderWidgetFor } from './widgets';

const DEBOUNCE_MS = 500;
let timer: ReturnType<typeof setTimeout> | null = null;
let running: Promise<void> | null = null;

/**
 * Redraw every placed widget now (awaitable). `loaded`: the snapshot the caller already has (the background refresh
 * task's), or null when it could load none: the widgets keep what they show, rather than fetching both files a second
 * time in the same run. Left out: the best snapshot available, fetching only with `allowFetch`.
 */
export async function refreshNow(loaded?: WidgetSnapshot | null, opts: { allowFetch: boolean } = { allowFetch: true }) {
  const snap = loaded !== undefined ? loaded : await loadSnapshot(opts);
  if (!snap) return;   // nothing loaded yet: leave whatever the widget shows
  const loc = await prepareLocation().catch(() => ({ bgGranted: false }));   // last-known fix only
  for (const name of WIDGET_NAMES) {
    // Each placed widget gets its own model: the medium widget's list mode and fuel are saved per widget id
    await requestWidgetUpdate({ widgetName: name, renderWidget: (info) => renderWidgetFor(name, info, modelFor(name, info.widgetId, snap, {}, loc)) });
  }
}

/**
 * Redraw every placed Bowser widget. Call it when pins, fuel or area change and when fresh data arrives.
 * Debounced, never throws, and a no-op on web and iOS.
 *
 * Called from the app only, so it draws from the app's data and the widget's cache and never fetches: the app's own
 * queries fetch, and each one that succeeds redraws the widget again (widget/sync.ts). A fetch here downloaded
 * stations.json (1.3 MB) a second time, beside the app's own request, at every open that found the widget's copy over
 * 2 h old (useWidgetSync redraws on mount, before the app's refetch lands). The widget's periodic update and the
 * background refresh fetch for themselves (register.android.ts).
 */
export function requestWidgetRefresh(): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    const run = (running ?? Promise.resolve()).then(() => refreshNow(undefined, { allowFetch: false })).catch((e) => { console.error('Bowser widget refresh failed', e); reportError(e); });
    running = run;
  }, DEBOUNCE_MS);
}
