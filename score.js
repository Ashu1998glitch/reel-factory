// THE SCORE — "Luca vs Marco" episode template: same salary, different habit. Hook → build → payoff.
// Every number comes from episode.js (built by tools/build-episode.js): monthly amount, 7%/yr, 30 years.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const VOD = node ? require('./vo-data') : globalThis.VODATA;
  const EP = node ? require('./episode') : globalThis.EPISODE;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT } = clock;
  const DURATION = 37.5;

  const COUNT = EP.mode === 'count'; // 'money' (default): monthly amount compounding at EP.rate; 'count': books, hours, km… adding up daily
  const fv = COUNT ? (y) => (EP.perDay * 365 * y) / (EP.divisor || 1) : (y) => { const r = EP.rate / 12, n = y * 12; return EP.monthly * ((1 + r) ** n - 1) / r; };
  const paid = COUNT ? (y) => (EP.marcoPerDay * 365 * y) / (EP.marcoDivisor || 1) : (y) => EP.monthly * 12 * y;

  const VO_AT = { l1: 0.1, l2: T(1, 3), l3: T(3, 2) + 0.1, l4: T(5, 2) + 0.1, l5: T(7) + 0.1, l6: T(10), m1: T(11) + 0.1, l7: T(12) + 0.2, l8: T(13) + 0.5, l9: T(15, 3) + 0.1 };
  const VOICE = { m1: 'marco' };
  const wt = (k, i) => VO_AT[k] + VOD[k].words[i].t;
  // find the word that carries a value (e.g. "$183,000") — falls back to a fixed index
  const find = (k, re, fb) => { const ws = VOD[k].words; let i = ws.findIndex((w) => re.test(w.w)); if (i < 0) i = Math.min(fb, ws.length - 1); return wt(k, i); };
  const esc = (x) => x.split(' ')[0].replace(/[$.,]/g, (c) => '\\' + c);

  const shot = { duo: 0, cafe: T(3, 2), home: T(5, 2), years: T(7), breath: T(12), payoff: T(13), end: T(15, 3) };
  const ev = {
    bigNumber: find('l2', new RegExp(esc(EP.labels.Y30)), 4), // "centottantatremila": the gold number slams down
    pay: find('l3', /\$/, 4), // "cinque euro": Marco pays, the till rings
    invest: find('l4', /invest|sav|put/i, 2), // "investe": Luca's coin drops in the jar
    y10: find('l5', new RegExp(esc(EP.labels.Y10)), 5), // "ventiseimila"
    y20: find('l6', new RegExp(esc(EP.labels.Y20)), 2), // "settantottomila"
    laugh: VO_AT.m1,
    breath: shot.breath,
    drop: shot.payoff,
    y30: shot.payoff + 1.5,
    split: find('l8', /^only|^just/i, 3), // "solo": the bar splits paid vs time
    question: find('l9', /^who/i, 5), // "Tu"
  };

  const yearsAt = (t) => {
    if (t < shot.years) return 0;
    if (t < ev.y10) return 10 * U.ease.inOutQuad((t - shot.years) / (ev.y10 - shot.years));
    if (t < ev.y20) return 10 + 10 * U.ease.inOutQuad((t - ev.y10) / (ev.y20 - ev.y10));
    if (t < ev.breath) return 20;
    if (t < ev.drop) return 20 + 9 * ((t - ev.breath) / (ev.drop - ev.breath)); // the calendar flips through the breath
    if (t < ev.y30) return 29 + U.ease.outCubic((t - ev.drop) / (ev.y30 - ev.drop));
    return 30;
  };
  // Luca's counter climbs from 20 straight to 30 on the drop (the breath only flips the calendar)
  const lucaYears = (t) => (t >= ev.breath && t < ev.drop ? 20 : t >= ev.drop && t < ev.y30 ? 20 + 10 * U.ease.outCubic((t - ev.drop) / (ev.y30 - ev.drop)) : yearsAt(t));

  // the montage percussion: Luca's coin on beats 1 & 3, Marco's cup on 2 & 4
  const coins = [], cups = [];
  clock.eachStep(7, 12, 4, (t, b, s) => { if (t < shot.years + 0.3) return; (s % 2 === 0 ? coins : cups).push(t); });

  const vo = Object.keys(VO_AT).map((k) => ({ key: k, at: VO_AT[k], file: `assets/vo/${k}.mp3`, dur: VOD[k].dur, text: VOD[k].text, who: VOICE[k] || 'narrator' }));
  const SHOW = {};
  const KEY = new RegExp('^(luca|marco|invest|habit|different|salary|\\$|' + EP.keywords.join('|') + ')', 'i');
  const words = [];
  for (const l of vo) for (const w of VOD[l.key].words) {
    const bare = w.w.toLowerCase().replace(/[.,?!:…]+$/, '').replace(/\.\.\.$/, '');
    const shown = SHOW[bare] ? SHOW[bare] : w.w.replace(/\.\.\.$/, '…').replace(/[:]$/, '');
    words.push({ w: shown, t: l.at + w.t, end: l.at + w.end, line: l.key, who: l.who, key: !!SHOW[bare] || KEY.test(bare) });
  }
  words.forEach((w, i) => { const nx = words[i + 1]; w.hide = nx && nx.line === w.line ? nx.t : w.end + 0.35; });
  const subtitles = vo.map((l) => ({ t: l.at, end: l.at + l.dur + 0.3, text: l.text }));

  const { chords, chordAt } = makeChords(clock, {
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F1' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
    Cadd9: { notes: ['G3', 'C4', 'D4', 'E4'], bass: 'C2' },
  }, [
    [0, 0, 4, 'Am'], [1, 0, 4, 'F'], [2, 0, 4, 'C'], [3, 0, 4, 'G'],
    [4, 0, 4, 'Am'], [5, 0, 4, 'F'], [6, 0, 4, 'C'], [7, 0, 4, 'G'],
    [8, 0, 4, 'Am'], [9, 0, 4, 'F'], [10, 0, 4, 'C'], [11, 0, 4, 'G'],
    [13, 0, 4, 'F'], [14, 0, 4, 'G'], [15, 0, 4, 'Am'], [16, 0, 4, 'Cadd9'], [17, 0, 4, 'F'], [18, 0, 4, 'Cadd9'],
  ]);
  const MOTIF = { a: [['E5', 0, 2], ['C5', 2, 2], ['A4', 4, 2], ['B4', 6, 2]], b: [['C5', 0, 2], ['A4', 2, 2], ['G4', 4, 3]] };
  const HOOK = {
    1: [['C5', 0, 2], ['F5', 2, 2], ['E5', 4, 1], ['F5', 5, 1], ['A5', 6, 2]],
    2: [['G5', 0, 3], ['D5', 3, 1], ['G5', 4, 2], ['B5', 6, 2]],
    3: [['C6', 0, 2], ['B5', 2, 1], ['A5', 3, 1], ['E5', 4, 2], ['A5', 6, 2]],
  };
  const musicbox = [...placeBar(clock, MOTIF.a, 3), ...placeBar(clock, MOTIF.b, 4), ...placeBar(clock, MOTIF.a, 5), ...placeBar(clock, MOTIF.b, 6), ...placeBar(clock, MOTIF.a, 16), ...placeBar(clock, MOTIF.b, 17)];
  const lead = [...placeBar(clock, HOOK[1], 13), ...placeBar(clock, HOOK[2], 14), ...placeBar(clock, HOOK[3], 15)];
  const burst = [];
  for (let i = 0; i < 12; i++) burst.push({ t: ev.drop + i * BEAT / 4, midi: m('E6') + [0, 3, 5, 7][i % 4] + Math.floor(i / 4) * 2 });

  const rng = U.mulberry32(5150);
  const STARS = Array.from({ length: 120 }, () => ({ x: rng(), y: rng() * 0.5, r: 1 + rng() * 2.4, ph: rng() * 6.28 }));

  const markers = {
    bigNumber: { t: ev.bigNumber, sync: 'v' }, // the narrator's "with" sits 0.15 s earlier and blurs the sound check
    cafe: shot.cafe, pay: ev.pay, invest: ev.invest,
    years: shot.years, y10: ev.y10, y20: ev.y20, laugh: ev.laugh,
    breath: ev.breath,
    drop: { t: ev.drop, sync: 'av' },
    split: ev.split, end: shot.end, question: ev.question,
  };

  const SCORE = { EP, COUNT, FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, chords, chordAt, shot, ev, coins, cups, vo, words, subtitles, musicbox, lead, burst, STARS, markers, fv, paid, yearsAt, lucaYears,
    S: { hook: [0, shot.cafe], cafe: [shot.cafe, shot.years], years: [shot.years, ev.breath], breath: [ev.breath, ev.drop], payoff: [ev.drop, shot.end], end: [shot.end, DURATION] } };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
