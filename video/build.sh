#!/usr/bin/env bash
#
# Assemble the "Bengaluru Fatality Paradox" 1:1 video from Higgsfield clips,
# the data-overlay cards, voiceover, and (optional) music.
#
# Expected inputs (drop them here before running):
#   video/clips/shot1.mp4 ... shot5.mp4   <- Higgsfield renders (any size; auto-cropped to 1:1)
#   video/overlays/A_paradox.png ... D_hotspots.png   <- already generated
#   video/audio/vo.mp3        <- ElevenLabs voiceover (full mix)
#   video/audio/music.mp3     <- optional bed; comment out the music block if absent
# Output:
#   video/out/blr_traffic_final.mp4   (1080x1080, 30fps, H.264 + AAC)
#
# Timeline (seconds) — edit DUR_* and the overlay windows to taste:
#   Shot1 0–7  | Shot2 7–15 | Shot3 15–23 | Shot4 23–31 | Shot5 31–38
set -euo pipefail
cd "$(dirname "$0")"

CLIPS=clips; OV=overlays; AUD=audio; OUT=out
mkdir -p "$OUT" tmp
W=1080; H=1080; FPS=30

# Per-shot durations (must sum to the overlay windows below)
DUR=(7 8 8 8 7)   # shot1..shot5  -> total 38s

echo "==> 1/3  Normalizing clips to ${W}x${H} @ ${FPS}fps"
for i in 1 2 3 4 5; do
  src="$CLIPS/shot${i}.mp4"
  [ -f "$src" ] || { echo "MISSING: $src — generate it in Higgsfield first."; exit 1; }
  ffmpeg -y -i "$src" \
    -vf "scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},setsar=1" \
    -t "${DUR[$((i-1))]}" -an -c:v libx264 -crf 16 -pix_fmt yuv420p "tmp/c${i}.mp4"
done

echo "==> 2/3  Concatenating shots"
printf "file 'c%s.mp4'\n" 1 2 3 4 5 > tmp/concat.txt
ffmpeg -y -f concat -safe 0 -i tmp/concat.txt -c copy tmp/base.mp4

echo "==> 3/3  Compositing overlays + audio"
# Overlay windows: card shown between (st, en); 0.4s alpha fade in/out.
# A: Shot1 | B: Shot2 | C: Shot4 | D: Shot5
fade() { # st en  -> emits a fade filter for an rgba overlay input
  local st=$1 en=$2 d=0.4
  echo "format=rgba,fade=t=in:st=${st}:d=${d}:alpha=1,fade=t=out:st=$(echo "$en-$d"|bc -l):d=${d}:alpha=1"
}

# music block (set MUSIC="" to disable)
MUSIC="$AUD/music.mp3"
[ -f "$MUSIC" ] || MUSIC=""

ff_inputs=(-i tmp/base.mp4 -i "$OV/A_paradox.png" -i "$OV/B_fatality_rate.png" \
           -i "$OV/C_cameras.png" -i "$OV/D_hotspots.png" -i "$AUD/vo.mp3")
[ -n "$MUSIC" ] && ff_inputs+=(-i "$MUSIC")

filter="
[1:v]$(fade 1.6 6.9)[a];
[2:v]$(fade 7.6 14.7)[b];
[3:v]$(fade 23.6 30.8)[c];
[4:v]$(fade 31.4 37.6)[d];
[0:v][a]overlay=0:0:enable='between(t,1.6,6.9)'[v1];
[v1][b]overlay=0:0:enable='between(t,7.6,14.7)'[v2];
[v2][c]overlay=0:0:enable='between(t,23.6,30.8)'[v3];
[v3][d]overlay=0:0:enable='between(t,31.4,37.6)'[vout]"

if [ -n "$MUSIC" ]; then
  # VO at full, music ducked to 0.15, sidechain-duck music under the VO
  filter="$filter;
  [6:a]volume=0.15[mus];
  [5:a]volume=1.0[vo];
  [mus][vo]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[mducked];
  [vo][mducked]amix=inputs=2:duration=first:normalize=0[aout]"
  amap="[aout]"
else
  amap="5:a"
fi

ffmpeg -y "${ff_inputs[@]}" \
  -filter_complex "$filter" \
  -map "[vout]" -map "$amap" \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest \
  "$OUT/blr_traffic_final.mp4"

echo "✅ Done -> $OUT/blr_traffic_final.mp4"
rm -rf tmp
