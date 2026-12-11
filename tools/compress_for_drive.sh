#!/usr/bin/env bash
# Re-encode a Reel to fit the ~7 MB Google Drive connector limit (target 6.6 MB), keeping 1080x1920 and AAC audio.
#   tools/compress_for_drive.sh out/006-lunch.mp4   -> out/006-lunch.drive.mp4
set -euo pipefail
IN="$1"; OUT="${IN%.mp4}.drive.mp4"
DUR="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")"
KBPS="$(python3 -c "print(int(6.6*8192/$DUR - 128))")"   # total budget minus 128 kbps audio
ffmpeg -v error -y -i "$IN" -c:v libx264 -preset slow -b:v ${KBPS}k -maxrate $((KBPS*3/2))k -bufsize $((KBPS*3))k \
  -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k "$OUT"
ls -la "$OUT" | awk '{print $5, $9}'
sha256sum "$OUT"
