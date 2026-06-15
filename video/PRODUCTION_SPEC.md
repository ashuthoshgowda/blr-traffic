# Production Spec — "Bengaluru's Fatality Paradox"
1080x1080 · 30fps · 39.8s (1193 frames) · Remotion single-pass render.

## Voiceover (done — public/audio/vo.mp3, ElevenLabs "Adam", 39.6s)
"Bangalore's roads got forty-two percent safer since 2007. So why hasn't the death toll
dropped? Back in 2007, one in nine crashes was fatal. Today, it's one in five. When the
pandemic emptied these roads, they never filled back up — and emptier roads mean faster
cars. Meanwhile, the city went all in on cameras. Nine out of ten tickets are now
automated. They'll catch you riding without a helmet three million times a year. But a
camera can't catch a drunk driver. And the dying isn't happening downtown — it's out on
the fast edges. Bangalore solved the crash. It still hasn't solved the speed."

## Clips — Higgsfield Cinema Studio 3.0, 1:1 (210 credits / pass)
1. Hook aerial    7s  35cr
2. Crash aftermath 7s 35cr
3. Empty speed    7s  35cr
4. Traffic camera 11s 55cr
5. Night express  10s 50cr
(Full prompts live in the generation calls / chat spec.)

## Timeline (frames @30fps), aligned to VO word-timestamps
| Shot | Frames    | Time        | Data card overlay            |
|------|-----------|-------------|------------------------------|
| 1    | 0–201     | 0.0–6.7s    | Paradox (-42% / -10%)        |
| 2    | 201–387   | 6.7–12.9s   | Fatality rate (chart draw-on)|
| 3    | 387–587   | 12.9–19.6s  | none (clean)                 |
| 4    | 587–909   | 19.6–30.3s  | Cameras (5%→90%, 3M, -42%)   |
| 5    | 909–1193  | 30.3–39.8s  | Hotspots (5 bars)            |

## Layer stack per shot (bottom→top)
clip (cover-fit) → vignette → animated data card → lower-third caption.
Audio: VO full. (Music: none.)

## Render
Flip useClips:true in src/Root.tsx once clips land in public/clips/shot{1..5}.mp4,
then: npx remotion render TrafficVideo out/blr_traffic_final.mp4 --codec=h264
Fallback assembler: video/build.sh (ffmpeg).
