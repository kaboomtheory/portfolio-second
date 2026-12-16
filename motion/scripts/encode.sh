#!/usr/bin/env bash
# Render one composition and encode web loops: H.264 MP4 + VP9 WebM (both
# play in Firefox, Safari and Chrome), plus a JPEG poster from frame 0.
# Usage: npm run render -- VictorCassette victor-cassette
set -euo pipefail
id="$1"
name="$2"
mkdir -p out
npx remotion render "$id" "out/$name-master.mp4" --codec=h264 --crf=16 --muted
npx remotion still "$id" "out/$name-poster.png" --frame=0
ffmpeg -loglevel error -y -i "out/$name-master.mp4" -an -c:v libx264 -preset slow -crf 24 \
  -pix_fmt yuv420p -movflags +faststart "out/$name.mp4"
ffmpeg -loglevel error -y -i "out/$name-master.mp4" -an -c:v libvpx-vp9 -crf 36 -b:v 0 \
  -row-mt 1 -deadline good -cpu-used 2 "out/$name.webm"
ffmpeg -loglevel error -y -i "out/$name-poster.png" -q:v 3 "out/$name-poster.jpg"
ls -la out/"$name"*
