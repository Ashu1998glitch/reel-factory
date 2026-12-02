// THE SONG — a bouncy groove under the narrator; every pop, tick and whoosh is an event in score.js.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, m, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), fx = bus(), voice = bus(), verb = bus();
const K = I.kick({ punch: 0.8 }), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const kicks = [];
const inCount = (t) => sc.rounds.some((r) => t >= r.count[0] - 0.01 && t < r.reveal);
const bars = Math.ceil(DURATION / (BEAT * 4));

// groove (drops to just ticks during each countdown: tension)
clock.eachStep(0, bars, 8, (t, b, s) => {
  if (t > DURATION - 1.5 || inCount(t)) return;
  if (s % 2 === 0) { drums.addMono(K, t, s % 4 === 0 ? 0.8 : 0.45); kicks.push(t); }
  if (s === 2 || s === 6) { drums.addMono(CL, t, 0.35); verb.addMono(CL, t, 0.15); }
  if (s % 2 === 1) drums.addMono(HC[(s >> 1) % 2], t, 0.1, 0.25);
  const c = sc.chordAt(t);
  if (c && (s === 0 || s === 3 || s === 4 || s === 6)) bass.addMono(I.bass(c.bass + 12, BEAT * 0.45, { sub: 0.7 }), t, 0.5);
});
for (const c of sc.chords) if (c.t0 < DURATION) for (const n of c.notes) { const { L, R } = I.padNote(n, Math.min(c.t1, DURATION) - c.t0, { cutoff: 1400, attack: 0.2 }); pad.addStereo(L, R, c.t0, 0.06); }

// title slam
drums.addMono(CR, 0, 0.35); fx.addMono(I.subBoom(1.2), 0, 0.5); fx.addMono(I.thud(80, 0.1), 0, 0.6);
for (const r of sc.rounds) {
  fx.addMono(I.noiseSweep(0.28, 5000, 500, { q: 1, pink: true }), r.start - 0.2, 0.22); // whip in
  fx.addMono(I.pop(1.0), r.aPop, 0.35, -0.2);
  fx.addMono(I.pop(1.25), r.bPop, 0.35, 0.2);
  r.count.forEach((t, i) => fx.addMono(I.woodTick(1 + i * 0.15), t, 0.5));
  fx.addMono(I.ting(m('A6'), { gap: 0.05, seed: r.i }), r.reveal, 0.3); fx.addMono(I.thud(100, 0.08), r.reveal, 0.5); drums.addMono(K, r.reveal, 0.8);
}
fx.addMono(I.pop(1.4), sc.outro.at, 0.3);

for (const l of sc.vo) MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, gain: 1, length: DURATION }).mixInto(voice, 1);

MIX.sidechain([pad, bass], kicks);
MIX.duck([drums, bass, pad], voice, { depth: 0.55 });
const stems = { drums, bass, pad, fx, verb: reverb(verb, { room: 0.8, damp: 0.3 }) };
const music = MIX.mixdown(stems, { drums: 0.42, bass: 0.6, pad: 2.0, fx: 0.85, verb: 1 }, { stemDir: process.env.STEMS ? path.join(__dirname, 'out') : null });
MIX.highpass(music, 22);
const final = MIX.mixdown({ music, voice }, { music: 0.8, voice: 2.0 });
MIX.fadeOut(final, DURATION - 1.2, DURATION);
const M = MIX.master(final, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), final);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs.toFixed(1)} LUFS)`);
