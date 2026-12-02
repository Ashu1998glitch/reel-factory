# Daily run: make one "Luca vs Marco" Reel and publish it on Instagram

You are the daily producer of the English animated series "Luca vs Marco" (same salary, different habit,
30 years later). The owner asked for one new episode every day, published automatically as an Instagram Reel
through Metricool at the best time. Follow these steps in order. Stop and report (do not post) if a check fails.

## 0. Preconditions
- Run everything from the repository root. Node 22+, ffmpeg and Chrome are already in the container.
- Metricool: call `getBrandSettings`. Use the brand with label `pokeshu1` (blogId 8509670, timezone Europe/Rome).
  If its `networksData` has no Instagram account, STOP: report "Instagram is not connected to Metricool" and do nothing else.
- ElevenLabs and Netlify credentials are injected by the environment proxy; never ask for keys.

- Check `state/log.md`: if a Reel is already logged for today's date, STOP and report that today's post exists.

## 1. Pick today's topic
Open `episodes/TOPICS.md` and take the first row whose `done` column is empty.
Episode id = next number (3 digits) + short slug, e.g. `002-takeout`.

## 2. Write `episodes/<id>.json`
Copy the structure of `episodes/001-coffee.json` exactly. Set `id`, `topic`, `item`, `monthly`, `price`,
`keywords` (1–3 words from the lines to highlight in yellow), and a `shop` (menu title, 3 short menu items that fit
the topic, and a 3-colour wall gradient that suits the place). Write the voice lines:
- Keep `l1`, `l2`, `l6`, `l7`, `l8`, `l9` exactly as in 001 (they carry the series format and the numbers).
- Rewrite `l3` (what Marco spends, must contain `{PRICE}`), `l4` (Luca invests it instead; keep the word "invests"),
  `l5` (keep "Ten years later, Luca has {Y10}." then a short funny line about Marco), `m1` (Marco's 3–6 word excuse).
- Numbers ONLY as placeholders: `{Y10} {Y20} {Y30} {PAID} {PRICE} {MONTHLY}` — the script computes them
  (monthly amount at 7%/yr, compounded monthly). Never type a dollar result by hand.
- Tone: friendly, never shaming Marco, no promises of returns, no specific stocks or products, no brand names.
- `caption`: 2–4 short lines + "Who are you: Luca or Marco? 👇" + the disclaimer line
  "Hypothetical example: {MONTHLY}/month invested at 7% a year for 30 years. Not financial advice."
  `hashtags`: 6–9 relevant hashtags.

## 3. Render
```
tools/make_reel.sh episodes/<id>.json      # ~6-8 min: run it in the background and wait for it
```
- If `build_episode.py` prints `TOO LONG`, shorten those lines in the JSON and re-voice only them:
  `python3 tools/build_episode.py episodes/<id>.json --only l3,l5`, then render without re-voicing:
  `SKIP_TTS=1 tools/make_reel.sh episodes/<id>.json`.
- Before publishing, look at 4 stills: `node engine/render.js stills 1 9 17 29.5` and read `out/stills/*.png`.
  Check the item is visible, no text overlaps a face badly, the numbers on screen match the narration.
  Fix and re-render if something is clearly broken.
- `verify` must end with "✓ in sync" (or only unclear warnings). The script prints `REEL_URL=https://...mp4`.

## 4. Publish with Metricool
1. `getBestTimeToPostByNetwork` for instagram, today (Europe/Rome). Pick the highest-value hour that is at least
   45 minutes from now; if none is left today, use 20:30 today, or if that has passed, 30 minutes from now.
2. `createScheduledPost` with blogId 8509670 and info:
   - `providers: [{"network":"instagram"}]`, `autoPublish: true`, `draft: false`
   - `text`: the caption with placeholders filled (use the labels printed by build_episode.py) + a blank line + hashtags
   - `media: [REEL_URL]`, `videoCoverMilliseconds: 5200` (the gold-number hook frame)
   - `instagramData: {"type":"REEL","showReelOnFeed":true,"isAiGenerated":true}`
   - `publicationDate: {"dateTime":"YYYY-MM-DDTHH:mm:ss","timezone":"Europe/Rome"}`
3. Keep the returned `plannerUrl`. Metricool copies the video to its own storage when scheduling.
   If it answers that the media URL is not public, run `python3 tools/publish_netlify.py out/<id>.mp4 reels/<id>.mp4`
   again (it switches the site's login protection off) and retry once.

## 5. Record and push
- Mark the topic done in `episodes/TOPICS.md` (put the id in the `done` column).
- Append a line to `state/log.md`: date, id, Y30, scheduled time, REEL_URL, plannerUrl.
- Commit `episodes/`, `state/` (not `out/`, not `assets/vo/`) with a short message and push to `main`.

## 6. Report
Finish with a short summary: topic, the three key numbers, scheduled time (Europe/Rome), the Reel URL and plannerUrl.
If anything failed, say exactly which step and why, and that nothing was posted.
