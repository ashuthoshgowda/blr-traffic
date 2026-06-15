# Bengaluru Traffic — Exploratory Analysis

**Data:** Bengaluru Traffic Police (BTP) open datasets via [data.opencity.in](https://data.opencity.in/dataset?organization=bengaluru-traffic-police).
**Coverage:** road crashes 2007–2025, enforcement & fines 2011–2025, M.V. Act violations 2018–2025, station-wise crashes 2018–2025.
**Pipeline:** `etl.py` tidies 9 raw CSVs → 4 Postgres tables in `blr_traffic`; `analysis.py` produces the findings and charts below.

> ⚠️ These are **aggregate** police records (yearly / station-level), not live sensor or GPS-speed data. They answer *crashes, fatalities, and enforcement* questions well; they do **not** contain real-time congestion/travel-speed. See "Limitations".

---

## Headline findings

### 1. Crashes fell 42%, but each crash got deadlier
Total accidents dropped from **8,426 (2007) → 4,893 (2025)**, yet persons killed only fell **10%** (981 → 878). The **fatality rate** — fatal crashes as a share of all crashes — **nearly doubled, from 11.4% (2007) to 17–19.7% (2020–2025)**.

So Bengaluru has fewer crashes but a structurally higher chance that any given crash kills someone. ![trend](charts/01_crash_trend.png)

### 2. The post-COVID fatality plateau
2020 was the inflection: total crashes collapsed (lockdowns) and **never returned to pre-2016 levels**, but fatalities rebounded fast. Since 2020 the fatality rate has been stuck at **17–20%**, with **~870–910 people killed every year**. Lower traffic volumes appear to have raised speeds on emptier roads — deadlier outcomes per crash.

| Year | Total crashes | Killed | Fatality rate |
|------|--------------:|-------:|--------------:|
| 2018 | 4,611 | 686 | 14.3% |
| 2020 | 3,236 | 647 | 19.2% |
| 2022 | 3,822 | 772 | 19.7% |
| 2024 | 4,769 | 894 | 18.2% |
| 2025 | 4,893 | 878 | 17.2% |

### 3. Enforcement went almost fully automated
Between 2011 and 2025 BTP booked **117.4 million cases** and collected **₹1,595 crore** in fines. The structural shift: **automation (camera) enforcement rose from 4.7% of cases (2011) to 88–97% (2021–2025)**. Bengaluru essentially moved from manual flagging to camera-based enforcement within a decade. ![enforcement](charts/03_enforcement.png)

### 4. Automation reshaped *which* violations get caught
The 2019→2024 shift in violation mix tracks exactly what cameras can vs. can't see:

**Surging (camera-detectable):**
- Footpath parking **+176%**, Without seatbelt **+169%**, Triple riding **+89%**
- Rider without helmet **+57%** (3.19M cases in 2024 — the single largest category), Pillion without helmet **+62%**

**Collapsing (need a manual stop):**
- Using mobile phone −61%, Drunken driving −42%, Without driving license −83%, Without insurance −94%, Document checks −98%

The top-5 violations in 2024 are all **camera-visible, two-wheeler-centric** offences (helmet, parking, signal-jumping, seatbelt) — consistent with a city where ~70% of vehicles are two-wheelers. The drop in drunk-driving/document cases is an *enforcement-method* artifact, **not** necessarily safer behaviour.

### 5. Crash hotspots are on the periphery, not the core
Zone totals (2025): **North 1,603 > West 1,236 > South 1,159 > East 892** crashes. The worst individual stations are **outer-ring / arterial / tech-corridor** areas, not the CBD:

| Station (2025) | Zone | Total | Fatal |
|---|---|--:|--:|
| K R Puram | East | 267 | 34 |
| Yelahanka | North | 257 | 54 |
| Chikkajala | North | 214 | 48 |
| Kengeri | West | 200 | 26 |
| Electronic City | South | 178 | 40 |

**Deadliest by fatal share** (≥20 crashes, 2025): Ashokanagar 35%, Int. Airport 28.8%, Whitefield 28.4%, Hulimavu 26.7%, Electronic City 22.5% — high-speed peripheral corridors (airport road, ORR, Mysore road, tech parks) where speeds are higher and crashes more often fatal. ![hotspots](charts/05_hotspots.png)

---

## So what / recommendations
- **Speed, not volume, is the killing variable.** The rising fatality rate on falling crash counts points to speed management (peripheral arterials, ORR, airport/Mysore roads) as the highest-leverage intervention.
- **Target the deadly periphery.** North zone + tech-corridor stations (K R Puram, Electronic City, Whitefield, Yelahanka) concentrate both volume and fatal share — candidate sites for speed cameras, junction redesign, two-wheeler-safe infrastructure.
- **Mind the enforcement blind spot.** Automation has nearly eliminated manual-discovery offences (drunk driving, no-license, no-insurance) from the stats. Falling counts there likely reflect *fewer stops*, not safer roads — worth a targeted manual-enforcement program.

## Limitations & next steps
- Data is **annual/station aggregate** — no time-of-day, road-segment, or vehicle-type granularity, and no live congestion/speed feed.
- Station boundaries changed over time (44 stations in 2018 → 58 in 2025), so station-level comparisons across years are approximate.
- 2024/2025 station files report crash counts only (no "killed"/"injured" person counts); earlier years have both.
- **Next:** layer in BTP signal/junction data, jurisdiction KML for mapping, and (if available) real-time speed/congestion APIs to move from *crash post-mortem* to *congestion prediction*.

## Reproduce
```bash
# Postgres 16 running locally, DB blr_traffic created
python3 etl.py        # load data/raw/*.csv -> blr_traffic
python3 analysis.py   # print findings + write charts/
```
