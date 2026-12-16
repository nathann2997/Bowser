# Launch plan: Check Bowser on Google Play (written 2026-12-11, revised 2026-12-14)

Strategy, plan and ready-to-post content for the launch. Nothing here was posted or sent: everything that speaks for Bowser in public is the owner's to send (`docs/OUTREACH.md`). Numbers marked **[14 Dec]** are from the live site that day. Refresh them from the page named beside them on the day you post. The site rebuilds five times a day.

**15 Dec: every Reddit post, refreshed (day 91, about a 63% jump chance, "fill up today"), and every subreddit in one list with a day each, are in `docs/REDDIT_POSTS.md`. Use those over the Reddit drafts below.**

## Where things stand (14 Dec)

- **Bowser is public on Google Play** (production since about 10 Dec; the listing showed 10+ downloads on 11 Dec). The site and the app link to each other (PR #85, 11 Dec), and the dashboard has a Google Play banner (PR #89, 14 Dec). Still open:
  - "point testers at Play" (`app_release.json`, `PLAY_PUBLIC`), when the owner asks;
  - which version is in production. Check Play Console: it must be 1.1.1 or later, or the updates since 24 Nov (premium diesel, the fuel bar, the map changes) don't reach Play installs.
- **The cycle (the news hook):** day 90 since the last jump. The cycle page still reads "A jump looks likely soon" (about a 41% chance of a 5c-plus jump within a week), and the call is "fill up this week" [14 Dec]. The first live Fill call (6 Dec, "fill up this week") scored **right**. Live record since 22 Oct: 46 scored, 35 right, 9 close, 2 wrong.
- **Google search has stopped sending people.** Impressions ran at about 150 a day from 18 to 24 Nov and have been 0 to 16 a day since the November core update (25 Nov). Only the homepage is indexed (`/fuel-price-forecast/` and `/petrol-prices-christmas/` are "crawled, currently not indexed", 11 Dec). The December core update was announced on 24 Nov and hadn't started by 8 Dec. Until it finishes, more pages or rewrites won't move search (`docs/SEO.md`). **Links and people talking about Check Bowser are what move it.**
- **Visitors:** a floor of 1 to 13 real web visitors a day from 27 Nov (PostHog). Weekly active app installs went 23 (week of 16 Nov) → 22 → 16 → 7 (week of 7 Dec).

## What worked before (evidence)

**The owner's ranking (14 Dec):** the best subreddits for views and engagement were **r/CostOfLivingAU, r/econometrics, r/NorthernRivers, r/MidNorthCoastNSW and r/bluemountains**. Each made a claim that can now be checked, and they held up:

| Sub (posted) | What it led with | How it held up (checked 14 Dec) |
|---|---|---|
| r/bluemountains (20 Nov) | Katoomba 16c over the Sydney median, Blaxland 10c, Penrith 5c; the Sydney forecast said "wait, about 8c lower in a week" | The call scored right (down 7.9c). Over 28 days (17 Nov–14 Dec), Katoomba's cheapest U91 was dearer than Penrith/Jamisontown's every day, by 13c on average (8–18c). |
| r/NorthernRivers (19–20 Nov) | "Ballina's paying 10c more than Lismore today" (or the Lismore-against-Sydney version) | Ballina's cheapest was dearer than Lismore's on all 28 days, by 6.3c on average (2–10c). New: Tweed's cheapest was under Lismore's every day, by 19.5c on average (median against median, Tweed sat about level with Sydney). |
| r/MidNorthCoastNSW (19–20 Nov) | Bonny Hills at Sydney prices; Port Macquarie and Coffs 8–9c over | Bonny Hills was under Port Macquarie's cheapest on 27 of 28 days (3.7c on average), and under Coffs's every day (6.0c). |
| r/econometrics (about 20 Nov) | A question: "picking an honest baseline for a fill-now-or-wait call" (best constant call, MAE against no-change, a skill score for three classes?) | The pipeline now scores it in cents against always-wait (shown on the site) and with the Gerrity skill score (in `track.json` only, not on a page): 0.73 over 2021–26, 0.48 over the last 12 months. |
| r/CostOfLivingAU (23–24 Nov) | Myth-busting: the weekday barely matters, the cycle and the station do; "keep easing about 8c, about a 7% chance of a jump" | The call scored right (down 8.7c). |

Also posted, with less engagement by the owner's ranking: r/AusEcon (18 Nov; the owner had called it a success on 20 Nov), and many local subs on 18–19 Nov ("posted in them all"; exact list unconfirmed).

**Why these five worked:**
- **Communities nobody else serves this to.** Regional subs, where fuel costs more and the fuel apps barely talk about local gaps. A methods sub, where a real question is welcome. A cost-of-living sub, where myth-busting with numbers lands.
- **Something specific and local, first.** "Ballina's paying 10c more than Lismore" is news to a Ballina driver; a product pitch isn't. Bowser was the footnote: "built it myself, free, no ads".
- **Short and actionable.** Three bullet prices and "if you're going to Lismore anyway, fill there".
- **A call or a question people could answer or check.** The econometrics post asked for advice. r/bluemountains and r/CostOfLivingAU made forecasts that came true. The regional snapshots made claims that a month of data now backs.
- Casual and first person, with honest caveats and one link at the end. A structured, table-heavy reply was rejected (owner, 20 Nov: "reply like how a regular person would reply on a reddit thread").

**Other evidence:**
- **Your own Instagram and Facebook shares** sent 1 to 3 people a day (19–25 Nov).
- **24 Nov:** something sent 23 phone visitors with no referrer, the best web day so far. A group chat, most likely. **Owner: what was it?**
- **19–25 Nov:** the posts plus closed-test recruiting brought 38 new installs in 7 days.

**What didn't work:** nothing compounds yet. Each post gave a bump of about a week, then traffic fell back to near zero, and search, which should compound, collapsed. So the plan needs a **cadence** (something new to say at each cycle event) and **links that stay**: the Play listing, the NSW API showcase, app roundup articles, badge embeds and news mentions.

## Strategy (revised 14 Dec)

1. **Go back to the five that worked, with something new, not a repost.** For the three regional subs, a month of local data that answers "is that gap normal?". For r/econometrics, the answer to its own question plus a harder one. For r/CostOfLivingAU, an update comment on your own thread. Post before Fri 18 Dec, when school holidays start and people drive to the coast and the mountains.
2. **Then subs like them** (the "Subs like the five best" table below): one or two new subs a day, never the same text twice.
3. **The jump window is still open** (day 90): send the news pitch, and post in existing threads.
4. **Play is live, so get the lasting links:** "add us" emails to app roundups, the NSW API showcase listing, r/droidappshowcase.
5. **One event per cycle after that:** the jump itself, the Christmas road trip, the January news lull, Australia Day, the 1 Feb excise change.
6. **Every post with a link names "Check Bowser" and checkbowser.app** (link-free comments just give the numbers). The branded query has never shown in Search Console, and Google's AI Overview mixed the site up with an unrelated iOS app.
7. **Honesty is the brand:**
   - Outside Sydney, prices only: never forecast wording.
   - Quote the replay's last 12 months (to 19 Nov: right on 68% of days against 50% for always waiting; about $1.13 a 50 L tank against filling up the day you check, as the forecast page says), and keep it apart from the live record (since 22 Oct). Don't lead with the 82% since-2021 figure; if you use it, put always-wait's 63% beside it.
   - A jump is "about a 41% chance", never "a jump is coming".

## This week: follow-ups in the five best subs

### Order for the week (at most two new Reddit posts a day)
Comments on your own threads and emails don't count toward the two.

| Day | New posts | Also |
|---|---|---|
| Mon 14 Dec | r/NorthernRivers | The news pitch (email); r/CostOfLivingAU comment |
| Tue 15 Dec | r/MidNorthCoastNSW, r/econometrics | |
| Wed 16 Dec | r/bluemountains (or the comment version) | The Whirlpool reply. The "fill up today" calls start being scored: check `/fuel-price-forecast/accuracy/` |
| Thu 17 Dec | r/povertyaus (after the sidebar check) | Roundup emails, the NSW showcase form |
| Fri 18 Dec on | r/learnmachinelearning, r/Penrith, r/droidappshowcase (one or two a day) | School holidays start. Then Phase 2 |

If the jump starts mid-week, switch to "After the jump" in the threads you've already posted in.

**Before each one:**
- **Reread your original post.** Every draft below assumes you posted roughly what was drafted.
- At most one or two new posts a day across Reddit (Reddit's sitewide spam filter).
- Refresh the **[14 Dec]** prices from the linked page.

The month figures are the cheapest Unleaded 91 price in each town each day, from 17 Nov (when Bowser started keeping prices outside Sydney) to 14 Dec: 28 days, from the site's station files. They won't change, but restate the dates if you post later.

### r/NorthernRivers: a new post (a month of data)
**Title:** A month of Northern Rivers petrol prices: Ballina paid more than Lismore every single day, and Tweed averaged about 20c less than both

> Back in November I posted that Ballina was 10c dearer than Lismore one day, and I wanted to know if that's normal. So I took a month of FuelCheck prices (17 Nov to 14 Dec) and compared the cheapest unleaded in each town, day by day:

(If your November post was the "Lismore … about 8c over Sydney" version instead, open with: "Back in November I posted Lismore's prices against Sydney's. I've now got a month of FuelCheck prices (17 Nov to 14 Dec), so here's how the towns compare, day by day:")
>
>
> - Ballina was dearer than Lismore on all 28 days, by about 6c on average (2c on the closest day, 10c on the widest).
> - Tweed was cheaper than Lismore on all 28 days, by about 20c on average. Tweed's typical price is about level with Sydney's.
> - Today [14 Dec]: Pearl Energy Tweed Heads 185.5, Astron Lismore 204.9, Metro Ballina 207.5.
>
> So if you're heading up to Tweed anyway, fill there. On a 50L tank today that's about $10 less than Lismore's cheapest.
>
> Prices only. I don't have a forecast for up here (mine only covers Sydney). Town by town: checkbowser.app/fuel-prices/northern-rivers/ (Tweed has its own page on there too. I built it, free, no ads, and it's on Android now)

### r/MidNorthCoastNSW: a new post (a month of data)
**Title:** Bonny Hills beat the cheapest servo in Port Macquarie town on 27 of the last 28 days

> Last month I noticed Bonny Hills had unleaded at basically Sydney prices. A month of FuelCheck data later (17 Nov to 14 Dec, cheapest unleaded in each town each day), it's not a one-off:
>
> - Independent Bonny Hills was cheaper than the cheapest in Port Macquarie town on 27 of 28 days, by about 4c on average.
> - It was cheaper than the cheapest in Coffs every single day, by about 6c.
> - Coffs was dearer than Port on 24 of the 28 days, but only by about 2c.
> - Today [14 Dec]: Bonny Hills 195.9 (that price hasn't moved in two weeks), Port Macquarie town's cheapest 198.9 (Independent Port Macquarie and Mobil Ocean Drive), Coffs's cheapest 201.5 (United and Mobil).
>
> Not a huge gap, but it's every day. Prices only, no forecast for this area (mine only does Sydney). Cheapest 20 in each area: checkbowser.app/fuel-prices/port-macquarie/ (I built it, free, no ads)

### r/bluemountains: a new post (or a comment on your own thread)
**Title:** For a month, Katoomba's cheapest unleaded was dearer than the big Jamisontown servos every day, by 13c on average

> Following up on my post last month. I've now got a month of FuelCheck prices (17 Nov to 14 Dec), comparing the cheapest unleaded in Katoomba with the 7-Eleven and BP at Jamisontown each day. Katoomba was dearer on all 28 days, by 13c on average (8c to 18c). That's about $6.50 on a 50L tank.
>
> Today [14 Dec] it's 203.9 at EG Ampol and BP Katoomba against 194.9 at Jamisontown, and Penrith's cheapest is lower again (185.9 at 7-Eleven Penrith South).
>
> Last time the Sydney forecast (the mountains count as Sydney) said wait, about 8c lower in a week, and it was right. Now it's the opposite. It's been 90 days since the last price jump, the margin over wholesale is about 2c against a usual 12c, and it puts the chance of a jump within a week at about 41%. So if you're due, fill this week, ideally on the way down the hill.
>
> checkbowser.app/fuel-prices/katoomba-2780/ (I built it, free, no ads, Android app too)

**As a comment instead** (if a second post feels too soon):

> Update for anyone who saw this: the wait call held, and Sydney prices kept falling for another week and a half, down to about 190c. Katoomba's stayed dearer the whole time, 13c over the Jamisontown servos on average across the month. Now it's flipped to "fill up this week": 90 days without a jump and about a 41% chance of one within the week.

### r/econometrics: a follow-up (a new post, or a comment on your thread)
Reread the replies to your first post, and credit anyone whose suggestion you used (for example, scoring in cents against always-wait came from Reddit comments on 20 Nov).

**Title:** Follow-up on scoring a three-way fill/wait petrol call: what I went with, and how would you test the live record?

> A few weeks ago I asked here about an honest baseline for a daily fill-now / wait / no-rush call on Sydney petrol prices. Where I landed:
>
> - **A skill score.** Gerrity on the three ordered outcomes (fall of 1c or more, flat, rise of 1c or more over the next week): 0.73 over a 2021–26 walk-forward, 0.48 over the last 12 months (the cycle broke for a while in 2026).
> - **Cents, against the best constant call.** Over the last 12 months, following the call saved about 2.3c a litre against filling up on the day you check. Always-wait came out at about −0.1c.
>
> Now the part I'm less sure about. Live, never-revised calls since 22 Oct: 46 scored, 35 right, 9 close, 2 wrong. But 43 of those 46 fell in one long price slide, when "wait" is the easy answer. In the backtest about a third of days are "fill" calls, so the live class balance is nothing like it. The first live "fill" call (6 Dec) was right, and more are pending.
>
> Each call is scored over a 7-day window, so consecutive days overlap and the errors are heavily autocorrelated. What would you use to say whether the live record beats always-wait? Block bootstrap with 7-day blocks, Diebold–Mariano on the loss differential with a HAC variance, or just wait for a few more cycles?
>
> Method and every live call: checkbowser.app/fuel-price-forecast/accuracy/ (the skill scores are in the site's public track.json; the page doesn't show them yet)

### r/CostOfLivingAU: a comment on your own 23 Nov thread (no new post yet)
A second post in the same sub within a month risks looking like promotion. Comment now, and save a new post for the Christmas road trip (Phase 2) if the sidebar allows it.

> Update, since this was a few weeks ago: the call in the post (prices keep easing about 8c, small chance of a jump) held, and prices fell about 8 or 9c that week. It's the other way round now. Sydney's at 90 days without a jump, margins over wholesale are very thin, and it says fill up this week (about a 41% chance of a jump within the week). If you're driving anywhere over Christmas, I'd fill before you go. Regional prices are mostly higher; around Tweed they've been about level with Sydney.

## Also this week: the jump window (web only)

**Check before each send:** the cycle page (https://checkbowser.app/petrol-price-cycle/) still says "A jump looks likely soon". If the jump has started, skip to "After the jump" below.

### Search Console: low value (revised 15 Dec)
The Christmas and app comparison pages were re-crawled on 8 Dec after your indexing request, and Google still declined both. More requests won't change a site-level judgement. Links and mentions will (SEO audit, 15 Dec: `docs/SEO.md`, PR #93). Skip the indexing clicks.

### News pitch (owner sends from checkbowser@gmail.com)
> **Superseded on 16 Dec:** send the version on the owner's private outreach page instead. It has 16 Dec figures, honest wording on the pending "fill up" calls, and where to send each one. Don't send this copy.

To motoring and consumer reporters (the list is in `docs/OUTREACH.md`; keep names and the log of who was pitched out of this repo). Send in the morning; one email per outlet.

> **Subject:** Sydney petrol: 90 days without a price jump, and a forecast says fill up before Christmas
>
> Hi [name],
>
> Sydney's petrol price cycle has gone 90 days without a jump [14 Dec]. That's more than twice the usual 37, and longer than any gap in Check Bowser's records back to 2019 (the longest before this was 79 days, 26 February to 16 May 2026). The Unleaded 91 median slid from about 237c at the start of November to about 190c by 2 December and has held there (190.9c [14 Dec]). Margins over wholesale are down to about 2c a litre, against a usual 12c. That squeeze is what usually ends a cycle.
>
> Check Bowser, an independent forecast built on the NSW Government's FuelCheck prices, puts the chance of a 5c-plus jump within a week at about 41%, and expects about 198c on Christmas Day [14 Dec]. In 5 of the last 7 Christmas holidays, Sydney prices jumped at some point between 10 December and 10 January.
>
> The cycle has been irregular this year. The ACCC noted it had mostly stopped after the February oil shock. In the last 12 months Sydney had 7 price jumps, typically 21c a litre, against about 37c in normal years [14 Dec, /petrol-price-cycle/]. The cycle is still there, but the jumps have been smaller, so a jump now may be smaller than the old 30c-plus ones.
>
> What makes it different from "prices tipped to rise" is that every call is scored in public a week later. Replayed over the year to 19 November, using only what was known each day, it was right on 68% of days, against 50% for simply always waiting. Since its live calls began on 22 October: 46 scored, 35 right, 9 close and 2 wrong. It said "wait" through the whole slide, with the two misses at the very bottom. Its first live "fill up" call, on 6 December, was right. It has said "fill up" since the 9th, and those calls are scored from the 16th, right or wrong, on the site.
>
> Happy to explain how the cycle works or send a chart. Today's forecast: https://checkbowser.app/fuel-price-forecast/ and the Christmas history: https://checkbowser.app/petrol-prices-christmas/
> It's also a free Android app now: https://play.google.com/store/apps/details?id=com.nathann2997.fuelforecast
>
> [Your name]
> Check Bowser · checkbowser.app · checkbowser@gmail.com
> It's a forecast for planning, not advice. Independent: not the NRMA or the NSW Government.

### r/AusEcon: a follow-up (lower priority: not in the owner's top five)
**Open your original post first and check its wording.** The draft (18 Nov) shared three findings and a live scorecard, and made no call about a jump. Use a comment on your own thread; post only if the sub's rules allow follow-ups.

> A month ago I posted my Sydney fuel price model here, with the finding that the best predictor isn't oil. It's how spread out station prices are (when the dearest stations pull well above the median, a jump is usually close), then the retail margin over terminal gate against its own past-year level. I also said the live record (20 calls, all "wait") was no better than the baseline yet. Figured I owed an update.
>
> Since then there's been no jump. U91 slid from about 210c to a low of 189.9c on 2 Dec and has sat flat around 190c since. The margin went with it: it's now about 2c over terminal gate against a typical 12c. We're at day 90 without a jump, longer than any gap in my data back to 2019 (the previous longest was 79 days, Feb to May this year, during the oil shock).
>
> So the model has flipped. It gives about a 41% chance of a 5c+ jump within a week, and the call is "fill up this week". Since live calls started on 22 Oct (never edited after the fact), 35 of the 46 scored so far were right, 9 close and 2 wrong, though nearly all came during the slide, when saying wait is easy. The first "fill" call (6 Dec) was right, and more are pending. (The yearly backtest figure is now 68% vs 50% for always-wait, down from the 72% I quoted then. The year it covers has moved on, and the replay has been rerun since.)
>
> Everything's scored publicly: checkbowser.app/fuel-price-forecast/accuracy/

**Before posting:** check `stats.margin_now` in `https://checkbowser.app/api/v1/forecast.json`, the jump chance on the cycle page (the published figure, after its floor), and that `ctx.importance_h7` (the 7-day price model's gain shares) still ranks `hi_spread` (p90 minus median) first, then `margin_vs_365`, then `mom3`.

### r/AussieFrugal (only with the mods' written permission)
The rule (research, 11 Dec): "Self-promotion is explicitly forbidden unless prior permission is obtained from the Moderation team"; promoting your own site without it "will result in a ban". Send this modmail first, and post only if they say yes:

> Hi mods, I built a free NSW petrol price tracker (no ads, no account) on the NSW FuelCheck data. I'd like to share a short post on what actually saves money on fuel: picking the station is worth about $6–7 a tank on a typical day in Sydney, and some neighbouring regional towns have been $3–6 a tank apart on average, with the same town dearer every day for a month. Fine to post with a link, or would you rather I leave it out?

Lead with what saves the most, which is the station, not the day. **Title:** Where you fill matters more than when (a month of NSW servo prices)

> I've been tracking NSW servo prices on the FuelCheck data, and the most useful thing I've found is boring: picking the servo beats picking the day. In Sydney the cheapest tenth of stations sit about 13c a litre under the median on a typical day, about $6.65 on a 50L tank. Out of town it's even more consistent. Over the last month Katoomba's cheapest was dearer than Jamisontown's every day, by 13c on average, and Ballina's dearer than Lismore's every day, by about 6c.
>
> Timing is worth less most weeks, about a dollar a tank. This week is an exception in Sydney: 90 days without a price jump, margins very thin, and my forecast puts a jump within a week at about 41%.
>
> Disclosure: I built it. It's called Check Bowser, free, no ads or account, and the forecast only covers Sydney. checkbowser.app

### r/sydney (Daily Thread comment only, no post)
The rule: "If you have something you want to promote, you will need to have been an active member of the community." So no post with a link; a useful comment in the Daily Thread is fine.

> Petrol PSA: Sydney hasn't had a price jump in 90 days, which is very long for the cycle, and margins over wholesale are very thin. If you're due to fill up before Christmas, this week is probably the time. Median U91 is about 191c.

Add the link (checkbowser.app) only if someone asks where the numbers come from. Then say you built it.

### Reply template for "why is petrol so expensive / is it going up?" threads
No link unless someone asks. In r/australia, never: its rule 11 bans posts *or comments* that promote a product.

> We're near the bottom of the Sydney cycle right now, actually. U91's median is about 191c, down from about 237c at the start of November. The catch is it's been 90 days without a jump and margins over wholesale are very thin, so a jump looks fairly likely soon (I run a forecast that puts it at about 41% within a week). If you can, fill up this week.

### Whirlpool (a reply in an existing Sydney price-cycle thread, Automotive › Fuel)
Whirlpool tolerates your own project when the post adds to the discussion, not when it advertises. Join a live thread; don't start one.

> Some numbers for the thread, since I've been tracking the Sydney cycle closely (disclosure: I run a forecast off the FuelCheck data, Check Bowser). We're at day 90 since the last jump on 15 Sep. The U91 median is down from about 237c at the start of November to about 191c, and the margin over terminal gate is about 2c against a usual 12c. Jumps this year have been smaller: 7 in the last 12 months at typically 21c, against about 37c before. My model puts a 5c+ jump within a week at about 41%. Anyone seeing stations start to move yet?

### Instagram story / Facebook / WhatsApp (your own accounts)
These sent a steady trickle before. Use the homepage link (checkbowser.app): its preview image shows today's call, and the Play banner is on it.

> Sydney drivers: no petrol price jump in 90 days. Check Bowser puts the chance of one this week at about 41%, so fill up this week 👀 It's on Google Play now too. checkbowser.app

### After the jump (or after a week without one)
Post the result in the same places, either way. This is the credibility that makes the next round work.
- **If it jumped:** "It jumped on [date], [x]c in [n] days. The 'fill up' call on [date] would have saved about $[x] on a 50L tank against waiting a week." Use the numbers on `/fuel-price-forecast/accuracy/` once the call is scored.
- **If it didn't:** "No jump yet, so the 'fill up today' calls from 9 Dec scored [close/wrong] (the 6 Dec 'this week' call was right). Here's why the top of a cycle is harder to call than the slide." Honesty here is worth more than a win.

## Play is live: the lasting links (this week too)

**Already done by other sessions:**
- links between the site and the app (PR #85);
- `sameAs` and `MobileApplication` in the structured data (PR #85);
- the dashboard's Play banner (PR #89).

Space the posts below over the week, with the follow-ups above.
- **Owner, Play Console:** check which version is in production (1.1.1 or later, see the top of this plan).
- **NSW API showcase form:** the text, Play link included, is ready in `docs/OUTREACH.md` §3. It's a government link and it lasts.
- **"Add us" emails to app roundups**, from checkbowser@gmail.com, one each (targets in the channel tables below):

> **Subject:** A NSW fuel app for your roundup, with a publicly scored forecast
>
> Hi [name],
>
> I saw your [article title]. I've just launched Check Bowser on Google Play, a free NSW and ACT fuel app built on the NSW Government's FuelCheck prices. What it adds to the apps you list: it tells Sydney drivers whether to fill up today or wait, and every live call is scored publicly a week later. Replayed over the past year, it was right on 68% of days, against 50% for always waiting. No ads, no account.
>
> If it's useful for a future update: https://play.google.com/store/apps/details?id=com.nathann2997.fuelforecast · website https://checkbowser.app
>
> [Your name], Check Bowser · checkbowser@gmail.com

- **Android app showcase post** (r/droidappshowcase: use its sidebar template, one app post a week; the listing is Australia only, so say so):

**Title:** [Android] Check Bowser: tells you whether to fill up today or wait (Sydney), with cheapest fuel across NSW & ACT

> I built this because I was sick of filling up the day before prices jumped 30c. It reads the NSW Government's FuelCheck prices several times a day and gives Sydney drivers one call: fill now, or wait. The forecast is backtested to 2021 and every live call is scored publicly a week later, misses included.
>
> Also: cheapest stations near you on a map, every station's price history, alerts before a likely jump, widgets, fill logging. Free, no ads, no account, location stays on the phone. It's on Android, in Australia's Play Store only, since the data is NSW and ACT (the forecast is Sydney only).
>
> [Play link with `&referrer=utm_source%3Dreddit%26utm_campaign%3Dlaunch`]
>
> Would love feedback on the widget especially.

- **Your own networks:** an Instagram story, a Facebook post, the group chats behind the 24 Nov spike, and LinkedIn if you want (a side-project launch post often travels in a work network: your call).

> Check Bowser is on Google Play 🎉 It tells you whether to fill up today or wait (Sydney), and where fuel's cheapest near you across NSW and the ACT. Free, no ads. If you drive, give it a go and tell me what's annoying: [Play link]

## Phase 2: one event at a time (Dec 2026 to Feb 2027)

| When | Hook | What to do |
|---|---|---|
| The jump (any day now) | The forecast scored in public | "After the jump" above, in the same threads. A news follow-up only to reporters who replied. |
| Mid-December | The NRMA usually issues a Christmas fuel release (it did in 2023 and 2024) | Reply with your own data the same day, in threads about the release. A reporter who covers it is a natural pitch. |
| Fri 18 Dec to Mon 28 Dec | NSW and ACT school holidays start on 18 Dec. Christmas is a four-day weekend (Fri 25 to Mon 28; Boxing Day falls on a Saturday) | One post in a sub like the five (table below) or on Facebook: regional prices against Sydney's for the road trip ("fill in Sydney before you head up the coast; around Tweed, fill there"). Numbers from the region pages (`/fuel-prices/{region}/`). Prices only outside Sydney, no forecast wording. A Christmas post in r/CostOfLivingAU, if the sidebar allows a second post. |
| Fri 1 to Sun 3 Jan | New Year long weekend, the drive home | Comments only, if the cycle page has news. |
| 5–16 Jan | January news lull | A "Sydney petrol in 2026" data story: the oil shock, the excise cut, the cycle that stopped and restarted, the record gap. Pitch it as a story, not a product. **Build first:** `/petrol-price-history/` (`docs/SEO.md`, 26 Nov research) as the page it links to. That page is a link asset for years. Mid-January also brings two months of regional data: a follow-up for whichever regional subs did best. |
| Tue 26 Jan | Australia Day, on a Tuesday, so many people take the Monday off. NSW Eastern holidays end Wed 27 Jan, Western Wed 3 Feb | Short posts and a pitch only if the cycle page says "A jump looks likely soon". Otherwise skip: no news, no post. |
| Mon 1 Feb | Excise indexation (secondary sources say 53.7c/L since 3 Aug 2026, unverified; the February rate isn't published yet) | A page on the excise change (`docs/SEO.md`: rate from the ATO page on the day) and one pitch on what it adds at the pump. |
| Every 4–5 weeks | Each new cycle | One new community per cycle, unique text, leading with something local or new. |

## Subs like the five best (research, 14 Dec)

**Sources:** a research pass on 14 Dec, using Subriff's summaries (member counts as of 12 Oct 2026). Reddit blocks automated reads, and Subriff only tracks subs above about 5,000 members. So **most small regional subs couldn't be checked from here.** r/NorthernRivers and r/MidNorthCoastNSW are below that size too, so small doesn't mean dead. When a sub last had a post is unverified everywhere: open each one logged in before you write for it.

### Top picks

| # | Sub | Members | Rule (quoted, or unverified) | Angle | Note |
|---|---|---|---|---|---|
| 1 | r/povertyaus | 23.8k | "Links to your own content are permitted as long as associations and personal gains are disclosed" (Subriff's wording: confirm in the sidebar) | Free, no ads; where and when to fill | Draft below |
| 2 | r/learnmachinelearning | 685k | "Do share your works and achievements, but do not spam"; "at most once per week" | What a walk-forward backtest taught me | Draft below |
| 3 | r/Penrith | 5.1k | "Keep it local (within the boundaries of Penrith City Council)" | Today's cheapest in the Penrith area; the Sydney forecast applies | **Check first whether you posted here on 18–19 Nov** (it was on that list). Draft below |
| 4 | r/statistics | 634k | Posts need a tag such as [D] | The overlapping-window testing question | Held: only if the econometrics thread goes quiet. Draft below, no link |
| 5 | r/academiceconomics | 47k | Unverified (automated summary only) | The r/econometrics follow-up, new title and text | Write it fresh if econometrics responds well |
| 6 | r/AUfrugal | 51.6k | Rule 1: "This is not a sub to tout for business or clients" | Station choice beats timing | Mods first. It was on the 18 Nov list: check you haven't posted |
| 7 | r/aus | 30.3k | Rule 5: "No self-advertising of your product or business", but mods may approve useful products | NSW regional price gaps | Mods first |
| 8 | r/MachineLearning | 3.1M | "Limited self-promotion is tolerated"; [P] tag; non-arXiv link posts only at weekends | A [P] self-post on beating the no-change baseline | Strict; optional |

**Not worth it:**
- r/forecasting: about 900 members, and nothing posted since 2021–22.
- r/Economics: original sources only.
- r/OperationsResearch: bans self-promotion.
- r/datascience: 1 promo post in 10.
- r/AskStatistics: "not a place to promote other sites".
- r/EverydayRewards: mods first, low fit.
- r/BestAussieMarkdown: deals only.
- Rideshare and delivery driver subs: no Australian one found, and the big ones are mostly US.

### Regional subs: find them by hand, then use the template
Search Reddit, logged in, for the towns below. Use only subs with posts in the last month. Each town has a region page with its 20 cheapest stations.

Region medians for U91 on **[14 Dec]**, against Sydney's 190.9c, from `stations.json` `regions` (today's snapshot only):

| Region page | Median | Against Sydney | Subs to look for |
|---|---|---|---|
| `/fuel-prices/nowra-and-shoalhaven/` | 191.9 | +1.0c | r/Nowra (last seen active May 2025), r/Shoalhaven, r/southcoastnsw |
| `/fuel-prices/hunter-valley/` | 192.9 | +2.0c | r/huntervalley, r/Maitland |
| `/fuel-prices/tweed-heads/` | 193.9 | +3.0c | r/tweedheads |
| `/fuel-prices/wagga-wagga/` | 196.7 | +5.8c | r/WaggaWagga, r/Riverina |
| `/fuel-prices/bathurst/`, `/fuel-prices/orange/` | 196.9, 197.5 | +6.0c, +6.6c | r/bathurst, r/OrangeNSW |
| `/fuel-prices/goulburn/`, `/fuel-prices/southern-highlands/` | 198.9 | +8.0c | r/Goulburn, r/SouthernHighlands |
| `/fuel-prices/tamworth/`, `/fuel-prices/dubbo/` | 199.1, 199.9 | +8.2c, +9.0c | r/Tamworth, r/Dubbo |
| `/fuel-prices/albury/` | 200.9 | +10.0c | r/Albury, r/albury_wodonga |
| `/fuel-prices/taree-and-forster/` | 203.5 | +12.6c | r/MidNorthCoastNSW: already used, so a comment there |
| `/fuel-prices/armidale/`, `/fuel-prices/lithgow/`, `/fuel-prices/griffith/` | 204.9, 204.9, 205.9 | +14 to +15c | r/armidale, r/lithgow, r/Griffith |

Wollongong, the Central Coast, Newcastle and Canberra have subs whose rules limit you to comments or require mods first (see the rules table below).

**Template** (the shape that worked: two or three local prices, one practical line, the footnote). Open the region page, pick two neighbouring towns with a real gap, and check that their prices are fresh (the page shows each price's age):

> **Title:** [Town A] vs [Town B] petrol today: [x]c apart for a [n] minute drive
>
> - [Town A]'s cheapest unleaded today is [price] at [station].
> - [Town B]'s cheapest is [price] at [station].
> - Sydney's median is [price], for comparison.
>
> If you're in [Town B] and heading to [Town A] anyway, fill there. That's about $[x] on a 50L tank.
>
> Prices only, from NSW FuelCheck. I don't have a forecast out here, just Sydney. Cheapest 20 in the area: checkbowser.app/fuel-prices/[region]/ (built it myself, free, no ads)

From mid-January there are two months of station history, enough for a "[Town B] paid more than [Town A] on [n] of [m] days" post like the three above. A session can compute it from `/api/v1/station/<id>.json` (the cheapest U91 per town per day).

### r/povertyaus (confirm the disclosure rule in the sidebar first)
**Title:** Free way to spend a bit less on petrol in NSW (I made it, no ads, no account)

> Not trying to sell anything, it's free and stays free. I built a site on the NSW government's FuelCheck prices because fuel was one of the bills I could actually do something about.
>
> What I've found makes the biggest difference, in order:
> 1. **Which servo.** The cheapest servos in Sydney (the bottom tenth) usually run about 13c under the middle of the pack, so roughly $6–7 on a 50L fill. Out of town it's even steadier: in some places one town has been dearer than its neighbour every day for a month, by $3–6 a tank on average.
> 2. **When, in Sydney only.** Prices drop slowly for weeks, then jump. Filling just before a jump instead of just after saves more. Right now it's been 90 days without one, so if you're in Sydney and due, this week is probably better than next.
> 3. **The day of the week barely matters,** about half a cent a litre.
>
> It's checkbowser.app, and there's an Android app. Disclosure: I made it and I don't make money from it.

### r/learnmachinelearning (once a week at most)
**Title:** What a walk-forward backtest taught me about forecasting petrol prices (LightGBM, 2021–2026)

> I've been forecasting the Sydney median petrol price 1–14 days ahead with LightGBM, refit every month from 2021 using only the data available at the time. Some things I learned that weren't in the tutorials:
>
> - **The naive baseline is the real opponent.** "Tomorrow equals today" is very hard to beat a day out. At 7 days the model's error is 4.9c a litre against 11.1c for no-change. That gap is the only number that matters.
> - **Accuracy lies when the classes are lopsided.** Prices slide slowly most days and jump suddenly, so always saying "wait" was right 63% of the time over 2021–26. The model's 82% sounds great until you put the 63% beside it. I now report cents saved and a skill score as well.
> - **Regimes break models.** The 2026 oil shock stopped the usual cycle for months. Over the last 12 months the call was right 68% of the time against 50% for always-wait, much worse than the full backtest.
> - **The best feature wasn't the obvious one.** It wasn't oil. It was how far the dearest stations sit above the median.
>
> Every live call is scored publicly a week later, if you want to see how it's going out of sample: checkbowser.app/fuel-price-forecast/accuracy/

### r/statistics ([D] tag; no link unless someone asks). **Hold:** it asks the same question as the r/econometrics follow-up, so post it only if that thread goes quiet, and only if you didn't post in r/statistics in November
**Title:** [D] Testing a daily forecast against a constant baseline when each score covers an overlapping 7-day window

> I score a daily three-way call (prices will fall, stay flat or rise over the next 7 days) against what actually happened, and compare it with the best constant call. Live there are 46 scored days. Each day's outcome window overlaps the next six, so the errors are strongly autocorrelated, and the live period happens to be mostly one regime (a long decline). Is a moving-block bootstrap with 7-day blocks reasonable for a confidence interval on the accuracy difference, or is a Diebold–Mariano test with a HAC variance the better tool at this sample size? Or is 46 overlapping days just too few to say anything?

### r/Penrith (only if you didn't post here in November; keep it local, per its rule)
**Title:** Cheapest unleaded around Penrith today, and why this is probably the week to fill

> Quick local one. Cheapest unleaded in the Penrith area this morning [14 Dec]: 185.9 at 7-Eleven Penrith South, 189.9 at Budget South Penrith and 193.9 at OTR Jamisontown. The Sydney median's about 191, so the south Penrith servos are under it.
>
> On timing: Sydney hasn't had a price jump in 90 days, which is a long stretch for the cycle, and the forecast I run gives about a 41% chance of one in the next week. If you're getting low, I'd go this week rather than next.
>
> checkbowser.app/fuel-prices/penrith-2750/ (I built it, free, no ads)

## Where to post (channel research, 11 Dec)

**Sources:** a research pass on 11 Dec. Reddit and its mirrors refuse automated reads, so subreddit rules come from Subriff's rule summaries (member counts as of 12 Oct 2026) and a SaaSCity audit (24 Nov 2026). Subriff's automated summaries are cautious: it says r/AusEcon allows no self-promotion, yet that post did well. **Read each sidebar before posting.** Quoted rules were found as quoted; the rest is unverified.

### Ranked by value for the hour spent

| # | Channel | Why | Effort | When |
|---|---|---|---|---|
| 1 | "Add us" emails to fuel-app roundups that were updated in 2026 (table below) | Lasting links from established Australian sites, exactly what search needs | 15 min each | This week (Play is live) |
| 2 | News pitch while "A jump looks likely soon" shows | Biggest upside; a mention is a strong link | 1 hr | Now |
| 3 | r/AusEcon follow-up, and comments on your own old threads | Follows up posts that did well, with the live record and a call people can now check | 30 min | Now |
| 4 | Whirlpool, Automotive › Fuel subforum: join an existing price-cycle thread with the scorecard | Long-running Australian threads that rank in Google. Discussion of your own app is tolerated if it "encourages discussion and not merely serves to advertise" (search snippet; the wiki returned 403) | 45 min | Now, then after the jump |
| 5 | NSW API showcase form (`docs/OUTREACH.md` §3) | A government link that lasts | 15 min | This week |
| 6 | Startup Daily (news desk) | Story: a solo Sydney builder whose forecast is scored in public. **Owner decision:** it puts your name to Bowser | Pitch | Within a week of launch |
| 7 | OzBargain "Free Websites & Software Megathread 2026" (ozbargain.com.au/node/975009, active 10 Dec) | Large Australian audience. **Only if a moderator says yes:** the comparison-site rule ("site operators can not post comments… promoting their own site") is why OzBargain was skipped. Ask via Talk With a Moderator | Ask first | After launch |
| 8 | r/indiehackers (196k): one post per product, SHOW IH flair, "for feedback and critique not advertisement" | Builder story, a lasting thread | 30 min | After launch |
| 9 | Show HN | Fits its rules (usable without signing up). A UK fuel-map Show HN got 20 points | 1 hr | After launch, a weekday morning US time |
| 10 | r/droidappshowcase (about 18–25k): "1 app post per week per account", a direct Play link, the sidebar template, an account over 24 h old with 2+ karma | The Android launch post. **The Play listing is Australia only, so most readers can't install it**; expect feedback, not users | 30 min | This week |

### App roundups to email (this week, one each, from checkbowser@gmail.com)

| Outlet | Article | Updated | Lists | Note |
|---|---|---|---|---|
| Savings.com.au | savings.com.au/car-loans/what-are-the-top-fuel-finder-apps (moved; checked 16 Dec) | 1 Oct 2026 | Petty, 7-Eleven, PetrolSpy, MotorMouth, Fuel Map, Pumped ("a Sydney startup") | Best fit: already lists small apps |
| AutoGuru | autoguru.com.au/car-advice/articles/apps-that-help-find-which-fuel-price-is-right | 30 Nov 2026 | FuelCheck, Vroom, 7-Eleven, Fuel Map, PetrolSpy, Simples | Maintained |
| Citro | joincitro.com.au/news/best-fuel-apps | 13 Jul 2026 | Simples, EzySt, Petty, Pumped, PetrolSpy | Lists small apps |
| Canstar | canstar.com.au/budgeting/fuel-apps/ | 24 Mar 2026 | PetrolSpy, Fuel Map, MotorMouth, Vroom, loyalty apps | High-authority link |
| CyberShack | cybershack.com.au/consumer-advice/best-fuel-price-app-australia/ | 1 Apr 2026 | FuelCheck, Petrolmate, PetrolSpy (state by state) | Has covered a newcomer before |
| CHOICE | choice.com.au/transport/cars/general/articles/cheap-fuel-apps-review | 29 Sep 2022 | 15 apps | Out of date: ask whether a retest is planned |

No fuel-app list was found at Drive, CarExpert, Lifehacker, Gizmodo, Kidspot, news.com.au, Mozo or Money Magazine. NRMA and Finder run their own tools, so they are unlikely to list Bowser.

### Subreddit rules as of 11 Dec (Subriff summaries)

| Sub | Members | Rule | What to do |
|---|---|---|---|
| r/sydney | 791k | Promotion only from "an active member of the community" | Daily Thread comment, no link |
| r/AussieFrugal | 271k | Self-promotion "explicitly forbidden unless prior permission"; doing it anyway "will result in a ban" | Modmail first (text above) |
| r/canberra | 159k | Rule 7: "No advertising, classifieds, or self-promotion posts." | **Don't post the r/canberra draft in `docs/MARKETING_NSW_ACT.md`.** Comment only (its draft 2) |
| r/australia | 2.9M | Rule 11 bans posts or comments "for the purposes of promoting products" | Nothing with a link, even in comments |
| r/australian | 225k | "Self-promotion is not allowed unless approved by a moderator" | Modmail first |
| r/wollongong | 33k | Rule 6: exceptions for "well-written community posts with genuine value… Message the mods first" | Modmail first |
| r/newcastle | 78k | Rule 4: "Don't … shill whatever service you have" | Comment only |
| r/nsw | 22k | "No spam (referrals, advertisements…)" | Comment only |
| r/CarsAustralia | 309k | No self-promotion (automated summary) | Lead with your own data (the diesel gap draft); check the sidebar |
| r/webdev | 3.3M | Project posts "limited to Showoff Saturday" | Saturdays only |
| r/dataisbeautiful | 21.8M | [OC] posts must give the data source and tools in the first top-level comment | The chart in the post, the link in that comment |
| r/SideProject | 868k | Exists for sharing projects | Fine after launch |
| r/CostOfLivingAU, r/centralcoastnsw, r/queanbeyan | – | Not in the trackers | Read the sidebar |

**Not worth it:** r/AppHookup (bans "apps that are always free"), r/micro_saas (SaaS only), r/Android (own apps only from accounts three months old with a posting history there), r/startups (only its quarterly thread), Product Hunt (global audience, no Australian fuel-app launches seen: a backlink at most), Facebook groups (none checkable without a login; if you try ACT Fuel Watch or a "Mums on a Budget"-type group, ask the admin first).

## Measuring it

- **Web, people by where they came from, per day** (PostHog SQL; the floor estimate from `docs/ANALYTICS_PLAN.md`, so crawlers aren't counted):

```sql
SELECT dd, ref, count() people FROM (
  SELECT distinct_id, toDate(timestamp) dd,
         argMin(properties.$referring_domain, timestamp) ref,
         countIf(event = '$pageview') pv,
         countIf(event NOT IN ('$pageview', '$pageleave')) act,
         any(properties.$device_type) = 'Mobile' mob
  FROM events
  WHERE properties.$lib = 'bowser-web' AND NOT properties.internal
    AND timestamp > now() - INTERVAL 30 DAY
  GROUP BY distinct_id, dd)
WHERE pv >= 2 OR act > 0 OR mob
GROUP BY dd, ref ORDER BY dd, people DESC
```

  The tracker never sends the address's query string, so UTM tags on links to the website are not recorded. Tell posts apart by date and referrer, and log each post (sub, date, link, upvotes, comments) by hand, somewhere private: this repo is public. Ignore `m.baidu.com` and `(null)` bursts: they are crawlers.
- **App installs:** new installs per day are first `app.opened` per id (PostHog). On Play, use a tagged listing link per channel (`&referrer=utm_source%3D<channel>%26utm_campaign%3Dlaunch`) and read Play Console's acquisition report by traffic source; check after a week that the tags show up there.
- **Search Console, weekly:** impressions for "check bowser", "checkbowser" and "bowser fuel" (brand), and clicks to the pages the posts link to. Expect nothing until the December core update finishes; then read it a week later.
- **Targets to the end of January:**
  - 50+ new installs in the two weeks from 14 Dec (the best week so far was 38);
  - weekly active installs back above 20;
  - at least 3 lasting links from other sites (the NSW API showcase, one roundup article, one news mention);
  - "check bowser" showing in Search Console.

## Rules for every post

- Casual and first person, short paragraphs, one link at the end, "I built it" up front. No tables or headings on Reddit.
- Never reuse text across subs. At most one or two new posts a day. Check that your profile shows your posts when you're logged out (a shadowban hides them everywhere).
- Read each sub's rules and pinned posts first; message the mods when unsure.
- The forecast is Sydney only. No iPhone app, no paid tier, no GitHub links. The contact is checkbowser@gmail.com.
- Numbers only from the live site on the day. A jump is a chance, never a prediction. It's a forecast, not financial advice.

## Questions for the owner

1. Did the five best posts (and r/AusEcon) go up roughly as drafted? The follow-ups build on them. Reread each one before replying or posting again.
2. Apart from those six, which subs did you post in on 18–19 Nov ("posted in them all") and 23–24 Nov? Anywhere already used gets a comment on your old post, not a new post.
3. What sent 23 people from phones on 24 Nov?
4. Which version is in production on Play (it needs to be 1.1.1 or later)?
5. The Play title: keep "Bowser", or change to "Check Bowser" (the site's name since 8 Dec)?
