#!/usr/bin/env bash
# Render one episode end to end.   tools/make_reel.sh episodes/002-takeout.json
# Steps: numbers + ElevenLabs voices -> soundtrack -> frames -> mux -> sync verify -> loudness check -> Netlify upload.
set -euo pipefail
cd "$(dirname "$0")/.."
CFG="$1"; ID="$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "$CFG")"
python3 tools/build_episode.py "$CFG" ${SKIP_TTS:+--no-tts}
node song.js
node engine/render.js video
node engine/render.js mux "$ID"
node engine/render.js verify "$ID" --allow-unclear
node engine/render.js check "$ID" | tail -3
URL="$(python3 tools/publish_netlify.py "out/$ID.mp4" "reels/$ID.mp4" 2>/dev/null | tail -1 || true)"; [[ "$URL" == https://* ]] || URL="NONE (Netlify unavailable: upload to Google Drive, see DAILY.md 3b)"
echo "REEL_URL=$URL"
