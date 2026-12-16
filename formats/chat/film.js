// THE FILM — "Chat Story". Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, Data = globalThis.Data, Shots = globalThis.Shots;
  const { BEAT, ev, clock, EP } = S;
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
  function pill(ctx, x, y, text, { size = 44, bg = '#14141A', fg = '#fff', alpha = 1 } = {}) {
    const w = G.measure(ctx, text, size, FONT, 800) + size * 0.9;
    ctx.save(); ctx.globalAlpha *= alpha;
    G.rrect(ctx, x - w / 2, y - size * 0.95, w, size * 1.45, size * 0.7, { fill: bg, lw: 5, seed: Math.round(x + y) });
    G.text(ctx, text, x, y, { size, fam: FONT, weight: 800, color: fg, align: 'center', boil: 0.2 });
    ctx.restore();
  }


  // ---------- chat ----------
  const PAL = EP.palette || ['#1B1440', '#3B2A7A', '#7A4FC2'];
  const X0 = 40, X1 = 940, TOP = 470, BOTTOM = 1470; // the conversation area (inside the platform-safe box)
  const SIZE = 44, LH = 54, PADX = 30, PADY = 22, MAXW = 600, GAP = 22;
  const wrap = (ctx, text, size, maxW) => {
    const out = []; let cur = '';
    for (const w of text.split(/\s+/)) { const tr = cur ? cur + ' ' + w : w; if (G.measure(ctx, tr, size, FONT, 600) > maxW && cur) { out.push(cur); cur = w; } else cur = tr; }
    if (cur) out.push(cur); return out;
  };
  let layout = null;
  const getLayout = (ctx) => {
    if (layout) return layout;
    let y = 0;
    layout = S.msgs.map((mm) => {
      const size = mm.twist ? SIZE * 1.15 : SIZE;
      const lines = wrap(ctx, mm.text, size, MAXW);
      const tw = Math.max(...lines.map((l) => G.measure(ctx, l, size, FONT, 600)));
      const h = lines.length * LH * (size / SIZE) + PADY * 2, w = tw + PADX * 2;
      const r = { ...mm, lines, size, w, h, y };
      y += h + GAP;
      return r;
    });
    return layout;
  };
  function typingH() { return 90; }
  function scrollAt(t, L) {
    // keep the newest visible message (or typing bubble) above BOTTOM
    let need = 0;
    for (const b of L) {
      const visible = t >= b.t || (b.typingFrom !== null && t >= b.typingFrom);
      if (!visible) break;
      const bottom = b.y + (t >= b.t ? b.h : typingH());
      need = Math.max(need, bottom - (BOTTOM - TOP));
    }
    return need;
  }
  let scrollMemo = { t: -1, v: 0 };
  function smoothScroll(t, L) { // ease toward the target (pure: integrate from the target over a short window)
    const a = scrollAt(Math.max(0, t - 0.25), L), b = scrollAt(t, L);
    return lerp(a, b, ease.outCubic(0.6));
  }
  function bubble(ctx, t, b, y) {
    const me = b.who === 'me';
    const p = ease.outBack(clamp((t - b.t) / 0.25), 2.2);
    if (p <= 0) return;
    const x = me ? X1 - b.w : X0 + 96;
    ctx.save(); ctx.translate(me ? x + b.w : x, y + b.h); ctx.scale(p, p); ctx.translate(me ? -b.w : 0, -b.h);
    if (b.twist) { const k = Math.max(0, U.springKick(t, b.t, 5, 6)); ctx.translate(b.w / 2, b.h / 2); ctx.scale(1 + 0.08 * k, 1 + 0.08 * k); ctx.translate(-b.w / 2, -b.h / 2); }
    ctx.fillStyle = me ? '#2F7CF6' : '#ECECF1';
    ctx.beginPath(); ctx.roundRect(0, 0, b.w, b.h, 34); ctx.fill();
    // tail
    ctx.beginPath(); if (me) { ctx.moveTo(b.w - 18, b.h - 6); ctx.quadraticCurveTo(b.w + 10, b.h + 4, b.w + 14, b.h - 2); ctx.quadraticCurveTo(b.w - 2, b.h - 14, b.w - 4, b.h - 30); } else { ctx.moveTo(18, b.h - 6); ctx.quadraticCurveTo(-10, b.h + 4, -14, b.h - 2); ctx.quadraticCurveTo(2, b.h - 14, 4, b.h - 30); } ctx.fill();
    b.lines.forEach((l, i) => G.text(ctx, l, PADX, PADY + (i + 0.78) * LH * (b.size / SIZE), { size: b.size, fam: FONT, weight: 600, color: me ? '#FFFFFF' : '#14141A', boil: 0 }));
    ctx.restore();
  }
  function typing(ctx, t, y) {
    const x = X0 + 96;
    ctx.fillStyle = '#ECECF1'; ctx.beginPath(); ctx.roundRect(x, y, 150, 76, 38); ctx.fill();
    for (let k = 0; k < 3; k++) { ctx.fillStyle = '#9A9AA6'; ctx.beginPath(); ctx.arc(x + 42 + k * 33, y + 38 - Math.abs(Math.sin(t * 9 + k)) * 8, 10, 0, 6.283); ctx.fill(); }
  }
  function avatar(ctx, t, x, y, k, st, o = {}) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, 38 * k, 0, 6.283); ctx.fillStyle = st.body; ctx.fill(); ctx.clip();
    person(ctx, t, { x, y: y + 10 * k + 420 * 0.3 * k, s: 0.3 * k, ...o }, st);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, 38 * k, 0, 6.283); ctx.lineWidth = 4; ctx.strokeStyle = '#14141A'; ctx.stroke();
  }
  function background(ctx, t) {
    const twisted = t >= S.ev.twist;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, twisted ? '#3A0F1E' : PAL[0]); g.addColorStop(0.55, twisted ? '#8A1F3A' : PAL[1]); g.addColorStop(1, twisted ? '#E2554A' : PAL[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.1; ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 12; i++) { const x = (U.hash(i, 3) * W + t * 25 * (i % 2 ? 1 : -1)) % (W + 300) - 150, y = U.hash(i, 4) * H; ctx.beginPath(); ctx.arc(x, y, 40 + U.hash(i, 5) * 120, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  function hook(ctx, t) {
    // the hook is on screen from the very first frame (Reels autoplay muted)
    let hs = 70, lines = wrap(ctx, EP.hook, hs, 860);
    while (lines.length > 2 && hs > 40) { hs -= 4; lines = wrap(ctx, EP.hook, hs, 860); } // never cut the hook
    const u = ease.outBack(clamp(t / 0.25), 2);
    ctx.save(); ctx.translate(CAP_X, 300); ctx.scale(0.85 + 0.15 * u, 0.85 + 0.15 * u);
    lines.forEach((l, i) => G.text(ctx, l, 0, i * hs * 1.15 - (lines.length > 1 ? hs * 0.57 : 0) + 24, { size: hs, fam: FONT, weight: 800, color: i === lines.length - 1 ? '#FFD45A' : '#FFFFFF', align: 'center', stroke: '#111', strokeW: 14, boil: 0.2 }));
    ctx.restore();
  }
  function chatPanel(ctx, t) {
    const L = getLayout(ctx);
    // card
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 40; ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.roundRect(X0 - 20, 380, X1 - X0 + 40, BOTTOM - 380 + 30, 44); ctx.fill(); ctx.restore();
    // header: Marco's contact
    avatar(ctx, t, X0 + 50, 425, 1, MARCO, { look: 0.2 });
    G.text(ctx, EP.contact || 'Marco', X0 + 110, 418, { size: 38, fam: FONT, weight: 800, color: '#14141A', boil: 0 });
    const typingNow = S.msgs.some((b) => b.typingFrom !== null && t >= b.typingFrom && t < b.t);
    G.decor(() => G.text(ctx, typingNow ? 'typing…' : 'online', X0 + 110, 452, { size: 26, fam: FONT, weight: 600, color: typingNow ? '#2F7CF6' : '#8A8A96', boil: 0 }));
    ctx.fillStyle = '#E4E4EA'; ctx.fillRect(X0 - 20, 470, X1 - X0 + 40, 3);
    // messages
    const sy = smoothScroll(t, L);
    ctx.save(); ctx.beginPath(); ctx.rect(X0 - 20, TOP + 4, X1 - X0 + 40, BOTTOM - TOP + 20); ctx.clip();
    for (const b of L) {
      const y = TOP + 20 + b.y - sy;
      if (b.typingFrom !== null && t >= b.typingFrom && t < b.t) typing(ctx, t, y);
      if (t >= b.t) {
        if (b.who === 'them' && (b.i === L.length - 1 || L[b.i + 1].who !== 'them')) avatar(ctx, t, X0 + 40, y + b.h - 36, 0.8, MARCO, { eyes: b.twist ? 'happy' : 'normal', mouth: b.twist ? 'grin' : 'smile' });
        bubble(ctx, t, b, y);
      }
    }
    ctx.restore();
  }
  function reaction(ctx, t) {
    if (t < S.ev.twist) return;
    const u = ease.outBack(clamp((t - S.ev.twist - 0.15) / 0.4), 2);
    person(ctx, t, { x: 880, y: 2100 - 300 * u, s: 0.75, eyes: 'wide', mouth: 'o', brows: 'up', look: -0.6, lookY: -0.6, sweat: true, armR: -0.4 }, LUCA);
  }
  function ending(ctx, t) {
    if (t < S.ev.end) return;
    const u = ease.outBack(clamp((t - S.ev.end) / 0.35), 2.2);
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.62 * clamp((t - S.ev.end) / 0.3)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.translate(CAP_X, 900); ctx.scale(u, u);
    const lines = wrap(ctx, EP.outro || 'What would you reply? 👇', 84, 860);
    lines.forEach((l, i) => G.text(ctx, l, 0, i * 100 - (lines.length - 1) * 50, { size: 84, fam: FONT, weight: 800, color: i === lines.length - 1 ? '#FFD45A' : '#FFFFFF', align: 'center', stroke: '#111', strokeW: 14, boil: 0.2 }));
    ctx.restore();
  }

  Studio.film({
    draw(ctx, t) {
      const shake = t >= S.ev.twist ? 18 * Math.exp(-(t - S.ev.twist) * 6) : 0;
      ctx.save(); ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      background(ctx, t);
      chatPanel(ctx, t);
      reaction(ctx, t);
      ctx.restore();
      const flash = t >= S.ev.twist ? 0.7 * Math.exp(-(t - S.ev.twist) * 12) : 0;
      if (flash > 0.01) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); }
      hook(ctx, t);
      ending(ctx, t);
    },
    post: { paper: 0.08, vignette: 0.25, grain: 0.03 },
  });
})();
