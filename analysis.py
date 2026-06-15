"""
Exploratory analysis of Bengaluru Traffic Police data in Postgres `blr_traffic`.

Prints key findings to stdout and writes charts to charts/.
Run after etl.py.
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import pandas as pd
from sqlalchemy import create_engine

ENGINE = create_engine("postgresql+psycopg2://ashuthoshgowda@localhost:5432/blr_traffic")
CHARTS = Path(__file__).parent / "charts"
CHARTS.mkdir(exist_ok=True)


def q(sql):
    return pd.read_sql(sql, ENGINE)


def section(t):
    print("\n" + "=" * 70 + f"\n{t}\n" + "=" * 70)


# 1. Long-run crash & fatality trend ----------------------------------------
section("1. CITYWIDE CRASH & FATALITY TREND (2007-2025)")
trend = q("SELECT * FROM crash_trends_yearly ORDER BY year")
trend["fatality_rate_pct"] = (trend["fatal_accidents"] / trend["total_accidents"] * 100).round(2)
print(trend.to_string(index=False))
peak = trend.loc[trend["total_accidents"].idxmax()]
latest = trend.iloc[-1]
first = trend.iloc[0]
print(f"\nPeak total accidents: {int(peak.total_accidents):,} in {int(peak.year)}")
print(f"2007 -> 2025 total accidents: {int(first.total_accidents):,} -> {int(latest.total_accidents):,} "
      f"({(latest.total_accidents/first.total_accidents-1)*100:+.0f}%)")
print(f"2007 -> 2025 persons killed:  {int(first.killed):,} -> {int(latest.killed):,} "
      f"({(latest.killed/first.killed-1)*100:+.0f}%)")
print(f"Fatality rate rose from {first.fatality_rate_pct}% (2007) to {latest.fatality_rate_pct}% (2025)")

fig, ax1 = plt.subplots(figsize=(10, 5))
ax1.bar(trend.year, trend.total_accidents, color="#bdd7e7", label="Total accidents")
ax1.bar(trend.year, trend.fatal_accidents, color="#d7301f", label="Fatal accidents")
ax1.set_ylabel("Accidents"); ax1.set_xlabel("Year")
ax2 = ax1.twinx()
ax2.plot(trend.year, trend.fatality_rate_pct, "k-o", ms=3, label="Fatality rate %")
ax2.set_ylabel("Fatal as % of total")
ax1.set_title("Bengaluru road accidents & fatality rate, 2007-2025")
ax1.legend(loc="upper right")
fig.tight_layout(); fig.savefig(CHARTS / "01_crash_trend.png", dpi=110); plt.close(fig)


# 2. The fatality paradox ----------------------------------------------------
section("2. THE FATALITY PARADOX (fewer crashes, deadlier ones)")
band = trend[trend.year >= 2018]
print("Since 2018, total accidents fell but persons killed stayed high/rose:")
print(band[["year", "total_accidents", "killed", "fatality_rate_pct"]].to_string(index=False))


# 3. Enforcement & fines -----------------------------------------------------
section("3. ENFORCEMENT: CASES BOOKED & FINES COLLECTED")
enf = q("""SELECT year,
                  max(value) FILTER (WHERE metric='Total Cases Booked')   AS cases,
                  max(value) FILTER (WHERE metric='Total Fine Collected') AS fine,
                  max(value) FILTER (WHERE metric='Automation cases')     AS automation_cases
           FROM enforcement_yearly GROUP BY year ORDER BY year""")
enf["fine_cr"] = (enf["fine"] / 1e7).round(1)            # rupees -> crore
enf["automation_share_pct"] = (enf["automation_cases"] / enf["cases"] * 100).round(1)
print(enf[["year", "cases", "fine_cr", "automation_share_pct"]]
      .rename(columns={"fine_cr": "fine_(₹cr)", "automation_share_pct": "automation_%"})
      .to_string(index=False))
print(f"\nTotal fines collected 2011-2025: ₹{enf['fine'].sum()/1e7:,.0f} crore "
      f"across {enf['cases'].sum()/1e6:,.1f} million cases")

fig, ax = plt.subplots(figsize=(10, 5))
ax.bar(enf.year, enf.cases / 1e6, color="#6baed6")
ax.set_ylabel("Total cases booked (millions)"); ax.set_xlabel("Year")
ax.set_title("Bengaluru traffic enforcement: cases booked per year")
fig.tight_layout(); fig.savefig(CHARTS / "03_enforcement.png", dpi=110); plt.close(fig)


# 4. Violation composition ---------------------------------------------------
section("4. TOP VIOLATION TYPES (M.V. Act, latest full year 2024)")
top = q("""SELECT offence_type, cases FROM violations_by_type
           WHERE year=2024 AND cases IS NOT NULL
           ORDER BY cases DESC LIMIT 10""")
print(top.to_string(index=False))
chg = q("""SELECT offence_type,
                  max(cases) FILTER (WHERE year=2019) y2019,
                  max(cases) FILTER (WHERE year=2024) y2024
           FROM violations_by_type GROUP BY offence_type""")
chg = chg.dropna()
chg["pct_change"] = ((chg.y2024 / chg.y2019 - 1) * 100).round(0)
print("\nBiggest movers 2019 -> 2024 (offences with >5k cases in 2019):")
print(chg[chg.y2019 > 5000].sort_values("pct_change", ascending=False)
      [["offence_type", "y2019", "y2024", "pct_change"]].to_string(index=False))


# 5. Spatial hotspots --------------------------------------------------------
section("5. CRASH HOTSPOTS BY STATION (latest year 2025)")
hot = q("""SELECT zone, station, non_fatal, fatal, total
           FROM station_crashes WHERE year=2025
           ORDER BY total DESC LIMIT 12""")
print(hot.to_string(index=False))

section("5b. DEADLIEST STATIONS (highest fatal share, 2025, >=20 crashes)")
deadly = q("""SELECT zone, station, fatal, total,
                     round(100.0*fatal/NULLIF(total,0),1) AS fatal_pct
              FROM station_crashes WHERE year=2025 AND total>=20
              ORDER BY fatal_pct DESC LIMIT 10""")
print(deadly.to_string(index=False))

section("5c. CRASHES BY ZONE (2025)")
zone = q("""SELECT zone, count(*) stations, sum(total) total_crashes, sum(fatal) fatal
            FROM station_crashes WHERE year=2025 GROUP BY zone ORDER BY total_crashes DESC""")
print(zone.to_string(index=False))

fig, ax = plt.subplots(figsize=(10, 6))
hot_sorted = hot.sort_values("total")
ax.barh(hot_sorted.station, hot_sorted.non_fatal, color="#fdae6b", label="Non-fatal")
ax.barh(hot_sorted.station, hot_sorted.fatal, left=hot_sorted.non_fatal,
        color="#d7301f", label="Fatal")
ax.set_xlabel("Crashes (2025)"); ax.set_title("Top-12 crash hotspot stations, Bengaluru 2025")
ax.legend()
fig.tight_layout(); fig.savefig(CHARTS / "05_hotspots.png", dpi=110); plt.close(fig)

print("\n\nCharts written to charts/: ",
      ", ".join(sorted(p.name for p in CHARTS.glob("*.png"))))
