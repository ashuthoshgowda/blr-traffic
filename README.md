# Bengaluru Stories — open data → AI social video pipeline

What started as an exploratory analysis of **Bengaluru** open data grew into a full
**AI video-generation pipeline** that turns verified data and research into polished,
short-form social videos — entirely from the command line.

Two pillars:

1. **Data layer** — Bengaluru Traffic Police open data → Postgres → analysis & charts.
2. **Video pipeline** — research → script → AI keyframes → AI video (incl. lip-sync) →
   AI voiceover → programmatic compositing (Remotion) → final 9:16 / 1:1 render.

Three videos have been produced with it so far (see [`video/`](video/)):
- **"We Brought Them Back"** — a hopeful, data-driven piece on Bengaluru's lake revival (1:1).
- **"Ajji Reviews the World Cup"** — a Kanglish comedy parody (9:16).
- **"Ajji on Meta glasses"** — the parody reshot as a lip-synced Q&A from a grandson's smart-glasses POV (9:16).

---

## Architecture

```
            ┌─────────────────────────  DATA LAYER  ─────────────────────────┐
 BTP open   │  data/raw/*.csv ──etl.py──▶ Postgres (blr_traffic) ──analysis.py──▶ charts/ + FINDINGS.md
  data      └────────────────────────────────────┬───────────────────────────┘
                                                  │ verified numbers
            ┌─────────────────────────  VIDEO PIPELINE  ──────────────────────▼──────────────┐
 research   │  deep-research workflow ──▶ verified stats ──▶ SCRIPT.md / PARODY_SCRIPT.md     │
            │                                                                                  │
 keyframes  │  Higgsfield Soul Cinema (image) ──▶ style-locked stills  ◀── "image-first" lock │
            │            │                                                                     │
 motion     │            ├─ Kling 3.0  (image→video, cinematic b-roll / reactions)             │
            │            └─ Wan 2.7    (image+audio→video, lip-sync)                           │
            │                                                                                  │
 voice      │  ElevenLabs (eleven_v3, Kannada/code-mix) · Higgsfield Inworld TTS               │
            │                                                                                  │
 composite  │  Remotion (React) — overlays, captions, HUD, audio mix ──▶ out/*.mp4             │
            └──────────────────────────────────────────────────────────────────────────────────┘
```

**Why "image-first"?** Generating each clip independently from text gives inconsistent
looks. Instead we lock ONE keyframe per shot with a shared style prompt, then animate
*from that image* — so every shot matches. Lip-sync uses the same trick on a tight
face crop (big face = accurate mouth tracking).

---

## Connections (MCP servers + APIs)

The pipeline is driven through MCP servers and one REST API. Secrets live in your local
Claude config / shell env — **never commit keys**.

| Service | Used for | Connect |
|---|---|---|
| **Higgsfield** (MCP) | image, video, lip-sync, TTS, SFX | `claude mcp add --transport http higgsfield https://mcp.higgsfield.ai/mcp` then OAuth |
| **ElevenLabs** (REST / MCP) | voiceover (Kannada + code-mix), expressive voices | REST with `ELEVENLABS_API_KEY`; or `claude mcp add elevenlabs -e ELEVENLABS_API_KEY=… -- uvx elevenlabs-mcp` |

See [`video/PIPELINE.md`](video/PIPELINE.md) for the full model list, costs, the audio-upload
flow for lip-sync, and step-by-step production notes.

### Models used
| Stage | Model | Notes |
|---|---|---|
| Keyframe stills | Higgsfield **Soul Cinema** | cinematic, ~free on Max plan; locks the look |
| Cinematic b-roll / reactions | **Kling 3.0** (pro, image→video) | 1080–1440, boomerang to fill beats |
| Lip-sync talking head | **Wan 2.7** (image+audio→video) | language-agnostic; use a close-up crop |
| Voiceover | **ElevenLabs `eleven_v3`** | Kannada + code-mix; expressive |
| Voiceover (alt) | Higgsfield **Inworld TTS** | Indian voices (Priya, Anjali…), integrated |

---

## Data layer

| File | Purpose |
|------|---------|
| `data/raw/*.csv` | Raw BTP datasets from [data.opencity.in](https://data.opencity.in/dataset?organization=bengaluru-traffic-police) |
| `etl.py` | Tidies messy CSVs into 4 clean Postgres tables in `blr_traffic` |
| `analysis.py` | Exploratory analysis → prints findings, writes `charts/` |
| `FINDINGS.md` | The analysis writeup |

**`blr_traffic` Postgres tables:** `crash_trends_yearly`, `enforcement_yearly`,
`violations_by_type`, `station_crashes`.

```bash
/opt/homebrew/opt/postgresql@16/bin/pg_ctl -D /opt/homebrew/var/postgresql@16 start
createdb -h localhost blr_traffic
pip install -r requirements.txt
python3 etl.py && python3 analysis.py
```

---

## Video layer

```
video/
├── PIPELINE.md          # full production pipeline + connections + costs (read this)
├── THEME_GUIDE.md       # visual theme + consistency rules (lake video)
├── SCRIPT.md            # lake-revival script
├── PARODY_SCRIPT.md     # World Cup parody script (Kanglish + English subs)
├── VIDEO_PLAN.md / PRODUCTION_SPEC.md   # earlier shot plans
├── overlays.py          # matplotlib data-overlay cards
├── build.sh             # ffmpeg fallback assembler
└── remotion/            # the compositor (React)
    ├── src/
    │   ├── Root.tsx                 # registers all compositions
    │   ├── LakeVideo.tsx            # "We Brought Them Back" (1:1)
    │   ├── ParodyVideo.tsx          # World Cup parody (reaction style, 9:16)
    │   ├── ParodyGlasses.tsx        # Meta-glasses lip-synced Q&A (9:16)
    │   ├── *_timeline.json          # beat timings (the "edit")
    │   ├── components/ cards/       # reusable overlay components
    │   └── data.py / data.json      # stats exported from Postgres
    └── public/          # generated media (gitignored — regenerate via pipeline)
```

Render any composition:
```bash
cd video/remotion && npm install
npx remotion render LakeVideo     out/lake.mp4
npx remotion render ParodyGlasses out/ajji_glasses.mp4
npx remotion studio               # interactive preview
```

> **Note:** the `public/` media (AI clips, keyframes, voiceovers) and `out/` renders are
> **gitignored** — they're large and regenerable. The repo holds the *pipeline, code, timings,
> scripts, and data*; re-run the pipeline (or Remotion with your own assets) to rebuild the videos.

---

## Source & license
Bengaluru Traffic Police data © BTP, published as open data on
[data.opencity.in](https://data.opencity.in) / [data.gov.in](https://www.data.gov.in)
under the NDSAP. Generated media is AI-produced via Higgsfield / ElevenLabs.
