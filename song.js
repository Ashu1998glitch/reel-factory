// THE SONG — soundtrack from the score + two ElevenLabs voices.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, shot, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), fx = bus(), voice = bus();
const verb = bus(), dly = bus();
const K = I.kick({ punch: 0.8 }), CL = I.clap(), SN = I.snare(), HC = [I.hat(false, 11), I.hat(false, 12)], HO = I.hat(true, 14), CR = I.crash(18);
const kicks = [];

// ---------- hook ----------
drums.addMono(K, 0, 0.9); drums.addMono(CR, 0, 0.25); fx.addMono(I.subBoom(1.2), 0, 0.45);
clock.eachStep(0, 3, 8, (t, b, s) => { if (s === 0 && t > 0) { drums.addMono(K, t, 0.5); kicks.push(t); } if (s % 2 === 1) drums.addMono(HC[0], t, 0.06, 0.3); });
fx.addMono(I.thud(70, 0.14), ev.bigNumber, 0.8); fx.addMono(I.subBoom(1.0), ev.bigNumber, 0.5); drums.addMono(CR, ev.bigNumber, 0.3);
drums.addMono(K, ev.bigNumber, 0.8);

// ---------- scene sounds ----------
fx.addMono(I.noiseSweep(0.3, 4000, 600, { q: 1, pink: true }), shot.cafe - 0.15, 0.18); // whoosh into the café
fx.addMono(I.ting(m('A6'), { gap: 0.06, seed: 3 }), ev.pay, 0.25); // the till
fx.addMono(I.woodTick(1.6), ev.pay, 0.3);
fx.addMono(I.noiseSweep(0.3, 4000, 600, { q: 1, pink: true }), shot.home - 0.15, 0.18);
fx.addMono(I.ting(m('E6'), { gap: 0.04, seed: 4 }), ev.invest, 0.25); // coin into the jar
fx.addMono(I.noiseSweep(0.3, 4000, 600, { q: 1, pink: true }), shot.years - 0.15, 0.18);

// soft groove under café + home (bars 3.5-7)
clock.eachStep(4, 7, 8, (t, b, s) => {
  if (s === 0 || s === 4) { drums.addMono(K, t, 0.5); kicks.push(t); }
  if (s === 2 || s === 6) drums.addMono(CL, t, 0.22);
  if (s % 2 === 1) drums.addMono(HC[1], t, 0.07, -0.2);
});

// ---------- montage: coins (Luca) and cups (Marco) are the beat ----------
for (const t of sc.coins) { fx.addMono(I.ting(m('E6') + Math.round(sc.lucaYears(t) / 3), { gap: 0.04, seed: Math.round(t * 10) }), t, 0.14, -0.3); drums.addMono(K, t, 0.75); kicks.push(t); }
for (const t of sc.cups) { fx.addMono(I.pop(0.8), t, 0.3, 0.3); drums.addMono(CL, t, 0.4); verb.addMono(CL, t, 0.18); }
clock.eachStep(7, 12, 8, (t, b, s) => { if (s % 2 === 1) drums.addMono(HC[(s >> 1) % 2], t, 0.1 + (b >= 10 ? 0.04 : 0), 0.2); if (b >= 10 && s % 4 === 2) drums.addMono(HO, t, 0.08); });
fx.addMono(I.bwomp(), ev.laugh + 1.3, 0.3); // Marco's punchline sting
for (let i = 0; i < 16; i++) drums.addMono(SN, T(11, 2) + i * BEAT / 8, 0.1 + i * 0.012, 0.05);
fx.addMono(I.noiseSweep(ev.breath - T(10), 200, 7000, { q: 0.9, shape: (x) => x * x, pink: true }), T(10), 0.3);

// ---------- breath: only calendar flips (quiet ticks) ----------
for (let i = 0; i < 9; i++) fx.addMono(I.paperFwip(1 + i * 0.05, i), ev.breath + 0.3 + i * 0.17, 0.12);

// ---------- payoff ----------
clock.eachStep(13, 16, 16, (t, b, s) => {
  if (s % 4 === 0) { drums.addMono(K, t, 0.9); kicks.push(t); }
  if (s % 8 === 4) { drums.addMono(CL, t, 0.55); drums.addMono(SN, t, 0.2); verb.addMono(CL, t, 0.25); }
  if (s % 2 === 1) drums.addMono(HC[(s >> 1) % 2], t, 0.13, -0.25);
  if (s % 4 === 2) drums.addMono(HO, t, 0.1, 0.3);
});
drums.addMono(CR, ev.drop, 0.45, -0.2);
fx.addMono(I.subBoom(2.2), ev.drop, 0.75);
fx.addMono(I.fireworkBurst(7, 1.2), ev.drop, 0.3);
for (const c of sc.burst) fx.addMono(I.ting(c.midi, { gap: 0.04, seed: Math.round(c.t * 10) }), c.t, 0.12, (Math.round(c.t * 8) % 2 ? 0.3 : -0.3));
fx.addMono(I.pop(1.2), ev.split, 0.3);
drums.addMono(CR, T(16), 0.25, 0.2);
fx.addMono(I.pop(1.5), ev.question, 0.3);

// ---------- bass ----------
clock.eachStep(4, 16, 8, (t, b, s) => {
  if (t >= ev.breath && t < ev.drop) return;
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  if (b >= 13) bass.addMono(I.bass(s % 2 ? R + 12 : R, BEAT / 2 * 0.8, { sub: 0.8 }), t, 0.55);
  else if (s === 0 || s === 3 || s === 4) bass.addMono(I.bass(R, BEAT / 2 * (s === 0 ? 1.6 : 0.8)), t, 0.5);
});
bass.addMono(I.bass(m('C2'), 3, { bright: 0.3, sub: 1 }), T(16), 0.4);

// ---------- pads, keys, lead ----------
for (const c of sc.chords) {
  const t1 = c.t0 < ev.breath ? Math.min(c.t1, ev.breath) : c.t1;
  const opts = c.t0 >= ev.drop && c.t0 < T(16) ? { cutoff: 2400, attack: 0.05 } : { cutoff: 900, attack: 0.5, release: 1.4 };
  for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0, opts); pad.addStereo(L, R, c.t0, 0.08); }
}
for (const n of sc.musicbox) { const x = I.musicBox(n.midi); keys.addMono(x, n.t, 0.15); verb.addMono(x, n.t, 0.2); dly.addMono(x, n.t, 0.07); }
for (const n of sc.lead) {
  const a = I.supersaw(n.midi, n.dur * 0.9, { cutoff: 3800, attack: 0.01, release: 0.25, seed: 5 });
  lead.addStereo(a.L, a.R, n.t, 0.11);
  lead.addMono(I.marimba(n.midi - 12, { thock: 0.2 }), n.t, 0.25);
  verb.addStereo(a.L, a.R, n.t, 0.05); dly.addStereo(a.L, a.R, n.t, 0.03);
}

// ---------- voices ----------
for (const l of sc.vo) MIX.loadAudio(path.join(__dirname, l.file), { at: l.at, gain: l.who === 'marco' ? 0.9 : 1, length: DURATION }).mixInto(voice, 1);

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks.filter((t) => t >= ev.drop));
MIX.duck([drums, bass, pad, keys, lead], voice, { depth: 0.6 });
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.84, damp: 0.3 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3500) };
const GAIN = { drums: 0.42, bass: 0.6, pad: 2.2, keys: 0.9, lead: 1.4, fx: 0.8, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const music = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(music, 22);
const final = MIX.mixdown({ music, voice }, { music: 0.8, voice: 2.0 }, { stemDir: process.env.STEMS ? out : null });
MIX.fadeOut(final, DURATION - 1.4, DURATION);
const M = MIX.master(final, 0.8, undefined, { lufs: -14 });
MIX.writeWav(path.join(out, 'music.wav'), final);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs.toFixed(1)} LUFS)`);
