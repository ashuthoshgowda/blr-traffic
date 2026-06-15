# Viral video plan — "Bengaluru's Fatality Paradox"

**Format:** 1:1 square, ~35s, feed-native (IG/LinkedIn). **Angle:** crashes fell 42% but deaths barely moved.
**Data:** all numbers from the `blr_traffic` Postgres DB (BTP open data). Overlay cards in `video/overlays/`.
**Production model:** Higgsfield generates the cinematic b-roll (≤15s clips); we composite the `overlays/*.png` data cards on top in any editor (CapCut/Premiere). Caption-style VO via TTS or voiceover.

## The arc
Hook (paradox) → reveal (deadlier crashes) → why (post-COVID speed) → twist (cameras catch helmets, not drunks) → climax (the deadly periphery) → CTA.

---

## Shot-by-shot

| # | Time | Voiceover (caption) | On-screen overlay | Higgsfield clip prompt | Model |
|---|------|---------------------|-------------------|------------------------|-------|
| 1 | 0–7s | "Bengaluru's roads got 42% safer since 2007. So why hasn't the death toll dropped?" | `A_paradox.png` (lower third, then full) | "Cinematic aerial drone shot descending over a dense Bengaluru arterial road at golden hour, rivers of two-wheelers and autos, heat haze, photorealistic, 1:1 framing, slow push-in." | Veo 3.1 |
| 2 | 7–15s | "In 2007, 1 in 9 crashes was fatal. Today it's 1 in 5. Each crash is deadlier than ever." | `B_fatality_rate.png` | "Slow-motion, tasteful aftermath of a road incident at dusk: red and blue emergency lights reflecting on wet tarmac, blurred onlookers, no gore, somber cinematic mood, shallow depth of field." | Kling 3.0 |
| 3 | 15–23s | "When COVID emptied the roads, traffic never fully came back. Emptier roads mean faster cars — and faster cars kill." | none (let the shot breathe) | "A single motorcycle speeding down a wide, near-empty Bengaluru outer-ring-road flyover at blue hour, long-exposure light trails, motion blur, dramatic low angle, cinematic, photorealistic." | Veo 3.1 |
| 4 | 23–31s | "Bengaluru went all-in on cameras — 9 of 10 tickets are now automated. They catch 3 million no-helmet riders a year. But a camera can't smell alcohol." | `C_cameras.png` | "Close-up of a modern traffic-enforcement CCTV camera on a pole over a busy Indian intersection, lens flare, a flash firing, night, neon signage bokeh, cinematic tech-thriller mood." | Cinema Studio 3.0 |
| 5 | 31–38s | "And the dying isn't in the centre. It's on the fast edges — the airport road, Whitefield, Electronic City. Follow for what the data really says about your city." | `D_hotspots.png` → end card with handle | "Night aerial hyperlapse over a Bengaluru tech-corridor expressway (Outer Ring Road), glowing red-and-white tail-light rivers, distant skyline, cinematic, photorealistic, smooth motion." | Veo 3.1 |

## Caption / copy (for the post)
> Bengaluru had 42% fewer road crashes in 2025 than in 2007. It buried almost as many people. Here's the paradox nobody's talking about 🧵👇 #Bengaluru #BangaloreTraffic #RoadSafety #DataViz

## Hashtag set
#Bengaluru #Bangalore #BangaloreTraffic #RoadSafety #BengaluruTrafficPolice #DataStorytelling #UrbanMobility #Karnataka

## Hooks A/B test (first 1.5s text)
1. "Bengaluru's roads got safer. The morgue didn't." (edgier)
2. "42% fewer crashes. Same number of deaths. How?" (curiosity)
3. "The deadliest place to ride in Bengaluru isn't where you think." (local)

## Audio
- VO: calm, documentary cadence (ElevenLabs / Higgsfield Speak if available).
- Music: tense minimal pulse, drop the beat on shot 2 (the reveal) and shot 5 (the map).

## When MCP is connected, generation order
1. Shot 1 (hook) — most important, iterate until the descend feels premium.
2. Shots 3 & 5 (the two aerials) — reuse look/grade.
3. Shots 2 & 4 — mood pieces.
Each ≤15s; we trim to the times above. Render 1:1, highest resolution available.
