// THE SONG — a dark pulse that tightens stage by stage: clock ticks, a heartbeat that speeds up, a boom on every stage slam.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, m, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), fx = bus(), voice = bus(), verb = bus();
const K = I.kick({ punch: 0.9 }), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const kicks = [];
const bars = Math.ceil(DURATION / (BEAT * 4));
const levelAt = (t) => { let l = 0; for (const s of sc.stages) if (t >= s.start) l = s.level; return l; };
const first = sc.stages[0].start, last = sc.outro.at;

clock.eachStep(0, bars, 8, (t, b, s) => {
  if (t > DURATION - 1.4) return;
  const lv = levelAt(t);
  fx.addMono(I.woodTick(s % 2 ? 1.6 : 1.3), t, (s % 2 ? 0.08 : 0.14) * (t < last ? 1 : 0.5)); // the clock
  if (t < first) return;
  if (s === 0 || s === 4 || (lv > 0.5 && (s === 3 || s === 7))) { drums.addMono(K, t, 0.7); kicks.push(t); } // heartbeat gets busier
  if (lv > 0.3 && s % 2 === 1) drums.addMono(HC[(s >> 1) % 2], t, 0.07, 0.25);
  const c = sc.chordAt(t);
  if (c && (s === 0 || s === 4)) bass.addMono(I.bass(c.bass + 12, BEAT * 1.6, { sub: 0.9 }), t, 0.5);
});
for (const c of sc.chords) if (c.t0 < DURATION) for (const n of c.notes) { const { L, R } = I.padNote(n, Math.min(c.t1, DURATION) - c.t0, { cutoff: 1100, attack: 0.4 }); pad.addStereo(L, R, c.t0, 0.07); }

fx.addMono(I.subBoom(1.4), 0, 0.55); fx.addMono(I.thud(70, 0.1), 0, 0.6);
for (const s of sc.stages) {
  fx.addMono(I.noiseSweep(0.35, 600, 6000, { q: 1, pink: true }), s.start - 0.35, 0.18); // riser into the slam
  drums.addMono(K, s.start, 0.9); fx.addMono(I.woodTick(0.9), s.start, 0.6);
  fx.addMono(I.subBoom(1.0 + s.level), s.start, 0.45 + 0.2 * s.level); fx.addMono(I.thud(90, 0.08), s.start, 0.6); drums.addMono(CR, s.start, 0.12 + 0.15 * s.level);
  verb.addMono(I.thud(90, 0.08), s.start, 0.25);
}
fx.addMono(I.ting(m('D6'), { gap: 0.06, seed: 3 }), sc.outro.at, 0.3);

for (const l of sc.vo) MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, gain: 1, length: DURATION }).mixInto(voice, 1);
MIX.sidechain([pad, bass], kicks);
MIX.duck([drums, bass, pad], voice, { depth: 0.5 });
const stems = { drums, bass, pad, fx, verb: reverb(verb, { room: 0.85, damp: 0.3 }) };
const music = MIX.mixdown(stems, { drums: 0.45, bass: 0.6, pad: 2.0, fx: 0.8, verb: 1 });
MIX.highpass(music, 22);
const final = MIX.mixdown({ music, voice }, { music: 0.75, voice: 2.0 });
MIX.fadeOut(final, DURATION - 1.2, DURATION);
const M = MIX.master(final, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), final);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs.toFixed(1)} LUFS)`);
