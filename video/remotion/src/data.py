"""Export the exact numbers from blr_traffic -> data.json for the Remotion video."""
import json
from pathlib import Path
import pandas as pd
from sqlalchemy import create_engine

ENGINE = create_engine("postgresql+psycopg2://ashuthoshgowda@localhost:5432/blr_traffic")
OUT = Path(__file__).parent / "data.json"

trend = pd.read_sql("SELECT year, fatal_accidents, killed, total_accidents "
                    "FROM crash_trends_yearly ORDER BY year", ENGINE)
trend["rate"] = (trend.fatal_accidents / trend.total_accidents * 100).round(1)
first, last = trend.iloc[0], trend.iloc[-1]

hot = pd.read_sql("""SELECT station, total, fatal,
                            round(100.0*fatal/total,0) AS fatal_pct
                     FROM station_crashes WHERE year=2025 AND total>=40
                     ORDER BY fatal_pct DESC LIMIT 5""", ENGINE)

data = {
    "yearStart": int(first.year), "yearEnd": int(last.year),
    "crashesStart": int(first.total_accidents), "crashesEnd": int(last.total_accidents),
    "killedStart": int(first.killed), "killedEnd": int(last.killed),
    "crashesPctChange": round((last.total_accidents/first.total_accidents-1)*100),
    "killedPctChange": round((last.killed/first.killed-1)*100),
    "fatalityRateStart": float(first.rate), "fatalityRateEnd": float(last.rate),
    "fatalityRateSeries": [{"year": int(r.year), "rate": float(r.rate)} for r in trend.itertuples()],
    "hotspots": [{"station": r.station, "fatalPct": int(r.fatal_pct)} for r in hot.itertuples()],
    "enforcementAutomatedStart": 5, "enforcementAutomatedEnd": 90,
    "helmetFinesPerYear": 3000000, "drunkDrivingPctChange": -42,
    "source": "Bengaluru Traffic Police open data",
}
OUT.write_text(json.dumps(data, indent=2))
print("Wrote", OUT)
print(json.dumps(data, indent=2)[:600])
