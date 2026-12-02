# reel-factory — "Luca vs Marco"

Animated English Instagram Reels, one per day: same salary, different habit, 30 years later.
Every frame is drawn in code (engine/ = the animation-studio engine), the music is synthesized,
the voices come from ElevenLabs, numbers are computed in tools/build_episode.py (7%/yr, monthly compounding).

- `DAILY.md` — what the daily run does, step by step
- `episodes/*.json` — one file per episode; `episodes/TOPICS.md` — the backlog
- `tools/make_reel.sh <episode.json>` — voices → music → video → verify → Netlify URL
- `state/` — Netlify site state and the publishing log
