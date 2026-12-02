// THE SCORE — "Would You Rather?": three dilemmas, split screen A/B, countdown, Luca vs Marco pick sides.
// The timeline is laid out from the real voice durations (vo-data.js), so any wording fits.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const VOD = node ? require('./vo-data') : globalThis.VODATA;
  const EP = node ? require('./episode') : globalThis.EPISODE;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = false;
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const q = (t) => Math.ceil(t / (BEAT / 2) - 1e-6) * (BEAT / 2); // snap up to the next 8th note

  // ---------- timeline from the voice ----------
  const intro = { at: 0.1, key: 'intro' };
  intro.end = intro.at + VOD.intro.dur;
  const rounds = [];
  let cursor = q(intro.end + 0.25);
  EP.rounds.forEach((r, i) => {
    const key = 'r' + (i + 1);
    const start = cursor; // whip in
    const at = start + 0.25;
    const ws = VOD[key].words;
    const orIdx = ws.findIndex((w, j) => j > 0 && /^or\b/i.test(w.w));
    const bPop = at + (orIdx > 0 ? ws[orIdx].t : VOD[key].dur * 0.55);
    const voEnd = at + VOD[key].dur;
    const c0 = q(voEnd + 0.1);
    const count = [c0, c0 + BEAT * 2, c0 + BEAT * 4]; // 3… 2… 1… on every other beat (1 s apart)
    const reveal = c0 + BEAT * 6;
    const end = reveal + BEAT * 3;
    rounds.push({ ...r, i, key, start, at, aPop: at + 0.05, bPop, voEnd, count, reveal, end, lucaPicks: r.luca || (i % 2 ? 'B' : 'A') });
    cursor = end;
  });
  const outro = { at: cursor + 0.35, key: 'outro' };
  outro.end = outro.at + VOD.outro.dur;
  const DURATION = Math.max(outro.end + 1.6, cursor + 3);
  const shot = { title: 0, end: cursor };

  const vo = [intro, ...rounds.map((r) => ({ at: r.at, key: r.key })), outro].map((l) => ({ key: l.key, at: l.at, file: `assets/vo/${l.key}.mp3`, dur: VOD[l.key].dur, text: VOD[l.key].text, who: 'narrator' }));
  const words = [];
  for (const l of vo) for (const w of VOD[l.key].words) words.push({ w: w.w.replace(/\.\.\.$/, '…'), t: l.at + w.t, end: l.at + w.end, line: l.key, who: 'narrator', key: /^(a|b|comment|follow|rather)/i.test(w.w) });
  words.forEach((w, i) => { const nx = words[i + 1]; w.hide = nx && nx.line === w.line ? nx.t : w.end + 0.35; });
  const subtitles = vo.map((l) => ({ t: l.at, end: l.at + l.dur + 0.3, text: l.text }));

  const bars = Math.ceil(DURATION / (BEAT * 4)) + 1;
  const prog = ['Am', 'F', 'C', 'G'];
  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' }, F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
  }, Array.from({ length: bars }, (_, b) => [b, 0, 4, prog[b % 4]]));

  const rng = U.mulberry32(777);
  const STARS = Array.from({ length: 120 }, () => ({ x: rng(), y: rng() * 0.5, r: 1 + rng() * 2.4, ph: rng() * 6.28 }));

  const markers = { title: 0 };
  rounds.forEach((r) => { markers['round' + (r.i + 1)] = r.start; markers['reveal' + (r.i + 1)] = { t: r.reveal, sync: 'av' }; });
  markers.outro = outro.at;
  const S = { title: [0, rounds[0].start] };
  rounds.forEach((r) => { S['round' + (r.i + 1)] = [r.start, r.end]; });
  S.outro = [cursor, DURATION];

  const SCORE = { EP, FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, chords, chordAt, intro, rounds, outro, shot, vo, words, subtitles, STARS, markers, S, ev: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
