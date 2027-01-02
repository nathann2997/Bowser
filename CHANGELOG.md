# Changelog

All notable changes to Bowser: the pipeline, the web dashboard and the app. Newest first.

## 2027-01-02 — Performance check: Play, app, website, forecast (branch `docs/aso-live`, PR #95)

The owner asked how Bowser has been performing. Recorded in `docs/ASO.md` (§1 status, §2 with a 2 Jan column, installs) and at the top of `docs/HANDOFF.md` → Owner to do.
- **Play search** (same 26 searches, signed out, all run twice, no rank moved by more than 1):
  - Bowser is in 19 of 26, up from 11 on 22 Dec and 3 before the new listing, with nothing on the listing changed since 17 Dec.
  - Best yet: "petrol price forecast" 10, "petrol prices" 26.
  - Back up after dropping on 22 Dec: "fuel forecast" 9, "fuel price nsw" 11, "fuel price forecast" 13, "petrol price cycle" 15, "fuel prices" 19, "diesel prices" 24.
  - New: "fuelcheck", "fuel price predictor" (both 19), "petrol price app australia" 27, "fuel canberra" and "petrol cycle" (both 29).
  - Fell: "fuel prices sydney" 3 to 10, "bowser" 1 to 3 (Super Mario Run now first).
  - So the 22 Dec dip wasn't a settled level.
- **Listing:** developer name still `bowser`, the same 7 screenshot images, 10+ downloads, no ratings.
- **App** (PostHog, foreground `app.opened` on `production`, leaving out test phones):
  - New Play installs (first open): 6 from 17 Dec to 2 Jan, the last on 23 Dec.
  - Weekly active Play installs: 15, 9 and 7 in the weeks from 14, 21 and 28 Dec (the last is partial).
  - No `rate.opened`; the site's Play links were followed once (14 Dec).
- **Website:**
  - 17, 15 and 17 visitor IDs in the weeks from 14, 21 and 28 Dec, of which 11, 3 and 2 interacted.
  - PostHog's `$virt_is_bot` marks every `bowser-web` visitor as a bot, so it can't be used to filter.
  - Search Console: the last click was on 29 Nov. Since 1 Dec, 0–15 impressions a day, at average positions of 1.7–91.3.
- **Forecast:**
  - U91 live record 22 Oct–25 Dec: 47 right, 14 close, 4 wrong of 65; saves 3.53c a litre.
  - At the check, Brent and AUD/USD still ended at 17 Dec (`fred_last`), and PR #101's fix wasn't merged.
  - The dashboard and the app had shown that data as stale since about 28 Dec.
  - **Fixed the same day:** the owner said merge, so PR #101 went in, and the next run brought `fred_last` to 2026-12-30 (see the 2026-12-22 entry).

## 2026-12-22 — Play listing, five days on (branch `docs/aso-live`, PR #95)

The owner asked how ASO is performing. Recorded in `docs/ASO.md` (§1 status, §2 → After the new listing, with a 22 Dec column).
- **Ranks** (the same 26 Play searches, signed out; 12 rerun minutes apart moved by at most 1):
  - Bowser is in 11 of 26, down from 14 on 17 Dec and up from 3 before the change.
  - Held (within 1): the name searches, "fuel prices sydney" 3, "petrol price forecast" 14, "petrol prices" 29.
  - Rose: "petrol forecast" 19 to 17.
  - Fell: "fuel forecast" 8 to 17, "fuel price forecast" 12 to 21, "fuel price nsw" 11 to 14.
  - Dropped out: "fuel prices", "diesel prices" and "petrol price cycle".
  - Likely the common settling after a listing change, though one recheck can't prove it. Rank on generic searches now waits on installs, ratings and conversion. No change to the title or descriptions before the 4-week comparison (from about 14 January 2027).
- **Installs** (PostHog, first foreground `app.opened` on the `production` channel, leaving out test phones):
  - 8 in 10–16 Dec and 5 in 17–21 Dec, about 1 a day both before and after the change.
  - It misses anyone with analytics off and counts reinstalls as new.
  - No `rate.opened` and no ratings.
  - All the site's Play links (dashboard, search pages, share page) were followed once from 11 Dec, when they started being counted: the dashboard banner on 14 Dec.
- **Listing:** the developer name is still `bowser` and the screenshots are still the old 7.
- **PR #95** had conflicts with main (PR #97) in CHANGELOG and HANDOFF. Merged main in. CHANGELOG keeps both entries; HANDOFF keeps main's new bullet, and the branch's newer Play block replaces main's older one.

## 2026-12-22 — Brent and AUD/USD were frozen at 17–18 Dec: EIA refused the pipeline's browser User-Agent (branch `fix/eia-user-agent`; **live**: PR #101 `d04f752`, 2027-01-02)

Merged 2027-01-02 07:31 UTC with the owner's go-ahead. The hand-dispatched `daily-forecast` run 53266591783 fetched Brent (EIA) to 29 Dec (88.09), EIA's daily page for 30 Dec (89.59) and AUD/USD (RBA) to 31 Dec (0.6491), with no `FAILED` line. EIA doesn't block GitHub's runners. Live `meta.json`: `fred_last` 2026-12-30, `warnings` empty.

Found in the 22 Dec code review. From the `daily-forecast` run of Sat 19 Dec 08:04 Sydney time (run 50388013742; the 03:18 run before it was fine), every run logged `macro: FAILED ValueError: Excel file format cannot be determined…` and `eia_daily: FAILED HTTPError: 403 Client Error: Forbidden for url: https://www.eia.gov/todayinenergy/prices.php` while finishing green: EIA started answering the spoofed `Chrome/126` User-Agent in `fetch.py` with a 403 HTML page, which `read_excel` couldn't parse. `store/fred.csv` stopped at Brent 92.59 (17 Dec) and AUD/USD 0.6466 (18 Dec), and the live API's `ctx.fred_last` reads 2026-12-17. Over the weekend that cost nothing (the model reads Brent 2–4 days back and AUD 1 day back, so 19–21 Dec used what a healthy run would have); from Tue 22 Dec each input is a trading day behind, and the gap grows every day. RBA's files still serve, but `pull_macro` reads Brent first and raised before reaching them. Nothing warned, because `export_api.py` only flagged `fred_last` past 21 days (first warning due 8 Jan).
- **EIA gets an honest User-Agent** (`EIA_UA`, `Bowser/1.0 (+https://checkbowser.app)`) for its three downloads (Brent and ULSD history, the daily prices page); every other request keeps the User-Agent it had. Checked from outside GitHub on 22 Dec: the browser string gets 403 from the Brent file and the daily page, the plain one gets the spreadsheet (454 KB) and the page (the ULSD file wasn't tried). Not checkable before merging: whether EIA also refuses GitHub's runners; the first `daily-forecast` run after merging says so in its fetch log.
- **`fred_last` warns past 8 days, not 21** (`export_api.py`). It is 2–5 days old normally and 6–7 over Christmas and Easter (`store/fred.csv` since 2018; 152 runs 25 Nov–22 Dec read 2–5), so a failed `pull_macro` (the EIA or RBA files) now warns about 9 days after the last close, as INPUT_MACRO (`docs/DATA_HEALTH.md`: the `data-health` issue, no rerun). EIA's daily page failing alone stays under 8 and still goes unflagged. **The app shows it:** More's "Oil price and exchange rate data haven't updated for N days" note (`copy.ts` `plainWarnings`) now appears from day 9, while the freshness dot beside it (`more.tsx`, and the dashboard's) stays green to day 10; aligning the dot is a follow-up for web and app together.
- `test_eia_ua.py`: every EIA download uses `EIA_UA`, no request to an `eia.gov` address sends the browser string, and `EIA_UA` isn't a browser string.

## 2026-12-17 — Feedback round, web and app: one accuracy order, Sydney-only card, the week's saving, cheaper just outside (branch `site/feedback-2026-12-17`)

User feedback by email, 2026-12-17, from a visitor who came through Reddit: five points about the website, all checked against the code and the live site and all confirmed. On the owner's rule of 2026-12-18 (every change applies to desktop web, mobile web and the app), four are fixed on all three in this branch; the fifth is a plan. Merging deploys the site at the next `daily-forecast` run and ships an OTA update to the app (JS only, no `version` bump). Triage, root causes and the deferred work: `docs/FEEDBACK_2026-12-17.md`.
- **One order for the track record, everywhere.** The accuracy page opened on the six-year replay (82%) while the dashboard said 68%, which could read as cherry-picking; both are replays, only the live record is live. And the app let live calls take the headline from 40 scored ("Right 76% · 49 live calls", no baseline, 43 of the 49 waits). The site's pages, the dashboard card, the app's Today tile and Track screen, and the share text now all quote: the past year of the replay (right 68% against 50% for always saying "wait", about $1.13 a 50 L tank), then the live calls (37 of 49 right since 22 Oct, with a note that 43 were waits), then the replay back to 2021 (82%), labelled as a backtest, with a line saying the past year always leads. "Tested on" became "Replayed over". The app's live card drops its dollars until there is a live baseline (`seo_pages.py`, `renderTrack()`, `app/src/lib/track.ts`, `track.tsx`, `proof-strip.tsx`, `share.ts`).
- **Outside Sydney the verdict card no longer gives Sydney's call.** With Canberra 2600 the web card still said "Fill up today" from the Sydney median, and the app's Today card, widget and rise alert did the same. Web and app now show "No forecast here" with the regional median ("Canberra U91 median 200.9c/L"), a line that the fill-or-wait call covers Sydney only, and Sydney's call folded under "Sydney's call today"; the chart, tiles and "Why we think this" are hidden there. The widget reads "No forecast here · Canberra median 200.9 · Sydney: Fill up today"; the rise alert comes as Sydney's news, without a local station or saving. Where the area is comes from the stations' existing `out` flag, and nothing about it is tracked (`template.html` `localArea()`, `app/src/lib/local.ts`, `alerts.ts`, `widget/logic.ts`).
- **The saving is the week's.** The card quoted the 14-day forecast (about 8c, $4.20 on a 50 L tank on 17 Dec) while everything else works on 7 days. Web and app now read "About 3c higher by Thu 24 Dec (likely 188c to 202c). Filling now saves about $1.55 on a 50 L tank."; a Fill called on jump chance alone gives the chance; "Waiting saves" only under "Wait if you can", and No rush never quotes a saving. Rise alerts and every Sydney station's reason say the same week ("about 3c higher by Thu 24 Dec", `build.py` `rise_why()`, tested in `test_build.py`).
- **Cheaper just outside the radius.** On a phone the maps name the cheapest price in view, which reaches past the 5 km radius the lists keep to (Parramatta: 175.9c at 6.5 km on the map, 182.9c top of the list). A bar over the web and app lists now says when a fresh price at least 2c cheaper sits within the next radius step, using the list's own filters ("Cheaper just outside 5 km · 175.9 U-GO Chester Hill · 6.5 km · Widen to 10 km"); one tap widens the list and that station comes first. Empty lists (web, app Stations and Today) offer the first wider radius with prices. Events `web.radius_widened`, `stations.radius_widened` (`docs/ANALYTICS_PLAN.md`; one rule in `app/src/lib/wider.ts`).
- **Reminders for web and iPhone visitors: plan only** (`docs/REMINDERS_PLAN.md`). The Android alert is the only channel that reaches someone not looking at Bowser. Next without a decision: a calendar feed and Atom feed plus tagged links to count returns (own PR). Owner's call: an email box (Buttondown recommended; eight decisions listed with defaults).
- **QA fixes before pushing (two audits, web then app):** the web card switches once while typing "Canberra 2600" (it flipped back to Sydney's call three times on the way); the list count no longer adds Sydney's rise date outside Sydney; a No rush day no longer quotes a waiting saving (older than this round); "cheaper just outside" compares with old prices when only old rows are listed (web and app). **Station rows follow the card's verdict when no rise is due** (`build.py` `no_rise()`, tested): on 18 Dec diesel's card said "No rush · Prices may ease about 3c" while 213 of 263 Sydney diesel rows said "Wait"; now "Wait" only on a "Wait if you can" day, a 2–3c dip "may ease", and a slow creep under "Fill up this week" says "Fill this week" instead of "No rush · No rise expected". The widget and station page say "No jump expected in 14 days" rather than "No rise". Outside Sydney a rise alert isn't swallowed when the app is open (Today folds Sydney's call away, so it wasn't seen). The track record says "Sydney's" calls on the web card and, outside Sydney, on the app's tile. The Track screen's big hit rate wraps at large text.
- **Decisions (UX/data, per the delegation rules; the owner can veto):** the default radius stays 5 km until two weeks of widen data, then web and app move together; no "cheapest nearby" on the outside-Sydney card (it would contradict the map's Cheapest bar); rise alerts keep sending outside Sydney, relabelled; live calls never lead the record on any surface.
- **Tests:** `test_seo_pages.py`, `test_build.py`; app `track.test.ts`, `wider.test.ts`, `today-card.test.ts`, `ux.test.ts`, `widget-render.test.ts` (565 app tests, 86 pipeline tests locally). The dashboard was checked in headless Chrome at phone and desktop widths with the 17 Dec data; new app layouts were simulated in Yoga with `Errata.All`. Still needs a real phone: TalkBack, the widget, the alert text, large text.

## 2026-12-17 — The new Play listing is live: checked (branch `docs/aso-live`, PR #95)

The owner published the Play Console changes and asked for a check that everything was applied. Read signed out from Play's Australian store the same day. Records are in `docs/ASO.md` (§1 status, §2 → After the new listing) and `docs/PLAY_STORE.md` (Live, Data safety).

**Live:**
- **Title:** `Bowser: Fuel Prices & Forecast`.
- **Descriptions:** the short description as planned, and the full description identical to `docs/PLAY_STORE.md` (2,883 characters, disclaimer first, SOURCES and licence intact).
- **Data safety:**
  - Collected: crash logs, diagnostics, app interactions, and device or other IDs.
  - Shared: none.
  - Encrypted in transit; deletion on request.
  - Two purposes differ from the draft, and both are defensible: Diagnostics is Analytics only, and Device IDs adds App functionality. The doc now records the data types and purposes as they are on the listing.
- **Public email:** checkbowser@gmail.com under "About the developer" (a personal address on 16 Dec). Website and privacy links point to checkbowser.app.

**Not applied yet:**
- **Developer name:** still `bowser`, not `Check Bowser`.
- **Screenshots:** still the same 7 images as on 16 Dec.

**Can't be seen signed out:** tags and the location permissions declaration (Play Console only).

**First ranking change:** Bowser appears in 14 of 26 Play searches, up from 3 on 16 Dec. It is #1 for "bowser fuel" (was #10, behind SA Bowser and Bowser Buddy) and #2 for "fuel prices sydney". It is in every "forecast" search: fuel forecast 8, fuel price forecast 12, petrol price forecast 14, petrol forecast 19. It is 11 for "fuel price nsw" and 23 for "fuel prices". It is 2 for "bowser", behind Samsung Browser. It is still missing from the generic one-word searches (fuel, petrol, fuelcheck) and from "near me" searches. This is day one; the real test is the 4-week store-visitor comparison from about 14 January 2027.

## 2026-12-16 — App store optimisation: Play listing, screenshots, ratings (branch `aso/play-listing`; **live**: PR #94 `31c10a8`)

Merged 2026-12-16 with the owner's go-ahead; `app-ci` run 49691986480 published the OTA at runtime 1.1.1: preview `359bb952-736f-4605-ae81-fdcb5924d049`, production `6b763035-1c61-4f22-a159-0df76a095e4c`. The Play Console steps (Data safety, listing, developer name, screenshots) are the owner's and not done yet.

The owner asked for an ASO review of the app, its content and its Play listing, with competitor research, and for the changes to be made. Full audit: `docs/ASO.md`.
- **What's wrong:** Bowser is outside the top 30 for every fuel search on Play (21 queries, Australia, signed out), including "petrol price forecast", which its short description contains word for word. It is #1 only for "bowser" and "check bowser", and #10 for "bowser fuel", behind "SA Bowser: Should I Fuel?" and "Bowser Buddy: Cheap Petrol". The title, the field Play weighs most, is 6 of 30 characters. There are no ratings, and the 7 screenshots are raw, under 1080 px, and two are dense tables.
- **Data safety mismatch (owner, first):** the live form says "No data collected", but the app collects usage, crash reports and an install ID (PostHog, Expo, the Maps SDK), as `docs/PLAY_STORE.md`, More → About and the privacy page all say. That breaks Play's User Data policy. Steps are in `PLAY_STORE.md` → Data safety.
- **Competitors** (about 40 listings read): every fuel app past a few hundred installs has "fuel", "petrol" or "prices" in its title. "When to fill up" is now claimed by FuelRadar, PetrolPulse, Cheap Fuel Near Me, FuelWise, PetrolCast and Fuel Signal, and PetrolPulse publishes a record too (since April 2026, scored leniently). Bowser's own ground is the forecast tested back to 2021 with every live call logged, and Sydney by name: no competitor's title or short description says "Sydney", and no Australian app has "forecast" in its title. Most competitors caption their screenshots; PetrolPulse's first is "Fill up today, or wait?", so Bowser's uses the site's "Should you fill up today?".
- **Listing (`docs/PLAY_STORE.md`, for the owner to paste):** recommended title `Bowser: Fuel Prices & Forecast` (an exception to BRAND.md's no-descriptor rule for the Play title only, owner's decision; fallback `Check Bowser: Fuel Prices`). Developer name `Check Bowser`. Short description `Cheapest petrol and diesel near you in NSW & ACT. Sydney: fill up today or wait?` (80). A full description that leads with what people search for, adds discounts, price-drop alerts, directions and the regions, and keeps the disclaimer line, SOURCES and licence word for word (checked against the live listing). The "Live" block records what Play shows today; the November "next listing" had already been pasted.
- **Screenshots:** an 8-shot list with captions (`docs/ASO.md` §4), and `docs/play/screenshot-frames.html`, a page that runs in the browser and frames raw phone screenshots into 1080×1920 JPEGs on the brand's charcoal (Play wants no alpha channel; checked in headless Chrome on a live screenshot).
- **App (JS only, ships by OTA when merged):** More → About → "Rate Bowser on Google Play", shown only on Play installs (channel `production`), opening the listing; new event `rate.opened` (`docs/ANALYTICS_PLAN.md`). The savings share ("Bowser has saved me…") now ends with checkbowser.app, as the track-record share does; before, a friend got only a name that several fuel apps share (SA Bowser, Bowser Watch WA, Bowser Buddy, BOWSER Fuel Intelligence). It reaches Play phones only if production is on 1.1.1 or later (not yet checked). The new description also names 1.1.x features (premium diesel, regions, drop alerts), so the owner checks production before pasting it.
- **Title decided (owner, 2026-12-16):** `Bowser: Fuel Prices & Forecast`. BRAND.md records it as the one exception to "no descriptor after the name"; the launcher label and the app stay `Bowser`.
- **Not done:** Play's in-app review card (`expo-store-review` is native, so it waits for the next `version` bump; trigger rules in `docs/ASO.md` §5); the listing itself (Play Console, owner).
- **Tests:** `share.test.ts` checks the savings share ends with the site's address.

## 2026-12-15 — Design briefs: Android rules for the app, web rules for the site (branch `docs/impeccable-briefs`)

The owner asked for Impeccable's doctor check on both the website and the app, then approved splitting the product record so each gets its own platform.
- **What was wrong:** one product record (`docs/PRODUCT.md`) said platform `web` for the whole repo, so every Impeccable review of the app used web rules and never loaded its Android guidance (system Back, insets, the system text size, TalkBack, 48 dp touch targets). That is the class of bug users just reported (text not fitting at large text sizes, PR #91).
- **The split:** `docs/PRODUCT.md` now says `android` and covers the app and any run without a target; a copy at `sydney/PRODUCT.md` says `web` and covers the website. Impeccable reads one record per project and a record holds one platform. The copies differ only in Platform and their first paragraph, which points at the other copy. Checked with `impeccable context`: `sydney/pipeline/template.html` resolves to the site copy (web, no Android guidance); `app/src/components/station-map.tsx` resolves to `docs/PRODUCT.md` (android, Android guidance loaded); `doctor` raises no schema finding on either.
- **Why the app's copy isn't in `app/`:** the owner approved `app/PRODUCT.md`, but any `app/**` change merged to `main` makes `app-ci` ship an OTA to every phone (preview and production), which a design note doesn't justify. `sydney/` changes only run `pipeline-ci`, which deploys nothing, and `daily.yml` takes its code only from `sydney/pipeline/`. Same result, nothing ships.
- **Brand over Material (UX call):** Impeccable's Android guidance prescribes Material 3 components and wallpaper colours; the record already says the app "renders Bowser's own design language rather than Material". One added Operating Context line says Android guidance means OS behaviour, not Material components or Dynamic Color, so a future review doesn't undo the 2026-11-24 brand pass.
- **DESIGN.md:** the colour-roles line names its files in full (`app/src/constants/theme.ts`, `sydney/pipeline/template.html`). `doctor` now lists them, with `app/src/lib/outlook.ts` and `app/src/lib/copy.ts`, as missing: it resolves paths from `docs/`, and all four exist from the repo root. Writing them in full adds `sydney/pipeline/template.html` to that list; left as is rather than writing `../` paths for the tool.
- **Not done:** compacting DESIGN.md (the doctor's map would be a single line pointing at HANDOFF.md, losing the detail) and adding colour, type and component sections (`/impeccable document`, when design work next needs them).

## 2026-12-14 — A Google Play banner at the top of the dashboard (branch `site/play-banner`)

The owner: "add it in as a banner at the top of the page, with the logo of get it now on google play store".
- **The banner** is the first thing on the dashboard, above the Bowser logo: "Bowser for Android", then "An alert before Sydney prices jump, and today's call on your home screen. Free." (the second clause from 600 px wide up), with Google's "Get it on Google Play" badge as the link (`utm_campaign=dashboard-banner`) and a × to close it. Once closed it stays closed in that browser (localStorage `bowser.appBanner`); the footer link stays. It uses the page's colours, so it follows light and dark.
- **It replaces the line under "Why we think this"** (`utm_campaign=dashboard`, from 11 Dec), so the app isn't offered twice on one screen.
- **The badge** is Google's English web badge from play.google.com, unchanged (`static/google-play-badge.png`, 646 x 250 with its clear space, copied to the site by `seo_pages.STATIC`). The image is 48 px tall on phones and 56 px from 600 px up, so the black badge shows 32 and 38 px tall, over Google's 28 px minimum, with a quarter of its height clear around it (Google's rules: Partner Marketing Hub, "Lockups, icons, & badges"). It is served from the site, so the CSP's `img-src 'self'` covers it. The footer adds "Google Play and the Google Play logo are trademarks of Google LLC."
- **Not on iPhone or iPad:** a CSS rule, `@supports (-webkit-touch-callout: none)` (only iOS WebKit has that property), hides it before the first paint, so the header doesn't move there; the user-agent test the old line used stays as a backstop.
- **Layout shift**, measured in headless Chrome at 390 px on a 200 kB/s connection: 0 on a first visit; 0.028 on a visit after closing it, because the header paints before the script reads the setting and then moves up once (under 0.1, Google's "good"). The page allows only its one inline script, so the setting can't be read earlier. Tapping × itself doesn't count: it follows input. The banner is exempt from the page's loading rule that hides everything but the header until the script has run (it has nothing to fill in), so on a slow first visit it shows with the header; someone who closed it may see it flash until the script runs. Measured again with that change: the same 0 and 0.028.
- **Checked** in headless Chrome at 320, 360, 390, 412 and 1280 px, light and dark: one 68 px strip from 360 px up (the heading wraps at 320 px: 104 px), no sideways scroll; × hides it and a reload keeps it hidden; an iPhone user agent hides it; no script errors. Not checked on a real phone, or in desktop Safari, where the iOS rule should not apply.
- **Analytics** (`docs/ANALYTICS_PLAN.md`): `web.app_link` place `banner`; new `web.app_banner_close`, no properties.
- **Tests:** `test_google_play_links` checks the banner's link, the badge's `<img>` with its size and alt text, the badge in `STATIC` and in `static/`, the trademark line, and that the old line and its script are gone.

## 2026-12-11 — The site links to Google Play, and the app links to the site (branch `site/google-play-link`; **live**: PR #85 `f1750fd`)

The owner: "With the app now being available, link it to our website and have a link to the app also." The Play listing is public (10+ downloads, updated 10 Dec) and already names checkbowser.app as its website; the site still said the Android app was "being tested".
- **Dashboard** (`template.html`): one quiet line under "Why we think this": "On Android? Get the Bowser app: an alert before Sydney prices jump, and today’s call on your home screen. Free on Google Play." It names what the app adds over the page. Hidden on iPhone and iPad, which have no Bowser app; the footer also has "Bowser for Android, free on Google Play" for everyone.
- **Station share page** (`share.html`): "No Bowser yet? Get it free on Google Play (Android)." below the buttons, for people a station was shared with; it also shows while loading and when the station isn't found. Hidden on iPhone and iPad.
- **Search pages** (`seo_pages.py`): "Android app (Google Play)" in every page's footer; About lists the app under "What’s here" and its "Not to be confused with" line now says "The Android app is on Google Play" (one constant, `NOT_CONFUSED`, shared with llms.txt); the app comparison's platforms for Bowser read "Website, Android" with Android linked (`APPS_CHECKED` is unchanged: that date is for the other apps' facts); the privacy page links the listing where it names Google Play; llms.txt lists the app under Main pages.
- **Structured data:** the dashboard's Organization has `sameAs` [the listing] (HANDOFF's open item) and says it has an Android app; a `MobileApplication` (Android, free) sits beside the `WebApplication`. `areaServed` moved into each app's `offers` (schema.org has it on Offer, not on an application). Neither app entry has ratings, so neither is a Google rich result; no ratings are made up.
- **Links a visitor follows** carry `utm_source=checkbowser.app&utm_medium=website&utm_campaign=<place>`, so Play Console's acquisition report can show installs from the site; structured data uses the bare listing address (`seo_pages.PLAY_URL`).
- **Analytics** (`docs/ANALYTICS_PLAN.md`): `web.app_link` with place on the dashboard, `share_page.get_app`, and `seo.cta` values `footer-play`, `about-play`, `apps-play`. No other property.
- **App** (More → About): "Website: checkbowser.app" under the Bowser name and version. JS only, so it ships as an OTA at runtime 1.1.1 on merge: sideloaded 1.1.1 at once, Play installs once their version in production is 1.1.1.
- **Tests:** `test_seo_pages.py` `test_google_play_links`: the footer, About, comparison, privacy and llms.txt links, the same tagged address in `template.html` and `share.html`, `sameAs` and the `MobileApplication`, and no "being tested" or "in testing" left on any page.
- **Shipped 10–11 Dec:** merged 22:31 UTC on 10 Dec (`pipeline-ci` 48663252865, `app-ci` 48663252985 both passed). OTA preview `bb9db80a` / production `d0bd9a7e` (Android update `01a2621a`), runtime 1.1.1. The 23:13 UTC `daily-forecast` slot never started, so it was dispatched by hand at 00:41 on 11 Dec (run 48683814454, on `f1750fd`), deployed 00:43. Checked live: the dashboard has both tagged links (`dashboard`, `dashboard-footer`), `sameAs` and the `MobileApplication`; About has its link and "The Android app is on Google Play"; the footer link is on /fuel-prices/ and /about/; the comparison row, the privacy link, the llms.txt line and the share page's link (`share`) are there; the listing answers 200. Not yet checked on a phone.

## 2026-12-08 — Premium diesel is its own fuel (branch `app/premium-diesel-fuel`; **live**: PR #81 `6ed9289`)

The owner asked for it: premium diesel was folded into Diesel, but not every diesel station sells premium diesel. Since 25 Nov (PR #62) a station whose only diesel is premium diesel (FuelCheck `PDL`) showed it as its Diesel, tagged "Premium". On 8 Dec, of the 856 Sydney stations under Diesel, 262 list regular diesel and 594 only premium diesel; 687 list premium diesel (93 list both).
- **Diesel is regular diesel only, and Premium diesel is a sixth fuel** in the app, the dashboard, the share page and the search pages. The fuel bar keeps five buttons (six don't fit a phone, and "PDL" means nothing to most people): Diesel lights up for either, and a Regular / Premium switch shows under it (the app's settings picker works the same way). The dashboard's select lists all six. The "Premium" tags and notes are gone, since the fuel's name says it. The widget chip says "P.Diesel" (the full name doesn't fit).
- **Nobody loses the premium-only stations:** under Diesel, the list says how many more nearby sell only premium diesel, with a link to them (and the reverse). A pinned station that sells only the other kind says so ("Premium diesel only", "Sells premium diesel, not regular") with a button to switch. In the app, a diesel driver opening a premium-only station's page sees its premium diesel, not its U91. The search pages' diesel page says premium-only stations are on their own station pages.
- **Premium diesel has no Sydney forecast of its own**, as before: its station advice and 7-day prices come from diesel's market (unchanged). With Premium diesel chosen, the Sydney outlook, chart, "why", accuracy table and track record are diesel's, and each says so ("It moves with diesel, so this outlook is diesel's"). Rise alerts use diesel's forecast and name the cheapest premium diesel.
- **Its own Sydney median** (`build.py`): every Sydney premium diesel price in today's feed, by `update.py`'s rule for the other fuels, kept when there are 50 or more. The dashboard gets it as `D.sydney`, the API as a new `stations.json` field `sydney` (`{"PDL": {now, p10, p90, n, market: "DL"}}`). Gaps to the median, brand figures, the pinned list, drop alerts and the widget's Sydney line use it for premium diesel, never diesel's median (3–7c lower, which made every premium price look dear). Without it they show nothing for premium diesel. `local_median.add` now gets premium diesel too, so stations outside Sydney get a regional premium diesel gap.
- **Old data on phones:** the app's saved copy of the station list and station files, and the widget's snapshot, hold the folded shape. Idempotent un-merge steps (`lib/diesel.ts`) turn them back into `PDL` on load.
- **The app's station page** lists only the fuels a station prices now or has a forecast for, so a stale regular diesel history kept after a station stopped selling it doesn't show as a tab.
- **Search pages:** a separate "Premium diesel" card on station pages (two cards where both are sold), named in titles and descriptions; diesel pages, rankings and medians are regular diesel only; suburb, brand and region price tables and "cheapest" cards gain premium diesel. No new premium diesel landing pages. The 10 stations whose only price is premium diesel keep their pages and sitemap entries. `/openapi.json` describes `sydney`.
- **What stays the same:** `forecast.json`, `history.json`, `track.json` and the model. App versions from before this change still fold premium diesel into Diesel or ignore it, as they did.
- **Analytics** (`docs/ANALYTICS_PLAN.md`): fuel `PDL`, and new fuel-change sources for the Regular / Premium switch, the pinned station's switch button and the list's link.
- **Tests:** `diesel.test.ts` rewritten (fuel list, raw and folded data, idempotence, widget rows, alerts, drops, savings); `widget.test.ts` for six fuels in the widget's fuel cycle; `test_seo_pages.py` for the separate card, the premium-only station's page and sitemap entry, diesel pages without premium diesel, and the gap to premium diesel's own median.
- **Who sees it:** the site and the API from the first `daily-forecast` run after the merge. The app part is an OTA update at runtime 1.1.1, so it reaches the sideloaded 1.1.1 APK now, and Play testers (on 1.0.1) only once 1.1.1 is promoted on Play (HANDOFF → Owner to do).
- **Shipped 8 Dec:** rebased on PR #80 (only CHANGELOG clashed; #80's held-until-engaged tracker keeps `track(event, props)`, so the new events go through it), merged 02:38 UTC. OTA preview `5e50e931` / production `a82f9ace`, runtime 1.1.1. The 02:13 UTC `daily-forecast` slot hadn't started by 02:46, so it was dispatched by hand (run 47973486588, on `6ed9289`), deployed 02:48. Checked live: `stations.json` `sydney.PDL` 249.9c median from 689 stations; Sydney 262 stations list diesel, 689 premium diesel, 93 both; no `pd` flags in `stations.json`; the dashboard has the Regular / Premium switch; 7-Eleven Belmore's page has a Premium diesel card (249.9), Shell Reddy Express Wattle Grove's has both (255.9 and 259.9); the diesel page carries the regular-only note; the station sitemap has 965 URLs (963 in the PR's CI run; 2,404 stations today against 2,402).

## 2026-12-08 — Website analytics count people only; the domain's name is on the page (branch `web/engaged-brand`)

**Analytics.** The 4 Dec crawler test didn't stop the crawlers: they don't name themselves. One-hit visits rose to about 600 a day (4 to 6 Dec), and the "2 or more events" count from 4 Dec counted them too, because some send a `$pageleave` (28 such ids on 5 Dec).
- **All three trackers hold every event until a person is there** (`template.html`, `share.html`, `seo_pages.py`): the first tap, key press or mouse wheel, or 8 seconds with the page in view. Scroll doesn't count: the dashboard scrolls itself (`scrollIntoView`) and crawlers scroll to load pages. Held events are then sent with the time they happened, and every event from then on carries `engaged` (`input` or `time`; `time` may include a crawler that waits). A visit that ends first sends nothing. The user agent test stays.
- Checked in Node with a fake browser: load and leave sends nothing, 7 seconds sends nothing, a tap or 8 seconds sends the held `$pageview` and then `$pageleave`, a named crawler sends nothing even when it taps, and the dashboard sends its held `$pageview` before a later event. A test keeps the three copies in step.
- **`docs/ANALYTICS_PLAN.md`:** the rule, the new count of people, and the corrected query for days before 8 Dec. It gave 1 to 13 real visitors a day from 27 Nov to 7 Dec, against 5 to 32 in mid-November.

**Branded search.** Search Console has never recorded an impression for "checkbowser" in any spelling. Since 1 Nov the only branded query is "bowser watch" (position 67). The homepage is indexed but had no impressions at all from 5 to 7 Dec. The word "checkbowser" was nowhere in the visible text, only in link addresses, and the site called itself "Bowser": a petrol pump to Australians, a game character, and a well-known programming library. Search engines likely read "checkbowser" as "check browser": a non-Google web search did, and returned the programming library. The owner can confirm on Google, and should check Search Console → Manual actions, since a manual action would explain this too.
- **The homepage title** ends "| Check Bowser". The About page is "About Check Bowser: Sydney, NSW and ACT fuel prices", and its first line names checkbowser.app.
- **Every search page's footer** starts "**Check Bowser** (checkbowser.app): when to fill up in Sydney, and fuel prices across NSW and the ACT, Canberra included." The dashboard's footer names Check Bowser and checkbowser.app.
- **Structured data:** the WebSite `name` is "Check Bowser", with alternateName "Bowser", "checkbowser" and "checkbowser.app". This is the site name Google shows. The Organization gets alternateName "Check Bowser" and "checkbowser". `og:site_name` is "Check Bowser".
- **Not to be confused with** (owner, 8 Dec): Google now shows Check Bowser first for "checkbowser.app", and Search Console has no manual action. But its AI Overview mixed the site up with an unrelated iOS app, BOWSER Fuel Intelligence: national coverage and a $2.99 BOWSER+ plan, neither of which is ours. The About page gets a "Not to be confused with" section: no iPhone app, no paid tier, the Android app in testing, NSW and ACT only, and not connected to BOWSER Fuel Intelligence or SA Bowser. The same goes in `llms.txt` and in the Organization's `disambiguatingDescription`.
- Tests: the homepage title, the site name, the footer line and the disambiguation (133 pipeline tests pass).

## 2026-12-04 — Website analytics: named crawlers no longer counted, and a count of people (branch `web/bot-filter`)

PostHog's daily active users rose (170 on 4 Dec) while Search Console fell to 2 to 5 impressions a day. The rise was crawlers. They have empty storage on every page, so each page a crawler read got a new id and counted as a visitor. On 4 Dec, 136 suburb page views came from 136 ids and 136 sessions, all Desktop, 6 `$pageleave`s, around the clock. On 3 Dec, 15 views with a `www.google.com` referrer came in, all Desktop and 8 of them in one hour, when Search Console recorded 0 clicks.
- **The three trackers skip crawlers** (dashboard `template.html`, share page `share.html`, search pages `seo_pages.py`): nothing is sent when `navigator.webdriver` is set or the user agent names a crawler, PageSpeed's Lighthouse and Search Console's live test (Google-InspectionTool) included. The match needs `bot` followed by `/`, `;` or `)`, so a phone such as the CUBOT X30 still counts. Checked in Node against 15 crawler and 9 real user agents. The one crawler user agent it misses, ChatGPT-User, runs no JavaScript. This is best effort: the tracker sends no user agent, so whether this spike's crawlers named themselves isn't known, and the ones faking a Google referrer probably pass as a normal browser. Check after deploy: website ids with exactly one event a day should fall. If they don't, only the query below separates people.
- **`docs/ANALYTICS_PLAN.md`:** the rule, and a "people, not page loads" query (ids with 2 or more events a day, a floor since phones often skip `$pageleave`): at least 3 to 10 a day since 27 Nov, against 15 to 32 in mid-November to use in place of the starter dashboard's daily active users for the website.
- **Tests:** the three copies carry the same test (133 pipeline tests pass).

## 2026-12-02 — Pending items review: PR #72 live, the learner experiments merged, superseded Dependabot PRs closed

- **PR #72 merged** (`a1bf6d3`) and deployed by a manual `daily-forecast` run (46816334773), so the 2026-12-01 entry below is live. Checked on checkbowser.app: Content Signals in both robots.txt groups, `/openapi.json`, `/.well-known/api-catalog` (the dot-directory is published; served as `application/octet-stream`), `/fuel-price-apps-nsw/`, its footer link, and `ai_source` in the dashboard.
- **PRs #67 and #68 merged** (`277397d`): the experiment harness and `docs/MODEL_FAMILY_2026-11.md`; `model.py` untouched. `origin/main` was merged into `model/gbm-by-fuel` (CHANGELOG: both sides kept) without rerunning `model-experiment.yml`, since the push changed no experiment path. `VARIANTS` is now the 11-learner set plus the by-fuel variants: swap it before the next `model/` push.
- **Dependabot PRs #16 and #17 closed** as superseded: `tools/ci` already overrides node-forge (1.4.3) and minimatch (5.1.8), and eas-cli moves on purpose, not with a security update.
- **1.1.1 on Google Play, later on 2 Dec:** the first dispatch was stopped by the session's permission check; with the owner's go-ahead, `app-ci` run 46819427374 (`ship=play`) built EAS build 764d776b (versionCode 12) and submitted it to the internal track as a draft (submission ccb89f51). PostHog had shown 1.1.1 opening on 2 devices with R8 on. Rolling it out and promoting it is in HANDOFF → Owner to do.
- **Owner decision, later on 2 Dec:** keep the `ai-train=yes` Content Signal (HANDOFF → Product decisions).
- **Left for the owner** (HANDOFF → Owner to do): rolling out and promoting the 1.1.1 draft, and Dependabot alerts 72 and 73 (`glob`, fixed only in a new major).
- **Due checks:** weekly outlook scoring has started (the 23 Nov week is scored and indexable); `stations.json` has PDL; `meta.json` `tgp_last` is today and its only warning is the implausible-price filter (Thredbo, Mudgee).

## 2026-12-01 — AI assistants: who sends visitors, Content Signals, an API description, a fuel app comparison (branch `seo/aeo-free`; **live** 2026-12-02: PR #72 `a1bf6d3`, `daily-forecast` run 46816334773)

From a review of Cloudflare's AEO suite (August 2026) and other industry news this year; findings in `docs/SEO.md` → "Industry check, 2026-12-01". Only the free items; a weekly "do assistants name Bowser?" probe needs API spend and waits for the owner.
- **Visits from AI assistants are counted** (`ai_source` on `$pageview`, dashboard and search pages). Set when the referrer is an assistant's site or Android app, or the address's `utm_source` names one (ChatGPT adds `utm_source=chatgpt.com`). Only the assistant's name is sent, never the query. Baseline: 0 such visits in the 60 days to 1 Dec. `docs/ANALYTICS_PLAN.md` has the values and a query.
- **robots.txt says Content Signals** in both groups: `search=yes, ai-input=yes, ai-train=yes` (`SIGNALS`). Training crawlers were already allowed; this says so in the form Cloudflare's readiness check and others read. One line to change if the owner wants `ai-train=no`.
- **`/openapi.json` and `/.well-known/api-catalog`** (RFC 9727) describe the four public JSON files for agents; `llms.txt` links them. Licence scoped: station prices CC BY-SA, the wholesale, Brent and AUD/USD figures in `forecast.json` point to `meta.json` `license.excluded`. Top-level fields only, so it can't drift from `export_api.py`.
- **New page `/fuel-price-apps-nsw/`:** NSW FuelCheck, PetrolSpy, Fuel Map, My 7-Eleven, PetrolPulse, Fuel Daddy and Bowser compared (who runs it, where NSW prices come from, forecast, platforms, cost), "which one to use", and three quick answers with `FAQPage` data. Targets searches Google suggests: "petrol spy vs fuel check", "best fuel app nsw", "fuel price app nsw". Every fact about another app was checked on its own site or App Store listing on 1 Dec (`APPS_CHECKED`); the page says so and that Bowser wrote it. Its sitemap date and `dateModified` are that date, not the build day. Linked from every footer, the dashboard's links and `llms.txt`.
- **Not done, on purpose:** Cloudflare's tools (the site isn't behind Cloudflare; Markdown for Agents needs a paid plan), more `llms.txt` or schema work (studies this year show no citation lift), IndexNow (already live since 21 Nov).
- **Tests:** robots signals, the OpenAPI file and catalog, `clear()` leaving nothing, the comparison page and its sitemap date, and the two AI lists matching (132 pipeline tests pass). The AI matcher was checked in Node against 24 referrers and `utm_source` values (both copies).
- **QA audit** (independent, before commit): no blockers. Fixed: a Python escape in the JS regex (`\\.`), a quick answer that claimed other apps' refresh rates (now only Bowser's lag and driver reports), "no ads" for FuelCheck (not checked), Fuel Map's source (government feeds, not named as FuelCheck), the 7-Eleven lock wording (up to five stores within 250 km), `replay` in the track.json description, and a test that hard-coded the checked date.

## 2026-11-30 — Search recovery: fewer, stronger pages in search; station pages get their own figures (branch `seo/recovery`; **live**: PR #71 `ce0c34d`)

Most of the site left Google's index when the November 2026 core update finished (25 Nov Sydney time): impressions went from about 150 a day to under 20. The diagnosis is in `docs/SEO.md` → "Search Console readings", 2026-11-30.
- **Fewer, stronger pages in search.** Every page stays online and linked, and the thin ones get `noindex` and leave the sitemap.
  - **Stations:** a station page goes in search once its main fuel has 30 recorded days (`THIN_DAYS`, `Site.indexed`). With no history file, it isn't judged thin. Stations outside Sydney (about 15 days so far) join by themselves from about 18 Dec.
  - **Suburbs:** a suburb page goes in search once it has 2 such stations (`SUBURB_MIN`). A one-station suburb page repeats its station page.
  - **Effect on live data:** the sitemap goes from 3,524 to 1,177 pages (76 core, 204 suburbs, 898 stations).
  - **IndexNow:** submits the removed addresses once, so Bing rechecks them.
- **"The past year in numbers"** on Sydney station pages with 60+ days of history (`station_facts`, 853 pages today):
  - the year's lowest and highest price, with dates;
  - the share of days cheaper than the Sydney median;
  - 5c+ rises in the last 90 days (count, typical size, last one);
  - the 30-day change;
  - how long after a Sydney jump starts it usually rises (`profile.lag`).

  Slips (prices stuck far from the median) are left out by the chart's rule, now shared as `Site.aligned`. Station pages go from about 590 to 680 words.
- `llms.txt` describes what the sitemap now lists.
- **Checks:** pipeline tests 130 OK (3 skipped), with new tests for thin stations, one-station suburbs and the figures. A build from the live API (2,389 station files) gives the counts above.

## 2026-11-26 — Search: hub title says Sydney, a sitemap per page group (branch `seo/research-1126`; **live**: PR #69 `c0fe0a9`)

The first technical review of the launch, read through the Search Console API, PostHog and PageSpeed. Findings are in `docs/SEO.md` → "Search Console readings", and new keyword research in "Keyword research, 2026-11-26".
- **Hub title:** "Sydney, NSW & ACT fuel price check: cheapest petrol today | Bowser". The description now starts "Sydney, NSW and ACT…", and the H1 is unchanged.
  - Why: "fuel price sydney", the top query, and "nsw fuel price check" were landing on `/brands/` (positions 48–80), whose title says Sydney.
- **Sitemap split:**
  - `sitemap.xml` is now a sitemap index of `sitemap-pages.xml`, `sitemap-suburbs.xml` and `sitemap-stations.xml` (`sitemap_group()`, `SITEMAP_GROUPS`). Each child's `lastmod` in the index is its newest page.
  - Search Console reads the children from the address already submitted, and reports indexing per group. That answers whether station pages are judged thin.
  - `clear()` removes the child files too.
- **IndexNow:** `indexnow.load()` reads either a sitemap or an index. A local index's children are read from beside it; a live one's are fetched. On the first run after the switch, the live sitemap is still a single file, and that is read as before (checked against the live 3,554-URL sitemap).
- **Owner, done 2026-11-26:** asked Google by hand to index 10 priority pages, including `/fuel-price-forecast/`, which was "crawled, currently not indexed".
- **Checks:** `python -m unittest discover -s sydney/pipeline` 129 OK (3 skipped). Tests cover the index, each URL's group, and IndexNow on both formats.

## 2026-11-25 — Learners by fuel: shared LightGBM stays; diesel-only model is a lead (experiment only; merged 2026-12-02 as PR #68, `277397d`)

The owner asked whether different fuels do better with different models (`docs/MODEL_FAMILY_2026-11.md` → "By fuel"; branch `model/gbm-by-fuel`, run 45548659385).
- **Harness:** per-fuel scoring of every learner (paired error with intervals, app saving), per-fuel seed gaps, models fit on one fuel's rows (`lgbm_pf`, `catboost_pf`, `linear_pf`), and `pick_by_fuel`: each fuel's model chosen on pre-2025 rows and judged on 2025-on. The rule was fixed before any by-fuel result. QA audit (subagent): no blockers. Fixed before the run: an honest holdout statement, a 3-day check, no pick without seed runs, a stable bootstrap seed per scope, outcome-dated choice cut.
- **`pick_by_fuel` fails.** It chose CatBoost for every fuel (6–10% better before 2025 on petrol, 17% on diesel), but on 2025 on its pooled 7-day error was −0.02c [−0.26, +0.24], U91 was +0.33c worse, and the saving fell 0.07c pooled and 0.13c on U91. Choosing on every year would have shown −0.12c: the selection bias.
- **Petrol LightGBM is better pooled.** LightGBM fit on one petrol fuel is worse (P95 +0.29c, P98 +0.33c).
- **One per-fuel finding:** the LightGBM+XGBoost+CatBoost average holds on P95 in 2025 on (−0.18c), but P95's calls don't gain (−0.04c) and it costs about 5× the fit time.
- **Diesel is the lead.** All three diesel-only models beat the shared model on diesel in 2021–26 (−0.20 to −0.30c, 8–12%), and point the same way in 2025 on, though the intervals include 0. The effect on diesel calls is mixed (−0.09 to +0.14c) and too small to judge.

## 2026-11-25 — Which learner: LightGBM stays (experiment only, nothing published changes; merged 2026-12-02 with PR #68)

A senior-DS comparison of LightGBM with XGBoost and other model families (`docs/MODEL_FAMILY_2026-11.md`; branch `model/gbm-compare`).
- **Harness:** `experiment.py` takes a learner per variant, runs all four horizons, scores range coverage and fit time, averages saved predictions into ensembles, and adds paired 3-month block-bootstrap intervals (`--compare`). `model-experiment.yml` installs a separate hash-locked `requirements-experiment.txt` (xgboost-cpu, catboost; shared pins = production's) and supports `[quick]` smoke runs. `model.py` and production requirements are untouched (`same-forecast` passed).
- **Decision rule** fixed in the docstring before any result; at most a shadow trial, since 2026 was already used to choose.
- **Run 45540309359:** `base` reproduces the production backtest exactly (42,895 rows). XGBoost matched to LightGBM (same Huber loss via a custom objective, leaf-wise, 15 leaves): 7-day error −0.011c [−0.037, +0.012], inside XGBoost's seed noise (1-day error borderline worse, +0.006c pooled). CatBoost, LightGBM linear trees, linear regression, ExtraTrees and an LGBM+XGB+CatBoost average all fail the rule (the average is closest: −0.15c 7-day error, but within CatBoost's seed gap on U91, no gain in the calls and about 5× the fit time).
- **Findings:** trees beat linear by 0.8c at 7 days; lower MAE didn't give better calls; CatBoost's seeds differ by 0.14c; shock-month range under-coverage (70–74% at 7 days) is the same for every learner, so it lives in the range layer.
- **QA audit (subagent):** no blockers; fixed before the first run: ensemble fit time as the sum of members, seed gaps defined per family (+ `extratrees_seed2`), quick-run banner, 3-month moving blocks with shared draws, CatBoost `boosting_type="Ordered"` explicit.

## 2026-11-25 — Widget and alerts say "premium diesel" (**live**: PR #65, `4cd0dc7`, `app-ci` run 45516676023, OTA at runtime 1.1.1: preview `e66cf46c`, production `7ff2601d`)

Follow-up to the premium diesel change: the widget and notifications showed a premium-only station's price as plain "Diesel".
- **Widget:**
  - `WStation` carries `pd`, and `compactStations` applies `withPremiumDiesel` itself. A raw copy read with `getQueryData` (the app's persisted cache, which skips the query's `select`) gets the same rule.
  - A widget row has a `tag` ("Premium"). `rowSub()` builds line 2 as advice, then distance (Nearest), then tag, so a narrow row cuts the tag first and never the distance. The same applies on iOS, including stale rows.
  - The screen-reader label says "premium diesel" once, before the price.
  - The small widget's one line ("259.9 · BP Ryde") is unchanged: no room, and its fuel chip already says Diesel.
- **Rise alert:** "Your cheapest: BP Ryde premium diesel 259.9." (`cheapestPick` → `premium`).
- **Drop alert:** "Premium diesel at your pinned station: …" (`dropOf` from the row's or the station file's `pd`).
- **QA audit (subagent):** no blocking bugs. Fixed from it:
  - the distance cut off in Nearest mode;
  - "premium" read twice;
  - the raw persisted cache reaching the widget.
- **Left:** a widget snapshot saved before this change has no `pd` until its next refresh (up to 2 h).
- **Checks:** tsc and lint clean, jest 500/500 (`diesel.test.ts`: 9).
## 2026-11-25 — Diesel station forecasts: no mean reversion (data science review of premium diesel; **live** at the next `daily-forecast` run: PR #64, `33894f8`, `pipeline-ci` on main passed)

The owner asked for a review of how the model handles premium diesel (PDL). PDL station forecasts borrow DL's market (`fuels.py` `MARKET`), so the review covered DL too.
- **Snapshot check (42 days, 13 Oct – 25 Nov; descriptive only, no training):**
  - The PDL-only median sits a steady 5.1c ± 1.2c above DL's.
  - The DL forecast transfers well. At station level, 7-day error is 4.90c for PDL-only stations against 6.03c for "no change" (−19%); DL stations get 4.71 vs 5.89 (−20%). Direction agrees as often (0.71 for both).
  - Mean reversion with an approximate typical gap made both worse: PDL +9.7%, DL +6.1%.
- **Experiment on Actions** (`station_experiment.py` gains a by-fuel table; run 45515505539, years of history, trained on the first half, tested on the second). The decision rule was fixed before the run:
  - **Petrol keeps the pooled table.** U91 7-day error 6.66 → 5.72c, 14-day 8.09 → 6.59c. E10, P95 and P98 are alike, and a per-fuel table adds nothing.
  - **Diesel: the pooled table does harm.** 7-day error 3.92 → 4.60c, 14-day 5.47 → 6.39c. For stations 8c+ above their usual price, 7-day error goes 5.91 → 8.69c. It is fitted mostly on petrol's weekly cycle, which diesel doesn't have.
  - DL's own table helps only a little (7-day 3.84, 14-day 5.24). It misses the rule on one cell: 7-day x0 ≤ −6 improves by only 0.05c.
  - **Per the rule, diesel gets no reversion.**
- **Change:** `station_api.py` `NO_REVERT = {"DL"}`. DL and PDL station forecasts are the Sydney DL path, damped and lag-shifted, with no reversion term. Expected effect, from the experiment's test half: DL station 7-day error about 4.60 → 3.92c (−15%) and 14-day 6.39 → 5.47c (−14%).
- **Not changed:**
  - PDL's typical premium. `station_profile.py` would need PDL history to compute it, and with no reversion for diesel it would only feed the "above its usual" advice.
  - The advice's "above its usual" for DL. That is a separate rule and wasn't tested here.
- **Side note:** over the 6 weeks, the Sydney DL forecast under-called the fall (forecast −2.8c vs actual −4.9c per 7 days, in a falling market). That is roadmap item 5's territory (`model/wholesale-trend`), not changed here.

## 2026-11-25 — Premium diesel (PDL): the diesel stations that were missing (**live**: PR #62, `5602a93`, `app-ci` run 45513418524, OTA at runtime 1.1.1: preview `56911fde`, production `bd514a5f`; site and API at the next `daily-forecast` run)

Before the merge, `pipeline-ci` run 45513067106 built the whole site from real data: 2,402 station files, no fail-soft warnings, health OK. Its `stations.json` has 846 Sydney diesel stations, 586 of them premium-only (before the change: 260).

A user said their station didn't show under Diesel. NSW FuelCheck has two diesel codes, `DL` (Diesel) and `PDL` (Premium Diesel), and Bowser kept only `DL`. In today's snapshot **846 Sydney stations sell diesel, but only 260 list `DL`. 586 (69%) list only `PDL`**: nearly every 7-Eleven, most BP, Metro, Ampol Foodary, EG Ampol and Shell Reddy Express. PDL is a premium-grade diesel (extra additives) sold under brand names; any diesel vehicle takes either.
- **Data (42 archived snapshots, 13 Oct – 25 Nov, Sydney):**
  - The PDL-only stations' median sits 3–7c above the DL median every day, and the two move together (both down about 23c over the period).
  - Where a station lists both, PDL is about 3c dearer (middle 80%: 2–4c).
  - The raw snapshots keep PDL. The stored monthly extracts didn't: `fetch.py` filtered them to `FUELS`. It now keeps PDL, and `lacks_fuel` re-pulls the last three months on the next run, as it did for P95. Every other reader of those files (`build_history.py`, `station_profile.py`, `station_experiment.py`) still filters to `FUELS`.
- **Data science call:** PDL is a **station-level fuel**, not a sixth tracked fuel.
  - It is never in Sydney's medians, the regions, the model, the backtest or health.
  - A station's PDL forecast and advice borrow DL's market (they co-move), with no "above its usual" call, because `station_profile.py` doesn't track PDL.
  - No new fuel chip: a sixth chip crowds the 360 dp fuel bar, and a diesel driver wants every diesel station under Diesel.
- **Pipeline:**
  - `fuels.py`: new `STATION_FUELS` (FUELS + PDL) and `MARKET` (`PDL -> DL`).
  - `update.py`: PDL stays in the station list (`stations_today.json`), but not in the daily rows.
  - `build.py` `advise()` and `station_api.py`: PDL's forecast, band and advice come from DL's market; PDL's station history comes from snapshots and today's prices.
  - `export_api.py`: PDL prices are quarantined against their own median.
  - The API carries it as `p.PDL` (and `hist.PDL`, `fc.PDL` in station files). It is never written into `DL`, so nothing that aggregates station prices mixes the two.
- **The rule, applied the same way in all four clients (app `lib/diesel.ts`, dashboard, share page, search pages):**
  - A station that lists no regular diesel shows its premium diesel as its Diesel, marked premium.
  - A station that lists both keeps regular diesel; the premium price is shown on its own.
  - In the app, on load, `p`, `hist` and `fc` keep only the five `Fuel` keys, so nothing keyed on `Fuel` meets an unknown key.
- **What users see:**
  - Lists and pin rows: "· Premium" after brand and suburb, and "premium diesel" in the screen-reader label.
  - Map card: "Premium diesel 263.9".
  - Station page: "Premium diesel · today" and "The only diesel this station lists is premium diesel." A station with both shows "Premium diesel here: 261.9 c/L".
  - Dashboard row details: the same notes. Share page: "Premium diesel".
  - Search station pages: "premium diesel 263.9c" and a "Premium diesel" card.
  - The gap to the Sydney (or regional) diesel median is still shown: it is what the driver pays against regular diesel.
  - Brand stats (app Trends, dashboard) leave premium-only prices out, so 7-Eleven doesn't read as a dear diesel brand.
- **Older app builds:** they ignore `p.PDL`. The station page filters by a fixed fuel list, and the widget copies the key without using it. They keep showing what they showed before; the OTA brings the stations.
- **Checks:**
  - Pipeline unit tests: 129 OK, including a new `test_premium_diesel`.
  - App: tsc and lint clean. jest 492/493; the 1 failure (`drops.test.ts`, pending drop log) also fails on unmodified `main` locally.
  - New `diesel.test.ts`: 7 tests.
  - Inline page scripts parse.
- **QA audit (subagent): no crash, no Sydney median or model touched. Fixed:**
  - **Station file vs list:** a DL history is forward-filled for up to 30 days after a station stops listing DL. So the app's history-based test could keep a stale regular diesel on the station page while the list showed premium.
    - `station_api.py` now writes `pd: 1` in the station file, the same test as the row, and the app trusts it. It falls back to the history test for older files.
    - The station's old `typ.DL` profile is dropped for a premium station.
  - **Charts:** Sydney stations' PDL charts would have shrunk each time a monthly extract landed (`_snapshot_events` skips covered days). Fixed by keeping PDL in the extracts (above).
  - **Search pages:** premium prices went into diesel medians and brand averages. A new `reg()` keeps them out of every average, but they still list and count for "cheapest". The brand page falls back to premium prices for a brand with no regular diesel.
  - **Search station pages:** charts and forecast text read `hist.PDL` and `fc.PDL` for a premium station (on a copy of `details`).
  - **App:** a stations copy saved on the phone by an older build is normalised through the query's `select`.
- **Follow-ups:**
  - The widget and drop-alert text say "Diesel", not "premium diesel", for a premium-only station: `compactStations` doesn't carry `pd`.
  - Decide whether PDL earns its own tracked series once a year of snapshots exists.
## 2026-11-25 — Review of the 2026-11-24 changes: six small fixes, a date-bound test, and the 1.1.1 Play build that didn't happen (branch `fix/review-2026-11-24`)

A review of everything merged on 24 Nov (PRs #54, #56, #58, #59, #60, #52): CI, the live site in a mobile browser (no console errors, no overflow; Belconnen and Queanbeyan compare with Canberra's 218.9c, Coffs Harbour and Broken Hill with their own, Parramatta with Sydney's), the API, the sitemap and the code.

**Found, not code: no 1.1.1 build reached Play.** The `play` job of the #54 merge (`app-ci` run 45278865562) failed: the Expo free plan's Android builds for the month were used up (they reset Tue 1 Dec 2026). EAS had already moved versionCode 10 → 11. The preview APK (EAS build `b39b8bdc`) did build and the update notice points at it, so sideloaded testers have 1.1.1. Because runtime = appVersion, the production-channel OTAs of #58 (`5ac6fb0a`) and #60 (`3e2e1783`) are at runtime 1.1.1, which no Play install has (Play: 1.0.1 closed test, 1.1.0 internal draft). HANDOFF corrected.

Fixes (app and dashboard):
1. **Map groups said "Old" for current prices** (`station-map.tsx`, `template.html`). A group whose lowest price would undercut the Cheapest tag (one at the view edge) hides that price; the new pill then fell back to "Old". It now shows the count only; "Old" is kept for a group with no current price.
2. **A fill logged from the map could save yesterday's Sydney median** in its savings record. The map's card now passes the median only when the forecast is today's, as the station page does.
3. **"Gaps are to the X median" looked at the first row only** (Today in the app, the dashboard list). Near a market edge a list mixes Sydney and a region, or two regions: then the note said every gap was to the first row's market, or nothing when a Sydney row came first. `lib/market.ts` `marketNote` (and `marketNote` in the template) look at every row shown: one local market → as before; a mix → "Each gap is to the median of the station's own area: Sydney, Canberra."
4. **Undo's timer could clear a newer fill's note** (`fill-sheet.tsx`): the 1.5 s "Fill removed." timer is now an effect cleared when the note goes, so logging another fill straight after an Undo keeps its note and Undo.
5. **Widget cache from before `out` was kept** (`widget/logic.ts` `isFresh`): such a cache read every station outside Sydney as Sydney (gap to the Sydney median, old after 8 days). A cache with more than 1,200 stations and none marked `out` is now refetched.
6. **Station page, minor** (`station/[id].tsx`): with the station's own file loaded but its `stations.json` row missing, a Sydney station showed no gap; the station file alone now decides (no `out` = Sydney).

Also: `drops.test.ts` read the real clock in `setDrops(false)` and started failing once 24 Nov 2026 07:30 passed (locally on 24 Nov; it would have failed every CI run from now on). The test pins `Date.now` for that call.

Checks: app typecheck and lint clean, jest 491 pass (new: `marketNote`, the old-cache refetch); dashboard script parses (`node --check`) and the template's `marketNote` gives the same answers as the app's on the same cases. Not seen on a phone.

## 2026-11-24 — User feedback round: brand, one-finger map, Canberra medians, previews, cleaner map, quicker fills (**live**: PR #60, `1adbbac`, `app-ci` run 45323838165, OTA at runtime 1.1.1: preview `c595f3d9`, production `3e2e1783`; site, `regions` and `og/today.png` from `daily-forecast` run 45324718520, a manual run)

Six pieces of user feedback, each built and checked before the next (branch `ux/brand-map-act`, one commit each). Design and data calls made as the designer / data scientist (owner delegation).

1. **Brand colours from the logo** (`ccbd539`). "Looks AI made; colours don't match the logo." Amber drop on ink: amber marks the one primary action and the selected fuel; links deep amber (no blue but the "you are here" dot); warm neutrals; the Wait card is ink with an amber line, Act an amber card, Calm neutral; uppercase tracked labels became sentence case. App `theme.ts` (+ `brand`, `onBrand`, `link`, `sel*`, `note*`), web `:root`, share page, SEO pages and the badge. Reviewed with the Impeccable design skill (installed at user level). Details: `docs/DESIGN.md` "Brand pass".
2. **One-finger web map** (`a0352f3`). At rest a finger scrolls the page past the map; one tap wakes it (one finger moves it, the wheel zooms; amber outline and a Done button); Done, Escape, a tap outside or scrolling it away rests it. New event `web.map_woken`. The app's map is full screen, so already one finger.
3. **Each station against its own market** (`a1c4341`). An ACT driver saw a Belconnen station "14.5c dearer than the Sydney median" (it was 5.0c under Canberra's). `local_median.py`: a station outside Sydney gets its regional centre's median (the region pages' regions; current prices; 8+ per fuel, else none). `stations.json` gains `rg` and `regions`, the dashboard data too. App (`lib/market.ts`): station page, lists, map card, share text; web rows and map card; Today and the web list say whose median and that the call is Sydney's. On 24 Nov data: 23 regions, 828 of 1,526 stations outside Sydney covered; Canberra U91 219.8c (67).
4. **Link previews for every channel** (`f557ee3`). Instagram cut the card ("owser"). `og_image.py` (Pillow, Inter OFL in `pipeline/fonts/`) keeps every word inside a centred 4:5 crop and is drawn each run with today's call (`og/today.png?d=<date>` on the dashboard); `static/og.png` is the same layout without a call. og:image size and alt, twitter:image, and a card for the share page (it had none). Pillow added to `requirements.in`/lock.
5. **Cleaner map** (`c3d5a6f`), web and app. A group is one neutral pill (lowest price + count dot) instead of a circle and a floating "from" label; tags show only the price until street level (zoom 14; brands kept on pinned, selected and cheapest); only the cheapest third in view is green; wider grouping (web 36→64, app 60→72).
6. **Fill logging in two taps** (`622245e`). The sheet opens ready to save (today's price, full tank); litres are chips (full, half, other); the price is typed only if different; saving shows Undo instead of confirming. "Filled up" added to the map's station card (replaces Details; the name opens the station).

Also in the PR: CodeQL hardening of the dashboard list (the empty-list message is built as text; regional figures go into HTML as numbers, the region name escaped), and Impeccable setup (`docs/PRODUCT.md`, `.impeccable/config.json` with its design hook on, DESIGN.md paths from the repo root).

Checks: app typecheck and lint clean; jest 486 pass locally, 1 fail (`drops.test.ts`, local only: it passes in CI); Python 128 pass (3 skip without Pillow locally; CI installs it). Verified in headless Chrome: web light/dark, map gestures with touch events, Belconnen list, previews at wide/square/4:5, app screens via the web build against a local `stations.json` with regions. **Not seen on a phone:** the app's map markers (react-native-maps doesn't render on the web build), the fill sheet's keyboard, the brand colours on Android.

## 2026-11-24 — Web and app: NSW and ACT coverage wording (**live** in the app: PR #58, `a58375c`, `app-ci` run 45312473157, OTA at runtime 1.1.1: preview `e912f426`, production `5ac6fb0a`; the site follows at the next `daily-forecast` run)

Station coverage is every station in the NSW FuelCheck feed: NSW and the ACT stations that report to it (2,381 priced on 24 Nov, 62 in the ACT). The forecast is fitted on and covers Sydney only. Each "Sydney"/"NSW" mention was sorted into coverage (stations, prices, maps, search, counts: now "NSW and ACT" or neutral) or forecast (model, median, cycle, call: stays "Sydney"); nothing was find-and-replaced. Branch `site/nsw-act`.
- **State from the address** (`update.py`): `stations_today.json` rows gain `state` (the token before the postcode); `build.py` adds an optional `st` ("ACT") to a station in `stations.json` only when it isn't NSW (no field renamed or removed; documented in `fields`). `seo_pages.state_of()` uses it, with the postcode ranges as the fallback, so Hume ACT 2620 (18801, 18821), which shares its postcode with Queanbeyan, is ACT in titles, descriptions, ItemList and JSON-LD `addressRegion`.
- **Address cleanup** (`update.py`): `tidy_address()` turns "NEW SOUTH WALES" into NSW, drops a trailing ", AU" and a comma before the state, for postcode, suburb and state only. Sydney (`syd`) is still decided on the address as it came, so `daily.csv` can't change: checked on the 24 Nov snapshot (1,310 Sydney stations, identical set); the only stations whose postcode or suburb changed are Metford 18481 (was pc 0, suburb "NSW"), Uralla 20501 (was no postcode), and the five below. `SUBURB_FIX` (by station code) for addresses the regexes can't split: Fyshwick 18781 (was "Fyshwick Wiluna"), Manuka 18782 ("Express Manuka"), Macquarie 18811 ("Postcode 2614"), Acton 20527 ("Daley Road Acton"), Lyneham 20582 ("Postcode 2602"). `/fuel-prices/fyshwick-wiluna-2609/` and `/fuel-prices/express-manuka-2603/` stop being built and will 404 (the search pages are rebuilt from scratch each run; there is no redirect mechanism).
- **JSON-LD** on station pages: `streetAddress` for ACT addresses too (`(NSW|ACT)`, on the tidied address), and `addressRegion` from `st` or the address.
- **Wording, site** (`seo_pages.py`): ACT suburb pages say NSW FuelCheck "also lists prices for ACT service stations that report to it" and that Canberra prices change less often; other suburb pages outside Sydney say the forecast covers Sydney only (no more "every NSW service station must report… and adds a forecast" on either). Counts that include the ACT say "NSW and ACT": hub H1 and lead, station index H1, title and description, the homepage description ("today's prices at N NSW and ACT stations", was "live prices at N NSW stations"), the hub's Dataset name, description and `spatialCoverage`, llms.txt's opening line. Hub FAQ, About and the FuelCheck guide gain the ACT sentence; the footer link "Sydney fuel prices" (to the all-stations hub) is now "Fuel prices". The hub `<title>` was left to the SEO pass (below).
- **Wording, dashboard and share page**: "No suburb matches" (was "No NSW suburb matches", also in the app's area picker); the tagline adds "where it's cheapest across NSW and the ACT"; the sources note says which stations are covered and that the forecast covers Sydney only. The share page no longer compares a station outside Sydney with the Sydney median.
- **The "Price only" reason** is now "Outside Sydney: prices only, no forecast" (`build.py` `NA` and the copy in `template.html` that rebuilds it; the two must match). Advice codes and JSON fields unchanged.
- **Freshness outside Sydney (PM decision):** a price at a station outside Sydney (`out`, the ACT included) is old only from day 21, not day 8: it stays in region and nearby top lists, medians and "cheapest in view" until then, "Check price" comes from day 21 (`build.py` `OUT_STALE = 20`, was day 11), and from day 8 to 20 it reads "Unchanged since 12 Nov" (the stations file's date less the age) in a neutral style instead of "N days old"; from day 21 the old warning style as before. Sydney is unchanged (old from day 8, "Check price" from day 11). Why: prices outside Sydney don't run on the weekly cycle and many stations, Canberra's especially, leave a correct price unchanged for weeks, so the Sydney rule was hiding current prices (on 24 Nov: 483 prices outside Sydney were 8 to 20 days old, 76 of the ACT's 211). One rule everywhere: `seo_pages.py` (`OUT_STALE`, `fresh()`, `held()`), `template.html` (`isOld`, `held`), `share.html`, the app (`filters.ts` `OUT_STALE_DAYS`, `isStale(age, out)`, `isHeld`; `format.ts` `unchangedText`; `map.ts` `cheapestOf`; Stations list, map, card, station page, Today's "Best near you", the filter switch "Old prices: over 7 days, 20 outside Sydney") and the widget (`logic.ts`, which now keeps `out` in its snapshot; note "same since 12 Nov").
- **Store listing** (`docs/PLAY_STORE.md`, not yet pasted into Play): "NSW and ACT service stations", "across NSW and the ACT", "a 7-day forecast for each Sydney station" (was "every station's … 7-day forecast", which stations outside Sydney don't have), and "The fill-or-wait forecast covers Sydney only. Elsewhere in NSW and the ACT you get today's prices." Government source line and "not a government app" disclaimer untouched. Short description left for the SEO pass.
- `DATA-LICENSE.md`: Bowser publishes every station in the feed; the forecast uses Sydney prices only (was "filters it to Sydney").
- App: JS only (OTA to runtime 1.1.1). `Station.st` added to the type.
- Tests (writer pass; final counts under QA below): Python 112 pass, 1 new test covering Hume ACT state, ACT and outside-Sydney suburb wording, "NSW and ACT" counts, ACT `streetAddress`, the 20/21-day boundary; `ci_outside.py` gains Hume ACT 2620, "NEW SOUTH WALES", ", AU" and a price back-dated 10 days that must stay "Price only". App: 7 new tests, 480 pass (`isStale`/`isHeld` boundaries, the list at 20/21 days, `unchangedText`, `cheapestOf` outside Sydney, the widget's snapshot, note and nearby list); typecheck and lint clean; `drops.test.ts` "keeps a pending drop…" fails with and without this change (date-dependent, not touched here).

**SEO** (`seo_pages.py`, `docs/PLAY_STORE.md`; spec `docs/MARKETING_NSW_ACT.md` section A). Titles about the forecast or Sydney medians (dashboard, fuel pages, guides) stay Sydney; every figure is computed at build time.
- Hub `/fuel-prices/`: title "Check NSW and ACT fuel prices: cheapest petrol by suburb | Bowser" (65; was "Check NSW fuel prices today: …"); description "NSW and ACT petrol prices for {day}: Sydney U91 median …, Bowser’s call: … Cheapest fuel in N suburbs." (was "NSW and Sydney petrol prices…"; now ≤155). A `#canberra` block above the regions table (Canberra median, cheapest station, gap to Sydney, link); the table is "Fuel prices outside Sydney (NSW and ACT)"; FAQ adds "Does Bowser forecast Canberra prices? No…". Dataset `creator.areaServed`: New South Wales and Australian Capital Territory (spatialCoverage was already both).
- Canberra page, same URL `/fuel-prices/canberra-and-queanbeyan/` (no new Canberra/ACT URLs, no redirects): title "Canberra fuel prices today: U91 from Xc | Bowser" (`REGION_TITLE`; fallback "Canberra fuel prices today | Bowser"); description "Canberra petrol prices for {day}: … from Xc at {station}, median Yc (Zc over Sydney). N ACT and Queanbeyan stations compared." (≤155; the fuel name, then the station, give way first). H1 unchanged. New: ACT vs Queanbeyan median line; "Cheapest U91 by Canberra district" (5 cheapest per district from a postcode map, `DISTRICTS`; Hume ACT 2620 with Fyshwick; the NSW side as "Queanbeyan and surrounds (NSW)"; anchors per district); FAQ with FAQPage schema (cheapest today; "Does Bowser forecast Canberra prices? No…, covers Sydney only"; where the prices come from: ACT stations that report to NSW FuelCheck); ItemList; sitemap priority 0.9. A suburb literally named "Canberra" gets its postcode in its title, so titles stay unique.
- ACT and Canberra-region (Queanbeyan) station pages: "Cheapest {fuel} in Canberra today" → the Canberra page replaces "Cheapest {fuel} in Sydney today" (and the duplicate region link); breadcrumb gains "Canberra". Sydney and other regional stations unchanged.
- Footer link "NSW and ACT fuel prices" (writer's interim "Fuel prices"); fuel pages' table "… prices outside Sydney (NSW and ACT)".
- Dashboard: meta description keeps the writer's wording ("… with today’s prices at N NSW and ACT stations"), with a shorter fallback (". Prices at N NSW and ACT stations.") when the longest call and a 4-digit count would pass 155; `WebSite.description` "Fuel prices at every NSW and ACT station that reports to NSW FuelCheck, and a Sydney forecast of when to fill up."; `areaServed` both states on Organization and WebApplication. Title stays.
- llms.txt: "…New South Wales and the Australian Capital Territory, Australia. It shows today's price at N service stations (including M ACT stations that report to NSW FuelCheck)… a forecast for Sydney only…"; heading "Regions outside Sydney (NSW and ACT; prices only, no forecast)"; an ACT example URL (the ACT suburb with most stations).
- Play: proposed short description "Sydney petrol price forecast: fill now or wait? Cheapest fuel in NSW and ACT." (77) added as a "Next listing" block; live text untouched.
- ACT suburb pages: description "Petrol prices in Belconnen, Canberra ACT 2617 …" when it fits in 155 (else as before); the "see all" line links to the suburb's district section on the Canberra page ("Belconnen on the Canberra page", only when that section is built).
- `/brands/costco/`: when an ACT Costco has a current U91 price, one line with that price and a link to the Canberra page (from the data).
- Deferred: Tuggeranong/Woden district pages, per-fuel Canberra anchors.

**No Sydney gap outside Sydney** (PM/UX decision). A station outside Sydney (`out`) no longer shows its gap to the Sydney median: app list rows (`station-row.tsx`), the app map's selected-station card (`station-map.tsx`), the station page (ticker line, the chart's Sydney median line and its key, the "Avg gap" tile, the shared message, the fill sheet's "Xc under the Sydney median" line and the "Logged…" note; also the list-fallback card), the widget row note (`logic.ts`: blank instead of "+3.2c"), and the dashboard list row and map card (`template.html`). Sydney stations unchanged. Open question for the PM: the Savings tally (`savings.ts` `fillSaving`) still values a fill outside Sydney against that day's Sydney median from history.json, whatever the fill sheet stored; not changed here.
- Tests: Python 114 pass via `unittest discover` (pytest isn't installed here) (new: Canberra page title/description/districts/FAQ, hub areaServed and Canberra block, ACT and Queanbeyan station links to the Canberra page, llms.txt and footer, home areaServed and description length for every call with 2,382 stations; ACT suburb description and district link; the Costco ACT line; a template guard for the dashboard gap). App 482 of 483 pass (new: widget row outside Sydney has no gap note; ticker/chart with no median); the one failure is the known date-dependent `drops.test.ts`; typecheck and lint clean.

## 2026-11-24 — Links: a free cycle-stage badge, the news pitch and showcase kit (roadmap item 9) (**live**: PR #56, `7c6207b`, `daily-forecast` run 45280618902)

- **Badge** (`seo_pages.py` `badge_svg` / `write_badge`, `export_api.py`): `https://checkbowser.app/badge/sydney.svg`, a 360 × 104 image for other sites. It shows where Sydney is in the petrol price cycle (stage, day since the last jump or "A jump began today", the day it is for) and credits "Data: NSW FuelCheck".
  - It has fixed colours, system fonts, every text escaped, no script and no links inside the image.
  - Without a stage it shows Bowser's U91 call; without that, a plain badge.
  - `export_api.py` writes it after the search pages and apart from them, with a hard-coded image if even that fails, so the address never 404s on the sites that embed it.
- **One stage for everything:** `Site.stage()` is now the module-level `cycle_stage()`. The cycle page, forecast page, badge and the pitch trigger use it. The "A jump looks likely soon" threshold is named `JUMP_LIKELY` (0.35, unchanged). A last jump dated after today now gives no stage instead of "Near the top".
- **`/badge/` page:** a preview, the code to copy (an `<img>` in a link to `/petrol-price-cycle/`, shown escaped), what each stage means, and terms (free, keep the link and the FuelCheck credit).
  - It's in the sitemap and `llms.txt`, linked from every page's footer and from the cycle page. Its styles are in the hashed stylesheet; no inline style or script.
- **`docs/OUTREACH.md`:** the news pitch kit for the owner to send (the trigger is the badge's "A jump looks likely soon", a template, honesty rules, a log), and the API.NSW Showcase findings and listing text for the owner to submit (no submission route except the Support form's "Others"; best sent once the app is public on Play). Nothing is sent automatically; an automatic heads-up is an open owner decision.
- Tests: 7 new (`test_badge.py`: the SVG parses, stage and day, "A jump began today", a long call cut at a word, the jump threshold, the U91 fallback with a hostile head escaped, the plain fallback written on bad input, long heads narrowed, the page snippet escaped, sitemap, `llms.txt` and the cycle page link).

## 2026-11-23 — Bowser 1.1.1: Play Console fixes (R8 on, any orientation on Android, edge-to-edge tracked)

Google Play Console flagged three issues on release 1.0.1. Native, so 1.1.1 (`app.json` `version`, `release_notes.txt`). Branch `app/play-console-fixes`.
- **"DEX code optimization below threshold: obfuscation 1%" (deadline Feb 2027): R8 is on.** `expo-build-properties` `enableMinifyInReleaseBuilds: true`; `enableShrinkResourcesInReleaseBuilds` stays off (React Native looks resources up by name at runtime, and the widget layouts are referenced indirectly).
  - R8 was off from 0.3.0: react-native-android-widget crashed on launch under R8 full mode (its issue #159: `WorkDatabase_Impl.<init>()` stripped). Upstream closed it in widget 0.26.0 by moving to `work-runtime` 2.12.0, with no rule changes. We stay on 0.23.0 (our patch would need redoing) and keep the existing keep rules, which match the failure reported there (Room database, `InputMerger` and `ListenableWorker` constructors, the widget package). Two more reasons they should hold: Gradle is expected to resolve `work-runtime` to 2.10.5 (`expo-background-task` asks for it, the widget for 2.8.1), and `expo-updates` ships `-keep class * extends androidx.room.RoomDatabase { <init>(); }` itself.
  - `expo-background-task` / `expo-task-manager` (Android background refresh, 1.1.0) run on the same WorkManager, so they depend on the same rules; the comment in `app.json` says so.
  - Other native libraries checked, no rule added: reanimated, worklets, svg, screens, notifications, updates, task-manager, background-task and expo-modules-core ship consumer rules; expo-sqlite's JNI classes are `@DoNotStrip` (kept by expo-modules-core's rules); posthog-react-native has no Android code; react-native-maps relies on Google Play services' own rules.
  - Crash stack traces: the Play build is an app bundle (`eas.json` production `app-bundle`), and Play takes the R8 mapping file from the bundle itself (AGP 4.1+, Play Console help 9848633), so nothing to upload by hand. The sideloaded preview APKs' stacks stay obfuscated (no mapping kept).
- **"Remove resizability and orientation restrictions" (Android 16 ignores them on large screens): Android follows the rotation; iPhone stays portrait.** Expo has one `orientation` for both platforms, so `app.json` keeps `"portrait"` (iOS `UISupportedInterfaceOrientations`) and the new `plugins/with-any-orientation.js` sets MainActivity's `android:screenOrientation` to `unspecified` (what Expo writes for `"default"`). Nothing sets `resizeableActivity` or an aspect ratio; the SDK 58 template's `configChanges` already has `screenLayout|smallestScreenSize`, so a fold or a resize doesn't restart the app. `with-optional-features.js` is unchanged.
  - Layout for landscape, tablets and foldables, in shared pieces only (PR #49, merged while this was open, reworked the Stations layout; rebased onto it): `Screen` content is a centred column at most 640 dp wide (`CONTENT_MAX`, also on the station page, which has its own scroll view); the root layout pads the left and right safe-area insets (the camera cutout or the 3-button navigation bar is at the side in landscape; 0 in portrait); every `Sheet` now scrolls when taller than the window (the fuel picker and the fill sheet didn't) and keeps clear of the side insets; the update notice is capped at 480 dp and its text scrolls when the window is short. The map stays full-bleed. The charts already size from `onLayout`, and nothing reads `Dimensions` once, so they follow rotation.
- **"Deprecated APIs or parameters for edge-to-edge" (advisory): tracked upstream, no change.** Our code is clean. The calls are in React Native 0.88.1's `WindowUtil.kt` (`Window.enableEdgeToEdge()`: `statusBarColor`, `navigationBarColor`, `LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES` below Android 11; `statusBarHide/Show`: `SHORT_EDGES`/`DEFAULT`), reached from the activity and from every `Modal` (`ReactModalHostView`). 0.88.1 is the newest 0.88 release and `main` still has them. react-native-screens' `setStatusBarColor`/`setNavigationBarColor` are empty prop setters; expo-status-bar, expo-system-ui and react-native-maps make no such calls. Not scanned: compiled Maven libraries (androidx.activity, Material); Play's issue detail lists the exact classes.
- Tests: 3 new (`any-orientation.test.ts`; `orientation-config.test.ts` resolves the whole config through Expo's prebuild mods without writing anything and checks Android `unspecified`, iOS portrait only); 474 pass; tsc and eslint clean.
- QA audit: nothing blocking (keep-rule syntax checked; the libraries without consumer rules that reflect, gesture-handler, expo-app-metrics and react-native-maps, do so inside fallbacks). Its fixes are in: the station page's top bar sits in the same column, and the config test resolves Expo's prebuild through the packages that declare it. Left open: **the Stations map on a phone held sideways** keeps only about 60–120 dp of map under the header and tab bar, and a station card can cover the header (close it to get back); PR #49's fuel bar replaced the title row there, so it is left for a follow-up on top of it. Possibly the Android tab bar gets the side inset twice in landscape with 3-button navigation (cosmetic; check on a device).
- **Once merged, JS-only pushes OTA to runtime 1.1.1 only:** 1.1.0 installs get no more JS updates until they move to 1.1.1.
- **Not verified here (no local builds):** that R8 release builds start and run (widget, background refresh, map, alerts); the obfuscation score Play reports; the layout on a real phone on its side, a tablet or a foldable.

## 2026-11-23 — Weekly outlook pages with an archive (roadmap item 7) (**live**: PR #53, `41dfb3e`, `daily-forecast` run 45179028525 saved `store/weekly/2026-11-23.json`)

- **Snapshot** (`weekly.py`, called by `export_api.py`): the first successful, non-stale run of each Sydney week (Monday to Sunday) saves the forecast it published to `store/weekly/<Monday>.json` on the `data` branch: every fuel's median then, the 1/3/7/14-day change with the 80% range, the jump chance (after the floor) and the call. Saved at the very end with today's calls, so a run that fails earlier saves neither; never rewritten; nothing backfilled (the first week is the week of 23 Nov 2026). A file that doesn't read is skipped.
- **Scoring**, two kinds kept apart on the pages: *the call* is taken from the track record itself (`track_api.live_calls`: the first call of that day, the same row checks, rounding and rule), so a week's verdict always matches it; the snapshot's own call only when no call was saved that day; *where the price landed* is the end-of-day Sydney median 7 and 14 days later against the snapshot's starting median: the change, the error against the forecast, inside or outside the range. A horizon is pending until its day is over; a day missing from `daily.csv` uses the nearest known day within 2, else it's marked missing, so one gap never leaves a week unscored.
- **Pages** (`seo_pages.py`): `/fuel-price-forecast/<Monday>/` per week (the outlook table for every fuel, where it landed, the call, previous/next week), `/fuel-price-forecast/weekly/` (every week, newest first), and a "Last week's outlook, scored" block on `/fuel-price-forecast/`. A week's page is **noindex until its 7 days are known**, so the current week never competes with the forecast page; then it's in the sitemap with `lastmod` = the last day scored (it stops changing after day 14). `llms.txt` lists the archive once a week is scored; `docs/SEO.md` keyword map updated.
- **Week one:** this morning's 23 Nov call was saved before this code existed, so week one's call (from `calls.csv`) and its outlook numbers (from the first run after the merge) come from different runs; from the next week on they're the same run.
- **Fails soft:** the snapshot is taken apart from the scoring, so a scoring bug costs the pages, never the snapshot; a weekly page error drops only the weekly pages and the forecast page's block.
- **When it shows:** the first snapshot is written by the first daily run after the merge; its 7 days are scored from 1 Dec (today's 23 Nov week), so until then the forecast page only links to the archive and has no "last week" block. That is expected, not a bug.
- Tests: 9 new (`test_weekly.py`: week key, no overwrite, bad files skipped, pending vs scored with the partial day, the call from `calls.csv` and at the 1c rounding edge, a missing day, in/out of range, pages from 0/1/2 weeks with noindex, titles under 70, links, sitemap and the forecast block). QA audit: two blockers (the call's rounding differed from the track record's; "it had fell") and the isolation, missing-day and title points are fixed. `pipeline-ci` runs `--allow-stale`, so it writes no snapshot: the first real one is checked on the `data` branch after the daily run.

## 2026-11-23 — Fuel type in sight, and the map first (app and web) (**live**: PR #49, `dea616c`, app-ci run 45176682497, OTA group a9d38bd7 preview / f083c20e production on runtime 1.1.0; web at the next daily run)

User feedback: changing fuel was hard to find. People look straight at the map and never see the fuel chip (app) or select (web) at the top. The owner also wants the map as the default view on both, with the list one tap away. Designed with a senior UX/UI review (spec: fuel control where the eye lands, fuel named at each point of attention, the map's area change without leaving the map).
- **App, Stations tab (JS only, ships as an OTA at runtime 1.1.0):**
  - A one-tap fuel bar (`FuelBar` in `components/ui.tsx`: U91 | E10 | P95 | P98 | Diesel, full width, labels capped at 1.3x font scale) replaces the map header's title row and its `U91 ▾` chip, so the header gets shorter, not taller. The bar's screen-reader label is "Stations, fuel type". "Refreshed …" moves to the strip above the map.
  - The list view shows the same bar under its title, with no header chip.
  - The map opens first on every launch (`normalize` ignores a saved `view`); List from the floating button lasts until the app restarts.
  - The area bar over the map opens a "Your area" sheet (area picker and radius) instead of switching to the list (radius first, then the area picker, which closes the sheet). The bar shows the radius ("Near Ryde · 5 km").
  - Fuel named on the map: the strip reads "42 U91 prices in view · refreshed 9:13 pm" (empty: "No P95 prices in view. Zoom out, or change fuel or filters."), the bar reads "CHEAPEST U91 IN VIEW", and the station card shows "U91 189.9". Screen-reader labels match.
  - Today: the header chip reads "Fuel: U91 ▾"; the hero reads "Sydney U91 median …c/L"; the section is "Cheapest U91 near Ryde".
  - Analytics: new `fuel.changed` (`fuel`, `source`: map | list | header_chip | settings | welcome) and `area.change_opened` (view: map), to see whether the new bar is what people use. A fuel change is no longer also logged as `settings.changed` (dashboards counting fuel changes there should use `fuel.changed`).
  - Tests: the view rule's two tests now expect the map first; 454 pass, typecheck and lint clean.
- **Web dashboard (`template.html`, live at the next pipeline run after merge):**
  - A fuel bar (`#fuelSeg`, built with `segment()` from the fuels in `live`) is the first row of the stations card, right above the map. It and the header select go through one `setFuel(f, source)` and stay in step. `web.fuel_changed` gains `source` (header | stations).
  - The header select lists only fuels with data today, like the bar.
  - The map opens on every visit (no more `view2` in storage); the List | Map segmented control becomes one button that names the view it switches to, with an icon, as in the app. It is hidden when the map can't load, as before.
  - Fuel named: "U91 prices on the map", "Cheapest U91 in view" (and its aria-label), "U91 189.9" in the station card, "Sydney U91 median" in the hero.
  - Checked in headless Chrome with today's live data: map first, List button, fuel bar at desktop and phone widths.
- **Pinned stations that don't sell the fuel** (Costco on U91) used to vanish from the map, which read as a bug. They now show as a grey "No U91" tag with the pin and brand, layered with the other pinned tags.
  - App: tapping it opens the station page, which lists the fuels it sells (`NoFuelMarker`, `unsold` prop on `StationMap`).
  - Web: tapping it opens a card, "Doesn't sell U91 · sells E10, P98", with a one-tap "Show E10 prices" per fuel it sells (`openNoFuel`, `source: map_nofuel`; new `web.map_nofuel_opened`). Checked in headless Chrome: pinned Costco Casula on U91 shows the tag; "Show E10 prices" switches the bar, the select and the map, and Costco's E10 tag replaces it.
- **Design decisions (made as the designer, owner's delegation 2026-11-23):**
  - The map opens first every time, not "map once, then remember": the feedback is that people look at the map first, and a remembered List after one stray tap would bring the original problem back. List is one tap and lasts the session.
  - Build the "No U91" tag now, not later: a pin that disappears on a fuel change breaks trust in pins, and the web card turns the dead end into a one-tap fix.
  - Not built: a floating List pill on the web map (the List button sits by the section title, where the view toggle has always been).

## 2026-11-23 — Price drop at a pinned station (roadmap item 6, P2) (**live**: PR #50, `ab2b23a`, app-ci run 45174993756, OTA group ef8abd7a on runtime 1.1.0, preview and production channels)

`docs/NOTIFICATIONS_PLAN.md` P2. JS only (OTA to 1.1.0); new switch in More, **off by default**: "Price drops at pinned stations".
- `lib/drops.ts`, rule fixed before it ran on any data: a pinned station's price for your fuel, changed within a day and lower than before the change, is a new 30-day low (under every known end-of-day price of the 29 days before the change, 15+ known, and 3c+ under their median, so a price that never moves doesn't count) or 5c+ under its usual gap to the Sydney median (`profile.typ`, the station advice's gap); never while Sydney says "Wait if you can"; a gap over 40c is a price slip, not a drop. Of several, only the biggest drop. Outside Sydney the copy leaves out the Sydney median.
- Copy: "Metro Ashfield dropped to 222.0 (your price)" / "Unleaded 91 at your pinned station: its lowest in 30 days, 4c under the Sydney median." Tap: the station page.
- Budget shared with the rise alert: at most 2 notifications in 7 days (sent or pending, a rise alert counts), none while a rise alert is pending (the rise outranks: scheduling a rise cancels a pending drop), one per station per 7 days. 9 pm–7:30 am waits for 7:30. A pending drop is re-checked each run (its text refreshed) and cancelled when it no longer holds, but kept when its station file fails to load; switching off clears it. Own Android channel "Price drops at pinned stations".
- Runs only from the background refresh task (iOS and Android, after the rise alert): it fetches the pinned stations' files (`getStationDetail`, 8 s timeout each, in parallel), and nothing when no drop could be sent (rise pending, budget used, Sydney says Wait, prices over a day old). Not from the open app: it already shows the prices.
- Not built: user-set price targets (open owner decision 1 in the plan).
- Tests: 10 new (`drops.test.ts`). QA audit: nothing blocking; its fixes (keep a pending drop on a failed fetch, switch-off clears it, price slips, a rise cancels a drop, no wasted fetches, the window ends at the change, a fall required) are in. P1 also skips naming prices when the stations file is older than the forecast.

## 2026-11-23 — Rise alert v2: your station, your price (roadmap item 6, P1) (**live** with P2: OTA group ef8abd7a)

`docs/NOTIFICATIONS_PLAN.md` P1, built at the owner's direction before the 1.1.0 device check of P0. JS only (OTA to runtime 1.1.0).
- The rise alert now names your cheapest station: the cheapest fresh pinned station for your fuel, else the cheapest fresh one within your radius (members respected), at your price after discounts ("(your price)" when one applies): `cheapestPick` in `widget/logic.ts`, built on the widget's own `chooseRows`. With neither, the old "Open Bowser for the cheapest near you".
- It states the rise size and the tank saving the way Today does (`outlook()`: d14 when 3c+): "Sydney Unleaded 91 is likely to rise about 13c from Sat 24 Oct. Your cheapest: Metro Ashfield 228.9 (your price). Filling first saves about $6.50 on 50 L." A possible rise (not a call) promises no saving. Prices over 3 h old when it shows say when they're from ("at 9:05 pm yesterday").
- Tapping it opens that station's page (`components/alert-taps.tsx`, once per notification: the last response returns on every launch), logged as `notification.opened` and `station.opened` from `alert`.
- `syncAlerts` gets the stations from every caller (widget task, background refresh, the app). In the app, a new forecast syncs as before (a rise shown counts as seen); new stations, or a change of area, radius, members, discounts, pins or tank, only rewrite a pending alert's text (`refreshOnly`: the cached forecast may be yesterday's, so it never schedules, cancels or counts as seen). Timing, cooldown and the switch are unchanged.
- Prices over a day old (an offline phone's cache) aren't named; the age check uses the time a pending alert actually shows. A tap is handled after the launch update check, so an update restart doesn't lose it.
- Not built: the plan's "Last day before the rise" follow-up (it would break one alert per cycle and use half of the 2-a-week budget).
- Tests: 7 new; with P2, 471 in all; tsc and eslint clean. QA audit: nothing blocking; its fixes (the refresh-only path, the saving taken from `outlook()`, the date wording, the pending time, taps after an update) are in.

## 2026-11-22 — Fill-up and fuel discount searches: keyword research and new pages

The owner asked for keyword research on "should I fill up now" and similar searches, a look at where competitors sit, and fuel discounts as an SEO topic with pages of their own. Findings are in `docs/SEO.md` → "Keyword research, 2026-11-22": Google Autocomplete for Australia, plus a US-based search tool, so these are not measured Google AU positions.
- **Fill-up cluster:**
  - The forecast page title is now "Will petrol go up this week? Sydney fuel price forecast"; "this week" and "tomorrow" beat "next week" in autocomplete.
  - The forecast page has a new answer, "When will petrol go down in Sydney?" (from `d7`/`d14`). A separate page was skipped, so the two wouldn't compete.
  - The cycle page title adds "today".
  - The best-day page answers "Is petrol cheaper in the morning or at night?" from the jump-timing analysis behind `daily.yml`'s run times (`JUMP_BY_TIME`).
  - The dashboard's screen-reader H1 now asks "Should you fill up today?".
- **Fuel discounts:**
  - `DEALS` entries are now records with a `checked` date and an optional `until`, so an offer disappears after its end date.
  - Added from primary terms pages: NRMA at Ampol Foodary, 7-Eleven partner codes (6c), CommBank Yello at BP (9c, until 31 Dec 2026), NSW Seniors Card at United. The Reddy Express $20 offer has no end date.
  - The hub `/petrol-deals-sydney/` is retitled "Fuel discounts in Sydney", since "deals" barely registers in autocomplete. The address stays.
  - New pages:
    - `/7-eleven-fuel-price-lock/` (`lock_page`, `lock_call`): whether to lock today, from the Sydney forecast. The terms say you pay the lower of the lock and the pump price, so the call is about timing: lock before a rise, wait during a fall. Also today's cheapest Sydney 7-Elevens.
    - `/woolworths-fuel-discount/` and `/coles-fuel-docket/` (`docket_page`): prices before and after the docket, by brand. U-GO averaged 10.8c under the median on 21 Nov. The Coles page includes the 14c stack.
  - **Costco brand page:** it led with Canberra's U91, which Sydney's Costcos don't sell. It now leads with E10 (a brand switches only when none of its Sydney stations sells U91; the diff of all 32 brand titles changed only Costco). It adds the $65 membership break-even and three questions. Also fixes "1 Costco stations".
- **No competitor is named on any page.**
- **Deferred (docs/SEO.md → Next):** visible verdict text on the dashboard (needs a visual and CLS check), event pages, a monthly 7-Eleven codes page, a seniors page.
- Tests: 2 new (the discount pages with expiry; the lock call); 102 pass. A live-data build: 3,529 pages.

## 2026-11-21 — Bowser 1.1.0: Android background refresh (roadmap item 6, P0) (**shipped** 2026-11-22: PR #43, app-ci run 44907268348, EAS build 589160aa)

`docs/NOTIFICATIONS_PLAN.md` P0. On Android, fresh data only arrived while the app was open or from the widget's 4-hour update, so without the widget the rise alert was only scheduled when you opened Bowser (when you least need it).
- `register.android.ts` now registers the `bowser-refresh` background task (WorkManager through `expo-background-task`, the same task name as iOS), minimum interval 2 h: it loads the data (`loadSnapshot`, which reuses a cache under 2 h old), runs `syncAlerts`, and redraws placed widgets (`refreshNow`, now exported from `render.android.ts`). Android decides the exact timing (Doze, battery saver).
- `app/package.json`: `expo-background-task`, `expo-task-manager` and `unimodules-app-loader` are no longer excluded from Android autolinking. New in the manifest: expo-task-manager's receiver (not exported, listens for boot and app update so tasks survive) and job service. No new permission Play asks about; background location stays blocked.
- Native, so 1.1.0 (`app.json` `version`, `release_notes.txt`): app-ci builds the APK and the update notice, and with `PLAY_RELEASE` uploads a draft to Play's internal track (nothing reaches anyone; the 1.0.1 closed-test review is separate).
- **Not in this APK (deferred on purpose):** the HANDOFF "Next APK" items (widget image provider `exported`, OTA code signing) and Expo patch upgrades; they can ride the next native release.
- **Once merged, JS-only pushes OTA to runtime 1.1.0 only:** 1.0.1 installs (the Play closed test under review, sideloaded APKs) get no more JS updates until they move to 1.1.0.
- **Device checks:** on a phone without the widget and with alerts on, a rise alert arrives with Bowser closed (after one open of 1.1.0, which schedules the task); the job exists: `adb shell am broadcast -a androidx.work.diagnostics.REQUEST_DIAGNOSTICS -p com.nathann2997.fuelforecast`, then `adb logcat -s WM-DiagnosticsWrkr` lists `expo.modules.backgroundtask.BackgroundTaskWork`; widgets update between their 4-hour draws. Force-stopping the app or an aggressive battery manager suspends the job until the next open. After the build, check the bundle's permissions list has nothing new.
## 2026-11-21 — Search Console week one: country station pages, deals guide, IndexNow

The first Search Console data (four days, 75 queries, no clicks yet) shows station-name searches arriving first, many for small country stations ("nana glen general store", "mobil kangaroo valley", "bp somersby"), plus "nsw fuel price check" and "cheapest petrol deals sydney". Owner asked for the follow-ups now (roadmap item 10 brought forward; nothing touches the model work).
- **Station pages outside Sydney say more (`seo_pages.py` `station`, `station_recent`).** They had no forecast and, with prices only since 2026-11-18, no chart. Now:
  - when the price was last reported to NSW FuelCheck;
  - where there is no region, the price against the median of the stations within 25 km (`LOCAL_KM`);
  - until the chart's 20 days exist, one sentence on the price since it was first seen: "has held at" or the range and the last change (the history carries a price forward daily, so days are not counted as separate readings);
  - "cheaper nearby" widens from 4 to 10 to 25 km until three stations have a price;
  - every station page names the nearest cheaper station, its distance and the saving on a 50 L fill.
  - `near()` now searches enough grid cells for any radius; it was capped at about 6 km.
- **Hub title leads with "Check"** (`Check NSW fuel prices today: cheapest petrol by suburb | Bowser`): it matches "nsw fuel price check" and the Check Bowser name, and never puts "FuelCheck" first (docs/SEO.md).
- **New guide `/petrol-deals-sydney/` (`deals()`, `DEALS`).** It covers five offers, each checked 2026-11-21 against the program's own terms page, which the page links:
  - the Woolworths and Coles dockets;
  - the Reddy Express $20 in-store offer;
  - 7-Eleven Fuel Price Lock;
  - Costco.

  The table also shows today's average price at the Sydney stations that take each offer, against the median, and the price after the discount. Costco is compared on E10, since its Sydney sites don't sell U91. On 21 Nov every docket brand was 3–6c over the median, so the point stands that a discount helps only at a station that isn't dearer to begin with. Unverified or conflicting offers were left out: NRMA (its own pages disagree on the rate and end date), NSW Seniors at United, the BP and 7-Eleven partner barcodes, Ampol's in-store bonus. Linked from every page's footer, the dashboard footer and `llms.txt`.
- **IndexNow (`indexnow.py`, `daily.yml`).**
  - The key is served at `/e102a05131cbd86e3a6af62c8547639e.txt`; it is public by design.
  - The build job lists the pages whose sitemap `lastmod` moved since the live sitemap (new and removed pages too).
  - The deploy job submits that list to api.indexnow.org after the deploy, so Bing (which feeds ChatGPT search and Copilot) hears about changed pages within the hour.
  - Each page is submitted at most once a day: Sydney pages on the day's first run, pages outside Sydney when their price changes.
  - Every step is `continue-on-error`. If the live sitemap can't be read, nothing is submitted.
  - A failed submission is not retried: the next run diffs against the new live sitemap. Pages that change daily recover; rarely changing pages wait for their next change.
- QA (subagent audit): no blockers. Fixed from it: a possible crash in the short-history sentence, which also no longer shows on Sydney pages; softer deals wording; NRMA and the partner barcodes dropped; the download step gated on a build output; the IndexNow response printed on failure; "nearest cheaper" only for 1c or more.
- Tests: 3 new in `test_seo_pages.py` (a country station with no region, the deals table, the hub title, and IndexNow's diff and body); 89 pass. A full build from the live API's data takes 4.4 s for 3,526 pages.

## 2026-11-21 — Station mean reversion and a jump-chance floor (roadmap item 5) (**live** 2026-11-21: PR #40, `5fd72d1`, `daily-forecast` run 44905636063)

The last two parts of item 5, both decided earlier in `docs/RULE_ANALYSIS_2026-10.md` ("Model experiment for finding 3").
- **Station forecasts revert toward a station's usual price.** `station_experiment.py` (run 44900730135) passed its fixed rule: for stations 8c+ above their usual premium, the 14-day error fell from 16.0 to 8.9c (overall 7.65 → 6.42). New `station_revert.py` holds the method; `station_profile.py` now writes the table (`revert`: median catch-up per x0 bin and horizon, over the profile's year, fuels pooled, bins under 200 rows = 0) into `station_profile.json`; `station_api.py` adds it to a Sydney station's path and range when the station has a `typ`, a price under 11 days old and |x0| ≤ 40, and isn't a steady pricer. The first pipeline-ci run moved steady pricers (e.g. a 7-Eleven that rarely joins jumps) by up to 15c a week, so the experiment now scores them apart under a rule fixed first (run 44904084167): their 7-day error got worse (8.56 → 8.82c, 14-day 13.49 → 12.88), the rest improved at every horizon (7-day 6.15 → 5.33, 14-day 7.35 → 6.09), so steady pricers are left out. x0 is `advise()`'s gap (price − Sydney now − typ). `stations.json`'s 7-day price follows (it is now + d7). The advice codes don't change. `run_daily.sh` rebuilds the profile once when `revert` is missing; if the table fails, the profile is written without it and forecasts stay as before (warning in the log).
- **Jump-chance floor.** The classifier rated many days under 5% that still saw jumps (2025–26: 0.8% predicted, 7.2% actual). `model.py` now shows max(raw, floor), with the floor the walk-forward's actual jump rate on days rated under 5% (`jump_floor.py`: per fuel, last 730 days of `backtest_cls.parquet`, pooled under 100 days, capped at 12%). Applied on every day, not just under 5%, so a day rated 4% never shows more than one rated 6%. At 12% the rise date stays beyond 14 days and calls need 35%, so only the figure shown changes (dashboard, app chip, "under 5%" on the forecast pages becomes "about N%"). `ctx.jump_floor` and `ctx.p_jump7_raw` record both. `calls.csv` records the floored figure from this date; replayed days use the raw walk-forward figure.
- Tests: 11 new (`test_station_revert.py`). QA audit: nothing blocking; the slip gate, the fail-soft table, the NaT unit and these notes came from it. Not covered by unit tests: `station_api.build()`'s gating (pipeline-ci runs it on a copy of the data).
## 2026-11-21 — Fresh Brent and diesel prices; shadow forecast with station features (pipeline only)

Owner: review `model/fresh-inputs-shadow` (built 2026-11-11, never merged) and port what's still needed. Its AIP-page half shipped separately today (PR #36, `aip_daily.py`), so this brings over the rest; the old branch is retired. Analysis: `docs/MODEL_INPUTS_2026-11.md` (its money figures are on the old `gain` scale, about 2 to 2.5 times `save`).
- **Brent and NY Harbor diesel from EIA's daily prices page (`fetch.py` `pull_eia_daily`, new `eia_daily.py`, `update.py`).** EIA's history files only gain rows weekly, so live Brent was 2–8 days old (5.4 on average over 151 runs) while the model assumed 1. The page has the previous US close each US weekday morning; its readings are kept in `store/eia_daily.csv` (the page shows one day) and fill `store/fred.csv` after each column's last weekly value. The weekly file wins where it has a value; a reading more than 35% off the last one is held back. Optional: a failed read is logged and the run goes on. Same publisher and series (`DATA-LICENSE.md`); `eia.gov` was already allowed.
- **The fit, backtest and live row read Brent and diesel at the ages the page gives (`model.py` `EIA_AGE`, `as_known`):** 2 days Wednesday to Saturday, 3 Sunday, 4 Monday and Tuesday. So the tested figures assume what the live forecast gets (they assumed 1 day); they fall a little. `BT_VERSION = 2`: a stored backtest from another version (or none) reruns by itself on the next run (about 8 minutes more, once). `ctx.brent_usd`/`brent_aud` show the newest Brent in the store, to match `fred_last`.
- **Shadow forecast, on trial and never published (`station_feats.py`, `build_history.py`, `update.py`, `model.py`, `shadow_score.py`, `run_daily.sh`):** eleven station-level features per day and fuel (shares of stations up 5c+ over 1, 3 and 7 days, the same for the leading brands, share 8c+ over the median, 95th percentile). On end-of-day prices they were the largest gain found (petrol 7-day error 5.21 → 4.87c; Wait-before-jump 129 → 106), but the call people act on is the morning one, so `model.py` logs the live model plus these features to `store/shadow.csv` at the first and latest run of each day. `run_daily.sh` runs `build_history.py` once when `station_feats.csv` is missing. `shadow_score.py` scores both on `save` and the Gerrity score (it used the old two-baseline `gain`: QA audit). Decide from about six weeks of morning calls (the rule is in the doc).
- **Tests:** `test_eia_daily.py` (3), `test_station_feats.py` (11, its shadow test on `save`); 86 pass.
- QA (two subagent audits: the old branch merged with main, then this port): no code blockers. The port ran end to end on a copy of `data` with today's EIA page: `run_daily.sh`, `export_api.py`, `health.py` OK; `daily.csv`, `tgp.csv` and the station list byte-identical to main's; Brent filled to 2026-11-19 (main: 11-17); backtest reran as version 2 (about 10 minutes); shadow logged. Fixed from them: the shadow's metric and stale doc claims.
- **One-off costs after merge:** until a `daily.yml` run saves a version-2 backtest to `data`, every `pipeline-ci` run and `model-experiment.yml`'s `same-forecast` job rerun the backtest (about 10 minutes each). `experiment.py`'s `base` now has the new Brent ages, so PR #35's base and seed figures won't reproduce exactly. The automatic rerun doesn't reset `backtest_ran`, so the 28-day backtest may run once sooner than needed.
- **Not unit-tested:** `update.py`'s EIA merge (checked by hand: page only, a later date, the 35% guard, a malformed file, an empty inbox).

## 2026-11-21 — Daily wholesale prices from AIP's TGP page

Roadmap item 5 finding (`docs/RULE_ANALYSIS_2026-10.md`, 2026-11-21): AIP's TGP workbook only comes out weekly, so live forecasts ran on Sydney TGP 0–6 days old (about 3 on average, 150 runs from 2026-10-26), while the model is trained and tested on TGP a day old. In the walk-forward, TGP 7 days late cost 0.15c (U91) to 0.27c (all fuels) a call in 2026. AIP also publishes this week's prices daily on https://www.aip.com.au/pricing/terminal-gate-prices, with the same Sydney figures as the workbook (checked for 16–20 Nov).
- `fetch.py` saves that page (`aip_tgp_page.html`, optional, same allowed domain as the workbook).
- `aip_daily.py` reads the Sydney petrol and diesel rows, and fails loudly on a changed page (no table, no Sydney row, a price outside 50–500c); `update.py` keeps every read in `store/tgp_daily.csv` and adds the days after the workbook's last to `store/tgp.csv`. The workbook always wins on its own days. A failed page read is logged and the run goes on with the workbook.
- No model change: live TGP is now as fresh as the model was trained on. `ctx.tgp_last` (and the app's "Wholesale prices (AIP)" line) should now read yesterday or today on weekdays.
- The page parser refuses rather than guesses: a missing section can't borrow the next table, a Sydney row must have one price per date, a stray mark ("197.7c") fails, header dates must be within 14 days of today, and a day goes in only with both fuels (QA audit).
- `export_api.py` now warns (`tgp_last`, shown by data-health as "Wholesale prices (AIP) aren't updating") when TGP is over 6 days old, was 10: with the daily page, a gap that long means the page stopped working (a long weekend reaches 5).
- Tests: 6 new (`test_aip_daily.py`). Not exercised in `pipeline-ci` (it has no network, and a stored page's dates would age out of the 14-day check).

## 2026-11-21 — Model experiment harness (roadmap item 5)

Roadmap item 5 starts: 2026's weak calls (`docs/RULE_ANALYSIS_2026-10.md` finding 3). Nothing published changes yet.
- `sydney/pipeline/experiment.py` replays `model.py`'s walk-forward backtest (3- and 7-day forecasts and the jump chance, from 2021-01) under 10 variants and scores each exactly as the app's tested figure does (`track_api.replay`): the current model, the same with another seed (the noise floor), sustained-wholesale trend features, recent years weighted more (1- and 2-year half-lives), huber alpha 8, trend + 2-year weighting, and three of these with wholesale known 7 days late (live TGP arrives in weekly batches). The rule-level guard from finding 4 is a benchmark row. The decision rule, fixed before any result, is in the script's docstring.
- `.github/workflows/model-experiment.yml` runs it on push to a `model/**` branch, on a read-only copy of the `data` branch with no secrets: one job per variant, the comparison in the run summary, and a check that the live forecast is unchanged.
- `model.py`: the backtest and live forecast now run under `if __name__ == "__main__"` so the experiment can import its features and fitting (a re-indent only; the check above confirms the same `forecast.json`).
- `sydney/pipeline/station_experiment.py` (+ `station-experiment.yml`): does a station's gap from its usual premium close by itself? Scored against today's station forecast (`w × Sydney move`, shifted by the station's lag), with a trailing-year `typ`, on stations updated within 10 days; decision rule in the docstring. QA'd on synthetic data before its first real run (the first rule would have rejected a real reversion: fixed to bin medians, judged at 7 and 14 days).
- Results: `docs/RULE_ANALYSIS_2026-10.md` → "Model experiment for finding 3": no variant passes, so no model change; live TGP was 0–6 days old against the backtest's 1 (fixed separately: daily TGP from AIP's page).
- QA audit before push: no bugs. Its design points are in: the 7-day TGP lag variants, the seed variant, a report that fails loudly, the replay check against hand-built rows, and the live model taken from `forecast.json`.

## 2026-11-21 — Web: desktop map waits for the visitor (**live** 2026-11-21: PR #34, `de1d535`, `daily.yml` run 44899946518)

After the PageSpeed fixes went live, PageSpeed scored mobile 98 but desktop 69: blocking time 1,870 ms (CLS 0, LCP 0.7 s). On a computer the map is on screen at load, so MapLibre and its price tags were built during page load; that was most of the page's work.
- The map (still the default view) now loads on the first mouse move, scroll, key or touch, the List/Map switch or "Show on map", or 5 s after the page loads if it's on screen and nobody touches anything. The box says "Loading the map…" until then. Phones are unchanged (the map is below the verdict and loads on the first scroll).
- `nice()` reuses one date formatter instead of building one per call, and shows "–" for a bad date rather than throwing.
- Measured locally with the live data, desktop preset at 4× CPU slowdown (closer to PageSpeed's machine), 3 runs: main-thread work during load about 1,350 ms → 300 ms, TBT 60–80 ms → 0. PageSpeed's own number shows after the deploy.
- **Live check** (Lighthouse 12 on checkbowser.app, desktop at 4× CPU): 99, TBT 10 ms, CLS 0; the map loads on mouse move and after 5 s idle; no errors.
- QA (subagent audit): nothing blocking. Fixed from it: `nice()` on a bad date, two stale map comments.

## 2026-11-21 — Google Play: automatic uploads on

- The `play` job submitted to Play for the first time (version code 9, internal track, draft; app-ci run 44743007910) after the owner fixed the service account's email in Play Console. The repo variable `PLAY_RELEASE` is now `true` (owner: "set PLAY_RELEASE"): version bumps build and upload a draft to the internal track, and JS-only pushes to `main` also go out as an OTA to the `production` channel (Play installs).
- The EAS `preview` environment had no variables (they were ticked for `production` only) and the 1.0.1 APK build failed twice on the missing Maps key until the owner ticked `preview` again. The 2026-11-18 OTA to 1.0.0 had gone out without the PostHog key.

## 2026-11-20 — QA of #31 and #32: fixes

The QA audit of the tested record line and the dashboard title (nothing high). Fixed:
- **Station pages no longer carry the tested line.** A station's advice ("Fill by Tue", "Skip for now", "Any time") comes from `advise()` in `build.py`, a different rule that has never been tested, so the Sydney call's record under it read as the station's own.
- **A loss is said, not hidden.** The line follows the app's `worth()`: "on average, following it would have saved / cost about $X a 50 L tank", and it leaves out any amount under 50c a tank. It also says "would have saved, on average", not "saved", because the figure comes from a replay. On the accuracy page, the saving is "each time you checked", not "a fill".
- **Percentages round like the app's `Math.round`** (a .5 rounds up), so a page and the app never differ by a point.
- **Malformed `track.json` never stops the build** (a replay or tally that isn't a dict, bad dates, a base that isn't a dict, an infinite saving, right over n). That includes six cases that already raised before #31.
- "Why accuracy figures differ" now also gives the no-rush rule (right under 3c, wrong at 5c or more).
- **The forecast page's question "Should I fill up today or wait?" is now "Is it worth waiting to buy petrol this week?"**, so only the dashboard targets "should you fill up today".
- **Dashboard title shortened** to "Should you fill up today? Sydney fuel prices | Bowser" (52 characters, was 66). The description is shorter (the call and price stay inside a search snippet) and never reads "Bowser's call for Sydney: ." when there's no call.

## 2026-11-20 — Product roadmap: "best fuel forecasting app", ranked by search

The owner approved a 10-point roadmap (no timeframes; each item done before the next). Items 1–4 are done: the competitor-review pages shipped (#30), the tested record beside every call (#31), the "Should you fill up today?" dashboard title (#32), and October history with the full model live (already in place). Items 5–10 and the "not doing" list are in `docs/HANDOFF.md` under "Product roadmap".

## 2026-11-20 — Dashboard title: "Should you fill up today?"

Roadmap item 3. The dashboard's `<title>` (from `home_head()` in `seo_pages.py`) changes from "Bowser: Sydney fuel prices today and when to fill up" to "Should you fill up today? Sydney fuel prices and forecast | Bowser". The description now opens with the question and today's answer ("Should you fill up today? Bowser's call for Sydney: wait if you can."). PetrolPulse builds its homepage title on this phrase, and it's the question the dashboard answers. The forecast page keeps "fuel price forecast … next week", and "should I fill up today" moves from its row in the `docs/SEO.md` keyword map to the dashboard's, so the two pages don't compete. Test updated.

## 2026-11-20 — Search pages: the tested record beside every call

Roadmap item 2: proof next to each call, as PetrolPulse does with "Tested 86% accurate", but with our stricter rules spelled out.
- Every call card on the search pages (hub, fuel, suburb, brand, forecast, cycle, best day, Christmas) and every Sydney station page now carries one line: "Bowser's Sydney Unleaded 91 call, tested on the year to 22 Oct: following it saved about $1.18 a 50 L tank against filling up the day you check, and it was right on 72% of days (always “wait”: 48%)", with a link to the accuracy page. It uses the figure the app's Today tile and the dashboard lead with (`app/src/lib/track.ts` `tested()`: the replay's last year when it holds 300+ days, else the whole replay), so the three never disagree.
- Each fuel uses its own record (diesel: $0.51, 78% against 56% for always "no rush"). With no record for a fuel, there's no line. Stations outside Sydney have no call, so they have no line either.
- Accuracy page: the lead adds what following the calls saved (2.9c a litre since 2021), and a new section, "Why accuracy figures differ between sites", explains the 1c rule, that every day counts, and that live calls are never revised.
- Tests: 1 new (the line on fuel, hub, suburb, forecast and station pages, none outside Sydney or without a record).

## 2026-11-20 — Track record in dollars saved, against one fixed habit

Reddit feedback on the track record (two comments, 2026-11-20): a hit rate flatters "always Wait", which is right about half the time in Sydney's cycle but wrong on exactly the weeks that cost most (the jumps); score it in cents against always-wait instead. Working on that, the QA audit found that the existing `gain` mixes two baselines (a Fill is scored against waiting a week, a Wait against filling today), so it isn't a saving against any one habit and on its scale "always Fill" and "always Wait" are mirror images. Recomputed on the replay (`data` branch, U91, the year to 22 Oct 2026) against one habit, filling up the day you check: the calls saved **2.2c a litre (≈ $1.10 a 50 L tank)**; "always Wait" (right 48%) cost 0.65c; so the calls beat always-wait by about 2.9c (≈ $1.45 a tank); perfect hindsight is 3.1c. 2021–26: 2.8c saved, always-wait −0.23c, hindsight 3.2c. In the last year 86 weeks had a 5c+ jump and the calls said Wait on 15 of them.
- **Pipeline (`track_api.py`):** every tally gets `save` (c/L against filling up the day you check: a Wait saves −move, Fill and No rush 0; `saved()`), each replay `base` gets its `save` on the same scale, and replay tallies get `gss`, the Gerrity skill score on three ordered outcomes (fall ≤ −1c, flat, rise ≥ +1c; 1 perfect, 0 no better than any constant call), a check that isn't shown (U91 0.71 over 2021–26, 0.45 in the last year). `gain` now equals `save` (see Older apps below). Tests in `test_track.py`.
- **App (JS, OTA):** Today's track tile leads with "Following the calls saved $1.11 a tank" (`worth()`, from 50c a tank; the hit rate stays in its accessibility label) and the Track record's tested card leads with the dollars, "against filling up the day you check. Right 72% of the time.", then "Always saying “Wait” was right 48% of the time but cost about $0.33 a tank." (`compareText()`). The live card uses `save` too, with the same words. The method fold explains the two kinds of dollars (the headline's habit, each call's against doing the opposite). A `track.json` without `save` (before the first pipeline run with this change) keeps the hit-rate layout everywhere. Tested in `track.test.ts`.
- **Web (`template.html`):** the "Can I trust it?" card leads the same way when `track.json` has `save`: "$1.11 saved on a 50 L tank, on average, by following the “fill or wait” calls" (the header's tank size, redrawn when it changes), "Right 72% of the time. Always saying “Wait” was right 48% but cost about $0.33 a tank.", and the dollars' baseline in "How it's tested". Without `save`, the hit-rate card as before.
- **Older apps:** owner, 2026-11-20: "do what would make the app be the best". `gain` now equals `save`, so every installed version's "Following each call saved about $x a tank" shows the honest figure (U91 ≈ $1.11, was ≈ $2.60). Apps that don't take the OTA keep their old method text ("against filling at the week's average") under the honest figure: a known leftover. The two-baseline `value()` is gone from the pipeline; each call's own dollars in the app (`callValue`, against doing the opposite, fair for one call) are unchanged.
- **Share message:** leads with the dollars on your tank size when `track.json` has them: "Following Bowser’s fill-or-wait calls for Sydney Unleaded 91 saved about $1.11 a 50 L tank on average, against filling up the day you check (tested on the year to 22 Oct). Always saying “Wait” would have cost $0.33. Right 72% of the time." Else the hit-rate message as before.
- **Verdict cut-offs re-checked on `save` (no change):** on the replay (petrol fuels, tuned 2021–24, checked 2025–26), the current rule saves 2.98c a litre in 2025–26; the best of 180 Wait cut-off / jump-chance combinations on 2021–24 saves 2.95c there, and none beats the current rule by more than 0.02c. Fill vs No rush can't be tuned on `save` (both mean filling that day).
- **Not applicable:** a ranked probability score (the calls are single calls, not three-way probabilities). Walk-forward was already in place (`model.py`, training purged by the horizon before each test month).
- QA (subagent audit): found the two-baseline `gain` (above), two `toEqual` tests that the new headline field would break, and a tile threshold that allowed "$0.13 a tank"; all fixed.

## 2026-11-20 — Search: beat the competitors on forecast searches (branch `seo/forecast-competitors`, stacked on #25)

Owner: "improve the SEO further through keyword and competitor analysis … we want to rank high for fuel forecast." Competitor review (ACCC, Finder, NRMA, FuelRadar, PetrolSpy, motoring clubs, news) and the features we lack are in `docs/SEO.md` → "Competitors for forecast searches". Only the search pages (`seo_pages.py`) and one new stat (`build.py`) change; the dashboard and app are untouched.
- **Forecast page** (`/fuel-price-forecast/`): a chart of the last 60 days with the 14-day forecast and its likely range, a tank-savings table (30–100 L), a visible "Updated" line, and five quick answers with today's numbers (next week, tomorrow, fill or wait, is the cycle still running, how accurate). Adds `FAQPage` and `Dataset` (forecast.json, track.json) structured data. The heading and title now say "next week", and the description says "prediction".
- **New `/fuel-price-forecast/accuracy/`**: the replayed call (83% right against 63% for always "wait"), split by call type; the last 12 months (72% against 48%); live calls; the price forecast's error against "no change" for 1, 3, 7 and 14 days, by year (2026 included, the hardest) and by fuel. No competitor publishes this.
- **Cycle page**: a cycle-stage card ("Running long: day 66, usually 37"), an answer to "is the cycle still running?" (8 jumps in 12 months, typically 26c against 37c), and the latest 8 jumps. The ACCC's table stops in January 2026.
- **New `/best-day-to-buy-petrol/`**: the weekday figures (Friday cheapest, Tuesday dearest, 0.6c apart), why the "cheap Tuesday" rule fails in Sydney, what is worth more (a jump is about 60 times the weekday gap), and three quick answers.
- **New `/petrol-prices-christmas/`**: what the Sydney median did from 10 Dec to 10 Jan in each year since 2019 (a jump in 5 of 7), and this year's outlook from November to January.
- **Links:** a "Guides" row in every footer, the dashboard's footer links, station pages link to the forecast, and `llms.txt` lists the new pages. Pages whose data is missing are neither built nor linked.
- **`build.py`**: `stats.recent_jumps`, the last 16 jumps from the same detector as `cycles_by_year`, so the counts agree.
- Fixed: the forecast page's jump-chance paragraph was missing its `</p>`.
- Audit (independent review, then malformed-feed runs). Fixed:
  - the accuracy table could link to a fuel page that wasn't built;
  - a non-dict `bt` or `bt.summary` entry, a 0 baseline error, a missing track count or date, an impossible jump date, or an unreadable `history.start` / `last_restore` crashed the build (most of these broke the dashboard footer too). The page section is now left out instead;
  - "is the cycle still running?" now also counts how many jumps there were, not just their size;
  - a Christmas jump that began on 8–9 Dec was dated 10 Dec;
  - the Christmas outlook shows only from 1 Nov to 25 Dec, and from 11 Dec it gives the forecast for Christmas Day;
  - "about average the week's average", and the hard-coded "under a cent" and "less than a dollar", are now computed.

  Still crashing as before this change, not new: `history.start` unreadable on the fuel pages' chart, and a `live` entry without `d14`.
- Tests: 3 new (forecast answers, accuracy, cycle / best day / Christmas), with longer sample history. All 62 pass. Checked against the live data of 20 Nov: 3,526 pages, every JSON-LD block parses, no wholesale figures.

## 2026-11-20 — Search Console: name case and honest sitemap dates

Owner sent the Search Console "Why pages aren't indexed" report three days after launch: 21 excluded by noindex, 1,512 crawled but not indexed.
- **Noindex (21): left alone.** Those are the stations silent for over 30 days, suburbs made only of them, and `/s/`. None are in the sitemap.
- **Station names:** an ALL-CAPS name got a capital after every apostrophe ("Yogi'S Place"). Now only O'Connell-style names get one. The fix is in all four copies: `station_name` (`seo_pages.py`), `title()` (`share.html`), the dashboard (`template.html`) and `stationName()` (`app/src/lib/format.ts`, so it ships to the app as an OTA). URLs don't change, since slugs are lower case.
- **Sitemap `lastmod`:** a station page outside Sydney, and a suburb page made only of such stations, now gives the day its newest price was reported, not the day of the run. Sydney pages carry the day's forecast call, so they, the hubs, brands and regions keep the run's date.
- **Not done:** making suburb pages with one station noindex, as first suggested. Search Console shows no duplicate-content row, and suburb pages are the main traffic source (`docs/SEO.md`). It waits until the report's example URLs show suburb pages left unindexed.
## 2026-11-20 — Web: PageSpeed fixes (**live** 2026-11-20: PR #29, `0c7dbbd`, `daily.yml` run 44735468548)

Owner sent Google PageSpeed results for checkbowser.app: mobile 34 (CLS 0.74, TBT 1,830 ms, LCP 4.2 s, Chart.js render-blocking), desktop 43 (CLS 0.691, TBT 1,920 ms). Causes: the browser painted the empty page while the 1.4 MB HTML was still arriving, then the script filled it all at once (one shift, `div.today`); Chart.js loaded before the script; MapLibre (the default Map view) loaded and ran on every visit; the data was a 1.3 MB JavaScript literal.
- **No jump on load:** `<html class="boot">` keeps everything below the header invisible until the first render (the script removes it, or on any error; `<noscript>` and an 8 s CSS fallback show the page if the script never runs). The "Prices as of" line keeps its height while empty.
- **Chart.js** loads from the script (same version and SRI) when the charts come near the screen or "Predicted vs actual" opens. Both charts are in fixed-height boxes.
- **The map** stays the default view; MapLibre starts loading when the map is on screen, on the first scroll, touch or key, or when the Map switch or "Show on map" is used.
- **Data:** a `<script type="application/json">` block read with `JSON.parse` (the inline script's CSP hash no longer changes daily). `build.py` leaves the identical "Price only" advice off the 1,526 stations outside Sydney in the page's copy only (1.29 MB to 0.98 MB of data); the template restores it. The app's API (`data` in `export_api.py`) is unchanged.
- **`export_api.py`:** the CSP step ignores the JSON data block when counting inline scripts and finds the Chart.js address in the loader. A literal `<script>` in a template comment still fails the export (it did once during this change).
- Measured locally with the live data of 20 Nov, under the production CSP, median of 3 Lighthouse 12 runs: mobile 67 → 98 (CLS 0.74 → 0, LCP 3.2 → 2.0 s, TBT 170 → 0 ms), desktop 77 → 100 (CLS 0.646 → 0). This Mac's CPU is faster than PageSpeed's, so the real numbers show only after the next deploy.
- **CodeQL** (3 high, `js/xss-through-dom`): read from a DOM block, the data now counts as untrusted, and a price's age and a row's index went into HTML unescaped. Both are numbers from our own build, so it wasn't exploitable, but they are now forced to numbers (`+x`) where they enter the HTML.
- **Live check** (Lighthouse 12 on checkbowser.app after the deploy): mobile 98 (FCP 1.8 s, LCP 1.9 s, TBT 0 ms, CLS 0), desktop 100; no console or CSP errors; map and charts load on scroll. Google's own PageSpeed simulates a slower phone, so its mobile number may read a little lower.
- QA (subagent audit): nothing blocking. Fixed from it: the CSS fallback for a script that never runs, stale map comments, listener cleanup when the Map switch loads the map, the build log's page size.

## 2026-11-20 — Web: a simpler dashboard (**live** 2026-11-20 with PR #29)

A web user's feedback: the page has too much content, and the definitions are overwhelming. Only the dashboard (`template.html`) changed; the app, station pages and search pages are untouched. Measured on a 390 px wide screen with the live data of 20 Nov: the page went from 3,726 px to 3,010 px tall, words visible before opening anything from 539 to 358, and folds from 9 to 7.
- **Where are prices heading?** The three insight cards, each with a sentence of definition, are now one row of three numbers with short labels ("66 days since prices last jumped", "5 weeks a usual price cycle", "13c a litre less at the cheapest stations"). Their full explanations open first under **More facts and how to read the chart**, which also takes in the old "About this chart" fold.
- **Can I trust it?** One card: "72% of “fill or wait” calls right" over the past year, and what always saying "Wait" scored. The accuracy stats, the "tested on every month" sentence, the method and the live-call counts moved into a new **How it’s tested** fold, which also holds the old "Accuracy by days ahead" table. Data freshness moved into **How it works**. "Predicted vs actual" stays a fold of its own, because its chart is drawn when opened. When `track.json` doesn't load, a single line ("About 56% closer than assuming prices stay put.") shows instead of the card.
- **Footer:** one visible line keeps the FuelCheck link, the CC BY-SA attribution, the "not financial advice" note and the "not affiliated with the NSW Government" line (Play policy, from 1.0.1); the full sources and the Sydney postcode definition sit under **Sources and definitions**. The search summary and links (`<!--SEO_LINKS-->`) are unchanged.
- The web now shows less than the app's `insights()` and Track record screen on purpose; the code comments say so, so a later sync shouldn't bring the text back.

## 2026-11-20 — Google Play: Bowser 1.0.1 (government source and disclaimer, optional hardware)

Google Play blocked the closed test (Misleading Claims policy, "Missing Source Link for Government Information", enforced 2026-11-20): an app showing government information must link the official source and say clearly that it doesn't represent a government. Owner: "go".
- **App (native, 1.0.1):** a source line ("Prices: NSW Government FuelCheck, fuelcheck.nsw.gov.au. Bowser is not a government app."; tap opens FuelCheck) on the welcome screen (what a reviewer sees first), under the prices on Today, the Stations list and each station's page, and in More → About, always shown, "Bowser is an independent app, not a government app…" with links to fuelcheck.nsw.gov.au and data.nsw.gov.au (the duplicate data.nsw.gov.au link in Data sources is gone). The Stations map view has no line of its own. Wording and addresses in `lib/sources.ts` (tested); `SourceLine` renders from the same constants.
- **Hardware features (native, 1.0.1):** new config plugin `app/plugins/with-optional-features.js` declares `android.hardware.screen.portrait` and `android.hardware.wifi` as not required (implied by portrait orientation and a library's `ACCESS_WIFI_STATE`), which Play's pre-review check flagged as restricting devices. Tested in `optional-features.test.ts`.
- **Site:** the footer of every page (the dashboard's `template.html` and the generated pages' `SOURCES`) links "NSW Government FuelCheck" and says Bowser is "not a government service"; About links the AIP, EIA and RBA sources.
- **CI:** `app-ci`'s native-change guard also watches `app/plugins/`, so a plugin change without a `version` bump fails instead of going out as an OTA.
- **Play description:** now opens with the disclaimer and ends with a SOURCES list of links (`docs/PLAY_STORE.md`); the owner pastes it into Play Console and resubmits the closed test with the 1.0.1 bundle (`ship=play-build`, since `PLAY_RELEASE` is still off).
- QA (subagent audit): no blockers. Fixed from it: the dashboard footer, the release note overstating coverage ("every price"), `SourceLine` rendering from the tested constants, `plugins` in the CI guard, the source line on the welcome screen and station pages, "or any government agency" in the app's wording, and the duplicate link.

## 2026-11-18 — Web: tank size moves into the savings sentence

Owner: "what is the need for the tank size filter?" … "change it". It never filtered anything: it only turns cents into dollars ("saves about $4 on a 50 L tank", and Shop around). Next to the fuel picker in the header it looked like a filter.
- The header now has the fuel picker only. The tank size is a picker inside the verdict's savings sentence ("…saves about $4 on a [50 L ▾] tank"), shown only when there's a dollar figure. The saved size (`bowser.tank`) still holds; Shop around uses it (50 L by default).

## 2026-11-18 — Contact address: checkbowser@gmail.com

- Owner: the About and Privacy contact is now checkbowser@gmail.com (`CONTACT_EMAIL` in `seo_pages.py`), replacing nathann97@gmail.com. Use the same address as the Play listing's contact email.

## 2026-11-18 — No links to the source code

Owner: "get rid of any links to the github so that no one is able to find the source code … keep this build private".
- **Site:** About and Privacy no longer link to GitHub issues ("where the code is public"); the contact is now nathann97@gmail.com (`CONTACT_EMAIL`, the owner's choice), which the privacy policy needs for Google Play. The dashboard, share page and search pages no longer name `nathann2997.github.io` in their analytics host check (that address only redirects here), and their comments say "the host". The privacy page still says the site is hosted on GitHub Pages, without a link: it's a service visitors' browsers contact, so the policy has to name it.
- **App (JS, OTA):** the API's fallback address `nathann2997.github.io/Bowser` is gone; the app reads checkbowser.app only. The multi-address logic is kept as `baseFetcher` and tested over stand-in addresses. Versions up to 1.0.0 still carry the old address, and the Play bundle built before this (app-ci run 44211004927) does too, so the owner rebuilds it (`ship=play-build`) before the first upload.
- **Not done:** the repository itself is still public, which is the real exposure. The plan to make it private is in `docs/HANDOFF.md`.

## 2026-11-18 — Google Play: Bowser 1.0.0 (branch `release/google-play`, not merged)

Owner: "build out all the changes needed for us to go live" on Google Play. Details and every Play Console answer: `docs/PLAY_STORE.md`.
- **No background location (native, 1.0.0):** `ACCESS_BACKGROUND_LOCATION` blocked and `isAndroidBackgroundLocationEnabled` off. One flag (`widget/bg-location.ts`) makes the widget's background reads report "not granted", so the stored fix is deleted and the widget lists stations near the saved area (a GPS area keeps its fix), as on iOS; More's Widget location section is hidden. Play refuses background location for a widget like this without a declaration and video. Tests keep the old path covered with the flag mocked on, plus a case for what ships.
- **No advertising ID:** `com.google.android.gms.permission.AD_ID` blocked (Bowser has no ads), so Play's Advertising ID answer is "No".
- **Update notice:** never shown in the Play build (EAS channel `production`: Play updates it, and Play doesn't allow pointing people at an APK). It and `export_api.py` now also accept the Play listing as the release link, with its own wording, for moving sideloaded installs over once Bowser is public.
- **CI (`app-ci`):** new `play` job, which builds the production app bundle and submits it to Play's internal track as a draft (`eas.json` `submit.production`). Run it by hand (`ship=play` or `play-build`), or automatically after a `version` bump once the repo variable `PLAY_RELEASE` is `true`, when JS pushes also OTA to `production`. The notice job stops once `PLAY_PUBLIC` is `true`. `eas.json` production: `app-bundle`, `environment: production`, `distribution: store`.
- **Privacy page:** now covers the app as well (location on the phone, local-only alerts, PostHog and Expo with the opt-out, Google Maps SDK, Expo updates, Play, deletion, children) and has a contact section (`CONTACT_EMAIL` in `seo_pages.py`, empty until a mailbox exists). More → About links to it.
- **Store graphics:** `docs/play/icon-512.png` and `docs/play/feature-graphic.jpg` (1024×500 lockup on charcoal, no tagline).
- QA (subagent audit): typecheck, lint, 447 app tests and the pipeline's page tests passed. Fixed from it: the page-link test now skips `mailto:` links, the contact address is escaped in `href`, and the privacy page and More say usage events go to Expo as well as PostHog.
- `release_notes.txt` for 1.0.0. **Not checked:** a 1.0.0 build on a phone; the bundle's merged permissions (owner checks them in Play Console).
## 2026-11-18 — Search follow-up: live check, region/suburb title clashes, Privacy page

Owner: Search Console sitemap submitted, Bing set up; "check everything works and if any other changes need to be done".
- **Live check:** crawled `https://checkbowser.app/sitemap.xml` (3,521 addresses, no duplicates): every non-station page plus 250 random stations (1,417 pages) and 600 further internal links. All answer 200 (one 503 on a retry was GitHub, transient); canonicals match their address; no indexed page is `noindex`; all JSON-LD parses. `robots.txt`, `llms.txt`, the share image and icons load; an unknown address gives the 404 page. `http://`, `www` and the old `nathann2997.github.io/Bowser/` addresses redirect (301) to the same path on `https://checkbowser.app/`. The dashboard, a region page and Privacy load in headless Chrome with no security-policy or script errors. The pipeline has run on schedule since the review, with no `meta.json` warnings.
- **Six region pages shared their title with a suburb page** today (the Bathurst region and Bathurst 2795; Broken Hill, Coffs Harbour and others), so the two competed for the same search. Every suburb named like a region (18 today) now carries its postcode in its title, heading, breadcrumb and the links to it ("Bathurst 2795 fuel prices today"), so the region page is the one for "bathurst fuel prices". Suburbs that share a name with another suburb (South Hurstville 2220 and 2221) get the same treatment. The ACT suburb Griffith 2603 is told apart from the Griffith region the same way.
- **Two stations shared a title** once a long name was cut (Shell Reddy Express Sutton Forest, nos. 39 and 42): a title too long for the street name now uses the station number instead.
- **Privacy page** named Google Fonts, which the 2026-11-17 security review removed from the dashboard. It now says cdnjs delivers the chart and map code, OpenFreeMap the map and its lettering, and the site uses no web fonts.
- **Checked on a full build** from today's data: 3,520 indexable pages, no two share a title or a description, no title over 70 characters. The test for regions now includes a suburb named like a region and checks every title is unique. All 59 pipeline tests pass.

## 2026-11-18 — Map: "Cheapest" always right when zoomed out; web opens on the map

Owner: zoomed out, the web map marked a 249.9 as "Cheapest" with 238.9 and 239.9 tags on screen; "ensure that the maps data is always correct", and make the map the web's first view.
- **Cause:** while a station's card was open, the web map held the "Cheapest" station from the earlier view (so the opened station kept its label). Zooming out with the card open left a dearer station marked, and, since groups don't show a "from" price lower than the Cheapest tag, hid the "from" labels of every group with a cheaper station in it. The colours had a similar lag: they were only re-split after most of a zoom level or a third of the screen.
- **Fix (web `template.html` and app `station-map.tsx`):** the Cheapest tag, the bar, the groups' "from" labels and the colours are worked out from exactly what's in view after every settled move, card open or not (in the app, the map centring a tapped tag included). An open card's "Cheapest in view" badge follows. Replaces the earlier hold rule and the "only after a real move" colour rule.
- **Web opens on the map:** Map is the default view. It's saved under a new key (`bowser.view2`), so everyone starts on the map once and their own List/Map choice holds after that. A map that fails to load still falls back to the list, but no longer saves List as the default.
- **Analytics:** `$pageview`'s `view` will mostly read `map` from this release, so view-share numbers break at the deploy date.

## 2026-11-18 — Security: owner's checklist done

- **Done by the owner:** 2FA on GitHub, Expo and Porkbun; a limited Expo token as the `release` environment's `EXPO_TOKEN` (repo secret and old token removed); DNSSEC and a CAA record (`0 issue "letsencrypt.org"`) at Porkbun; the Maps key restricted to the app (package + SHA-1, Maps SDK for Android only) with a daily quota and budget alert. 0.10.0 installed and checked on a phone, widget included.
- **Checked from here:** CAA served by Porkbun; DS record at the .app registry and answers validated (AD) by 1.1.1.1; `EXPO_TOKEN` only in `release`; a manual OTA through the new token succeeded (app-ci run 44198342476, update `ff51a882`).
- `docs/SECURITY.md`: checklist ticked.

## 2026-11-18 — Security: eas-cli's own dependencies patched; 0.10.0 live

- **0.10.0 shipped** (app-ci, build `4ea0abf3`): the update notice points older installs at it. The web hardening (frame check, trimmed CSP, rounded GPS area) is live on checkbowser.app; data-health green.
- **New Dependabot alerts from `tools/ci`** (the locked eas-cli, which runs next to `EXPO_TOKEN`): `overrides` move node-forge to 1.4.3, nanoid to 3.3.12, joi to 17.13.9 and minimatch 5.1.2 to 5.1.8 (same majors; eas-cli pins the old ones exactly). Checked: `npm ci` on the new lock, `eas --version`, `eas update --help`, `eas build --help`, `expo-doctor --version`. minimatch 9/10 and uuid 7/8 need a new major: dismissed with the reason (`docs/SECURITY.md`).
- **app-ci now checks PRs that touch `tools/ci`**, so a broken tool lock is caught before main.
- **Checked end to end:** the merge re-shipped 0.10.0's JS as OTA `25ebd8da` through the `release` environment with the locked eas-cli. Dependabot: 0 open (picomatch, minimatch 9/10, uuid 7/8 dismissed with reasons; `docs/SECURITY.md`).
- **CodeQL's first scan** (4 × `py/bad-tag-filter`): the publish checks that count a page's `<script>` tags (exactly one inline script, pinned by the CSP hash) were case-sensitive, so an uppercase `<SCRIPT>` in a template would have been missed (the CSP would still have blocked it). They now ignore case, in `export_api.py` and the search-page tests.

## 2026-11-17 — Security review and fixes (app 0.10.0)

Owner: "review the current set up for vulnerabilities … fix all issues". Reviewed the CI and pipeline, the web pages, the app, the repo settings, the domain and git history (no critical or high findings; no secret ever committed). Fixed:
- **CI (the biggest risk: `EXPO_TOKEN` ships code to every phone):** eas-cli and expo-doctor are locked in `tools/ci/package-lock.json` (with typescript pinned, so `npm ci` accepts the lock; the install is its own step in `check`, so a broken lock fails there) instead of fetched fresh by `npx` (a compromised dependency could have read the token); the ship job no longer restores the shared npm cache; `EXPO_TOKEN` jobs run in the new `release` environment (deployments from `main` only); the app version is checked as x.y.z before it's written to job outputs.
- **Pipeline:** `daily.yml` only runs and saves to `data` from `main`. `data-health` only reacts to this repo's own `daily.yml` runs on `main` (a fork PR could add a workflow with the same name), and `remediate.py` only counts those runs and only the Actions bot's comments.
- **Repo settings:** `ota/*` added to the no-delete/no-force-push ruleset; Dependabot security updates and CodeQL code scanning on. (Secret scanning's validity checks and generic patterns aren't offered for this repo.)
- **Web:** the dashboard, share page and search pages refuse to run inside another site's frame (clickjacking; Pages can't send the header); unused Google Fonts hosts removed from the dashboard CSP (`font-src 'none'`, `frame-src 'none'` on both); a GPS area is saved in the browser to 3 decimals (~100 m), and existing saved ones are rounded; brand and fuel lookups can't be broken by names like `constructor`; Do Not Track also read from `window.doNotTrack` and "yes" (search pages too).
- **App 0.10.0 (JS):** API files are checked for shape before they're shown or saved (`shapeOk`, also in the widget); screen metrics drop the station code and link source; network traces off (they record `station/<code>.json` and can only be filtered by host); `data.fetch_failed` no longer carries a station code.
- **App 0.10.0 (native, new APK):** no Android cloud backup of on-device data (home location, fills, pins), which the permission text already promised; the widget's image provider (exported so the launcher can draw it) now needs a random per-install token in every image address, so other apps can't read the widget (it shows nearby stations), and its folder check no longer matches look-alike folders; node-forge 1.4.3 (build tooling only).
- **Kept on purpose, and the owner's own checks** (2FA, Expo robot token in `release`, DNSSEC and CAA at Porkbun, PostHog IP discard, Maps key restrictions): `docs/SECURITY.md`.
- **Not checked:** the 0.10.0 widget on a real phone (the Java compiles in the EAS build only).

## 2026-11-17 — Search review: all-NSW wording, region pages, AI crawlers, stale pages out of search

Owner: Search Console property made and verified; "review everything from a technical SEO and content standpoint, apply changes, and ensure we're indexable by AI". Audit run against the live site and today's data (2,387 stations, 1,525 outside Sydney).
- **Dashboard was empty to anything that doesn't run script** (most AI crawlers, and Google's first pass): its footer now carries today's Sydney median and cheapest station for each fuel, the call and the week's outlook as plain text, next to the links (`home_links`).
- **AI assistants:** `robots.txt` names the AI and search crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended, Applebot-Extended, Bingbot and others) with the same rules as everyone. They were already allowed; naming them makes that explicit. New `/llms.txt`: what Bowser is, today's numbers, the main pages, the page patterns, the JSON files and how to credit the data.
- **All-NSW wording:** the hub is now "NSW fuel prices today" and the station index "NSW service stations" (both said "Sydney" while listing the whole state). The hub leads with Sydney's median and call, then a table of regions.
- **23 region pages** (`/fuel-prices/newcastle/`, `central-coast`, `wollongong`, `canberra-and-queanbeyan`, …; `REGIONS` in `seo_pages.py`): a station outside Sydney joins the nearest centre within its radius (about half of them do; the rest keep their suburb pages). A page has the region's median, its 20 cheapest stations, its suburbs, and the gap to Sydney; no forecast wording. Each fuel page gains a table of regional medians, and a regional station page compares its price with its region's median.
- **Brand pages were comparing an all-NSW average with the Sydney median.** They now give the NSW average, then the brand's Sydney stations against the Sydney median.
- **Stale pages:** a station with nothing reported for over 30 days (35 today) keeps its page but is `noindex` and out of the sitemap; so is a suburb whose stations are all like that (17 today).
- **Quick answers** on the hub (cheapest petrol in Sydney today, will prices go up this week, where the prices come from) with `FAQPage` data; guides' `Article` data has `datePublished`; ACT postcodes are labelled ACT, not NSW.
- **QA audit** (independent, before commit): no blockers; fixed a region with only stale prices being linked but not written, the region lead counting stations without a price, brand descriptions promising a call the page lacked, two untrue lines in `llms.txt`, and a claim that prices outside Sydney don't follow its cycle, which wasn't verified and is now gone. Regions widened or added so Lake Macquarie, Kiama, Murwillumbah, the Southern Highlands, Taree and Forster, and Lithgow are covered. Known and left: Hume (ACT) shares postcode 2620 with Queanbeyan and is labelled NSW.
- **Tests:** 2 new (regions, stale pages, robots, `llms.txt`, the dashboard text); all 59 pipeline tests pass.
- **Result on today's data:** 3,517 indexable pages (3,546 before, less 52 stale, plus 23 regions).

## 2026-11-17 — Search pages live on checkbowser.app

- **Shipped:** PR #11 merged (commit f0f4355); pipeline-ci on `main` passed (run 44010920971); `daily.yml` run 44011072183 built and deployed.
- **With all NSW stations** (PR #9 merged the same hour): 3,546 pages from 2,387 stations, 1,114 suburbs and 32 brands; the sitemap lists 3,547 addresses. `meta.json` has no warnings.
- **Checked on the live site:** the dashboard, hub, a suburb, fuel, brand and guide page, `robots.txt`, `sitemap.xml`, the share image and favicon all answer 200; an unknown address gives the 404 page; the dashboard has its new title and canonical; a regional suburb page (Albert 2873) shows prices with the stale-price wording and no Sydney forecast.
- **Not done:** Search Console (owner), and the hub and index pages still say "Sydney" although they now list all of NSW (`docs/SEO.md`, "Next").

## 2026-11-17 — Search pages for checkbowser.app (PR #11)

Owner: the site is moving to checkbowser.app and should rank for NSW FuelCheck, fuel forecast and fuel price searches, with AdSense later. Plan, keyword map and the owner's checklist: `docs/SEO.md`.
- **What was wrong:** the whole site was one page drawn by script, titled "Bowser", with no description, canonical address, sitemap or robots file, so a search engine had almost nothing to index and no page matched a suburb, station, fuel or brand search.
- **New `seo_pages.py`** (standard library only), run by `export_api.py` on every pipeline run from the same dicts as the JSON API. It writes 1,283 plain HTML pages today:
  - `/fuel-prices/` (hub), one page per fuel (5) and per suburb (384);
  - `/station/` and one page per station (864), with a 90-day price chart drawn as inline SVG, the station's own call and cheaper stations within 4 km;
  - `/brands/` and a page per brand with 3 or more stations (22);
  - guides: `/fuel-price-forecast/`, `/petrol-price-cycle/`, `/nsw-fuelcheck/`; plus `/about/`, `/privacy/`, `404.html`;
  - `sitemap.xml` and `robots.txt`.
- **Every page:** unique title and description with today's price, canonical on checkbowser.app, Open Graph tags and a share image, breadcrumbs, structured data (`GasStation`, `ItemList`, `Article`, `Dataset`, `BreadcrumbList`), FuelCheck attribution and a "not affiliated" line. Links are relative, so the pages also work under `github.io/Bowser/` (except the 404 page, whose links assume the domain root). A name two stations share gets its street in the title, so no two pages share a title or description.
- **Rules:** a price over 7 days old or at a members-only site never counts as "cheapest"; a station-history price far from the day's Sydney median (a stuck price) is left out of the chart; wholesale (AIP) figures are not printed on these pages; names from the feed are escaped; each page has a hash CSP. A station outside Sydney (`out`, from the `stations/all-nsw` branch) gets prices without forecast wording.
- **Fails soft:** if the pages can't be built, none is published, `meta.json` `warnings` says why, and the dashboard and API go out as before. `meta.json` gains `pages` (the count).
- **Dashboard (`template.html`, `export_api.py`):** title "Bowser: Sydney fuel prices today and when to fill up", a description with today's price and call, canonical, share tags, JSON-LD, `lang="en-AU"`, favicon, and footer links to the new pages. Its CSP now allows images from the site itself (the favicon), and the one-inline-script check ignores JSON-LD blocks.
- **Share page (`share.html`):** `noindex`.
- **Analytics:** the dashboard and share page count visits on `checkbowser.app` as well as the old address. The new pages send `$pageview` and `$pageleave` with the page type, and a `seo.cta` event for their main links; the address sent is the type's pattern (`/fuel-prices/:suburb/`), never the suburb or station (`docs/ANALYTICS_PLAN.md`).
- **New static files** (`sydney/pipeline/static/`): `favicon.svg`, `apple-touch-icon.png`, `og.png` (made once with headless Chrome).
- **QA audit** (independent reviewer, before commit): no blockers; fixed a stale price being called "cheapest today" in suburbs with only old prices, two spellings of one suburb or brand stopping the whole build, odd feed rows (no id, no name, no advice, a 300-character name) doing the same, links to a brand page that wasn't written, duplicate titles, descriptions over 160 characters, the FuelCheck guide's title leading with "NSW FuelCheck", diesel copy its own page contradicted, and a privacy page that left out the leave and click events, the dashboard's events and the third parties the browser contacts.
- **Tests:** `test_seo_pages.py` (17 tests: every internal link leads to a page, CSP hashes match, one title/description/canonical/h1 per page, escaping, sitemap, stale and members-only rules, outside-Sydney wording). All 50 pipeline tests pass.
- **Checked** by running the whole pipeline on a copy of the `data` branch as `pipeline-ci` does: 1,283 pages, health checks OK, the dashboard renders with no CSP errors in headless Chrome, pages viewed at desktop and phone width. **Not checked:** on the live domain (the pages aren't deployed until the PR merges), or in Google's Rich Results test.
- **Not changed:** the app and `health.py` (both moved to checkbowser.app separately, PR #10).
## 2026-11-17 — Domain move to checkbowser.app: live

- **Cutover (12:00 AEDT):** DNS at Porkbun (GitHub A records, `www` CNAME, account-level Pages domain verification), custom domain set on Pages right after a pipeline run, Let's Encrypt certificate issued within minutes, Enforce HTTPS on. During those minutes older addresses redirected to a not-yet-secure host, so apps may have shown a load error briefly.
- **Checked:** `nathann2997.github.io/Bowser/` (site, `api/v1/meta.json`, `app.json`, `s/?id=231&f=U91`) all land on `https://checkbowser.app/` with path and query kept; `www` and `http://` redirect to `https://checkbowser.app/`; certificate CN=checkbowser.app, Let's Encrypt, to 14 Feb 2027 (renewed by GitHub).
- **Shipped:** PR #10 (app API list, health check, docs). app-ci 442 tests pass; OTA update group `b475ffcb-9f00-4feb-bf90-7634ccd30123` (runtime 0.9.1, android + ios). data-health against the new domain: OK.
- **DNS complete (14:15 AEDT):** AAAA records (IPv6), SPF `v=spf1 -all` and DMARC `p=reject` added at Porkbun, checked on Porkbun's nameservers; no wildcard. data-health and the pipeline green since the move.
- **Rollback:** remove the custom domain in Settings → Pages; github.io serves directly and the app falls back to it.

## 2026-11-17 — Domain move to checkbowser.app, step 2: the app, health check and docs use the new address

Merge only once `https://checkbowser.app/api/v1/meta.json` answers over HTTPS (custom domain set on Pages, certificate issued, Enforce HTTPS on).
- **App (`lib/api.ts`):** the API list is now `checkbowser.app`, then `nathann2997.github.io/Bowser` as the fallback; the dead `…/FuelForecast/` address is gone. If the custom domain is ever taken off, github.io serves the site directly again and the app falls back to it by itself. Share links (`/s/?id=…`), the track-record link, the update notice and the network traces follow the first address. Ships as an OTA (no new APK).
- **Health check (`health.py`):** checks `https://checkbowser.app` by default, and adds `OLD_ADDRESS` (warning): the old github.io address must still reach the API, since older app versions and links already shared use it (`docs/DATA_HEALTH.md`).
- **Docs:** README, HANDOFF, `sydney/README.md` and the 0.7 plan give the new address.
- **Older versions (0.3.0 to 0.9.0) are left on `nathann2997.github.io/Bowser`** on purpose: their `ota/<version>-update-notice` branches have that one address and no fallback, and it works both with the custom domain (GitHub redirects it) and without it (rollback). Moving them to `checkbowser.app` would lose that.
- **Health check only runs `OLD_ADDRESS`** for the live site and not when the site is already `API_UNREACHABLE`, so a Pages outage raises one alert, not two.

## 2026-11-17 — Domain move to checkbowser.app, step 1: web analytics ready for the new address

The owner bought `checkbowser.app` (Porkbun) to replace `nathann2997.github.io/Bowser/`. Plan: DNS first, then the custom domain on GitHub Pages (old addresses then redirect), then the app's API address by OTA.
- **Why first:** the web tracker in `template.html` and `share.html` only sent on `nathann2997.github.io`, so it would have gone silent the moment the site moved. It now sends on `checkbowser.app` as well; nothing else changes until the domain is live.
- **Expect:** web visitors get a new anonymous id once on the new address (browser storage is per site), so new web users jump and returning users drop for a day or two at the move (`docs/ANALYTICS_PLAN.md`). The `?internal=1` mark is per site too: open the dashboard once on `checkbowser.app` with `?internal=1` on each of the owner's browsers.
- **Not yet:** DNS, the Pages custom domain, the app's API address, the health check and the docs' URLs.

## 2026-11-13 — All NSW stations on the map and in the lists (pipeline, dashboard, app)

Owner: "Why aren't station in regional NSW available? even central coast and woolongong aren't available. ensure we include ALL stations for the data we have is available on the map". Merged as PR #9 (`dfcafbf`), app OTA group `f9830ab5` at runtime 0.9.1; live in the API from `daily-forecast` run 44155647314 on 2026-11-18 (2388 stations, 1525 outside Sydney, no warnings).
- **Why they were missing:** `update.py` kept only stations whose address ends in a Sydney postcode (2000–2234, 2555–2574, 2740–2786) before anything else ran, so the Central Coast (2250–2263), Wollongong (2500–2530), Newcastle and regional NSW never reached the API. The NSW feed has always carried them.
- **Now (`update.py`):** every station in the feed goes to `store/stations_today.json` and the daily `archive/` snapshot, with `syd` true for the Sydney ones. Sydney is decided exactly as before, and the daily rows the model is fitted on are built from Sydney prices only, so the forecast, medians and track record don't change.
- **Stations outside Sydney are prices only (`build.py`, `export_api.py`, `station_api.py`):**
  - The forecast is fitted on Sydney's price cycle and says nothing about a station in Dubbo or Wollongong, so they get no "when to fill" advice: `out: 1`, advice code `na` ("Price only"), or `chk` when the price is over 10 days old. No 7-day price, and the station file has `fc: {}` and no profile.
  - Their chart history comes from the archived snapshots alone (they aren't in the monthly history store), so it starts on the first day after this merges.
  - Sydney medians, brand premiums and suburb stats still use Sydney stations only. The export still fails under 500 Sydney stations.
  - The price quarantine checks them against their own median, −50 to +150c (they don't follow Sydney's cycle, and remote towns charge far more). Sydney's bounds are unchanged.
  - An address with another state ("ACT 2601") keeps its postcode; one with no postcode is listed with `pc: 0` and isn't a searchable suburb. A station with no position is left out, as before.
- **Health (`health.py`):** the station count, freshness and Sydney bounds look at Sydney stations only, as before; stations outside are checked against the wider bounds. New fact `stations_outside_sydney`.
- **Dashboard (`template.html`, `share.html`):** the map and list show them, the suburb search finds them ("No NSW suburb matches"), the "Price only" chip always shows, and the brand comparison leaves them out.
- **App:** `AdviceCode` gains `na` and `Station` gains `out`. The "Price only" chip always shows, the station page says "Bowser's forecast covers Sydney only" in place of a forecast, Trends' brand comparison uses Sydney stations only, and the area search says "No NSW suburb matches". Older app versions need no update and don't crash: they show the chip in the calm colour (and leave it out on a "No rush" day), and the page's existing "No forecast" line. Until their OTA arrives, their Trends brand comparison includes stations outside Sydney.
- **Tests:** new `test_outside.py` (6: snapshot history for stations outside Sydney, the station-file check) and one case in `today-ux.test.ts`. `pipeline-ci` now adds seven stand-in stations outside Sydney to its snapshot (`ci_outside.py`: Wollongong, Gosford, Newcastle, an ACT address, no postcode, an old price, no position) and fails unless the built site lists them correctly and leaves Sydney stations as they were.
- **Not checked:** nothing was run on a laptop; the checks are the PR's `pipeline-ci` and `app-ci` runs. The real feed outside Sydney has not been seen (the archive held Sydney only), so the first daily run after the merge is the first real test: see `docs/HANDOFF.md`.
- **QA audit (independent, in a scratch copy of the `data` branch, no NSW call):** with the same snapshot, the old and new pipelines give identical `forecast.json`, `history.json`, `track.json`, `daily.csv`, Sydney `stations.json` entries and all 864 station files. With about 1,750 made-up stations outside Sydney and bad inputs (null names, odd addresses, missing positions, duplicate codes, future dates) nothing crashed. Unit tests 39 passed; app `tsc` clean, jest 442 passed. Found and fixed: a future-dated price outside Sydney could shift Sydney chart history (`station_api.py` now times a snapshot by Sydney's updates, as before); the dashboard's "Cheapest in Sydney" list ranked all of NSW (it now waits for an area before listing stations outside Sydney); a missing station name was published as "nan".
- **Known limits:** a "When to fill" filter hides every station outside Sydney (no group holds `na`). The −50/+150c bounds use one median for everything outside Sydney, which mixes cycling towns with flat ones: watch `meta.warnings` on the first real run. The export reads every archived snapshot for the last 430 days, about 1.5 minutes more per run after a year.
- **Not built:** a forecast or a median for anywhere outside Sydney. Rows, station pages, the fill log and savings there still compare with the Sydney median.

## 2026-11-12 — Web dashboard: Filters panel no longer has the map showing through it

Owner: "fix this UI up, when clicking the filter button" (the screenshot attached was of another app, so the fault was found by opening the panel on the live page).
- **What was wrong:** in Map view the panel opens over the top of the map, and the map's price tags, buttons and the new "Cheapest in view" bar drew through it. They have z-index up to 45 against the panel's 5; the bar, added earlier the same day, made it obvious.
- **Fix (`template.html`):** the map card is its own stacking context (`isolation:isolate`), so nothing inside the map can sit above anything outside it.
- **Also:** the panel has a "Filters" header with a **Done** button that stays put while the brands scroll (on a phone the only way to close it was to tap outside), and a stronger border and shadow so it stands apart from the list behind it, mainly in dark mode.
- **Checked** in headless Chrome, phone and desktop size, List and Map view: nothing else is on top of any point of the open panel; full screen and the cheapest feature still pass. **Not checked** on a real phone.

## 2026-11-12 — Web dashboard map: the app's "Cheapest in view"

Owner: "add in the cheapest feature to the map on the web version". As the app's map (`components/station-map.tsx`, `cheapestOf()` in `lib/map.ts`), in `sydney/pipeline/template.html`:
- **The cheapest station in view is its own tag:** larger, green whatever its third, under the word "Cheapest", with a green outline, and never inside a group. It follows the map as you pan and zoom.
- **A bar at the top left of the map names it** ("Cheapest in view", price, name, distance when an area is set). Selecting it opens that station's card and brings it to the middle of the map. The bar hides while a card is open.
- **Each group shows the lowest price inside it** ("from 189.9") on its third's colour, so you can tell which group to open. Left out when it would undercut the Cheapest tag (a group at the edge can hold a station just out of view).
- **The station's card** carries a "Cheapest in view" badge.
- **Same rule as the app:** prices over 7 days old don't count; the nearest wins a tie; nothing is marked when fewer than two fresh prices are in view or they're all the same. While a card is open the marked station holds, and catches up when the card closes.
- **Analytics:** `web.map_cheapest_opened`, no properties (`docs/ANALYTICS_PLAN.md`).
- **Checked** in headless Chrome, desktop and phone size, light and dark: the marked station is the lowest fresh price in view after loading, setting an area, panning, closing a card, zooming and changing fuel; no group's "from" is below it; no console errors; the earlier scrolling and full screen checks still pass.
- **Not checked:** on a real phone, Safari or Firefox.

## 2026-11-12 — Web dashboard: scrolling, overlaps and clarity (design review)

Owner: "review the web page and make sure everything is fluid… all the scrolls work as intended, no overlapping features and everything is easy to understand just like the app". Reviewed in headless Chrome at 360, 390, 768, 1024 and 1366 px wide, light and dark, through every state (filters, a suburb, an open row, all disclosures, map, selected station). All in `sydney/pipeline/template.html`.
- **Overlap, Map view on desktop (bug):** the "Should I fill up?" column is sticky, and in Map view the stations sit under it at full width, so it slid down over the map and the selected station's card. It is no longer sticky in Map view; there the verdict card lies flat (words beside the 14-day line) across the full width, which also fills the empty half-row beside it.
- **Scrolling over the map (bug):** the mouse wheel zoomed the map instead of scrolling the page, and on a phone the map filled most of the screen and took every swipe. The map now uses MapLibre's `cooperativeGestures`: the wheel and one finger scroll the page; Ctrl/⌘ + scroll zooms and two fingers move the map, and the map says so. A new **full screen** button (CSS, not the Fullscreen API, which iPhones lack for page elements) opens the map, the selected station and the legend over the whole window, where the wheel zooms and one finger moves it; Esc or the button leaves. On phones the map is 62% of the screen high (was nearly all of it), so the selected station's card fits under it.
- **Price tags covered the map's buttons:** the zoom, full screen and "back to your area" buttons now sit above the tags.
- **No WebGL (bug):** creating the map threw and left an empty box. It now falls back to the list with the existing "map couldn't load" note.
- **Filters panel:** it could run off the left or right edge (in Map view, and on windows about 960 to 1100 px wide). It now opens under the search card, inside it at every width; its list no longer drags the page when it reaches its end; it is taller (up to 420 px or 60% of the screen). The two switches read as what they do: "Include members-only sites (Costco)" and "Include N prices over 7 days old" (was "Members-only sites (Costco)" and "Show N older prices" / "Hide prices older than 7 days").
- **Radius:** greyed out until there is a suburb or a location, since it did nothing before ("5 km" looked chosen over "Cheapest in Sydney").
- **Station rows:** a chevron shows they open; a long name wraps to a second line instead of being cut ("U-Go Moorebank Bridges Rd (S…").
- **Sticky column on short screens:** with "Why we think this" open on a short laptop window its bottom could not be reached until the list ended. It now sticks by its bottom edge when it is taller than the window.
- **Phones:** the accuracy table fits without sideways scrolling (also at 1024 px); the 1-year chart labels every second month (they ran together: "AugSeptOct") and the 3-month chart the 1st of each month; "Use my location" is full width; chips and segments are 40 px high on touch screens, the fuel and tank selectors 44 px.
- **Small:** changes use a real minus sign everywhere (the hero showed "-1.0c", the rows "−21.4c"); the brand FuelCheck lists as "24Xpress logo" shows as "24Xpress" (web only; the app and API still carry the raw name).
- **Checked:** no sideways page scroll or clipped text at any width, for all five fuels; wheel and one-finger swipe over the map scroll the page; full screen on and off (button and Esc) restores the page where it was; no console errors. The share page (`/s/`) had nothing to fix.
- **Not checked:** on a real phone (touch was emulated), Safari, or Firefox.
- **Owner's call:** two-finger map movement inside the page is the price of the page scrolling freely. If you would rather one finger moved the map in the page too, remove `cooperativeGestures:true` in `initMap()`.

## 2026-11-12 — Update prompt on every open, for every version; app updates ship by themselves

Owner: yes to making expo-doctor advisory, and "make sure prompts are always on the app to update".
- **`app-ci.yml`:** expo-doctor still runs and prints its report but no longer blocks (it failed on every Expo patch release, three times in two days). Read its output before a `version` bump. With that, the first automatic OTA went out: run 43111676797, runtime 0.9.1, update group ef6169d0-b1ad-44bd-a241-e7e0c3432638. It carries the station-page price fix below and the new notice.
- **Update notice (`components/update-notice.tsx`):** it now checks at launch and every time the app comes back to the front, so "Later" lasts only until the next open. It was once per cold launch, and Android rarely cold-starts an app.
- **Older versions prompt again (new `app-ota-legacy.yml`):** since the repo rename, installs on 0.9.0 or older read a dead address, so they got no prices and no notice. Each old version now has a branch `ota/<version>-update-notice` (0.3.0 to 0.9.0; the 0.7.0, 0.8.0 and 0.9.0 ones are new) holding that version's last code with the new address and the new notice. The workflow typechecks and publishes each one. Run 43113185748 published all eight: 0.3.0 305212ae, 0.4.0 0292d9de, 0.5.0 fd8e9ac7, 0.6.0 a26a87d9, 0.6.1 9f3f9fd3, 0.7.0 54ab8035, 0.8.0 07106a4d, 0.9.0 7a98a79a. Those phones take it on their next open or the one after, then show prices and the 0.9.1 prompt again. 0.1.0 APKs have no OTA support and can't be reached.
- **Not checked on a phone:** the notice reappearing on return, and any old version taking its OTA.

## 2026-11-12 — Station page shows the same price as the lists (JS only, runtime 0.9.1)

Owner: Costco Auburn showed 238.7 in the lists and 252 on its station page.
- **What happened:** the lists read `stations.json`; the station page reads the station's own file (`station/{id}.json`). The live API agrees (both 238.7 for Premium 98; 252.7 was the price until 9 Nov). The page was showing an old saved copy of the station file because its refresh failed, which is what any install on 0.9.0 or older does since the repo rename took the old address away on 11 Nov. Not confirmed on the owner's phone.
- **Fix (`lib/station.ts` `ticker`, `station/[id].tsx`):** when `stations.json` is dated after the station file, the page's price comes from `stations.json`, and the "since yesterday / over 7 days" changes are left out, since they would compare it with the wrong days. The banner still says the history is a saved copy. One new test.
- **Shipped** in the OTA of the entry above (update group ef6169d0, runtime 0.9.1).

## 2026-11-11 — Bowser 0.9.1: ready for the repo rename (native, runtime 0.9.1; APK not built yet)

Owner: "update the repo name also and make all changes necessary to ensure everything is live". The API's address is the repo's GitHub Pages address, so renaming the repo (FuelForecast → Bowser) moves it and the old address stops working. **The repo is not renamed yet**: this release has to reach phones first.
- **The app works on both sides of the rename** (`lib/api.ts` `apiFetch`, used by the screens, the widget and the update notice): it asks `…github.io/Bowser/api/v1` first and falls back to `…github.io/FuelForecast/api/v1`, remembers which one answered, and switches if that one starts failing. Share links and the dashboard link use the new address. Tests: `api-base.test.ts`.
- **Expo packages updated to the SDK 58 patch versions expo-doctor expects** (`npx expo install --fix`: expo 58.0.23, react-native 0.88.1, expo-updates, expo-router and 14 others). `app-ci` had failed at expo-doctor on every push since about 10 Nov, which would have blocked all shipping. It's a native change, so `version` is 0.9.1 and a new APK is needed; 0.9.0 installs get no more OTA updates.
- **`health.py`** takes the site address from `GITHUB_REPOSITORY`, so the monitor follows the rename with no change.
- **Release notes** (`app/release_notes.txt`) ask testers to install this version.
- **Checked:** typecheck, lint, 441 tests and expo-doctor (20/20) pass on a clean install. **Not checked:** the updated packages on a phone, and the build itself, which waits for the `EXPO_TOKEN` secret.
- **Done (same day):** `EXPO_TOKEN` added; `app-ci` run 42969569188 built the APK (EAS build ad1c55ea, 24 min) and its notice job committed a58d57c; the notice was live at the old address from 17:27 AEDT; the repo was renamed to `nathann2997/Bowser` about 22:10 AEDT; run 43010272458 published https://nathann2997.github.io/Bowser/ (API, dashboard, share page all 200; old address 404); data-health passed. Docs now use the new address.
- **Order from here:** add `EXPO_TOKEN` → run `app-ci` with `ship=build` → the APK and the update notice go live at the old address → rename the repo → run `daily-forecast` → update the docs' URLs. Phones still on 0.9.0 or older after the rename show their last data and no notice, so testers need the install link sent to them.

## 2026-11-11 — GitHub only: nothing runs locally, Bowser naming, no Claude task

Owner: "nothing is run locally, everything should be on the github and running automatically", "Bowser naming across the whole project", and "nothing to do with Claude scheduled task". This also lands the `cleanup/streamline` branch from 2026-10-29 (the two entries of that date below), which had never been merged. **Not yet run on GitHub:** `pipeline-ci.yml` and the ship and notice jobs of `app-ci.yml`.
- **App shipping moved into `app-ci.yml`** (it was `eas update` / `eas build` typed on a laptop):
  - After the checks pass on `main`, a JS-only push is published as an OTA update to `preview` (with source maps).
  - A push that raises `version` in `app.json` builds the Android preview APK, waits for it, then a separate job with no third-party code points `sydney/pipeline/app_release.json` at the build, commits it and starts `daily.yml`. The notice text comes from the new `app/release_notes.txt`.
  - If `package.json`, the lockfile, `app.json`, `app.config.js` or `patches/` change without a `version` bump, it fails and ships nothing, since an OTA could crash installed APKs. A manual run takes `ship` = ota, build or nothing.
  - Needs the repo secret `EXPO_TOKEN` (owner to add). eas-cli is pinned to 27.1.0. iOS is not automated: its first build must create Apple credentials interactively.
- **New `pipeline-ci.yml`** replaces the "local runs" recipe: on a push or PR touching `sydney/`, it runs every `test_*.py` (so `test_track.py` now runs in a workflow), then the whole pipeline on a copy of the `data` branch with the newest archived snapshot, with no keys, and keeps the built site as an artifact. It saves and deploys nothing.
- **No local credentials path:** `fetch.py` reads the NSW and VIC keys from the environment only. `credentials.example.py` is deleted, and `.gitignore` / `.easignore` keep only the pattern rules.
- **From the 2026-10-29 branch:** `model/`, the Chrome pull scripts, `main`'s copy of `store/`, `archive/` and `out/`, and the FRED/Chrome paths in `update.py` and `export_api.py` (`DASHBOARD_CREDITS`) are gone; `daily.yml` no longer seeds from `main`.
- **Naming:**
  - "Fuel DCO" appeared only in session labels in `docs/HANDOFF.md`; the rewrite removes them.
  - The pipeline README is "Bowser pipeline", the changelog and handoff titles say Bowser, the VIC request's User-Agent is `Bowser/1.0`, and the build file `out/sydney-pump-outlook.html` is now `out/dashboard.html` (`build.py`, `export_api.py`).
  - **Kept on purpose:** the GitHub repo name and so the Pages URL, the Android package, iOS bundle id, Expo slug and the `fuelforecast://` scheme. Installed apps depend on all of them.
- **Claude:** the remaining comments and docs about the scheduled task and its artifact are reworded or removed, and the plan docs no longer name an assistant. `.claude/` stays in the ignore files so editor settings can't reach a build. Older entries in this file keep their wording, as a record.
- **Docs:** `docs/HANDOFF.md` is rewritten as the current state with an "Owner to do" list; `app/README.md`, `app/AGENTS.md`, `sydney/README.md`, `docs/TESTING.md` (Expo Go live sessions removed) and `docs/DATA_HEALTH.md` describe the GitHub-only flow.
- **Checked here:** the four workflows parse; `test_health.py` passes (24 tests); every pipeline file compiles; app typecheck, lint and tests (see the commit). The pipeline itself was not run.

## 2026-11-11 — Track record: an honest headline, what it beats, and calls in runs (pipeline + JS + dashboard)

A product review of the track record (`/track`, Today's "Calls right" tile, `track.json`). Shipped 2026-11-11: commit 8b81609, pipeline run 42965402103, OTA update group 2abc8e7e to `preview` at runtime 0.9.0. Not yet seen on a phone.
- **The problem:**
  - Live results replaced the tested figure after 10 scored calls. This week that turned Today's tile from about 83% into 38% for U91 and E10 (31% for P98), on a record with no wrong call: 13 "Wait" calls from one falling fortnight, 8 of them scored "close" because prices moved under 1c.
  - The tested figure had nothing to compare with. Over 2021–26 "always No rush" is right 85% of the time for diesel, against 87% for the calls.
  - The 2021–26 average hid a weak last year: U91 is 83% over the whole test and 72% over the year to 22 Oct 2026.
- **Pipeline (`track_api.py`):**
  - Today, a partial day, is no longer averaged or counted for a pending call, so a call can't read "7 of 7 days" and still be pending. Scored calls are unchanged: the new build reproduces every published live and replay count.
  - Every tally gains `gain` (the average value of following the call in c/L: Fill +move, Wait −move, No rush 0, as in `docs/RULE_ANALYSIS_2026-10.md`) and `by` (the counts per call type). Live gains `pending`.
  - Replay tallies gain `base` (the best of always Fill / always Wait / always No rush, and how many of the same days it got right) and `recent` (the same tally over the last 365 days, with its own `base`).
  - The new fields are additions, so the schema stays 1 and older apps ignore them. `track.json` grows from 14 KB to 17 KB.
  - New `test_track.py` (9 tests). It isn't in a workflow: `data-health.yml` has no pandas, and a failing test in `daily.yml` would stop a publish that the track record is meant to fail soft on.
- **App (`lib/track.ts`, `app/track.tsx`):**
  - **Headline:** the tested figure for the last year of the replay leads, labelled by its last day ("Tested on the year to 22 Oct"; the whole replay if an older API has no `recent`), with what it beats: "24 points better than always saying Wait, which was right 48% of the time". Live leads only after 40 scored calls that include a Fill and a Wait (`LIVE_MIN`, `liveLeads`). Today's tile follows the same rule.
  - **Live calls** are their own card, as counts: "13 scored · 0 wrong", the right / neutral / wrong bar, how many await a result, and a caveat while every scored call is the same call.
  - **Dollars:** both cards say what following each call was worth on your tank on average.
  - **"Close" is now "Neutral"** on screen (the data keeps `close`). The scoring rule is unchanged.
  - **By call:** Fill, Wait and No rush each with their tested hit rate and wrong count, over the same period as the headline (U91, year to 22 Oct: Fill 71%, Wait 79%, No rush 53%).
  - **A wrong No rush shows its cost** ("Waiting would have saved about $4.65 a tank"); it used to show nothing.
  - **Recent calls** are grouped into runs of the same call ("Wait · 22 Oct – 3 Nov · 13 calls: 5 right, 8 neutral") that open to their days, with the calls awaiting a result in one group below. Each day shows the headline as it was shown and the median with its unit.
  - **Share the track record** (`trackMessage` in `lib/share.ts`; `share.opened` kind `track`), linking to the dashboard.
  - The hit rate is no longer always green, and "13 calls since" now says they're scored.
- **Dashboard (`template.html`, `export_api.py`):** a track record card under "Can I trust it?", read from `api/v1/track.json` with the same wording as the app. The CSP's `connect-src` gains `'self'` for it. The card stays hidden off the published site or if the file is missing.
- **Not done:**
  - Whether a Wait should count as right when prices simply didn't rise. That changes the definition, so it's the owner's call.
  - The track record on the share page (`/s/`), which is about one station.
  - A fuel switcher on the screen: the review asked for one, but the header's fuel chip already does it.
- **QA audit** of the diff: no high findings. Fixed from it:
  - "About the same as always saying…" blamed quiet prices for any small lift; it now says so only when the rule it matches is No rush.
  - "A wrong Fill costs the most" had nothing in the data behind it, so it's gone.
  - By call used the whole 2021–26 replay under a last-year headline (Wait 94% against 79%); it now uses the headline's period.
  - "The last 12 months" is now "the year to" the replay's last day, and needs 300 days of replay (it ends a week or more before today).
  - `pending` no longer counts a call left unscored for good (its week passed with under 5 days of prices).
  - A run's mark is its most common result, and an empty line no longer leaves a gap on the live card.
- **Left from the audit (low):** the dashboard card always leads with the tested figure, where the app switches to live at 40 calls; the lift is the difference of two rounded percentages, so it can be a point out.
- **Checks:** typecheck, lint and jest pass (437), and `test_track.py` (9) and `test_health.py` pass. `/track` rendered in headless Chrome at 390 px, light and dark, for U91 and diesel, against today's data with the new fields. The dashboard card rendered under the real CSP.

## 2026-11-11 — Stations map: the cheapest station in view, and group prices

A UX review of the app's map (`station-map.tsx`). JS only, so it ships as an OTA with no new APK. Not yet seen on a phone. Pushed (d2477d5); OTA to `preview` at runtime 0.9.0: update group 988104b6-fac3-451b-8d24-4e323f46f4b5.
- **The problem:** a third of the tags are green, so nothing said which one station is cheapest, and a zoomed-out map was mostly numbered circles with no prices.
- **Cheapest in view:**
  - The cheapest station on screen is always its own tag, never inside a group: green, a bigger price, the word "Cheapest" above it, and drawn over every tag but the selected one.
  - A bar at the top of the map, beside the locate button, gives its price, name and distance. Tapping it opens that station's card.
  - The card shows a "Cheapest in view" badge.
  - It's the lowest price you pay (after your discounts) among the stations in view with the filters applied; the nearest wins a tie. Prices over 7 days old don't count. Nothing is marked when only one fresh price is in view or they're all the same (`cheapestOf` in `lib/map.ts`).
  - It follows your pans and zooms, but not the map centring a tapped tag; it catches up when the card closes.
- **Groups:** each numbered circle shows the lowest fresh price inside it ("from 189.9") on that price's colour, so you can tell which group to open. The label is left off when it would be lower than the Cheapest tag (a group at the edge can hold a station just out of view).
- **Analytics:** `map.cheapest_opened` when the bar is tapped, with no properties (`docs/ANALYTICS_PLAN.md`).
- **QA:** typecheck, lint and all 437 tests pass (7 new for `cheapestOf`). A QA audit of the diff found these, now fixed:
  - Group circles were keyed by supercluster's id, which shifts when the cheapest station leaves the index, so every group was redrawn on Android when the cheapest changed. They're keyed by position now.
  - After a card closed, the bar could name a station that was no longer in view.
  - A group could show a "from" price below the Cheapest tag.
  - A long station name pushed the distance out of the bar.
- **Not checked (needs a phone):**
  - How the Cheapest tag and the "from" labels draw on Android, and whether the Cheapest tag covers the count of the group next to it.
  - Whether the card re-centres twice when the badge wraps the chip row.
- **Review findings not built:** see the hand-over message; the main ones are that "Change" on the area bar leaves the map for the list, and the header takes about 170 dp before the map starts.

## 2026-11-10 — Web analytics: dashboard and share page (PostHog, no library)

Anonymous usage for the web pages, in the same PostHog project as the app. Design and event list: `docs/ANALYTICS_PLAN.md` "Web".
- **`template.html` and `share.html`:** a small tracker posts to PostHog's capture API with the public project key.
  - It only runs on the published site, and never with Global Privacy Control or Do Not Track on.
  - There are no cookies or person profiles; a random id in `localStorage` counts returning visitors, and sessions end after 30 minutes without an event.
  - Nothing personal is sent: no area, location, pinned stations, shared station, prices or URL query.
  - Events: dashboard `$pageview` / `$pageleave`, `web.fuel_changed`, `web.view_changed`, `web.area_set` (once typing settles), `web.station_pinned` / `unpinned`; share `$pageview` (found, fuel), `share_page.open_app`, `share_page.directions`, `$pageleave`.
  - `?internal=1` marks the owner's browser.
- **`export_api.py`:** both CSPs allow `https://us.i.posthog.com` in `connect-src`, and nothing else.
- **Footers:** both pages say visits are counted anonymously.
- **QA:**
  - Both pages were built with the real export code and live data, then run in headless Chrome served at the real address. Every event returned 200, with no CSP errors or page errors, and the share page's not-found path also logs a view.
  - The test events are marked `internal` (distinct id `01a1c2a5…`), plus one `web.setup_check` event.
  - Fixed during QA: typing a suburb logged `web.area_set` for each partial match, so it's now logged once after 1.5 s.

## 2026-11-03 — Security review (web, API, pipeline, app)

Second review after the 2026-10-22 one (0.6.0 §8). Pushed 2026-11-10 together with web analytics; no OTA or native build, so the Android permissions take effect in the next APK.
- **Fixed:**
  - Dashboard CSP (`export_api.py`): `script-src` names the exact Chart.js and MapLibre files instead of all of cdnjs, and `style-src` names the MapLibre CSS file. Checked in headless Chrome against the live page: both libraries load, and another cdnjs script (jQuery) is blocked, where the old CSP let it load. The versions are read from the page, and the export fails if they can't be found.
  - Android (`app.json` `blockedPermissions`): removes the unused `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE` and `WRITE_EXTERNAL_STORAGE`, confirmed with `expo config --type introspect`. This takes effect in the next APK.
  - `.easignore` and `app/.gitignore` ignore `.claude/`, so local settings aren't uploaded with EAS builds.
- **Checked and fine:**
  - The `esc()` and `textContent` sinks on the dashboard and share page; share `?id=` is digits only.
  - The workflows: least privilege, no `pull_request_target`, no untrusted `${{ }}` in scripts, actions pinned by SHA.
  - `fetch.py`, including the new VIC call: host allow-list, size cap, no redirects.
  - The data-health issue body.
  - Analytics properties: no location, prices or typed text.
  - The update-notice URL check, and the station-id check in deep links.
  - No secret in git history on any branch; push protection is on.
- **Open (owner decisions):** see `docs/HANDOFF.md` "Security review 2026-11-03".

## 2026-10-29 — Diesel crack signal; VIC prices archived daily; range wording

The owner approved these after the feature experiments (summarised in `docs/HANDOFF.md`).
- **Diesel crack (`fetch.py`, `update.py`, `model.py`):**
  - `pull_macro` also fetches EIA NY Harbor ULSD spot (best effort) as `ULSD_NYH` in `store/fred.csv`.
  - `model.py` builds 7 crack features from it against Brent (`CRACK`), lagged 1 day and blank if over 10 days stale.
  - The features feed a second model, fit on all fuels, that predicts **diesel only**; petrol keeps exactly the model it had.
    - Adding them to the shared model helped diesel but cost every petrol fuel 0.02–0.06 c/L per call, so they don't go there.
    - It applies to the backtest, the jump classifier and the live forecast. The backtest fits about 1.7× as many models.
  - **Walk-forward** (local run on the data branch, 2026-10-29):
    - Petrol unchanged.
    - Diesel 7-day MAE 2.598 → 2.519; jump AUC 0.838 → 0.899.
    - Diesel verdict value per call: 0.75 → 0.88 c/L (live model), 0.79 → 0.94 (full model).
    - All fuels 2025–26: 5.31 → 5.39 c/L (live model), 5.50 → 5.58 (full model).
- **VIC archive (`fetch.py` `pull_vic`, `daily.yml`):**
  - Once a day it saves the Servo Saver Open Data snapshot (24 hours delayed) to `archive/vic/` on the data branch (`vic_prices_YYYYMMDD.csv.gz`, about 80 KB, plus `vic_stations.csv.gz`).
  - It's there so a Melbourne vs Sydney comparison can be backtested once there's history. Not used by the model or published.
  - Needs the `VIC_API_KEY` repo secret; without it the step logs "skipped".
  - Attribution and terms are in `DATA-LICENSE.md` (CC BY 4.0, credit Service Victoria).
- **Wording (`template.html`, `app/src/app/(tabs)/more.tsx`):**
  - The ranges now say "about 8 in 10 outcomes in normal months and about 7 in 10 in shock months".
  - The inputs mention the international diesel price.

## 2026-10-29 — Forecast ranges per fuel, scaled by wholesale volatility (`model.py` only)

The "likely between" ranges (`lo{h}`/`hi{h}`) were one width per horizon for every fuel, taken from the full model's errors over the last year.
- **Problems:**
  - Diesel's range held about 92% of outcomes (too wide); petrol's held about 72–76% (too narrow).
  - In shock months, coverage fell to 0.69 at 7 days and 0.61 at 14 days.
  - Live ranges came from the full model's errors even while the reduced model was running.
- **Change:**
  - The 80% width is now per fuel and per horizon, built from errors divided by a wholesale volatility ratio (`vol_ratio`: 28-day mean daily TGP move over its trailing-year mean, capped 0.75–3). Today's ratio multiplies it back.
  - Widths come from the variant that is live (`+oil & AUD` while cycle memory is off).
  - The ratio is read on the day after the last real TGP, because TGP arrives in weekly batches and the filled-forward days would read as calm (found in QA).
  - `backtest.json` gains `q80n`; `q80` is unchanged and remains the fallback; `ctx.range_vol` records the ratio used.
- **Evidence** (walk-forward 2021–26; method and figures in the session's RESULTS.md, summarised here):
  - Fuels in the 0.77–0.83 band went from 0/5 to 4/5 (diesel 0.75).
  - Shock-month 7-day coverage went from 0.69 to 0.73, and 14-day from 0.61 to 0.69. Calm months stayed at about 0.79 with the same width.
  - It does not pass the pre-set bar of 0.77–0.83 everywhere: shock months still under-cover, and misses lean upward (about 17% above vs 9% below).
- **Before/after on the data branch (160d2bd):**
  - Every non-range field is identical. Today's ranges are narrower, because October is calmer than the trailing year (petrol ratio 0.95, diesel at the 0.75 floor).
  - U91 half-width: 7-day 13.0 → 9.0, 14-day 26.5 → 16.4. Diesel: 7-day 13.0 → 6.4, 14-day 26.5 → 13.1.
- **Also checked, no change made:** recalibrating the jump chance. Its mid-range overconfidence is a 2021–24 effect (2025–26 is honest there, as `docs/RULE_ANALYSIS_2026-10.md` found), and walk-forward recalibration earned nothing on the money metric (2025–26: 5.49 → 5.46 c/L). Low values are too low in 2025–26 (shown about 1%, actual about 8%), which recalibration doesn't fix.
- **Follow-up:** the "about 8 in 10" copy (`template.html:321`, `app/src/app/(tabs)/more.tsx:25`) holds overall but not for diesel or shock months.

## 2026-10-29 — Bowser 0.9.0: product analytics with PostHog (native, runtime 0.9.0)

The owner chose PostHog after the evaluation in `docs/ANALYTICS_PLAN.md`, which also defines the key metrics.
- **PostHog alongside EAS Observe,** both behind `track()` in `lib/analytics.ts`. Observe still handles crashes and load times.
  - Packages: `posthog-react-native` ~4.84.3, plus `expo-application`, `expo-device`, `expo-localization` and `expo-file-system`. They're native, so `version` goes from 0.8.0 to **0.9.0** and needs a new APK.
  - Expo SDK 58 patch updates were applied (`npx expo install --fix`); expo-doctor passes 20/20.
- **Privacy:**
  - person profiles for anonymous installs, no `identify`;
  - `disableGeoip`;
  - a `before_send` that strips location, area, price and IP fields;
  - no session replay, feature flags, surveys or error autocapture;
  - device name is the phone model, not the name the owner gave it.
  - Tests in `posthog.test.ts` cover these.
- **Foreground only:**
  - PostHog starts from the root layout when the app is in front (`components/analytics-tracker.tsx`), never from the widget task or a background refresh.
  - An event sent while the app isn't in front carries `background: true`.
- **Opens:**
  - one `app.opened` per time the app comes to the front, with `source`;
  - widget links now carry `?src=widget` (`widget/logic.ts`), and the share page's "Open it" link carries `?src=share` (`share.html`);
  - a tapped rise alert is counted once;
  - PostHog's own lifecycle events are off.
- **Context on every event:** the current Sydney `verdict` (act / wait / calm) for your fuel, the channel, `internal`, and the existing settings context. Screens are sent by route pattern; Stations also says list or map.
- **New events:** `station.opened` (from list / map / fill, pinned), `filters.opened`, `analytics.internal`.
- **More:**
  - a "Share anonymous usage" switch (setting `analytics`, on by default). PostHog stops straight away, Observe at the next launch.
  - The About text names PostHog and Expo.
  - Tapping the version 5 times marks a test phone (`internal`, shown as "· test phone"); dev builds are always internal.
- **Key:** `EXPO_PUBLIC_POSTHOG_KEY` / `EXPO_PUBLIC_POSTHOG_HOST` are EAS environment variables, inlined at bundle time. Without them PostHog stays off. An OTA update at runtime 0.9.0 switches it on once the owner sends the key. Switched on 2026-10-29: US cloud, OTA update group 52e64cd9 (also ships the background-task sharing fix).
- **QA audit, and fixed from it:**
  - **(high)** The privacy filter deleted the SDK's `$geoip_disable` flag, which would have switched IP-based location back on. It's now kept and forced on, with a test.
  - **(high)** Android reports "background" for permission dialogs, the share sheet and Maps opening on top. Those caused fake opens and marked real Map taps as background.
    - Background is now set only by `inBackgroundTask`, which wraps the widget task and the iOS refresh.
    - A return counts as an open only after a minute away, or when a link or alert brought it back.
  - No double open when the app restarts into an OTA update: it waits for the launch or resume check (`ota.ts` `resumeCheck`/`lastResumeCheck`).
  - The first time in front is the cold open, whatever state the app started in. Events and the screen from before start are sent once it starts.
  - Sharing off: PostHog is never constructed, so no remote-config call. Observe's events stop at once, and the More text says crash reports stop once Bowser is fully closed.
  - A `station.opened` from widget and share links (from the `src` param).
  - An `update` (OTA id) super property; `$timezone` dropped; `$set`/`$set_once` cleared.
  - The open source is cleared on background; the verdict is `none` without a forecast row; unhandled rejections are caught.
  - Funnel 4 reordered (area is set before Start).
- **Checks:** tsc, lint, jest and expo-doctor (20/20) pass. The Android and web bundles export.

## 2026-10-29 — GitHub Actions only: Claude pipeline removed

Owner: "remove anything to do with claude pipelines, everything will now run automatically through github actions".
- **`main`'s `sydney/store/` and `sydney/archive/` removed** (124 MB in the working tree; git history keeps them):
  - They were the Claude task's copy of the data and stopped at 27 Oct.
  - The `data` branch is now the only copy; a ruleset blocks deleting it.
  - Both folders are gitignored, so a local run can't add them back.
- **`daily.yml`:**
  - The build fails with a clear error if the `data` branch is missing, instead of seeding it from `main`.
  - The save job's "create the branch" path is gone, since the build now checks the branch exists.
  - Every run so far used the existing branch, so a normal run behaves the same.
- **Local runs** (`sydney/README.md`): check out the `data` branch as a detached worktree, copy `pipeline/` in, and run the three steps. Checked end to end on today's data.
- **Docs:** the remaining Claude-task notes are removed from `sydney/README.md`, `DATA-LICENSE.md`, `docs/HANDOFF.md`, `docs/DESIGN.md`, both release plans and a `copy.ts` comment. Older CHANGELOG entries stay as history.
- **Not removed:** the claude.ai routine itself (disabled since 2026-10-28). Deleting it can't be undone and is done in claude.ai, so it's left to the owner.

## 2026-10-29 — Cleanup: dead code from the Claude task, stale docs

A principal-engineer review of the whole repo, to make it easier to understand and build on. Nothing users see changes.
- **Removed (nothing ran it):**
  - `model/`: the first research scripts and CSVs, superseded by `sydney/pipeline/model.py`. They read sandbox paths that don't exist here.
  - The Claude task's Chrome pulls: `pull_nsw.example.js`, `pull_history.js`, `find_aip.js` and `pull_fred.js`. `fetch.py` does all four. They're in git history (29d91a4).
  - The tracked `sydney/out/sydney-pump-outlook.html`, the Claude artifact's copy. `out/` is now gitignored, since it's local build output.
- **Pipeline simplified** (same output):
  - `update.py` reads only the EIA/RBA file; the FRED Chrome-download branch is gone.
  - `run_daily.sh`:
    - no unpinned `pip install` fallback
    - no handling of Chrome's "(1)" duplicate names
    - no second `build.py` run (`export_api.py` already runs it)
    - Python errors are no longer sent to `/dev/null`, so they show in the Actions log. `pipefail` was already on, so a failing step already failed the run.
  - `export_api.py` no longer rewrites the dashboard credits; the template now carries the EIA, RBA and NSW-licence wording itself.
  - `build_history.py` takes its two arguments without sandbox-path defaults.
  - Comments no longer refer to the Chrome scripts.
- **App** (JS only, reaches phones with the next OTA):
  - Removed the unused `MIN_LIST_H`, and `isFiltered`, which only its test used. `isPinned` stays: the analytics work in progress uses it.
  - Removed the widget's pre-0.6.0 ⟳ (LOCATE) tap handling. A stale tap is now ignored, and any 0.8.0 widget has been redrawn without the button.
  - Removed the `widget.cache.v1` fallback. The first v2 write after the forecast change deleted it.
  - Tests updated (409 pass).
- **Docs:**
  - `docs/HANDOFF.md` rewritten to current state, open work and risks. Finished items are one line each; the history stays here.
  - `app/README.md` rewritten: it described the 0.1 tabs and Expo Go.
  - `app/AGENTS.md` now starts with the project rules (runtime version, the iOS autolinking exclusion, widget split, privacy, keeping files in step with the pipeline).
  - `sydney/README.md`: Actions is the only daily flow, the backtest runs every 28 days (not "the first Monday"), and local runs install `requirements.txt` (`run_daily.sh` no longer pip-installs).
  - `DATA-LICENSE.md` and `docs/DATA_HEALTH.md`: the Claude-task notes are updated or removed.
  - The 0.3 and 0.7 plans are marked as shipped.
- **Checks:**
  - The pipeline ran before and after on a copy of today's `data` branch (`run_daily.sh`, then `export_api.py --allow-stale`). The published site and store were identical, ignoring `generated_at`. The dashboard's CSP script hash was unchanged too, so the page is byte-identical.
  - Two runs of the old code also matched each other.
  - `test_health.py` passes (24). App typecheck, lint and jest pass (409).
- **Left as they were, on purpose:**
  - The FRED names `store/fred.csv` and `ctx.fred_last`, which are part of the API that installed apps read.
  - `expo-font`, which no code imports but which expo-doctor may expect.
  - Duplicated helpers that could change JSON if merged (`r1` differs on -0.0).
  - The verdict rule mirrored in `template.html` and `export_api.py`.
- **Owner:** delete the local `sydney/pipeline/pull_nsw.js`, which holds an NSW key and is no longer used.

## 2026-10-28 — Web dashboard design pass (`template.html` only)

A designer's review of the live page, at 1280 and 390 px.
- **Dead zone on desktop:** a large blank area sat under "Should I fill up?" beside the station list. The verdict column now stays in view (sticky) while the list scrolls, and stops at the end of that section.
- **Date shown twice:** "Prices as of…" was in both the header and a yellow banner. Now there's one line, which becomes a small amber label when today's update is late.
- **Two headings in a row:** "Where's it cheapest?" was followed by "Cheapest near Lidcombe 2141". The second is now a quiet subtitle.
- **Small print under the list:** the "when to fill" explanation moved into a fold-out, "How the “when to fill” advice works". The tip and the distance note stay.
- **Inconsistent eyebrow:** "SYDNEY UNLEADED 91" sat above "Where are prices heading?" only. Removed; the chart legend names the fuel.
- **Repeated numbers:** "Can I trust it?" repeated its three numbers in the sentence below. The sentence now says only what's new: how much closer than "no change", and how it was tested.
- **Fold-outs under the chart:** they sit three across on desktop instead of stacked full width.
- **Checks:** a scratch export and headless Chrome. No console errors, the sticky column was measured, and the credit strings are untouched.

## 2026-10-28 — Claude automation off; bigger web map; Costco on both maps

- **Claude scheduled task switched off** (owner: "kill off the claude automation"):
  - The claude.ai routine "Sydney pump price refresh" (trig_01SMwjzj84uqLfyaspwsXFic, daily 6:52am) is disabled, not deleted, so it can be switched back on.
  - The GitHub Actions pipeline on the `data` branch is now the only one.
  - The claude.ai artifact copy of the dashboard stops updating. The GitHub Pages site is the dashboard.
  - `sydney/README.md` notes this.
- **Bigger map on the web:**
  - In Map view the stations section spans the full page width on desktop, under the verdict.
  - The map is the screen height less 150 px, between 420 and 860 px.
- **Why Costco was missing:**
  - Costco's three Sydney sites (Auburn, Casula, Marsden Park) only report E10 and Premium 98. They're members-only, which is included by default.
  - Their prices change rarely: today P98 was last updated 8 days ago, so the "older than 7 days" filter hid them on both maps.
  - Both maps now show prices over 7 days old as **grey tags** instead of hiding them. They're drawn under the others, left out of the cheapest/dearest colours, and their accessibility label says how old they are. The legend adds "Price over 7 days old" ("Old" in the app).
  - The list keeps hiding them behind "Show older prices", and that filter is hidden in the web Map view because it no longer applies there.
  - Costco still won't appear on Unleaded 91 or diesel, because it doesn't sell them.
- **Checks:**
  - Web: a scratch export, then headless Chrome on the CSP copy with P98 at Auburn showed "Costco Auburn, 254.7 cents, updated 8 days ago" as a grey tag, with the full-width map at 1280 px.
  - App: typecheck, lint and jest pass (410).

## 2026-10-28 — Web dashboard: stations map, and a simpler page (`template.html`, `export_api.py` CSP)

The owner asked for the map on the online dashboard too, and for the content to be cleaned up and made "super simple to understand and use".
- **The page as four plain questions:** "Should I fill up?" (the verdict), "Where’s it cheapest?" (stations), "Where are prices heading?" (the trend chart) and "Can I trust it?" (accuracy). There's a one-line tagline under the wordmark: "When to fill up in Sydney, and where it’s cheapest."
- **What moved:**
  - **Filters:** sort, members-only, older prices and brands sit behind one "Filters (n)" button. The area box and the radius stay visible.
  - **Your stations:** shown only when you have pins. The "how to pin" hint is one line under the list.
  - **"Price trends and the cycle →" link:** removed, since the next section is directly below.
  - **Trends:** the three "Know the cycle" cards sit in a row. "Cheapest brands today" folds into a disclosure, next to "More facts" and "About this chart".
  - **Accuracy:** the three numbers plus one plain sentence. The table and its note go under "Accuracy by days ahead", and "How it works", "Predicted vs actual" and "Data freshness" stay folded.
  - **Station rows:** the old "Show on map →" (Google Maps) is now "Directions →". A new "Show on map" opens the in-page map on that station.
- **Removed:** nothing else. All the wording from the 24 Oct copy review is kept, and the `DASHBOARD_CREDITS` source strings are untouched.
- **The map** (a List/Map switch on "Where’s it cheapest?", remembered in the browser):
  - It's drawn with MapLibre GL 4.7.1, loaded from cdnjs with SRI only when the Map view first opens, so List users don't download it.
  - Tiles come from OpenFreeMap: free, no key, no usage limits, commercial use allowed, run on donations. Light (positron) and dark styles follow the theme.
  - CARTO was rejected: it now requires an API key and limits free use to its grantees. OSM's own tiles were rejected because the page sends no Referer, which OSM's tile policy expects.
  - It works like the app's map:
    - Every station passing the filters is shown as you pan and zoom (no radius).
    - Price tags are coloured by the cheapest, middle and dearest third of the stations in view, recalculated after a real move.
    - Tags load a little past the edges.
    - Only tags that would overlap merge into numbered circles, and nothing merges from street level in. Tapping a circle zooms in.
    - Pinned stations are always shown.
    - "◎" returns to your area.
    - The "you" dot comes from the page's own location fix.
  - Selecting a price opens a card under the map rather than a popup, so it can't run off a phone screen: price, gap to the median, the advice chip and reason, Pin and Directions.
  - If MapLibre can't load, the switch disappears and the list stays.
- **CSP (published copy only):**
  - `style-src` adds cdnjs (MapLibre's CSS).
  - `img-src` adds `blob:` and OpenFreeMap.
  - `connect-src` is OpenFreeMap only, for styles, tiles and fonts.
  - `worker-src` and `child-src` allow `blob:` for MapLibre's worker.
  - There's still one hash-pinned inline script and no inline handlers.
- **Claude scheduled task:** its artifact host may block OpenFreeMap. Then the map shows tags on a blank background, and the list is unaffected.
- **Bugs caught in testing** (headless Chrome over CDP, on the CSP copy, at 400 and 1280 px, light and dark):
  - Tags stacked down the page instead of on the map. Replacing an element's `className` dropped MapLibre's `maplibregl-marker` class, so the code toggles classes now.
  - Too many small clusters at first, then a wall of overlapping tags on a phone. It settled on a 36 px merge radius up to zoom 12.
  - The map credits started expanded over the tags.
  - An invisible ◎ in dark mode.
  - The pin tip stayed after a pin.
- **Checks:** a full export on a scratch copy with no credit warnings. Under the CSP there are no console errors besides OpenFreeMap's own style warnings (a missing "wood-pattern" sprite, and a null in one style expression).
- **QA audit** (subagent, in headless Chrome against the CSP copy):
  - **Blank map with no list (high):** this happened when OpenFreeMap was blocked, as it may be on the Claude artifact host. Fixed: a style error, or no style within 15 s, now falls back to the list, saves List as the view and removes the "Show on map" buttons. Tested by blocking OpenFreeMap in the test browser.
  - **Filters panel on phones:** it opened at the bottom of the viewport. It's now anchored under the controls.
  - **Page jumps:** an open card no longer scrolls the page to itself when the fuel or filters change.
  - **Unmatched suburb:** typing one in Map view now says "No Sydney suburb matches…".
  - **Keyboard:** Escape closes the card and the Filters panel, and focus returns to the tag.
  - **Headings:** a page h1 (screen readers only), and the verdict is an h3 under "Should I fill up?".
  - **Labels:** the map and legend labels are accurate.
  - **Passed:** XSS escaping, a single inline script with no handlers, the credit strings, CSP (no violations, including the theme switch and the blob worker), pin, unpin and orphan pins from the map card, "Show on map" from pins and rows, paging, and no horizontal scroll at 360–1280 px.
  - **Left:** the "Show N older prices" chip counts within the list's radius, while the map has none.

## 2026-10-27 — Premium 95 (P95) as a fifth fuel (pipeline + app JS, runtime 0.8.0)

A user asked for E85 and 95. NSW FuelCheck carries both. **P95 is built in full; E85 is not added.** E85 has 17 Sydney stations, below the 20-station floor in `build_history.py`; it has 1–57 price changes a month, and only 4 of 17 stations moved over 13–27 Oct. Its Sydney median is about 23c above U91.
- **Data:**
  - **History:** P95 history from Jan 2019 was already in the yearly extracts. The Aug/Sep 2026 monthly extracts had filtered it out, so they were pulled again from data.nsw.gov.au. The other fuels are unchanged: the only differences are about 70 one-minute timestamp roundings per month, and `daily.csv` rows are identical.
  - **Snapshot days:** 13–27 Oct are backfilled from `archive/`.
  - **Gap:** 1–12 Oct is missing for every fuel until NSW publishes October.
- **Pipeline:**
  - **One fuel list:** `sydney/pipeline/fuels.py` (`U91, E10, P95, P98, DL`), imported by every script. The JS, HTML and app copies are listed in its docstring.
  - **Self-healing backfill, so the `data` branch fills itself on its next run:**
    - `fetch.py` `lacks_fuel` re-pulls a stored monthly file from the last three months that lacks a tracked fuel. `run_daily.sh` then rebuilds the history.
    - `update.py` adds the missing fuel's rows for archived snapshot days after the published history (`snapshot_rows()` is factored out for this).
  - **Other changes:** `p95_prem` stat. The dashboard and share page list P95. The dashboard explains P95 the way it explains P98. Its accuracy table says "hasn't been through the monthly accuracy test yet" for a fuel the backtest lacks.
- **Model (walk-forward backtest, Jan 2021 – Oct 2026):**
  - **P95:** 7-day average miss 5.45c vs 11.67c for "no change" (53% better; P98 55%). Direction 87% (P98 86%). Jump AUC 0.937 (P98 0.935). Replayed calls right 79% (1,653 / 2,095). It's shown with the same verdict rule as the other fuels.
  - **Cost to the other fuels:** the shared model now also trains on P95. Against a 4-fuel run on the same data with another seed, 7-day error is +1.0–2.0% for U91/E10/P98/DL, about 0.1c. The seed alone moves it ±0.7%. The 14-day change is within noise. Option if that matters: a separate model for P95.
- **App (JS only, so an OTA at runtime 0.8.0):**
  - **Fuel lists:** P95 is in the fuel type, the labels, settings, fills, savings, the station page and the widget fuel cycle.
  - **Widget step dots:** there are now five. The dots are 3.5 dp with 1.5 dp gaps, which keeps the chip at its old 23.5 dp, so no widget line loses text.
  - **Copy:** "E10 and Premium" gains P95, and the model text says five fuels.
  - **Partial types:** `history.hist`, `track.live` and `replay`, and `bt.auc` are `Partial`. A fuel the published API or a phone's cache doesn't carry yet is guarded:
    - The chart falls back to empty series.
    - The backtest table has no rows, and the note says it isn't tested yet.
    - More shows the note instead of a spinner that never ends.
  - **Older builds:** checked. They ignore P95, because every lookup is keyed on the user's own fuel or a hardcoded 4-fuel list.
- **QA audit** (subagent): no crashes in old or new builds. Findings fixed:
  - The dashboard and More threw or spun for P95 until the `data` branch backtest reruns.
  - The chart ignored the range with no history.
  - Leftover "four fuels" text.
  - An unclosed gzip read.
  - The fuels.py docstring list.
- **Checks:** health tests 24 OK. App tsc, lint and jest 410/410. Local `export_api.py` passes with no warnings. Headless dashboard test with P95 missing from the backtest.
- **Rollout order:**
  1. Push `main`.
  2. Right away, run `gh workflow run daily.yml -f backtest=true`. Until then, data-health reports "P95 missing" (critical) and remediate reruns on its own budget.
  3. Then the OTA. A new build on the old API would spin on Today and Trends for a P95 user.
- **Device checks:** the five-label fuel picker at large font scale on a 360 dp phone, the 3.5 dp widget dots, and P95 on Today, Stations, the map, the station page and the widget.
- **Shipped 2026-10-27:**
  - Pushed. Workflow run 40428442344 (`backtest=true`) passed, and the live API carries P95 in every file with no warnings.
  - data-health run 40429312037 is clear.
  - OTA to `preview` at runtime 0.8.0: update group d45ff55e-fdee-4178-b112-1784eb1e7f0e.

## 2026-10-26 — Map rework after the first device test (JS only, runtime 0.8.0)

The owner's first look at 0.8.0 (dark mode, P98) raised four problems. Two big blue dots looked like location markers, most stations seemed missing, and "Search this area" felt slow. The design also didn't match the app.
- **The blue dots were clusters with no number:**
  - Bubbles had `tracksViewChanges={false}` from the first paint, so Android captured them before the count text drew.
  - With supercluster's radius at 120 (about 60 dp), roughly 50 of the 59 stations were hidden in two blank bubbles.
  - **Fix:** a `useTracking` hook gives every marker (tags, clusters, the "you" dot) a 500 ms redraw window whenever its look changes.
  - Clusters now use the app's primary colours (dark on light, light on dark), so they can't be taken for the blue "you" dot.
  - Clustering is lighter (radius 60, about 30 dp, so only overlapping tags merge), and it stops at zoom 13, so every station has its own tag from suburb zoom in.
- **Stations load as you pan:**
  - "Search this area", the radius circle and the searched-area state are gone.
  - The map holds every station for the fuel that passes the filters (826 for P98, 77 of them hidden as more than 7 days old, as in the list). It shows the ones in view after each pan or zoom.
  - The radius now only sets how far the map shows when it opens. The ◎ button goes back there.
  - Colours are the cheapest, middle and dearest third **of the stations in view**, and the card says "One of the cheapest in view".
  - The header reads "N stations in view".
- **Matches the app:**
  - The map has the list's header: the refresh line, "Stations", the fuel chip, then the area bar with "Change" and a filter button. Switching views no longer moves the top of the screen.
  - The Map/List button uses the primary button colours, not blue.
  - The station card is compact and sits over the bottom of the map like the app's sheets: name, price, the fill-up chip and "7 days: ~X" on one line, then Directions, Pin and Details. The reason text lives on the station page.
  - While the card is open, the map's bottom padding equals the card's height, so the Google logo and the centred tag stay above it. The toggle and the locate button hide.
  - The re-centre button has a proper "my location" icon and a visible border in dark mode.
  - Tags have 10 dp corners. Selection is a thick outline, and pinned tags are marked by their pin icon.
- **QA audit, round 2** (subagent, read against the react-native-maps Android source):
  - **Colours not refreshing:** Android only redraws a marker's picture when it's added or resized. `tracksViewChanges` doesn't redraw on a colour-only change (MarkerManager/MapMarker.java). So a tag would keep its old colour or price after a pan, a refresh or a theme switch. Tags, clusters and the "you" dot are now keyed by their look and come back as new markers, tracked for 500 ms after mount. This also applies the z-order, which Android only reads when a marker is created.
  - **Docked card:** it left a 10–130 dp map on a 360×640 phone. That's replaced by the overlay card and padding described above.
  - **Clusters failing to split:** Android fits `animateToRegion` by the limiting span. Tapping now uses `animateCamera` with a real zoom on Android (span on iOS), and the clustering zoom accounts for the map's width (`zoomOf(region, widthDp)`).
  - **Tags popping in and out:** tags load 15% past each edge, and 40% past the bottom (`padBox`), so they don't pop in at the edges. The count still uses the exact view.
  - **Colours shifting on every nudge:** they now recompute only after a real move (most of a zoom level, or a third of the screen), never on the tap's own re-centring.
  - **Selection reappearing:** a selection that leaves the map is cleared, so it doesn't pop back.
  - **Filter button:** on the map it reads "Show on map", not a whole-Sydney count.
  - **Pinned tags:** the dark outline is back, and they sit on top again.
  - **Dark-mode contrast:** green and red tags use dark price text in dark mode, because white text was about 2.3:1.
- **Removed:** `offerSearch`, `areaRows` and the `map.searched` event. Added `inBox`, `padBox`, `lonSpanAt` and `mapStations`. Tests: 410 pass. Android and web bundles export.
- **Not yet seen on a device.**

## 2026-10-26 — Bowser 0.8.0: Stations map (native build, not pushed)

The owner asked for a map view toggled by one button, as in 18 Birdies, that looks like NSW FuelCheck. They approved Google Maps "if it's free" and all five suggested extras.
- **Map source:** Google Maps through `react-native-maps` 1.29.11. It uses Google on Android and Apple Maps on iOS, which needs no key.
  - Google's price list (checked 2026-10-26; usage page updated 2026-10-23) shows the "Maps SDK" SKU as **Unlimited**, with no charge.
  - A billing account is still required.
  - The rejected alternative was MapLibre + OpenFreeMap. It's free with no key, but best-effort and donation-funded.
- **Toggle:** a floating blue "Map" button on Stations. On the map it changes to "List".
- **Map:**
  - It uses the same fuel, filters, discounts, radius and members rule as the list. The radius is drawn as a circle.
  - Each station is a price tag with a short brand label. There are no brand logos, because the repo has no logo assets.
  - When zoomed out, stations merge into numbered circles (supercluster); tapping one zooms in.
  - Google's business places are hidden so its own petrol icons don't sit under the tags.
  - A dark map style follows the phone's theme.
- **The five extras:**
  1. **Colour-coded tags:** green for the cheapest third of the stations in the area, amber for the middle third, red for the dearest third. With fewer than 3 stations or less than 1c spread, all tags are amber. A "Cheaper ● ● ● Dearer" legend sits in the header.
  2. **Forecast on the card:** tapping a tag opens a card with the price and the gap to the median. It also shows the when-to-fill chip with its reason, "In 7 days: about X", and "One of the cheapest here" where it applies. Buttons: Directions, Pin/Unpin, Details.
  3. **Pinned stations:** shown whatever the radius and filters, as in the list, with a dark outline and a pin icon. They are coloured against the area.
  4. **Search this area:** appears once the map has moved a quarter of the radius (at least 1 km) away. It re-centres the radius there. This is map-only state: the saved area, Today, the list and the widget don't change. "‹ Back to near you" and the ◎ button return.
  5. **Remember the view:** a new `settings.view` (`list` by default). Stations reopens on whichever view was used last.
- **Privacy:**
  - The map's own location layer (`showsUserLocation`) is off. The blue "you" dot is drawn from Bowser's existing fix, so the map library never reads the phone's position.
  - The map provider does see the area on screen, because it serves those map tiles. The location permission text now says so: "Bowser never sends it anywhere. The map provider sees the area you're viewing, as with any map." The old wording ("never leaves your phone") was too strong once a map is on screen.
  - The "you" dot is hidden while the phone can't locate. The map header says "last known", as the list does.
  - A new analytics event, `map.searched`, records that a search happened, never the place.
- **Key handling:**
  - `app.config.js` reads `GOOGLE_MAPS_ANDROID_API_KEY` (an EAS env var, never committed) into `android.config.googleMaps.apiKey`.
  - Expo strips `android.config` from the public config, so OTA manifests don't carry the key. The APK's own manifest does, as every Maps app's must, which is why the key is restricted to this package and signing SHA-1.
  - An Android EAS build without the key fails at config time, rather than shipping a blank grey map.
  - No runtime flag is used, so an OTA update can't hide or show the map. iOS needs no key.
  - The web preview never shows the button (`station-map.web.tsx` stub).
- **Version:** 0.8.0, because there's a new native module (runtime `appVersion`). The map JS can't reach 0.7.0 phones.
- **Files:**
  - New: `app/app.config.js`, `src/lib/map.ts`, `src/components/station-map.tsx` and `.web.tsx`, `src/lib/__tests__/map.test.ts`.
  - Changed: `(tabs)/stations.tsx`, `icons.tsx` (Map/List icons), `settings.ts`, `analytics.ts`, `app.json`, and `package.json`. In `package.json`, Jest now transforms `supercluster|kdbush`, which ship as ES modules.
- **QA audit** (subagent; 11 findings, fixed except the open items listed below):
  - **Key handling:** the key leaked into the public config through the react-native-maps plugin props, and an OTA update could flip `mapsReady`. Both are replaced as described above.
  - **Search state:** a new suburb, or a real move (`areaMoved`: more than a quarter of the radius, at least 1 km), clears a search. A GPS re-read a few hundred metres on does not.
  - **Following the area:** the map no longer snaps back on every GPS re-read. It follows only a real move (more than a quarter of the radius, at least 1 km) or a radius change.
  - **Clusters:** tapping one zooms half a level past its split point, so it can't get stuck. Their keys include the count and colour, because Android keeps a marker's first picture.
  - **Selected tag:** selection is a blue border, not a scale that Android clips.
  - **Map header:** Filters is an icon with a count badge, and the radius moved to the second row, so the place name fits at 360 dp.
  - **Location:** the "you" dot and the "last known" wording follow the location state.
  - **Map padding:** it's fixed, because changing it moved the camera.
  - **Tapping a tag:** a tag in the lower half moves up clear of the card.
  - **Cluster size:** the cluster radius now matches a tag's width (about 60 dp).
  - **Re-renders:** the tag-tap handler is stable, so the memoised tags don't re-render on every pan.
- **Known, open:**
  - With no area set, "Search this area" narrows all stations down to one radius.
  - Unpinning a station outside the area from its card closes the card.
  - The fixed bottom map padding (80 dp) means an open card probably covers the Google logo. Google's terms don't allow obscuring it, so check on a device. If it's covered, set a constant padding of about the card plus toggle height.
- **Checks:**
  - Typecheck, lint and jest pass: 410 tests, 15 of them new in `map.test.ts`. They cover the tiers, the area rows with a searched centre, the region maths, the search threshold, the view setting, and supercluster running under Jest.
  - Android and web bundles export. expo-doctor reports the same 7 out-of-date patch versions as before.
  - **Not yet seen on a device:** there's no emulator here, so the map needs the 0.8.0 preview APK.
- **Owner to do before the build:**
  1. In Google Cloud, create a project with billing, and enable only "Maps SDK for Android".
  2. Create an API key restricted to Android apps: package `com.nathann2997.fuelforecast` plus the SHA-1 of the EAS signing key (`npx eas-cli credentials -p android`). Add a budget alert.
  3. Store the key as `GOOGLE_MAPS_ANDROID_API_KEY`: `npx eas-cli env:create --name GOOGLE_MAPS_ANDROID_API_KEY --value <key> --environment preview --environment production --visibility sensitive`. Use sensitive visibility, not secret, so local `eas update` and `expo config` can read it too.
  4. Build: `npx eas-cli build -p android --profile preview`. When it finishes, update `sydney/pipeline/app_release.json`.
- **Device checks:**
  - **Toggle:** it switches both ways, the view is remembered after a restart, and the button doesn't hide the last list item.
  - **Performance:** tags render, and panning stays smooth at 20 km.
  - **Clusters:** they split when tapped.
  - **Search this area:** it shows after panning, and Back returns.
  - **Station card:** Directions, Pin and Details work. The card sits above the tab bar, with the toggle above it.
  - **Dark mode:** the map and tags are styled correctly.
  - **No area set:** the map shows all of Sydney.
  - **Location withdrawn:** the "you" dot disappears and the header says "last known".
  - **Area change:** a new area clears a "Searched area".
  - **Location re-read:** switching apps doesn't pull a panned map back.
  - **Tag rendering:** tags aren't blank or clipped on first paint at 20 km, or right after a fuel switch (the 400 ms `tracksViewChanges` window).
  - **Google logo:** it stays visible with a card open.
  - **First native compile:** this is the first build of react-native-maps 1.29 on RN 0.88 with the new architecture.

## 2026-10-25 — Web dashboard matches the app again (`template.html`, pipeline only)

The dashboard last matched the app on 22 Oct. This brings in the 23 Oct design review and the 24 Oct copy review.
- **Today:**
  - The verdict card no longer has "Best for you".
  - It uses the app's "Sydney median Xc/L" line and "1 day / 3 days / 7 days / 14 days" tiles.
  - "Why we think this" has the app's three facts.
- **Your stations** (new, under the verdict as in the app):
  - Pin or Unpin from an open station row; at most 10.
  - Saved in this browser when storage is allowed. They don't sync with the app.
  - A pinned station with no price for the fuel shows "No E10 here". One that's gone from today's data shows "Not in today's prices" and can still be unpinned.
  - Keys are name, postcode and coordinates, because 26 name and postcode pairs cover two sites (e.g. two 7-Eleven Mosman). The data has no station codes, and `build.py` isn't changed.
- **Quieter rows:** an advice chip that only repeats the Sydney headline is left out, as in the app (`echoesSydney`).
- **Wording, as in the app:**
  - The plain model card and backtest note.
  - Accuracy stats: "average miss, 7 days ahead", "right direction" and "if you assumed no change". The table reads Ahead / No change / Bowser / Better by / Direction, without "Shock months".
  - The chart legend "Middle 80% of stations" and "Wholesale price".
  - Data freshness labels.
  - "Prices as of" in the header and the stale banner.
- **Published copy:** the freshness label now reads "Oil and exchange rate (EIA, RBA)". `DASHBOARD_CREDITS` rewrites the template's FRED label, which stays true for the Claude scheduled task.
- **Brand:** the page title is "Bowser" with no descriptor (`docs/BRAND.md`).
- **`<meta charset="utf-8">`:** without it, a host that sends no charset decodes the page as Latin-1, the inline script no longer matches its CSP hash, and the page goes blank. GitHub Pages sends UTF-8, so the live site wasn't affected.
- **Checks:**
  - A full local export on a scratch copy, with no credit warnings.
  - Headless Chrome at 500 and 1280 px.
  - A CDP test: pin, reload, unpin, an orphaned pin, junk and duplicate stored keys, twin stations and a fuel switch, with no console errors.
  - A QA audit with no high-severity issues left; fixed from it: the twin-key collision, unremovable orphan pins, `Object.prototype` keys, the page jumping on pin, stale labels, and the toggle semantics.

## 2026-10-24 — Copy review: plain words for drivers (JS, all runtimes for the update notice)

A content review of every screen, the widget, alerts and the update notice. The audience is a few Sydney drivers who open Bowser before a drive. The share page already read well and is unchanged.
- **Errors:** cards said things like "forecast.json: HTTP 500". They now say "Check your connection and try again", "Something went wrong on our end. Try again soon", or, for a schema mismatch, "Update the app to keep getting prices". Location errors from the phone are reworded the same way.
- **One word for one number:** savings, the fill sheet, the "Logged" message and the You saved tile said "Sydney average" for the median that Today, the station page and the charts call the median. Now it's "Sydney median" everywhere, and Savings explains it once ("the middle price: half of Sydney's stations charge less, half more"). The planning docs were updated to match.
- **More:**
  - The model card is in plain words ("What it predicts", "What it looks at", "How it learns", "How it's tested", "Limits"); the jargon is gone (LightGBM, Huber loss, walk-forward, AUC).
  - Accuracy stats read "average miss, 7 days ahead" and "if you assumed no change"; the table reads "Ahead / No change / Bowser / Better by", with "none" in place of a negative gain.
  - The backtest note gives months ("Jan 2021 to Aug 2026"), not codes.
  - Data sources read "Wholesale prices (AIP)", "Oil and exchange rate (EIA, RBA)" and "Days of station prices saved".
  - The analytics note is shorter and says what's collected.
- **Charts:** the legend reads "Middle 80% of stations" (the p10–p90 band; it used to say "Cheapest to dearest 10%"), "Wholesale price" and "Forecast, likely range". The tooltip and the Trends note match.
- **Smaller fixes:**
  - "Prices as of" in place of "Prices from".
  - "Open settings" in sentence case.
  - The Android widget tip now reads "Touch and hold an empty spot…".
  - The station with no prices message, the widget's "No E10 prices at your pinned stations", and the fill-sheet note.
  - The iOS small widget showed "BOWSER" in capitals (against the brand sheet); it now reads "Bowser".
  - Curly apostrophes in visible and spoken text.
- **Update notice:**
  - Title "A new version of Bowser is ready".
  - Install steps: "Tap Update, then Install on the page that opens…".
  - Reassurance: "Your settings, pinned stations and fills stay as they are".
  - A "Version 0.6.1 → 0.7.0" line.
  - The release notes are rewritten as "What's new", plus the crash-report notice.
- **Checks:** a QA copy review was run and its fixes applied. tsc, lint and jest (396) pass.
- **Shipped:** OTA to `preview` 0.7.0 71471044; the update notice again on older runtimes, from their `ota/` branches: 0.6.1 6faeb6e8, 0.6.0 12ecb1ce, 0.5.0 a72e63d4, 0.4.0 3d784066, 0.3.0 aa2cccf6. New release notes live in `api/v1/app.json` (run 40050456357).

## 2026-10-24 — OTA updates apply on the first open (JS only, runtime 0.7.0)

- **Why:** the owner still saw "Best for you" and the old Today a day after OTA 707a5929 was published. The server side was right: 707a5929 was the newest `preview` update for runtime 0.7.0, and the 0.7.0 APK is a `preview`-channel build. But expo-updates' default (no `checkAutomatically` / `fallbackToCacheTimeout` in app.json) downloads a new update in the background at launch and only runs it on the *next* cold start, and Android keeps the app in memory, so a "reopen" often isn't a cold start.
- **Fix:** `lib/ota.ts`.
  - **At launch:** the app checks for an update while the splash is up. If one downloads within 2.5 s it restarts into it, so the new version shows on the first open. The splash has its own 4 s backstop.
  - **On resume:** coming back after 30+ minutes away does the same within 3 s.
  - **Otherwise:** anything slower is kept for the next launch, as before. Failures (offline, a failed restart) just carry on.
  - **Cost:** at most one extra network round trip before the splash hides.
  - This fix arrives the old way itself: it takes two full restarts once, then later updates apply on the first open.
- **Checks:** QA audit done, with no high issues. Fixed from it:
  - A failed restart could reject unhandled or hold the splash.
  - The launch wait is shortened from 3.5 s to 2.5 s.
  - The resume wait is shortened from 6 s to 3 s.
  - A stale splash-timing comment in `update-notice.tsx`.
  - On Android, the JS check queues behind the native launch download (no conflict) and can't loop after a restart.
  - tsc, lint and jest pass (396).

## 2026-10-23 — Design review: a simpler Today, quieter lists, labels that fit (JS only)

Notes: `docs/DESIGN.md` "Design review — 2026-10-23".
- **Today** (owner's request):
  - "Best for you" is removed, along with `bestPick()`.
  - The verdict card now leads straight into the fuel's trend and then **Your stations**, which always shows (with a hint on how to pin when empty).
  - Cheapest nearby comes next, then "You saved" and the details. "Calls right" stays at the bottom.
  - "Cheapest near" drops the postcode.
- **Station rows** (Today, Stations): the advice chip is left out when it only repeats the Sydney headline, such as "Wait" on every row on a Wait day. Fill by, Fill now, Skip for now, Check price and differing advice still show. Screen readers still hear the advice.
- **Fits at 360 dp:**
  - Forecast tiles say "1 day" instead of a wrapped "TOMORROW" (Today and the station page). The station page's screen-reader text says "In 1 day".
  - Station stats say "Avg gap · vs median" and "Jumps · 5c or more" instead of clipped labels.
  - The fuel picker uses short names on one row (More, Welcome).
  - Subtitles drop the fuel name, which the fuel chip already shows.
- **Station page:** the duplicate top-bar pin is removed; the Pin / Pinned button stays.
- The web dashboard deliberately keeps its layout (shared with the Claude task); `copy.ts` notes the split.
- **Checks:** QA audit done, with no high or medium issues. Fixed from it:
  - "Skip for now" was hidden on Wait days.
  - Station tile screen-reader text.
  - A stale test comment.
  - Out-of-date DESIGN.md notes.
  - tsc, lint and jest pass. Web preview at 360 and 390 px, light and dark, with and without pins.

## 2026-10-22 — Today: "Calls right" moves to the bottom (JS only)

- At the owner's request, the track record tile ("Calls right 83%", opens `/track`) moves from under the verdict to the foot of Today, above the footer. Your pinned stations now come straight after the verdict, or after "You saved" if you've logged a fill.
- `ProofStrip` is split into `SavingsStrip` (under the verdict, shown once you've logged a fill) and `TrackStrip` (the bottom). At full width the tile shows the full sub line ("tested on 2021–2026 prices"), so the unused `Headline.short` is removed.
- **Checks:** QA audit done, with no issues. tsc, lint and jest pass (388). Web preview at 390 px.

## 2026-10-22 — "A new version of Bowser is available" on every older version (pipeline + JS, all runtimes)

Owner rule: until Bowser is listed on an app store, every app older than the latest APK shows this notice.
- **App:** `src/components/update-notice.tsx` runs on every cold launch, 1.5 s after start.
  - It reads `api/v1/app.json`. If this platform's version is newer than the installed one, it shows a dialog: "Bowser X is available", the release notes, and Update (opens the EAS build page) / Later.
  - Offline, or with no file, nothing shows.
  - Only `https://expo.dev/` links open.
  - The component is self-contained (its own colours, no app imports) so the same file runs on older versions.
  - Analytics event `update.notice` (shown/update/later).
- **Pipeline:** `sydney/pipeline/app_release.json` is edited by hand after each native build: version, build URL and notes. `export_api.py` checks it and publishes it as `api/v1/app.json`. A bad file fails soft: no file, a `meta.warnings` entry and a GitHub warning.
- **Older versions:** each runtime's last shipped code plus the notice, as an OTA update to `preview`. Built in worktrees on branches `ota/<runtime>-update-notice`:

  | Runtime | Base commit |
  |---|---|
  | 0.6.1 | d1b7b92 |
  | 0.6.0 | a7669a5 |
  | 0.5.0 | c87518d |
  | 0.4.0 | fad2598 |
  | 0.3.0 | cd87c96 |
  | 0.1.0 | 15f9dd8 |

  Published update groups: 0.7.0 bd3b975b, 0.6.1 38c92ce8, 0.6.0 4ba3b268, 0.5.0 83fdf46c, 0.4.0 77d65a40, 0.3.0 e5967a3a. **0.1.0 is unreachable**: its APK was built without expo-updates, so it can't receive any OTA.
  0.7.0 phones get it with this release's OTA. Phones pick it up on their next launch and show the notice on the launch after that.
- **QA audit:** no high-severity issues. Fixed from it:
  - Links are pinned to Bowser's own EAS build pages, by the same rule in the app and the pipeline (ASCII only).
  - Each platform is validated separately, only known fields are published, and runner paths are stripped from warnings.
  - The notice asks once per app process, so a remount doesn't ask again.
  - An 8 s fetch timeout, and a 3.5 s start delay so it appears after the splash.
  - Body text scrolls at large font sizes; header role and modal accessibility; translucent nav bar.
- **Release step from now on:** after a native build finishes, set `app_release.json` to its version and build URL, then push. It goes live with the next pipeline run, or run `gh workflow run daily.yml`.

## 2026-10-22 — Data health: alerts and automatic fixes for the app's data (pipeline + workflow, no app change)

Runbook: `docs/DATA_HEALTH.md`.
- **Prevention:** `export_api.py` now hides implausible station prices from the app's data.
  - A price is hidden if it's more than 45c under or 80c over its fuel's Sydney median, or outside 80–600c. Before this, a slip like 23.9 for 239.9 would have ranked cheapest in Sydney, topped "Best for you" and shown on the widget.
  - The widest real gaps in the stored snapshots are −22c and +37c.
  - The hidden fuel is also dropped from that station's own file. It's listed in `meta.warnings`. `build.py`'s data and the dashboard are untouched.
- **Detection:** `sydney/pipeline/health.py` checks the live API the way the app reads it (cache-busted). It uses the standard library only.
  - Freshness: yesterday's data after 07:30, or no refresh for 5.5 h between 07:30 and 23:30.
  - Core files, forecast sanity, the station count, and the share of NSW prices that changed in a day.
  - Outliers, and implausible median moves (over 50c, or a spike and reversal; real hikes reach 39c).
  - Station files, the track record, the share page, and the pipeline's own warnings.
- **Fixes and alerts:** `sydney/pipeline/remediate.py`.
  - Re-runs the pipeline for problems a re-run clears: never while one is running, not within 12 min of a success, at most 4 a Sydney day and 40 min apart, and none after 12 runs of any kind that day.
  - Re-enables a schedule GitHub paused.
  - Alerts through one `data-health` GitHub issue that @mentions the owner. Fixable problems alert only when a re-run didn't clear them or the budget is spent (then labelled `needs-human`); others alert at once. The issue gets a comment only when a new problem appears, and closes on recovery.
  - The decisions are a pure `plan()`, unit-tested.
- **Workflow:** `.github/workflows/data-health.yml` runs after every daily-forecast run and every 30 minutes. GitHub skipped most of today's scheduled slots, so the monitor also stands in for missed runs. It self-tests before each check (`test_health.py`, 24 tests). It runs no third-party code, and has only `actions: write` and `issues: write`.
- **Dependabot (investigated, nothing to change yet):** 3 open alerts:
  - `node-forge` 1.4.0 (high), via the Expo CLI and `@expo/code-signing-certificates`.
  - `braces` 3.0.3 (high), via `patch-package` → `micromatch`.
  - `sprintf-js` 1.0.3 (moderate, dev), via Jest coverage.
  - None has a patched release yet, and none is in the shipped app bundle (checked in an Android export). They run only on a developer machine or EAS builder with trusted input. Dependabot will open update PRs when fixes land.
- **Checks:** QA audit done, with no high issues. Fixed from it:
  - Real hike days would have alerted.
  - Loop safety rested on one bot login string; the bot is now recognised by actor type, with a hard stop on all runs.
  - Comment spam while a fix runs.
  - Alerts while a successful run settles.
  - An early-morning overdue that contradicted the 07:30 grace.
  - Anyone could edit the issue's state through a comment.
  - Unescaped station names in the issue.
  - A silent re-enable failure.
  - The quarantine was tested by planting 23.9 and 2399.0 in a scratch export. Live check and dry run are clean.

## 2026-10-22 — Bowser 0.7.0: app analytics with EAS Insights and EAS Observe (native, runtime 0.7.0, not shipped)

- **Packages:** `expo-insights` 58.0.11 (app usage and cold starts by version and platform: EAS dashboard → Insights → App usage) and `expo-observe` 58.0.16 (performance, errors and custom events: EAS dashboard → Observe, or `npx eas-cli observe:*`). Neither needs a config plugin.
- **Runtime:** both are native modules, so `version` goes from 0.6.1 to **0.7.0**. A 0.6.1 APK (build 8962e8d6) was already building without them. An OTA update with this code would crash 0.6.1 phones at launch. Needs a new preview APK. The 0.7 builds A–D (JS only) can still go to 0.6.1 as an OTA from d1b7b92.
- **Performance:** `ObserveRoot.wrap` on the root layout records cold/warm launch, bundle load and first render. The Expo Router integration records per-route render time and time to interactive. Every screen calls `useReady()` once its main data is shown or has failed. Network traces cover the API host only.
- **Errors:**
  - Unhandled JS errors and native crashes are recorded automatically.
  - Render errors are reported from the root `ErrorBoundary`, which still shows expo-router's retry screen.
  - Rise-alert scheduling failures and widget render, refresh and background-task failures are also reported.
  - Queries that give up after their retries log `data.fetch_failed` with the file, HTTP status and online state.
  - `uploadSourceMaps` on the preview and production profiles gives readable stack traces.
- **Feature events** (`src/lib/analytics.ts`):
  - `onboarding.finished` (start/skip), `area.set` (gps/suburb), `area.locate_failed`.
  - `settings.changed` (which keys changed, plus fuel, sort, radius, toggles, brands and advice filters), `filters.reset`.
  - `station.pinned` / `station.unpinned` / `station.pin_full`, `fill.logged` / `fill.removed`.
  - `share.opened` (deal/savings, sent or dismissed), `directions.opened`, `alerts.toggled`.
  - Every event and metric carries the fuel, alerts on, has area (GPS or suburb), discount-brand count, pin count and fill count, so usage can be split by them.
- **Privacy:** no coordinates, suburb, home area, prices paid or typed text are sent; an area is reduced to "set or not". The new `analytics.test.ts` checks this. More → About now says Bowser sends anonymous usage and crash reports, never your location, area or what you paid.
- **Environment:** set to the EAS Update channel (`preview` / `production`), so tester and store data stay apart.
- **QA audit:** no high-severity issues. Fixed from it:
  - The quiet GPS area refresh (`use-area.ts`) is no longer tracked; it would have traced the phone's movements.
  - `settings.changed` is coalesced over 1.5 s, so typing a max price is one event.
  - A filter reset logs only `filters.reset`.
  - `fill.logged` no longer says whether the fill was discounted or below the median.
  - `useReady` catches the async `markInteractive` rejection.
  - `data.fetch_failed` skips expected 404s and failures while saved data is showing.
  - `area.locate_failed` sends a reason code (denied/timeout/other) instead of the error text.
- **Open (owner):**
  - Update the Play Data Safety and App Store privacy answers: diagnostics and product interaction, not linked to identity. Insights and Observe also send an install ID, the device/OS and the request IP.
  - Decide whether to add an in-app opt-out. It would be `Observe.configure` with `dispatchingEnabled: false`, resending the full config.
  - Network traces and the router integration record which station pages are opened (public station codes) against the install ID.
  - Ship OTA updates with `eas update --upload-source-maps` so stack traces from updates are readable.
- **Checks:** tsc, lint, expo-doctor (20/20) and jest (383) pass. Android and web bundles export.

## 2026-10-22 — Bowser 0.7 build D: share a deal, share your savings (pipeline + JS, runtime 0.6.1, not shipped)

Plan: `docs/BOWSER_0.7_PLAN.md` §D.
- **Station page:** a Share icon in the top bar sends "7-Eleven Granville East (Granville East): Unleaded 91 235.9c/L today, 1.8c under the Sydney median. Bowser says: Fill by Sun 25 Oct." with a link. The message uses the pump price; your discounts aren't shared.
- **Share page `…/FuelForecast/s/?id=<code>&f=<fuel>`** (`sydney/pipeline/share.html`, published by `export_api.py`):
  - Shows the station's pump price, gap to the median, Bowser's advice and reason (or a stale-price warning), and its other fuels.
  - "Have Bowser? Open it" (`fuelforecast://station/<id>`) and Directions buttons.
  - Light and dark; the CC BY-SA attribution.
  - Every write uses `textContent`. The id must be digits, and Directions uses numeric coordinates only.
  - A CSP in `<head>` pins the one inline script and style block by sha256 and limits fetch to the site.
  - It fails soft: no page, plus a GitHub `::warning::` annotation.
- **Savings:** "Share my savings" ("Bowser has saved me $23.40 on fuel since 1 Oct (5 fills)…"), shown only when the total is positive.
- **Web:** share buttons are hidden on browsers without `navigator.share`.
- **Checks:** QA and security audit done, with no high or medium issues. Fixed from it:
  - Title-casing now matches the app's `stationName()`.
  - The stale-price note was hidden when a station had no reason.
  - Footer contrast below AA in light mode.
  - The silent web share.
  - "average" vs "median" wording.
  - The Open button's wording for friends without the app.
  - A stray `aria-label`.
  - CSP placement.
  - The silent fail-soft.
  - tsc, lint and jest pass (378). Scratch export rendered in headless Chrome at 320–390 px, light and dark, under the CSP.

## 2026-10-22 — Bowser 0.7 build C: track record, "Was Bowser right?" (pipeline + JS, runtime 0.6.1, not shipped)

Plan: `docs/BOWSER_0.7_PLAN.md` §C.
- **Pipeline (app path only).** New `sydney/pipeline/track_api.py`, called from `export_api.py`. `build.py`, the Claude task and `main`'s store are unchanged, and `sydney/store/calls.csv` is gitignored on `main`.
  - **Live calls:** the first call of each Sydney day per fuel goes to `store/calls.csv` on the `data` branch. It's appended only after every output is written, and never on `--allow-stale`.
  - **Replay:** the same `verdict()` rule is applied to the walk-forward backtest, using the model running live.
  - **Scoring:** both are scored on the average Sydney median over the 7 days after. A call is complete once the window's last day is over and at least 5 of its days are known. Fill is right at +1c or more and wrong at −1c or less; Wait is the mirror; No rush is right under 3c and wrong at 5c or more.
  - **Output:** new `api/v1/track.json` (about 1 KB), documented in `sydney/README.md`. Damaged rows in `calls.csv` are skipped. The file fails soft like the station files.
  - **Replay today:** U91 83%, E10 82%, P98 81% and diesel 88% right.
- **App:**
  - **`/track`:** "Was Bowser right?" with the % right (replayed "tested on 2021–2026 prices" until 10 live calls have played out, then live), a right/close/wrong bar, and recent calls. Each call shows the date, the call, the median it was made at, what happened ("Prices averaged 2.3c lower the week after" / "So far 1.2c lower (4 of 7 days)"), what following it was worth on your tank, and its status. "How calls are scored" explains the rule.
  - **Today:** the proof strip gains a "Calls right 84%" tile. Savings is now "You saved".
  - **More:** a "Track record" link under "How good is the forecast?".
  - `useTrack` doesn't retry a 404 (an API from before 0.7), and the screen says the record arrives with the next update.
  - The app's savings window now uses the same "last day is over" rule.
- **Checks:** QA audit done, with no high or medium issues. Fixed from it:
  - A call could be recorded on a day whose API never published.
  - The replay used a different model from the live one.
  - One bad CSV row hid the whole record.
  - Pending calls could be scored on a partial day.
  - A local run wrote into `main`'s store.
  - Two a11y labels.
  - The repeated `sys.path` insert.
  - tsc, lint and jest pass (378). The pipeline was run on a scratch copy (twice, plus junk rows, `--allow-stale` and no parquet files). Web preview at 360 and 390 px, light and dark, against the scratch API.

## 2026-10-22 — Bowser 0.7 build B: fill log and savings (JS only, runtime 0.6.1, not shipped)

Plan: `docs/BOWSER_0.7_PLAN.md` §B. Builds on A: a fill records your price after discounts.
- **Filled up:** a new action on the station page, next to Map and Pin. It opens a sheet with the price you paid (prefilled with your price today) and the litres (your tank size), both editable and rounded to 0.1. Saving shows "Logged. 7.8c under the Sydney average, about $3.90 saved."
- **Fill log:** `lib/fills.ts` keeps fills on the phone (`fills.v1`), newest first, up to 500, and checks every stored entry on load.
- **Savings** (`lib/savings.ts`) are worked out per fill against the Sydney median for your fuel:
  - Where: the median that day, less what you paid.
  - When: the average median over the 7 days after, less the median that day. It counts once at least 5 of those days are in `history.json`.
  - Both use the same base, the end-of-day median once history has it, so where + when is exactly what you saved against the average price that week. Either part can be negative.
- **Screens:**
  - `/savings` shows the total, fills, litres and the date since; the where and when split; each fill (tap to open its station, ✕ then Remove, which disarms after 4 s); and "How savings are counted".
  - Today has a new proof strip under the verdict with a "Saved with Bowser" tile, shown once you've logged a fill.
  - More has a "Your fills and savings" link.
- **Shared Sheet** now lifts above the keyboard (edge-to-edge Android doesn't resize the window). This helps the fill and discount sheets.
- **Known data gap:** `history.json` has no medians for 1–12 Oct 2026 until NSW publishes October's monthly history. Fills from late September to mid-October show their timing as pending until then, and the screen says why.
- **Checks:** QA audit done. Fixed from it:
  - The keyboard could cover the sheet.
  - The three action buttons overflowed at 360 dp; they now have 14 dp side padding.
  - The median is only recorded when the forecast is today's.
  - Where and when used different bases.
  - A double tap could log twice.
  - Remove stayed armed and was 36 dp tall.
  - Sign wording near $0.
  - Asymmetric cent rounding.
  - The button label had no "c" unit.
  - tsc, lint and jest pass (369). Web preview checked at 360 and 412 px, light and dark.

## 2026-10-22 — Bowser 0.7 build A: your price after discounts (JS only, runtime 0.6.1, not shipped)

Plan: `docs/BOWSER_0.7_PLAN.md` §A.
- **Discounts:** More → Your car → Discounts lists your cents off per brand (a docket, a fuel card, a membership). **+ Add a discount** opens a sheet with a −/+ stepper (1c steps, 1–30c) and a brand picker built from today's brands, with search. Saved in settings (`discounts`), up to 12, cleaned on load (`lib/discounts.ts`), and kept on the phone.
- **Lists rank by what you pay:**
  - `StationRow.price` is now pump − discount, and the row also gets `pump` and `off` (`geo.ts stationRow`).
  - Because of that, Cheapest sort, Max price, Best for you, "saves $ vs avg" and the gap to the median all follow your price.
  - Rows and Best for you show a green "4c off" chip. Screen readers hear the price with the discount and the pump price.
- **Station page:** the ticker stays the pump price, with a "You pay 229.9 with your 6c off at 7-Eleven" line under it. The no-history fallback has the same line.
- **Widget (Android and iOS):**
  - Rows, the gap note, the 7-day forecast and the small widget's "best" line use your price, and the widget redraws when discounts change.
  - The widget cache now keeps each station's brand. A cache from before this change has none, so it counts as not fresh and the widget refetches.
- `Button` gained `disabled`.
- **Checks:** QA audit done. Fixed from it:
  - Renaming a discount onto a brand you already had silently overwrote that discount. That brand is now left out of the picker.
  - Save stayed tappable with no brand chosen.
  - The fallback had no "You pay" line.
  - A widget cache without brands showed pump prices for up to 2 h.
  - The plan said the widget was out of scope.
  - tsc, lint and jest pass (366). Web preview checked at phone width in light and dark (Today, Stations, More, the sheet, the station page).

## 2026-10-22 — app-ci fixed: Expo SDK 58 patch updates (app 0.6.1, needs a new APK)

- **Why CI failed:** `expo-doctor` checks against the latest SDK 58 patch releases. Expo published new patches, so 10 packages were one patch behind (`expo` 58.0.16 → 58.0.17, plus constants, linking, network, notifications, router, splash-screen, status-bar, updates and jest-expo). Typecheck, lint and jest were already passing.
- **Fix:** `npx expo install --fix`. It also registered `expo-status-bar`'s new config plugin in `app.json`. `expo-doctor` now passes 20/20, `tsc` and lint are clean, and jest passes 343/343.
- **Version 0.6.1:** the native fingerprint changed (`expo-modules-core`, notifications, updates, the status-bar plugin). The runtime policy is `appVersion`, so the bump keeps future OTA updates off the installed 0.6.0 APKs. Otherwise those APKs would run JS built for newer native modules.
- **Effect:** 0.6.0 installs keep working but stop receiving OTA updates until a 0.6.1 preview APK is built and installed.

## 2026-10-22 — Web dashboard redesigned to match the Bowser app (`template.html`)

- **Same order as the app's Today screen:** the decision, the place, the saving, then the evidence (`docs/DESIGN.md`).
- **Look:**
  - The app's tokens (`constants/theme.ts`) in light and dark, the system font with tabular figures, and the Bowser wordmark.
  - The Barlow/Plex fonts, the dark price board and the monospace digits are gone.
- **Hero card:**
  - Coloured by the decision: amber means act, blue means wait, neutral means no rush.
  - Shows the verdict, the rise date, and "Best for you" (the cheapest recent price in your area, with the saving per tank).
  - The saving is in dollars for your tank size.
  - A 14-day sparkline with the likely range and the rise-day marker, plus a compact 1/3/7/14-day row.
  - The logic is ported from `lib/outlook.ts`. `verdict()` is unchanged and still mirrored in `export_api.py`.
- **"Why we think this"** is a collapsed section with the margin text, the jump risk and the ranges.
- **Stations:**
  - Area search, or "Use my location".
  - Radius and Cheapest/Nearest segments, and chips for Members-only, older prices and brands.
  - Compact app-style rows with an advice chip and the gap to the median. Tapping a row expands it to show the reason, its freshness and a map link.
  - Prices older than 7 days are hidden by default. The list shows 10 at a time.
- **Trends:**
  - A cycle summary line, the history chart, and three key insight cards.
  - Brand premiums as bars instead of a chart.
  - "More facts" and "About this chart" are collapsed.
- **How good is the forecast:**
  - One plain sentence, then the accuracy table.
  - "How it works", the backtest chart (drawn when opened) and data freshness are collapsed.
- Fuel, tank size, area, radius and members-only are remembered in `localStorage`. Every read and write is guarded, so the page works without it.
- **Unchanged:** the `__DATA__` contract with `build.py` and the three `DASHBOARD_CREDITS` strings. There is still a single inline `<script>` with no `on*=` handlers, so `export_api.py`'s CSP hash still applies. Checked by a headless Chrome render at 390 px and 1280 px, in light and dark, with a suburb search.

## 2026-10-22 — Data sources, licence notices and "Refreshed" times (pipeline + OTA at runtime 0.6.0)

### Brent and AUD/USD no longer come from FRED (GitHub pipeline)
- **Why:** FRED's terms (2024) prohibit using FRED content "in connection with the development or training of any software program… machine learning", and the forecast model (LightGBM) trains on these two series.
- **New sources** (`fetch.py` `pull_macro`):
  - Brent spot (RBRTE) from the U.S. EIA, which is the series FRED republishes.
  - AUD/USD (F11.1 FXRUSD) from the RBA.
- **Same shape as before:** they're written with FRED's column ids. `update.py` replaces the `data` branch's `store/fred.csv` with them in full, so no FRED values are kept and `model.py` is unchanged.
- **Fresher data:** Brent now runs to 20 Oct and AUD/USD to 21 Oct. FRED stopped at 14 Oct.
- **Effect on the forecast:**
  - Like for like (both cut at 14 Oct), Brent is identical and AUD/USD differs by 0.36% on average (RBA 4 pm Sydney vs Fed noon NY). The forecast barely moves: U91's 7-day jump chance goes from 43% to 41%, and its 14-day change differs by about 1.7c.
  - The fresher oil data does move it. Brent fell from US$126.5 to US$115.2 between 14 and 20 Oct, so the first run will lower U91's jump chance from about 43% to about 11%. FRED would have delivered that drop within days anyway.
- **The Claude scheduled task is unchanged.** `pull_fred.js` still pulls FRED, so `main`'s `store/fred.csv` stays FRED-sourced. A newer Chrome FRED file still wins in `update.py`.
- `requirements.txt`: added `xlrd` for the `.xls` files.

### Licence and attribution (NSW FuelCheck is CC BY-SA 3.0 AU)
- **New `DATA-LICENSE.md`:**
  - The NSW data and Bowser's adaptations are CC BY-SA 3.0 AU, with credit to the State of NSW (NSW Fair Trading), a note of the changes made, and no endorsement implied.
  - Not licensed here: AIP wholesale prices (© AIP), and Brent and AUD/USD. EIA cites Refinitiv as its source, and the RBA cites WM/Reuters.
- **Every API file** carries `generated_at`. `forecast.json`, `stations.json` and `history.json` also carry `attribution` and `license_note`. `meta.json` carries the full `license` object: sources, terms and exclusions.
- **The published dashboard copy** credits the right sources and the licence (`DASHBOARD_CREDITS` in `export_api.py`). `template.html`, which the Claude task shares, is unchanged.
- **More → Data sources** shows the full credit line, plus links to the CC BY-SA licence and to the FuelCheck dataset. The source line is now "Brent (EIA) and AUD (RBA)".

### "Refreshed" times in the app
- **New `refreshedText`** in `lib/format.ts` gives the Sydney-time publish time from the API's `generated_at`: "Refreshed 10:13 am", "Refreshed yesterday, 9:13 pm" or "Refreshed Tue 20 Oct, 9:13 pm".
- **Where it shows:**
  - The subtitles on Today, Stations and Trends.
  - Today's footer, which now reads "New prices up to 5 times a day" (it was "Updated each morning").
  - More → Data sources.
- **Older cached files** without `generated_at` fall back to the date, as before.
- **Not on the station page:** above the price, "Refreshed" would read as the station's own price age.
- **Not in the widgets yet.**

### QA audit, fixes applied
- **Source claims corrected.** Removed "public domain" for Brent and "Source: RBA" licensing for AUD/USD. Both are now credited with their vendors and kept out of the CC BY-SA scope.
- **AIP exclusion list completed** with `stats.margin_now` and `stats.margin_typ`.
- **The time formatter falls back** to the engine's own string if Hermes doesn't return hour, minute and am/pm parts.
- **The string field is now `license_note`**, so it doesn't clash with meta.json's `license` object.
- **A stale EIA/RBA file** in a local inbox can't override a newer FRED pull.
- **README:** the schedule is up to 5 runs a day.

## 2026-10-22 — Bowser 0.6.0 (in progress): owner's feedback round

### iOS build (new; see `docs/IOS.md`)
- **Bowser now builds for iPhone.** EAS iOS simulator build 46497e9c compiled and contains the WidgetKit extension: https://expo.dev/accounts/nathann97/projects/fuel-forecast/builds/46497e9c-bfac-45fb-90ec-33b53c98d856
  - The JS layout fixes below came after that build.
  - Installing on a real iPhone needs an Apple Developer Program account (TestFlight recommended).
- **iOS home-screen and lock-screen widget** (`expo-widgets` + `@expo/ui` SwiftUI, `widget/ios-widget.tsx`): one `BowserWidget` in small, medium, large, lock-screen rectangular and inline sizes.
  - Small: the call, the rise line, and your cheapest station.
  - Medium and large: 3 or 6 pinned or cheapest-nearby stations. Each row opens its station.
  - Built from the shared `buildModel` via `widget/ios-model.ts`.
- **Widget timeline** (`widget/render.ios.ts`): the app pushes it when data, pins, fuel or area change.
  - Entries at the next 7 Sydney midnights keep "rise from tomorrow" and "as of" right while Bowser is closed (DST-safe `sydneyMidnight`).
- **Background refresh on iOS** (`widget/register.ios.ts`, `expo-background-task`): fetches the API, pushes the widget and keeps the rise alert current while Bowser is closed. It runs every 4 h at most, when iOS allows.
- `widget/sync.ts` keeps the widget in step on iOS as well as Android. The welcome screen's widget tip has iOS steps.
- **Config:**
  - Version 0.6.0 (runtime 0.6.0 on both platforms).
  - `ios.supportsTablet: false`, `ITSAppUsesNonExemptEncryption: false`.
  - EAS `simulator` profile; `production` auto-increments the build number.
- **The Android APK is unchanged by this.** The iOS-only native modules (`expo-widgets`, `@expo/ui`, `expo-background-task`, `expo-task-manager`, `unimodules-app-loader`) are excluded from Android autolinking in `app/package.json`.
- **QA audit, fixes applied:**
  - Excluded `unimodules-app-loader` from Android too. It's a transitive native dependency of task-manager and would have changed the APK.
  - Fitted the small, medium and large layouts to WidgetKit heights:
    - Small: 2-line headline, with "as of" in the header.
    - Medium and large: "as of" on the caption line, and a tighter row stack.
    - Large: capped at 6 rows.
  - Stale rows use the note's colour.
  - The timeline covers a week, not 2 days.
  - The lock-screen inline widget gets a tap URL and background.
  - Light-mode contrast on the medium widget's rise line.
  - Updated stale "no-op on iOS" comments.
- **Open:**
  - The expo-location "Always" usage string still appears on iOS, though iOS never asks for it. App Review may question it.
  - The iOS widget has no buttons (fuel or mode) yet.

### 1. Faster widget taps (native: needs the 0.6.0 APK)
Preview APK (Android 0.6.0, all of §1–5): EAS build 4ae2119b, https://expo.dev/accounts/nathann97/projects/fuel-forecast/builds/4ae2119b-9c0a-4f3e-92fb-3673d9b6df9d
All of this is in the widget library patch (`app/patches/react-native-android-widget+0.23.0.patch`).
- **Pinned/Nearest/Cheapest and fuel-chip taps skip WorkManager while Bowser is running.** If the app is open or was used recently, the tap's redraw starts at once. WorkManager's enqueue and job scheduling had been most of a warm tap's delay.
  - Only `MODE` and `FUEL` take this path; ⟳ (which can wait on GPS) still goes through WorkManager.
  - The receiver stays alive (`goAsync`) for at most 5 s.
- **The redraw shows sooner.** The theme the launcher is showing is drawn and pushed first, then the other theme.
  - Each theme is a full-size PNG plus one per list row, so the visible change no longer waits for the hidden half.
- **Station rows and the rest of the widget open Bowser directly.** They are now activity intents, which removes the hop through a broadcast and the widget receiver.
- **Remaining tap broadcasts go through Android's foreground queue** (`FLAG_RECEIVER_FOREGROUND`).
- **QA audit, fixes applied:**
  - The direct path is limited to redraw-only taps, with a 5 s hold (was 9 s for every click).
  - Dropped an early `ReactHost.start()` that could make a cold tap get lost.
  - List rows rebind after the second-theme pass.
  - The all-links check covers nested tap areas.

### 2. Widget fuel chip: step dots instead of a dropdown arrow (JS)
- **The arrow is gone.** "U91 ▾" looked like a dropdown, but a tap steps to the next fuel; there is no menu.
- **Step dots replace it.** The chip now shows the fuel and four dots, with this fuel's dot filled (U91 ● ○ ○ ○, E10 ○ ● ○ ○, …), a carousel cue for "one of four, tap for the next".
  - The dots are drawn as SVG in the chip's text colour (`FUEL_DOTS` and `fuelDotsW` in `widget/logic.ts`).
  - `chipW` counts their width, so the medium widget's headline and forecast lines still fit at 300 dp.
- **The compact small widget (under 150 dp) shows the plain pill**, since there is no room for the dots.
- **The in-app fuel button keeps its ▾**, because it really does open a picker.

### 3. No more "refresh" that doesn't refresh (JS)
- **The widget's ⟳ button is gone**, and so is its `LOCATE` action.
  - It only asked the phone for a new GPS fix, yet it looked like a data refresh, and the data itself only changes when the daily file is published.
  - The widget still follows your location from the last known position on its regular redraws (no GPS wake-ups).
  - A tap on a ⟳ still drawn by 0.5.0 redraws the widget without it (no location read, no fetch).
  - The mode tabs now use the full row.
  - Code removed: `canLocate` on the model, `LOCATE_ACTION`, and `currentFix` and its 8 s timeout in `widget/location.ts`.
- **The stale-data banner no longer says "pull down to refresh"**: "Showing prices from Tue 21 Oct. Today's update hasn't arrived yet."
- `docs/TESTING.md`'s widget-location check no longer mentions ⟳.

### 4. Fresher data: five pipeline runs a day (workflow + widget JS)
- **Review: NSW FuelCheck is live, so the old schedule was the bottleneck.** The API returns each station's current price, reported within minutes of a change.
  - **One run a day:** the pipeline ran once, at 06:30 Sydney.
  - **Often late:** GitHub cron often starts late; the scheduled run on 22 Oct started at 09:33.
  - **Stations change prices all day.** In the 2025–26 NSW history (319k hikes, 690k cuts, Sydney local time):

    | Share done by | Hikes | Cycle jumps (8c+) | Cuts |
    |---|---|---|---|
    | 06:00 | 7% | 7% | 4% |
    | 12:00 | 60% | 55% | 49% |
    | 18:00 | 90% | 89% | 88% |
    | 21:00 | 96% | 96% | 96% |

  - **So a 6:30 am snapshot showed almost none of a jump day.** It is really "yesterday's close", whereas the history rows the model trains on are each day's last price (`build_history.py`).
- **`.github/workflows/daily.yml` now runs five times a day** (AEDT; one hour earlier in AEST):

  | Time | Purpose |
  |---|---|
  | 05:13 | The day's first file, ready before the morning |
  | 10:13, 13:13, 17:13 | Catch the jumps |
  | 21:13 | The day's near-close (96% of changes in) |

  - **The latest run wins:** each run replaces the day's snapshot row (`update.py` already did this).
  - **Slot choice:** the slots avoid GitHub's busy :00/:30 marks and back each other up when one starts late.
  - **The close slot is 21:13, not later**, so even a late start stays on the same Sydney date.
  - **Old offset fixed:** a day's final row now matches the history's end-of-day definition. Before, a row labelled D was really D−1's close. One transition day will have a two-day `mom1`; it heals when the monthly history replaces the snapshot rows.
  - **Forecasts during the day use the day so far.** The 10:13, 13:13 and 17:13 runs build on a partial day, so the verdict and the jump odds can change during the day, and a rise alert can arrive mid-day. Alerts still go out at most once per cycle, with a 5-day cooldown.
- **The backtest now runs every 28 days, on whichever run comes first.** It was the first Monday of the month, which a late or failed run could skip for a month. `store/backtest_ran` on the `data` branch holds the date of the last one; the first run after this change does one.
- **The widget picks up runs during the day:**
  - Today's data counts as fresh for 2 h, not all day (`TODAY_FRESH_MS` in `widget/logic.ts`), so the 4-hourly widget update fetches the latest run.
  - The app's in-memory data is used only if it is today's, newer than the widget's cache and under 2 h old (`fromAppData` / `appDataUsable`).
  - Older app data never replaces the cache's copy of the same day. Before, a backgrounded app holding the morning's data would have frozen the widget at it.
- **The app needed no change.** Its 15-minute stale time and refetch-on-foreground already pick up new runs, and pull-to-refresh now really does bring newer prices during the day.
- **Load:**
  - Each run takes about 1.5 min on a free public-repo runner, plus a Pages deploy.
  - That's 2 NSW API calls per run, about 300 a month.
  - The `data` branch grows about 5x faster (one rewritten snapshot archive per run, about 160 MB a year).
- **QA audit, fixes applied:**
  - The app data's age is now checked (above).
  - The analysis hours are corrected.
  - The backtest is gated on how stale it is.
  - The close run moved from 22:43 to 21:13.

### 5. Stations: "Near you in Parramatta", and nearby that follows the phone (JS)
- **The area line names your suburb.** It read "◎ Near your location"; with a GPS area it now says where you are, e.g. "◎ Near you in Parramatta · 5 km".
  - The name is the nearest suburb within 3 km (`nearestSuburb` / `areaName` in `lib/geo.ts`), from the stations file's suburb list: offline, with the same names as the area search.
  - A suburb's position is the average of its stations' positions, so the name can be a neighbouring suburb that has stations.
  - Names with digits are skipped: the live list has a few "Postcode 2153" placeholders and unparsed addresses (a pipeline cleanup for later).
  - A typed suburb shows as typed, without the ◎ (which now means "from GPS").
- **It doesn't pass old positions off as live.** When the phone can't locate at all (permission withdrawn, location switched off), the line reads "Near Parramatta · 5 km · last known".
  - A read that only times out (indoors) doesn't count.
  - Any fix marks it live again, including "Use my location".
  - A slow read that finds no location can't override a fix that landed meanwhile; a counter of fixes decides this (`lib/location.ts`, `useAreaLive`).
- **Nearby follows the phone more closely** (`hooks/use-area.ts`):
  - The position is re-read when Stations or Today mounts or comes into focus (at most once a minute), and on every return to the foreground. One read runs at a time across screens.
  - A cached position is reused only if under 2 min old (was 10).
  - The list re-sorts when you've moved more than 200 m.
- **The radius and "last known" never get cut off**; only a long place name does.
- **QA audit, fixes applied:**
  - Junk suburb names are skipped.
  - The live-state race is fixed, with tests (`location-live.test.ts`).
  - Timeouts no longer count as "last known".
  - Location reads are deduplicated.
  - The cutoff is 3 km (was 5).
  - The truncation-safe layout above.

### 6. Scrolling no longer gets caught by the station-row swipe (JS, OTA at runtime 0.6.0)
OTA for §6–7 on `preview`, runtime 0.6.0: update group bfa8a90a-4abb-45fd-a953-61ad50b1968a.
- **Cause:** the swipe (gesture-handler `ReanimatedSwipeable`) started after only 10 dp of sideways travel. The screens scrolled in react-native's `ScrollView`, which can't cancel a gesture-handler pan. So any scroll that drifted 10 dp sideways in total became a swipe mid-scroll and stopped scrolling.
- **The screens now scroll in gesture-handler's `ScrollView`**, with its `RefreshControl` (`Screen` in `components/ui.tsx`). It takes part in gesture arbitration: once it starts scrolling, it cancels the rows' pending swipes.
- **A swipe now needs 24 dp sideways** (`SWIPE_START` in `components/station-row.tsx`), so a diagonal start favours the scroll. A deliberate swipe still opens Pin/Unpin and Map as before.
- The fuel sheet's scroll view is unchanged (it has no swipe rows).

### 7. "Directions" shows the station on the map instead of starting a trip (JS, OTA at runtime 0.6.0)
- **The station page's button and the row's swipe button now open the maps app on a named pin for the station.** They used to start turn-by-turn navigation. Google Maps / Apple Maps offer directions from there if wanted.
  - **Android:** `geo:0,0?q=lat,lng(name)` (was `google.navigation:`).
  - **iOS:** `maps://?ll=…&q=name` (was `daddr`).
  - **Web fallback:** a Google Maps search URL (was a directions URL).
  - Brackets in station names ("BP Mosman (9542)") are encoded so the Android label stays whole.
  - The functions are now `openInMaps` / `mapUrls` in `lib/directions.ts`. A test checks that no URL can start navigation.
- **Labels and icons match the behaviour:**
  - The Map buttons use a map-pin icon (`MapPinIcon`), not the navigation arrow.
  - The station page's button and the swipe button say **Map** (were "Directions" / "Go").
  - The screen-reader action is "Show on map".
  - The swipe hint reads "Swipe a station left to pin it or see it on the map."

### 8. Security hardening, no app behaviour change and no new build (review of 22 Oct)
- **Dashboard: stored XSS fixed** (`sydney/pipeline/build.py`, `template.html`):
  - **Before:** station names, brands, suburbs and advice text from the NSW API were inserted as raw HTML. The data block wasn't escaped either, so a station name containing `</script>` broke out of it. A test with a crafted name injected an `<img onerror>` and stopped the page's script.
  - **Data block:** now escaped for an inline script (`\u003c`, `\u003e`, `\u0026`).
  - **Inserted text:** every API string put into `innerHTML` goes through `esc()`.
  - **Content-Security-Policy on the GitHub Pages copy only** (`export_api.py`, added after its credit rewrite). It pins the page's inline script by sha256, so an injected `<script>` or `on*=` handler won't run. Scripts load only from cdnjs, styles and fonts only from Google Fonts, and the page can make no network requests, frames, form posts or plugin loads. The Claude task's artifact copy has no CSP (its host wraps the page).
  - **Chart.js:** loaded with Subresource Integrity (cdnjs's published sha512). The no-referrer policy is set.
  - **Tested:** the same malicious data now renders inert, and the page, chart and tables work as before.
- **Workflow: least privilege** (`.github/workflows/daily.yml`). The single job became three:

  | Job | Token | What it does |
  |---|---|---|
  | build | read-only | Runs the third-party Python packages with the NSW secrets |
  | save | `contents` + `actions` write | Runs only git/gh: commits store/ and archive/ to `data`, keep-alive |
  | deploy | `pages` + `id-token` | Pages only |

  - **The job token is never written to disk.** Checkout uses `persist-credentials: false`. The `data` branch is read anonymously (public repo), and the token reaches only the `git push` command, as a masked auth header. It used to sit in a remote URL and in checkout's saved credentials for the whole job.
  - **All actions are pinned to commit SHAs** (the same major versions) in both workflows.
  - **The backtest input is passed via `env`**, not pasted into the script.
- **App, JS only, ships with the next update:**
  - **Pins:** only station codes (digits) are kept, so junk from storage or a crafted `fuelforecast://` link is ignored without a "pins full" message.
  - **Map links:** API coordinates must be numbers to reach a URL.
  - **API files:** files over 25 MB (by Content-Length) aren't parsed, by the app or the widget.
  - **Widget:** keeps only stations with a name and real coordinates.
  - **Tests:** `pins.test.ts` is new and `filters.test.ts` is extended.
- **Repo:** `.gitignore` now ignores secrets by pattern (`.env*`, `*.pem`, `*.key`, keystores, `*credentials*`, with examples allowed) and `sydney/inbox/`.
- **Left for a new build:**
  - The widget image provider is exported, which leaks location.
  - Android Auto Backup is on.
  - Unused template permissions are still granted.
  - OTA code signing isn't set up.
- **Needs the owner:**
  - 2FA on Expo and GitHub.
  - Rotate the NSW secret if this folder has been synced.
  - Delete `sydney/pipeline/pull_nsw.js`, which is superseded by `fetch.py`.
- **Pipeline** (on top of the iOS session's 80f4c66):
  - **Station codes:** must be digits (`update.py`, and again in `export_api.py` before they become `station/{code}.json` file names), so a code like `../forecast` can't overwrite an API file. All 1,321 real codes are digits.
  - **Downloads** (`fetch.py` `get`):
    - https only, from `nsw.gov.au`, `aip.com.au`, `eia.gov` and `rba.gov.au` and their subdomains. Scraped AIP and CKAN links are checked, and so is the final URL after redirects.
    - Each download is streamed with a 100 MB cap; the largest real file is about 7 MB.
  - **Python dependencies:** locked with hashes for Python 3.11 on Linux (`requirements.txt`, compiled with uv from the new `requirements.in`). These are the versions a fresh install resolves today. pip refuses any file whose hash doesn't match.
  - **`defusedxml`** added, so openpyxl parses xlsx XML through it.
  - **Warnings:** `meta.warnings` drops runner file paths from exception text.
- **QA audit, fixes applied:**
  - The CSP moved to the Pages copy (and became hash-based).
  - The save job refuses to save if the `data` branch moved during the build, or if the state artifact has no `store/daily.csv`.
  - `.gitignore` no longer ignores `*secret*`, which was too broad.
- **Tested:**
  - A hostile station name renders as text.
  - The exported Pages dashboard renders fully under the hash CSP with no refusals, with the EIA/RBA credit rewrite intact.
  - `fetch.py` downloaded AIP (through its redirect and scraped link) and queried CKAN under the allow-list.
  - App: tsc, lint and jest (343) pass.

## 2026-10-22 — Bowser 0.5.0: best pick, welcome, swipe rows, rise alerts (new APK)

### Added
- **"Best for you" on Today.** The hero names the single cheapest fresh station among your pinned stations and the 3 cheapest nearby. It shows that station's advice and the saving against the Sydney average for your tank, and tapping it opens the station (`bestPick` in `lib/filters.ts`).
- **A welcome screen on first run** (`app/welcome.tsx`): fuel, area, rise alerts and a widget tip on one screen, with Start or Skip.
  - Settings saved before 0.5.0 that already have an area count as onboarded (`settings.onboarded`).
  - Today redirects to the welcome screen until it has been seen.
- **Swipe a station row left to Pin/Unpin or get Directions** (gesture-handler `ReanimatedSwipeable`).
  - The two icon buttons on every row are gone, which gives the name and price more room.
  - A small pin by the name marks a pinned station.
  - Screen readers get Pin and Directions as row actions, and the hidden swipe buttons are kept out of their reach.
  - Stations shows a one-line swipe hint until you pin something.
- **Rise alerts** (`expo-notifications`, `lib/alerts.ts`), opt-in from More or the welcome screen.
  - **When:** one local notification when a rise becomes likely, meaning the verdict says fill up or a jump is likely within 2 days. It's sent at the next 7:30 am, or a minute later if the widget finds it during the day.
  - **How often:** at most once per cycle, with a 5-day cooldown. The rise day moves forward with each day's forecast, so alerts key on the condition, not on a date.
  - **When it's cancelled:** if the rise is called off before the alert shows.
  - **When it's skipped:** if the app is open and already showing the warning.
  - **Where it's scheduled:** from the app, and from the widget's periodic update so it works while Bowser stays closed.
  - **Permissions:** if notifications are blocked in system settings, the switch turns itself off, and turning it back on offers Open Settings.
  - **Icon:** a dedicated, cropped notification icon (`assets/images/notification-icon.png`).
- **Trends opens a one-line cycle summary**, e.g. "Late in the cycle: 36 days since the last jump, so the next one is due." (`cycleSummary` in `lib/copy.ts`).
- **The small widget's bottom line names your cheapest station**, e.g. "229.3 · Enhance Merrylands", and tapping it opens that station. With old data, it falls back to the Sydney forecast line with "as of".

### Changed
- **Three tabs: Today, Stations, More.** Trends is now a page with a back button, opened from Today ("Price trends and the cycle →") and from More.
- `Screen` takes `onBack` and `stack`. Stack screens pad for the Android navigation bar.
- `station-actions.tsx` keeps only `notify` and `PINS_FULL`.
- Version 0.5.0. The runtime changes, so 0.4.0 installs don't get this by OTA and need the new APK.
- Preview APK: EAS build 9a04b5ad, https://expo.dev/accounts/nathann97/projects/fuel-forecast/builds/9a04b5ad-01dc-413b-b85e-91b7216a3c9c

### QA audit, fixes applied
- **Alerts rewritten as once per cycle.** Keying them on the rise date would have meant a new alert every day, or none at all.
- A pending alert that is cancelled is forgotten, so a later rise can still alert.
- Alerts notice when notifications are blocked.
- Stack screens get bottom insets.
- Screen readers no longer reach the hidden swipe buttons.
- Dedicated notification icon.
- The widget's best line is tappable, and its screen-reader label matches what's shown.
- `onboarded` is based on the validated area.

### Device checks
- **Welcome:** shown on a fresh install only, not on an upgrade with an area set.
- **Swipe rows:** check them inside the scrolling lists on Today and Stations.
- **Alerts:** turn them on (the Android 13+ permission prompt should appear) and check one arrives at 7:30 during a rise. Then turn off notifications in system settings and reopen Bowser: the switch should show off.
- **Small widget:** the bottom line taps through to the station.

## 2026-10-21 — Less text: a UX pass on the app and widget

### Changed
- **Rule for the pass:** one message per screen, a reason only where it helps, everything else behind a tap.
- **Today:**
  - The hero detail is one short line (`lib/outlook.ts`).
  - "Your stations" only shows once you've pinned something.
  - Dropped the station-dates note and the 80% band sentence.
  - The footer is now "Updated each morning. Estimates, not financial advice."
- **Stations:**
  - Removed the "likely to rise" banner, which repeated Today and the row chips, and the explanatory note line.
  - The count line now carries the radius and sort ("40 stations  within 5 km, cheapest first").
  - "About ‘Fill by’ dates" is one sentence.
- **Station rows, the station page and the widget:**
  - ALL-CAPS names are title-cased, keeping acronyms such as BP, EG and APW (`stationName` in `lib/format.ts`). Double spaces are collapsed.
  - The brand is dropped from "Brand · Suburb" when the name already contains it (`brandSuburb`).
- **Station page:**
  - The forecast card shows the advice chip and the rise line once, instead of three times.
  - Removed the range row under the tiles and the "Based on N jumps" footnote.
- **Trends:**
  - Insight cards are one line each.
  - The brand list shows 6 brands, with "Show all".
  - Shorter chart and history notes.
- **More:**
  - Removed the subtitle; "Tank size" is now a plain label.
  - The accuracy paragraph is three stat tiles (average 7-day error, right direction, error guessing no change).
  - Data freshness and sources are folded into "Data sources". Warnings still show outside it.
- **Widget:**
  - The caption is "Near <area>". It no longer repeats Cheapest or Nearest, which the mode row shows.
  - Pinned has no caption, and its rows get that room back (`mediumLayout(height, rows, hasCaption)`).

### QA audit, fixes applied
- Kept the rise date in the calm "higher in two weeks" line.
- An "act" verdict with a small 2-week move no longer repeats the deadline.
- "Day of week" says what is under 1c.
- The accuracy tiles drop "±", because it's a mean absolute error.
- Acronym allowlist instead of "keep words of 3 letters or fewer in capitals" (fixes "BP FOX Hills" and "Jack & CO"). Capitalisation after "(", "-" and "'".
- Forecast tile screen-reader labels match what's shown.
- The Costco members-only note is back on Trends.
- The calm-period qualifier is back on the cycle card.

## 2026-10-21 — More tab without the dashboard link; faster widget taps

### Removed
- **"Open the full web dashboard →"** link in More → About, and the unused `DASHBOARD_URL` constant (`app/src/lib/api.ts`).

### Changed
- **Widget taps (mode row, fuel chip, ⟳) do less work before redrawing** (`app/src/widget/register.android.ts`, `data.ts`):
  - The tapped mode or fuel is drawn first and saved to SQLite in parallel. The task still ends only after the save commits.
  - Location prep and the snapshot load run side by side instead of one after the other.
  - The cached snapshot (a few hundred KB of JSON) was parsed twice per tap. It's now parsed once and reused while the stored text is unchanged.
  - While the app is alive, the app's station data (~900 stations) was re-compacted on every redraw. That's now reused until the app refetches.
  - The old v1 cache key is removed once per run instead of on every cache write.
- Shipped as an OTA to the `preview` channel, runtime 0.4.0, update group 9b2d229c-6273-4763-b5d4-a9c39d1b9cde. No new APK needed.
- QA notes, accepted: a tap made within a few ms of another tap can briefly show the previous choice until the next redraw. A tap with an empty cache uses the backgrounded app's data, even if it's old, rather than fetching.

### Device checks
- Most of the delay left is native and isn't touched here. Each tap goes broadcast → WorkManager expedited job → headless JS task, and if Android has killed the app process, the JS runtime has to cold-start first. Time a tap with the app recently open against one after the app has been closed for a while.

## 2026-10-21 — New logo: the price-drop fuel drop (concept C)

### Changed
- **New Bowser mark:** an amber fuel drop with a down arrow cut out of it, concept C from `docs/brand/concepts.png`. It replaces the B-shaped pump with a hose (concept B, shipped up to 0.4.0), which read as "B1" at small sizes. The colours, the charcoal background and the drawn "Bowser" wordmark don't change.
- **All logo files were regenerated from one source:** the 5 SVGs in `app/assets/brand/`, the app icon, the adaptive foreground and background, the monochrome themed icon, the splash, the favicon and `widget-mark.png`. The new `docs/brand/render-brand.mjs` writes them all from the same path data as `brand.tsx`. The drop sits about 10% larger in the icons than the B did, so it carries the same visual weight.
- **`brand.tsx`:** the mark is now one even-odd path with an 82-unit viewBox. The lockup is 369×80, with the word centred on the taller mark. The home header goes from `height={22}` to `height={25}`, so the word stays the same size.
- **`docs/BRAND.md`:** a new mark section (geometry, the "download icon" caution and the do/don't rules) and new file sizes.
- An unreleased redraw (a B with window-and-drop counters) was explored the same day and dropped in favour of C.

### Device checks
- The launcher icon, adaptive icon and splash are native assets. They need a new build (0.4.x or 0.5.0) and don't arrive by OTA. The in-app header, the "More" tab mark and the bundled widget image ship with the JS bundle.
- Check the themed (monochrome) icon on Android 13+, and the widget mark in light and dark.

## 2026-10-21 — Bowser 0.4.0: the widget follows your location (new APK)

### Added
- **Live location in the widget.** If you've allowed location **all the time** and your area is "Use my location" (or unset), the widget lists Nearest/Cheapest around where the phone is now, not where you last opened Bowser.
  - Redraws read the phone's last known position (≤ 30 min old, ≤ 3 km accuracy) without waking the GPS.
  - The fix is stored on the phone as `widget.loc`, stamped with its own time and ignored after 6 h. It's deleted when permission is withdrawn or a suburb is typed.
  - A typed suburb always wins.
  - The widget never asks for permission itself, and no coordinates ever leave the phone (the API is static files).
- **⟳ button** in the medium widget's mode row, shown only when the widget may use location. It gets a fresh fix (Balanced accuracy, 8 s timeout, falls back to last known) and redraws.
- **More → Widget location** (Android only): a status line and an **Allow all the time** button. It asks for foreground then background permission; Android 11+ hands over to Settings, preceded by a "Next, choose Allow all the time" hint. When permission can't be asked again, the button opens Settings. When phone location is off, it opens Location settings. The widget redraws as soon as the permission changes.

### Changed (native)
- `version` 0.4.0. expo-location: `isAndroidBackgroundLocationEnabled: true`, `isAndroidForegroundServiceEnabled: false` (ACCESS_BACKGROUND_LOCATION; no foreground service).
- **Widget tap fix:** `patches/react-native-android-widget+0.23.0.patch` (patch-package, applied on `postinstall`). Tap areas now get stable request codes `(widgetId << 10) | index` with `FLAG_UPDATE_CURRENT | FLAG_IMMUTABLE` instead of a clock-based code with `FLAG_CANCEL_CURRENT`. This fixes dead taps when areas are created in the same millisecond and a PendingIntent leak (upstream issue #154 / PR #161). List-item areas use 512+.
- The widget picker description now mentions pinned, nearest and cheapest stations with 7-day forecasts.

### QA audit: no blockers; 2 should-fix and 6 nice-to-have items fixed
- Approximate-only location users now get fixes (the accuracy limit was 1 km).
- Granting permission redraws the widget.
- The stored fix is cleared when unused and stamped with its measured time.
- Settings opens only when Android won't prompt.
- "Location is off on this phone" state; the Android 11+ hint.
- 305 tests.

### Not in this release
- A logo redraw from another session (window-and-drop B) is held back at the owner's request. It's kept uncommitted for a later decision.

### Device checks
- The patched Java compiles on EAS (it couldn't be compiled locally).
- Taps keep working after many redraws.
- Background last-known reads on Android 14+.
- ⟳ gets a fix indoors within 8 s.
- The permission flow through Settings and back.
- Google Play would require a background-location declaration if Bowser is ever published.

## 2026-10-21 — Widget: forecast price and "should I fuel up" (OTA to 0.3.0)

### Added
- **Two-line station rows** in the medium widget.
  - Left: the name, then the station's own advice in its tone colour ("Fill now", "Fill by Fri", "Wait"…). In Nearest mode the distance follows the advice.
  - Right: today's price, then the 7-day forecast "→ 237.4", which uses `stations.json` index 5. It's dear-coloured if 0.5c or more higher, cheap-coloured if 0.5c or more lower.
  - With no forecast (an old cache, or a day the station files failed), the right side shows the mode's note or nothing.
  - Compact widgets (under 166 dp) use one-line rows: the name, the advice with its width capped, and the price.
- **Header forecast:** the verdict and rise line stay, and a new line shows Sydney "237.9 now → 240.4 in 7 days" for the widget's fuel. It uses the longest form that fits. On the small widget the rise line shortens to "Rise from Sat" when needed.
- **Cache:** the key moved to `widget.cache.v2`, which carries the advice code and label plus the forecast. It reads `v1` as a fallback, so the first offline render after the update still shows data.

### Layout budgets (re-measured from the styles; all widget text has fixed size)
- Medium: compact 80, regular 122, caption +18.
- Row height: 44 dp for two-line rows, 28 dp for one-line rows.
- Medium is compact below 166 dp.
- Small: compact below 150 dp (measures 107), regular measures 144.
- The list is still never drawn smaller than one row; the plain-row fallback stays.

### QA audit: no blockers; 2 should-fix and 4 nice-to-have items fixed
- Old-cache fallback; no distance in compact rows; advice is no longer repeated; taller two-line rows; short rise wording; a clearer comment. 281 tests in total.

### Device checks
- Compact row alignment.
- Two-line rows on OEM fonts.
- The "→" glyph and colours in light and dark.

## 2026-10-21 — API: 7-day station forecast in stations.json

- `stations.json` fuel tuples gain index 5: the station's 7-day forecast price, `round(fc.now + fc.d7, 1)`, taken from the same forecast as `station/{id}.json`. It's for the widget, which can't fetch per-station files.
- It's added inside the fail-soft station block, so on a day the station files fail the tuples stay at 5 items. `SCHEMA` stays 1 (an additive change), and `types.ts` `StationPrice` gains an optional 6th item.
- QA: no blockers.
  - The dashboard, `forecast.json`, `history.json` and all station files are byte-identical to before.
  - `stations.json` differs only by index 5. It's +15 KB raw and +6 KB gzipped.
  - The installed app reads tuples by index, so it ignores the extra item.
  - A forced failure leaves 5-item tuples and exits 0.

## 2026-10-21 — Widget: scrollable station list and per-widget fuel chip (OTA to 0.3.0)

### Added
- **Scrollable station list** in the medium widget (the library's `ListWidget`). It shows every pinned station (up to 10), and up to 10 in Nearest and Cheapest.
  - Android widgets can't animate or auto-scroll, so the list scrolls by finger.
  - The header and the mode row stay fixed above it.
- Station taps in the list go through the list's shared fill-in intent, not the per-area timestamp PendingIntent, so they avoid the library's tap-collision issue. Nothing tappable is nested inside an item.
- **Fuel chip** ("U91 ▾") on both sizes. Tapping cycles U91 → E10 → P98 → Diesel for that widget only.
  - Stored per widget under kv `widget.fuel.<id>`, and cleared when the widget is removed or set back to the app's fuel.
  - The verdict, rise date, median gaps, rows, messages and default mode all follow the widget's fuel.
  - The header says "No outlook for {fuel}" when the forecast has no row for it.

### QA audit: 1 blocker, fixed; re-verified safe to ship
- **Blocker:** on a short widget (landscape minimum height, large fonts) the list could measure 0 dp high. The library's native "ListWidget width and height must be > 0" exception, or a zero-height item bitmap, would then blank the widget after JS had finished.
- **Fix:**
  - Header and row text no longer scale with the system font.
  - The fixed block above the list is budgeted from the styles: compact 80 dp (measures 78), regular 112 (measures 108), caption +18.
  - The list gets a numeric height of min(room, rows × 28) and is drawn only when that is ≥ 28 dp. Otherwise one static station row is shown.
  - A short list leaves the space below it tappable ("open Today").
- Render tests cover heights 0–220 dp for every mode, fuel and data state. 188 tests in total.

### Device checks
- Landscape at the minimum size with a large display size: check that the fallback row shows.
- Station taps from the list on Android 14+.
- Chip and tab taps after many redraws (library issue #154 still applies to areas outside the list).

## 2026-10-21 — Widget: Pinned · Nearest · Cheapest (OTA to 0.3.0)

### Added
- The medium widget has a tappable mode row: **Pinned · Nearest · Cheapest**.
  - Each placed widget keeps its own mode, stored under kv `widget.mode.<widgetId>` and cleared when the widget is removed.
  - Pinned shows your pins in pin order.
  - Nearest shows fresh stations (≤7 days) within the radius, closest first, with the distance.
  - Cheapest shows fresh stations within the radius, cheapest first, with the gap to the median.
  - All modes respect the members-only setting.
- Default mode: Pinned when at least one pin has a price for your fuel, otherwise Cheapest. Existing widgets therefore behave as before until you tap a tab.
- How a tab tap works: the custom click action `MODE` runs the headless task, which saves the mode and redraws that widget from the cache, fetching only if there's no cache. The in-app refresh draws each widget in its own mode.
- At the compact 110 dp size the header is one line ("as of" joins the headline) and the tab labels don't scale with system font size.
- New `src/widget/model.ts`. Tests: mode logic, every mode built through the library's tree builder, and a handler test (`widget-handler.test.ts`). 110 tests in total.

### QA audit: no blockers; 4 should-fix items fixed
- A tap draws the tapped mode even if saving it fails.
- A tap on a widget with no cache now loads data.
- The default no longer strands users whose pins don't sell their fuel.
- Handler tests added.

### Risks (device)
- Up to 7 tap areas per widget. The library gives each tap PendingIntent a millisecond-timestamp request code with `FLAG_CANCEL_CURRENT` (`RNWidget.java:208-213`), so two areas created in the same millisecond can cancel one another. Issue #154 (taps stop working after redraws) also applies.
- If any tab or row stops responding, the fix is a native patch (unique request codes / PR #161), which needs a new APK (0.4.0).
- `app.json`'s BowserMedium picker description is out of date; update it at the next native build.

## 2026-10-21 — Fix: blank home-screen widget (OTA to 0.3.0)

On a device the widget was transparent and only opened the app when tapped.

### Cause
- `app.json` has `experiments.reactCompiler: true`. The React Compiler rewrote the widget components (`src/widget/widgets.tsx`) to use React's memo-cache hook.
- `react-native-android-widget` builds widgets by calling components as plain functions outside React. The hook therefore threw "Invalid hook call", the headless task failed before its first draw, and the in-app refresh failed silently too.
- Web, jest and `expo export` don't run that code path, so the earlier checks couldn't catch it.

### Fixed
- `'use no memo'` in `src/widget/widgets.tsx`, which is the library's documented opt-out.
- The widget task always draws: from the cache if a fetch throws, otherwise the "Open Bowser" prompt. It no longer leaves a never-drawn widget transparent.
- Render and refresh failures are now logged with `console.error`, so they show in `adb logcat`.
- Regression test `src/lib/__tests__/widget-render.test.ts` compiles `widgets.tsx` the way Metro does with the React Compiler and asserts no compiler runtime. It also builds both widgets through the library's `buildWidgetTree`. The test fails if the directive is removed.
- Jest maps `@/assets/*` to `assets/`, matching `tsconfig`.

QA audited, with no blockers. Shipped as an OTA update on channel `preview` (JS only; runtime 0.3.0). Testers open Bowser, close it fully and reopen it, and the widget then redraws. Any new widget component file needs `'use no memo'` too.

## 2026-10-21 — Bowser 0.3.0: rebrand, pinned stations, filters, directions, station page, Android widget

Plan and specs: `docs/BOWSER_PLAN.md`. Brand: `docs/BRAND.md`. Ships together with the v0.2 redesign below as one commit. **Needs a new APK** (native widget code, new launcher name and icon); `version` 0.1.0 → 0.3.0, so 0.1.0 installs don't get it over the air.

### Rebrand
- The app is now **Bowser**, with no subtitle. Changed: launcher name, icon, adaptive and monochrome icons, splash (higher resolution, shown larger), favicon, the wordmark on Today, the About block in More, the widget, `app/README.md` and `docs/TESTING.md`. iOS now uses `icon.png` (the unused `assets/expo.icon` is removed).
- Unchanged on purpose: Android package, iOS bundle id, slug, EAS project, URL scheme `fuelforecast`, repo and API URLs, and the web dashboard (owned by the Claude task).
- Logo: a "B" that is also a petrol bowser (concept B of 3, `docs/brand/concepts.png`). Sources in `app/assets/brand/`, component `components/brand.tsx`.

### Added
- **Pinned stations** (`lib/pins.ts`, up to 10, kept on the phone). They appear in "Your stations" on Today and in a Pinned group at the top of Stations. A pinned station shows "No U91 here" or "Not in today's prices" when it has no price.
- **Filters sheet** (`components/filter-sheet.tsx`, `lib/filters.ts`) covers sort, radius, brands (with search), when to fill, max price, members-only, old prices, and pinned only. The settings persist and Reset clears them.
- **One-tap Directions** on every row and on the station page (`lib/directions.ts`): Google Maps navigation on Android, Apple Maps on iOS, and the web URL as a fallback.
- **Station page** `/station/[id]` (`app/station/[id].tsx`, `components/ticker-chart.tsx`, `lib/station.ts`): a ticker-style price block, a chart (1W–1Y) with the Sydney median and a dotted 14-day forecast with a likely-range band, range stats, the station's own forecast, and how the station behaves. Tapping a station row opens it. Also opens from `fuelforecast://station/<id>`.
- **Android home-screen widget** (`src/widget/`, `react-native-android-widget` 0.23.0). The small size shows the verdict and rise date. The medium size adds pinned stations, or the cheapest near your area. Refreshes every 4 h and whenever the app's data, pins or settings change. The app entry is now `app/index.ts`.
- **API: `api/v1/station/{id}.json`** for each station (`sydney/pipeline/station_api.py`): 400 days of daily prices, the behaviour profile and a station forecast. `stations.json` gains `id` (the NSW station code). The schema stays 1 (additive). If station files fail, only they are skipped; the export still publishes and adds a `meta.warnings` entry.
- Routing: a root Stack with a `(tabs)` group, so pushed screens sit over the tabs.

### Changed
- `export_api.py` adds the ids and calls `station_api`. `build.py`, the dashboard, `forecast.json` and `history.json` are byte-identical to before (QA checked). Export time goes from about 1.4 s to 8 s, and the Pages artifact from 1.5 MB to 11 MB.
- The persisted query cache key is now `schema-1-ids`, so old cached station lists without ids are dropped.
- `app.json`: `expo-build-properties` with `enableMinifyInReleaseBuilds: false`. The widget library has an open release crash under R8 (issue #159). Keep rules are included for when we turn minify back on.
- More shows pipeline warnings in plain English.

### QA audit (independent QA agent): 1 blocker and 8 should-fix items, all fixed
- Blocker: rows from a `stations.json` without ids made every row look pinned and opened `/station/undefined`. Fixed in three ways:
  - id-less rows have no pin and don't navigate;
  - `togglePin` ignores empty ids;
  - the cache key above discards old cached lists.
  The release order below still applies.
- The widget no longer reuses yesterday's data from a backgrounded app. Its settings are normalised and its cache is written asynchronously.
- The station page uses the same "Likely to rise" / "Jump possible" wording rule as Today.
- Tap targets in the filters UI are now 44 dp. Selected brands stay visible after a fuel change. Pinned rows with no price no longer count in the header.
- Splash re-exported at 684×639. The tester guide is updated.
- Nice-to-haves done:
  - the chart takes the touch only on a sideways drag, so the page scrolls;
  - deep-link ids are validated;
  - station queries are kept for 6 h;
  - the `station_api` import is fail-soft;
  - a price unchanged in the monthly history is carried forward up to 180 days.
- Remaining gaps in station history are genuine (new or rebranded station codes, or a fuel the station stopped selling).

### Released (2026-10-21)
- Pushed `2957ac5`. Daily workflow run 39538872516 passed: 866/866 stations have `id`, the `station/` files are live, and there are no warnings.
- Preview APK 0.3.0 is EAS build `69314a1c` (install page: https://expo.dev/accounts/nathann97/projects/fuel-forecast/builds/69314a1c-e1ff-4421-9f09-a208bb7a5ff0).

### Release order (must follow)
1. Push to `main`, then run the daily workflow (`workflow_dispatch`) and confirm the live `stations.json` has `id` and `station/<id>.json` loads.
2. Only then build the 0.3.0 preview APK (`npx eas-cli@latest build -p android --profile preview`) and share it.

### Verified
- `tsc`, `expo lint`, `jest` 73/73, `expo-doctor` 20/20, and `expo export` for Android and web all pass.
- Prebuild (scratch copy) shows the widget receivers labelled Bowser, the provider XML and the keep rules.
- An integrated web preview against the scratch API covered Today (wordmark and pins), Stations, the filters sheet, and the station page in light and dark.
- **Not yet on a device:** widget placement, refresh and taps, the release APK launching, chart scrubbing, and the directions intent.

## 2026-10-21 — App v0.2 redesign (UX/UI), JS only

Product-design review and redesign of the app; rationale and before/after in `docs/DESIGN.md`. Pipeline, API, verdict rule and station advice unchanged; everything new is derived on the device.

### Changed
- Tabs are now Today · Stations · Trends · More (`history.tsx` → `trends.tsx`, `about.tsx` → `more.tsx`).
- **Today**: decision hero coloured by tone (act / wait / calm) with the shared verdict headline, the Sydney "likely to rise from" date, the saving in dollars for the user's tank, and a 14-day sparkline with the 80% range (replaces the four forecast tiles and the jump-risk tile). Adds the 3 cheapest fresh stations near the saved area (or a one-tap area setup). The "why" text and the stats are in a collapsed section.
- **Stations**: remembered area (GPS or suburb) in a bar at the top; the Sydney rise date shown once; compact rows that expand to show the reason, the saving and Directions (a tap no longer opens Maps straight away); chip filters; prices older than 7 days hidden by default; paging of 30, which resets when any filter changes.
- **Trends**: chart, three cycle insights, cheapest brands; other facts and the chart notes collapsed.
- **More**: settings (fuel, tank size, area, members-only sites), a one-line accuracy summary with the table collapsed, model card collapsed, data freshness, sources.
- Visual system: decision-tone tokens in `constants/theme.ts`, tabular figures instead of monospace, no dark "board" in light mode. The fuel switch is a header chip with a bottom sheet.

### Added
- `lib/outlook.ts`: port of `market()` in `sydney/pipeline/build.py` (the rise day) plus the headline and saving copy. Checked against the 21 Oct data: U91 Sat 24 Oct, E10 Fri 23 Oct, P98 Tue 27 Oct, diesel none, identical to the station advice.
- `components/outlook-chart.tsx`, `components/station-row.tsx`, `components/area-picker.tsx`, `hooks/use-area.ts`, `lib/location.ts`.
- Settings `tankL` (50), `home` (remembered area), `showStale` (false); v0.1 settings merge with the defaults.
- Tests for the path interpolation, the rise day, the headline/deadline rules and the tank saving (14 tests in total).

### QA audit (independent QA agent) — no blockers; fixes applied
- The hero could show a firm rise deadline under a "Wait" or "No rush" verdict (the jump-hazard rule fires from p_jump7 ≈ 0.13; the verdict only from 0.35). The deadline now appears only for "act"; otherwise a softer "some chance of a jump from …" line. A "No rush" verdict with a slow +3c-or-more drift no longer says prices stay flat.
- A GPS area is now refreshed when the app returns to the foreground, and falls back to a fresh fix when there is no recent one.
- `Screen` is wrapped in a `KeyboardAvoidingView` (Android SDK 58 is edge-to-edge), so the suburb search on Today isn't hidden behind the keyboard. **Verify on a device.**
- TalkBack: only the station header toggles, and its details are separate elements. The fuel sheet has a labelled close button and its options are reachable.
- Paging resets on any filter change; the area editor in More has Cancel and a loading state.
- Not changed: the "Shop around" insight still assumes a 50 L tank (dashboard parity).

### Release notes
- Not shipped on its own: it is bundled into Bowser 0.3.0 above (new APK).

## 2026-10-21 — Phase 4: tester distribution (APK + OTA updates, Expo Go)

### Added
- EAS project `@nathann97/fuel-forecast` (ID `29af590d-…`), linked in `app/app.json` (`owner`, `extra.eas.projectId`, `updates.url`).
- `expo-updates` with `runtimeVersion: { policy: "appVersion" }` (runtime = `version`, 0.1.0).
- `app/eas.json`: `preview` profile builds an internal-distribution APK on channel `preview`; `production` on channel `production`.
- First preview APK built in ~25 min incl. free-tier queue (107 MB universal APK; Android keystore generated and stored by EAS) and first update published to channel `preview` (group `85a68db2-…`).
- `docs/TESTING.md`: tester guide (APK install, Expo Go live session) and owner commands.
- `.easignore` at the repo root so EAS uploads only `app/` (it replaces every `.gitignore`, so secret and build patterns are repeated in it).

### Changed
- Removed duplicated location permissions from `app/app.json` (the `expo-location` plugin adds them).

### QA audit — fixes applied before commit
- Expo Go cannot load the published update: Expo Go's runtime is `exposdk:58.0.0`, ours is `0.1.0`. Expo Go is documented as a live `npx expo start --tunnel` session instead; the APK is the main tester route.
- Updates download on one launch and apply on the next cold start (guide corrected).
- `version` bumps cut existing APKs off from updates; guide says bump only with a new APK for native changes.

### Learnings
- `eas update --non-interactive` needs `--environment`.
- In a repo where the app is a subfolder, EAS archives the whole git repo (first upload 53 MB, mostly pipeline data) unless a root `.easignore` exists.
- On Android, Expo Go needs no sign-in; the Play Store copy can lag a new SDK, so testers use https://expo.dev/go.

## 2026-10-21 — Phase 3: Android POC app (Expo SDK 58)

### Added
- `app/` — Expo / React Native (TypeScript) app reading the static API; four native tabs:
  - **Today**: verdict per fuel, the "why" text, 1/3/7/14-day outlook with 80% ranges, 7-day jump risk.
  - **Stations**: cheapest stations today; GPS "near me" or suburb/postcode search with suggestions, 2/5/10/20 km radius, cheapest/nearest sort, members-only toggle, per-station "when to fill" advice, tap for Google Maps directions.
  - **History**: SVG chart (median, cheapest-to-dearest band, wholesale TGP, forecast fan; 3M/1Y/3Y/All; drag to inspect), cycle insights, brand premiums.
  - **About**: model card, backtest table, data freshness incl. `meta.warnings`, sources, link to the web dashboard.
- Offline cache (TanStack Query persisted to `expo-sqlite/kv-store`, 2 days), stale-data banner, pull-to-refresh, persisted settings (fuel, radius, sort, members).
- `src/lib/copy.ts`, `geo.ts`, `chart.ts` — dashboard logic and wording ported from `template.html`; 10 jest tests (`src/lib/__tests__`).
- `app/eas.json` (preview profile builds an internal-distribution APK), `.github/workflows/app-ci.yml` (typecheck, lint, test, expo-doctor on changes to `app/`).
- Node 22 LTS installed to `~/.local/node` (PATH line added to `~/.zshrc`).

### QA audit (independent QA agent) — no blockers; fixes applied before commit
- Dashboard parity confirmed line by line (verdict, why text, horizon/jump thresholds, insights, backtest table, freshness limits, suburb search, advice colours, sort and defaults).
- Added a root `ErrorBoundary`; stats/ctx fields the pipeline can emit as null are typed nullable and render "–" instead of crashing (new test).
- `sydneyToday()` built from `formatToParts` (device ICU formats for en-CA vary on Android).
- Chart paths memoised per data/width so drag-to-inspect doesn't rebuild ~2,850-point paths on every move; tooltip logic simplified (it was blocking the React Compiler).
- Narrow-screen overflow on Today fixed (shrinkable text, wrapping rows).
- Stations: location has a 15 s timeout; radius/sort only shown once a location or suburb is set; advice colour falls back to neutral; handler renamed.
- Smaller: an undefined network state no longer counts as offline; stations tab icon is a list rather than an EV plug; Costco note restored on brand premiums; a11y roles on retry and chart; removed unused template packages (`@expo/ui`, `expo-device`, `expo-glass-effect`, `expo-image`, `expo-web-browser`), stale `reset-project` script, Expo-blue splash colour.
- Not committed: `app/.claude/settings.json` from the Expo template (enables an Expo plugin for Claude in this repo — owner's call).
- Open: not yet run on a physical Android device; chart scrubbing can yield to vertical scroll on Android.

### Verified
- `tsc --noEmit`, `expo lint`, `jest` (11/11), `expo-doctor` (20/20), `expo export --platform android` (3.5 MB Hermes bundle).
- Web preview rendered all four tabs with live API data in headless Chrome at phone width.

### Learnings
- SDK 58: NativeTabs import is `expo-router/native-tabs`; Android tab icons can use Material Symbols via `md="..."` with no image assets.
- TypeScript 6 no longer auto-loads global `@types/*`; tests import `describe/it/expect` from `@jest/globals`.
- `npx expo install <pkg> -- --save-dev` put jest packages in `dependencies`; moved to `devDependencies` by hand.
- `expo-sqlite/kv-store` on web needs cross-origin isolation headers, so the browser preview uses a `storage.web.ts` localStorage shim.
- Headless Chrome enforces a ~500 px minimum layout width, so 412 px screenshots look clipped; capture at 500 px.

## 2026-10-21 — Phase 1 & 2: headless pipeline in GitHub Actions + static app API

Goal: run the daily forecast without the Chrome-driven Claude task and publish JSON for the upcoming Android (Expo) app, **while keeping the existing Claude-task flow and dashboard working unchanged**.

### Added
- `sydney/pipeline/fetch.py` — Python port of the four Chrome pulls (`pull_nsw.js`, `pull_fred.js`, `find_aip.js`, `pull_history.js`). Writes the same files into the inbox so `run_daily.sh` / `update.py` consume them unchanged. NSW snapshot is required (exit 1); FRED, AIP and monthly history are best-effort. Reads `NSW_API_KEY` / `NSW_API_SECRET` from env, falling back to `credentials.py`.
- `sydney/pipeline/export_api.py` — runs `build.py` unchanged and writes `api/v1/{meta,forecast,stations,history}.json` plus the dashboard as `index.html`. Adds `verdict` per fuel (port of `verdict()` in `template.html`) and suburb centroids for radius search. Refuses to publish stale or broken output.
- `.github/workflows/daily.yml` — daily at 19:30 UTC (06:30 AEDT / 05:30 AEST) plus manual trigger. Code from `main`; state (`store/`, `archive/`) on a separate `data` branch, seeded from `main` on first run; output deployed to GitHub Pages. Backtest on the first Monday of the month.
- `CHANGELOG.md`, `docs/HANDOFF.md` (session handoff / working notes).

### Changed
- `sydney/README.md` — new "Headless run (GitHub Actions) and app API" section.
- `sydney/.gitignore` — ignore `out/site/` (local API export).

### Unchanged by design
- The Claude scheduled task, Chrome pull scripts, `run_daily.sh`, `update.py`, `model.py`, `build.py`, `template.html` and `main`'s `store/` are untouched by the new path.

### Verified
- `fetch.py` against live sources: NSW 10,585 prices, AIP workbook, FRED both series, data.nsw catalogue.
- History port vs the Chrome-produced `syd_events_202609.csv`: 48,455 / 48,469 rows identical; 66 differ by one minute (Excel time rounding) — no effect on daily aggregates or station profiles.
- Full dry run on a scratch copy: `run_daily.sh` + `export_api.py` in ~16 s; forecast 24 KB, stations 471 KB (50 KB gzipped, 866 stations), history 233 KB.

### QA audit (independent QA agent) — no blockers; fixes applied before commit
- `export_api.py`: `--allow-stale` was silently ignored (argv replaced before the check) — flag now read first.
- `daily.yml`: a failed model/export step discarded that day's state, and live snapshots can't be re-fetched → state is now saved whenever the fetch succeeded; Pages still deploys only on full success.
- `fetch.py`: Excel serial times were truncated (wrong minute in ~44% of whole-minute values) → rounded to the second.
- `fetch.py`: an HTML block/challenge page from FRED or AIP returned with HTTP 200 would crash `update.py` → bodies validated (`observation_date` header / xlsx `PK` signature) and treated as a soft failure.
- `export_api.py`: added `meta.warnings` when TGP is >10 days or FRED >21 days old (forward-filled inputs).
- Smaller: NSW request headers rebuilt per retry; no sleep after the final retry; clear error when credentials are missing; month files under 10k rows are skipped; sanity checks run before the verdict; explicit `ls-remote` check for the `data` branch; schedule re-enabled each run (60-day inactivity rule).
- Seed freshness: the owner's pending pipeline edits and store/archive/events were committed alongside, so the `data` branch seeds from current state (the workflow depends on `station_profile.py` and the updated `build.py`).
- Not changed: the public `data` branch republishes station-level FuelCheck snapshots — check API terms before any public launch.

### Go-live
- Pushed to `main`; repo secrets `NSW_API_KEY` / `NSW_API_SECRET` set; Pages enabled (GitHub Actions source).
- First run (manual) passed every step in 94 s: NSW 10,583 prices, FRED, AIP and the history check all worked from the GitHub runner; `data` branch seeded (`data: 2026-10-21`).
- Live at `https://nathann2997.github.io/FuelForecast/` (dashboard) and `/api/v1/` — served gzipped from the Sydney CDN edge with CORS `*` and a 10-minute cache: forecast 7 KB, stations 54 KB, history 42 KB over the wire.

### Learnings
- Pushing a workflow file needs the `workflow` OAuth scope on the `gh` token (`gh auth refresh -h github.com -s workflow`).
- The Chrome dependency was never needed: every source works from a plain HTTP client.
- FRED's `fredgraph.csv` rejects requests with a spoofed browser User-Agent (connection dropped) but accepts plain ones. AIP accepts the browser UA.
- `forecast.json` reported `no cycle memory (daily history has a gap)` because the Claude task missed 17–18 Oct; a daily Actions cron removes that gap source.
- Remote `main` was still at the initial commit; local pipeline changes (incl. `station_profile.py`) had not been pushed by the Claude task.
