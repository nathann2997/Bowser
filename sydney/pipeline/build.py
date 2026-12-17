"""Assemble dashboard data (stats + forecast + backtest) and render the HTML page.

usage: python build.py BASE  -> BASE/out/dashboard.html
"""
import json, os, sys
import numpy as np, pandas as pd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fuels import FUELS, MARKET, STATION_FUELS

BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STORE = f"{BASE}/store"
D = pd.read_csv(f"{STORE}/daily.csv", parse_dates=["date"])
T = pd.read_csv(f"{STORE}/tgp.csv", parse_dates=["date"]).set_index("date")
FC = json.load(open(f"{STORE}/forecast.json")); BT = json.load(open(f"{STORE}/backtest.json"))
ST = json.load(open(f"{STORE}/stations_today.json"))
r1 = lambda v: None if v is None or (isinstance(v, float) and np.isnan(v)) else round(float(v), 1)
asof = pd.Timestamp(FC["ctx"]["asof"])
start = pd.Timestamp("2019-01-01"); days = pd.date_range(start, asof)

hist = {}
for f in FUELS:
    g = D[D.fuel == f].set_index("date").reindex(days)
    hist[f] = {"med": [r1(v) for v in g["median"]], "p10": [r1(v) for v in g.p10], "p90": [r1(v) for v in g.p90]}
Tg = T.reindex(days).ffill(limit=4)
tgp = {"ulp": [r1(v) for v in Tg.tgp_ulp], "dl": [r1(v) for v in Tg.tgp_dl]}

# ---- consumer stats (Sydney U91)
u = D[D.fuel == "U91"].set_index("date")["median"].reindex(days)
rise = (u - u.shift(3)) >= 8
starts, last = [], None
for d, v in rise.items():
    if v and (last is None or (d - last).days >= 10): starts.append(d)
    if v: last = d
cyc = []
for i, s in enumerate(starts):
    peak = u[s:s + pd.Timedelta(days=6)].max(); trough = u[s - pd.Timedelta(days=6):s].min()
    gap = (starts[i + 1] - s).days if i + 1 < len(starts) else None
    cyc.append(dict(date=s, amp=peak - trough, gap=gap))
C = pd.DataFrame(cyc); C["year"] = C.date.dt.year
by_year = [{"year": int(y), "n": int(len(g)), "gap": r1(g.gap.median()), "amp": r1(g.amp.median())} for y, g in C.groupby("year")]
calm = u[(u.index < "2022-02-01") | ((u.index >= "2022-10-01") & (u.index < "2026-03-01"))]
dev = (calm - calm.rolling(7, center=True).mean()).groupby(calm.index.dayofweek).mean()
syd = D.set_index(["date", "fuel"])
def spread(f, a, b): return r1((syd.xs(f, level="fuel")[a] - syd.xs(f, level="fuel")[b]).loc["2023-01-01":].mean())
dl_gap = (D[D.fuel == "DL"].set_index("date")["median"] - u).dropna()
tgu = T.tgp_ulp.reindex(days).ffill().shift(1)
margin = (u - tgu).dropna()
last_restore = starts[-1] if starts else None

# ---- today's stations. S is every station in the NSW FuelCheck feed, NSW and ACT (update.py); `syd` marks the Sydney
# ones, which the medians, brand premiums and forecast are about. Stations elsewhere are listed with their prices only.
S = pd.DataFrame(ST["rows"])
S["syd"] = S["syd"].fillna(False).astype(bool) if "syd" in S.columns else True   # a file from before 2026-11-13 is all Sydney
uu = S[(S.fueltype == "U91") & S.syd].copy(); med = uu.price.median(); uu["prem"] = uu.price - med
brands = uu.groupby("brand").agg(n=("price", "size"), prem=("prem", "mean")).query("n >= 8").sort_values("prem")
subs = []
for (sub, pc), g in uu.groupby(["suburb", "postcode"]):
    g = g.sort_values("price"); dl = S[S.syd & (S.fueltype == "DL") & (S.postcode == pc)].sort_values("price")
    subs.append({"sub": sub, "pc": int(pc), "n": int(len(g)), "med": r1(g.price.median()), "min": r1(g.price.iloc[0]),
                 "minName": g.name.iloc[0], "minAge": int(g.age.iloc[0]) if pd.notna(g.age.iloc[0]) else None,
                 "dlmin": r1(dl.price.iloc[0]) if len(dl) else None})

stats = {
    "cycles_by_year": by_year,
    "cycle_gap_calm": r1(C[(C.date < "2022-02-01") | ((C.date >= "2022-10-01") & (C.date < "2026-03-01"))].gap.median()),
    "cycle_amp_calm": r1(C[(C.date < "2022-02-01") | ((C.date >= "2022-10-01") & (C.date < "2026-03-01"))].amp.median()),
    "last_restore": str(last_restore.date()) if last_restore is not None else None,
    # the last 16 jumps, newest last (gap None for the latest), for the search pages' "is the cycle still running?" (same detector as above)
    "recent_jumps": [{"date": str(c["date"].date()), "amp": r1(c["amp"]), "gap": c["gap"]} for c in cyc[-16:]],
    "dow": [r1(v) for v in dev.reindex(range(7))],
    "shop_around": spread("U91", "median", "p10"),
    "p98_prem": r1((syd.xs("P98", level="fuel")["median"] - u.reindex(syd.xs("P98", level="fuel").index)).loc["2023-01-01":].mean()),
    "p95_prem": r1((syd.xs("P95", level="fuel")["median"] - u.reindex(syd.xs("P95", level="fuel").index)).loc["2023-01-01":].mean()),
    "e10_disc": r1((u.reindex(syd.xs("E10", level="fuel").index) - syd.xs("E10", level="fuel")["median"]).loc["2023-01-01":].mean()),
    "dl_gap_now": r1(dl_gap.iloc[-1]), "dl_gap_2019_25": r1(dl_gap.loc["2019":"2025"].mean()),
    "margin_now": r1(margin.iloc[-1]), "margin_typ": r1(margin.loc["2019":"2025"].median()),
    "low_2019": r1(u.loc["2019":].min()), "high_all": r1(u.max()), "high_date": str(u.idxmax().date()),
}

# ---- per-station "when to fill" advice: Sydney forecast path for the fuel, adjusted for how this
# station usually behaves (its typical premium, how fast it follows price-jump waves, whether it cycles at all)
PF = json.load(open(f"{STORE}/station_profile.json")) if os.path.exists(f"{STORE}/station_profile.json") else {"stations": {}, "lag_median": 48}
LIVE = {r["fuel"]: r for r in FC["live"]}
dow = lambda k: (asof + pd.Timedelta(days=int(k))).strftime("%a %-d %b")
def market(f):
    r = LIVE[f]; hs = np.arange(15)
    d = np.interp(hs, [0, 1, 3, 7, 14], [0, r["d1"], r["d3"], r["d7"], r["d14"]])
    J = next((int(h) for h in hs[1:] if d[h] >= 5), None)            # first day the median is expected 5c+ higher
    # jump classifier: P(5c+ jump within 7 days) -> constant daily hazard -> first day the cumulative risk passes 25%
    p7 = min(max(r["p_jump7"], 1e-3), 0.99); lam = 1 - (1 - p7) ** (1 / 7)
    k = int(np.floor(np.log(0.75) / np.log(1 - lam))) + 1
    if k <= 14: J = min(J or 99, k)
    return r, d, J
MK = {f: market(f) for f in LIVE}
def rise_why(f, J, d7, shift):
    """A Sydney station's reason when a rise is due: the rise day, the week's move in the card's words (outlook() in
    template.html and app/src/lib/outlook.ts), and how the station follows a jump. The week since 2026-12-17 (user
    feedback by email): this quoted the 14-day mean ("about +8c by Thu 31 Dec") while the card, the forecast page and the
    track record work on 7 days (3c). The move from 1c, rounded half up as the card's toFixed(0), and only when the rise
    comes within that week: "rise from Sun 27 Dec, about 2c higher by Thu 24 Dec" would read backwards."""
    return (f"Sydney {f} likely to rise from {dow(J)}" + (f", about {int(d7 + 0.5)}c higher by {dow(7)}" if d7 >= 1 and J <= 7 else "")
            + ("; this station is usually slow to follow" if shift > 0 else "; this station is usually quick to rise" if shift < 0 else ""))
def no_rise(f, d3, d7):
    """A Sydney station's advice when no rise is due, in the card's verdict order and words (verdict() in template.html,
    mirrored in export_api.py and the app): "Fill up today" (d3 >= 1.5) -> Fill now; "Fill up this week" (d7 >= 2) ->
    Fill this week, not "No rush · No rise expected"; "Wait if you can" (d3 <= -1.5 or d7 <= -3) -> Wait; a No rush day
    whose week dips 2c "may ease", as the card says (QA, 2026-12-18: 213 diesel rows said Wait under a No rush card). With
    no rise day the jump chance is under about 0.13, so verdict()'s p_jump7 tests can't fire and d3/d7 decide. The move
    rounded half up, as the card's toFixed(0)."""
    n7 = int(abs(d7) + 0.5)
    up = f"No jump expected; Sydney {f} about {n7}c higher by {dow(7)}" if d7 >= 1 else f"No jump expected; Sydney {f} edging up over the next few days"
    if d3 >= 1.5:
        return ["now", "Fill now", up]
    if d7 >= 2:
        return ["by", "Fill this week", up]
    if d3 <= -1.5 or d7 <= -3:
        return ["wait", "Wait", f"Sydney {f} expected about {n7}c lower by {dow(7)}" if d7 <= -1 else f"Sydney {f} expected to ease over the next few days"]
    if d7 <= -2:
        return ["ok", "No rush", f"Sydney {f} may ease about {n7}c by {dow(7)}"]
    return ["ok", "No rush", "No jump expected in the next 2 weeks"]   # "jump": the week can still edge up a cent or so
def advise(f, price, age, key):
    # PDL (premium diesel) has no Sydney forecast of its own: it follows DL's market (fuels.py MARKET). Its typical
    # premium is its own (station_profile.py doesn't track PDL, so None: no "above its usual" call for it)
    f, own = MARKET.get(f, f), f
    r, d, J = MK[f]; p = PF["stations"].get(key, {})
    typ = p.get("typ", {}).get(own); xs = None if typ is None else price - r["now"] - typ
    if age is not None and age > 10:
        return ["chk", "Check price", f"Not updated for {age} days"]
    if p.get("n", 0) >= 5 and p.get("part", 1) < 0.25:
        return ["any", "Any time", "Steady pricer, rarely joins price jumps" + (f"; usually {abs(typ):.0f}c under the median" if typ is not None and typ < -2 else "")]
    if J is not None:
        lag = p.get("lag"); shift = 0 if lag is None else int(np.clip(round((lag - PF["lag_median"]) / 24), -1, 2))
        by = max(J - 1 + shift, 0)
        if xs is not None and xs >= 8:
            return ["hi", "Skip for now", f"Already {xs:.0f}c above its usual vs the median"]
        why = rise_why(f, J, float(d[7]), shift)
        if xs is not None and xs <= -6:
            return ["now", "Fill now", f"{abs(xs):.0f}c below its usual, and prices are set to rise"]
        if by <= 1: return ["now", "Fill now", why]
        return ["by", f"Fill by {dow(by)}", why]
    if xs is not None and xs >= 8:   # under a Fill card "Skip for now", as on a rise day; "Wait" would argue with it
        return (["hi", "Skip for now", f"Already {xs:.0f}c above its usual vs the median"] if r["d3"] >= 1.5 or d[7] >= 2
                else ["wait", "Wait", f"{xs:.0f}c above its usual vs the median; likely to ease"])
    return no_rise(f, float(r["d3"]), float(d[7]))
# A station outside Sydney: the forecast is fitted on Sydney prices and says nothing about it, so it gets no
# "when to fill" advice, only its price (code "na"); an old price still says so. Prices outside Sydney change less often
# (no weekly cycle; Canberra's can sit unchanged for weeks), so "Check price" comes from day 21, not day 11
# (OUT_STALE: the same rule as seo_pages.py, template.html and the app).
OUT_STALE = 20
NA = ["na", "Price only", "Outside Sydney: prices only, no forecast"]
def advise_out(age):
    return ["chk", "Check price", f"Not updated for {age} days"] if age is not None and age > OUT_STALE else list(NA)
sta = []
for code, g in S.groupby("code"):
    r0 = g.iloc[0]
    if pd.isna(r0.get("lat")) or pd.isna(r0.get("lon")): continue
    pc = int(r0.postcode) if pd.notna(r0.postcode) else 0          # 0: no postcode in the address (never a Sydney station)
    state = r0.get("state") if isinstance(r0.get("state"), str) and r0.get("state") else None   # from the address (2026-11-24)
    sub = r0.suburb if isinstance(r0.suburb, str) and r0.suburb.strip() else f"Postcode {pc}" if pc else (state or "NSW")
    age = lambda x: int(x.age) if pd.notna(x.age) else None
    name = r0["name"] if isinstance(r0["name"], str) and r0["name"].strip() else r0.brand if isinstance(r0.brand, str) else "Station"
    sta.append({"n": name, "b": r0.brand if isinstance(r0.brand, str) else "Independent", "s": sub, "pc": pc, "la": round(float(r0.lat), 5), "lo": round(float(r0.lon), 5),
                "m": int("members only" in str(r0["name"]).lower()),
                **({} if r0.syd else {"out": 1}),                    # outside Sydney: prices only, no forecast
                **({"st": state} if state and state != "NSW" else {}),  # the state when it isn't NSW (ACT); absent for NSW
                "p": {f: [r1(x.price), age(x)] + (advise(f, float(x.price), age(x), r0.get("key")) if r0.syd else advise_out(age(x)))
                      for f, x in g.set_index("fueltype").iterrows()}})
# ---- Sydney's median for a station-level fuel (PDL, premium diesel: fuels.py), by update.py's rule for the tracked
# fuels' daily rows: every Sydney price in today's feed. It has no forecast of its own (its market's: MARKET), so it
# isn't in `live`; the clients compare its station prices with this, never with diesel's median (3-7c lower). Under
# 50 prices (export_api.py's quarantine floor) it's left out, and the clients show no gap for it.
sydney = {}
for f, m in MARKET.items():
    a = S[S.syd & (S.fueltype == f)].price.dropna().to_numpy(dtype=float)
    if len(a) >= 50:
        sydney[f] = {"now": r1(np.median(a)), "p10": r1(np.percentile(a, 10)), "p90": r1(np.percentile(a, 90)), "n": int(len(a)), "market": m}
data = {"stations": sta, "start": str(start.date()), "hist": hist, "tgp": tgp, "live": FC["live"], "ctx": FC["ctx"], "bt": BT,
        "stats": stats, "brands": [{"brand": b, "n": int(r.n), "prem": r1(r.prem)} for b, r in brands.iterrows()],
        "suburbs": subs, "snap_asof": ST["asof"], "sydney": sydney}
tpl = open(f"{BASE}/pipeline/template.html", encoding="utf-8").read()
os.makedirs(f"{BASE}/out", exist_ok=True)
# The page's copy leaves out the advice that is the same for every station outside Sydney (NA): [price, age] only,
# and template.html puts it back. About a quarter of the page's data, which a phone has to parse before anything shows.
# `data` itself stays whole: export_api.py publishes it as the app's API.
page = {**data, "stations": [{**s, "p": {f: (v[:2] if s.get("out") and v[2:] == NA else v) for f, v in s["p"].items()}} for s in sta]}
# Each station outside Sydney's local median (local_median.py, the same figures export_api.py gives the app): `rg` on
# the page's station copies and `regions` beside them. Fails soft: no regional gaps on the page, as before.
try:
    import local_median
    page["regions"] = local_median.add(page["stations"], STATION_FUELS)   # PDL too: premium diesel is its own fuel on the page
except Exception as e:
    page["regions"] = {}
    for s in page["stations"]: s.pop("rg", None)
    print(f"::warning::build: local medians unavailable: {type(e).__name__}: {e}")
# Escaped for the inline <script type="application/json">: a station name from the NSW API containing "</script>" or
# "<!--" must not end the block. \u003c etc. are the same characters to JSON.parse. (ensure_ascii already escapes U+2028/U+2029.)
js = json.dumps(page, separators=(",", ":")).replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
open(f"{BASE}/out/dashboard.html", "w", encoding="utf-8").write(tpl.replace("__DATA__", js))
print("built", asof.date(), len(json.dumps(data)) // 1024, "KB of data,", len(js) // 1024, "KB in the page", stats)
