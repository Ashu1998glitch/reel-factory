// THE SCORE — "Chat Story": a text conversation between Luca and Marco unfolds message by message,
// hook on the first frame, a twist near the end, ~20 s. No narrator: the messages are the captions.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const EP = node ? require('./episode') : globalThis.EPISODE;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = false;
  const clock = makeClock({ bpm: 100, offset: 0 });
  const { T, BEAT } = clock;
  const q = (t) => Math.round(t / (BEAT / 2)) * (BEAT / 2); // land each message on an 8th note

  // reading time of a message (seconds), so people can actually read it
  const readTime = (txt) => U.clamp(0.55 + 0.045 * txt.length, 0.9, 2.4);
  const msgs = [];
  let t = -0.4; // the first message is already on screen at frame 0 (part of the hook)
  EP.messages.forEach((mm, i) => {
    const twist = i === EP.twist;
    if (i > 0) t = q(Math.max(t, 0.6) + readTime(EP.messages[i - 1].text) + (twist ? 0.9 : 0) + (mm.who === 'them' ? 0.45 : 0));
    msgs.push({ ...mm, i, t, twist, typingFrom: mm.who === 'them' && i > 0 ? t - (twist ? 1.4 : 0.75) : null });
  });
  const last = msgs[msgs.length - 1];
  const twistT = msgs[EP.twist] ? msgs[EP.twist].t : last.t;
  const endT = q(last.t + readTime(last.text) + 0.4);
  const DURATION = endT + 3.2;
  const ev = { twist: twistT, end: endT, hush: twistT - 1.4 };

  const bars = Math.ceil(DURATION / (BEAT * 4)) + 1;
  const prog = ['Fmaj7', 'Em7', 'Dm7', 'Cmaj7'];
  const { chords, chordAt } = makeChords(clock, {
    Fmaj7: { notes: ['A3', 'C4', 'E4', 'F4'], bass: 'F1' }, Em7: { notes: ['G3', 'B3', 'D4', 'E4'], bass: 'E1' },
    Dm7: { notes: ['F3', 'A3', 'C4', 'D4'], bass: 'D2' }, Cmaj7: { notes: ['G3', 'B3', 'C4', 'E4'], bass: 'C2' },
  }, Array.from({ length: bars }, (_, b) => [b, 0, 4, prog[b % 4]]));

  const markers = { hook: 0, twist: { t: twistT, sync: 'av' }, end: endT };
  const S = { chat: [0, ev.hush], hush: [ev.hush, twistT], twist: [twistT, endT], end: [endT, DURATION] };
  const words = [];
  const SCORE = { EP, FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, m, chords, chordAt, msgs, ev, markers, S, words, subtitles: msgs.map((x) => ({ t: x.t, end: x.t + readTime(x.text), text: x.text })) };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
