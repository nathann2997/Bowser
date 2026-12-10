# Launch plan: Check Bowser goes public on Google Play (written 2026-12-11)

Strategy, plan and ready-to-post content for the production launch. Nothing here was posted or sent: everything that speaks for Bowser in public is the owner's to send (`docs/OUTREACH.md`). Numbers marked **[11 Dec]** are from the live site that day. Refresh them from the page named beside them on the day you post. The site rebuilds five times a day.

## Where things stand (11 Dec)

- **Play:** 1.0.1 is in the closed test. 1.1.1 (versionCode 12) is an internal-track draft that hasn't been rolled out or checked on a phone (HANDOFF → Owner to do). Production needs 12+ testers opted in for 14 days in a row, then "Apply for production" in Play Console. Google's review usually takes up to about a week.
- **Google search has stopped sending people.** Impressions ran at about 150 a day from 18 to 24 Nov and have been 0 to 16 a day since the November core update (25 Nov). Only the homepage is indexed. `/fuel-price-forecast/` and `/petrol-prices-christmas/` are "crawled, currently not indexed". The December core update was announced on 24 Nov and hadn't started by 8 Dec. Until it finishes, more pages or rewrites won't move search (`docs/SEO.md`). **Links and people talking about Check Bowser are what move it.**
- **Visitors:** a floor of 1 to 13 real web visitors a day since 27 Nov (PostHog). App installs active each week went 23 (week of 16 Nov) → 22 → 16 → 7 (week of 7 Dec).

## What worked before (evidence)

| When | What happened | Result |
|---|---|---|
| 18–19 Nov | Many local NSW subreddits on 18 Nov (owner: "posted in them all"), then r/AusEcon and r/bluemountains | Reddit referrals on 18–25 Nov, peaking at 7 people a day (web and Reddit app). 9 app installs on 19 Nov, the best day so far. Owner: AusEcon and bluemountains "did really well". |
| 19–25 Nov | Instagram and Facebook shares (owner's own) | 1 to 3 people a day from `l.instagram.com`, `m.facebook.com` and `l.facebook.com`. Small but steady. |
| 24 Nov | Something that sent 23 phone visitors with no referrer (a group chat or a message, most likely) | The best web day so far. **Owner: what was it?** |
| 19–25 Nov | Closed-test recruiting plus the posts | 38 new installs in 7 days, mostly 1.0.0/1.0.1 |
| 25 Nov on | No new posts. Google dropped the site. | Referrals near zero, installs 1 or 2 a week, weekly active installs down to 7 |

**What made the good posts good:**
- They gave each community something of its own first: the model's findings for r/AusEcon (the best predictor isn't oil, it's how spread out station prices are, and margins over wholesale), and a local price gap for r/bluemountains (Katoomba against Blaxland against Penrith). Bowser came second.
- They were casual and first person, with honest caveats ("where it falls over: oil shocks") and one link at the end. A structured, table-heavy reply was rejected (owner, 20 Nov: "reply like how a regular person would reply on a reddit thread").
- They made calls people could check. r/bluemountains (posted 20 Nov) said "wait if you can: the median is expected to be about 8c lower in a week", and it was: the 20 Nov call scored right, down 7.9c. Its refreshed draft also said no jump was coming soon, at 65 days, "because retail margins aren't squeezed yet"; check whether your post used that line. r/AusEcon (18 Nov) shared findings and a live scorecard ("20 calls, all wait… no better than the baseline yet"), not a call. **No jump came for three more weeks** (U91 fell from about 210c on 19 Nov to 189.9c on 2 Dec), and that is the follow-up story now.
- Commenters said FuelCheck and PetrolSpy already show prices. **Lead with the forecast**, and say where prices alone are enough.

**What didn't work:** nothing compounds yet. Each post gave a bump of about a week, and then traffic went back to near zero. Search, which should compound, collapsed. So the launch needs a **cadence** (something new to say at each cycle event) and **links that stay** (the Play listing, the NSW API showcase, app roundup articles, badge embeds, news mentions).

## Strategy

1. **Start now, before Play.** The jump window is open: on 11 Dec the cycle page reads "A jump looks likely soon" (day 87 since the last jump, about a 51% chance of a 5c-plus jump within a week, call "Fill up today"). That is the trigger `docs/OUTREACH.md` set for the news pitch, and the held r/sydney, r/AussieFrugal and r/CostOfLivingAU posts. It lands two weeks before Christmas. The website is the product here; the Play link can come later.
2. **Launch day on Play is a second, smaller wave:** app-specific channels (Android app showcases, the NSW API showcase, "best fuel app" roundups) and the people who already know Bowser.
3. **Then one event per cycle:** the jump itself, the Christmas road trip, the January news lull, Australia Day, the 1 Feb excise change. Something new each time, never the same text twice.
4. **Every post with a link names "Check Bowser" and checkbowser.app** (link-free comments, such as the r/sydney one, just give the numbers). The branded query has never shown in Search Console, and Google's AI Overview mixed the site up with an unrelated iOS app. People searching the name is a signal Google uses, and it fixes the mix-up.
5. **Honesty is the brand.** Quote the replay's last 12 months (to 19 Nov: right on 68% of days against 50% for always waiting; about $1.13 a 50 L tank against filling up the day you check), not the 82% since-2021 figure, and keep it apart from the live record (since 22 Oct): Reddit already said hit rates flatter. Say "about a 51% chance", never "a jump is coming". Say the forecast is Sydney only.

## Phase 0: now, while "A jump looks likely soon" shows (web only)

**Check before each send:** the cycle page (https://checkbowser.app/petrol-price-cycle/) still says "A jump looks likely soon". If the jump has started, skip to "After the jump" below. Refresh every **[11 Dec]** figure.

### Owner, 5 minutes: Search Console
URL Inspection → Request indexing for `https://checkbowser.app/fuel-price-forecast/` and `https://checkbowser.app/petrol-prices-christmas/`. Both are "crawled, currently not indexed" (checked 11 Dec), and they are where the news and the posts point. The Search Console connection Claude uses is read-only, so this has to be you.

### Owner, today: nudge the testers
Weekly active installs are at 7. The production form asks about tester engagement, and a jump is the moment Bowser is most useful. Send it to the closed-test group (WhatsApp or email), from you:

> Hey all, quick one. Sydney petrol hasn't had a price jump in 87 days, which is way longer than usual, and Bowser has just switched to "fill up today" for the first time since it went live. If you're due for fuel this week, open it and check before you fill. Also: if anything in the app annoys you or doesn't make sense, reply and tell me. I'm getting it ready for the public Play Store launch. Thanks for testing!

### News pitch (owner sends from checkbowser@gmail.com)
To motoring and consumer reporters (the list is in `docs/OUTREACH.md`; keep names and the log of who was pitched out of this repo). Send in the morning; one email per outlet.

> **Subject:** Sydney petrol: 87 days without a price jump, and a forecast now says fill up before Christmas
>
> Hi [name],
>
> Sydney's petrol price cycle has gone 87 days without a jump [11 Dec], more than twice the usual 37 and longer than any gap in Check Bowser's records back to 2019 [checked 11 Dec with the site's jump rule: the longest earlier gap was 79 days, 26 Feb to 16 May 2026]. The Unleaded 91 median slid from about 237c at the start of November to about 190c by 2 December and has held there (191.9c [11 Dec]), and margins over wholesale are down to about 3c a litre, against a usual 12c. That squeeze is what usually ends a cycle.
>
> Check Bowser, an independent forecast built on the NSW Government's FuelCheck prices, now puts the chance of a 5c-plus jump within a week at about 51%, and expects about 199c by Christmas Day [11 Dec]. In 5 of the last 7 Christmas holidays, Sydney prices jumped at some point between 10 December and 10 January.
>
> The cycle has been irregular this year. The ACCC noted it had mostly stopped after the February oil shock. In the last 12 months Sydney had 7 price jumps, typically 21c a litre, against about 37c in normal years [11 Dec, /petrol-price-cycle/], so the cycle is still there but its jumps have been smaller. A jump now may be smaller than the old 30c-plus ones.
>
> What makes it different from "prices tipped to rise": every call is scored in public a week later. Replayed over the year to 19 November, using only what was known each day, it was right on 68% of days, against 50% for simply always waiting. Since its live calls began on 22 October it said "wait" through the whole slide: 32 of 43 right, 9 close, 2 wrong (the two days at the bottom). It first leaned to filling on 6 December ("fill up this week") and has said "fill up today" since the 9th. Those calls are scored on the 13th and 16th, right or wrong, on the site.
>
> Happy to explain how the cycle works or send a chart. Today's forecast: https://checkbowser.app/fuel-price-forecast/ and the Christmas history: https://checkbowser.app/petrol-prices-christmas/
> There's also a free badge for your site that shows where Sydney is in the cycle: https://checkbowser.app/badge/
>
> [Your name]
> Check Bowser · checkbowser.app · checkbowser@gmail.com
> It's a forecast for planning, not advice. Independent: not the NRMA or the NSW Government.

### r/AusEcon: the follow-up (a comment on your own 18 Nov thread, or a new post)
**Open your original post first and check its wording.** The draft (18 Nov) shared three findings and a live scorecard, and made no call about a jump. The update below builds on what that draft said. If you edited it before posting, match your own words. A comment on your own thread is safest; a new post only if the sub's rules allow follow-ups.

**Title (if a new post):** Update on the Sydney petrol forecast I posted here last month: the margin squeeze arrived, and it's flipped to "fill"

> A month ago I posted my Sydney fuel price model here, with the finding that the best predictor isn't oil. It's how spread out station prices are (when the dearest stations pull well above the median, a jump is usually close), then the retail margin over terminal gate against its own past-year level. I also said the live record (20 calls, all "wait") was no better than the baseline yet. Figured I owed an update.
>
> Since then, no jump: U91 slid from about 210c to a low of 189.9c on 2 Dec and has sat flat around 190c since. The margin went with it. It's now about 3c over terminal gate against a typical 12c, and we're at day 87 without a jump, longer than any gap in my data back to 2019 (the previous longest was 79 days, Feb to May this year, during the oil shock).
>
> So the model has flipped. It now gives about a 51% chance of a 5c+ jump within a week, and the call is "fill up". Same as before, the biggest input to the 7-day price model is the spread at the dear end, then the margin, then the last few days' momentum.
>
> Live scorecard now, never revised: 43 scored, 32 right, 9 close, 2 wrong. To be fair to the skeptics, all 43 were still "wait" calls during a long slide, which is the easy part. The two misses were 2–3 Dec, right at the bottom, where it was slow to stop saying wait. The first "fill" calls were 6 Dec ("fill up this week", scored on the 13th) and "fill up today" since the 9th (scored on the 16th). I'll post the results here either way. (The yearly backtest figure is now 68% vs 50% for always-wait, down from the 72% I quoted then: the year it covers has moved on, and the replay has been rerun since.)
>
> Everything's scored publicly if you want to check my homework: checkbowser.app/fuel-price-forecast/accuracy/

**Before posting:** check `stats.margin_now` in `https://checkbowser.app/api/v1/forecast.json`, the jump chance on the cycle page (the published figure, after its floor), and that `ctx.importance_h7` (the 7-day price model's gain shares) still ranks `hi_spread` (p90 minus median) first, then `margin_vs_365`, then `mom3`.

### Comment on your own r/bluemountains thread (and any 18–19 Nov post that made a call)
A comment on your own post carries no promotion risk and rewards the people who commented. **Reread what your post said first**, then use the version that fits. Vary the wording per thread.

If your post said "wait, about 8c lower in a week" (the 19 Nov draft):

> Update for anyone who saw this: the wait call held. Sydney prices kept falling for about another two weeks, down to about 190c, and they've sat there since. As of today it's flipped to "fill up": about a 51% chance of a jump within the week. If you're filling up before Christmas, probably do it this week, and Penrith is still usually cheaper than up the hill.

If your post also said no jump was coming soon (the refreshed paragraph, "65 days… margins aren't squeezed yet"), add:

> It also said no jump yet because margins weren't squeezed. They are now: about 3c over wholesale against a usual 12c, at day 87.

### r/AussieFrugal (only with the mods' written permission)
The rule (research, 11 Dec): "Self-promotion is explicitly forbidden unless prior permission is obtained from the Moderation team"; promoting your own site without it "will result in a ban". Send this modmail first, and post only if they say yes:

> Hi mods, I built a free Sydney/NSW petrol price tracker (no ads, no account) on the NSW FuelCheck data. I'd like to share a short post on what actually saves money on fuel in Sydney: picking the station is worth about $6–7 a tank on a typical day, and timing a little. Fine to post with a link, or would you rather I leave the link out? Happy to follow whatever you prefer.

Lead with what saves the most, which is the station, not the day. That's honest, and it is the frugal angle.

**Title:** Sydney petrol: where you fill matters more than when (but this week, both matter)

> I've been building a petrol price tracker on the NSW FuelCheck data, and the most useful thing I've found is boring: picking the servo beats picking the day. The cheapest tenth of Sydney stations sit about 13c a litre under the median on a typical day, so about $6.65 on a 50L tank. Today [11 Dec] the cheapest U91 in Sydney was 170.9c (Appin and St Helens Park) against a median of 191.9c.
>
> Timing is worth less most weeks, about a dollar a tank. But this week is an exception. Sydney hasn't had a price jump in 87 days (usually it's about every 37), margins over wholesale are very thin, and my forecast puts the chance of a jump within a week at about 51%. If you're due, I'd fill before the weekend.
>
> Disclosure: I built it. It's called Check Bowser, free, no ads or account. The forecast only covers Sydney; elsewhere in NSW and the ACT it's prices only. checkbowser.app

### r/CostOfLivingAU (check the sidebar first)
Christmas framing, short.

**Title:** If you're driving anywhere over Christmas: Sydney petrol is near the bottom of its cycle right now

> Not financial advice, just something I've been tracking. Sydney petrol prices go in cycles: a sharp jump, then a slow slide for weeks. In 5 of the last 7 Christmas holidays there was a jump somewhere between 10 Dec and 10 Jan.
>
> This year the cycle has gone unusually long: 87 days since the last jump [11 Dec], with U91 down from about 237c at the start of November to about 192c now, and it's been flat around 190c for a week. That usually ends with a jump, and the forecast I run puts it at about a 51% chance within a week. So if you're about to do a big drive, filling up this week is probably the cheaper bet. Fill in Sydney if you can; regional prices are usually higher.
>
> I built the tracker (Check Bowser, free, no ads): checkbowser.app/petrol-prices-christmas/ has every Christmas since 2019 if you want to see the pattern.

### r/sydney (Daily Thread comment only, no post)
The rule: "If you have something you want to promote, you will need to have been an active member of the community." So no post with a link; a useful comment in the Daily Thread is fine.
> Petrol PSA for the week: Sydney hasn't had a price jump in 87 days, which is very long for the cycle, and it's looking close. If you're due to fill up, sooner is probably better than later. Cheapest U91 I could see this morning was about 171c out at Appin and St Helens Park; median's about 192c.

Add the link (checkbowser.app) only if someone asks where the numbers come from. Then say you built it.

### Reply template for "why is petrol so expensive / is it going up?" threads
No link unless someone asks. In r/australia, never: its rule 11 bans posts *or comments* that promote a product.
> We're near the bottom of the Sydney cycle right now, actually. U91's median is about 192c, down from about 237c in late October. The catch is it's been 87 days without a jump and margins over wholesale are very thin, so a jump looks fairly likely soon (I run a forecast that puts it at about 51% within a week). If you can, fill up in the next few days.

### Whirlpool (a reply in an existing Sydney price-cycle thread, Automotive › Fuel)
Whirlpool tolerates your own project when the post adds to the discussion, not when it advertises. Join a live thread; don't start one.

> Some numbers for the thread, since I've been tracking the Sydney cycle closely (disclosure: I run a forecast off the FuelCheck data, Check Bowser). We're at day 87 since the last jump on 15 Sep. The U91 median is down from about 237c in late October to about 192c, and the margin over terminal gate is about 3c against a usual 12c. Jumps this year have been smaller, 7 in the last 12 months at typically 21c against about 37c before. My model puts a 5c+ jump within a week at about 51%. Anyone seeing stations start to move yet?

### Instagram story / Facebook / WhatsApp (your own accounts)
These sent a steady trickle before. Use the homepage link (checkbowser.app): its preview image shows today's call. The forecast page's preview is the static logo card.

> Sydney drivers: no petrol price jump in 87 days, and Check Bowser now says fill up before a likely one 👀 checkbowser.app

### After the jump (or after a week without one)
Post the result in the same places, either way. This is the credibility that makes the next round work.
- **If it jumped:** "It jumped on [date], [x]c in [n] days. The 'fill up' call on [date] would have saved about $[x] on a 50L tank against waiting a week." Use the numbers on `/fuel-price-forecast/accuracy/` once the call is scored.
- **If it didn't:** "No jump yet, so the 'fill up' calls from 6 and 9 Dec scored [close/wrong]. Here's why it's harder to call the top of a cycle than the slide." Honesty here is worth more than a win.

## Phase 1: production day on Google Play

### Before you apply for production (owner, Play Console)
1. Roll out the 1.1.1 draft on the internal track. Phone-check it: the widget, the background refresh, and the screen turned sideways (HANDOFF → Owner to do).
2. Promote 1.1.1 to the closed test in place of 1.0.1. **Production must be 1.1.1 or later.** Every update since 24 Nov (premium diesel, the fuel bar, the map changes) is an OTA at runtime 1.1.1, and none of them reach 1.0.1.
3. Confirm 12+ testers have been opted in for 14 days in a row (Play Console → Dashboard shows it).
4. Paste the production listing text (`docs/PLAY_STORE.md` → Next listing), which now names Premium diesel and Check Bowser. **Owner decision:** the Play app title. "Bowser" alone collides with other fuel apps called Bowser. "Check Bowser" matches the site's name since 8 Dec and keeps the brand rule (no descriptor after the name).

### Production access form (draft answers)
Google's help page confirms three sections: about the closed test, about the app, and production readiness. The exact questions and character limits below come from third-party guides (unverified). Trim to the limits the form shows, and confirm every fact in brackets.

**About your closed test**
- *How did you recruit testers?* "Friends, family and colleagues who drive in Sydney, plus people who asked to try it after I shared the website in Sydney and NSW community forums. [Confirm.]"
- *Describe the engagement you received:* "About 26 devices ran the test version (1.0.1) between its release on 20 Nov and 2 Dec, and about 20 opened the app each week at the peak. [PostHog counts Play and sideloaded installs together: check Play Console → Statistics for the closed test alone.] Testers set their area, switched fuels, used the station map, pinned stations, logged fills and turned on price alerts. (Anonymous usage counts, no personal data.)"
- *Summarise the feedback:* "Changing fuel type was hard to find; the colours didn't match the logo; the web map was awkward with one finger; ACT drivers saw prices compared with Sydney's instead of Canberra's; link previews were cut off; logging a fill took too many taps; diesel drivers were missing stations that sell only premium diesel; and a forum reader pointed out that a hit rate flatters a 'just wait' strategy."
- *How did you collect feedback?* "Messages and conversations with testers, comments on my forum posts, a contact email (checkbowser@gmail.com), and anonymous in-app usage events."

**About your app**
- *Intended audience:* "Adult drivers in Sydney, the rest of NSW and the ACT who want to pay less for fuel."
- *How does it provide value?* "It tells Sydney drivers whether to fill up today or wait, from a forecast that is scored publicly every week, and shows the cheapest stations nearby across NSW and the ACT from the NSW Government's FuelCheck data. Alerts warn before prices are expected to jump. Free, with no ads and no account."
- *Expected installs in the first year:* pick the lowest band that covers a few thousand. Past posts brought about 40 installs in a week; a public listing and the launch plan should multiply that, but not by a hundred.

**Production readiness**
- *What changed because of the test?* "A one-tap fuel bar over the map; brand colours; a one-finger map on the web; each station compared with its own region's median; link previews that fit every app; fills logged in two taps; premium diesel added and then split into its own fuel; the track record scored in dollars against always waiting; the government source link and 'not a government app' notice." Also shipped during the test, from the roadmap rather than feedback: background refresh so alerts arrive with the app closed, and landscape support (one known issue with the Stations map sideways: fix or mention it).
- *How did you decide it's ready?* "The closed-test build ran for [n] weeks on testers' phones with [crash figure from Play Console → Android vitals]. I checked the current release on a phone (widget, alerts, background refresh, landscape), and the forecast has a public track record since 22 October." Only send this once the phone check in step 1 is done.

### What's new (release notes, 500 max)
> Bowser is now on Google Play. Today's call for Sydney (fill up or wait), the cheapest stations near you across NSW and the ACT, alerts before prices are expected to jump, home-screen widgets, and a public track record of every call. New during the test: a one-tap fuel bar, Premium diesel as its own fuel, quicker fill logging and a cleaner map.

### Launch-day site changes (a session builds these once the Play listing is public)
Use the exact listing URL, `https://play.google.com/store/apps/details?id=com.nathann2997.fuelforecast`.
1. A "Get it on Google Play" link: in the dashboard footer, on `/about/`, and in Check Bowser's row on `/fuel-price-apps-nsw/` (platforms: Android). No banner and no pop-up; the dashboard stays simple.
2. Structured data: add the Play URL to the `Organization` `sameAs`. Give the `WebApplication` an `installUrl` or add a `MobileApplication` (operatingSystem Android, offers price 0, AUD). Update `llms.txt` and the About "Not to be confused with" section: Android on Google Play, still no iPhone app and no paid tier.
3. `docs/PLAY_STORE.md` → After Bowser is live in production: `app_release.json` to the Play URL, `PLAY_PUBLIC=true`, and the legacy `ota/` notice branches.

### Launch-day posts and listings
Space these over a week: at most one or two new posts a day from your account (Reddit's sitewide spam filter, flagged on 19 Nov).
- **NSW API showcase form:** the text is ready in `docs/OUTREACH.md` §3. Add the Play link. Send it on day 1: it's a government link and it lasts.
- **"Add us" emails to app roundups**, from checkbowser@gmail.com, one each (targets in the channel tables below):

> **Subject:** A NSW fuel app for your roundup, with a publicly scored forecast
>
> Hi [name],
>
> I saw your [article title]. I've just launched Check Bowser on Google Play, a free NSW and ACT fuel app built on the NSW Government's FuelCheck prices. What it adds to the apps you list: it tells Sydney drivers whether to fill up today or wait, and every live call is scored publicly a week later, and replayed over the past year it was right on 68% of days, against 50% for always waiting. No ads, no account.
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
| Fri 18 Dec to Mon 28 Dec | NSW and ACT school holidays start on 18 Dec. Christmas is a four-day weekend (Fri 25 to Mon 28; Boxing Day falls on a Saturday) | One post (a sub not yet used, Whirlpool or Facebook) on regional prices against Sydney's: "fill in Sydney before you head up the coast". Numbers from the region pages (`/fuel-prices/{region}/`). Prices only outside Sydney, no forecast wording. |
| Fri 1 to Sun 3 Jan | New Year long weekend, the drive home | Comments only, if the cycle page has news. |
| 5–16 Jan | January news lull | A "Sydney petrol in 2026" data story: the oil shock, the excise cut, the cycle that stopped and restarted, the record gap. Pitch it as a story, not a product. **Build first:** `/petrol-price-history/` (`docs/SEO.md`, 26 Nov research) as the page it links to. That page is a link asset for years. |
| Tue 26 Jan | Australia Day, on a Tuesday, so many people take the Monday off. NSW Eastern holidays end Wed 27 Jan, Western Wed 3 Feb | Short posts and a pitch only if the cycle page says "A jump looks likely soon". Otherwise skip: no news, no post. |
| Mon 1 Feb | Excise indexation (secondary sources say 53.7c/L since 3 Aug 2026, unverified; the February rate isn't published yet) | A page on the excise change (`docs/SEO.md`: rate from the ATO page on the day) and one pitch on what it adds at the pump. |
| Every 4–5 weeks | Each new cycle | One new community per cycle, unique text, leading with something local or new. |

## Where to post (channel research, 11 Dec)

**Sources:** a research pass on 11 Dec. Reddit and its mirrors refuse automated reads, so subreddit rules come from Subriff's rule summaries (member counts as of 12 Oct 2026) and a SaaSCity audit (24 Nov 2026). Subriff's automated summaries are cautious: it says r/AusEcon allows no self-promotion, yet that post did well. **Read each sidebar before posting.** Quoted rules were found as quoted; the rest is unverified.

### Ranked by value for the hour spent

| # | Channel | Why | Effort | When |
|---|---|---|---|---|
| 1 | "Add us" emails to fuel-app roundups that were updated in 2026 (table below) | Lasting links from established Australian sites, exactly what search needs | 15 min each | Play launch day (they want a store link) |
| 2 | News pitch while "A jump looks likely soon" shows | Biggest upside; a mention is a strong link | 1 hr | Now |
| 3 | r/AusEcon follow-up, and comments on your own old threads | Follows up posts that did well, with the live record and a call people can now check | 30 min | Now |
| 4 | Whirlpool, Automotive › Fuel subforum: join an existing price-cycle thread with the scorecard | Long-running Australian threads that rank in Google. Discussion of your own app is tolerated if it "encourages discussion and not merely serves to advertise" (search snippet; the wiki returned 403) | 45 min | Now, then after the jump |
| 5 | NSW API showcase form (`docs/OUTREACH.md` §3) | A government link that lasts | 15 min | Play launch day |
| 6 | Startup Daily (news desk) | Story: a solo Sydney builder whose forecast is scored in public. **Owner decision:** it puts your name to Bowser | Pitch | Within a week of launch |
| 7 | OzBargain "Free Websites & Software Megathread 2026" (ozbargain.com.au/node/975009, active 10 Dec) | Large Australian audience. **Only if a moderator says yes:** the comparison-site rule ("site operators can not post comments… promoting their own site") is why OzBargain was skipped. Ask via Talk With a Moderator | Ask first | After launch |
| 8 | r/indiehackers (196k): one post per product, SHOW IH flair, "for feedback and critique not advertisement" | Builder story, a lasting thread | 30 min | After launch |
| 9 | Show HN | Fits its rules (usable without signing up). A UK fuel-map Show HN got 20 points | 1 hr | After launch, a weekday morning US time |
| 10 | r/droidappshowcase (about 18–25k): "1 app post per week per account", a direct Play link, the sidebar template, an account over 24 h old with 2+ karma | The Android launch post. **The Play listing is Australia only, so most readers can't install it**; expect feedback, not users | 30 min | Launch day |

### App roundups to email (Play launch day, one each, from checkbowser@gmail.com)

| Outlet | Article | Updated | Lists | Note |
|---|---|---|---|---|
| Savings.com.au | savings.com.au/car-loans/owning-a-car/what-are-the-top-fuel-finder-apps | 1 Oct 2026 | Petty, 7-Eleven, PetrolSpy, MotorMouth, Fuel Map, Pumped ("a Sydney startup") | Best fit: already lists small apps |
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
  - 50+ installs in the first week on Play (the best week so far was 38);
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

1. Did the r/AusEcon and r/bluemountains posts go up as drafted? The follow-ups quote them. Check against your own posts: did r/bluemountains include the "no jump yet, margins aren't squeezed" line?
2. Which subs did you post in on 18–19 Nov ("posted in them all") and 23–24 Nov? The log only lists r/AusEcon and r/bluemountains as confirmed. Anything already used gets a comment on your own thread, not a new post.
3. What sent 23 people from phones on 24 Nov?
4. Closed test: how many testers are opted in, since when, and has 1.0.1's review cleared?
5. The Play title: "Bowser" or "Check Bowser"?
