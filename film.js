// THE FILM — "Luca vs Marco". Seven shots, every frame a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, Data = globalThis.Data, Shots = globalThis.Shots;
  const { BEAT, ev, shot, clock, EP } = S;
  const L = EP.labels;
  const MP = EP.marcoPrice || L.PRICE; // what Marco 'pays' in the shop scene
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
  const talkMouth = (t, who) => { const w = S.words.find((x) => x.who === who && t >= x.t && t < x.end + 0.05); return w ? (Math.sin(t * 28) > 0 ? 'o' : 'grin') : null; };

  // ---------- backgrounds ----------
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
  function cafe(ctx, t) {
    ctx.fillStyle = vgrad(ctx, 0, 1400, EP.shop.wall); ctx.fillRect(0, 0, W, 1400);
    // window with a morning street
    G.rrect(ctx, 60, 300, 400, 520, 10, { fill: '#9FD0F0', lw: 8, seed: 310 });
    ctx.fillStyle = '#7FB0D8'; ctx.fillRect(70, 600, 380, 210);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#E8B66A', '#D97A5A', '#F2D39A', '#B9806A'][i]; ctx.fillRect(80 + i * 95, 520 - i * 20, 80, 290 + i * 20); }
    G.line(ctx, [[260, 300], [260, 820]], { lw: 8, seed: 311, color: '#3A2416' }); G.line(ctx, [[60, 560], [460, 560]], { lw: 8, seed: 312, color: '#3A2416' });
    // menu board
    G.rrect(ctx, 540, 280, 440, 330, 12, { fill: '#232A2A', lw: 8, seed: 313 });
    G.decor(() => { G.text(ctx, EP.shop.title, 760, 350, { size: 46, fam: 'Bungee', weight: 400, color: '#F6E6C8', align: 'center' }); EP.shop.items.slice(0, 3).forEach((it, i) => G.text(ctx, it, 580, 430 + i * 64, { size: 40, fam: 'Caveat', color: '#F6E6C8' })); });
    G.text(ctx, MP, 930, 560, { size: fitSize(ctx, MP, 54, 150), fam: 'Bungee', weight: 400, color: '#F2C14E', align: 'right' });
    // hanging lamps
    for (const x of [300, 780]) { G.line(ctx, [[x, 0], [x, 160]], { lw: 4, seed: 314 + x, color: '#2A1A10' }); glow(ctx, x, 200, 260, 'rgba(255,210,140,0.45)'); G.poly(ctx, [[x - 60, 200], [x - 30, 150], [x + 30, 150], [x + 60, 200]], { fill: '#2F4F45', lw: 5, seed: 316 + x }); }
    // counter
    G.rrect(ctx, -20, 1060, W + 40, 60, 6, { fill: '#5B3A22', lw: 6, seed: 320 });
    ctx.fillStyle = vgrad(ctx, 1120, 1500, ['#8A5A34', '#5E3B22']); ctx.fillRect(0, 1120, W, 380);
    for (let x = 60; x < W; x += 140) G.line(ctx, [[x, 1130], [x, 1490]], { lw: 3, seed: 321 + x, color: 'rgba(30,15,5,0.5)' });
    if (EP.item === 'coffee') {
      // espresso machine
      G.rrect(ctx, 120, 860, 300, 200, 18, { fill: '#C9CED6', lw: 6, seed: 330, hatch: { color: 'rgba(0,0,0,0.15)', gap: 8 } });
      G.rrect(ctx, 170, 1000, 60, 40, 6, { fill: '#3A3A44', lw: 4, seed: 331 }); G.rrect(ctx, 310, 1000, 60, 40, 6, { fill: '#3A3A44', lw: 4, seed: 332 });
      for (let i = 0; i < 2; i++) { const x = 200 + i * 140, ph = t * 2 + i; G.line(ctx, [[x, 860], [x + 10 * Math.sin(ph), 820], [x - 8 * Math.sin(ph + 1), 780]], { color: 'rgba(255,255,255,0.55)', lw: 5, seed: 333 + i }); }
    } else {
      // a display of the product on the counter
      G.rrect(ctx, 90, 880, 360, 180, 14, { fill: 'rgba(255,255,255,0.18)', lw: 5, seed: 330 });
      for (let i = 0; i < 3; i++) item(ctx, t, EP.item, 150 + i * 120, 1050, 0.8, 600 + i * 20);
    }
    ctx.fillStyle = vgrad(ctx, 1500, H, ['#6E4A30', '#3E2818']); ctx.fillRect(0, 1500, W, H - 1500);
  }
  function till(ctx, t) {
    const x = 800, y = 1060;
    const pop = t >= ev.pay ? Math.max(0, U.springKick(t, ev.pay, 5, 7)) : 0;
    const open = t >= ev.pay ? clamp((t - ev.pay) / 0.12) : 0;
    G.rrect(ctx, x - 110, y - 40 + open * 26, 220, 40, 6, { fill: '#7A7F8A', lw: 5, seed: 340 }); // drawer
    G.rrect(ctx, x - 120, y - 170, 240, 140, 14, { fill: '#2F3540', lw: 6, seed: 341 });
    G.rrect(ctx, x - 80, y - 150, 160, 60, 8, { fill: t >= ev.pay ? '#8CF0B0' : '#3E6E58', lw: 4, seed: 342 });
    G.text(ctx, t >= ev.pay ? MP : (S.COUNT ? '0' : '$0'), x, y - 104, { size: fitSize(ctx, t >= ev.pay ? MP : '$0', 38, 150), fam: 'Bungee', weight: 400, color: '#10241A', align: 'center', boil: 0.2 });
    if (t >= ev.pay && t < ev.pay + 0.8) { ctx.save(); ctx.globalAlpha = 1 - (t - ev.pay) / 0.8; G.text(ctx, '-' + MP, x + 40, y - 200 - 120 * (t - ev.pay), { size: 64 + 20 * pop, fam: 'Bungee', weight: 400, color: '#FF6B5A', stroke: '#2A0A0A', strokeW: 6, align: 'center' }); ctx.restore(); }
  }
  function bedroom(ctx, t, y0 = 0, h = H) {
    ctx.fillStyle = vgrad(ctx, y0, y0 + h, ['#1C2452', '#2D3E73', '#3B4F8A']); ctx.fillRect(0, y0, W, h);
  }
  function homeScene(ctx, t) {
    bedroom(ctx, t);
    // window with moon and city
    G.rrect(ctx, 80, 300, 420, 520, 10, { fill: '#121A44', lw: 8, seed: 350 });
    ctx.save(); ctx.beginPath(); ctx.rect(88, 308, 404, 504); ctx.clip();
    for (const st of S.STARS.slice(0, 40)) { ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(88 + st.x * 404, 308 + st.y * 400, st.r * 0.8, 0, 6.283); ctx.fill(); }
    ctx.fillStyle = '#FFF4D2'; ctx.beginPath(); ctx.arc(390, 410, 46, 0, 6.283); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.fillStyle = '#26306A'; const bh = 120 + U.hash(i, 9) * 160; ctx.fillRect(88 + i * 85, 812 - bh, 75, bh); }
    ctx.restore();
    G.line(ctx, [[290, 300], [290, 820]], { lw: 8, seed: 351, color: '#0B1030' }); G.line(ctx, [[80, 560], [500, 560]], { lw: 8, seed: 352, color: '#0B1030' });
    // poster
    G.rrect(ctx, 640, 330, 300, 220, 6, { fill: '#E8D9BC', lw: 5, seed: 353 });
    G.decor(() => G.text(ctx, 'GOAL: FREEDOM', 790, 450, { size: 30, fam: 'Bungee', weight: 400, color: '#2D3E73', align: 'center' }));
    // desk + lamp glow
    glow(ctx, 860, 900, 360, 'rgba(255,214,140,0.5)');
    G.rrect(ctx, 520, 1180, 560, 40, 6, { fill: '#8A5A34', lw: 6, seed: 354 });
    G.rrect(ctx, 560, 1220, 30, 260, 4, { fill: '#5E3B22', lw: 5, seed: 355 }); G.rrect(ctx, 1010, 1220, 30, 260, 4, { fill: '#5E3B22', lw: 5, seed: 356 });
    G.line(ctx, [[960, 1180], [960, 980], [880, 930]], { color: '#1A1626', lw: 10, seed: 357 });
    G.poly(ctx, [[840, 960], [880, 900], [930, 930], [900, 990]], { fill: '#F2C14E', lw: 5, seed: 358 });
    ctx.fillStyle = vgrad(ctx, 1480, H, ['#5E4A6E', '#2E2440']); ctx.fillRect(0, 1480, W, H - 1480);
  }
  function jar(ctx, t, x, y, w, h, fill, label = EP.jarLabel || 'FUTURE') {
    G.rrect(ctx, x - w / 2, y - h, w, h, w * 0.16, { fill: 'rgba(170,210,235,0.28)', lw: 5, seed: 80, stroke: '#CFE6F5' });
    const ch = (h - 24) * clamp(fill);
    if (ch > 1) {
      ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2 + 7, y - 10 - ch, w - 14, ch); ctx.clip();
      const cw = w / 7.5;
      for (let r = 0; r * cw * 0.62 < ch + 20; r++) for (let c = 0; c < 8; c++) {
        const cx = x - w / 2 + cw * 0.8 + c * cw + (r % 2) * cw * 0.5, cy = y - 16 - r * cw * 0.62;
        if (EP.lucaItem) { if (c < 4 && r % 2 === 0) item(ctx, t, EP.lucaItem, x - w / 2 + w * 0.17 + c * w * 0.22, cy + cw * 0.3, w / 520, 700 + r * 8 + c, false); continue; }
        ctx.fillStyle = (r + c) % 3 ? '#E9B949' : '#F6D77A'; ctx.strokeStyle = '#8A5A10'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(cx, cy, cw * 0.5, cw * 0.28, 0, 0, 6.283); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - w / 2 + 20, y - h + 40); ctx.lineTo(x - w / 2 + 20, y - 40); ctx.stroke(); ctx.restore();
    G.rrect(ctx, x - w / 2 + 10, y - h - 24, w - 20, 28, 8, { fill: '#B8862E', lw: 5, seed: 81 });
    G.rrect(ctx, x - w * 0.2, y - h - 20, w * 0.4, 9, 4, { fill: '#2A1A08', lw: 2, seed: 82 });
    G.decor(() => G.text(ctx, label, x, y - h * 0.5, { size: Math.round(w * 0.17), fam: 'Bungee', weight: 400, color: 'rgba(255,255,255,0.75)', align: 'center', boil: 0.2 }));
  }
  function coinArc(ctx, t, tLand, from, to, dur = 0.38, r = 18) {
    const a = (t - (tLand - dur)) / dur;
    if (a < 0 || a >= 1) return;
    const px = lerp(from[0], to[0], a), py = lerp(from[1], to[1], a) - 170 * 4 * a * (1 - a);
    ctx.save(); ctx.translate(px, py);
    if (EP.lucaItem) { ctx.rotate(a * 6); item(ctx, t, EP.lucaItem, 0, r, r / 45, 90, false); } else { ctx.scale(Math.cos(a * 12), 1); G.ellipse(ctx, 0, 0, r, r, { fill: '#F2C14E', lw: 4, seed: 90 }); }
    ctx.restore();
  }
  function pill(ctx, x, y, text, { size = 44, bg = '#14141A', fg = '#fff', alpha = 1 } = {}) {
    const w = G.measure(ctx, text, size, FONT, 800) + size * 0.9;
    ctx.save(); ctx.globalAlpha *= alpha;
    G.rrect(ctx, x - w / 2, y - size * 0.95, w, size * 1.45, size * 0.7, { fill: bg, lw: 5, seed: Math.round(x + y) });
    G.text(ctx, text, x, y, { size, fam: FONT, weight: 800, color: fg, align: 'center', boil: 0.2 });
    ctx.restore();
  }

  // ---------- shots ----------
  function duo(ctx, t, s) {
    cityDusk(ctx, t);
    const after = t >= ev.bigNumber;
    const luca = { x: 330, y: 1450, s: 1.1, look: 0.4, lookY: 0, mouth: 'smile', armR: 1.3, armL: 1.9 };
    const marco = { x: 770, y: 1450, s: 1.1, look: -0.4, lookY: 0, mouth: 'smile', armR: 1.3, armL: 1.9 };
    if (t < 1.6) { luca.armR = -0.4 + 0.25 * Math.sin(t * 9); marco.armL = -2.7 + 0.25 * Math.sin(t * 9 + 1); } // a wave hello
    if (after) { marco.eyes = 'wide'; marco.mouth = 'o'; marco.look = -0.9; marco.lookY = -1; marco.brows = 'up'; luca.mouth = 'grin'; luca.look = 0; luca.lookY = -1; luca.brows = 'up'; }
    person(ctx, t, luca, LUCA); person(ctx, t, marco, MARCO);
    // same salary tags
    if (t >= 1.6 && t < ev.bigNumber) { const a = clamp((t - 1.6) / 0.25); pill(ctx, 330, 760, EP.salary, { size: 40, alpha: a }); pill(ctx, 770, 760, EP.salary, { size: 40, alpha: a }); }
    if (t >= ev.bigNumber - 0.14) {
      const u = clamp((t - (ev.bigNumber - 0.14)) / 0.14), y = lerp(-200, 560, ease.inQuad(u));
      const sq = after ? Math.max(0, U.springKick(t, ev.bigNumber, 4, 6)) : 0;
      ctx.save(); ctx.translate(330, y); ctx.scale(1 + sq * 0.12, 1 - sq * 0.1);
      G.rrect(ctx, -230, -95, 460, 150, 20, { fill: '#164F4A', lw: 7, seed: 360, hatch: { color: 'rgba(0,0,0,0.2)', gap: 8 } });
      ctx.save(); ctx.shadowColor = '#FFD877'; ctx.shadowBlur = 30; G.text(ctx, L.Y30, 0, 18, { size: fitSize(ctx, L.Y30, 96, 420), fam: 'Bungee', weight: 400, color: '#F2C14E', align: 'center', stroke: '#5A3A10', strokeW: 6, boil: 0.3 }); ctx.restore();
      ctx.restore();
      if (after) G.text(ctx, '?', 840, 880, { size: 140, fam: 'Bungee', weight: 400, color: '#fff', stroke: '#111', strokeW: 10, align: 'center', alpha: clamp((t - ev.bigNumber - 0.2) / 0.2) });
    }
  }
  function cafeShot(ctx, t, s) {
    cafe(ctx, t);
    const paid = t >= ev.pay;
    const o = { x: 420, y: 1500, s: 1.1, look: paid ? -0.3 : 0.7, lookY: paid ? 0 : -0.3, mouth: paid ? 'grin' : 'smile', eyes: paid ? 'happy' : 'normal', armR: paid ? 1.3 : lerp(1.3, -0.15, ease.outCubic(clamp((t - shot.cafe - 0.3) / 0.5))), armL: paid ? -2.4 : 1.9, cup: paid, coinInHand: !paid };
    till(ctx, t);
    person(ctx, t, o, MARCO);
    pill(ctx, 420, 360 + 0 * t, 'MARCO', { size: 48, bg: MARCO.body });
  }
  function homeShot(ctx, t, s) {
    homeScene(ctx, t);
    const done = t >= ev.invest;
    jar(ctx, t, 780, 1180, 170, 220, done ? 0.06 : 0.02);
    const wind = clamp((t - (ev.invest - 0.9)) / 0.5);
    const o = { x: 360, y: 1500, s: 1.1, look: 0.8, lookY: 0.2, mouth: done ? 'grin' : 'flat', brows: 'determined', eyes: done ? 'happy' : 'normal', armR: done ? lerp(-0.35, 1.3, clamp((t - ev.invest) / 0.6)) : lerp(1.3, lerp(0.9, -0.35, clamp((t - (ev.invest - 0.38)) / 0.12)), wind), coinInHand: t < ev.invest - 0.38 };
    const p = person(ctx, t, o, LUCA);
    coinArc(ctx, t, ev.invest, p.hand, [780, 930], 0.38, 22);
    if (done && t < ev.invest + 0.8) { ctx.save(); ctx.globalAlpha = 1 - (t - ev.invest) / 0.8; G.text(ctx, '+' + L.PRICE, 780, 860 - 120 * (t - ev.invest), { size: 70, fam: 'Bungee', weight: 400, color: '#7CF0A0', stroke: '#0A2A12', strokeW: 6, align: 'center' }); ctx.restore(); }
    pill(ctx, 360, 360, 'LUCA', { size: 48, bg: LUCA.body });
  }
  function yearsShot(ctx, t, s) {
    const yrs = S.yearsAt(t);
    // top: Luca (night room, jar)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 960); ctx.clip();
    bedroom(ctx, t, 0, 960); glow(ctx, 760, 560, 380, 'rgba(255,214,140,0.35)');
    G.rrect(ctx, 480, 880, 560, 30, 6, { fill: '#8A5A34', lw: 5, seed: 370 });
    const fill = S.fv(S.lucaYears(t)) / S.fv(30);
    const lucaO = { x: 270, y: 905, s: 0.68, look: 0.8, lookY: 0.2, mouth: 'smile', brows: 'determined' };
    const lastCoin = [...S.coins].reverse().find((c) => c <= t + 0.38);
    if (lastCoin !== undefined) { const r = clamp((t - (lastCoin - 0.38)) / 0.38); lucaO.armR = r < 1 ? lerp(0.9, -0.35, ease.outQuad(r)) : 1.3; }
    if (t >= ev.y20 - 0.2) { lucaO.mouth = 'grin'; lucaO.eyes = 'happy'; }
    const lp = person(ctx, t, lucaO, LUCA);
    jar(ctx, t, 760, 880, 240, 380, 0.04 + 0.92 * fill);
    for (const c of S.coins) coinArc(ctx, t, c, lp.hand, [760, 480], 0.38, 15);
    pill(ctx, 760, 330, money(S.fv(S.lucaYears(t))), { size: 60, bg: '#164F4A', fg: '#F2C14E' });
    G.decor(() => pill(ctx, 270, 330, 'LUCA', { size: 40, bg: LUCA.body }));
    ctx.restore();
    // bottom: Marco (café, a tower of empty cups)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 960, W, 960); ctx.clip();
    ctx.fillStyle = vgrad(ctx, 960, 1920, ['#8A5034', '#D79A62', '#6E4A30']); ctx.fillRect(0, 960, W, 960);
    glow(ctx, 300, 1100, 300, 'rgba(255,210,140,0.4)');
    G.rrect(ctx, -20, 1440, W + 40, 40, 6, { fill: '#5B3A22', lw: 5, seed: 371 });
    const nCups = S.cups.filter((c) => c <= t).length + Math.floor(yrs / 4);
    const laughing = t >= ev.laugh && t < ev.breath;
    const marcoO = { x: 260, y: 1440, s: 0.68, look: laughing ? 0.3 : 0.6, lookY: 0, cup: true, armL: -2.3, mouth: laughing ? 'laugh' : 'smile', eyes: laughing ? 'happy' : 'normal' };
    const lastCup = [...S.cups].reverse().find((c) => c <= t);
    if (lastCup !== undefined && t - lastCup < 0.25) marcoO.armR = -0.3; else marcoO.armR = 1.2;
    if (laughing) { marcoO.sy = 1 + 0.03 * Math.sin(t * 30); }
    person(ctx, t, marcoO, MARCO);
    for (let i = 0; i < nCups; i++) {
      const col = i % 3, row = Math.floor(i / 3), x = 600 + col * 120 + (row % 2) * 30, y = 1440 - row * 62;
      const born = S.cups[i] !== undefined ? S.cups[i] : -1, pop = born >= 0 ? Math.max(0, U.springKick(t, born, 6, 8)) : 0;
      ctx.save(); ctx.translate(x, y); ctx.scale(0.55 * (1 + pop * 0.2), 0.55 * (1 - pop * 0.1));
      item(ctx, t, EP.item, 0, 0, 1, 380 + i * 10, false);
      ctx.restore();
    }
    const spentTxt = (S.COUNT ? EP.marcoLabel : 'Spent') + ': ' + marcoAmount(S.paid(Math.min(yrs, 20)));
    pill(ctx, 1040 - Math.min(600, G.measure(ctx, spentTxt, 48, FONT, 800) + 43) / 2, 1080, spentTxt, { size: fitSize(ctx, spentTxt, 48, 560, FONT, 800), bg: '#5A1E1E', fg: '#FFD0C8' });
    G.decor(() => pill(ctx, 270, 1080, 'MARCO', { size: 40, bg: MARCO.body }));
    if (laughing) G.bubble(ctx, EP.lines.m1, 470, 1250, 330, 1180, t, ev.laugh, ev.breath - 0.2, { size: 50 });
    ctx.restore();
    // the seam + year badge
    ctx.fillStyle = '#14141A'; ctx.fillRect(0, 952, W, 16);
    const y = Math.floor(yrs + 1e-6);
    const kick = Math.max(0, U.springKick(t, shot.years + y * 0, 0, 1)) * 0;
    pill(ctx, CAP_X, 985, 'YEAR ' + y, { size: 46 + kick, bg: '#F2C14E', fg: '#14141A' });
  }
  function breathShot(ctx, t, s) {
    ctx.fillStyle = vgrad(ctx, 0, H, ['#070A1E', '#151B3E']); ctx.fillRect(0, 0, W, H);
    const y = Math.floor(S.yearsAt(t) + 1e-6);
    const u = (S.yearsAt(t) % 1);
    ctx.save(); ctx.translate(CAP_X, 760);
    G.rrect(ctx, -230, -250, 460, 460, 30, { fill: '#F4EDE0', lw: 8, seed: 400 });
    G.rrect(ctx, -230, -250, 460, 110, 30, { fill: '#C9413B', lw: 8, seed: 401 });
    G.text(ctx, 'YEAR', 0, -170, { size: 56, fam: 'Bungee', weight: 400, color: '#fff', align: 'center' });
    G.text(ctx, String(y), 0, 120, { size: 220, fam: 'Bungee', weight: 400, color: '#14141A', align: 'center' });
    // the page tearing off
    ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(0, -140); ctx.rotate(u * 0.9); ctx.translate(u * 400, -u * 300);
    G.rrect(ctx, -230, 0, 460, 350, 20, { fill: '#FFFFFF', lw: 6, seed: 402 }); ctx.restore();
    ctx.restore();
  }
  function payoffShot(ctx, t, s) {
    const k = clamp((t - ev.drop) / 2.5);
    ctx.fillStyle = vgrad(ctx, 0, 1250, ['#3B3F8F', '#C46A8A', '#F4B26A']); ctx.fillRect(0, 0, W, 1260);
    const sy = 1180 - 120 * ease.outCubic(k);
    glow(ctx, 540, sy, 600, 'rgba(255,214,140,0.8)');
    ctx.fillStyle = '#FFE3A0'; ctx.beginPath(); ctx.arc(540, sy, 110, 0, 6.283); ctx.fill();
    ctx.fillStyle = vgrad(ctx, 1250, 1400, ['#B56A78', '#4A3560']); ctx.fillRect(0, 1250, W, 160);
    ctx.strokeStyle = 'rgba(255,217,160,0.6)'; ctx.lineWidth = 4; for (let i = 0; i < 10; i++) { const y = 1265 + i * 14; ctx.beginPath(); ctx.moveTo(380 + Math.sin(t + i) * 30, y); ctx.lineTo(700 - Math.sin(t + i) * 30, y); ctx.stroke(); }
    ctx.fillStyle = vgrad(ctx, 1400, H, ['#F0C98A', '#C9955A']); ctx.fillRect(0, 1400, W, H - 1400);
    // palm
    G.line(ctx, [[1000, 1420], [980, 1100], [940, 860]], { color: '#5E3B22', lw: 26, seed: 410 });
    for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.55; G.poly(ctx, [[940, 860], [940 + Math.cos(a - 0.12) * 200, 860 + Math.sin(a - 0.12) * 200 + 40], [940 + Math.cos(a) * 260, 860 + Math.sin(a) * 260 + 60], [940 + Math.cos(a + 0.12) * 200, 860 + Math.sin(a + 0.12) * 200 + 40]], { fill: '#2F7556', lw: 5, seed: 411 + i }); }
    // the big number
    const v = S.fv(S.lucaYears(t));
    const land = t >= ev.y30 ? Math.max(0, U.springKick(t, ev.y30, 5, 6)) : 0;
    ctx.save(); ctx.translate(CAP_X, 520); ctx.scale(1 + land * 0.1, 1 + land * 0.1);
    G.rrect(ctx, -330, -120, 660, 200, 24, { fill: '#164F4A', lw: 8, seed: 420, hatch: { color: 'rgba(0,0,0,0.2)', gap: 8 } });
    ctx.save(); ctx.shadowColor = '#FFD877'; ctx.shadowBlur = 40; G.text(ctx, t >= ev.y30 ? L.Y30 : money(v), 0, 30, { size: fitSize(ctx, t >= ev.y30 ? L.Y30 : money(v), 112, 600), fam: 'Bungee', weight: 400, color: '#F2C14E', align: 'center', stroke: '#5A3A10', strokeW: 7, boil: 0.3 }); ctx.restore();
    G.decor(() => G.text(ctx, 'LUCA · YEAR 30', 0, -150, { size: 40, fam: 'Bungee', weight: 400, color: '#fff', stroke: '#111', strokeW: 6, align: 'center' }));
    ctx.restore();
    // split: what he paid vs what time made
    if (!S.COUNT && t >= ev.split - 0.05) {
      const u = ease.outCubic(clamp((t - ev.split) / 0.5)), tu = ease.outCubic(clamp((t - ev.split - 0.7) / 0.7));
      const x0 = CAP_X - 330, w = 660, y = 700, h = 60, kp = S.paid(30) / S.fv(30);
      G.rrect(ctx, x0, y, w, h, 14, { fill: '#1A2340', lw: 5, seed: 421 });
      G.rrect(ctx, x0 + 6, y + 6, (w - 12) * kp * u, h - 12, 9, { fill: '#9AA6C2', lw: 3, seed: 422 });
      if (tu > 0) G.rrect(ctx, x0 + 6 + (w - 12) * kp, y + 6, (w - 12) * (1 - kp) * tu, h - 12, 9, { fill: '#F2C14E', lw: 3, seed: 423 });
      G.text(ctx, 'Invested ' + L.PAIDK, x0 + 4, y + h + 50, { size: 36, fam: FONT, weight: 800, color: '#E6ECFA', stroke: '#111', strokeW: 8, alpha: u, boil: 0.2 });
      if (tu > 0) G.text(ctx, 'Growth ' + L.GROWTHK, x0 + w, y + h + 50, { size: 36, fam: FONT, weight: 800, color: '#FFD45A', align: 'right', stroke: '#111', strokeW: 8, alpha: tu, boil: 0.2 });
    }
    // characters, 30 years older
    const ph = clock.phase(t), hop = 55 * Math.sin(Math.PI * ph);
    person(ctx, t, { x: 330, y: 1480 - hop, s: 1.05, old: true, eyes: 'happy', mouth: 'grin', brows: 'up', armR: -1.75 + 0.2 * Math.sin(t * 7), armL: -1.4 + 0.2 * Math.sin(t * 7 + 1.4) }, LUCA);
    person(ctx, t, { x: 800, y: 1500, s: 0.85, old: true, eyes: 'wide', mouth: 'o', brows: 'up', look: -0.8, lookY: -0.8, cup: true, armL: -2.3, sweat: true }, MARCO);
    // coins raining
    for (let i = 0; i < 70; i++) {
      const a = t - ev.drop - U.hash(i, 1) * 1.2;
      if (a < 0 || a > 3) continue;
      const px = U.hash(i, 2) * W, py = -80 + a * (600 + U.hash(i, 3) * 500);
      if (py > H) continue;
      ctx.save(); ctx.translate(px, py); ctx.rotate(a * 5 + i);
      if (EP.lucaItem) item(ctx, t, EP.lucaItem, 0, 20, 0.45, 200 + i, false);
      else { ctx.scale(Math.cos(a * 9 + i), 1); G.ellipse(ctx, 0, 0, 20, 20, { fill: i % 3 ? '#F2C14E' : '#FFE08A', lw: 3.5, seed: 200 + i }); }
      ctx.restore();
    }
  }
  function endShot(ctx, t, s) {
    cityDusk(ctx, t, 0.5);
    const asking = t >= ev.question;
    person(ctx, t, { x: 330, y: 1450, s: 1.1, look: asking ? 0 : 0.4, mouth: 'smile', brows: 'up', armR: asking ? -0.2 : 1.3 }, LUCA);
    person(ctx, t, { x: 770, y: 1450, s: 1.1, look: asking ? 0 : -0.4, mouth: 'smile', cup: true, armL: -2.4 }, MARCO);
    if (asking) {
      const u = ease.outBack(clamp((t - ev.question) / 0.35), 2.2);
      ctx.save(); ctx.translate(CAP_X, 520); ctx.scale(u, u);
      G.text(ctx, 'LUCA', -60, 0, { size: 92, fam: FONT, weight: 800, color: '#FF9B5E', align: 'right', stroke: '#111', strokeW: 14, boil: 0.2 });
      G.text(ctx, 'or', 0, 0, { size: 80, fam: FONT, weight: 800, color: '#fff', align: 'center', stroke: '#111', strokeW: 12, boil: 0.2 });
      G.text(ctx, 'MARCO?', 60, 0, { size: 92, fam: FONT, weight: 800, color: '#6FD3A4', align: 'left', stroke: '#111', strokeW: 14, boil: 0.2 });
      ctx.restore();
      const a = clamp((t - ev.question - 0.8) / 0.4);
      if (a > 0) pill(ctx, CAP_X, 660, 'Tell me in the comments!', { size: 44, bg: '#FFFFFF', fg: '#14141A', alpha: a });
    }
  }

  const film = Shots.film([
    { at: shot.duo, draw: duo, cam: Shots.combine(Shots.push(1.0, 1.06), Shots.shake(16, ev.bigNumber, 6)) },
    { at: shot.cafe, draw: cafeShot, in: { type: 'whip', dir: 'left', dur: 0.3 }, cam: Shots.push(1.04, 1.0) },
    { at: shot.home, draw: homeShot, in: { type: 'whip', dir: 'left', dur: 0.3 }, cam: Shots.push(1.0, 1.05) },
    { at: shot.years, draw: yearsShot, in: { type: 'whip', dir: 'up', dur: 0.3 }, cam: Shots.combine(Shots.handheld(3), Shots.shake(6, ev.y20, 7)) },
    { at: shot.breath, draw: breathShot, in: { type: 'dip', dur: 0.4, color: '#000' }, cam: Shots.push(1.0, 1.12, ease.inQuad) },
    { at: shot.payoff, draw: payoffShot, in: 'flash', cam: Shots.shake(24, ev.drop, 5) },
    { at: shot.end, draw: endShot, in: { type: 'fade', dur: 0.4 }, cam: Shots.push(1.0, 1.04) },
  ]);

  // ---------- captions: one bold word at a time (Marco speaks in a bubble instead) ----------
  function captions(ctx, t) {
    const w = S.words.find((x) => x.who === 'narrator' && t >= x.t - 0.02 && t < x.hide);
    if (!w) return;
    const u = clamp((t - w.t + 0.02) / 0.16);
    let size = 124;
    const tw = G.measure(ctx, w.w, size, FONT, 800);
    if (tw > S.SAFE.w - 60) size *= (S.SAFE.w - 60) / tw;
    const sc = 0.7 + 0.3 * ease.outBack(u, 3);
    const y = t >= shot.years && t < ev.breath ? 1260 : t >= ev.breath && t < ev.drop ? 1240 : 1280;
    ctx.save(); ctx.translate(CAP_X, y); ctx.scale(sc, sc);
    G.text(ctx, w.w, 0, 0, { size, fam: FONT, weight: 800, color: w.key ? '#FFD45A' : '#FFFFFF', align: 'center', stroke: '#111', strokeW: 16, boil: 0.2 });
    ctx.restore();
  }

  Studio.film({
    draw(ctx, t) {
      film(ctx, t);
      captions(ctx, t);
      if (t >= shot.years) G.text(ctx, S.COUNT ? EP.footnote : 'Hypothetical example: ' + L.MONTHLY + '/month at ' + Math.round(EP.rate * 100) + '% a year. Not financial advice.', CAP_X, S.SAFE.y + S.SAFE.h - 4, { size: 22, fam: FONT, weight: 700, color: 'rgba(255,255,255,0.92)', align: 'center', stroke: 'rgba(0,0,0,0.75)', strokeW: 5, boil: 0 });
    },
    post: { paper: 0.15, vignette: 0.32, grain: 0.05 },
  });
})();
