// THE SCORE — "What happens if…?": a shock question, then 3-6 escalating stages (label slam + voice line),
// a character who gets visibly worse and a meter that drains, then the payoff. Timeline from voice durations.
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
  const clock = makeClock({ bpm: 100, offset: 0 });
  const { T, BEAT } = clock;
  const q = (t) => Math.ceil(t / (BEAT / 2) - 1e-6) * (BEAT / 2);

  const intro = { at: 0.15, key: 'intro' };
  intro.end = intro.at + VOD.intro.dur;
  const stages = [];
  let cursor = q(intro.end + 0.2);
  EP.stages.forEach((s, i) => {
    const key = 's' + (i + 1);
    const start = cursor, at = start + 0.35, voEnd = at + VOD[key].dur;
    const end = q(voEnd + 0.35);
    stages.push({ ...s, i, key, start, at, voEnd, end, level: (i + 1) / EP.stages.length });
    cursor = end;
  });
  const outro = { at: cursor + 0.3, key: 'outro' };
  outro.end = outro.at + VOD.outro.dur;
  const DURATION = outro.end + 1.4;

  const vo = [intro, ...stages.map((s) => ({ at: s.at, key: s.key })), outro].map((l) => ({ key: l.key, at: l.at, file: `assets/vo/${l.key}.mp3`, dur: VOD[l.key].dur, text: VOD[l.key].text, who: 'narrator' }));
  const NUM = /^\d|^(hour|day|eighteen|twenty|forty|eleven|three|fourteen|seconds|drunk|drinks|things|1964)/i;
  const words = [];
  for (const l of vo) for (const w of VOD[l.key].words) words.push({ w: w.w, t: l.at + w.t, end: l.at + w.end, line: l.key, key: NUM.test(w.w) });
  words.forEach((w, i) => { const nx = words[i + 1]; w.hide = nx && nx.line === w.line ? nx.t : w.end + 0.3; });
  const subtitles = vo.map((l) => ({ t: l.at, end: l.at + l.dur + 0.3, text: l.text }));

  const bars = Math.ceil(DURATION / (BEAT * 4)) + 1;
  const prog = ['Dm', 'Bb', 'F', 'C'];
  const { chords, chordAt } = makeChords(clock, {
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' }, Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' }, C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
  }, Array.from({ length: bars }, (_, b) => [b, 0, 4, prog[b % 4]]));

  const rng = U.mulberry32(4242);
  const DOTS = Array.from({ length: 60 }, () => ({ x: rng(), y: rng(), r: 2 + rng() * 5, ph: rng() * 6.28, v: 0.3 + rng() }));

  const markers = { title: 0 };
  stages.forEach((s) => { markers['stage' + (s.i + 1)] = { t: s.start, sync: 'v' }; });
  markers.outro = outro.at;
  const S = { title: [0, stages[0].start] };
  stages.forEach((s) => { S['stage' + (s.i + 1)] = [s.start, s.end]; });
  S.outro = [cursor, DURATION];

  const SCORE = { EP, FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, chords, chordAt, intro, stages, outro, vo, words, subtitles, DOTS, markers, S, ev: {} };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
