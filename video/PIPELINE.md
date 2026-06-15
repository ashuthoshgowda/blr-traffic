# Video production pipeline

End-to-end, the pipeline that turns a topic into a finished short-form video. Everything
is driven from the CLI via MCP servers + one REST API, then composited with Remotion.

## 0. Connections

| Service | Auth | Add it |
|---|---|---|
| **Higgsfield** (MCP) | OAuth (browser, no key) | `claude mcp add --transport http higgsfield https://mcp.higgsfield.ai/mcp` → run any tool to trigger sign-in |
| **ElevenLabs** | API key | REST with `ELEVENLABS_API_KEY` header `xi-api-key`; or MCP: `claude mcp add elevenlabs -e ELEVENLABS_API_KEY=… -- uvx elevenlabs-mcp` |

Plan/credits: Higgsfield **Max** plan makes image models + Kling-3.0-720p effectively free;
premium video (Cinema Studio / Veo) and 1080p Wan burn real / "boost" credits. ElevenLabs
free tier (10k chars/mo) covers a full narration. **Never commit keys** — they live in
`~/.claude.json` (project-scoped) or the shell, both outside this repo.

## 1. Research → script
- A deep-research workflow fans out web searches, fetches sources, **adversarially fact-checks**
  each stat (3-vote), and returns a cited report. Only verified numbers reach the script;
  a do-not-use list keeps refuted figures off screen.
- Script captured in `SCRIPT.md` / `PARODY_SCRIPT.md` with the VO lines + on-screen subtitles.

## 2. Keyframes (image-first consistency lock)
- Generate ONE still per shot with **Soul Cinema**, appending a shared **style prompt prefix**
  (palette, time-of-day, lens, grade) so all stills share a look. Iterate cheaply (stills are ~free).
- For a recurring character (e.g. Ajji), generate a few candidates, pick one, and **reuse that
  single image** as the seed for every shot → identical face/wardrobe/room throughout.

## 3. Motion
- **Cinematic b-roll / reactions** → **Kling 3.0** (pro), image→video from the keyframe.
  - Clips are 5–10s. Short reaction clips are **boomeranged** (forward+reverse via ffmpeg) so they
    fill longer beats at full energy without freezing or visible loop seams.
- **Lip-synced talking head** → **Wan 2.7** (image + audio → video):
  - Lip-sync is language-agnostic (it follows phonemes), so **Kannada works**.
  - Critical: use a **tight face close-up** as the start image — a wide shot gives a tiny mouth
    and poor sync. Crop the keyframe to head-and-shoulders before feeding Wan.
  - Audio must be uploaded to Higgsfield first (see §5).

## 4. Voiceover
- **ElevenLabs `eleven_v3`** — supports Kannada + **code-mixing** (write English loanwords like
  "ball/football/goal" in English inside Kannada text; it pronounces them in English).
- Free tier blocks *library* voices; use **default** voices (e.g. Jessica, Adam) — library voice
  IDs return HTTP 402.
- "Aged" grandmother timbre = software trick: `asetrate=44100*0.90,aresample=44100,atempo=1.06`.
- Alt: Higgsfield **Inworld TTS** (`generate_audio`) has Indian voices (Priya, Anjali, Saanvi, Amina)
  — integrated and cheap, but no expressiveness dial.

## 5. Lip-sync audio upload flow (Higgsfield)
ElevenLabs/Higgsfield TTS files are local, so Wan 2.7 needs them uploaded first:
1. `media_upload` (filename, `audio/mpeg`) → returns `upload_url` + `media_id`.
2. `curl -X PUT -H "Content-Type: audio/mpeg" --data-binary @beat.mp3 "<upload_url>"`.
3. `media_confirm` (`media_ids`, type `audio`).
4. `generate_video` model `wan2_7`, `medias: [{start_image: <closeup media_id>}, {audio: <audio media_id>}]`.

## 6. Composite (Remotion)
- Each composition reads a `*_timeline.json` (the "edit": per-beat start/duration frames, clip,
  subtitle, team, etc.). Timings are derived from the **actual VO durations** (ffprobe) so picture
  matches voice.
- Overlays: bold captions on scrims (legibility), data cards / count-ups, team chips, a Meta-glasses
  HUD (REC dot + timer, viewfinder brackets, question captions, score-bug). A shared grade/vignette
  unifies clips.
- Audio: lip-sync clips carry their own baked audio; reaction videos are muted with a separate VO track.
- Render: `npx remotion render <Id> out/<name>.mp4`. `npx remotion studio` for live preview.

## Compositions
| Id | File | Format | Story |
|---|---|---|---|
| `LakeVideo` | `src/LakeVideo.tsx` | 1:1 | Lake revival, data-driven, hopeful |
| `ParodyVideo` | `src/ParodyVideo.tsx` | 9:16 | World Cup parody, reaction style |
| `ParodyGlasses` | `src/ParodyGlasses.tsx` | 9:16 | Parody as lip-synced Q&A, Meta-glasses POV |
| `TrafficVideo` | `src/TrafficVideo.tsx` | 1:1 | First traffic "fatality paradox" cut (superseded) |

## Gotchas learned
- Higgsfield concurrency: **3 video jobs** at once (Max plan); images up to 8.
- Some video prompts trigger a preset suggestion — pass `declined_preset_id` to generate literally.
- 1080p Wan 2.7 needs **boost credits** (separate pool); 720p does not — upscale in Remotion.
- Lip-sync quality is dominated by **face size in frame** — always crop to a close-up.
- Veo 3.1 is 16:9 / 9:16 only (no 1:1).
