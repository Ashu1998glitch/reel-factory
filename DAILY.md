# Daily run: make one "Luca vs Marco" Reel and publish it on Instagram

You are the daily producer of the English animated series "Luca vs Marco" (same life, different habit,
30 years later). The owner asked for one new episode every day, published automatically as an Instagram Reel
through Metricool at the best time. Follow these steps in order. Stop and report (do not post) if a check fails.

## THE STANDING RULE (from the owner): make VIRAL content, and not only about finance
Every episode must be built to be shared and commented, and topics must go beyond money: reading, fitness,
sleep, screen time, languages, walking, water, skills… (`episodes/TOPICS.md` alternates `money` and `count`
episodes; never two `money` episodes in a row). Viral checklist, check every item before rendering:
1. **Hook in the first 2 seconds**: l1+l2 set up the contrast and the big surprising number lands by ~5s.
2. **Relatable, everyday habit** almost everyone has; Marco is likeable, never mocked or shamed.
3. **Surprising but TRUE numbers**: computed by the script (money: 7%/yr; count: plain daily arithmetic).
4. **One funny, quotable Marco line** (`m1`, 3–6 words) and one funny twist in `l5`.
5. **Ends on a question** that invites comments ("So who are you: Luca, or Marco?").
6. **Caption**: first line = curiosity hook with the big number; then the question; then the footnote/disclaimer.
   6–9 hashtags mixing broad (#motivation #habits) and niche ones for the topic.
7. No medical or health promises, no specific products, stocks or brands, nothing illegal.

## 0. Preconditions
- Run everything from the repository root. Node 22+, ffmpeg and Chrome are already in the container.
- Metricool: call `getBrandSettings`. Use the brand with label `pokeshu1` (blogId 8509670, timezone Europe/Rome).
  If its `networksData` has no Instagram account, STOP: report "Instagram is not connected to Metricool" and do nothing else.
- ElevenLabs and Netlify credentials are injected by the environment proxy; never ask for keys.

- **THE BUFFER (most important, it keeps the channel automatic even when a run is late or skipped):**
  Metricool must always hold a scheduled Reel for **today, tomorrow and the day after** (Europe/Rome).
  Read the `date` column of `state/log.md`. For each of those 3 dates that has no row, in date order, make one
  episode (steps below; the format rotation looks at the row of the previous date) and schedule it on THAT date at
  that day's best hour (`getBestTimeToPostByNetwork` for that date; for today, the best hour at least 45 minutes
  from now). Log each one with its own date. If all 3 dates already have a row, report "buffer full" and stop.
  Never backfill dates that are already past. Before scheduling, `getScheduledPosts` for that date: if an
  Instagram Reel of ours is already there (e.g. a lost tool answer), log it instead of creating a duplicate.

## FORMATS (the owner wants general viral themes too, not only Luca vs Marco)
The channel rotates two formats. Look at the last entry in `state/log.md`:
- if the last one was a **Luca vs Marco** episode → today make a **Would You Rather?** episode (section W below);
- otherwise → today make a **Luca vs Marco** episode (steps 1–3 below).
Both are published the same way (steps 4–6).

### W. Would You Rather? (general themes)
1. Read `formats/wyr/THEMES.md`, take the first theme not done. Id = `wyr-NNN-<slug>` (next number).
2. Write `formats/wyr/episodes/<id>.json` like `formats/wyr/episodes/wyr-001-superpowers.json`: `theme`,
   3 `rounds` (`a`, `b`, `luca` alternating "A"/"B"), `caption` (hook line + "Comment A or B for all three 👇"),
   `hashtags` (6–9: #wouldyourather #thisorthat + theme tags). Follow the rules at the top of THEMES.md.
3. Render: `formats/wyr/tools/make_wyr.sh formats/wyr/episodes/<id>.json` (background, ~6 min). If it prints
   `TOO LONG`, shorten those options and re-voice only them (`python3 formats/wyr/tools/build_wyr.py <cfg> --only r2`),
   then `SKIP_TTS=1 formats/wyr/tools/make_wyr.sh <cfg>`.
4. Look at stills: `cd formats/wyr && node engine/render.js stills @round1+2 @reveal1+0.3 @round3+2 @outro+1.6`.
   The video is `formats/wyr/out/<id>.mp4`; it prints `REEL_URL=...`.
5. Publish (step 4, with `videoCoverMilliseconds: 600` — the title card) and record (step 5: mark the theme done in
   THEMES.md; log line with Y30 column = the theme). Then report.

## 1. Pick today's topic (Luca vs Marco)
Open `episodes/TOPICS.md` and follow its rule (first empty row; never two `money` episodes in a row — look at the
last id in `state/log.md` and its mode).
Episode id = next number (3 digits) + short slug, e.g. `002-takeout`.

## 2. Write `episodes/<id>.json`
- **count** episodes: copy `episodes/_example-count.json` (mode "count", perDay/divisor/unit, marcoPerDay/marcoUnit/
  marcoLabel, marcoPrice — what Marco 'spends' in the shop scene, e.g. "2 hours" —, lucaItem, jarLabel, footnote, salary "Same 24 hours"). Adapt every line to the topic, keep the same
  structure and placeholders (`{Y10} {Y20} {Y30} {PAID} {PRICE}`); `l4` must say what Luca does instead; no
  "Not financial advice" line (the `footnote` explains the arithmetic instead).
- **money** episodes: follow the rest of this section.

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
   - `media: [REEL_URL]`, `videoCoverMilliseconds: 5200` for Luca vs Marco (the gold-number hook frame), 600 for Would You Rather
   - `instagramData: {"type":"REEL","showReelOnFeed":true,"isAiGenerated":true}`
   - `publicationDate: {"dateTime":"YYYY-MM-DDTHH:mm:ss","timezone":"Europe/Rome"}`
3. Keep the returned `plannerUrl`. Metricool copies the video to its own storage when scheduling.
   If it answers that the media URL is not public, run `python3 tools/publish_netlify.py out/<id>.mp4 reels/<id>.mp4`
   again (it switches the site's login protection off) and retry once.

## 5. Record and push (after EACH episode, so a restart never loses work)
- Mark the topic done in `episodes/TOPICS.md` (put the id in the `done` column).
- Append a line to `state/log.md`: date, id, Y30, scheduled time, REEL_URL, plannerUrl.
- Commit `episodes/`, `state/` (not `out/`, not `assets/vo/`) with a short message and push to `main`.

## 6. Report
Finish with a short summary: topic, the three key numbers, scheduled time (Europe/Rome), the Reel URL and plannerUrl.
If anything failed, say exactly which step and why, and that nothing was posted.
