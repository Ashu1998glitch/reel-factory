#!/usr/bin/env bash
# Render one "Chat Story" episode end to end.   formats/chat/tools/make_chat.sh formats/chat/episodes/chat-001-x.json
set -euo pipefail
CFG="$(realpath "$1")"
cd "$(dirname "$0")/.."
ID="$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "$CFG")"
python3 tools/build_chat.py "$CFG"
mkdir -p out
node song.js
node engine/render.js video
node engine/render.js mux "$ID"
node engine/render.js verify "$ID" --allow-unclear
node engine/render.js check "$ID" | tail -3
URL="$(python3 ../../tools/publish_netlify.py "out/$ID.mp4" "reels/$ID.mp4" 2>/dev/null | tail -1 || true)"; [[ "$URL" == https://* ]] || URL="NONE (Netlify unavailable: upload to Google Drive, see DAILY.md 3b)"
echo "REEL_URL=$URL"
