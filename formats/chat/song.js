// THE SONG — lo-fi groove; every message is a sound (send = pop, receive = ting), the beat drops out before the twist.
const path = require('path');
const { SR, Bus, reverb } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { BEAT, DURATION, m, clock, ev } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), fx = bus(), verb = bus();
const K = I.kick({ punch: 0.6 }), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], CR = I.crash(18);
const kicks = [];
const bars = Math.ceil(DURATION / (BEAT * 4));
clock.eachStep(0, bars, 8, (t, b, s) => {
  if (t > DURATION - 1.2 || (t >= ev.hush && t < ev.twist)) return;
  if (s === 0 || s === 5) { drums.addMono(K, t, 0.7); kicks.push(t); }
  if (s === 2 || s === 6) { drums.addMono(CL, t, 0.3); verb.addMono(CL, t, 0.2); }
  if (s % 2 === 1) drums.addMono(HC[(s >> 1) % 2], t, 0.08, 0.25);
  const c = sc.chordAt(t);
  if (c && (s === 0 || s === 3)) bass.addMono(I.bass(c.bass + 12, BEAT * 0.9, { sub: 0.7 }), t, 0.45);
});
for (const c of sc.chords) if (c.t0 < DURATION) { const t1 = Math.min(c.t1, DURATION); const cut = c.t0 < ev.twist && t1 > ev.hush ? ev.hush : t1; if (cut > c.t0) for (const n of c.notes) { const e = I.epiano(n, cut - c.t0); pad.addMono(e, c.t0, 0.06); } }
for (const msg of sc.msgs) {
  if (msg.who === 'me') fx.addMono(I.pop(1.3), msg.t, 0.35, 0.2);
  else fx.addMono(I.ting(m('E6'), { gap: 0.06, seed: msg.i }), msg.t, 0.25, -0.2);
  if (msg.typingFrom !== null) for (let k = 0; k < 3; k++) fx.addMono(I.woodTick(1.6), msg.typingFrom + 0.15 + k * 0.18, 0.06);
}
// the twist: a hard hit after a beat of silence
drums.addMono(CR, ev.twist, 0.4); fx.addMono(I.subBoom(1.6), ev.twist, 0.7); fx.addMono(I.thud(70, 0.12), ev.twist, 0.7); drums.addMono(K, ev.twist, 0.9);
fx.addMono(I.pop(1.5), ev.end, 0.3);
MIX.sidechain([pad, bass], kicks);
const stems = { drums, bass, pad, fx, verb: reverb(verb, { room: 0.8, damp: 0.3 }) };
const mix = MIX.mixdown(stems, { drums: 0.45, bass: 0.6, pad: 1.6, fx: 1.0, verb: 1 });
MIX.highpass(mix, 22);
MIX.fadeOut(mix, DURATION - 1.2, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(__dirname, 'out', 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs.toFixed(1)} LUFS)`);
