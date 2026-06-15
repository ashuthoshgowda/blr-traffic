"""
Generate 1:1 (1080x1080) branded data-overlay cards for the viral video.
These get composited over the Higgsfield AI b-roll in editing, because AI video
cannot render exact numbers/charts reliably. Numbers come from blr_traffic.
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
import pandas as pd
from sqlalchemy import create_engine

ENGINE = create_engine("postgresql+psycopg2://ashuthoshgowda@localhost:5432/blr_traffic")
OUT = Path(__file__).parent / "overlays"
OUT.mkdir(exist_ok=True)

BG = "#0d0f14"; FG = "#f5f5f5"; RED = "#ff3b30"; AMBER = "#ffb000"; CYAN = "#34c8ff"
SUB = "#9aa0aa"
plt.rcParams.update({"font.family": "DejaVu Sans", "text.color": FG,
                     "axes.edgecolor": SUB, "xtick.color": SUB, "ytick.color": SUB})


def canvas():
    fig = plt.figure(figsize=(10.8, 10.8), dpi=100)
    fig.patch.set_facecolor(BG)
    return fig


def tag(fig, t="@your_handle  ·  Source: Bengaluru Traffic Police"):
    fig.text(0.5, 0.04, t, ha="center", color=SUB, fontsize=13)


# Card A — the paradox headline -------------------------------------------------
fig = canvas()
fig.text(0.5, 0.86, "BENGALURU ROADS, 2007 → 2025", ha="center", fontsize=22,
         color=SUB, weight="bold")
fig.text(0.28, 0.62, "CRASHES", ha="center", fontsize=30, color=FG)
fig.text(0.28, 0.50, "↓ 42%", ha="center", fontsize=66, color=CYAN, weight="bold")
fig.text(0.72, 0.62, "DEATHS", ha="center", fontsize=30, color=FG)
fig.text(0.72, 0.50, "↓ 10%", ha="center", fontsize=66, color=RED, weight="bold")
fig.text(0.5, 0.30, "Fewer crashes.\nNearly the same number of deaths.",
         ha="center", fontsize=30, color=FG, weight="bold", linespacing=1.3)
tag(fig)
fig.savefig(OUT / "A_paradox.png", facecolor=BG); plt.close(fig)


# Card B — fatality rate climbing ----------------------------------------------
trend = pd.read_sql("SELECT year, fatal_accidents, total_accidents "
                    "FROM crash_trends_yearly ORDER BY year", ENGINE)
trend["rate"] = trend.fatal_accidents / trend.total_accidents * 100
fig = canvas()
ax = fig.add_axes([0.12, 0.20, 0.76, 0.50])
ax.set_facecolor(BG)
ax.plot(trend.year, trend.rate, color=RED, lw=4, marker="o", ms=6)
ax.fill_between(trend.year, trend.rate, color=RED, alpha=0.12)
ax.set_ylim(8, 22)
for s in ["top", "right"]:
    ax.spines[s].set_visible(False)
ax.tick_params(labelsize=14)
ax.set_ylabel("% of crashes that are fatal", fontsize=15, color=SUB)
fig.text(0.5, 0.86, "1 IN 9  →  1 IN 5", ha="center", fontsize=40, color=RED, weight="bold")
fig.text(0.5, 0.78, "Your odds of dying in a Bengaluru crash\nnearly doubled since 2007",
         ha="center", fontsize=20, color=FG, linespacing=1.3)
tag(fig)
fig.savefig(OUT / "B_fatality_rate.png", facecolor=BG); plt.close(fig)


# Card C — enforcement automation ----------------------------------------------
fig = canvas()
fig.text(0.5, 0.84, "TRAFFIC TICKETS, NOW AUTOMATED", ha="center", fontsize=24,
         color=SUB, weight="bold")
fig.text(0.5, 0.66, "5%  →  90%+", ha="center", fontsize=58, color=AMBER, weight="bold")
fig.text(0.5, 0.57, "camera-issued (2011 → 2025)", ha="center", fontsize=20, color=SUB)
fig.text(0.5, 0.42, "3,000,000+", ha="center", fontsize=44, color=FG, weight="bold")
fig.text(0.5, 0.35, "no-helmet fines a year", ha="center", fontsize=22, color=SUB)
fig.text(0.5, 0.22, "Drunk-driving cases?  ↓ 42%", ha="center", fontsize=30,
         color=RED, weight="bold")
fig.text(0.5, 0.16, "A camera can't smell alcohol.", ha="center", fontsize=20, color=SUB)
tag(fig)
fig.savefig(OUT / "C_cameras.png", facecolor=BG); plt.close(fig)


# Card D — deadly periphery -----------------------------------------------------
hot = pd.read_sql("""SELECT station, total, fatal,
                            round(100.0*fatal/total,0) AS fatal_pct
                     FROM station_crashes WHERE year=2025 AND total>=40
                     ORDER BY fatal_pct DESC LIMIT 5""", ENGINE)
fig = canvas()
fig.text(0.5, 0.86, "DEADLIEST SPOTS, 2025", ha="center", fontsize=28,
         color=FG, weight="bold")
fig.text(0.5, 0.80, "by share of crashes that kill", ha="center", fontsize=18, color=SUB)
y = 0.66
for _, r in hot.iterrows():
    fig.text(0.12, y, r.station, fontsize=26, color=FG, weight="bold")
    fig.text(0.88, y, f"{int(r.fatal_pct)}%", ha="right", fontsize=30, color=RED, weight="bold")
    y -= 0.11
fig.text(0.5, 0.10, "Not the city centre — the fast outer edges.",
         ha="center", fontsize=20, color=AMBER)
tag(fig)
fig.savefig(OUT / "D_hotspots.png", facecolor=BG); plt.close(fig)

print("Overlay cards written to", OUT)
print("Top deadly spots used:\n", hot.to_string(index=False))
