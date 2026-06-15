# Video Theme & Production Guidelines — "We Brought Them Back"
Single deep issue · civic-pride tone · everything below exists to make the five shots look like **one film**, which is what the last attempt lacked.

## 1. The story (single deep issue)
**Bengaluru's lakes were dying. Citizens brought them back.**
Pride-of-place, hopeful, and — crucially — *visually unified* (water, light, birds, people) instead of a scattered montage. Backed by verified data:
- Groundwater pumped at **186.7% of recharge** (Central Ground Water Board, 2024) — the stakes.
- **Cauvery Stage V: +775 million L/day** (Oct 2024) and **825 MLD treated water reused** — the system response.
- **KC Valley lake-recharge: groundwater up 58–73%** (IISc, 2022–23) — proof it works.
- **Kaikondrahalli, Jakkur, Puttenahalli** revived by residents/trusts — 100s of bird species back — the heart.
- Kicker: *"…and a lot of it is us."*

## 2. The visual world (the consistency lock)
One world, one grade, dawn-to-golden-hour throughout. No night/neon, no abstract blur.

| Element | Rule |
|---|---|
| **Palette** | Teal–green water, warm golden sunlight, soft greens, natural skin tones. Accent = one hopeful **teal-green (#1Fb89a)**. |
| **Time of day** | Golden hour / soft dawn in EVERY shot. Never night. |
| **Light** | Warm low-angle sun, gentle haze, lens bloom. Optimistic. |
| **Lens** | Cinematic shallow depth of field; mix of slow drone descents + intimate ground-level. |
| **Grade (shared LUT)** | Warm highlights, gently teal shadows, soft filmic contrast — one LUT applied to all clips in post so they match exactly. |
| **Motion** | Slow, graceful, hopeful. No frantic moves or hard speed-ramps. |
| **Recurring motifs** | Water surface, birds taking flight, human hands/silhouettes, reflected light. |
| **Format** | 1:1 square, consistent across all shots. |

**Style prompt prefix (appended verbatim to every keyframe):**
> "Cinematic golden-hour Bengaluru, warm low sun and soft haze, teal-green water, shallow depth of field, filmic color grade with warm highlights and teal shadows, hopeful serene mood, photorealistic, shot on cinema camera, 1:1."

## 3. The pipeline that ENFORCES consistency (and is near-free)
The last video was inconsistent because each clip was an independent text-to-video roll. Fix = **image-first**:

1. **Keyframes** — generate all 5 shots as *stills* with **Soul Cinema** in the one locked style (≈0.1 credit each → effectively free). Because they're stills, I can iterate until all five share the exact look.
2. **Animate** — feed each approved still into **Kling 3.0** as image-to-video (720p/5s). The motion inherits the still's grade/lighting → clips match.
3. **Unify** — apply the single shared LUT + grain in Remotion/ffmpeg so the five are color-identical.

This makes consistency a controllable image problem instead of a random video problem.

## 4. Model selection + cost (Max plan)
Per live cost preflight (no spend):

| Job | Model | Cost/unit | Why |
|---|---|---|---|
| Keyframe stills | **Soul Cinema** | ~0.1 cr | cinema-grade, near-free, locks the look |
| (alt stills) | Nano Banana | ~1 cr | budget realistic |
| Animate clips | **Kling 3.0** (720p/5s, sound off) | ~7.5 cr | cheapest good i2v; unlimited tier on Max |
| (alt, pricier) | Seedance 2.0 | ~22 cr | reference-driven, full access |
| (finals only) | Cinema Studio 3.0 | 35–55 cr | premium — reserve for hero shot if needed |

**Whole video ≈ 5×0.1 + 5×7.5 ≈ 40 credits** (vs ~210 before) — and more consistent.

### "Which are free?"
Per the cost API nothing returns literally 0, but on your **Max plan** these are flagged **365-Unlimited / Free-Gens** (so effectively free, subject to the plan's offer window): **Soul V2 & Soul Cinema (free gens), Nano Banana, Seedream 4.5/5.0-lite, Flux.2 Pro, GPT Image, Kling O1 Image**, plus **7-day-unlimited: Nano Banana Pro/2 and Kling 3.0 (720p/5s)**. Translation: **all our images and the Kling 3.0 clips are at-or-near zero cost**; only premium Cinema Studio / Veo / Seedance burn real credits.

## 5. Overlay redesign (classier)
Replace the current cards with restrained editorial motion-graphics: a single teal accent, generous negative space, one elegant type pairing (condensed display + clean grotesque), numbers that count gently (no bouncy springs), thin rule lines, lower-thirds that respect the footage. Mock 2 directions before building.

## 6. Voice
Young Bengaluru woman, warm and conversational (not newsreader). Sourced from ElevenLabs shared library via API; 2–3 candidates to pick from.
