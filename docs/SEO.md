# Search plan: checkbowser.app

How Bowser gets found on Google, what was built for it (2026-11-17), and what the owner still has to do. The code is `sydney/pipeline/seo_pages.py`; it runs inside `export_api.py` on every pipeline run.

## The goal
Rank for the fuel searches Sydney and NSW drivers make, bring that traffic to checkbowser.app, and later earn from it with AdSense. Traffic first: AdSense needs a site with real content and visitors before it approves, and pays in proportion to page views.

## Where Bowser can win
The big names (FuelCheck itself, PetrolSpy, MotorMouth, NRMA, the 7-Eleven app) all answer "where is it cheap right now". Nobody answers "should I fill up today or wait" with a tested forecast. So the plan has two halves:
1. **Match them on coverage:** a page for every suburb, station, fuel and brand, so Bowser is a candidate for every local price search.
2. **Beat them on the forecast:** every page carries the fill-or-wait call, and two guides own the forecast and price-cycle searches outright.

## Keyword map
One page per search intent, so pages don't compete with each other. Volumes are judgement, not measured: confirm them in Search Console once data arrives, and in Google Keyword Planner before spending effort on a new group.

| Searches | Page | Why Bowser can rank |
|---|---|---|
| bowser, check bowser, bowser fuel app; should I fill up today, fill up now or wait | `/` (dashboard) | Brand, and the question the dashboard answers. Title since 2026-11-20: "Should you fill up today? Sydney fuel prices \| Bowser" (PetrolPulse builds its title on the same phrase). |
| nsw fuel prices, sydney petrol prices, fuel price sydney, nsw fuel price check, cheapest petrol sydney, petrol prices near me | `/fuel-prices/` | Today's median, the 15 cheapest, every suburb linked. Title since 2026-11-26: "Sydney, NSW & ACT fuel price check: cheapest petrol today", because "fuel price sydney" (the top query) was going to `/brands/`. |
| petrol prices {suburb}, cheapest fuel {suburb}, {suburb} fuel prices | `/fuel-prices/{suburb}-{postcode}/` (384 today) | Long tail. Low competition per suburb, large in total. The main traffic source. |
| {station name} fuel price, 7-eleven parramatta petrol price | `/station/{name}-{id}/` (864 today) | Very long tail; price history and a per-station forecast nobody else has. |
| newcastle fuel prices, central coast petrol prices, wollongong fuel prices, canberra petrol prices | `/fuel-prices/{region}/` (23) | Median, 20 cheapest, the gap to Sydney, every suburb in the region. |
| e10 price sydney, diesel price sydney, 98 petrol price, unleaded 91 price today | `/fuel-prices/{fuel}/` (5) | Median, 25 cheapest, 90-day chart, brand table. |
| costco fuel price, 7-eleven fuel price, ampol/bp/shell petrol price, cheapest petrol brand | `/brands/`, `/brands/{brand}/` (22) | "costco fuel price" and "7 eleven fuel price" are among the largest fuel searches in Australia. |
| fuel price forecast, petrol price forecast/prediction (sydney), petrol prices next week, will petrol go up/down this week or tomorrow | `/fuel-price-forecast/` | The product. Updated five times a day: a 60-day + 14-day chart, the call, tank savings, and question-style answers (FAQPage) with today's numbers. Every "next week / tomorrow / prediction" search belongs here, not on new pages. |
| petrol prices this week sydney (dated), did petrol go up last week | `/fuel-price-forecast/<Monday>/`, `/fuel-price-forecast/weekly/` | Roadmap item 7 (2026-11-23): each Monday's saved outlook, scored a week later. Noindex until its 7 days are known, so the current week never competes with `/fuel-price-forecast/`. |
| how accurate is the fuel forecast, fuel price prediction accuracy | `/fuel-price-forecast/accuracy/` | No competitor publishes a track record (2026-11-20 review). Trust page for Google and for people deciding whether to believe the call. |
| sydney petrol price cycle, petrol cycle sydney, where are we in the petrol cycle, is the petrol cycle back | `/petrol-price-cycle/` | Own data: a cycle-stage card, the latest jumps, cycle length by year. The ACCC's Sydney table is stale (stops in January 2026). |
| best day to buy petrol (sydney), cheapest day to buy petrol, is tuesday the cheapest day for petrol, is petrol cheaper on weekends | `/best-day-to-buy-petrol/` | Split out of the cycle page on 2026-11-20 (FuelRadar ranks a dedicated page). The answer, "no day in Sydney", backed by Bowser's weekday figures. |
| petrol prices christmas (sydney), will petrol go up before christmas, petrol prices holidays | `/petrol-prices-christmas/` | Every Christmas since 2019 from Bowser's own history, plus this year's outlook. One evergreen address, so it builds links year on year. |
| nsw fuel check, fuelcheck nsw, fuel check app, fuelcheck prices | `/nsw-fuelcheck/` | See the next section. |
| 7 eleven fuel lock, fuel price lock, how does 7 eleven fuel lock work | `/7-eleven-fuel-price-lock/` | The only page that says whether to lock today, from a tested forecast. |
| woolworths fuel discount, everyday rewards fuel, woolworths fuel discount locations | `/woolworths-fuel-discount/` | Today's prices at the brands that take it, before and after. |
| coles fuel docket, flybuys fuel discount | `/coles-fuel-docket/` | The same, with the 14c Reddy Express stack. |
| costco fuel price (sydney), is costco fuel cheaper, do you need membership | `/brands/costco/` | Every Sydney Costco's price and the membership break-even, from today's gap. |
| fuel discounts nsw/sydney, cheapest petrol deals sydney, fuel discounts for seniors | `/petrol-deals-sydney/` | Every discount beside today's price at the stations that take it: nobody else shows whether the docket station was dearer to begin with. Offers in `DEALS`, each with the date it was checked against its terms (`checked`) and an optional end date (`until`); re-check every few months. |

### "NSW FuelCheck" searches
Most people typing "fuel check nsw" want the government site, and Google will keep it first. Bowser can't and shouldn't pretend to be it. What it can do honestly:
- one guide that explains FuelCheck and what Bowser adds, for people comparing options;
- "NSW FuelCheck" in the description and body of every price page, because that is where the prices come from (and the licence requires the credit anyway);
- every page says Bowser is independent and not affiliated with the NSW Government.

Never lead a page title with "FuelCheck" or call the site "FuelCheck": it risks a complaint from NSW Fair Trading and a manual action from Google.

## What was built
- **1,283 pages** of plain HTML, rebuilt on every run: readable without running any script (the only script is the small visit counter), about 20 KB each, one inline style block.
- **On every page:** a unique title and description with today's price in them, a canonical address on checkbowser.app, Open Graph and Twitter tags with a share image, breadcrumbs (visible and as structured data), FuelCheck attribution, and links to its neighbours (suburb to its stations and nearby suburbs, station to its suburb, brand and nearby stations).
- **Structured data:** `WebSite`, `Organization` and `WebApplication` on the dashboard; `GasStation` with address and coordinates on station pages; `ItemList` on suburb pages; `Article` on guides; `Dataset` on the hub; `BreadcrumbList` everywhere.
- **`sitemap.xml`** and **`robots.txt`**. Since 2026-11-26, `sitemap.xml` is an index of `sitemap-pages.xml` (the dashboard, hubs, regions, fuels, brands, guides), `sitemap-suburbs.xml` and `sitemap-stations.xml`, so Search Console's Sitemaps report shows indexing for each group. It stays at the address already submitted: nothing to resubmit. `indexnow.py` follows the index. Since 2026-11-30, only pages that pass the "fewer, stronger" rule are listed and indexed:
  - a station page once its main fuel has 30 recorded days (`THIN_DAYS`), so stations outside Sydney join from mid-December;
  - a suburb page once it has 2 such stations (`SUBURB_MIN`).

  The rest stay online with `noindex`. (allows everything except the app's per-station JSON files).
- **Dashboard:** a real title and description, canonical, share tags, `lang="en-AU"`, a favicon, and footer links into the new pages. The app's share page (`/s/`) is marked `noindex`.
- **`/about/` and `/privacy/`:** needed for trust, and AdSense requires a privacy policy.
- **Safety:** stale prices (over 7 days) and members-only sites never count as "cheapest"; wholesale (AIP) figures are left out of these pages, since their licence is unresolved (`DATA-LICENSE.md`); station names from the feed are escaped.
- **Counting:** each page sends one anonymous pageview with its page *type* (suburb, station, …), never which suburb or station, so the privacy promise still holds. Per-page traffic comes from Search Console instead.
- **All NSW** (since 2026-11-17): stations outside Sydney get prices without forecast wording, and those within reach of a regional centre join its region page (`/fuel-prices/newcastle/` and so on; 23 centres, about half the stations outside Sydney). The rest are reached through their suburb pages. A station silent for over 30 days stays reachable but is kept out of search.

## Owner to do, in order
1. **Done 2026-11-17:** PR #11 is merged and the pages are live (3,546 with all NSW stations).
2. **Done 2026-11-17/18:** Google Search Console (Domain property, sitemap submitted at its full address) and Bing Webmaster Tools.
3. **Done 2026-11-17:** the owner confirmed "Discard client IP data" is on in PostHog, as the Privacy page says.
4. **Links.** A new domain has no authority, and links are what Google trusts most. Cheap, honest ones:
   - list the site in the NSW FuelCheck API showcase / data.nsw.gov.au "apps using this data" if offered;
   - post the forecast and its track record on r/sydney and r/AusFinance when a price jump is forecast (useful, timely, not spam), and to Whirlpool's motoring forum;
   - pitch local news: "site predicts Sydney's next petrol price jump" is a story every time prices spike; the public track record is the proof;
   - when the app reaches the Play Store, the listing links to the site.
5. **Decide on a contact address.** The About page points to GitHub issues for now; AdSense reviewers prefer an email (for example hello@checkbowser.app through Porkbun's forwarding).

## What to watch
In Search Console, weekly for the first two months:
- **Pages indexed** against the 1,284 in the sitemap. Expect weeks, not days, for a new domain; station pages will be last.
- **Queries and clicks by page group** (filter by `/fuel-prices/`, `/station/`, `/brands/`): shows which group earns its keep.
- **First report (2026-11-20, three days in):** 21 excluded by noindex (intended: stations silent 30+ days and `/s/`; don't validate them) and 1,512 crawled but not indexed, which is normal at this age. The sitemap's `lastmod` now follows price dates for pages outside Sydney. Making single-station suburb pages noindex is on hold until the example URLs, or a "Duplicate" row, show suburb pages losing out to their station page.
- **"Crawled, currently not indexed"** on station pages. If most stay unindexed after two months, Google finds them too thin: add content to them or drop them from the sitemap and keep the suburb pages.
- **Core Web Vitals:** the new pages should pass easily (one tiny script, no web fonts). The dashboard is heavier; watch it separately.

## AdSense readiness
Not yet. What is missing, in the order to fix it:
1. **Traffic and age.** Apply once the domain has been indexed for a few weeks and has steady daily visits.
2. **`ads.txt`** at the site root, with the publisher line Google gives on approval. Add it to `sydney/pipeline/static/` and to `STATIC` in `seo_pages.py`.
3. **Privacy.** The site now says "no cookies, no advertising trackers". Ads change that: `/privacy/` and both footers must be rewritten first, and Google requires a certified consent banner for visitors from Europe and the UK.
4. **The security policy.** Every page has a strict Content-Security-Policy that blocks third-party scripts, which blocks ads too. It has to be loosened on the pages that carry ads. Suggested: ads on the search pages only, and keep the dashboard clean and fast, since it is the product.
5. **Layout.** Leave fixed-height slots for ads so the page doesn't jump when they load (a ranking factor).
6. **Data terms.** FuelCheck's CC BY-SA licence allows commercial use with attribution, which is in place. Read the NSW API portal's own terms once before turning ads on, and keep AIP figures off ad pages until that licence question is settled.

## AI assistants (ChatGPT, Claude, Perplexity, Google AI Overviews)
What decides whether an assistant can find and quote Bowser, and where it stands (reviewed 2026-11-17):
- **Can they read it?** Most AI crawlers don't run script. Every search page is plain HTML, and the dashboard's footer now states today's prices and call as text. Done.
- **Are they allowed?** `robots.txt` allows everything. It also names the main AI crawlers and tokens; that changes nothing today (they were already allowed) but makes the intent explicit and gives one place to change it. Done.
- **Is the index fresh?** IndexNow (since 2026-11-21, `indexnow.py`): after each deploy, the pages whose sitemap date moved are submitted to api.indexnow.org, which Bing (ChatGPT search, Copilot) and others share. The key file is `/e102a05131cbd86e3a6af62c8547639e.txt`.
- **Can they find it?** Assistants lean on search indexes: Google's for Gemini and AI Overviews, Bing's for ChatGPT search and Copilot; others (Perplexity, Claude) use their own or other indexes and crawl directly. Google is set up; Bing is the owner step above.
- **Is the answer easy to lift?** Each page opens with one sentence that answers its question with a number and a place, and carries its date; the hub has short question-and-answer blocks; structured data says what each page is. Done.
- **`/llms.txt`:** a plain summary of the site, today's numbers, the main pages and the data files. It is a proposed convention that few crawlers read yet; it costs nothing and is there for those that do.
- **Can they trust it?** Sources are credited on every page, the forecast's track record is public, and About says who runs it. The weak point is the same as for Google: no other site links here yet.
- **Content Signals** (2026-12-01): both `robots.txt` groups say `Content-Signal: search=yes, ai-input=yes, ai-train=yes` (contentsignals.org, read by Cloudflare and others). robots.txt already lets the training crawlers in (GPTBot, CCBot, Google-Extended), so this only says it in words; the point is that an assistant that has learned about Bowser can name it. To refuse training later, change `SIGNALS` in `seo_pages.py` to `ai-train=no`; the other two should stay yes.
- **Can an agent find the data?** (2026-12-01) `/openapi.json` describes the four public JSON files, and `/.well-known/api-catalog` (RFC 9727) points to it; `llms.txt` links both. Only top-level fields are described, so it can't drift from `export_api.py`. GitHub Pages can't set a custom content type, so the catalog won't be served as `application/linkset+json` (see the CHANGELOG for what it is served as); readers parse it anyway. An MCP server would need a running host, which a static site doesn't have: not planned.
- **Are assistants sending visitors?** (2026-12-01) Pageviews carry `ai_source` when ChatGPT, Perplexity, Claude, Gemini, Copilot and others sent the visit (docs/ANALYTICS_PLAN.md). Before this, a ChatGPT visit usually looked like `$direct`. Baseline: 0 AI visits in the 60 days to 1 Dec 2026, against 27 Google page views.

### Industry check, 2026-12-01 (Cloudflare's AEO suite and the rest)
- **Cloudflare** (6 Aug 2026) has Agent Readiness (scans robots.txt, sitemap, Markdown copies, Content Signals, API catalog, agent cards) and an early-access AEO Visibility dashboard (citation rate, mention rate, prominence and share of voice, from asking Claude and ChatGPT category questions). Both measure traffic that passes through Cloudflare. checkbowser.app is GitHub Pages with Porkbun DNS, so neither works here; Markdown for Agents also needs a paid plan. Moving DNS to Cloudflare's free plan would show which AI crawlers visit: an owner decision (hosting).
- **Google** says optimising for AI answers is SEO: AI Overviews and AI Mode need no llms.txt, Markdown copies or extra structured data. A May 2026 study found no citation lift from adding schema; Ahrefs found 97% of llms.txt files got no requests in May 2026. So no more work on llms.txt or schema for AI's sake.
- **What does matter:** freshness (pages rebuilt five times a day already), crawlable text, Bing's index for ChatGPT (IndexNow is live), and being cited by other sites (Reddit, OzBargain, news).
- **Fuel app comparison** (`/fuel-price-apps-nsw/`, 2026-12-01): built for "petrol spy vs fuel check", "best fuel app nsw" and "fuel price app nsw", and for assistants answering "which fuel app should I use". Recheck each app's row on its own site or App Store listing every three months or so, then move `APPS_CHECKED`. Fuel Map's website had a broken certificate on 1 Dec, so its row links nowhere.
- **Not built (costs money):** a weekly job that asks assistants about 20 category questions without naming Bowser and records whether Bowser is named or cited, against FuelCheck, PetrolSpy and others. Needs API keys and a small monthly spend: owner decision.

## Competitors for forecast searches (reviewed 2026-11-20)
Desk research with a US-based search tool. These are the pages that kept coming up, not measured Google AU positions, and no People Also Ask box was seen. Check against Search Console queries in December 2026, once real data is in.

| Who | What they do for "will it go up / when to buy" | What Bowser does about it |
|---|---|---|
| **ACCC** (`accc.gov.au/…/petrol-price-cycles-in-the-5-largest-cities`) | A text buying tip per city (updated Mon/Wed/Fri), a 45-day chart, and a table of the last 5 cycles. Its Sydney table stops at a 27 Jan 2026 peak and it says cycles "have mostly not occurred" since late February. No structured data. | The cycle page shows a current stage, the latest jumps and an honest answer to "is the cycle still running?" (jumps are back but smaller: 8 in the last 12 months, typically 26c against 37c in normal years). |
| **Finder** (`finder.com.au/fuel`) | The closest product: a "Should you fill up today?" widget for 5 cities (cycle stage, predicted low, saving with a tank slider), station map, history charts. Article + Dataset + Person-author schema. Updated about monthly. | Forecast page now has the tank-savings table, a forecast chart, a Dataset block and question answers; daily freshness beats theirs. Their author pages and editorial policy are the E-E-A-T gap (see below). |
| **NRMA** (`mynrma.com.au` weekly fuel report, press releases) | A written Monday outlook ("expected to fall to the high 210s this week") and a press release for each long weekend. | Not copied yet: dated weekly outlook pages need saved snapshots (below). The Christmas page covers the biggest holiday. |
| **FuelRadar** (`fuelradar.com.au`) | Programmatic FuelCheck pages per city, suburb and fuel, plus "best day to buy fuel in {city}" pages. Prices up to months old on some suburb pages. | Bowser already has suburb, station and fuel pages with fresher data and a call; added a dedicated best-day page. |
| **PetrolSpy** | Map, cycle graphs, price-spike notifications in its app, paid API. | The app already has local price-rise alerts; web email alerts are not built. |
| **RACQ / RACV / RAC WA, FuelWatch** | Cycle explainers for their own state; FuelWatch publishes tomorrow's actual prices in WA. | Out of scope (no data outside NSW). The best-day page points to the ACCC and FuelWatch for other cities. |
| **Petrol Price Predictor** (connectingthedots.com.au) | Claims 30-day predictions per station in 4 states; shows no accuracy figures. | The accuracy page is the answer: a tested, public record. |
| **PetrolPulse** (`petrolpulse.com.au`), the closest rival | Homepage title "Fuel Price Forecast Australia — Should You Fill Up Today?". A fill-or-wait call for 8 capitals and 12 regional cities (`/petrol-prices/{city}`), oil + AUD + cycle signals, `/forecast-accuracy` (86% right on 8,471 replayed calls since April 2026, scored with lenient rules: a fill is right unless prices fall 3c+, a wait is right if any cheaper day follows, and days without a strong call are left out), a methodology page, founder byline and ABN, "Market Pulse" news, alerts, route planner, trip calculator, fuel shortage map, iOS and Android apps. No suburb or station pages; the Sydney page contradicts itself (600 vs 847 stations, 18–28 vs 35-day cycle). | Win on depth: crawlable suburb and station pages, a test back to 2021 with error in c/L, stricter scoring, a live log of every call. Lose on breadth (they cover every capital), authorship, and news cadence. |
| **Fuel Daddy** (`fueldaddy.com.au`) | 8,100+ stations in every state; suburb pages (`/locations-{state}/{suburb}/`), brands, a Costco page, an outage tracker, calculators, embeddable widgets, iOS app with price-drop alerts, "no ads". `/fuel-price-forecast/` places each of 32 cities within its last 14 days' range: a rule of thumb, with no test. On 20 Nov it said "Fill now" for Sydney while prices were falling. | Their forecast is a rule of thumb; ours is tested. They match us on suburb pages nationally. The widgets and outage tracker are the features to note. |
| **ConnectingTheDots** (`connectingthedots.com.au/services/data-analytics/petrol/`) | A marketing page for a 30-day per-station predictor (NSW, QLD, SA, WA metro); the app runs on a dynamic-DNS address. No accuracy, method or FAQ. Funded by donations. | Not a search threat. |
| **News** (CarExpert, Yahoo, 9News, SMH) | "Prices tipped to rise" articles quoting NRMA or the ACCC. | A pitch angle: the forecast with its public record (Owner to do, item 4). |

### Keyword research, 2026-11-22: "should I fill up" and fuel discounts
**Method.** Google Autocomplete for Australia (`suggestqueries.google.com`, `hl=en-AU&gl=au`): 52 seeds for the fill-up cluster and 30 for discounts, with A–Z expansions. Autocomplete only shows that a phrase is searched, not how often. Phrases are ranked by recurrence across seeds and by whether they appear on a short prefix (SP). "Who shows up" comes from a US-based search tool. It never returned PetrolPulse, Finder or Bowser, so it is **not** a Google Australia ranking. Check positions in Search Console, or in an Australian incognito window.

**The fill-up clusters**

| Cluster | Phrases | Best answer on the web today | Bowser page |
|---|---|---|---|
| Fill up today? | should i fill up today (SP), should i fill up petrol today (most recurrent), …now or wait, …diesel today, …today or tomorrow, should i fuel up now | PetrolPulse homepage (a "wait" call for 8 capitals, FAQPage). Finder's widget needs script. Fuel Daddy said "fill now" in 32 cities on 21 Nov while prices fell. | Dashboard (title already "Should you fill up today?"). Adding "sydney" or "nsw" gives no suggestions, so target the bare phrase. |
| Direction | will petrol go up tomorrow / this week / or down; is petrol going up; when will petrol go down (SP: "…go down **sydney**" #2) | Stale news, NRMA weekly report, ACCC PDFs: no current page owns it. | `/fuel-price-forecast/`. "Tomorrow" and "this week" beat "next week". |
| Event-driven | will petrol go up because of iran / the war / in the budget / overnight | News, 2023–25. | Not built: event pages (see Next). |
| Forecast | petrol price forecast sydney / next week, fuel price prediction nsw | ACCC, NRMA archive, news. | `/fuel-price-forecast/`. |
| Cycle | petrol cycle sydney (SP), …cycle sydney today / tomorrow, fuel price cycle tracker | ACCC (says cycles have "mostly not occurred" since Feb 2026). | `/petrol-price-cycle/`. |
| Best day / time | best day to buy petrol in sydney (SP), cheapest day to buy petrol sydney (SP), is petrol cheaper at night | ACCC, **FuelRadar** (new; says "usually cheapest on Tuesday"), Yahoo, CarsGuide. | `/best-day-to-buy-petrol/` (our data: Tuesday is the *dearest* day, 0.6c from the cheapest). |

**New since the 20 Nov review**
- **FuelRadar:** FuelCheck-based, showing up for "should I fill up today sydney" and the best-day searches.
- **PetrolPulse:** its accuracy page claims 86% on 7,392 calls under lenient scoring (a fill counts as right unless prices fall 3c+; a wait counts as right if any cheaper day follows).
- **Finder:** `/fuel` was retitled "Tracking Australia's fuel crisis" (updated 14 Oct).

**Discount clusters**, biggest first:
1. **Costco fuel:** about 150 variants: price today / sydney / 98, each Sydney site plus "opening hours", "do you need membership", "is costco fuel cheaper".
2. **7-Eleven fuel lock:** "how does it work", "max discount", "not working", plus "7 eleven fuel codes {month} 2026" every month.
3. **Woolworths fuel discount:** "locations", "near me", "ampol"; "everyday rewards fuel voucher".
4. **Generic:** "fuel discounts nsw", "fuel discount app", "fuel discounts for seniors".
5. **Coles fuel docket / Flybuys.**
6. **Smaller:** NRMA, seniors, Reddy Express, U-GO, BP.

**"Deals" wording barely registers**, so the hub leads with "fuel discounts".

**Who shows up for discounts:**
- OzBargain wiki: the most complete, but dense and without prices.
- Point Hacks: written around earning points.
- Canstar Blue: last updated May 2025.
- Bill Hero: a page per program, with Article, FAQPage and Offer markup, but no prices.
- Yep Savings: a page per Costco site with FuelCheck prices, but last updated 22 Oct.

**The gap:** no page shows which discount *and* what it costs today at the stations that take it, and none says "use it now or wait".

**How Bowser wins**
- A dated, tested answer in plain HTML on every page, against stale news and NRMA archive pages.
- The only lock-timing advice backed by a forecast.
- Live prices before and after each discount.
- Not done, on purpose: no competitor is named on any page. An accuracy figure scored PetrolPulse's way is a possible later addition, on our own page, without naming them.

**Built 2026-11-22** (branch `seo/fill-up-cluster`):
- forecast-page title for "this week", plus questions for "tomorrow" and "when will petrol go down";
- a "today" cycle-page title;
- a best-day answer on time of day, from the hike-timing analysis;
- the dashboard's screen-reader H1;
- the discounts hub retitled, with dated offers (`until` drops an offer on its end date);
- `/7-eleven-fuel-price-lock/`, `/woolworths-fuel-discount/`, `/coles-fuel-docket/`;
- the Costco brand page fixed: it led with Canberra's U91, which Sydney's Costcos don't sell.

**Next (not built)**
- Visible verdict text on the dashboard: needs a visual and CLS check, and the owner asked for a simpler dashboard.
- Event pages before long weekends and excise changes.
- A diesel call on the dashboard.
- A monthly "7-Eleven fuel codes" page.
- A seniors fuel discount page.
- Costco site pages (Auburn, Casula, Marsden Park): only if `/brands/costco/` doesn't rank, since they would compete with it.

### Keyword research, 2026-11-26: new clusters and new competitors
**Method.** Same as 22 Nov: Google Autocomplete for Australia (30 new seeds), a US-based search tool for who shows up, and a fetch of the live site. Autocomplete shows that a phrase is searched, not how often. Rank these against Search Console positions before building anything.

**The constraint.** The domain is nine days old, with about 1,500 pages "crawled, currently not indexed". The bottleneck is authority (links) and indexing, not page count. So: a few high-value pages, no new programmatic sets.

| Cluster | Phrases seen (en-AU) | What exists | Call |
|---|---|---|---|
| Price history | petrol price history sydney, petrol price trend / chart sydney, historical fuel prices nsw, petrol prices 2026 graph, petrol price data last 10 years | Nothing dedicated; the data is in `history.json` (the Christmas page already goes back to 2019) | **Build.** One `/petrol-price-history/` page (long chart, yearly medians, biggest jumps). Plus a "Sydney petrol in 2026" data story in early January: the Middle East shock, the April–August excise cut, cycles that stopped. It's a press and link asset for the January news lull. |
| E10 / octane | e10 vs 91 (price, australia, fuel efficiency), is e10 bad for my car, 95 vs 98 (petrol price) | On the "More guides" list | **Build** two guides. Bowser's angle is today's live price gap and the break-even point (E10 uses about 3% more fuel), which no explainer has. |
| Fuel excise | fuel excise increase (2026, australia, date) | Nothing | **Build before 1 Feb 2027** (next CPI indexation day). Rate and factor from the ATO page on the day; don't quote a number from memory. Secondary sources say 53.7c/L since 3 Aug 2026, after the temporary cut ended: unverified. |
| Fuel shortage | is there a fuel shortage in australia today, fuel shortage nsw today, fuel crisis nsw update, australia petrol days left | Not doing (no reliable signal) | **Check the signal, not the page.** Find out whether FuelCheck shows out-of-stock or withdrawn prices dependably. If it does, a "stations without fuel today" count fits the hub. If not, leave the topic alone. |
| Diesel forecast | diesel price forecast sydney / nsw / next week / australia 2026 | `/fuel-prices/diesel/` has prices; the forecast page is U91-led | Only once diesel calls are scored in `track.json`. Say plainly that the Sydney DL forecast under-called the November fall. |
| Highway / trip | fuel prices hume highway (today), fuel stations on the hume highway, fuel prices pacific highway, sydney to canberra fuel cost | Region pages (Goulburn, Albury, Port Macquarie, Coffs, Tweed) | **Don't build corridor pages:** they overlap the region pages and spread crawl. Link region pages to each other along each highway instead, with prices only (no forecast wording). Route planner stays in "Not doing". |
| App | fuel price app nsw, best fuel price app nsw, best fuel app australia | `/` (WebApplication) | Once Play is public: Play link in the Organization `sameAs` and the About page. Get listed in the review articles below (outreach). Don't build a "best app" page. |
| Noise | m1 servo (car parts), foreign "petrol prices january", costco fuel casula * (covered by the Costco rule above) | | Skip. |

**New competitors** (seen 2026-11-26, not measured Google AU positions)
- **FuelRadar:** now publishes a dated "Australia's cheapest fuel prices" post every day (`/blog/cheapest-fuel-prices-YYYY-MM-DD`). It competes on news cadence; Bowser's dated equivalent is the weekly outlook.
- **FuelNow** (`fuelnow.com.au/petrol-prices/sydney`): city price pages with medians and the cheapest station.
- **Petrolmate** (`petrolmate.com.au/city/nsw/sydney`): web-only map with a "cheapest in view" highlight and wholesale-cycle tracking; CyberShack recommends it for SA and QLD. Its Sydney page showed a 1 Nov average on 26 Nov (stale).
- Government: `fuelplan.gov.au/fuel-statistics` (ACCC weekly figures) now shows up for Sydney price searches.

**Outreach targets** (for `docs/OUTREACH.md`, once the Play listing is public): CHOICE "best apps for finding cheap fuel", CyberShack "best fuel price app in Australia, state by state", carsales editorial on fuel apps, NRMA "how to find the cheapest fuel prices Sydney". Each lists apps by state; Bowser's pitch is the only tested forecast. The owner sends these.

**Search, from secondary sources (unverified, check Search Central):** the November 2026 core update has finished and a December one is preannounced; sponsored ads are now in AI Mode in Australia; Google says structured data isn't required for AI features. Googlebot reads only the first 2 MB of HTML (uncompressed; Google's March 2026 crawler post). The dashboard is 1.19 MB, but its footer text and links come within the first 40 KB, before the inline station data, so nothing indexable is past the cut. If `stations.json` keeps growing, keep the data after the footer.

### Features competitors have that Bowser doesn't (not built)
In rough order of value:
1. **Web alerts** ("a jump is coming"): email or browser push from the site. PetrolSpy and FuelWatch have them; Bowser's alerts live only in the app.
2. **Weekly outlook pages** (NRMA style): one dated address a week with an archive. Needs a weekly snapshot of the forecast saved on the `data` branch, because the pages are rebuilt from today's data only and `track.json` keeps calls without their ranges.
3. **Long-weekend pages** (Easter, Anzac Day, King's Birthday, Labour Day, Australia Day), on the Christmas page's pattern.
4. **An interactive "fill up today?" widget** with a tank slider (Finder). The static tank table covers the search side; a slider means new script, which every page's CSP hash has to allow.
5. ~~A free embeddable cycle-stage badge~~ built 2026-11-24: `/badge/`, see `docs/OUTREACH.md`.
6. **Author and method pages** (Finder has named authors and a "why trust us" page): a named person behind Bowser on /about/ would help E-E-A-T.
7. **Longer history charts** (1 year, all time) on fuel and station pages; the data is already in `history.json`.
8. **A 7-Eleven fuel price lock guide** tied to the forecast ("lock now: a jump is likely").
9. **A fuel outage tracker** (PetrolPulse, Fuel Daddy: "233 stations out of fuel"): a search topic during the 2026 shortages. It needs a dependable out-of-stock signal from FuelCheck, which hasn't been checked.
10. **Trip cost calculator and route planner** (PetrolPulse, Fuel Daddy).
11. **Pages for other cities** (Melbourne, Brisbane, Adelaide, Perth): skipped. There's no data for them, so they'd be thin pages.

## Next
- **Regions** (done 2026-11-17: 23 region pages, the hub retitled for NSW). Watch which regions get searches and add centres to `REGIONS` where a town is missing.
- **Deep links into the dashboard** (`/?area=Parramatta`), so "Open the live map" on a suburb page lands on that suburb.
- **Point the app's Share link** at the station page instead of `/s/`, so shared links are indexable pages with a preview image.
- **More guides** as Search Console shows demand: E10 vs 91, 95 vs 98, how fuel excise works, fuel prices at Easter and Christmas.
- **A weekly "Sydney petrol price outlook" post**, generated from the forecast: fresh dated content that news search likes.
- The dashboard has no `<!doctype>` (it renders in quirks mode). Adding one is right but can shift the layout, so it needs a visual check of its own.

## Search Console readings
- **2026-11-21 (four days of data).** 75 queries, 2–5 impressions each, no clicks: normal for a domain this new. Station-name searches came first, many for country stations, and their pages were the thinnest (no forecast, no chart yet). Those pages now say more, the hub title leads with "Check" for "nsw fuel price check", and "cheapest petrol deals sydney" got its own guide. **Next reading:** turn on the Average position and CTR columns. Position says whether a query needs authority (links) or a better snippet (title and description).
- **2026-11-26 (first technical review, 15–26 Nov; read through the Search Console API, PostHog and PageSpeed).**
  - **Totals:** 366 queries, 391 pages with impressions, about 1,000 impressions, 3 clicks. Average position 18 on mobile, 44 on desktop. Almost all from Australia. Daily impressions went from 4 to about 190 by 22 Nov.
  - **Where impressions land:** station pages are 763 of them, across 346 pages, at an average position of 30. They come from station-name searches ("budget fairfield", "eg kingswood"), and a dozen are already at positions 2–12. Brands had 157 impressions (position 46), region and fuel pages 64 (24), suburb pages 12 (51).
  - **Index sample (24 URLs):** 13 indexed, 5 "crawled, currently not indexed", 6 "unknown to Google".
    - **`/fuel-price-forecast/` is crawled, currently not indexed** (crawled 24 Nov), even though it has 1,250 words, no noindex and links from every page. Request indexing by hand.
    - Most suburb pages sampled are unknown to Google: not yet discovered.
  - **Head terms go to the wrong page:** "fuel price sydney", "nsw fuel price check" and "petrol prices sydney" show `/brands/` (positions 48–80) instead of `/fuel-prices/`, whose title doesn't say Sydney.
  - **Visits (PostHog, 14 days):** 434 pageviews from about 300 people, 289 of them on the dashboard. Google sent 7; the rest came from direct, Reddit, Instagram and Facebook. Station pages had 2 visits.
  - **Speed:** the lab score is 97–100 on every page type; the dashboard's mobile LCP is 2.0 s and everything else is 0.8–1.1 s. There aren't enough Chrome users yet for field data.
  - **Checked and fine:** http→https and www redirect with a 301; canonicals match what Google chose; Speedway Auburn and Speedway Auburn Road are two real stations.
  - **Note:** the sitemap's "indexed 0" in the API is a figure Google no longer fills in; read the Pages report instead.
- **2026-11-30: most of the site left Google's index.** Impressions went from 124 (24 Nov) to 10 (25 Nov) and stayed at 2–16 a day; pages shown fell from about 100 a day to about 5.
  - **Cause:** Google's November 2026 core update finished on 24 Nov at 06:03 PST, which is 25 Nov in Sydney. The site launched mid-rollout (17 Nov).
  - **What Google did:** the hub, `/brands/`, `/fuel-prices/newcastle/` and station pages that were "Submitted and indexed" became "Crawled, currently not indexed". Their last crawl was 17–21 Nov, so the decision came from old copies, and no change of ours (including PR #69) caused it.
  - **Checked and fine:** 200s, no noindex, robots allows, canonicals agree. The homepage stays indexed.
  - **Reading:** about 3,500 template pages on a new domain with no links. Google's quality systems hold that back until links and engagement say otherwise.
  - **Response, same day:**
    - Fewer, stronger pages in search (`THIN_DAYS`, `SUBURB_MIN`): 3,524 → 1,177 in the sitemap on live data, with every page still up and linked.
    - Each Sydney station page gains "the past year in numbers" (`station_facts`), built from its own history.
    - Next chance to be re-judged: the December 2026 core update.

- **2026-12-07/08 (full review; Search Console API with fresh data, PostHog, PageSpeed, live fetches).**
  - **Search:** 0 impressions on 5, 6 and 7 Dec (fresh data, so not lag). Only the homepage has shown since 30 Nov, at positions 50–88. The station pages at positions 4–12 were last seen on 25–28 Nov.
  - **Index (16 URLs inspected):** two indexed, the homepage (crawled 2 Dec) and one station page. The forecast, hub, E10, diesel, price cycle, Christmas (`/petrol-prices-christmas/`), about, brand, suburb and region pages are "crawled, currently not indexed", most last crawled on 17–27 Nov. `/fuel-price-apps-nsw/` is unknown to Google, though Google re-read the sitemap on 1 Dec. Google is crawling very little, which fits the site-wide judgement from the November core update.
  - **Technical, all fine:** robots allows Googlebot. The sitemap index lists 3 files with 1,236 pages (79, 209, 948). Thin pages work. PageSpeed (mobile lab) is 97 for the homepage (LCP 2.0 s) and 100 for a station page (0.8 s), SEO 100.
  - **Branded search:** no impression for "checkbowser" in any spelling since 1 Nov; the only branded query is "bowser watch" (67). "checkbowser" was not visible text anywhere (fixed on 8 Dec, see CHANGELOG). A non-Google web search read it as "check browser" and returned the "bowser" programming library; Google likely does the same. Owner to check: Search Console → Manual actions, and a private-window search for `checkbowser.app` and `"checkbowser"`.
  - **Visits:** 1–13 real visitors a day from 27 Nov (PostHog, ids with 2 or more pages or an action, plus phones), about none from Google. About 600 crawler hits a day on station pages don't name themselves. The trackers now wait for a person (PR of 8 Dec).
  - **December core update:** announced 24 Nov, not started by early December ("not imminent"). The next real reading is a week after it finishes. Until then: no structural changes, request indexing for the Christmas and comparison pages, and get links.

- **2026-12-15 (audit for stakeholders: "why is search still poor?"; Search Console API and URL inspection, PostHog sessions, PageSpeed, live fetches).**
  - **Search, 17 Nov–14 Dec:** 1,097 impressions and 4 clicks in all.
    - 1,013 of the impressions came on 18–24 Nov, about 145 a day.
    - Since 25 Nov: about 4 a day; since 1 Dec: 2 a day.
    - The last click was on 29 Nov.
    - From 30 Nov, nearly every impression is on the homepage: 21 queries, 1–2 impressions each, at positions 43–98 (for example "fuel price sydney" at 98). (16 Dec: six other pages had one impression each.)
    - No branded query is listed: not "checkbowser", not "check bowser"; "bowser watch" is the only listed query with "bowser" in it. Search Console lists only queries searched often enough. Its 390 listed queries hold about 620 of the 1,097 impressions, so rare name searches may be among the rest; the owner found the site by searching "checkbowser" on 8 Dec.
  - **Index (8 URLs inspected):**
    - **Indexed:** only the homepage (crawled 9 Dec).
    - **Crawled, currently not indexed:**
      - the forecast (last crawled 26 Nov);
      - the price cycle (27 Nov);
      - the hub (21 Nov);
      - a Coffs Harbour station (17 Nov);
      - the Christmas page and the app comparison, both crawled at 2026-12-08 00:19:50 UTC, the same second. That was the owner's indexing request (confirmed 16 Dec): Google fetched both and still declined.
    - **Unknown to Google:** `/fuel-prices/katoomba-2780/`, a page the Reddit drafts link to.
  - **Sitemap:** last read on 1 Dec, with 0 errors. It now lists 2,535 URLs (82 pages, 443 suburbs, 2,010 stations), against 1,236 on 8 Dec. 1,152 station pages outside Sydney passed `THIN_DAYS` and joined by design, about three days earlier than "about 18 Dec" in HANDOFF.
  - **Technical, all fine:**
    - robots allows everything;
    - http, www and the old github.io address 301 to `https://checkbowser.app/`;
    - canonicals point to themselves;
    - PageSpeed mobile on the homepage: performance 98, SEO 100, LCP 2.0 s (no field data yet);
    - each page has 30–50 internal links;
    - structured data covers WebSite, Organization, WebApplication, and MobileApplication with the Play `sameAs`.
  - **Small things:**
    - the homepage still has no doctype;
    - inner page titles end in "| Bowser", while the homepage's ends in "| Check Bowser";
    - the homepage doesn't link to the Christmas page;
    - About names no person (PetrolPulse shows a founder and an ABN; Finder shows authors).
  - **Links:** a US-based search tool found no third-party page that mentions checkbowser.app or "Check Bowser"; "checkbowser" still reads as "check browser". Search Console's Links report isn't in the API, so the owner reads it. Reddit links are nofollow: they bring visitors, not authority.
  - **Visits (PostHog `sessions`, entry host checkbowser.app):**
    - Google-referred sessions, by week from 16 Nov: 2, 24, 16, 0, 0. Every one was a single-page visit.
    - Baidu sent 17 in the week of 30 Nov, and every one bounced.
    - The "Unknown" channel (1,946 that week) is bots.
    - PostHog and Search Console counts differ. Tracking changed on 8 Dec to count people only, so the weeks aren't comparable. **Search Console is the source for search.**
  - **December core update:** announced 24 Nov. It had not started as of about 11 Dec, per secondary sources; Google's Search Status Dashboard is the authority. A spam update ran on 8–9 Dec, with no visible effect here (the site was already near zero).
  - **Reading:** this isn't a technical problem, and for the pages Google has crawled it isn't discovery (16 Dec: the sitemap is unread, so new pages are slow to be found). Google has judged the whole site: a 4-week-old domain, launched in the middle of a core update, with thousands of template pages and no links. Requesting indexing doesn't change that judgement, as the 8 Dec re-crawls suggest. The 24→25 Nov drop, and the same status on every key page, carry this reading on their own.
  - **Recommended** (the stakeholder report has the detail; numbered as in the report):
    1. Send the outreach that is already drafted, now, while a Sydney jump is likely:
       - the news pitch;
       - the API.NSW showcase;
       - the app roundups;
       - regional papers, with each town's price gap.
    2. ~~Cap the sitemap back to the 30 Nov footprint (`noindex` station pages outside Sydney) until a week after the December update finishes.~~ Decided against on 17 Dec (see that entry): keep them, and get the sitemap read.
    3. Put "Check Bowser" in every title.
    4. During December, link the Christmas page from the homepage.
    5. A named person on About (owner's decision).
    6. After the update: build `/petrol-price-history/` as the January link asset.
    - **Checkpoint:** a week after the update finishes.
- **2026-12-16 (Pages and Sitemaps reports from the owner's screenshots; URL inspection of a random sample; Search Console API).**
  - **Pages report** (data to about 12 Dec):
    - **695 indexed. 1,819 not indexed:**
      - 1,769 "crawled, currently not indexed";
      - 46 "excluded by noindex";
      - 3 redirects;
      - 1 not found;
      - 0 "discovered, currently not indexed".
    - **Read off the chart:**
      - About 2,400 indexed and 1,200 not indexed from 17 Nov.
      - About 24 Nov, as the core update finished, indexed fell to about 700 and not indexed rose to about 2,900.
      - About 8 Dec, about 1,100 not-indexed URLs dropped out of the count. Indexed held at about 700.
      - Two Google markers sit at about 17 Nov and 24 Nov.
    - **This corrects the 15 Dec "only the homepage is indexed".** That was true of the 8 key URLs inspected, not of the site.
  - **Shown in results** (API, by page, 30 Nov–15 Dec): the homepage 38 times, and six station and suburb pages once each (positions 1–10). The 15 Dec line "from 30 Nov, every impression is on the homepage" was slightly wrong.
  - **Sitemap:**
    - Google last read `sitemap.xml` on 1 Dec.
    - It reports "Sitemap index processed successfully" but 0 discovered pages, and no child sitemap under "Sitemaps read". None of the three group sitemaps has been read since the switch to an index (26 Nov).
    - The live files are fine: three children, each 200 and `application/xml`.
    - The sitemap now lists 2,926 URLs: 82 pages, 502 suburbs, 2,342 stations (1,485 outside Sydney, up about 330 since 15 Dec). Google hasn't seen that growth.
  - **Random sample of 24 sitemap URLs** (6 each from pages, suburbs, Sydney stations and regional stations; seed 16):
    - 1 indexed (`/brands/eg-ampol/`);
    - 16 crawled, not indexed, every one last crawled 17–27 Nov;
    - 7 unknown to Google (`/brands/7-eleven/`, `/brands/lowes/`, Hornsby, Tumbarumba, Bow Bowing, Belconnen, Bolwarra Heights).
  - **Also inspected:**
    - `/api/v1/*.json`: unknown, so not indexed;
    - `/brands/` and the 7-Eleven Randwick station: crawled, not indexed, though both drew impressions in launch week. Google indexed them, then dropped them.
  - **What the sample and the report together say:**
    - Google hasn't re-crawled inner pages since late November. That is why only 46 show as noindex.
    - The 695 indexed pages sit mostly outside this sample (1 of 17 known, against 28% site-wide). Don't treat the sample as a rate. The owner's export of "View data about indexed pages" will show which they are.
    - Discovery isn't the cause for pages Google has crawled, but new pages aren't being found: the sitemap is unread and 7 of 24 were unknown.
- **2026-12-17: decided, the regional station pages stay in search (no hold).** The owner delegated the call.
  - **Source:** Search Console API by date and page, 15 Nov–16 Dec. Pages are classed by type, with station pages split by the `out` flag and suburb pages by Sydney postcode.
  - **Launch week, 17–24 Nov** (pages with impressions / impressions / average position / share in the top 10):

    | Type | In sitemap | Pages | Impr. | Avg pos | Top 10 |
    |---|---|---|---|---|---|
    | Sydney station | 856 | 171 | 387 | 28.8 | 30% |
    | Regional station | 1,485 | 175 | 374 | 31.2 | 28% |
    | Brand | 34 | 17 | 157 | 45.9 | 13% |
    | Core | 25 | 13 | 100 | 41.7 | 33% |
    | Region | 23 | 9 | 49 | 24.6 | 35% |
    | Homepage | 1 | 2 | 36 | 27.2 | 19% |
    | Regional suburb | 300 | 4 | 12 | 50.9 | 17% |
    | Sydney suburb | 202 | 0 | 0 | – | – |

  - **What the table shows:**
    - Station pages drew 63% of launch-week impressions; regional stations alone drew 31%, at the same average position as Sydney's. Per page, regional stations drew about half as much.
    - From 25 Nov, every type is close to zero.
  - **Why no hold:**
    - Geography isn't a quality line: regional station pages are a proven long-tail type, and they pass the 30-day rule.
    - Google hasn't re-crawled inner pages since 17–27 Nov or read the sitemap since 1 Dec. A noindex would change nothing before the December update, and would cost about a third of the shown search footprint once Google came back.
    - This supersedes recommendation 2 of 15 Dec (cap the sitemap).
  - **Weakest group:** suburb pages. 5 of 502 have ever been shown, and none of the 202 Sydney ones. Look again after the update. That's a separate question, and also inert until Google re-crawls.
  - **Owner:** submit all three child sitemaps (`sitemap-pages.xml`, `sitemap-suburbs.xml`, `sitemap-stations.xml`) in Search Console. It's a nudge, not a fix. `gsc` access stays read-only.
  - **Revisit:** a week after the December update finishes.
- **2026-12-22: weekly audit, 15–21 Dec. The December update has finished with no recovery yet, and Google makes about 4 crawl requests a day** (Search Console API and URL inspection, Google's Search Status Dashboard, PostHog, live fetches, a web search; then the owner's Crawl stats export, Pages and Links reports and the sitemap submission, the same day: see "Owner's readings" below).
  - **December core update:** Google's dashboard says it was released on 2 Dec. That was only confirmed on 16 Dec, and **it corrects 15 Dec** ("had not started as of about 11 Dec"). The rollout was complete as of 18 Dec (10:09 UTC). The December spam update ran on 8–9 Dec.
    - On 16 Dec Google pre-announced a **January 2027 core update**. In Google's words it "focuses on improving how our systems evaluate content, including freshness, especially when people ask longer, more complex questions". That's the next likely re-assessment of the site.
  - **Search, 15–21 Dec:** 12 impressions and 0 clicks; the week before had 15. 19–21 Dec, the days after the update, show 4, 4 and 2. The last click was on 29 Nov.
    - **Where they landed:** 11 on the homepage at positions 40–94, and 1 on its http address (a redirect) at position 3 for "reddit frugal" on 20 Dec.
    - **Navigational searches:** the homepage's queries now include "fuelcheck login" and "fuelcheck nsw gov au admin account login". These are people looking for the NSW Government's FuelCheck, and they're unlikely to convert.
    - **Bathurst:** "cheapest fuel in bathurst" (21 Dec) and "fuel spy bathurst" (13 Dec) showed the homepage at positions 70–81. `/fuel-prices/bathurst/` exists, but it is crawled, not indexed (last crawled 17 Nov).
    - **7 Dec, during the rollout:** six inner pages had one impression each at positions 1–10. That's too few to read.
    - **Interim reading:** the search-data checkpoint is a week after the update (about 25 Dec), and the last days of data can still fill in. Crawl stats and the Pages report are re-read about 29 Dec (Decision, below).
  - **Crawling:** none of the 16 URLs inspected on 22 Dec has been re-crawled after 9 Dec. That's a hand-picked sample, not a rate; Crawl stats, read later the same day, is the measure (below).
    - **Indexed (4):**
      - the homepage (crawled 9 Dec);
      - `/brands/eg-ampol/`;
      - the 7-Eleven Sutherland station page;
      - the Boambee Bay station page.
      - The last three were all crawled 17 Nov. Boambee Bay isn't the Coffs Harbour station from 15 Dec.
    - **Crawled, not indexed (8):**
      - the forecast (26 Nov);
      - `/fuel-price-forecast/accuracy/` (26 Nov);
      - the hub (21 Nov);
      - `/brands/` (17 Nov);
      - Bathurst (17 Nov);
      - the Christmas page and the app comparison (8 Dec 00:19 UTC, the owner's indexing request);
      - About (8 Dec 01:11 UTC).
    - **Unknown to Google (3):** Katoomba, `/brands/7-eleven/`, and the weekly outlook `/fuel-price-forecast/2026-12-07/`.
    - `http://checkbowser.app/` is a redirect, as it should be.
    - **Reading:** a core update re-ranks what Google holds. The 1,769 crawled-but-not-indexed pages (Pages report, data to about 12 Dec) are unlikely to return until Google re-crawls them.
  - **Sitemaps (morning):** Search Console listed only `sitemap.xml`, last read 1 Dec. Google had never read the three child sitemaps (16 Dec), so none of the live 2,935 URLs (83 pages, 501 suburbs, 2,351 stations) had reached it through the sitemap since the split on 26 Nov. The owner submitted them later that day (below).
  - **Weekly outlooks:** each week's page is `noindex` and out of the sitemap until it is scored (`week_page`, `index=bool(w.get("done"))`). So the 21 Dec page's `noindex` is by design.
  - **Technical, fine apart from the homepage doctype:** robots, canonicals and 200s on the key pages; the three child sitemaps serve as XML. One 503 on `/fuel-price-forecast/weekly/` was followed by three 200s (probably a hosting blip).
  - **Visits (PostHog, engaged visitors only since 8 Dec):**
    - No session from a search engine in 8–22 Dec.
    - 11 sessions in 15–21 Dec (on 17 Dec: 3 Direct, 1 Organic Social; the other days all Direct).
    - 8 new app users (first opens of the production app) in 15–21 Dec, against 6 the week before.
  - **Links:** a web search on 22 Dec found no third-party page that names checkbowser.app or "Check Bowser", as on 15 Dec. The Links report, read later that day, bears that out (below): 17 links, 16 of them most likely the owner's own Reddit posts.
  - **15 Dec recommendations:**

    | # | Recommendation | Status, 22 Dec |
    |---|---|---|
    | 1 | Send the outreach | Sent by 22 Dec (owner); no replies yet. One follow-up in the week of 5 Jan |
    | 2 | Cap the sitemap | Withdrawn 17 Dec |
    | 3 | "Check Bowser" in every title | Not done: inner titles end "\| Bowser" |
    | 4 | Link the Christmas page from the homepage | Not done; dropped, since Christmas is in three days and Google makes about 4 crawl requests a day |
    | 5 | A named person on About | Still the owner's decision |
    | 6 | `/petrol-price-history/` as the January link asset | Due now: 15 Dec said "after the update", and links are the lever left before January (the sitemaps are done). It can be built in a PR when the owner says go. |
    | – | Submit the three child sitemaps (17 Dec) | Done 22 Dec (owner); Google downloaded all three within a second |
    | – | Homepage doctype (a 15 Dec "small thing") | Still missing |

  - **Owner's readings, 22 Dec** (Crawl stats export, Pages and Links report screenshots; sitemaps submitted, read back through the API):
    - **Crawl stats, total requests per day** (Search Console's days; hosts: checkbowser.app 4,439, www 10):

      | Days | Requests | Per day |
      |---|---|---|
      | 16 Nov | 3,038 | 3,038 |
      | 17–20 Nov | 1,156 | 405, 291, 233, 227 |
      | 21–22 Nov | 109 | 65, 44 |
      | 23–30 Nov | 60 | 6, 11, 11, 20, 1, 3, 0, 8 |
      | 1–7 Dec | 41 | 2, 18, 2, 3, 5, 5, 6 |
      | 8–14 Dec | 30 | 10, 3, 2, 2, 3, 1, 9 |
      | 15–20 Dec | 15 | 1, 1, 0, 3, 3, 7 |

      - 16 Nov is the first day on the new domain, by Search Console's date (this doc dates the launch 17 Nov, Sydney).
      - 4,449 requests in all, 4,194 (94%) of them in 16–20 Nov. 1–20 Dec: 86, about 4 a day. Average response 46–155 ms a day.
      - Over the whole period (dominated by launch week, so not a picture of now): 98% OK (200), 1.3% not found, 0.8% 301, 0.07% server error; 97% HTML; purpose 62% discovery, 38% refresh; Googlebot smartphone 61%, "other agent type" 36%.
      - **Reading:** the server isn't the limit (fast, almost all OK); Google's demand is. The export doesn't split December by file type or purpose. At about 4 requests a day, re-fetching the 1,773 declined pages would take more than a year, so recovery won't come page by page. Links are the main lever we control.
    - **Pages report** (read 22 Dec): 691 indexed (695 on 16 Dec). Not indexed 1,823: 1,773 "Crawled – currently not indexed" (1,769 on 16 Dec); 46 noindex; 3 redirects; 1 not found; 0 "Discovered – currently not indexed". About the same: indexed has held near 700 since 24 Nov, with no visible effect of the update yet. The next refresh should show any late effect. A new chart marker ① sits at about 11 Dec; what it says is unknown.
    - **Sitemaps:** the owner submitted all three child sitemaps at 01:07–01:08 UTC on 22 Dec. Google downloaded each within a second of its submission and listed 83, 501 and 2,351 URLs, 0 errors. That tells Google the URLs exist; it isn't a crawl (the API's "indexed 0" is a field Google no longer fills in; see 26 Nov). The index file still shows 1 Dec, as expected.
      - **Expect next:** "Discovered – currently not indexed" should rise over a week or two, as Google lists URLs it now knows but hasn't fetched. If it grows while Crawl stats stays near 4 a day, crawl demand is the limit.
    - **Links report:** 17 external links, all to the homepage, from 2 sites: reddit.com 16, ozbargain.com.au 1. Top linking text: "checkbowser app", "https checkbowser app". Internal links: 2,265 to the homepage.
      - The Reddit links are most likely the owner's own posts, which 15 Dec already noted as nofollow. So this bears out 15 Dec: no news, roundup or government link yet.
      - OzBargain links are user posts too and usually carry nofollow or ugc, so they pass little ranking credit.
      - Owner to check which OzBargain page it is (Links → Top linking sites → More). If nobody on the team posted it, it's the first unprompted mention.
    - **Outreach:** sent by 22 Dec (owner), no replies yet. The Links report lags by weeks, so it can't show coverage yet.
  - **Decision:** no structural changes now. The 17 Dec "no hold" stands: a `noindex` still takes effect only when Google re-crawls. The measured crawl rate is new evidence, so set a trigger:
    - **About 29 Dec:** read Crawl stats and the Pages report again. If crawl requests are 4 a day or fewer and "Discovered – currently not indexed" has passed 300, take the suburb sitemap out of the index file, so the sitemaps point Google at station pages first. Suburb pages stay up, linked and indexable. (501 suburb pages are listed now; 5 of the 502 listed on 17 Dec had ever been shown.)
    - What can help before January: links (the outreach, then the history page). The sitemaps were a nudge, and they're done.
  - **Next:**
    1. About 29 Dec: the trigger above.
    2. Week of 5 Jan: one polite follow-up to each outlet that hasn't replied (newsrooms are thin until then). Sooner only if a forecast Sydney price jump lands, with "it happened as forecast".
    3. The owner checks which OzBargain page links to the site.
    4. Owner's call: build `/petrol-price-history/` now, so the January follow-ups have something new.
