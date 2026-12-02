// THE FILM — "Would You Rather?". Every frame is a pure function of t.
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


  // ---------- Would You Rather ----------
  const A_COL = ['#FF6B4A', '#E8344E'], B_COL = ['#3FA9F5', '#2D5BB5'];
  const theme = EP.palette || {};
  function wrap(ctx, text, size, maxW) {
    const words = text.split(/\s+/), lines = [];
    let cur = '';
    for (const w of words) { const tryS = cur ? cur + ' ' + w : w; if (G.measure(ctx, tryS, size, FONT, 800) > maxW && cur) { lines.push(cur); cur = w; } else cur = tryS; }
    if (cur) lines.push(cur);
    return lines;
  }
  function fitWrap(ctx, text, maxW, maxLines, size = 86) {
    let lines = wrap(ctx, text, size, maxW);
    while ((lines.length > maxLines || lines.some((l) => G.measure(ctx, l, size, FONT, 800) > maxW)) && size > 40) { size -= 4; lines = wrap(ctx, text, size, maxW); }
    return { lines, size };
  }
  function card(ctx, t, text, label, cx, cy, cols, popT, chosen) {
    const u = t < popT ? 0 : ease.outBack(clamp((t - popT) / 0.3), 2.2);
    if (u <= 0) return;
    const w = 700, h = 330;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(u * (1 + 0.05 * chosen), u * (1 + 0.05 * chosen)); ctx.rotate((label === 'A' ? -1 : 1) * 0.02);
    if (chosen > 0) { ctx.save(); ctx.shadowColor = '#FFE08A'; ctx.shadowBlur = 50 * chosen; G.rrect(ctx, -w / 2, -h / 2, w, h, 40, { fill: '#FFE08A', lw: 0, seed: 1 }); ctx.restore(); }
    G.rrect(ctx, -w / 2, -h / 2, w, h, 40, { fill: '#FFFFFF', lw: 8, seed: label === 'A' ? 501 : 502 });
    const { lines, size } = fitWrap(ctx, text, w - 200, 3, 80);
    const lh = size * 1.12, y0 = -((lines.length - 1) * lh) / 2 + size * 0.36;
    lines.forEach((l, i) => G.text(ctx, l, 60, y0 + i * lh, { size, fam: FONT, weight: 800, color: '#14141A', align: 'center', boil: 0.2 }));
    G.ellipse(ctx, -w / 2 + 90, 0, 62, 62, { fill: cols[1], lw: 7, seed: label === 'A' ? 503 : 504 });
    G.text(ctx, label, -w / 2 + 90, 30, { size: 84, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'center', boil: 0.2 });
    ctx.restore();
  }
  function panelBg(ctx, t, y0, h, cols, seed) {
    ctx.fillStyle = vgrad(ctx, y0, y0 + h, cols); ctx.fillRect(0, y0, W, h);
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 14; i++) { const x = (U.hash(i, seed) * W + t * 40 * (i % 2 ? 1 : -1)) % (W + 200) - 100, y = y0 + U.hash(i, seed + 1) * h; ctx.beginPath(); ctx.arc(x, y, 20 + U.hash(i, seed + 2) * 60, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  function roundShot(ctx, t, s) {
    const r = S.rounds[s.idx];
    panelBg(ctx, t, 0, 960, A_COL, 10); panelBg(ctx, t, 960, 960, B_COL, 20);
    const revealed = t >= r.reveal;
    const k = revealed ? ease.outCubic(clamp((t - r.reveal) / 0.3)) : 0;
    const lucaSide = r.lucaPicks, marcoSide = lucaSide === 'A' ? 'B' : 'A';
    // round badge
    pill(ctx, CAP_X, 300, 'ROUND ' + (r.i + 1) + '/3', { size: 40, bg: '#14141A' });
    card(ctx, t, r.a, 'A', 600, 560, A_COL, r.aPop, revealed ? k : 0);
    card(ctx, t, r.b, 'B', 600, 1240, B_COL, r.bPop, revealed ? k : 0);
    // characters: Luca bottom-left of A, Marco bottom-left of B; they jump to their side on the reveal
    const pose = (who, side) => {
      const inA = side === 'A';
      const o = { x: 125, y: inA ? 930 : 1490, s: 0.5, look: 0.7, mouth: 'smile', eyes: 'normal' };
      if (t < r.reveal) { o.y = who === 'luca' ? 930 : 1490; o.mouth = t >= r.count[0] ? 'o' : 'smile'; o.eyes = t >= r.count[0] ? 'wide' : 'normal'; o.sy = 1 + (t >= r.count[0] ? 0.03 * Math.sin(t * 30) : 0); }
      else { const hop = 50 * Math.max(0, Math.sin(Math.PI * clamp((t - r.reveal) / 0.4))); o.y -= hop; o.mouth = 'grin'; o.eyes = 'happy'; o.armR = -1.2; o.armL = -2.0; }
      return o;
    };
    const lucaY = t < r.reveal ? 'A' : lucaSide, marcoY = t < r.reveal ? 'B' : marcoSide;
    person(ctx, t, pose('luca', lucaY), LUCA);
    person(ctx, t, pose('marco', marcoY), MARCO);
    if (revealed) {
      G.text(ctx, 'LUCA', 125, (lucaSide === 'A' ? 930 : 1490) - 290, { size: 34, fam: 'Bungee', weight: 400, color: '#fff', stroke: '#111', strokeW: 6, align: 'center', alpha: k });
      G.text(ctx, 'MARCO', 125, (marcoSide === 'A' ? 930 : 1490) - 290, { size: 34, fam: 'Bungee', weight: 400, color: '#fff', stroke: '#111', strokeW: 6, align: 'center', alpha: k });
    }
    // the OR badge + countdown
    const ci = r.count.filter((c) => t >= c).length;
    const counting = ci > 0 && !revealed;
    const tick = counting ? Math.max(0, U.springKick(t, r.count[ci - 1], 6, 8)) : 0;
    ctx.save(); ctx.translate(CAP_X, 960); ctx.scale(1 + tick * 0.25, 1 + tick * 0.25);
    G.ellipse(ctx, 0, 0, 92, 92, { fill: counting ? '#FFD45A' : '#14141A', lw: 8, seed: 520 });
    G.text(ctx, counting ? String(4 - ci) : 'OR', 0, counting ? 34 : 22, { size: counting ? 100 : 64, fam: 'Bungee', weight: 400, color: counting ? '#14141A' : '#FFFFFF', align: 'center', boil: 0.2 });
    ctx.restore();
    if (t >= r.reveal) { const f = 0.8 * Math.exp(-(t - r.reveal) * 12); if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); } }
  }
  function titleShot(ctx, t, s) {
    panelBg(ctx, t, 0, 960, A_COL, 10); panelBg(ctx, t, 960, 960, B_COL, 20);
    const u = ease.outBack(clamp(t / 0.25), 2.5);
    ctx.save(); ctx.translate(CAP_X, 820); ctx.scale(u, u); ctx.rotate(-0.04);
    G.rrect(ctx, -420, -150, 840, 300, 40, { fill: '#14141A', lw: 8, seed: 530 });
    G.text(ctx, 'WOULD YOU', 0, -20, { size: 96, fam: 'Bungee', weight: 400, color: '#FFFFFF', align: 'center', boil: 0.3 });
    G.text(ctx, 'RATHER?', 0, 100, { size: 120, fam: 'Bungee', weight: 400, color: '#FFD45A', align: 'center', boil: 0.3 });
    ctx.restore();
    if (EP.theme) pill(ctx, CAP_X, 1040, EP.theme.toUpperCase() + ' EDITION', { size: 46, bg: '#FFFFFF', fg: '#14141A', alpha: clamp((t - 0.4) / 0.2) });
    person(ctx, t, { x: 260, y: 1500, s: 0.8, eyes: 'wide', mouth: 'o', brows: 'up', look: 0.5, lookY: -1 }, LUCA);
    person(ctx, t, { x: 820, y: 1500, s: 0.8, eyes: 'wide', mouth: 'o', brows: 'up', look: -0.5, lookY: -1 }, MARCO);
  }
  function outroShot(ctx, t, s) {
    cityDusk(ctx, t, 0.4);
    person(ctx, t, { x: 300, y: 1450, s: 1.0, mouth: 'grin', eyes: 'happy', armR: -0.3 }, LUCA);
    person(ctx, t, { x: 780, y: 1450, s: 1.0, mouth: 'grin', eyes: 'happy', armL: -2.8 }, MARCO);
    const u = ease.outBack(clamp((t - S.outro.at) / 0.35), 2.2);
    ctx.save(); ctx.translate(CAP_X, 560); ctx.scale(u, u);
    G.text(ctx, 'COMMENT', 0, -60, { size: 100, fam: FONT, weight: 800, color: '#FFFFFF', align: 'center', stroke: '#111', strokeW: 14, boil: 0.2 });
    G.text(ctx, 'A or B ×3', 0, 70, { size: 110, fam: FONT, weight: 800, color: '#FFD45A', align: 'center', stroke: '#111', strokeW: 14, boil: 0.2 });
    ctx.restore();
    const a = clamp((t - S.outro.at - 1.0) / 0.4);
    if (a > 0) pill(ctx, CAP_X, 760, 'Follow for part 2', { size: 44, bg: '#FFFFFF', fg: '#14141A', alpha: a });
  }

  const film = Shots.film([
    { at: 0, draw: titleShot, cam: Shots.combine(Shots.push(1.0, 1.06), Shots.shake(18, 0, 6)) },
    ...S.rounds.map((r, i) => ({ at: r.start, draw: (ctx, t, s) => roundShot(ctx, t, { ...s, idx: i }), in: { type: 'whip', dir: i % 2 ? 'right' : 'left', dur: 0.3 }, cam: Shots.combine(Shots.handheld(3), Shots.shake(12, r.reveal, 7)) })),
    { at: S.shot.end, draw: outroShot, in: { type: 'whip', dir: 'up', dur: 0.3 }, cam: Shots.push(1.0, 1.04) },
  ]);

  // captions only for the intro and the outro (the cards carry the rounds)
  function captions(ctx, t) {
    const w = S.words.find((x) => x.line === 'outro' && t >= x.t - 0.02 && t < x.hide);
    if (!w) return;
    const u = clamp((t - w.t + 0.02) / 0.16);
    const size = fitSize(ctx, w.w, 116, S.SAFE.w - 60, FONT, 800);
    ctx.save(); ctx.translate(CAP_X, w.line === 'intro' ? 1300 : 1250); ctx.scale(0.7 + 0.3 * ease.outBack(u, 3), 0.7 + 0.3 * ease.outBack(u, 3));
    G.text(ctx, w.w, 0, 0, { size, fam: FONT, weight: 800, color: w.key ? '#FFD45A' : '#FFFFFF', align: 'center', stroke: '#111', strokeW: 16, boil: 0.2 });
    ctx.restore();
  }

  Studio.film({ draw(ctx, t) { film(ctx, t); captions(ctx, t); }, post: { paper: 0.12, vignette: 0.28, grain: 0.04 } });
})();
