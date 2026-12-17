# A reminder before the next jump, for web and iPhone visitors: plan

Status: **plan only, nothing built.** Written 17 Dec 2026 for the product owner after a user email. Decisions are marked **(decide)**. Vendor facts marked *(verify at signup)* come from the vendors' own pages where I could read them and from 2026 third-party summaries where I couldn't, so check them when signing up.

**The feedback, paraphrased:** the jump alert only lives in the Android app. The website has nothing that brings you back before the next jump, and there's no iPhone app. The suggestion is an "email me before the next jump" box under the verdict card, so iPhone and web visitors from Reddit don't come once and never return.

---

## 1. Verdict: is the gap real?

**Yes. The gap is built into the product, though the data can't yet measure how big it is.**

**What exists today:**
- The only way Bowser reaches someone who isn't looking at it is the rise alert in the Android app (`app/src/lib/alerts.ts`). It's local, opt-in, and sent at 7:30 am.
- The website has no notification channel of any kind: no email, no feed, no push and no calendar. The Play banner is hidden on iPhone and iPad on purpose (`template.html`, "no iOS app").
- iOS isn't distributed, because it's blocked on an Apple Developer account (`docs/IOS.md`). So an iPhone visitor has no proactive channel at all.

**Why it matters for Bowser in particular:**
- The moment of value is rare and predictable: a 5c+ jump, about once a price cycle.
- 2026's gaps between jumps were 11, 22, 42, 47 and 79 days, and the current cycle is past 90 days (`stats.recent_jumps`).
- A visitor who comes once in a quiet week sees "Wait" or "No rush", leaves, and won't think of Bowser again until well after the jump.
- That's the exact case an opt-in alert solves. The request also comes straight from a Reddit-referred user, which is the strongest demand signal we have.

**The data we have** (PostHog, read 17 Dec, last 60 days):
- The count covers website ids likely to be people: 2+ pages, an interaction, or `engaged = input`. This is the floor method from `docs/ANALYTICS_PLAN.md`. Internal browsers are excluded.

| First visit came from | Visitors | Back on a later day | Back 7+ days later |
|---|---|---|---|
| No referrer ("direct") | 65 | 11 | 3 |
| reddit.com / Reddit app | 12 | 3 | 0 |
| No referring domain at all | 7 | 3 | 2 |
| Other sites (Instagram, Facebook, OzBargain, …) | 7 | 1 | 0 |
| Google | 2 | 1 | 0 |
| **Total** | **93** | **19 (20%)** | **5 (5%)** |

- The two biggest days for mobile visitors with no referrer were 12 Nov (13 visitors, 2 came back) and 24 Nov (12 visitors, 0 came back). They look like Reddit posts, since the Reddit app often sends no referrer, but that is unconfirmed.
- Since the person-only counting started (8 Dec), the dashboard sees a handful of people a day.
- Google Play links on the site: 1 banner tap and 1 banner close in 30 days.

**Why these numbers undercount exactly the users in question:**
- **The 7+ day figure is a floor, and lowest for iPhones.** The web tracker counts returns with a random id in `localStorage`. Safari deletes storage that scripts wrote after 7 days without a visit (Intelligent Tracking Prevention), so an iPhone visitor who comes back after a week counts as new.
- **One person can have two ids.** The Reddit app's built-in browser and Safari or Chrome keep separate storage.
- **iPhone traffic can't be isolated.** The tracker sends no user agent or OS, only Mobile or Desktop.
- **The domain move reset ids.** Moving to checkbowser.app on 17 Nov gave every visitor a new id, which pushes down returns for the 12 Nov group.
- **Recent visitors haven't had time.** Anyone who first came in the last 7 days can't yet count as "back 7+ days later".
- **Conclusion:** don't judge this feature by the `localStorage` return rate. Judge it by sign-ups, and by visits that arrive through a tagged reminder link (§5.6).

**How it fits earlier decisions:**
- HANDOFF roadmap item 9 already has an open owner decision on "an automatic heads-up when a jump is likely (… email needs a mail account)". It was for the owner's press-pitch trigger. An email list settles it too: the owner subscribes like anyone else.
- Item 8, a social "jump watch" account, is parked by the owner.
- The approved plan's "not doing" list includes accounts and notification digests. An opt-in alert with no login is neither.

---

## 2. Options

**Signal lead time.** Every option fires on the same signal as the app (§5.3). How much warning that signal gives varies:
- **December 2026:** the U91 call has said "Fill up" every day since 9 Dec (and on 6 Dec), so there have been 8+ days of warning ahead of a jump that hasn't come yet.
- **Weakness:** in the year to 22 Oct, the call said Wait on 15 of the 86 rolling one-week windows that held a 5c+ jump (the windows overlap, which is why there are more than 52; figure from the track-record note in `docs/HANDOFF.md`, 2026-11-20; the cause, wholesale-driven rises, is `docs/RULE_ANALYSIS_2026-10.md` finding 3). Some jumps arrive with no warning, whatever the channel.

**Delivery delay.** The pipeline runs 5 times a day (05:13, 10:13, 13:13, 17:13 and 21:13 Sydney; GitHub cron is often 10–30 min late). So any pipeline-driven channel learns of the signal 0–8 h after the data shows it. The column below gives the extra delay each channel adds on top.

| Option | Personal data? | Owner account / money? | Works on iPhone? | Fits "GitHub Actions only, no server"? | Warning lead time: the signal's lead (often days, sometimes none) minus this delay | Effort | Main risks |
|---|---|---|---|---|---|---|---|
| **A. Email list, hosted provider** (double opt-in form; an Actions step sends through the provider's API) | **Yes**: email address, plus the consent record (time, IP) at the provider | **Yes**: a provider account. Free to about 100 subscribers, then USD 9–80 a month at 1,000–10,000. Postal address maybe; DNS records | **Yes**, any mail app | **Yes**: the provider hosts the form, the confirmation, the list and unsubscribes; Actions only calls its API with a secret | Minutes (quiet hours add up to ~5 h; §5.3) | **M** | Privacy text and "holds nothing that identifies you" change; Spam Act duties; a send that can't be recalled (false alarms); duplicate sends on reruns; vendor pricing changes (Buttondown cut its free tier 1,000 → 100 in 2022, MailerLite 500 → 250 in 2026) |
| A2. Same list, but the provider turns our feed into emails (RSS-to-email) | Same as A | Same as A; often a paid feature *(verify)* | Yes | **Yes, and better**: Actions holds no key that can send | The provider's feed polling: hourly to daily *(verify)* | S–M | Polling delay; less control over the wording; depends on the plan |
| B. Web push, own VAPID keys | Push endpoint (a device token) | No account; **needs a server or database** to store subscriptions and send | **Only for sites added to the Home Screen**, iOS 16.4+ (iOS 26 opens Home Screen sites as web apps by default); permission only after a tap | **No**: subscriptions must be stored and pushed from somewhere; GitHub Pages can't receive them | Minutes | L | Breaks the no-server rule; a service worker and a manifest (the site has neither); tiny reach on iPhone |
| B2. Web push via a hosted service (e.g. OneSignal) | Push endpoint, held by the vendor | Yes, an account (web push is free for small lists *(verify)*) | Same Home Screen limit | Sort of: the vendor stores tokens, and Actions calls its API | Minutes | M–L | The vendor's script and service worker break the hash-pinned CSP model; a third-party tracker on the page; the same small iPhone reach |
| **C. Calendar subscription** (`.ics` feed the pipeline rewrites) | **None**: Bowser can't tell who subscribes | **None** | **Yes**: Apple Calendar, plus Google and Outlook | **Yes**: a static file on Pages | Apple: the user picks the interval (5 min to weekly) on a Mac or iCloud; an iPhone fetches on its own schedule *(verify)*. **Outlook: about 3–6 h, sometimes 24 h+. Google: about 12–24 h, no control.** | **S** | **It's quiet, not an alert**: iPhone removes alerts from subscribed calendars by default, and Google reportedly ignores alarms on calendars added by URL. Google's delay can eat a 1–2 day warning. Can't count subscribers. |
| D. Atom/RSS feed | None | None | Only with a reader app (iPhone has no built-in reader) | Yes | The reader's polling: 30 min to a few hours | S (free once C exists) | Small audience. It also lets people build their own email or Slack alert, and feeds A2. |
| E. Telegram channel (bot posts from Actions) | None held by Bowser (Telegram has the user's number) | Yes: a Telegram account with a phone number, and a bot token as a secret | Yes (Telegram app) | Yes | Seconds | S | A new account to keep; modest use in Australia; another brand surface |
| F. Bluesky / X / Mastodon "jump watch" account | None | Yes, an account (roadmap item 8, **parked by the owner**) | Yes, if they follow it and turn notifications on | Yes | Seconds | S | Parked; posts are public and permanent; reach depends on followers |
| G. ntfy.sh public topic | None | None to publish; a reserved, unspoofable topic is paid | Yes (ntfy app) | Yes | Seconds | S | Anyone can post to an open topic (spoofing); a niche app |
| H. "Add to Home Screen" prompt | None | None | Yes | Yes | Not a reminder: it only shortens the way back | S | It brings no one back on its own. The site has no web manifest or Apple touch icon, so the saved icon is a screenshot. |
| I. Do nothing, measure first | None new | None | n/a | Yes | n/a | S | The gap stays; at current traffic, a clean read would take months |

**Excluded at the provider level:**
- **Resend:** its free marketing tier covers 1,000 contacts, but it has no hosted sign-up form or double opt-in. Adding a contact needs the secret API key, so sign-up would need our own server.
- **MailerLite's free tier:** its API can't send. Paid starts at USD 12 a month for 500.
- **Brevo's free tier:** capped at 300 emails a day, so one send to 1,000 people doesn't fit (more in §4).

---

## 3. Recommendation

### NOW: needs no new owner decision (built on a branch, merged as usual)
These are in scope without a decision because they involve no personal data, no account and no money. The privacy page only gains a paragraph, and every promise on it stays true.
1. **Measurement first.**
   - Add a `via` property to the web tracker. It's read from `utm_source=bowser&utm_medium=<email|calendar|feed>`, and from a short list of social sources (`reddit`, `facebook`, `ozbargain`). It's built the way `ai_source` is built today, and only the allowed name is sent.
   - Tag every future Reddit link with `?utm_source=reddit`, so visits from the Reddit app stop showing up as "direct".
   - Save the baseline query (§5.6) in `docs/ANALYTICS_PLAN.md`.
   - This stays within the privacy page's existing "the website that sent you here".
2. **Calendar feed (C) plus Atom feed (D), and a reminder box under the verdict card that offers only the calendar for now.**
   - It holds no personal data, needs no account, costs nothing and runs on Actions only, so it meets every rule today and gives iPhone visitors something now.
   - Be honest about what it is: a quiet "Fill up before …" banner in their calendar, not a buzz.
   - Build the pipeline part (`jumpwatch.json`) so the email in NEXT reuses it unchanged.

### NEXT: email reminders (A), settling roadmap item 9. Owner decisions, each with my recommended default
| # | Decision | Recommended default |
|---|---|---|
| D1 | Collect email addresses at all, on the website only (never in the app, so Play's Data safety form is unaffected)? | **Yes**, for one list: "Sydney petrol price jumps" (the U91 signal; E10, P95 and P98 move with it). No diesel list at launch. |
| D2 | Which provider, and whose login? | **Buttondown**, signed up with checkbowser@gmail.com, with 2FA on. Why: a plain HTML form (no vendor script, so it fits the CSP with one change), double opt-in on by default, a simple REST API, a custom sending domain on the free plan, and USD 0 up to 100, 9 up to 1,000 and 79 up to 10,000 a month. **Alternative:** Kit, free up to 10,000, *if* a test shows its free plan can create broadcasts through the API (otherwise it returns 403). Its defaults also track more. |
| D3 | Monthly budget ceiling | **Up to USD 9 a month.** Review at 800 subscribers. |
| D4 | Sender identity in every email (Spam Act), and a postal address | **"Check Bowser · checkbowser.app · checkbowser@gmail.com"**. If the provider insists on a postal address in the footer (many US providers do, *verify*), use a PO box (a yearly fee) rather than a home address. This ties to the open "name and ABN on About" decision. |
| D5 | Which address it sends from | **jumps@checkbowser.app** (or similar), with replies to checkbowser@gmail.com. Today the domain's SPF is `-all` and DMARC is `p=reject`, so **the owner must add the provider's SPF include and DKIM records at Porkbun** or every email fails DMARC. CAA and DNSSEC stay as they are. |
| D6 | Privacy page and product brief text (§5.5) | Approve the drafts as written. |
| D7 | Where the API key lives, and switching it on | A new GitHub environment **`mail`** (deployments from `main` only, like `release`), holding secret `BUTTONDOWN_API_KEY`. A repo variable `REMIND_EMAIL` = `dry` / `on` / `off`. **Default: `dry` for the first signal** (the would-be email goes to the run summary), then `on`. |
| D8 | Tracking opens and clicks | **Off.** It keeps the site's no-tracking stance; returns are counted from the tagged links instead. |

### LATER
- **Web push (B or B2):** reconsider only if many visitors add the site to their Home Screen and a hosted push vendor is acceptable. It breaks the no-server rule.
- **An iOS app:** this is the native answer, but it's blocked on the Apple Developer Program (AUD 149 a year). Don't promise it.
- **Telegram or Bluesky (E/F):** together with roadmap item 8, if the owner un-parks it.
- **A diesel list, or one list per fuel:** only if people ask. Per-station emails need stored preferences (more personal data), so no.
- **Home Screen polish (H):** a manifest and an Apple touch icon, so a saved shortcut looks like Bowser. Cheap, but not a reminder.

---

## 4. What email would cost (A), and what each provider needs
Volume is tiny: about one alert per cycle, which is 5–10 sends a year plus confirmations. **The number of subscribers decides the price, not the number of emails.** Prices are USD a month on monthly billing.

| Provider | 100 subscribers | 1,000 | 10,000 | API send on that plan | Form | Data held in | Notes |
|---|---|---|---|---|---|---|---|
| **Buttondown** | 0 | 9 | 79 | REST API (`Authorization: Token …`); API on the free plan *(verify)* | Plain HTML POST to `buttondown.com/api/emails/embed-subscribe/<user>` | US *(verify)* | Double opt-in on by default; prices assume at most 1 send a day to the whole list |
| Kit | 0 | 0 (Newsletter plan, up to 10,000) | 0 | **Unknown on the free plan** (returns 403 if not allowed) *(verify)* | HTML or JS embed | US *(verify)* | Creator plan from about 33–39 at 1,000 |
| MailerLite | 0 (250 max) | 19 (Comfort) | 89 | Not on Free | HTML or JS | EU company *(verify)* | Free tier cut to 250 in 2026 |
| Brevo | 0 | ~9 (Starter, 5,000 emails a month) *(verify)* | Starter at about 10,000–20,000 emails a month *(verify)* | Yes | HTML | EU (France) | Free plan: 300 a day and a "Sent with Brevo" badge; priced by emails sent, which suits rare sends |
| Resend | 0 (up to 1,000) | 0 | 80 | Yes | **None hosted** | US | Excluded: sign-up would need a server |

**Spam Act 2003:**
- Bowser is free, but an email that links to the site and the app could count as a commercial message. Treat it as one.
- **Consent:** express consent through double opt-in. The provider keeps when, how and from what IP address. No pre-ticked box, and never add app users or people who emailed us.
- **Identify:** the sender's name and a working contact in every email.
- **Unsubscribe:** one tap and free, honoured within 5 working days, and working for at least 30 days after each send (s 18, *verify the current text*). Every provider here handles this.

**Privacy Act / APPs:**
- A project earning under AUD 3 m is probably outside the APPs under the small business exemption, which 2026 reporting says is still in place *(verify; not legal advice)*.
- Follow them anyway: a collection notice at the box (APP 5), use for nothing else (APP 6), say the data is held overseas in the US (APP 8), and offer access and deletion through the contact address (APP 12/13).
- The statutory tort for serious invasions of privacy applies to everyone, but a tidy opt-in list is low risk.

---

## 5. The recommended feature in detail (calendar NOW, email NEXT: one box and one signal)

### 5.1 Placement
- **Where:** a new static card `<section class="card remind" id="remind">` in `.today .col`, directly **after `#hero` and before "Why we think this"** in `template.html`.
- It must be a sibling of `#hero`, not inside it, because `renderHero()` replaces `#hero`'s contents on every fuel or tank change.
- **Phone layout:** full width under the verdict card, compact.
  - A short heading.
  - One row with the email field and button (NEXT only).
  - One line of consent text with a Privacy link.
  - A row of calendar links: Apple · Google · Outlook · Copy link.
  - A collapsed "How it works" line.
  - Targets 48 px tall; a visible `<label>`; `type=email autocomplete=email`; status text in `role=status`.
- **Desktop:** the same card at the column's width.
- **After someone signs up**, remembered in browser storage as `remind`:
  - the card shrinks to one line ("Check your inbox to confirm…", later "Jump reminders: on");
  - a link reopens the full card.
  - It's never a pop-up, and it never covers the verdict.
- **Shown to everyone,** iPhone included. Unlike the Play banner, this is the one route that works on every device.
- **Diesel:**
  - The reminder is for the petrol (U91) signal only.
  - When Diesel or Premium diesel is picked, the card stays, and its first line says "Sydney petrol (Unleaded 91) jumps", so it never looks like a diesel alert.
  - Adding a diesel list is LATER.
- **CSP (NEXT only):**
  - `export_api.py` sets `form-action 'none'`. Change that to `form-action https://buttondown.com`.
  - Chrome also applies `form-action` to every redirect after a submit. After deploy, submit once in Chrome and add any other origin the embed endpoint redirects to.
  - The form uses `method=post target="_blank"`, so the dashboard stays open.
  - No vendor script, so the hash-pinned `script-src` is untouched.
  - The calendar links need no CSP change.

### 5.2 Draft copy
**The box, NOW (calendar only):**
> **Get a heads-up before the next jump**
> When Sydney petrol looks likely to jump, Bowser puts "Fill up before …" in your calendar. Nothing about you is sent to Bowser.
> [Apple Calendar] [Google Calendar] [Outlook] [Copy link]
> ▸ *How it works:* Calendars check for updates every few hours; Google's can take up to a day. On iPhone, to get an alert as well, open the calendar's settings and turn off Remove Alerts.

**The box, NEXT (email first, calendar second):**
> **Get a heads-up before the next jump**
> One email when Sydney petrol looks likely to jump. At most one per price cycle, nothing else.
> [ Email address ] [Email me]
> Free. Unsubscribe in one tap. Your address is kept by Buttondown, which sends the emails, and is used for nothing else. [Privacy](/privacy/#email)
> No email? Add it to your calendar: Apple · Google · Outlook

**After the form is sent (on the dashboard):**
> Check your inbox: tap the link in the email from Bowser to confirm. Nothing arrives until you do.

**Confirmation email (the provider's double opt-in template, edited):**
> **Subject:** Confirm your Bowser jump emails
> Tap to confirm you'd like one email before each Sydney petrol price jump: **[Confirm]**
> That's at most one email per price cycle, and nothing else. If you didn't ask for this, ignore this email and you won't hear from Bowser.
> Bowser · checkbowser.app

**Confirmed page / welcome:**
> You're in. When Bowser's forecast says Sydney petrol is likely to jump, you'll get one email, at most once a price cycle. Today's call is always at checkbowser.app.

**The alert email** (the wording follows the app's `alertPlan()`; numbers come from that run's U91 row; the figures shown are the live 17 Dec run: median 191.9c, `d7` +3.1c (likely −3.5c to +9.7c), `p_jump7` 0.71, J = 2; the horizon follows the dashboard card, which moved from 14 to 7 days in this feedback round):
> **Subject** (verdict says fill up): Fill up before Sat 19 Dec: Sydney petrol likely to rise
> **Subject** (calm, but a rise within 2 days): Sydney petrol may rise from Sat 19 Dec
> **Preview line:** Unleaded 91 likely up about 3c this week, with a 71% chance of a 5c+ jump. Today's cheapest stations are on Bowser.
>
> Sydney Unleaded 91 is likely to rise from Sat 19 Dec, according to Bowser's forecast: about 3c by Thu 24 Dec (likely 188c to 202c). The chance of a 5c+ jump within a week is 71%. Today's Sydney median: 191.9c.
> Filling up now saves about $1.55 on a 50 L tank.
> **[See today's cheapest stations]** → `https://checkbowser.app/?utm_source=bowser&utm_medium=email&utm_campaign=jump`
> It's a forecast, not a promise, and every call is scored in public: [How accurate is it?](https://checkbowser.app/fuel-price-forecast/accuracy/?utm_source=bowser&utm_medium=email)
> Prices: NSW FuelCheck. Bowser is independent, not a government service.
> —
> You asked Bowser to email you before Sydney price jumps, at most once a price cycle. [Unsubscribe in one tap]
> Check Bowser · checkbowser.app · checkbowser@gmail.com *(plus a postal address if D4 requires one)*

**The calendar event** (one event per cycle):
> **Title:** Fill up before Sat 19 Dec: Sydney petrol likely to rise *(calm, with a rise within 2 days: "Sydney petrol may rise from Sat 19 Dec")*
> **Body:** Bowser's forecast: Sydney Unleaded 91 is likely to rise from Sat 19 Dec, about 3c by Thu 24 Dec (71% chance of a 5c+ jump within a week). Cheapest stations now: https://checkbowser.app/?utm_source=bowser&utm_medium=calendar. A forecast, not a promise. Prices: NSW FuelCheck. Updated 10:13 Thu 17 Dec.

**Calendar name:** "Sydney petrol price jumps (Bowser)".

**The Atom entry** uses the same title and body, with `utm_medium=feed`.

### 5.3 Trigger rule: the same signal as the app, but stricter about how often
**The signal** is the app's `alertWorthy()`, computed in Python from the same run's U91 row:

```
J = market("U91")[2]                        # build.py: first day the path is 5c+ up, or the cumulative jump risk passes 25% (from p_jump7)
on = J is not None and (verdict.cls == "up" or J <= 2)   # verdict: export_api.py, mirroring template.html verdict()
```

The rise date is `asof + J`, and the copy's numbers come from `d7` (with `lo7`/`hi7`), `p_jump7` and `now`, the same inputs as the dashboard's `outlook()`. If the card's wording changes again, change the email with it.

**Why the frequency rule differs from the app's:**
- The app holds back for **5 days** after an alert, then sends again if the condition still holds.
- In December that would have meant 2–3 alerts in one cycle: "up" on 6 Dec, flat on 7–8 Dec, then "up" every day from 9 to 17 Dec with no jump yet.
- Unlike the app, an email can't be cancelled before it shows. So email gets stricter rules.

**Email rules:**
1. **Send** only when the signal is `on` in this run **and** was already on in the previous run (one run's blip never sends). `jumpwatch.json` carries an `on_since` time forward from the live copy, the way IndexNow compares against the live sitemap. If the live copy can't be read, treat the signal as new, which only delays a send.
2. **Quiet hours, like the app's 9 pm–7:30 am:** send only when the Sydney clock reads 07:30–20:00 at send time. Check the clock, not which run it is, because data-health reruns and manual runs can start at any hour. In practice that means the 10:13, 13:13 and 17:13 runs. A signal first seen at 21:13 or 05:13 waits and is checked again at the next run inside those hours.
3. **At most one per price cycle.** After a send, nothing more until `stats.recent_jumps` records a jump dated after that send.
   - **Backstop for a false alarm followed by a real one:** sending is allowed again once 21 days have passed since the last send *and* the signal has been off for 7 days in a row before coming back.
4. **Hard cap:** never 2 emails within 14 days. Never send from a run whose export failed its staleness checks (the send job depends on the deploy job, which only runs when everything passed).
5. **No duplicates on reruns.** `daily.yml` runs 5 times a day and `data-health.yml` reruns it automatically, so check twice:
   - (a) a marker `store/remind_state.json` on the `data` branch: public, with no personal data (`last_sent`, `cycle_after_jump`, `provider_email_id`). The send job runs after `save`, which also pushes to `data`, and fetches and rebases before its own push;
   - (b) before sending, ask the provider's API whether an email with the same subject prefix went out in the last 21 days.
   - Simpler alternative: drop the marker and make (b), the provider's list of sent emails, the only record.
6. **No follow-up** "called off" or "still waiting" emails (the notifications plan treats these as noise).

**The calendar and Atom feed** show the signal on every run, with no waiting and no quiet hours, because they're passive:
- **While the signal is on:** one all-day event per cycle with a stable UID (`jump-<cycle start>@checkbowser.app`). It runs from the first day of the signal to the day before the rise date, and moves when the rise date moves.
- **If the signal turns off without a jump:** the event ends on its last day.
- **Cleanup:** events older than 30 days are dropped.
- **Otherwise:** an empty, valid calendar.
- **Refresh hints:** `REFRESH-INTERVAL` / `X-PUBLISHED-TTL` of `PT3H`. Apple and Outlook sometimes honour them; Google ignores them.
- **Alarm:** a 7:30 am `DISPLAY` alarm, kept on a best-effort basis.

### 5.4 Calendar links
- **Apple:** `webcal://checkbowser.app/cal/sydney.ics`
- **Google:** `https://calendar.google.com/calendar/render?cid=webcal://checkbowser.app/cal/sydney.ics`
- **Outlook.com:** `https://outlook.live.com/calendar/0/addfromweb?url=https://checkbowser.app/cal/sydney.ics&name=Sydney%20petrol%20price%20jumps` *(verify the format)*
- **Copy link:** the https URL.
- After the first deploy, check that Pages serves the file as `text/calendar` with `curl -I`. `/.well-known/api-catalog` came out as `application/octet-stream`, so don't assume.

### 5.5 Privacy and product text
**NOW (calendar feed), a new paragraph on `/privacy/` under "What the website counts":**
> **Calendar and feed.** If you add Bowser's jump calendar or feed, your calendar or reader app (or its provider, such as Apple, Google or Microsoft) downloads a public file from checkbowser.app every few hours. It carries nothing about you, and Bowser can't tell who has added it.

**NEXT (email): text that becomes false and must change before launch:**
- **Privacy lead:** "Bowser has no accounts, no cookies and no advertising…"
  → "Bowser has no accounts, no cookies and no advertising, on this site or in the app. If you ask for jump emails, your email address is the only personal detail it keeps (see below)."
- **Website section:** "They aren't linked to your name, email or any account, because there are none."
  → "They aren't linked to your name, your email (even if you sign up for jump emails) or any account."
- **App section:** "Bowser holds nothing that identifies you, so there is no account to close."
  → "The app holds nothing that identifies you, so there is no account to close."
- **Both `PRODUCT.md` copies, under Capabilities and Privacy:** add "Optional jump emails on the website: the email address is held by the sending provider; no account or password". Principle 5 ("Nothing personal leaves the phone") stays as it is: it's about the app.

**NEXT, a new section on `/privacy/` (`id="email"`):**
> **Jump emails (only if you sign up)**
> If you ask for an email before Sydney price jumps, your email address is stored by **Buttondown**, the service that sends Bowser's emails, in the United States. When you sign up, Buttondown also records when and from what IP address you confirmed, as proof that you asked *(confirm in Buttondown's docs or data processing terms before publishing)*. Bowser uses your address only to send those emails: at most one per price cycle, plus the confirmation. It is never sold, shared or used for anything else, and it isn't linked to the anonymous usage counts above. The emails don't track whether you open them or which links you tap; links carry a tag that says only "from the jump email". Every email has a one-tap unsubscribe that takes effect straight away. To have your address deleted completely, email checkbowser@gmail.com.

**Add to "Other services your browser contacts":**
> **Buttondown** (US), only if you submit the jump email form: it receives your email address and the usual technical details of the request, including your IP address.

**Unchanged:** the Play Data safety form, because the app doesn't collect email.

### 5.6 Success metrics and PostHog events (following the `web.*` naming)
**New events:**
- `web.remind_calendar` with `app`: apple, google, outlook or copy. Logged when a calendar link is followed.
- `web.remind_submit` with `channel: email`. Logged when the email form is sent. **The address is never sent to PostHog.**
- `web.remind_reopen`: the collapsed card is opened again. No properties.
- **`$pageview` gains `via`:** `email`, `calendar` or `feed` when `utm_source=bowser`, or `reddit`, `facebook` or `ozbargain` from social links. It sits in `template.html` and `seo_pages.py` (`JS`), which must stay in step, as with `ai_source`.

**Metrics** (read per cycle; small numbers, so use counts, not percentages, until there are 100+ subscribers):
| Metric | Definition | Target to keep it |
|---|---|---|
| Sign-up rate | (`web.remind_submit` + `web.remind_calendar` unique ids) ÷ dashboard ids with `engaged = input`, per week | ≥ 3% |
| Confirmation rate | Confirmed subscribers (provider dashboard) ÷ `web.remind_submit` | ≥ 60% |
| **Return visits from reminders (main)** | Unique ids with a `$pageview` where `via = email`, within 72 h of a send ÷ confirmed subscribers at send time | ≥ 25% |
| Calendar returns | `$pageview` with `via = calendar`, per cycle | Any steady count (the subscriber total is unknowable) |
| Unsubscribes and spam complaints per send | Provider report | < 2% and < 0.1% |

**Cut rule** (as in `NOTIFICATIONS_PLAN.md`): after 2 cycles, rework or remove the box if the sign-up rate is under 1% or reminder returns are under 10% of subscribers.

**Baseline query** (HogQL, already run for §1; save it in `docs/ANALYTICS_PLAN.md`):
```sql
SELECT src, count() AS visitors, countIf(days >= 2) AS back_later_day,
       countIf(days >= 2 AND last_day - first_day >= 7) AS back_after_7d
FROM (
  SELECT distinct_id,
    argMin(multiIf(properties.$referring_domain ILIKE '%reddit%', 'reddit',
                   properties.$referring_domain ILIKE '%google%', 'google',
                   properties.$referring_domain = '$direct', 'direct',
                   properties.$referring_domain IS NULL, 'none', 'other'), timestamp) AS src,
    uniq(toDate(toTimeZone(timestamp, 'Australia/Sydney'))) AS days,
    min(toDate(toTimeZone(timestamp, 'Australia/Sydney'))) AS first_day,
    max(toDate(toTimeZone(timestamp, 'Australia/Sydney'))) AS last_day,
    countIf(event = '$pageview') AS pv,
    countIf(event NOT IN ('$pageview', '$pageleave')) AS act
  FROM events
  WHERE properties.$lib = 'bowser-web' AND NOT properties.internal
    AND timestamp > now() - INTERVAL 60 DAY
  GROUP BY distinct_id
  HAVING pv >= 2 OR act > 0 OR min(properties.engaged) = 'input')
GROUP BY src ORDER BY visitors DESC
```
Once `via` ships, replace the referrer guess with `properties.via` for tagged visits.

### 5.7 Rough build plan
**NOW: calendar, feed and measurement (one PR, `site/jump-reminders`)**
1. **`sydney/pipeline/jumpwatch.py`** (new), pure functions:
   - the signal from the U91 row, J and the verdict;
   - the cycle key from `stats.recent_jumps`;
   - `on_since` carried forward from the live `https://checkbowser.app/api/v1/jumpwatch.json`.
   - **Writes:** `api/v1/jumpwatch.json`, `cal/sydney.ics` (CRLF line endings, stable UID, all-day dates in Sydney time) and `feed/sydney.xml` (Atom). It's called from the export step, after the forecast exists, and never fails a deploy.
2. **`sydney/pipeline/test_jumpwatch.py`:**
   - the signal matches `alertPlan()` on fixtures;
   - the UID is stable as the rise date moves;
   - the calendar is empty when the signal is off;
   - the calendar file is valid.
   - Run by `pipeline-ci`.
3. **`template.html`:**
   - the `#remind` card after `#hero`;
   - the calendar links;
   - `web.remind_calendar` / `web.remind_reopen`;
   - `via` next to `aiSource`.
   **`seo_pages.py`:**
   - `via` in `JS`, kept in step with `template.html` (the existing test covers this);
   - the privacy paragraph;
   - `<link rel="alternate" type="application/atom+xml">` on the dashboard and the forecast page.
4. **Docs:** `docs/ANALYTICS_PLAN.md` (events and the baseline query); `docs/NOTIFICATIONS_PLAN.md` (a "Web: calendar and email" section pointing here); `CHANGELOG.md`; `docs/HANDOFF.md` (item 9 and this plan).
5. **After the deploy:**
   - `curl -I` the `.ics` and Atom files (content types);
   - subscribe once each from Apple, Google and Outlook;
   - read the box on a phone in both themes.

**NEXT: email (after D1–D8)**
1. **Owner:**
   - create the Buttondown account, turn off open and click tracking, edit the confirmation email and set the sender details;
   - add the DNS records at Porkbun;
   - create the `mail` environment, secret and `REMIND_EMAIL=dry`;
   - subscribe themselves (this also covers item 9's pitch heads-up).
2. **`template.html`:** the email form (a plain `<form method=post action=https://buttondown.com/api/emails/embed-subscribe/<user> target=_blank>`), `web.remind_submit` and the "check your inbox" state. **`export_api.py`:** `form-action https://buttondown.com`, plus any redirect origin found by a test submit in Chrome after deploy.
3. **`sydney/pipeline/remind_send.py`** (new, standard library only), which:
   - reads `jumpwatch.json` and the marker;
   - applies §5.3;
   - checks the provider's recent emails;
   - builds the subject and body from the same numbers;
   - in `dry` mode writes the email to `$GITHUB_STEP_SUMMARY`, and in `on` mode `POST https://api.buttondown.com/v1/emails` (set it to send, not draft: *verify the field in a dry run*).
   - Tested by `test_remind_send.py` (December's sequence must give exactly one email).
4. **`.github/workflows/daily.yml`:** a new job `remind`:
   - `needs: [build, save, deploy]`, so it runs after `save` has pushed to `data`;
   - `if: github.ref == 'refs/heads/main' && vars.REMIND_EMAIL != 'off'`;
   - `environment: mail`;
   - `permissions: contents: write` (to commit the marker to `data`).
   - **Steps:** check out the marker, download the `state` artifact, run `remind_send.py` with curl or the standard library only (third-party actions are blocked), then commit the marker (fetch and rebase first).
   - A failure here warns and never fails the run, as IndexNow does today. `pipeline-ci` never runs this job.
5. **The privacy page (§5.5) and `PRODUCT.md` edits** ship in the same PR as the form, never after it.

---

## 6. For the reply email (no dates, no iPhone app promise)
> Thanks, that's a fair point: right now the jump alert only lives in the Android app, so iPhone and web visitors have nothing that brings them back before the next jump. We're looking at an opt-in way to get a heads-up from the website, such as an email or a calendar reminder, at most one per price cycle, with no account and nothing collected unless you ask for it.

---

### Sources (checked 17 Dec 2026)
- **Buttondown:** [pricing](https://buttondown.com/pricing?count=1000), [llms.txt with plan table](https://buttondown.com/llms.txt), [double opt-in](https://docs.buttondown.com/double-opt-in), [embed form](https://docs.buttondown.com/building-your-subscriber-base), [API: create email](https://docs.buttondown.com/api-emails-create)
- **Kit:** [pricing](https://kit.com/pricing), [API: create a broadcast (403 if the plan isn't eligible)](https://developers.kit.com/api-reference/broadcasts/create-a-broadcast)
- **MailerLite:** [pricing](https://www.mailerlite.com/pricing.md)
- **Brevo:** [free plan limits](https://help.brevo.com/hc/en-us/articles/208580669), [pricing plans](https://help.brevo.com/hc/en-us/articles/208589409)
- **Resend:** [pricing](https://resend.com/pricing.md)
- **Calendar refresh:** [Google ICS refresh (secondary)](https://usecarly.com/blog/google-calendar-ics-refresh-rate/), [Simon Willison on Google subscribe links](https://til.simonwillison.net/ics/google-calendar-ics-subscribe-link), [Outlook.com subscribe](https://support.microsoft.com/office/cff1429c-5af6-41ec-a5b4-74f2c278e98c), [iOS subscribed calendar Remove Alerts](https://www.techrepublic.com/article/how-to-subscribe-to-and-manage-public-calendars-in-ios-15/), [Google drops VALARM on URL subscriptions (community)](https://support.google.com/calendar/thread/9627602?hl=en)
- **Web push:** [WebKit: Web Push for Home Screen web apps](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), [WebKit: Declarative Web Push](https://webkit.org/?p=16535), [OneSignal web push for iOS](https://documentation.onesignal.com/docs/web-push-for-ios), [OneSignal free plan changes](https://onesignal.com/blog/whats-changing-on-onesignals-free-plan/)
- **Law:** [ACMA: avoid sending spam](https://www.acma.gov.au/avoid-sending-spam), [Spam Act 2003](https://www.legislation.gov.au/C2004A01214/latest/text), [Privacy Act small business exemption, tranche 2 status](https://www.sparke.com.au/insights/a-new-era-for-privacy-in-australia-implications-of-privacy-act-reform-tranche-2/)
- **Repo:** `docs/NOTIFICATIONS_PLAN.md`, `docs/HANDOFF.md` (items 8 and 9), `docs/ANALYTICS_PLAN.md`, `docs/IOS.md`, `docs/OUTREACH.md` §2, `sydney/PRODUCT.md`, `app/src/lib/alerts.ts`, `app/src/lib/outlook.ts`, `sydney/pipeline/build.py` `market()`, `template.html` `verdict()` / `outlook()` / `renderHero()`, `export_api.py` (CSP), `seo_pages.py` (privacy page), `.github/workflows/daily.yml`; data-branch `store/calls.csv`; PostHog (the Bowser project).
