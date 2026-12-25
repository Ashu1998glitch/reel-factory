// THE FILM — "What happens if…?". Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, Data = globalThis.Data, Shots = globalThis.Shots;
  const { BEAT, clock, EP } = S;
  const L = EP.labels || {};
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H;
  const CAP_X = S.SAFE.x + S.SAFE.w / 2;
  const FONT = '"Inter", sans-serif';

  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
  const money = (v) => (S.COUNT ? Data.number(Math.round(v), { sep: ',' }) + ' ' + EP.unit : '$' + Data.number(Math.round(v), { sep: ',' }));
  const marcoAmount = (v) => (S.COUNT ? Data.number(Math.round(v), { sep: ',' }) + ' ' + EP.marcoUnit : '$' + Data.number(Math.round(v), { sep: ',' }));
  const fitSize = (ctx, str, size, maxW, fam = 'Bungee', weight = 400) => { const w = G.measure(ctx, str, size, fam, weight); return w > maxW ? size * maxW / w : size; };
  const vgrad = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
  const glow = (ctx, x, y, r, color) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); };

  // ---------- characters ----------
  const LUCA = { body: '#E8763A', dark: '#D9662F', hat: 'beanie', hatColor: '#C9413B', hatDark: '#A83430', pom: '#F3E9D8' };
  const MARCO = { body: '#3E8E6A', dark: '#2F7556', hat: 'cap', hatColor: '#2D5BB5', hatDark: '#22458A', pom: '#2D5BB5' };
  // o = { x, y (feet), s, sx, sy, look, lookY, brows, eyes, mouth, armR, armL (radians), cup, old, sweat, headDrop }
  function person(ctx, t, o, st) {
    const s = o.s || 1;
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.fillStyle = 'rgba(20,10,5,0.3)'; ctx.beginPath(); ctx.ellipse(0, 4, 105 * s, 17 * s, 0, 0, 6.283); ctx.fill();
    ctx.scale(s * (o.sx || 1), s * (o.sy || 1));
    G.line(ctx, [[-26, -112], [-30, -14]], { color: '#16161C', lw: 9, seed: 101 });
    G.line(ctx, [[26, -112], [30, -14]], { color: '#16161C', lw: 9, seed: 102 });
    G.rrect(ctx, -58, -22, 46, 24, 8, { fill: '#8A5A34', lw: 4, seed: 103 });
    G.rrect(ctx, 14, -22, 46, 24, 8, { fill: '#8A5A34', lw: 4, seed: 104 });
    const arm = (sh, a, color, seed, front) => {
      const h = [sh[0] + Math.cos(a) * 112, sh[1] + Math.sin(a) * 112];
      G.limb(ctx, [sh, [lerp(sh[0], h[0], 0.5) + (front ? 6 : -8), lerp(sh[1], h[1], 0.5)], h], { color, lw: 26, seed });
      return h;
    };
    const hL = arm([-66, -262], o.armL ?? 1.9, st.dark, 105, false);
    if (o.cup) item(ctx, t, EP.item, hL[0], hL[1] + 10);
    G.ellipse(ctx, hL[0], hL[1], 17, 17, { fill: '#FBF8F1', lw: 4, seed: 106 });
    G.rrect(ctx, -80, -330, 160, 225, 70, { fill: st.body, lw: 6, seed: 107, hatch: { color: 'rgba(0,0,0,0.16)', gap: 8 } });
    G.rrect(ctx, -46, -205, 92, 46, 16, { fill: st.dark, lw: 4, seed: 108 });
    G.line(ctx, [[-14, -320], [-18, -270]], { color: '#F6E6D0', lw: 4, seed: 109 }); G.line(ctx, [[14, -320], [18, -270]], { color: '#F6E6D0', lw: 4, seed: 110 });
    const hx = 0, hy = -420 + (o.headDrop || 0);
    G.ellipse(ctx, hx, hy, 108, 104, { fill: '#FBF8F1', lw: 7, seed: 111, hatch: { color: 'rgba(140,130,120,0.12)', gap: 10 } });
    if (st.hat === 'beanie') {
      G.poly(ctx, [[hx - 104, hy - 30], [hx - 96, hy - 80], [hx - 50, hy - 118], [hx + 10, hy - 128], [hx + 66, hy - 112], [hx + 100, hy - 72], [hx + 106, hy - 30]], { fill: st.hatColor, lw: 6, seed: 112, hatch: { color: 'rgba(80,10,10,0.3)', gap: 7, angle: 1.4 } });
      G.rrect(ctx, hx - 112, hy - 46, 224, 36, 14, { fill: st.hatDark, lw: 5, seed: 113 });
      G.ellipse(ctx, hx + 6, hy - 136, 26, 24, { fill: st.pom, lw: 5, seed: 114 });
    } else {
      G.poly(ctx, [[hx - 104, hy - 36], [hx - 92, hy - 84], [hx - 40, hy - 116], [hx + 30, hy - 116], [hx + 84, hy - 88], [hx + 104, hy - 36]], { fill: st.hatColor, lw: 6, seed: 115, hatch: { color: 'rgba(0,0,30,0.25)', gap: 7, angle: 1.2 } });
      G.poly(ctx, [[hx + 40, hy - 44], [hx + 168, hy - 34], [hx + 160, hy - 18], [hx + 36, hy - 26]], { fill: st.hatDark, lw: 5, seed: 116 }); // brim
      G.ellipse(ctx, hx - 4, hy - 114, 10, 7, { fill: st.hatDark, lw: 3, seed: 117 });
    }
    const lk = (o.look || 0) * 22, lky = (o.lookY || 0) * 12;
    const ex = [hx - 36 + lk, hx + 34 + lk], ey = hy + 12 + lky;
    const blink = Math.abs(((t + (st === MARCO ? 1.6 : 0.7)) % 3.3) - 0.05) < 0.06;
    for (const x of ex) {
      if (o.eyes === 'happy') G.line(ctx, [[x - 14, ey + 4], [x, ey - 8], [x + 14, ey + 4]], { lw: 6, seed: 120 });
      else if (blink && o.eyes !== 'wide') G.line(ctx, [[x - 12, ey], [x + 12, ey]], { lw: 6, seed: 121 });
      else { const r = o.eyes === 'wide' ? 16 : 11; ctx.fillStyle = '#14141A'; ctx.beginPath(); ctx.ellipse(x, ey, r * 0.85, r * 1.15, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 3, ey - 4, 3, 0, 6.283); ctx.fill(); }
    }
    const br = o.brows || 'neutral';
    const tilt = br === 'determined' ? 12 : br === 'sad' ? -12 : br === 'up' ? 0 : 3, lift = br === 'up' ? -12 : 0;
    const bc = o.old ? '#9A9AA6' : '#14141A';
    G.line(ctx, [[ex[0] - 22, ey - 34 + lift - tilt * 0.4], [ex[0] + 18, ey - 34 + lift + tilt]], { lw: 9, seed: 130, color: bc });
    G.line(ctx, [[ex[1] - 18, ey - 34 + lift + tilt], [ex[1] + 22, ey - 34 + lift - tilt * 0.4]], { lw: 9, seed: 131, color: bc });
    const mx = hx + lk * 0.7, my = ey + 50;
    if (o.old) G.poly(ctx, [[mx - 34, my - 14], [mx, my - 22], [mx + 34, my - 14], [mx + 26, my - 4], [mx, my - 10], [mx - 26, my - 4]], { fill: '#C9C9D2', lw: 3, seed: 132 });
    const mo = o.mouth || 'flat';
    if (mo === 'flat') G.line(ctx, [[mx - 16, my], [mx + 16, my + 2]], { lw: 5, seed: 140 });
    else if (mo === 'smile') G.line(ctx, [[mx - 20, my - 4], [mx, my + 8], [mx + 20, my - 4]], { lw: 5, seed: 141 });
    else if (mo === 'sad') G.line(ctx, [[mx - 18, my + 8], [mx, my - 2], [mx + 18, my + 8]], { lw: 5, seed: 142 });
    else if (mo === 'grin' || mo === 'laugh') G.poly(ctx, [[mx - 30, my - 6], [mx + 30, my - 6], [mx + 18, my + (mo === 'laugh' ? 24 + 6 * Math.sin(t * 30) : 16)], [mx - 18, my + (mo === 'laugh' ? 24 + 6 * Math.sin(t * 30) : 16)]], { fill: '#7A2A2A', lw: 5, seed: 144 });
    else if (mo === 'o') G.ellipse(ctx, mx, my + 4, 13, 17, { fill: '#7A2A2A', lw: 4, seed: 145 });
    if (o.sweat) { ctx.fillStyle = '#9FD3FF'; ctx.strokeStyle = '#14141A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + 92, hy - 40); ctx.quadraticCurveTo(hx + 108, hy - 10, hx + 92, hy - 4); ctx.quadraticCurveTo(hx + 76, hy - 10, hx + 92, hy - 40); ctx.fill(); ctx.stroke(); }
    const hR = arm([66, -262], o.armR ?? 1.3, st.body, 152, true);
    if (o.coinInHand) G.ellipse(ctx, hR[0], hR[1] - 22, 16, 16, { fill: '#F2C14E', lw: 4, seed: 154 });
    G.ellipse(ctx, hR[0], hR[1], 18, 18, { fill: '#FBF8F1', lw: 4, seed: 153 });
    ctx.restore();
    return { hand: [o.x + hR[0] * s * (o.sx || 1), o.y + hR[1] * s * (o.sy || 1)] };
  }
  // ---------- the habit item (what Marco buys) — origin at the bottom-centre, held in the hand ----------
  function item(ctx, t, kind, x, y, k = 1, seed = 160, steam = true) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const o = (f, extra = {}) => ({ fill: f, lw: 5, seed: seed++, ...extra });
    switch (kind) {
      case 'takeout':
        G.poly(ctx, [[-42, -96], [42, -96], [48, 12], [-48, 12]], o('#C99A62', { hatch: { color: 'rgba(90,50,20,0.2)', gap: 7 } }));
        G.poly(ctx, [[-42, -96], [-30, -116], [30, -116], [42, -96]], o('#B5864E'));
        G.ellipse(ctx, 0, -42, 20, 20, o('#D9443A')); break;
      case 'pizza':
        G.rrect(ctx, -70, -40, 140, 44, 6, o('#E8D9BC', { hatch: { color: 'rgba(120,80,40,0.2)', gap: 8 } }));
        G.ellipse(ctx, 0, -18, 26, 12, o('#D9443A')); break;
      case 'phone':
        G.rrect(ctx, -34, -120, 68, 128, 12, o('#1E2230'));
        G.rrect(ctx, -26, -110, 52, 104, 6, o('#5FB7F0', { lw: 3 }));
        G.ellipse(ctx, 0, -58, 12, 12, o('#FFFFFF', { lw: 2 })); break;
      case 'sneakers':
        G.poly(ctx, [[-60, 0], [-60, -40], [-20, -52], [10, -80], [40, -70], [62, -30], [64, 0]], o('#F4F4F8', { hatch: { color: 'rgba(0,0,0,0.12)', gap: 8 } }));
        G.line(ctx, [[-50, -10], [56, -10]], { color: '#D9443A', lw: 8, seed: seed++ });
        G.line(ctx, [[-10, -60], [20, -40]], { color: '#2D5BB5', lw: 6, seed: seed++ }); break;
      case 'drink':
        G.poly(ctx, [[-44, -120], [44, -120], [0, -60]], o('#9FD3FF', { alpha: 0.9 }));
        G.poly(ctx, [[-30, -106], [30, -106], [0, -72]], o('#E85A8A', { lw: 3 }));
        G.line(ctx, [[0, -60], [0, -6]], { lw: 6, seed: seed++ }); G.ellipse(ctx, 0, -4, 26, 8, o('#9FD3FF'));
        G.ellipse(ctx, 30, -126, 10, 10, o('#7CC24A', { lw: 3 })); break;
      case 'subscription':
        G.rrect(ctx, -70, -110, 140, 96, 10, o('#1E2230'));
        G.poly(ctx, [[-14, -84], [-14, -40], [24, -62]], o('#E84B4B', { lw: 3 }));
        G.line(ctx, [[0, -14], [0, 4]], { lw: 6, seed: seed++ }); break;
      case 'gaming':
        G.rrect(ctx, -70, -60, 140, 60, 28, o('#2F3540'));
        G.ellipse(ctx, -36, -30, 10, 10, o('#9AA6C2', { lw: 3 })); G.ellipse(ctx, 30, -40, 8, 8, o('#E84B4B', { lw: 3 })); G.ellipse(ctx, 46, -24, 8, 8, o('#5FB7F0', { lw: 3 })); break;
      case 'clothes':
        G.poly(ctx, [[-50, -100], [50, -100], [56, 8], [-56, 8]], o('#E85A8A', { hatch: { color: 'rgba(0,0,0,0.12)', gap: 8 } }));
        G.line(ctx, [[-24, -100], [-20, -132], [20, -132], [24, -100]], { lw: 6, seed: seed++ });
        G.text(ctx, '%', 0, -30, { size: 50, fam: 'Bungee', weight: 400, color: '#fff', align: 'center', boil: 0.3 }); break;
      case 'burger':
        G.poly(ctx, [[-56, -40], [-50, -76], [0, -96], [50, -76], [56, -40]], o('#E0A050'));
        G.rrect(ctx, -60, -42, 120, 16, 6, o('#7CC24A', { lw: 3 })); G.rrect(ctx, -58, -28, 116, 18, 6, o('#7A4A2A', { lw: 3 })); G.rrect(ctx, -56, -12, 112, 16, 8, o('#E0A050', { lw: 3 })); break;
      case 'car':
        G.rrect(ctx, -40, -100, 80, 110, 24, o('#1E2230'));
        G.ellipse(ctx, 0, -62, 16, 16, o('#E84B4B', { lw: 3 })); G.rrect(ctx, -14, -30, 28, 14, 4, o('#9AA6C2', { lw: 3 }));
        G.ellipse(ctx, 0, -112, 14, 14, o(null, { stroke: '#C9CED6', lw: 6 })); break;
      case 'book':
        G.rrect(ctx, -50, -96, 100, 96, 6, o('#2D5BB5', { hatch: { color: 'rgba(0,0,0,0.15)', gap: 8 } }));
        G.rrect(ctx, -40, -84, 80, 14, 3, o('#F2C14E', { lw: 3 })); G.line(ctx, [[-44, -8], [44, -8]], { color: '#F4EDE0', lw: 6, seed: seed++ }); break;
      case 'dumbbell':
        G.rrect(ctx, -60, -34, 120, 14, 6, o('#9AA6C2', { lw: 4 }));
        G.rrect(ctx, -76, -58, 26, 62, 6, o('#2F3540')); G.rrect(ctx, 50, -58, 26, 62, 6, o('#2F3540')); break;
      case 'bubble':
        G.rrect(ctx, -64, -110, 128, 80, 24, o('#FFFFFF'));
        G.poly(ctx, [[-20, -32], [-36, 0], [6, -32]], o('#FFFFFF', { lw: 4 }));
        G.text(ctx, 'Hola!', 0, -58, { size: 34, fam: 'Bungee', weight: 400, color: '#2D5BB5', align: 'center', boil: 0.3 }); break;
      case 'water':
        G.rrect(ctx, -26, -120, 52, 124, 16, o('#9FD3FF', { alpha: 0.95 }));
        G.rrect(ctx, -16, -140, 32, 22, 5, o('#2D5BB5', { lw: 4 })); G.rrect(ctx, -20, -70, 40, 30, 4, o('#FFFFFF', { lw: 3 })); break;
      case 'bed':
        G.rrect(ctx, -80, -50, 160, 50, 8, o('#6E7FC2')); G.rrect(ctx, -76, -78, 50, 30, 10, o('#FFFFFF', { lw: 4 })); G.rrect(ctx, -84, -96, 12, 96, 4, o('#5E3B22', { lw: 4 })); break;
      default: // coffee
        G.poly(ctx, [[-30, -70], [30, -70], [22, 12], [-22, 12]], o('#F3EBDD'));
        G.rrect(ctx, -34, -84, 68, 16, 5, o('#5B3A22', { lw: 4 }));
        G.rrect(ctx, -26, -44, 52, 26, 4, o('#7A4A2A', { lw: 3 }));
        if (steam && k > 0.7) for (let i = 0; i < 3; i++) { const sx = -14 + i * 14, ph = t * 2 + i; G.line(ctx, [[sx, -92], [sx + 8 * Math.sin(ph), -120], [sx - 6 * Math.sin(ph + 1), -150]], { color: 'rgba(255,255,255,0.6)', lw: 4, seed: 163 + i }); }
    }
    ctx.restore();
  }
  function cityDusk(ctx, t, k = 0) {
    ctx.fillStyle = vgrad(ctx, 0, 1300, [mix('#1E2160', '#2A2E7A', k), mix('#5B3F8F', '#7A4F9F', k), mix('#E58A6E', '#F2A36E', k)]); ctx.fillRect(0, 0, W, 1320);
    ctx.save(); for (const st of S.STARS) { ctx.globalAlpha = (0.4 + 0.4 * Math.sin(t * 2 + st.ph)) * 0.8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.x * W, st.y * 700, st.r, 0, 6.283); ctx.fill(); } ctx.restore();
    glow(ctx, 760, 1150, 520, 'rgba(255,190,140,0.55)');
    // far skyline
    for (let i = 0; i < 12; i++) {
      const bw = 90 + U.hash(i, 1) * 80, bh = 260 + U.hash(i, 2) * 420, x = -40 + i * 100;
      ctx.fillStyle = mix('#3A2D6A', '#4A3A7A', U.hash(i, 3)); ctx.fillRect(x, 1320 - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,214,140,0.85)';
      for (let r = 0; r < bh / 40 - 1; r++) for (let c = 0; c < bw / 30 - 1; c++) if (U.hash(i, r, c) > 0.62) ctx.fillRect(x + 12 + c * 28, 1320 - bh + 20 + r * 40, 12, 18);
    }
    // street
    ctx.fillStyle = vgrad(ctx, 1320, H, ['#3B3550', '#1F1B2C']); ctx.fillRect(0, 1320, W, H - 1320);
    ctx.fillStyle = '#5A5070'; ctx.fillRect(0, 1320, W, 26);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,230,160,0.55)'; ctx.fillRect(40 + i * 200, 1640, 110, 14); }
    // street lamp
    G.line(ctx, [[960, 1450], [960, 820], [880, 800]], { color: '#1A1626', lw: 12, seed: 301 });
    glow(ctx, 870, 830, 220, 'rgba(255,220,150,0.5)');
    G.ellipse(ctx, 870, 820, 30, 16, { fill: '#FFE6A6', lw: 4, seed: 302 });
  }
  function pill(ctx, x, y, text, { size = 44, bg = '#14141A', fg = '#fff', alpha = 1 } = {}) {
    const w = G.measure(ctx, text, size, FONT, 800) + size * 0.9;
    ctx.save(); ctx.globalAlpha *= alpha;
    G.rrect(ctx, x - w / 2, y - size * 0.95, w, size * 1.45, size * 0.7, { fill: bg, lw: 5, seed: Math.round(x + y) });
    G.text(ctx, text, x, y, { size, fam: FONT, weight: 800, color: fg, align: 'center', boil: 0.2 });
    ctx.restore();
  }


  // ---------- What happens if…? ----------
  const N = S.stages.length;
  const stageAt = (t) => { let s = null; for (const x of S.stages) if (t >= x.start) s = x; return s; };
  const levelAt = (t) => { const s = stageAt(t); if (!s) return 0; const p = S.stages[s.i - 1]; return lerp(p ? p.level : 0, s.level, ease.outCubic(clamp((t - s.start) / 0.5))); };
  const meterAt = (t) => { const s = stageAt(t); if (!s) return 1; const p = S.stages[s.i - 1]; return lerp(p ? p.meter : 1, s.meter, ease.outCubic(clamp((t - s.start - 0.2) / 0.8))); };
  function wrap(ctx, text, size, maxW, fam = FONT, wt = 800) {
    const ws = text.split(/\s+/), lines = []; let cur = '';
    for (const w of ws) { const tr = cur ? cur + ' ' + w : w; if (G.measure(ctx, tr, size, fam, wt) > maxW && cur) { lines.push(cur); cur = w; } else cur = tr; }
    if (cur) lines.push(cur); return lines;
  }
  function background(ctx, t, lv) {
    const top = mix('#16244A', '#3A0A12', lv), midc = mix('#2B4C8C', '#8E1C22', lv), bot = mix('#0E1630', '#1A0508', lv);
    ctx.fillStyle = vgrad(ctx, 0, H, [top, midc, bot]); ctx.fillRect(0, 0, W, H);
    // pulse rings behind the character (faster when worse)
    const sp = 0.8 + lv * 2.2;
    for (let k = 0; k < 3; k++) { const ph = ((t * sp * 0.5 + k / 3) % 1); ctx.save(); ctx.globalAlpha = (1 - ph) * (0.12 + 0.15 * lv); ctx.strokeStyle = lv > 0.5 ? '#FF6B5A' : '#9FD3FF'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(CAP_X, 1100, 240 + ph * 560, 0, 6.283); ctx.stroke(); ctx.restore(); }
    ctx.save(); for (const d of S.DOTS) { ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 2 * d.v + d.ph); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(d.x * W, ((d.y - t * 0.02 * d.v) % 1 + 1) % 1 * H, d.r, 0, 6.283); ctx.fill(); } ctx.restore();
  }
  // the question, always on screen (frame 0) — shrinks to the top once the stages start
  function hook(ctx, t) {
    const k = ease.inOutCubic(clamp((t - (S.stages[0].start - 0.3)) / 0.45));
    const size = lerp(84, 50, k), maxW = S.SAFE.w - 80;
    let sz = size, lines = wrap(ctx, EP.hook, sz, maxW);
    while (lines.length > 3 && sz > 36) { sz -= 4; lines = wrap(ctx, EP.hook, sz, maxW); }
    const y0 = lerp(560, 250, k), lh = sz * 1.15;
    if (k > 0.01) { const bw = maxW + 60, bh = lines.length * lh + 40; ctx.save(); ctx.globalAlpha = 0.85 * k; G.rrect(ctx, CAP_X - bw / 2, y0 - sz - 10, bw, bh, 28, { fill: '#0B0B12', lw: 0, seed: 600 }); ctx.restore(); }
    const pop = t < 0.02 ? 1 : 1 + 0.06 * Math.max(0, U.springKick(t, 0, 5, 7));
    ctx.save(); ctx.translate(CAP_X, y0); ctx.scale(pop, pop);
    lines.forEach((l, i) => { const hi = /\d/.test(l); G.text(ctx, l, 0, i * lh, { size: sz, fam: FONT, weight: 900, color: hi ? '#FFD45A' : '#FFFFFF', align: 'center', stroke: '#0B0B12', strokeW: k > 0.5 ? 0 : 14, boil: 0.15 }); });
    ctx.restore();
    return y0 + lines.length * lh;
  }
  function progress(ctx, t, y) {
    const s = stageAt(t); if (!s) return;
    const gap = 30, w = 120, x0 = CAP_X - ((N - 1) * (w + gap)) / 2;
    for (let i = 0; i < N; i++) { const on = i <= s.i; G.rrect(ctx, x0 + i * (w + gap) - w / 2, y, w, 14, 7, { fill: on ? (i === s.i ? '#FFD45A' : '#FFFFFF') : 'rgba(255,255,255,0.25)', lw: 0, seed: 610 + i }); }
  }
  function stageLabel(ctx, t, y) {
    const s = stageAt(t); if (!s) return;
    const u = clamp((t - s.start) / 0.28), sc = ease.outBack(u, 3) * (1 + 0.04 * Math.sin(t * 6));
    const size = fitSize(ctx, s.label, 170, S.SAFE.w - 100);
    ctx.save(); ctx.translate(CAP_X, y); ctx.scale(sc, sc); ctx.rotate(-0.03 + 0.01 * s.i * (s.i % 2 ? -1 : 1));
    G.text(ctx, s.label, 0, 0, { size, fam: 'Bungee', weight: 400, color: s.level > 0.6 ? '#FF5A4A' : '#FFD45A', align: 'center', stroke: '#0B0B12', strokeW: 18, boil: 0.3 });
    ctx.restore();
  }
  function meter(ctx, t, y) {
    if (!stageAt(t) && t < S.stages[0].start - 0.2) return;
    const v = meterAt(t), w = 640, h = 46, x = CAP_X - w / 2 + 70;
    G.text(ctx, EP.meter || 'ENERGY', x - 24, y + 36, { size: 38, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'right', stroke: '#0B0B12', strokeW: 8 });
    G.rrect(ctx, x, y, w, h, 23, { fill: '#0B0B12', lw: 5, seed: 620 });
    const col = v > 0.6 ? '#5BD67A' : v > 0.3 ? '#FFC23D' : '#FF4B3E';
    const fl = v < 0.3 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 9)) : 1;
    ctx.save(); ctx.globalAlpha = fl; G.rrect(ctx, x + 6, y + 6, Math.max(20, (w - 12) * v), h - 12, 17, { fill: col, lw: 0, seed: 621 }); ctx.restore();
    G.text(ctx, Math.round(v * 100) + '%', x + w + 20, y + 36, { size: 38, fam: 'Bungee', weight: 400, color: col, align: 'left', stroke: '#0B0B12', strokeW: 8 });
  }
  // one guy who gets worse every stage
  function victim(ctx, t, lv) {
    const st = { ...LUCA };
    const sway = Math.sin(t * (1.2 + lv * 2)) * lv * 0.06;
    const closed = lv > 0.3 && lv < 0.75 && ((t * 0.9) % 1.6) < 0.5 * lv; // nodding off
    const o = { x: CAP_X, y: 1580, s: 1.3, look: 0, lookY: lv > 0.7 ? -0.6 : 0.2 };
    if (lv < 0.15) Object.assign(o, { mouth: 'smile', eyes: 'normal', brows: 'neutral' });
    else if (lv < 0.45) Object.assign(o, { mouth: 'flat', eyes: closed ? 'happy' : 'normal', brows: 'sad', headDrop: closed ? 16 : 4, armL: 1.6, armR: 1.5 });
    else if (lv < 0.75) Object.assign(o, { mouth: closed ? 'o' : 'sad', eyes: closed ? 'happy' : 'normal', brows: 'sad', sweat: true, headDrop: closed ? 26 : 10, armL: 1.7, armR: 1.4 });
    else Object.assign(o, { mouth: 'o', eyes: 'wide', brows: 'up', sweat: true, headDrop: 6, look: Math.sin(t * 3), armL: -2.2 + 0.2 * Math.sin(t * 7), armR: -0.9 + 0.2 * Math.sin(t * 6) });
    ctx.save(); ctx.translate(CAP_X, 1580); ctx.rotate(sway); ctx.translate(-CAP_X, -1580);
    person(ctx, t, o, st);
    ctx.restore();
    // eye bags once tired
    if (lv > 0.2) { const hy = 1580 - 420 * 1.3 + (o.headDrop || 0) * 1.3 + 12 * 1.3; ctx.save(); ctx.globalAlpha = clamp(lv * 1.2); for (const dx of [-38, 36]) { ctx.strokeStyle = '#6A4A8A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(CAP_X + dx * 1.3, hy + 22, 20, 0.3, Math.PI - 0.3); ctx.stroke(); } ctx.restore(); }
    // floating Zzz (tired) / things that aren't there (late stages)
    if (lv > 0.15 && lv < 0.75) for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; G.text(ctx, 'Z', CAP_X + 190 + ph * 120, 960 - ph * 260, { size: 50 + 30 * ph, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'center', alpha: 1 - ph, stroke: '#0B0B12', strokeW: 6 }); }
    if (lv >= 0.75) for (let i = 0; i < 6; i++) { const a = t * (0.6 + i * 0.13) + i, r = 300 + 60 * Math.sin(t + i); const x = CAP_X + Math.cos(a) * r, y = 1080 + Math.sin(a) * r * 0.7; ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 4 + i); G.ellipse(ctx, x, y, 34, 24, { fill: '#FFFFFF', lw: 5, seed: 640 + i }); ctx.fillStyle = '#14141A'; ctx.beginPath(); ctx.arc(x + 6 * Math.sin(t * 2 + i), y, 11, 0, 6.283); ctx.fill(); ctx.restore(); }
  }
  function captions(ctx, t) {
    const w = S.words.find((x) => x.line !== 'intro' && t >= x.t - 0.02 && t < x.hide);
    if (!w) return;
    const u = clamp((t - w.t + 0.02) / 0.14);
    const size = fitSize(ctx, w.w, 120, S.SAFE.w - 60, FONT, 900);
    ctx.save(); ctx.translate(CAP_X, 1780); ctx.scale(0.7 + 0.3 * ease.outBack(u, 3), 0.7 + 0.3 * ease.outBack(u, 3));
    G.text(ctx, w.w, 0, 0, { size, fam: FONT, weight: 900, color: w.key ? '#FFD45A' : '#FFFFFF', align: 'center', stroke: '#0B0B12', strokeW: 18, boil: 0.2 });
    ctx.restore();
  }
  function main(ctx, t) {
    const lv = levelAt(t);
    background(ctx, t, lv);
    victim(ctx, t, t >= S.outro.at ? 0.05 : lv);
    if (t >= S.outro.at) { // payoff: he sleeps it off
      const a = clamp((t - S.outro.at) / 0.4);
      G.text(ctx, 'RECOVERED', CAP_X, 520, { size: fitSize(ctx, 'RECOVERED', 150, S.SAFE.w - 100), fam: 'Bungee', weight: 400, color: '#5BD67A', align: 'center', stroke: '#0B0B12', strokeW: 18, alpha: a });
      const b = clamp((t - S.outro.at - 2.2) / 0.3);
      if (b > 0) pill(ctx, CAP_X, 700, "Don't try this 🚫", { size: 50, bg: '#FFFFFF', fg: '#14141A', alpha: b });
    } else {
      const yb = hook(ctx, t);
      if (stageAt(t)) { progress(ctx, t, yb + 6); stageLabel(ctx, t, 560); meter(ctx, t, 640); }
    }
    captions(ctx, t);
    // slam flash + shake handled by camera; red vignette pulse late
    for (const s of S.stages) { const f = 0.6 * Math.exp(-(t - s.start) * 10); if (t >= s.start && f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); } }
    if (lv > 0.6 && t < S.outro.at) { const g = ctx.createRadialGradient(CAP_X, H / 2, H * 0.3, CAP_X, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(160,0,0,${0.25 + 0.15 * Math.sin(t * 6)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  }
  const film = Shots.film([
    { at: 0, draw: main, cam: Shots.combine(Shots.push(1.0, 1.05), ...S.stages.map((s) => Shots.shake(10 + 14 * s.level, s.start, 7))) },
  ]);
  Studio.film({ draw(ctx, t) { film(ctx, t); }, post: { paper: 0.1, vignette: 0.3, grain: 0.05 } });
})();
