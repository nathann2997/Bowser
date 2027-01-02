# App store optimisation: Bowser on Google Play

Audit of 2026-12-16: why Bowser isn't found on Play, what the fuel apps it competes with do, and what to change. The listing text to paste is in `docs/PLAY_STORE.md` → Store listing → Next listing. Web search is in `docs/SEO.md`; the launch plan is in `docs/LAUNCH.md`.

**The new listing went live on 2026-12-17** (the owner published it; checked signed out the same day). What's live and what's left is under the table in §1; the first ranking change is in §2 → After the new listing.

**Method.** Signed-out reads of Play's Australian store (`hl=en_AU&gl=AU`): Bowser's listing and Data safety page, Play search for 21 queries (plus 5 more kept for the 2026-12-17 recheck in §2), and the listings of 26 fuel apps (the 20 that matter are in §3). Search Console (checkbowser.app, 16 Sep–14 Dec) shows which words Australians use for fuel searches on the web. Play's own search-term volumes are only in Play Console (Statistics → acquisition by search term), which this audit couldn't read. Rerun the checks every month or so (§7).

## 1. What to do, in order

| # | Who | What | Why |
|---|---|---|---|
| 1 | Owner, Play Console | **Fix the Data safety form**: it says "No data collected", but the app collects usage, crash reports and an install ID (PostHog, Expo, the Maps SDK). Steps: `docs/PLAY_STORE.md` → Data safety | A form that understates collection breaks Play's User Data policy, and Play can remove the listing for it. Nothing else here matters if that happens |
| 2 | Owner, Play Console (title decided 2026-12-16) | **Title** `Bowser: Fuel Prices & Forecast`, **short description** and **full description** from `docs/PLAY_STORE.md` | On 16 Dec, Bowser appeared in no fuel search on Play (§2). The title is the field Play weighs most, and it was 6 of 30 characters on 16 Dec |
| 3 | Owner, Play Console | **Developer name** `bowser` → `Check Bowser`. Make the developer account's public contact email checkbowser@gmail.com | The lower-case name sits under the title on every result. "Check Bowser" matches the site and sets Bowser apart from the other "Bowser" fuel apps (§3). On 16 Dec the developer section showed a personal address |
| 4 | Owner, on a phone | **New screenshots**, captioned (§4), framed with `docs/play/screenshot-frames.html` | The current 7 are uncaptioned, under 1080 px, and two are dense tables. Most fuel apps past 10K installs show 8 or more, most of them captioned |
| 5 | Done in code (this branch) | **More → About → "Rate Bowser on Google Play"** (Play installs only), and the savings share now ends with checkbowser.app | No ratings yet. Ratings decide ranking and whether people install. A shared saving with no link sent friends to search a name several fuel apps share |
| 6 | Next native version (a session) | **Play's in-app review card** (`expo-store-review`, §5) | It's the main way apps get ratings, but it's a native module, so it waits for the next `version` bump |
| 7 | Owner, later | Promo video, custom listing for Canberra, tags (§6) | Smaller gains; the video is the biggest of them |

**Status, checked on the public listing 2026-12-17:**
- **1. Data safety: live.** Collected: crash logs, diagnostics, app interactions, device or other IDs. Nothing shared, data encrypted in transit, deletion on request. Location isn't listed, which is right: it stays on the phone.
- **2. Listing: live.** The title is `Bowser: Fuel Prices & Forecast`. The short description matches `docs/PLAY_STORE.md`, and the full description matches it character for character (2,883).
- **3. Half live.** "About the developer" now shows checkbowser@gmail.com (it showed a personal address on 16 Dec). The developer name is still `bowser`.
- **4. Screenshots: not yet.** The listing shows the same 7 images as on 16 Dec.
- **5. Live** since 16 Dec (OTA, runtime 1.1.1). **6** waits for the next native version.
- **Tags and the location permissions declaration** don't show on the public listing. Only Play Console can confirm them.

**Rechecked 2026-12-22:**
- **Unchanged:** the developer name is still `bowser`, and the screenshots are still the same 7.
- **Listing:** 10+ downloads, no ratings.
- **Five days in:** see §2 → After the new listing.

**Rechecked 2027-01-02:**
- **Still unchanged:** the developer name is `bowser`, and the 7 screenshots have the same image IDs as on 16 Dec.
- **Listing:** 10+ downloads, no ratings.
- **Search:** Bowser is in 19 of the 26 searches (§2).

Ranking on Play also follows installs, uninstalls and ratings, so the launch plan's lasting links (`docs/LAUNCH.md`) feed this too. The listing work makes sure those visitors find a listing that says what they searched for.

## 2. Where Bowser ranks on Play today

Play search, Australia, signed out, 2026-12-16. Position among the apps returned (Play returns up to 30).

| Query | Bowser | Top 3 |
|---|---|---|
| bowser | **1** | Bowser, then web browsers |
| check bowser | **1** | Bowser, then web browsers |
| bowser fuel | **10** | SA Bowser: Should I Fuel?, Bowser Buddy: Cheap Petrol, FuelRadar |
| fuel prices | – | Petrol Spy Australia, NSW FuelCheck, Fuelio |
| petrol prices | – | Petrol Spy Australia, Fuel & Petrol Prices Australia, NSW FuelCheck |
| fuel / petrol | – | Petrol Spy Australia, NSW FuelCheck, Fuel Map Australia / Petrol Smart |
| cheap fuel | – | Petrol Spy Australia, NSW FuelCheck, Cheap Fuel Near Me |
| fuel price nsw | – | NSW FuelCheck, FuelCheck TAS, Opal Travel |
| fuel prices sydney | – | NSW FuelCheck, Petrol Spy Australia, Fuel Map Australia |
| diesel prices | – | Fuel & Petrol Prices Australia, NSW FuelCheck, Petrol Spy Australia |
| fuel price app | – | Petrol Spy Australia, Fuel Map Australia, NSW FuelCheck |
| fuelcheck | – | NSW FuelCheck, FuelCheck TAS, FuelRadar |
| fuel canberra | – | Petrol Spy Australia, Fuel Map Australia, NSW FuelCheck |
| petrol price forecast | – | Petrol Spy Australia, Fuel Map Australia, Fuel & Petrol Prices Australia |
| fuel price forecast | – | FuelRadar, Cheap Fuel Near Me, Petrol Spy Australia |
| fuel forecast / petrol forecast | – | Fuel Map Australia / Petrol Spy Australia, … |
| petrol cycle | – | Petrol Spy Australia, Petroly, Petrol Smart |
| when to fill up / fill up | – | fuel-log and unrelated apps |

**What this shows.** Bowser's short description has contained "petrol price forecast" word for word since 20 Nov, yet it isn't in the 19 results for that phrase. Apps with 10+ installs that have "forecast" or "price" in their *title* are. Bowser is found only by people who already know its name. Even "bowser fuel" puts two other apps first, because both have "Bowser" and a fuel word in their titles. So the descriptions alone can't fix this: the title has to carry the words.

### After the new listing (2026-12-17, rechecked 2026-12-22 and 2027-01-02)

Same method, rerun signed out on the day the new title and descriptions went live, and again 5 days later. There are 26 queries: the 21 above, with the grouped rows split out, plus checkbowser, petrol price cycle, cheap petrol near me, petrol price app australia and fuel price predictor, all also saved on 16 Dec. "–" means Bowser isn't among the results; on 16 Dec, "checkbowser" returned no apps at all. On 22 Dec, 12 of the searches were run twice, minutes apart. Ranks moved by at most 1. That measures noise within minutes, not from day to day, so a move of 2 or more between dates is likely, not certainly, real. On 2 Jan all 26 were run twice, and again no rank moved by more than 1.

| Query | 16 Dec | 17 Dec | 22 Dec | 2 Jan |
|---|---|---|---|---|
| bowser | 1 | 2 (Samsung Browser first) | 1 | 3 (Super Mario Run, Samsung Browser first) |
| check bowser | 1 | 1 | 2 (1 on the repeat) | 2 |
| checkbowser | – | 1 | 1 | 1 |
| bowser fuel | 10 | **1** (ahead of SA Bowser and Bowser Buddy) | **1** | 1 |
| fuel prices sydney | – | **2** (behind NSW FuelCheck) | **3** (behind NSW FuelCheck, Petrol Spy) | 10 |
| fuel forecast | – | **8** | 17 | 9 |
| petrol price forecast | – | **14** | **14** | 10 |
| fuel price nsw | – | **11** of 15 | 14 of 15 | 11 of 18 |
| fuel price forecast | – | **12** | 21 | 13 |
| petrol price cycle | – | **23** | – | 15 |
| petrol forecast | – | **19** | 17 (16 on the repeat) | 17 (16 on the repeat) |
| fuel prices | – | **23** | – | 19 |
| fuelcheck | – | – | – | 19 of 20 |
| fuel price predictor | – | – | – | 19 |
| diesel prices | – | 30 | – | 24 (23 on the repeat) |
| petrol prices | – | 30 | 29 | 26 |
| petrol price app australia | – | – | – | 27 |
| fuel canberra | – | – | – | 29 |
| petrol cycle | – | – | – | 29 |
| fuel, petrol, cheap fuel, fuel price app, fill up, when to fill up, cheap petrol near me | – | – | – | – |

**17 Dec.** Bowser appeared in 14 of the 26 searches, up from 3: every search with "forecast", "fuel prices sydney" (2) and "fuel price nsw" (11), and lower places for "fuel prices", "petrol price cycle", "petrol prices" and "diesel prices".

**22 Dec.** It is in 11 of 26.
- **Held (within 1):** the four name searches, "fuel prices sydney" (2 to 3), "petrol price forecast" (14) and "petrol prices" (30 to 29).
- **Rose:** "petrol forecast" (19 to 17; 16 on the repeat).
- **Fell:** "fuel forecast" (8 to 17), "fuel price forecast" (12 to 21) and "fuel price nsw" (11 to 14 of 15).
- **Dropped out:** "fuel prices", "diesel prices" and "petrol price cycle".

The likely reading is a common pattern on Play, though one recheck can't prove it. A changed listing is tried high for a few days, then settles where its installs, ratings and the share of visitors who install keep it. Bowser has 10+ installs and no ratings, so the generic searches are unlikely to hold until those grow. The levers are the ratings plan (§5), the new screenshots (§4) and links from elsewhere. 11 of 26 is still well above the 3 before the change. Leave the title and descriptions alone until the 4-week comparison in §7. Changing them now would restart it.

**2 Jan.** It is in 19 of 26, the most so far, with nothing on the listing changed since 17 Dec.
- **Best yet:** "petrol price forecast" 10 (14 on both earlier checks), "petrol prices" 26 (29).
- **Back up after dropping on 22 Dec:** "fuel forecast" 9, "fuel price nsw" 11, "fuel price forecast" 13, "petrol price cycle" 15, "fuel prices" 19, "diesel prices" 24.
- **New:** "fuelcheck", "fuel price predictor", "petrol price app australia", "fuel canberra" and "petrol cycle", all between 19 and 29.
- **Held (within 1):** "check bowser" 2, "checkbowser" 1, "bowser fuel" 1, "petrol forecast" 17.
- **Fell:** "fuel prices sydney" (3 to 10) and "bowser" (1 to 3, behind Super Mario Run, whose villain is called Bowser).
- **Still missing:** "fuel", "petrol", "cheap fuel", "fuel price app", "cheap petrol near me", "fill up" and "when to fill up".

So the 22 Dec dip wasn't where Bowser settled. Play's ranks still move by several places from week to week, and one week's check says little on its own. Most of these places are 10th or lower, which likely get few taps, and installs haven't followed (below). Bold in the table marks the 17 and 22 Dec places discussed at the time.

**Installs, from the app's own analytics (PostHog, 22 Dec).** These are installs whose first open in the foreground was on the `production` channel (Play), leaving out test phones (`internal`) and `background` events, as `docs/ANALYTICS_PLAN.md` says.
- 8 in 10–16 Dec, and 5 in 17–21 Dec: about 1 a day both before and after the change.
- The count misses anyone who turned analytics off, and it counts a reinstall as a new install, since each install gets a random ID. It can't tell Play search from other routes in, and it is too small to show a change yet.
- **The site's Google Play links were followed once from 11 Dec (when they started being counted) to 22 Dec: the dashboard banner, on 14 Dec.**
  - The dashboard's banner and footer send `web.app_link`; the search pages' links send `seo.cta` with `footer-play`, `about-play` or `apps-play`; the share page sends `share_page.get_app`. None of the others fired.
  - The site sends nothing from browsers with Do Not Track or Global Privacy Control on, so this is a floor.
  - Even so, the site isn't what brings these installs.
- No `rate.opened` yet, and no ratings on the listing.

**Installs, 2 Jan (same query).**
- 6 from 17 Dec to 2 Jan, the last on 23 Dec.
- Weekly active Play installs: 22, 20, 15, 16 and 15 for the weeks from 16 Nov to 14 Dec, then 9 (week from 21 Dec) and 7 (28 Dec to 2 Jan, not yet a full week).
- The holidays are the likely reason for the last two weeks, as routines change, but one season can't show it. Weekly actives had already eased from 22 to 15 by the week from 30 Nov, likely as some of the first testers stopped opening it. The first full week of January is the check.
- Still no `rate.opened`. The site's Play links were followed once (the banner, 14 Dec), and nothing since.

Play Console's store listing visitors, conversion rate and acquisition by search term are the real measure (§7). Only the owner can read them.

## 3. Competitors

Listings read 2026-12-16. Installs are Play's buckets. Rating is Play's average with the number of ratings, from the listing's structured data; – means too few to show.

| Title (verbatim) | Installs | Rating | Category | Short description | Shots |
|---|---|---|---|---|---|
| NSW FuelCheck (NSW Government) | 500K+ | 4.7 (49,188) | Travel & Local | Fuel Check - Power to You | 6 + video |
| Petrol Spy Australia | 1M+ | 4.8 (75,059) | Maps & Navigation | Compare fuel prices and search petrol stations! FuelCheck & FuelWatch prices | 9 |
| Fuel Map Australia | 1M+ | 3.4 (13,213) | Travel & Local | Find petrol stations and fuel prices across Australia! Keep track of purchases. | 11 |
| Fuelio: Fuel log & fuel prices | 5M+ | 4.6 (136,363) | Auto & Vehicles | Car management, fuel prices, consumption, expenses, mileage log, GPS tracker | 8 + video |
| Fuel & Petrol Prices Australia | 100K+ | 4.8 (5,207) | Maps & Navigation | Servo map with the cheapest unleaded, diesel & E10 near me. Trip cost calculator | 7 + video |
| RACQ Fuel and Deals | 100K+ | 2.2 (462) | Maps & Navigation | Save on fuel and enjoy easy access to member benefits | 4 |
| FuelRadar: Petrol Prices & Map | 10K+ | 3.4 (67) | Maps & Navigation | Live fuel prices at 8,000+ servos, and a clear call on when to fill up. | 8 |
| Cheap Fuel Near Me | 10K+ | 1.6 (32) | Maps & Navigation | Find cheap fuel near you. AI predicts gas and petrol prices. | 17 |
| Petroly: Fuel Prices Near Me | 10K+ | – | Maps & Navigation | Find the cheapest servo near you with price alerts, a fuel log and trip costs. | 19 + video |
| SA Bowser: Should I Fuel? | 5K+ | 4.5 (82) | Maps & Navigation | Real-time fuel prices for South Australia | 5 |
| Petrol Smart | 5K+ | 4.9 (165) | Maps & Navigation | Find cheap fuel, petrol, diesel & more prices near you. | 12 |
| Fuel Stop: Find Cheap Petrol | 1K+ | – | Maps & Navigation | Compare nearby fuel prices on a fast map and find the cheapest petrol stations. | 15 |
| Petrol Australia | 500+ | 4.8 (11) | Maps & Navigation | Find cheap fuel near you | 8 |
| Fuel Price NSW - Petrol Spy (not Pinecone's) | 500+ | – | Maps & Navigation | Find the cheapest petrol station nearby & Get notified when petrol price drops | 18 |
| PetrolPulse: Fuel Prices | 100+ | 4.5 (6) | Maps & Navigation | Know when to fill up — free petrol price forecasts and the cheapest stations. | 5 + video |
| FuelFairy: Cheap Fuel Prices | 10+ | – | Maps & Navigation | Official fuel prices, every state. The cheapest servo near you or on your route. | 21 + video |
| PetrolCast: Petrol Price Today | 10+ | – | Auto & Vehicles | Petrol, diesel & LPG prices today in 120+ countries, with history and forecasts | 15 + video |
| FuelWise: Petrol Prices in AU | 10+ | – | Maps & Navigation | Live petrol prices, fuel map, and price predictions across all of Australia. | 4 |
| Fuel Signal - Price Forecast | 10+ | – | News & Magazines | Fuel price outlooks, oil market trends and the news behind your next fill-up. | 3 + video |
| Bowser Buddy: Cheap Petrol (updated 7 Dec) | 1+ | – | Maps & Navigation | Find the cheapest petrol and diesel near you, on a map or in a list. | 6 |
| **Bowser** | 10+ | – | Maps & Navigation | Sydney petrol price forecast: fill now or wait? Cheapest fuel in NSW and ACT. | 7 |

**Patterns.**
- **Titles carry search words.** Every app past a few hundred installs has "fuel", "petrol" or "prices" in its title, usually after its name. The words they repeat are fuel, petrol, prices, cheap or cheapest, near me or near you, servo, diesel and E10. "NSW" and "Australia" appear where the coverage fits.
- **"When to fill up" is no longer Bowser's alone.** FuelRadar ("a clear call on when to fill up"), PetrolPulse ("Know when to fill up"), Cheap Fuel Near Me ("AI predicts"), Petrol Smart, Petrolmate, FuelWise, PetrolCast and Fuel Signal all claim a forecast. PetrolPulse also publishes a track record ("WE PUBLISH OUR TRACK RECORD"; since April 2026, scored leniently: `docs/SEO.md`). What Bowser still has to itself: a forecast **tested back to 2021** with **every live call logged and scored in public**, depth on Sydney's cycle, and Sydney by name. No competitor's title or short description says "Sydney", and no Australian app has "forecast" in its title (only Fuel Signal, a global app). The new description leads with "cheapest near you" (what most people search for), then the call, then the record.
- **Name collision on Android.** "SA Bowser: Should I Fuel?" (South Australia, 5K+, also a should-I-fill-up app), "Bowser Watch WA" (Western Australia, 100K+) and "Bowser Buddy: Cheap Petrol" (1+ installs, updated 7 Dec) are all on Play. The iPhone-only "BOWSER Fuel Intelligence" (subtitle "Know when and where to fill up", no Android version; CHANGELOG 2026-12-08) is on the App Store. A bare "Bowser" title is the hardest of them for a searcher to tell apart. A "Check Bowser" developer name and a descriptive title fix that.
- **Screenshots and video.** Six of the 9 apps past 10K installs show 8 or more screenshots (up to 19), and 8 of the 20 apps have a video. Most use captioned frames: a short headline over the phone, on the brand colour. PetrolPulse's first is "Fill up today, or wait?" and FuelRadar's "Fill up now or wait?", so Bowser's first caption uses the site's own question instead (§4). Bowser's 7 are raw.
- **Category.** 15 of the 20 are in Maps & Navigation. Staying there keeps Bowser in the "similar apps" group that fuel searchers browse.

## 4. Screenshots

Play shows the first 3–4 screenshots in search results and on the listing before anyone scrolls, so the order matters. Capture each one on a phone running the Play build, in portrait, at the phone's full resolution (1080 px wide or more). Use a neutral area such as Parramatta rather than the owner's own suburb, and a tester's or demo fills rather than the owner's. Then frame them with `docs/play/screenshot-frames.html` (open the file in a browser and pick the images in order; the captions below are prefilled). Upload 8.

| # | Screen to capture | Caption | Notes |
|---|---|---|---|
| 1 | Today, U91, a clear "Fill up today" or "Wait" call with the tank saving | Should you fill up today? | The site's title since 20 Nov, and Google's top suggestion (`docs/SEO.md`). PetrolPulse already uses "Fill up today, or wait?". The current shot 1 is right; retake it at full size |
| 2 | Stations map, U91, the "Cheapest in view" bar showing | Cheapest fuel near you | The thing most fuel searchers want |
| 3 | Stations list with a docket discount added, sorted by price | Ranked by what you pay | A feature the old description didn't mention |
| 4 | The rise alert ("Fill up before …" or "… may rise …") on the notification shade over Today | Know before prices jump | |
| 5 | A home screen with the widget | Your call on the home screen | No widget shot today |
| 6 | Track record, U91 | Every call scored in public | U91, the fuel most people buy, not P98 |
| 7 | A station page: price history and 7-day forecast | Every station's price history | |
| 8 | Trends, U91, the cycle card showing | Where Sydney is in the cycle | Not Premium diesel: its chart carries a "no Sydney history of its own" note |

**Caption rules.** Thirty characters or fewer, sentence case, and Australian spelling. No prices or percentages (they date), and nothing Play's metadata policy bars ("free", "best", "#1", "download now", rankings, awards). Captions describe a screen. They are not a tagline after the name, so BRAND.md's no-tagline rule still holds. The frame uses the brand's charcoal and amber (BRAND.md), never the tone colours.

**Feature graphic.** Keep `docs/play/feature-graphic.jpg`. Play shows it mainly above a promo video and in featured spots.

## 5. Ratings and reviews

- **In the app now (this branch, JS only, reaches Play installs by OTA):** More → About → "Rate Bowser on Google Play". It is shown only on Play installs (channel `production`), because Play only accepts ratings from people who installed from Play. It opens the listing and sends `rate.opened` (`docs/ANALYTICS_PLAN.md`). This only reaches Play phones if production is on 1.1.1 or later, which hasn't been checked yet (`docs/HANDOFF.md`).
- **Next native version: Play's in-app review card** (`expo-store-review`, a native module, so it needs a `version` bump and a build). Ask once, at a good moment: after a scored call that went the user's way (`track.tsx`), or when the savings total first passes $5. Only ask after Bowser has been opened on 5 or more days, and never in the first week. Show Play's card straight away: Google's rules bar asking "do you like Bowser?" first, or sending only happy people to Play. Play decides itself whether to show the card, and rations it. Keep the More link as the way to rate any time.
- **Reply to every review** in Play Console → Ratings and reviews, within a few days. Replies show on the listing, and an answered complaint often becomes a better rating.
- **Never** offer anything for a rating, and never ask for "5 stars" (Play policy).

## 6. Smaller levers

- **Promo video** (a YouTube link in the listing): 20–30 seconds of screen recording. Today's call, then the map, then a widget. Eight of the 20 competitors have one, and it plays at the top of the listing.
- **Custom store listing for Canberra** (Play Console → Store presence → Custom store listings, by URL): the same listing with "Cheapest fuel in Canberra & Queanbeyan" first and no Sydney forecast up top. Link it from the r/canberra posts and the Canberra page (`docs/MARKETING_NSW_ACT.md`).
- **Tags:** pick up to 5 of Play's fuel, gas-station and navigation tags (Store settings → App tags).
- **Store listing experiments** (Play's A/B tests): not yet. They need a few hundred listing visitors a week to say anything. Try one once traffic is there, starting with the short description.
- **"What's new"** is written in Play Console with each release, and Play doesn't use it for search. Keep it to what changed for users.

## 7. Measuring and rechecking

- **Play Console → Statistics / Store performance:** store listing visitors, conversion rate, and acquisition by search term once Play has enough of them. The new title went live on 2026-12-17. From about 14 January 2027, compare the 4 weeks after it with the 4 weeks before.
- **Ratings:** the count and average in Play Console, against `rate.opened` in PostHog.
- **Rankings:** rerun §2's searches every month or so: `https://play.google.com/store/search?q=<query>&c=apps&hl=en_AU&gl=AU` signed out. Read the order of `details?id=` links in the page source; `com.nathann2997.fuelforecast` is Bowser.
- **Competitors:** recheck §3 every three months, with the app comparison page (`docs/SEO.md`, `APPS_CHECKED`).
