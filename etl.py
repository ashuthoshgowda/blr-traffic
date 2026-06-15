"""
ETL: load Bengaluru Traffic Police (BTP) open datasets into Postgres `blr_traffic`.

Source: https://data.opencity.in (Bengaluru Traffic Police organization).
Raw CSVs live in data/raw/. Each is messy/wide; we tidy into long-format tables.

Tables produced:
  crash_trends_yearly   year, fatal_accidents, killed, non_fatal_accidents, total_accidents
  enforcement_yearly    year, metric, value          (cases & fines by act type)
  violations_by_type    year, offence_type, cases    (M.V. Act offences)
  station_crashes       year, zone, sub_division, station, fatal, killed,
                        non_fatal, injured, total     (spatial, unioned 2018-2025)
"""
import re
from pathlib import Path

import pandas as pd
from sqlalchemy import create_engine, text

RAW = Path(__file__).parent / "data" / "raw"
ENGINE = create_engine("postgresql+psycopg2://ashuthoshgowda@localhost:5432/blr_traffic")


def num(series):
    """Coerce '7,469' / ' 12 ' / 'NA' -> numeric."""
    return pd.to_numeric(
        series.astype(str).str.replace(",", "", regex=False).str.strip(),
        errors="coerce",
    )


def clean_cols(df):
    df.columns = [c.replace("﻿", "").strip() for c in df.columns]
    return df


# ---------------------------------------------------------------- crash trends
def load_crash_trends():
    df = clean_cols(pd.read_csv(RAW / "btp_road_crashes_2007_2025.csv"))
    out = pd.DataFrame({
        "year": num(df["Year"]).astype(int),
        "fatal_accidents": num(df["Fatal Road Accidents"]),
        "killed": num(df["Killed"]),
        "non_fatal_accidents": num(df["Non-Fatal Road Accidents"]),
        "total_accidents": num(df["Total"]),
    })
    out.to_sql("crash_trends_yearly", ENGINE, if_exists="replace", index=False)
    return len(out)


# ----------------------------------------------------------- enforcement/fines
def load_enforcement():
    df = clean_cols(pd.read_csv(RAW / "btp_cases_fines_2011_2025.csv"))
    df = df.rename(columns={"YEAR": "year"})
    long = df.melt(id_vars="year", var_name="metric", value_name="value")
    long["year"] = num(long["year"]).astype("Int64")
    long["value"] = num(long["value"])
    long = long.dropna(subset=["year"])
    long.to_sql("enforcement_yearly", ENGINE, if_exists="replace", index=False)
    return len(long)


# --------------------------------------------------------- violations by type
def load_violations():
    df = clean_cols(pd.read_csv(RAW / "btp_mv_act_2018_2025.csv"))
    year_cols = [c for c in df.columns if re.fullmatch(r"20\d{2}", c)]
    long = df.melt(
        id_vars="Type of Offences", value_vars=year_cols,
        var_name="year", value_name="cases",
    ).rename(columns={"Type of Offences": "offence_type"})
    long["year"] = long["year"].astype(int)
    long["cases"] = num(long["cases"])
    long["offence_type"] = long["offence_type"].str.strip()
    long = long.dropna(subset=["offence_type"])
    long.to_sql("violations_by_type", ENGINE, if_exists="replace", index=False)
    return len(long)


# ------------------------------------------------------ station-wise crashes
def _melt_multiyear(path, metric_map):
    """Wide files like '2018 - Fatal' -> long rows per (station, year, metric)."""
    df = clean_cols(pd.read_csv(path))
    id_cols = [c for c in ["Zone", "Sub-division", "Station"] if c in df.columns]
    rows = []
    for _, r in df.iterrows():
        base = {
            "zone": r.get("Zone"),
            "sub_division": r.get("Sub-division"),
            "station": r.get("Station"),
        }
        years = set()
        for col in df.columns:
            m = re.match(r"\s*(20\d{2})\s*[-]", col)
            if m:
                years.add(m.group(1))
        for y in years:
            rec = dict(base, year=int(y))
            for canon, patterns in metric_map.items():
                val = None
                for col in df.columns:
                    cl = col.lower().replace(" ", "")
                    if col.strip().startswith(y) and any(p in cl for p in patterns):
                        val = num(pd.Series([r[col]])).iloc[0]
                        break
                rec[canon] = val
            rows.append(rec)
    return pd.DataFrame(rows)


def load_station_crashes():
    metric_map = {
        "fatal": ["fatal"],          # matched carefully below to avoid non-fatal clash
        "killed": ["killed"],
        "non_fatal": ["non-fatal", "nonfatal", "non fatal"],
        "injured": ["injured"],
        "total": ["total"],
    }
    frames = []

    # 2018-2020 and 2020-2022 use "YYYY - Fatal/Killed/Non-Fatal/Injured/Total"
    for f in ["btp_station_accidents_2018_2020.csv", "btp_station_accidents_2020_2022.csv"]:
        df = clean_cols(pd.read_csv(RAW / f))
        years = sorted({m.group(1) for c in df.columns
                        if (m := re.match(r"\s*(20\d{2})\s*-", c))})
        for y in years:
            cols = {c: c for c in df.columns if c.strip().startswith(y)}
            def pick(key):
                for c in cols:
                    cl = c.lower()
                    if key == "fatal" and "non" in cl:      # skip non-fatal
                        continue
                    if key == "non_fatal" and "non" not in cl:
                        continue
                    if key.replace("_", "-") in cl or key in cl.replace("-", "_"):
                        return c
                    if key == "fatal" and "fatal" in cl and "non" not in cl:
                        return c
                    if key == "non_fatal" and ("non-fatal" in cl or "non fatal" in cl):
                        return c
                    if key == "killed" and "killed" in cl:
                        return c
                    if key == "injured" and "injured" in cl:
                        return c
                    if key == "total" and "total" in cl:
                        return c
                return None
            sub = pd.DataFrame({
                "year": int(y),
                "zone": df.get("Zone"),
                "sub_division": df["Sub-division"] if "Sub-division" in df else None,
                "station": df.get("Station"),
                "fatal": num(df[pick("fatal")]) if pick("fatal") else None,
                "killed": num(df[pick("killed")]) if pick("killed") else None,
                "non_fatal": num(df[pick("non_fatal")]) if pick("non_fatal") else None,
                "injured": num(df[pick("injured")]) if pick("injured") else None,
                "total": num(df[pick("total")]) if pick("total") else None,
            })
            frames.append(sub)

    # 2023: "2023 - Fatal Cases/Killed People/Non-Fatal/Injured People/Total Cases"
    df = clean_cols(pd.read_csv(RAW / "btp_station_accidents_2023.csv"))
    frames.append(pd.DataFrame({
        "year": 2023, "zone": df["Zone"], "sub_division": df["Sub-division"],
        "station": df["Station"],
        "fatal": num(df["2023 - Fatal Cases"]),
        "killed": num(df["2023 - Killed People"]),
        "non_fatal": num(df["2023 - Non-Fatal"]),
        "injured": num(df["2023 - Injured People"]),
        "total": num(df["2023 - Total Cases"]),
    }))

    # 2024 & 2025: "YYYY-Non Fatal / YYYY-Fatal crashes / YYYY-Total crashes"
    for y, f in [(2024, "btp_station_crashes_2024.csv"), (2025, "btp_station_crashes_2025.csv")]:
        df = clean_cols(pd.read_csv(RAW / f))
        frames.append(pd.DataFrame({
            "year": y, "zone": df["Zone"], "sub_division": df["Sub-division"],
            "station": df["Station"],
            "fatal": num(df[f"{y}-Fatal crashes"]),
            "killed": None,
            "non_fatal": num(df[f"{y}-Non Fatal"]),
            "injured": None,
            "total": num(df[f"{y}-Total crashes"]),
        }))

    allrows = pd.concat(frames, ignore_index=True)
    for c in ["zone", "sub_division", "station"]:
        allrows[c] = allrows[c].astype("string").str.strip()
    allrows = allrows.dropna(subset=["station"])
    # drop zone subtotal / grand-total rows (e.g. "East Total", "Grand Total")
    allrows = allrows[~allrows["station"].str.contains(r"total", case=False, na=False)]
    allrows.to_sql("station_crashes", ENGINE, if_exists="replace", index=False)
    return len(allrows)


if __name__ == "__main__":
    print("crash_trends_yearly :", load_crash_trends(), "rows")
    print("enforcement_yearly  :", load_enforcement(), "rows")
    print("violations_by_type  :", load_violations(), "rows")
    print("station_crashes     :", load_station_crashes(), "rows")
    with ENGINE.connect() as c:
        tabs = c.execute(text(
            "SELECT table_name FROM information_schema.tables "
            "WHERE table_schema='public' ORDER BY 1")).fetchall()
    print("tables in blr_traffic:", [t[0] for t in tabs])
