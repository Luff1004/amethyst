/*
  MAP 6 - THE ABYSSAL SEA (심연의 바다), the 7th map: past the edge of the cosmos there is only water.
  12 minerals, 100만 -> 1000조, each its own film with its own way of handing the stone over:
  a lure, a jellyfish, a wreck, a vent, a whale fall, an eye, a city, a whirlpool, a trident, a serpent,
  a moon under the sea, and what the trench turns out to be.
  G.dk (below) is the kit shared with map 7: everything is drawn in units of the short side of the screen,
  centred on the scene, so a scene looks the same on a phone and a monitor.
*/
(() => {
  const { E, seg, rng, clamp, lerp } = G, TAU = Math.PI * 2;
  const fr = v => v - Math.floor(v);
  const hsla = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  const K = G.dk = { fr, hsla, TAU };

  /* ---------------- kit ---------------- */
  const SPR = {};                                     // soft light: one sprite per colour, then only drawImage
  K.glow = (g, x, y, r, h, s, l, a = 1, add = true) => {
    if (a <= 0.004 || r <= 0) return;
    const key = `${h | 0},${s},${l}`;
    let c = SPR[key];
    if (!c) {
      c = SPR[key] = document.createElement('canvas'); c.width = c.height = 128;
      const q = c.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, hsla(h, s, l, 1)); gr.addColorStop(0.25, hsla(h, s, l, 0.5)); gr.addColorStop(0.6, hsla(h, s, l, 0.12)); gr.addColorStop(1, hsla(h, s, l, 0));
      q.fillStyle = gr; q.fillRect(0, 0, 128, 128);
    }
    const a0 = g.globalAlpha, o0 = g.globalCompositeOperation;
    g.globalAlpha = a0 * Math.min(1, a); if (add) g.globalCompositeOperation = 'lighter';
    g.drawImage(c, x - r, y - r, r * 2, r * 2);
    g.globalAlpha = a0; g.globalCompositeOperation = o0;
  };
  K.bg = (g, e, stops) => {
    const b = g.createLinearGradient(0, 0, 0, e.H); for (const [o, c] of stops) b.addColorStop(o, c);
    g.fillStyle = b; g.fillRect(0, 0, e.W, e.H);
  };
  // draw in units of the short side, origin at (cx, cy); `sh` shakes the camera
  K.unit = (g, e, fn, o = {}) => {
    const m = Math.min(e.W, e.H), sh = o.sh || 0;
    g.save(); g.translate(e.cx + (o.x || 0) * m + Math.sin(e.time * 0.09) * sh * m * 0.02, e.cy + (o.y || 0) * m + Math.cos(e.time * 0.113) * sh * m * 0.02);
    g.scale(m * (o.z || 1), m * (o.z || 1)); if (o.r) g.rotate(o.r);
    g.lineJoin = g.lineCap = 'round'; fn(m); g.restore();
  };
  // a silhouette with light along its edge: dark fill, the rim stroked only on the inside
  K.sil = (g, path, fill, rim, w = 0.006) => {
    g.fillStyle = fill; g.fill(path);
    if (rim) { g.save(); g.clip(path); g.strokeStyle = rim; g.lineWidth = w * 2; g.stroke(path); g.restore(); }
  };
  K.poly = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
  // a limb: a polyline that thins from w0 to w1, as one outline
  K.limb = (pts, w0, w1, pw = 1) => {
    const L = [], R = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const w = lerp(w0, w1, Math.pow(i / (n - 1), pw)) / 2; L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]);
    }
    return K.poly(L.concat(R.reverse()));
  };
  K.ring = (g, x, y, r, w, col, sy = 1) => { if (r <= 0) return; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * sy, 0, 0, TAU); g.stroke(); };
  K.beam = (g, x0, y0, x1, y1, w0, w1, h, s, l, a) => {
    if (a <= 0) return;
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, hsla(h, s, l, a)); gr.addColorStop(1, hsla(h, s, l, 0));
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.beginPath();
    g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x1 + nx * w1, y1 + ny * w1); g.lineTo(x1 - nx * w1, y1 - ny * w1); g.lineTo(x0 - nx * w0, y0 - ny * w0); g.fill(); g.restore();
  };
  K.zap = (g, x0, y0, x1, y1, seed, h, w, a) => {
    if (a <= 0) return;
    const r = rng(seed), pts = [[x0, y0]], n = 12, j = Math.hypot(x1 - x0, y1 - y0) * 0.09;
    for (let i = 1; i < n; i++) pts.push([lerp(x0, x1, i / n) + (r() - 0.5) * j * 2, lerp(y0, y1, i / n) + (r() - 0.5) * j * 2]);
    pts.push([x1, y1]);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [k, l, al] of [[5, 55, 0.2], [2, 70, 0.5], [0.8, 96, 1]]) { g.strokeStyle = hsla(h, 95, l, al * a); g.lineWidth = w * k; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); }
    const b = 3 + Math.floor(r() * 5), q = pts[b]; g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] + (r() - 0.5) * j * 5, q[1] + j * 2.4); g.stroke();
    g.restore();
  };
  /* the stone. Where it comes from, how fast and out of what is the film's business - this only draws it.
     x, y, s in units; `halo`: 'rays' | 'rings' | 'soft' | 'cross' | 'drops' */
  K.stone = (g, e, o) => {
    const k = o.k; if (k <= 0) return;
    const m = Math.min(e.W, e.H), x = e.cx + o.x * m, y = e.cy + o.y * m, s = (o.s || 0.15) * m * k, h = o.hue, t = e.time / 1000, a = clamp(k);
    K.glow(g, x, y, s * 4.6, h, 90, 60, 0.55 * a); K.glow(g, x, y, s * 2, h, 60, 88, 0.5 * a);
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
    if (o.halo === 'rays') for (let i = 0; i < 22; i++) { const an = i / 22 * TAU + t * 0.08, l = s * (3.4 + 1.6 * Math.sin(i * 5.3)); g.fillStyle = hsla(h, 95, 75, 0.12 * a); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an - 0.03) * l, Math.sin(an - 0.03) * l); g.lineTo(Math.cos(an + 0.03) * l, Math.sin(an + 0.03) * l); g.fill(); }
    else if (o.halo === 'rings') for (let i = 0; i < 3; i++) { g.strokeStyle = hsla(h + i * 18, 90, 76, 0.6 * a); g.lineWidth = m * 0.0035; const a0 = t * (i % 2 ? -0.7 : 0.6) + i * 2; g.beginPath(); g.ellipse(0, 0, s * (1.6 + i * 0.4), s * (0.5 + i * 0.12), i * 0.7 - 0.5, a0, a0 + 4); g.stroke(); }
    else if (o.halo === 'cross') { for (const [w, l] of [[0.05, 5], [5, 0.05]]) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, s * 5); gr.addColorStop(0, hsla(h, 90, 88, 0.8 * a)); gr.addColorStop(1, hsla(h, 90, 60, 0)); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, s * w, s * l, 0, 0, TAU); g.fill(); } }
    else if (o.halo === 'drops') for (let i = 0; i < 28; i++) { const q = fr(i * 0.618 + t * 0.12), an = i * 2.4 + t * 0.3; g.fillStyle = hsla(h, 80, 85, (1 - q) * 0.8 * a); g.beginPath(); g.arc(Math.cos(an) * s * (1.1 + q * 2.4), Math.sin(an) * s * (1.1 + q * 2.4), m * 0.004 * (1.4 - q), 0, TAU); g.fill(); }
    g.restore();
    G.tx.gem(g, o.kind || 'octa', x, y, s, h, e.time, { glow: 1.2 });
  };
  K.pop = v => (v <= 0 ? 0 : E.outBack(v));
  K.shade = (g, e, a, h = 0, s = 0, l = 0) => { if (a > 0) { g.fillStyle = hsla(h, s, l, a); g.fillRect(-5, -5, e.W + 10, e.H + 10); } };
  K.vig = (g, e, a = 0.6) => G.tx.vignette(g, e, a);
  K.DUR = o => (o < 1e8 ? 10500 : o < 1e10 ? 13000 : o < 1e12 ? 16000 : o < 1e14 ? 18500 : 21000);
  K.film = (zone, def, body) => G.cutscenes.register(Object.assign({ zone, captions: [], revealAt: 0.68, duration: K.DUR(def.odds) }, def, {
    draw(g, e) { g.save(); body(g, e, e.p, e.time / 1000, e.W / Math.min(e.W, e.H) / 2, e.H / Math.min(e.W, e.H) / 2); g.restore(); },
  }));

  /* ---- water ---- */
  const W_ = K.water = {};
  W_.snow = (g, e, t, n, seed, a = 0.5, up = 0) => {                 // marine snow (falling) / bubbles (up > 0)
    const r = rng(seed), m = Math.min(e.W, e.H);
    for (let i = 0; i < n; i++) {
      const x = r() * e.W, y0 = r(), v = 0.01 + r() * 0.03, s = r(), y = fr(y0 + t * (up ? -v * up : v)) * (e.H + 20) - 10;
      const px = x + Math.sin(t * (0.5 + s) + i) * m * 0.012;
      if (up) { g.strokeStyle = `rgba(200,245,255,${a * (0.3 + s * 0.6)})`; g.lineWidth = m * 0.0014; g.beginPath(); g.arc(px, y, m * (0.002 + s * s * 0.012), 0, TAU); g.stroke(); }
      else { g.fillStyle = `rgba(190,230,240,${a * (0.15 + s * 0.6)})`; const q = m * (0.0015 + s * 0.003); g.fillRect(px, y, q, q); }
    }
  };
  W_.shafts = (g, e, t, h, a, n = 7) => {                             // daylight coming down through the surface
    if (a <= 0) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const x = e.W * (i + 0.5) / n + Math.sin(t * 0.3 + i * 2) * e.W * 0.05, w = e.W * (0.03 + 0.03 * Math.sin(i * 7.1 + t * 0.4)), gr = g.createLinearGradient(0, 0, 0, e.H * 0.85);
      gr.addColorStop(0, hsla(h, 80, 80, a * (0.6 + 0.4 * Math.sin(t * 0.6 + i * 1.7)))); gr.addColorStop(1, hsla(h, 80, 60, 0));
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, -5); g.lineTo(x + w, -5); g.lineTo(x + w * 3 + e.W * 0.08, e.H * 0.85); g.lineTo(x - w * 2 + e.W * 0.08, e.H * 0.85); g.fill();
    }
    g.restore();
  };
  W_.fish = (g, x, y, s, dir, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + s * dir, y); g.quadraticCurveTo(x, y - s * 0.5, x - s * 0.7 * dir, y); g.lineTo(x - s * 1.2 * dir, y - s * 0.4); g.lineTo(x - s * 1.2 * dir, y + s * 0.4); g.lineTo(x - s * 0.7 * dir, y); g.quadraticCurveTo(x, y + s * 0.5, x + s * dir, y); g.fill(); };
  const reg = (def, body) => K.film(6, def, body);

  /* ================= 1 · 100만 · 아귀의 등불 - one small light in the dark, and what is holding it ================= */
  reg({ id: 'ab_lantern', name: '아귀의 등불', odds: 1e6, colors: ['#c8ffe0', '#2ad0a0', '#000403'], snd: 'rise:heart hit:whomp tail:echo amb:water root:98 scale:phrygian' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#00090c'], [1, '#000203']]); W_.snow(g, e, t, 90, 3);
    const see = E.inOut(seg(p, 0.3, 0.56)), bite = E.inCubic(seg(p, 0.6, 0.66)), open2 = E.outCubic(seg(p, 0.68, 0.82));
    const lx = Math.sin(t * 0.8) * 0.13 * (1 - see), ly = -0.02 + Math.sin(t * 1.3) * 0.03 * (1 - see), gap = lerp(0.52, 0.3, see) * (1 - bite) + open2 * 0.34;
    K.unit(g, e, () => {
      // little fish drawn to it
      for (let i = 0; i < 16; i++) { const a = i * 0.9 + t * (0.5 + (i % 3) * 0.14), r = 0.32 - see * 0.17 + (i % 5) * 0.03; g.globalAlpha = 1 - bite; W_.fish(g, lx + Math.cos(a) * r, ly + Math.sin(a) * r * 0.6, 0.014, -Math.sin(a) > 0 ? 1 : -1, `rgba(120,220,200,${0.5 - (i % 4) * 0.08})`); }
      g.globalAlpha = 1;
      const lit = 0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 3.1);
      if (bite < 1) { K.glow(g, lx, ly, 0.5, 160, 90, 55, 0.5 * lit); K.glow(g, lx, ly, 0.1, 150, 70, 88, lit); }
      if (see <= 0) return;
      // the jaws: they were around the light all along, each tooth lit from inside
      for (const sd of [-1, 1]) {
        const y0 = sd * gap + 0.01 * sd, far = sd * (hh + 0.6), q = new Path2D(); q.moveTo(-hw - 0.2, far);
        q.lineTo(-hw - 0.2, sd * (gap * 0.5 - 0.02)); q.quadraticCurveTo(0, y0 + sd * 0.14 * see, hw + 0.2, sd * (gap * 0.5 - 0.02)); q.lineTo(hw + 0.2, far); q.closePath();
        g.globalAlpha = see; K.sil(g, q, '#010706', 'rgba(70,200,160,.35)', 0.008);
        const r = rng(sd + 9), n = 15;
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) / n * 2 - 1, x = u * Math.min(hw, 0.75), b = lerp(sd * gap * 0.5, y0 + sd * 0.07 * see, 1 - u * u), L = (0.1 + r() * 0.14) * (1 - Math.abs(u) * 0.4), w = 0.014 + r() * 0.01;
          const gr = g.createLinearGradient(0, b, 0, b - sd * L); gr.addColorStop(0, '#04211c'); gr.addColorStop(1, 'rgba(210,255,235,.95)');
          g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, b + sd * 0.03); g.quadraticCurveTo(x - w * 0.4, b - sd * L * 0.6, x + w * 0.9 * (r() - 0.5), b - sd * L); g.quadraticCurveTo(x + w * 0.8, b - sd * L * 0.5, x + w, b + sd * 0.03); g.fill();
        }
      }
      // two dead white eyes, far too far apart
      for (const sd of [-1, 1]) { const ex = sd * Math.min(hw * 0.7, 0.36), ey = -gap - 0.2; K.glow(g, ex, ey, 0.12, 150, 40, 80, see * 0.5); g.fillStyle = `rgba(225,255,240,${see})`; g.beginPath(); g.arc(ex, ey, 0.032, 0, TAU); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(ex - sd * 0.008, ey + 0.008, 0.012, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
    }, { sh: bite * (1 - open2) });
    K.shade(g, e, bite * (1 - seg(p, 0.67, 0.7)));
    K.stone(g, e, { x: 0, y: 0, s: 0.12, k: K.pop(seg(p, 0.69, 0.78)), hue: 158, halo: 'soft', kind: 'spire' });
    K.vig(g, e, 0.6);
  });

  /* ================= 2 · 1000만 · 해파리 성운 - a drifting sky of them, and the one the rest came out of ================= */
  function jelly(g, x, y, s, h, t, a) {
    const pu = 0.5 + 0.5 * Math.sin(t * 2.2), w = s * (0.92 + pu * 0.16), hgt = s * (0.86 - pu * 0.14);
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a;
    K.glow(g, 0, 0, s * 2, h, 90, 55, 0.35);
    for (let i = 0; i < 9; i++) {                                    // frilled arms, then the long threads
      const x0 = (i / 8 - 0.5) * w * 1.5, L = s * (i % 2 ? 3.4 : 2.1); g.strokeStyle = hsla(h + i * 6, 90, 75, i % 2 ? 0.3 : 0.5); g.lineWidth = s * (i % 2 ? 0.02 : 0.06); g.beginPath(); g.moveTo(x0, 0);
      for (let j = 1; j <= 8; j++) g.lineTo(x0 * (1 - j * 0.03) + Math.sin(t * 1.8 - j * 0.7 + i) * s * 0.03 * j, L * j / 8); g.stroke();
    }
    const q = new Path2D(); q.moveTo(-w, 0); q.bezierCurveTo(-w, -hgt * 1.35, w, -hgt * 1.35, w, 0); for (let i = 5; i >= 0; i--) q.quadraticCurveTo((i + 0.5) / 6 * 2 * w - w, s * 0.16, i / 6 * 2 * w - w, 0);
    const gr = g.createRadialGradient(0, -hgt * 0.3, 0, 0, -hgt * 0.3, w * 1.1); gr.addColorStop(0, hsla(h, 80, 80, 0.35)); gr.addColorStop(0.7, hsla(h, 90, 55, 0.25)); gr.addColorStop(1, hsla(h + 30, 100, 80, 0.75));
    g.fillStyle = gr; g.fill(q);
    g.strokeStyle = hsla(h + 20, 90, 85, 0.35); g.lineWidth = s * 0.014; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i / 3.6 * w, 0); g.quadraticCurveTo(i / 4 * w, -hgt * 0.8, 0, -hgt); g.stroke(); }
    g.restore();
  }
  reg({ id: 'ab_jelly', name: '해파리 성운', odds: 1e7, colors: ['#ffc8f4', '#a04aff', '#03010c'], snd: 'rise:breath hit:celesta tail:musicbox amb:water root:262 scale:lydian' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#0a0628'], [0.6, '#050318'], [1, '#010108']]); W_.shafts(g, e, t, 260, 0.1); W_.snow(g, e, t, 60, 8);
    const rise = E.inOut(seg(p, 0.25, 0.68)), r = rng(21);
    K.unit(g, e, () => {
      for (let i = 0; i < 26; i++) { const d = r(), x = (r() * 2 - 1) * hw * 1.1, y = hh + 0.4 - fr(r() + t * (0.03 + d * 0.03)) * (hh * 2 + 0.9), h = 190 + r() * 130; jelly(g, x + Math.sin(t * 0.6 + i) * 0.03, y, 0.02 + d * d * 0.07, h, t + i, (0.35 + d * 0.5) * (1 - seg(p, 0.6, 0.7) * 0.6)); }
      jelly(g, 0, lerp(hh + 0.7, 0.16, rise), 0.42, 292, t * 0.6, 1);
    });
    const st = seg(p, 0.6, 0.76); K.stone(g, e, { x: 0, y: lerp(0.08, -0.04, st), s: 0.13, k: K.pop(st), hue: 305, halo: 'drops', kind: 'brilliant' });
    K.vig(g, e, 0.55);
  });

  /* ================= 3 · 1억 · 침몰선의 심장 - a galleon comes down out of the dark and breaks open ================= */
  const HULL = new Path2D('M-.46 -.1 L-.4 -.04 L.3 -.04 L.36 -.13 L.5 -.15 L.47 -.02 Q.42 .1 .3 .13 L-.28 .13 Q-.4 .08 -.46 -.1Z');
  reg({ id: 'ab_wreck', name: '침몰선의 심장', odds: 1e8, colors: ['#ffe6a0', '#3a8a90', '#010607'], snd: 'rise:rumble hit:crash tail:bells amb:water root:147 scale:dorian' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#0b3440'], [0.5, '#04181f'], [1, '#010608']]); W_.shafts(g, e, t, 185, 0.16 * (1 - seg(p, 0.4, 0.6) * 0.6)); W_.snow(g, e, t, 80, 5); W_.snow(g, e, t, 40, 9, 0.6, 9);
    const f = E.inQuad(seg(p, 0.02, 0.46)), land = seg(p, 0.46, 0.5), dust = seg(p, 0.46, 0.8), split = E.outCubic(seg(p, 0.56, 0.68)), y = lerp(-hh - 0.4, 0.24, f), r = lerp(-0.5, 0.09, f) + Math.sin(t * 1.1) * 0.05 * (1 - f);
    K.unit(g, e, () => {
      const floor = 0.36; g.fillStyle = '#020c0f'; g.beginPath(); g.moveTo(-hw - 0.1, hh + 0.4); for (let i = 0; i <= 24; i++) g.lineTo(-hw - 0.1 + i / 24 * (hw * 2 + 0.2), floor + Math.sin(i * 1.7) * 0.02 + Math.sin(i * 0.6) * 0.025); g.lineTo(hw + 0.1, hh + 0.4); g.fill();
      g.save(); g.translate(0, y); g.rotate(r);
      for (const [mx, mh, br] of [[-0.24, 0.42, 0], [0.02, 0.56, 1], [0.25, 0.4, 0]]) {        // masts with the sails still hanging in rags; the tallest snaps on landing
        g.save(); g.translate(mx, -0.04); if (br) { g.fillStyle = '#04161b'; g.fillRect(-0.009, -0.2, 0.018, 0.2); g.translate(0, -0.2); g.rotate(E.outCubic(seg(p, 0.46, 0.56)) * 1.1); g.translate(0, 0.2); }
        g.fillStyle = '#061d23'; g.fillRect(-0.008, -mh, 0.016, br ? mh - 0.2 : mh);
        for (let k = 0; k < 2; k++) { const sy = -mh + 0.05 + k * mh * 0.36, sw = 0.12 - k * -0.02, q = new Path2D(); q.moveTo(-sw, sy); q.lineTo(sw, sy); for (let j = 6; j >= 0; j--) q.lineTo(-sw + j / 6 * sw * 2, sy + mh * 0.24 + Math.sin(j * 2.7 + k) * 0.03 + Math.sin(t * 1.4 + j) * 0.012); q.closePath(); K.sil(g, q, 'rgba(40,96,104,.5)', 'rgba(150,230,230,.35)', 0.003); }
        g.restore();
      }
      K.sil(g, HULL, '#03151a', 'rgba(120,220,220,.5)', 0.005);
      for (let i = 0; i < 9; i++) { const lit = 0.4 + 0.6 * Math.sin(t * 3 + i * 1.9); g.fillStyle = `rgba(120,255,220,${0.25 + 0.35 * lit})`; g.fillRect(-0.3 + i * 0.068, 0.025, 0.022, 0.02); }
      if (split > 0) {                                               // the hull gives: gold light through the ribs
        const q = K.poly([[-0.03, 0.14], [-0.08 * split, 0.03], [-0.02, -0.05], [0.05 * split, 0.02], [0.03, 0.14]]); K.glow(g, 0, 0.04, 0.5 * split, 44, 95, 58, 0.8); g.fillStyle = '#fff0b0'; g.fill(q);
        for (let i = 0; i < 7; i++) K.beam(g, 0, 0.03, Math.cos(-2.6 + i * 0.35) * 0.9, Math.sin(-2.6 + i * 0.35) * 0.9, 0.006, 0.05, 44, 95, 65, 0.28 * split);
      }
      g.restore();
      if (dust > 0) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, d = E.outCubic(dust); K.glow(g, Math.cos(a) * d * 0.8, floor + 0.02 - Math.abs(Math.sin(a * 3)) * d * 0.2, 0.05 + d * 0.16, 185, 25, 40, 0.5 * (1 - dust), false); }
      if (split > 0.2) for (let i = 0; i < 34; i++) { const q = fr(i * 0.37 + t * 0.25), a = i * 2.4; g.fillStyle = `rgba(255,220,120,${(1 - q) * split})`; g.beginPath(); g.ellipse(Math.cos(a) * q * 0.45, 0.2 - q * 0.5 + q * q * 0.4, 0.008, 0.008 * Math.abs(Math.cos(t * 4 + i)), 0, 0, TAU); g.fill(); }
    }, { sh: land * (1 - seg(p, 0.5, 0.58)) * 1.4 });
    const st = E.outCubic(seg(p, 0.62, 0.78)); K.stone(g, e, { x: 0, y: lerp(0.24, -0.08, st), s: 0.13, k: st, hue: 42, halo: 'rays', kind: 'brilliant' });
    K.vig(g, e, 0.6);
  });

  /* ================= 4 · 10억 · 검은 연기의 제단 - a row of vents breathing, until the middle one goes ================= */
  reg({ id: 'ab_vent', name: '검은 연기의 제단', odds: 1e9, colors: ['#ffc890', '#ff4a20', '#050101'], snd: 'rise:rumble hit:quake tail:echo amb:fire root:82 scale:phrygian' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#020608'], [0.6, '#0a0606'], [1, '#2a0a04']]);
    const heat = seg(p, 0.05, 0.6), boom = seg(p, 0.6, 0.66), cool = E.inOut(seg(p, 0.68, 0.86)), F = Math.min(hh - 0.05, 0.62);
    K.unit(g, e, () => {
      K.glow(g, 0, F + 0.1, 1.1, 14, 95, 45, 0.3 + heat * 0.5);
      const V = [[-0.44, 0.3, 0.08], [-0.24, 0.2, 0.06], [0.23, 0.24, 0.07], [0.46, 0.36, 0.08], [0, 0.44, 0.11]];
      V.forEach(([x, h, w], vi) => {                                  // smoke first, then the stone chimney over it
        const mid = vi === 4, n = mid ? 26 : 16;
        for (let i = 0; i < n; i++) { const q = fr(i / n + t * (0.1 + heat * 0.12)), a = (1 - q) * 0.75; K.glow(g, x + Math.sin(q * 7 + t * 0.8 + vi * 2) * 0.09 * q, F - h - q * (hh + 0.5), 0.05 + q * 0.2, 10, 20, 7, a, false); if (q < 0.3) K.glow(g, x, F - h - q * 0.6, 0.06, 22, 100, 55, (0.3 - q) * 2.4 * heat); }
        const pts = [], r = rng(vi + 4); for (let i = 0; i <= 8; i++) pts.push([x - w * (1 - i / 11) * (0.85 + r() * 0.3), F + 0.1 - i / 8 * (h + 0.1)]); for (let i = 8; i >= 0; i--) pts.push([x + w * (1 - i / 11) * (0.85 + r() * 0.3), F + 0.1 - i / 8 * (h + 0.1)]);
        K.sil(g, K.poly(pts), '#0a0405', `rgba(255,${100 + heat * 60 | 0},50,${0.25 + heat * 0.4})`, 0.006);
        g.strokeStyle = `rgba(255,${90 + heat * 110 | 0},40,${heat * (0.6 + 0.4 * Math.sin(t * 4 + vi))})`; g.lineWidth = 0.006; g.beginPath(); let cx = x, cy = F; g.moveTo(cx, cy); for (let i = 0; i < 6; i++) { cx += (r() - 0.5) * w * 0.7; cy -= h / 6.5; g.lineTo(cx, cy); } g.stroke();
      });
      g.fillStyle = '#080203'; g.fillRect(-hw - 0.2, F + 0.06, hw * 2 + 0.4, 1);
      for (let i = 0; i < 30; i++) { const x = (i / 29 * 2 - 1) * Math.max(hw, 0.6), sw = Math.sin(t * 1.5 + i) * 0.02, h = 0.05 + (i * 7 % 5) * 0.013; if (Math.abs(x) < 0.13) continue; g.strokeStyle = '#4a1a18'; g.lineWidth = 0.009; g.beginPath(); g.moveTo(x, F + 0.08); g.quadraticCurveTo(x, F + 0.03, x + sw, F + 0.07 - h); g.stroke(); g.strokeStyle = '#ff3a3a'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(x + sw, F + 0.07 - h); g.lineTo(x + sw * 1.3, F + 0.055 - h); g.stroke(); }
      if (boom > 0) {                                                // the eruption: a white column that cools from gold to deep red
        const a = 1 - cool, w = 0.13 * E.outCubic(boom), gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, 'rgba(255,60,10,0)'); gr.addColorStop(0.3, `rgba(255,120,30,${0.8 * a})`); gr.addColorStop(0.5, `rgba(255,245,210,${a})`); gr.addColorStop(0.7, `rgba(255,120,30,${0.8 * a})`); gr.addColorStop(1, 'rgba(255,60,10,0)');
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(-w, -hh - 0.3, w * 2, F - 0.4 + hh + 0.3); g.restore();
        for (let i = 0; i < 60; i++) { const q = fr(i * 0.618 + t * 0.3), an = -Math.PI / 2 + ((i * 0.37) % 1 - 0.5) * 2.2, d = q * 1.1; g.fillStyle = `rgba(255,${200 - q * 150 | 0},${90 - q * 80 | 0},${(1 - q) * boom})`; g.beginPath(); g.arc(Math.cos(an) * d, F - 0.44 + Math.sin(an) * d + q * q * 0.6, 0.006 + (i % 4) * 0.002, 0, TAU); g.fill(); }
      }
    }, { sh: heat * 0.25 + bump(p, 0.58, 0.76) * 1.6 });
    K.stone(g, e, { x: 0, y: -0.06, s: 0.14, k: E.outExpo(seg(p, 0.66, 0.78)), hue: lerp(48, 14, cool), halo: 'soft', kind: 'cluster' });
    K.vig(g, e, 0.55);
  });
  function bump(p, a, b) { const q = seg(p, a, b); return q <= 0 || q >= 1 ? 0 : Math.sin(q * Math.PI); }
  K.bump = bump;

  /* ================= 5 · 100억 · 고래의 마지막 노래 - it sings, it sinks, and something lives in the ribs ================= */
  const WHALE = new Path2D('M.62 .03 C.6 -.1 .42 -.17 .18 -.17 C-.1 -.17 -.3 -.08 -.52 -.03 L-.7 -.15 Q-.72 -.05 -.61 0 Q-.72 .06 -.68 .15 L-.5 .04 C-.3 .12 0 .19 .24 .17 C.44 .15 .62 .12 .62 .03Z');
  reg({ id: 'ab_whale', name: '고래의 마지막 노래', odds: 1e10, colors: ['#d8f4ff', '#3a80c8', '#01050c'], snd: 'rise:bowed hit:bowl tail:choirpad amb:sea root:110 scale:dorian' }, (g, e, p, t, hw, hh) => {
    const sink = E.inOut(seg(p, 0.36, 0.62)), bone = seg(p, 0.42, 0.6);
    K.bg(g, e, [[0, hsla(205, 70, 22 - sink * 17)], [0.5, hsla(212, 75, 10 - sink * 7)], [1, '#01030a']]); W_.shafts(g, e, t, 200, 0.2 * (1 - sink)); W_.snow(g, e, t, 120, 13, 0.6);
    const x = lerp(-hw - 0.9, 0, E.outCubic(seg(p, 0, 0.4))), y = lerp(-0.08, 0.05, sink) + Math.sin(t * 0.7) * 0.025 * (1 - sink), S = lerp(1, 0.95, sink) * Math.min(1.15, hw * 1.35);
    K.unit(g, e, () => {
      for (let i = 0; i < 5; i++) { const q = seg(p, 0.12 + i * 0.05, 0.24 + i * 0.05); if (q > 0 && q < 1) for (let j = 0; j < 3; j++) K.ring(g, x + 0.5 * S, y, q * 1.3 - j * 0.03, 0.004, `rgba(170,230,255,${(1 - q) * (0.5 - j * 0.14)})`); }   // the song, seen
      g.save(); g.translate(x, y); g.scale(S, S); g.rotate(Math.sin(t * 0.7) * 0.04 * (1 - sink) + sink * 0.12);
      if (bone < 1) {
        g.globalAlpha = 1 - bone; g.save(); g.translate(0.18, 0.1); g.rotate(0.5 + Math.sin(t * 1.1) * 0.25); K.sil(g, K.poly([[0, 0], [-0.05, 0.02], [-0.22, 0.24], [-0.04, 0.12]]), '#061a30', 'rgba(150,215,255,.4)', 0.004); g.restore();
        K.sil(g, WHALE, '#07203a', 'rgba(160,220,255,.55)', 0.006);
        g.save(); g.clip(WHALE); g.strokeStyle = 'rgba(190,230,255,.22)'; g.lineWidth = 0.004; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0.6, 0.06 + i * 0.012); g.quadraticCurveTo(0.3, 0.1 + i * 0.014, -0.02, 0.07 + i * 0.014); g.stroke(); } g.restore();
        g.fillStyle = '#dff4ff'; g.beginPath(); g.arc(0.4, 0.02, 0.009, 0, TAU); g.fill();
      }
      if (bone > 0) {                                                // what it leaves: skull, spine, a cathedral of ribs
        g.globalAlpha = bone; g.strokeStyle = '#cfe6ee'; g.fillStyle = '#cfe6ee'; K.glow(g, 0.05, 0.03, 0.5, 200, 60, 60, 0.35);
        for (let i = 0; i < 22; i++) { const u = i / 21, vx = 0.32 - u * 0.95, vy = -0.1 + Math.pow(u, 2) * 0.1; g.save(); g.translate(vx, vy); g.fillRect(-0.013, -0.012, 0.026 * (1 - u * 0.4), 0.024 * (1 - u * 0.5)); g.fillRect(-0.003, -0.04 * (1 - u * 0.7), 0.006, 0.03); g.restore();
          if (i < 13) { const L = 0.27 * Math.sin((i + 2) / 15 * Math.PI); g.lineWidth = 0.009; for (const d of [0, 1]) { g.globalAlpha = bone * (d ? 0.4 : 1); g.beginPath(); g.moveTo(vx, vy); g.bezierCurveTo(vx + 0.05 + d * 0.03, vy + L * 0.4, vx + 0.02 + d * 0.03, vy + L * 0.9, vx - 0.05 + d * 0.03, vy + L); g.stroke(); } g.globalAlpha = bone; } }
        const sk = new Path2D('M.32 -.13 Q.42 -.16 .5 -.08 L.72 0 Q.6 .02 .46 .02 L.34 .03 Q.28 -.05 .32 -.13Z M.34 .05 Q.5 .1 .7 .03 Q.52 .14 .34 .09Z'); K.sil(g, sk, '#b8d4de', '#f4ffff', 0.004); g.fillStyle = '#020a14'; g.beginPath(); g.ellipse(0.4, -0.05, 0.028, 0.02, 0.3, 0, TAU); g.fill();
      }
      g.restore(); g.globalAlpha = 1;
      g.fillStyle = `rgba(4,12,20,${sink})`; g.beginPath(); g.moveTo(-hw - 0.1, hh + 0.3); for (let i = 0; i <= 20; i++) g.lineTo(-hw - 0.1 + i / 20 * (hw * 2 + 0.2), 0.28 + Math.sin(i * 1.9) * 0.015 + (1 - sink) * 0.7); g.lineTo(hw + 0.1, hh + 0.3); g.fill();
    });
    K.stone(g, e, { x: 0.03, y: 0.06 - E.outCubic(seg(p, 0.72, 0.86)) * 0.12, s: 0.115, k: E.outCubic(seg(p, 0.62, 0.8)), hue: 200, halo: 'rings', kind: 'octa' });
    K.vig(g, e, 0.6);
  });

  /* ================= 6 · 500억 · 크라켄의 눈 - the walls of the cave were arms ================= */
  function arm(g, x0, y0, a0, len, curl, w, t, seed, rim) {
    const pts = [], n = 26; let x = x0, y = y0, a = a0;
    for (let i = 0; i <= n; i++) { pts.push([x, y]); const u = i / n; a += (curl * (0.02 + u * u * 0.34) + Math.sin(t * 1.1 - u * 5 + seed) * 0.035); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; }
    K.sil(g, K.limb(pts, w, w * 0.06, 0.8), '#32101e', rim, w * 0.05);
    for (let i = 1; i < n - 2; i += 1) { const [px, py] = pts[i], [qx, qy] = pts[i + 1], d = Math.atan2(qy - py, qx - px) + Math.PI / 2 * Math.sign(curl || 1), r = w * (1 - i / n) * 0.13, ox = Math.cos(d) * w * (1 - i / n) * 0.26, oy = Math.sin(d) * w * (1 - i / n) * 0.26; g.fillStyle = 'rgba(255,150,140,.35)'; g.beginPath(); g.arc(px + ox, py + oy, r, 0, TAU); g.fill(); g.fillStyle = '#1c0810'; g.beginPath(); g.arc(px + ox, py + oy, r * 0.5, 0, TAU); g.fill(); }
  }
  reg({ id: 'ab_kraken', name: '크라켄의 눈', odds: 5e10, colors: ['#ffd070', '#c02a40', '#060103'], snd: 'rise:tidal hit:roar tail:echo amb:water root:73 scale:phrygian' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#0a0308'], [1, '#040104']]); W_.snow(g, e, t, 60, 17);
    const come = E.outCubic(seg(p, 0.04, 0.4)), open = E.inOut(seg(p, 0.42, 0.56)), dil = seg(p, 0.6, 0.68), D = Math.max(hw, hh);
    K.unit(g, e, () => {
      K.glow(g, 0, 0, 0.8, 350, 80, 40, 0.25 + open * 0.35);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; arm(g, Math.cos(a) * (hw + 0.35), Math.sin(a) * (hh + 0.35), a + Math.PI + (i % 2 ? 0.5 : -0.5), (D + 0.35) * 0.85 * come + 0.05, i % 2 ? -0.9 : 0.9, 0.17, t, i * 3, 'rgba(200,60,80,.3)'); }
      // the eye: lids of skin folding back off a gold iris with a slot of a pupil
      if (open > 0) {
        const wd = 0.36, ht = 0.21 * open, lid = new Path2D(); lid.moveTo(-wd, 0); lid.quadraticCurveTo(0, -ht * 2, wd, 0); lid.quadraticCurveTo(0, ht * 2, -wd, 0);
        for (let i = 5; i > 0; i--) { g.strokeStyle = `rgba(150,40,60,${0.5 - i * 0.07})`; g.lineWidth = 0.014; g.beginPath(); g.moveTo(-wd - i * 0.03, 0); g.quadraticCurveTo(0, -ht * 2 - i * 0.06, wd + i * 0.03, 0); g.quadraticCurveTo(0, ht * 2 + i * 0.06, -wd - i * 0.03, 0); g.stroke(); }
        g.save(); g.clip(lid); g.fillStyle = '#2a0608'; g.fillRect(-0.5, -0.5, 1, 1);
        const look = Math.sin(t * 1.4) * 0.05 * (1 - dil), IR = 0.23, gr = g.createRadialGradient(look, 0, 0.02, look, 0, IR); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(0.45, '#ffb020'); gr.addColorStop(0.85, '#b03010'); gr.addColorStop(1, '#300404');
        g.fillStyle = gr; g.beginPath(); g.arc(look, 0, IR, 0, TAU); g.fill();
        for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, r1 = IR * (0.35 + 0.15 * Math.sin(i * 9.1)); g.strokeStyle = i % 2 ? 'rgba(80,10,0,.45)' : 'rgba(255,240,170,.35)'; g.lineWidth = 0.003; g.beginPath(); g.moveTo(look + Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(look + Math.cos(a) * IR * 0.96, Math.sin(a) * IR * 0.96); g.stroke(); }
        g.fillStyle = '#050002'; const pw = lerp(0.15, 0.2, dil), ph = lerp(0.028, 0.2, dil); g.beginPath(); g.ellipse(look, 0, pw, ph + 0.004 * Math.sin(t * 5), 0, 0, TAU); g.fill();
        if (dil < 0.6) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(look - 0.08, -0.08, 0.03, 0.018, -0.5, 0, TAU); g.fill(); }
        g.restore(); g.strokeStyle = 'rgba(255,150,120,.7)'; g.lineWidth = 0.005; g.stroke(lid);
      }
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.8; arm(g, Math.cos(a) * (hw + 0.25), Math.sin(a) * (hh + 0.25), a + Math.PI + (i % 2 ? -0.4 : 0.4), (D * 0.72) * come, i % 2 ? 1.2 : -1.2, 0.24, t * 1.2, i * 5 + 1, 'rgba(255,110,110,.55)'); }
    }, { sh: bump(p, 0.62, 0.78) });
    K.stone(g, e, { x: 0, y: 0, s: 0.12, k: K.pop(seg(p, 0.66, 0.76)), hue: 38, halo: 'cross', kind: 'star' });
    K.vig(g, e, 0.55);
  });

  /* ================= 7 · 1000억 · 가라앉은 왕국 - a dead city lights its windows, street by street ================= */
  const CITY = [0, 1, 2].map(L => { const r = rng(L * 11 + 7), out = []; for (let i = 0; i < 15 - L * 2; i++) { const n = 15 - L * 2, w = 0.05 + r() * 0.05, h = (0.12 + r() * 0.26) * (1 + L * 0.15), kind = Math.floor(r() * 4), x = (i / (n - 1) * 2 - 1) * 1.15 + (r() - 0.5) * 0.04, win = []; for (let y = 0.05; y < h - 0.03; y += 0.045) for (let q = -1; q <= 1; q++) if (r() < 0.6) win.push([q * w * 0.5, y, r()]); out.push({ x, w, h, kind, win }); } return out; });
  reg({ id: 'ab_atlantis', name: '가라앉은 왕국', odds: 1e11, colors: ['#fff0b8', '#20b8b0', '#010808'], snd: 'rise:choir hit:cathedral tail:harp amb:water root:196 scale:lydian' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#031a22'], [0.55, '#06303a'], [1, '#010a0e']]); W_.shafts(g, e, t, 175, 0.12); W_.snow(g, e, t, 80, 23);
    const on = seg(p, 0.14, 0.6), up = E.inOut(seg(p, 0, 0.62)), dome = E.inOut(seg(p, 0.56, 0.7));
    K.unit(g, e, () => {
      K.glow(g, 0, 0.1, 0.9, 175, 80, 45, 0.25 + on * 0.35);
      CITY.forEach((row, L) => {
        const base = 0.36 + L * 0.13 + (1 - up) * (0.5 + L * 0.35), col = ['#0a3a44', '#062730', '#02141a'][L];
        for (const b of row) {
          if ((L === 1 && Math.abs(b.x) < 0.2) || (L === 2 && Math.abs(b.x) < 0.26)) continue;
          const q = new Path2D(), x = b.x, w = b.w, top = base - b.h; q.rect(x - w, top, w * 2, b.h + 1);
          if (b.kind === 0) { q.moveTo(x - w * 1.15, top); q.lineTo(x, top - w * 1.1); q.lineTo(x + w * 1.15, top); } else if (b.kind === 1) { q.moveTo(x - w, top); q.arc(x, top, w, Math.PI, 0); } else if (b.kind === 2) { q.moveTo(x - w * 0.6, top); q.lineTo(x, top - w * 3.4); q.lineTo(x + w * 0.6, top); }
          g.fillStyle = col; g.fill(q); g.strokeStyle = `rgba(130,240,230,${0.1 + L * 0.06})`; g.lineWidth = 0.002; g.beginPath(); g.moveTo(x - w, top + b.h); g.lineTo(x - w, top); g.stroke();
          for (const [wx, wy, d] of b.win) { const lit = clamp((on - (1 - Math.abs(x)) * 0.0 - Math.abs(x) * 0.45 - d * 0.4) * 9); g.fillStyle = lit > 0 ? `rgba(255,226,140,${lit * (0.7 + 0.3 * Math.sin(t * 2 + d * 40))})` : 'rgba(0,10,14,.5)'; g.fillRect(x + wx - 0.006, base - wy - 0.02, 0.012, 0.02); }
        }
        if (L === 1) {                                               // the palace: steps, a colonnade, a dome that opens like an eye
          const b = base; for (let i = 0; i < 4; i++) { g.fillStyle = ['#0a3038', '#0c3a44', '#0e444e', '#105058'][i]; g.fillRect(-0.26 + i * 0.02, b - i * 0.025, 0.52 - i * 0.04, 0.6); }
          for (let i = 0; i < 8; i++) { const x = -0.17 + i * 0.0486; g.fillStyle = '#17606a'; g.fillRect(x - 0.009, b - 0.27, 0.018, 0.19); g.fillStyle = `rgba(255,226,140,${on * 0.7})`; g.fillRect(x + 0.011, b - 0.25, 0.026, 0.17); }
          g.fillStyle = '#125058'; g.fillRect(-0.21, b - 0.3, 0.42, 0.035); K.glow(g, 0, b - 0.32, 0.5 * dome, 46, 95, 65, dome);
          for (const sd of [-1, 1]) { g.save(); g.translate(sd * 0.15, b - 0.3); g.rotate(sd * dome * 1.15); const q = new Path2D(); q.moveTo(0, 0); q.bezierCurveTo(0, -0.1, -sd * 0.07, -0.15, -sd * 0.15, -0.16); q.lineTo(-sd * 0.15, 0); q.closePath(); K.sil(g, q, '#1a6a70', 'rgba(255,230,150,.7)', 0.004); g.restore(); }
        }
      });
      for (let i = 0; i < 22; i++) { const q = fr(i * 0.13 + t * 0.03), y = -0.25 + Math.sin(i * 2.3) * 0.16; W_.fish(g, (q * 2 - 1) * (hw + 0.1), y + Math.sin(t + i) * 0.01, 0.01, 1, 'rgba(160,240,230,.35)'); }
      K.beam(g, 0, 0.06, 0, -hh - 0.2, 0.05 * dome, 0.22 * dome, 46, 95, 70, 0.6 * dome);
    });
    const st = E.outCubic(seg(p, 0.64, 0.8)); K.stone(g, e, { x: 0, y: lerp(0.12, -0.17, st), s: 0.125, k: st, hue: 48, halo: 'rays', kind: 'prism' });
    K.vig(g, e, 0.55);
  });

  /* ================= 8 · 5000억 · 대소용돌이 - looking straight down the throat of the sea ================= */
  reg({ id: 'ab_maelstrom', name: '대소용돌이', odds: 5e11, colors: ['#e0f8ff', '#2a78c8', '#010409'], snd: 'rise:whoosh hit:thunder tail:echo amb:sea root:87 scale:minor' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#0a1a28'], [1, '#030a14']]);
    const sp = seg(p, 0, 0.62), fall = E.inCubic(sp), calm = E.outCubic(seg(p, 0.66, 0.8)), D = Math.hypot(hw, hh) + 0.2, r = rng(77), spin = t * 0.5 + fall * 16;
    K.unit(g, e, () => {
      for (let i = 46; i >= 0; i--) {                                 // rings of water going down: each lower ring is smaller, darker, faster
        const u = i / 46, R = 0.05 + D * Math.pow(u, 1.25), y = (1 - u) * (1 - u) * 0.22 * (1 - calm), l = 6 + u * 24;
        g.fillStyle = hsla(208, 70, l * (0.8 + 0.2 * Math.sin(i * 1.7))); g.beginPath(); g.ellipse(0, y, R, R * 0.74, 0, 0, TAU); g.fill();
        const a0 = spin * (1.7 - u) + i * 0.7; g.strokeStyle = `rgba(215,240,255,${(0.1 + 0.35 * r()) * (1 - calm * 0.5)})`; g.lineWidth = 0.003 + u * 0.008; for (let j = 0; j < 3; j++) { const a = a0 + j * 2.1 + r(); g.beginPath(); g.ellipse(0, y, R * 0.98, R * 0.72, 0, a, a + 0.5 + r() * 0.8); g.stroke(); }
      }
      g.fillStyle = '#000308'; g.beginPath(); g.ellipse(0, 0.22 * (1 - calm), 0.05, 0.035, 0, 0, TAU); g.fill();
      const q = clamp(sp * 1.25), sr = lerp(D * 0.7, 0.03, E.inQuad(q)), sa = spin * 0.8 + 1;     // a ship, for scale, losing
      if (q < 1) { g.save(); g.translate(Math.cos(sa) * sr, Math.sin(sa) * sr * 0.74 + (1 - sr / D) * 0.1); g.rotate(sa + Math.PI / 2 + 0.25); const z = 0.5 + sr * 1.2; g.scale(z, z); K.sil(g, new Path2D('M-.05 0 Q0 -.022 .05 0 Q0 .022 -.05 0Z'), '#1a0e08', '#ffcf90', 0.003); g.fillStyle = 'rgba(240,235,220,.9)'; g.beginPath(); g.ellipse(-0.012, 0, 0.007, 0.02, 0, 0, TAU); g.ellipse(0.016, 0, 0.006, 0.016, 0, 0, TAU); g.fill(); g.restore(); }
      const st = Math.floor(t * 2.6), f = fr(t * 2.6), rr = rng(st * 7 + 1); if (rr() < 0.6 && p < 0.7) { const a = rr() * TAU; K.zap(g, Math.cos(a) * D, Math.sin(a) * D, Math.cos(a + 0.4) * 0.3, Math.sin(a + 0.4) * 0.24, st, 205, 0.004, 1 - f); g.fillStyle = `rgba(190,220,255,${0.13 * (1 - f) * G.flashMul()})`; g.fillRect(-hw - 0.1, -hh - 0.3, hw * 2 + 0.2, hh * 2 + 0.6); }
      const lit = seg(p, 0.5, 0.68); K.glow(g, 0, 0.2 * (1 - calm), 0.15 + lit * 0.6, 195, 95, 65, lit); K.beam(g, 0, 0.18 * (1 - calm), 0, -hh - 0.3, 0.03 * lit, 0.3 * lit, 195, 95, 75, lit * 0.55 * (1 - calm * 0.5));
    }, { sh: fall * 0.4 * (1 - calm), r: Math.sin(t * 0.4) * 0.05 * (1 - calm) });
    const st = E.outCubic(seg(p, 0.65, 0.8)); K.stone(g, e, { x: 0, y: lerp(0.18, -0.03, st), s: 0.03 + st * 0.11, k: st, hue: 202, halo: 'drops', kind: 'spire' });
    K.vig(g, e, 0.6);
  });

  /* ================= 9 · 1조 · 해신의 삼지창 - the sea is told to open ================= */
  const TRI = new Path2D('M-.012 .75 L-.012 -.05 Q-.13 -.06 -.13 -.18 L-.13 -.3 L-.155 -.29 L-.115 -.42 L-.085 -.29 L-.108 -.3 L-.108 -.18 Q-.1 -.1 -.012 -.1 L-.012 -.36 L-.04 -.35 L0 -.53 L.04 -.35 L.012 -.36 L.012 -.1 Q.1 -.1 .108 -.18 L.108 -.3 L.085 -.29 L.115 -.42 L.155 -.29 L.13 -.3 L.13 -.18 Q.13 -.06 .012 -.05 L.012 .75Z');
  reg({ id: 'ab_trident', name: '해신의 삼지창', odds: 1e12, colors: ['#fff4c8', '#40c8e0', '#02080c'], snd: 'rise:drums hit:orchestra tail:choirpad amb:sea root:131 scale:harmonic' }, (g, e, p, t, hw, hh) => {
    const part = E.inOut(seg(p, 0.14, 0.46)), drop = E.inCubic(seg(p, 0.46, 0.6)), hit = seg(p, 0.6, 0.72);
    K.bg(g, e, [[0, '#0c1620'], [0.4, '#1e3a4a'], [0.55, '#0c2430'], [1, '#04121a']]);
    K.unit(g, e, () => {
      for (let i = 0; i < 24; i++) { const x = (fr(i * 0.379 + t * 0.008) * 2 - 1) * (hw + 0.4); K.glow(g, x, -hh * 0.75 + Math.sin(i * 3.1) * 0.12, 0.3, 205, 20, 14, 0.8, false); }   // storm ceiling
      const op = seg(p, 0.36, 0.56); K.glow(g, 0, -hh * 0.8, 0.8 * op, 48, 90, 70, op * 0.8); K.beam(g, 0, -hh - 0.1, 0, 0.5, 0.05 * op, 0.3 * op, 48, 85, 75, op * 0.5);
      g.fillStyle = '#081a20'; g.beginPath(); g.moveTo(-0.05, 0); g.lineTo(0.05, 0); g.lineTo(0.5, hh + 0.4); g.lineTo(-0.5, hh + 0.4); g.fill();          // the dry sea floor between
      for (let i = 0; i < 9; i++) { const u = i / 9; g.strokeStyle = `rgba(120,190,200,${0.08 + u * 0.15})`; g.lineWidth = 0.003; g.beginPath(); g.moveTo(-0.05 - u * u * 0.6, u * u * (hh + 0.4)); g.lineTo(0.05 + u * u * 0.6, u * u * (hh + 0.4)); g.stroke(); }
      for (const sd of [-1, 1]) for (let L = 4; L >= 0; L--) {       // walls of water, five sheets deep, foam running along each lip
        const u = 1 - L / 5, inner = part * (0.05 + u * u * 0.42), topY = lerp(0.02 + u * 0.12, -0.08 - u * 0.4, part), q = new Path2D(), N = 14;
        q.moveTo(sd * (hw + 0.4), hh + 0.5); q.lineTo(sd * (hw + 0.4), topY - 0.04);
        const lip = []; for (let i = 0; i <= N; i++) { const v = i / N, x = lerp(hw + 0.4, inner, v), y = topY + Math.sin(v * 7 + t * (1.4 + L * 0.2) + L * 2) * 0.025 * (0.6 + u) - part * Math.sin(Math.min(1, v * 1.15) * Math.PI) * 0.03 + part * Math.pow(v, 9) * 0.3; lip.push([sd * x, y]); q.lineTo(sd * x, y); }
        q.quadraticCurveTo(sd * (inner - 0.03 * part), topY + 0.4, sd * (inner + 0.1 * u), hh + 0.5); q.closePath();
        const gr = g.createLinearGradient(0, topY - 0.05, 0, hh); gr.addColorStop(0, hsla(190, 60, 26 + u * 14)); gr.addColorStop(0.4, hsla(198, 70, 14 + u * 7)); gr.addColorStop(1, hsla(205, 75, 5)); g.fillStyle = gr; g.fill(q);
        g.strokeStyle = `rgba(230,250,255,${0.35 + u * 0.5})`; g.lineWidth = 0.004 + u * 0.007; g.beginPath(); lip.forEach((c, i) => (i ? g.lineTo(...c) : g.moveTo(...c))); g.stroke();
        for (let i = 0; i < 7; i++) { const x = inner + 0.03 + i * 0.05 * (0.5 + u); g.strokeStyle = 'rgba(190,240,250,.12)'; g.lineWidth = 0.003; g.beginPath(); g.moveTo(sd * x, topY + 0.05); g.lineTo(sd * (x + Math.sin(i + t) * 0.01), topY + 0.05 + 0.3 * fr(i * 0.37 + t * 0.5)); g.stroke(); }
      }
      if (drop > 0) { g.save(); g.translate(0, lerp(-hh - 1, 0.14, drop)); K.glow(g, 0, -0.2, 0.55, 46, 90, 65, 0.6); K.sil(g, TRI, '#e8b840', '#fff8d8', 0.004); g.strokeStyle = 'rgba(90,50,0,.6)'; g.lineWidth = 0.003; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(-0.012, 0.02 + i * 0.05); g.lineTo(0.012, 0.035 + i * 0.05); g.stroke(); } g.restore(); }
      if (hit > 0) for (let i = 0; i < 4; i++) K.ring(g, 0, 0.62, E.outCubic(clamp(hit - i * 0.08)) * 1.2, 0.01 * (1 - hit), `rgba(255,240,180,${1 - hit})`, 0.24);
      if (hit > 0 && hit < 1) for (let i = 0; i < 6; i++) K.zap(g, 0, 0.6, Math.cos(i * 1.05) * 1.1, 0.62 + Math.sin(i * 1.05) * 0.3, i + Math.floor(t * 14) * 10, 46, 0.004, 1 - hit);
    }, { sh: bump(p, 0.59, 0.74) * 2 + part * 0.15 });
    K.stone(g, e, { x: 0, y: -0.14, s: 0.115, k: K.pop(seg(p, 0.67, 0.78)), hue: 188, halo: 'cross', kind: 'octa' });
    K.vig(g, e, 0.5);
  });

  /* ================= 10 · 10조 · 레비아탄 - a wall of scales goes by, and by, and by. Then it turns ================= */
  reg({ id: 'ab_leviathan', name: '레비아탄', odds: 1e13, colors: ['#a8ffe0', '#0a8a6a', '#000504'], snd: 'rise:swarm hit:roar tail:echo amb:sea root:55 scale:phrygian' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#021a18'], [0.6, '#010b0c'], [1, '#000304']]); W_.snow(g, e, t, 110, 31, 0.6);
    const pass = seg(p, 0.06, 0.52), face = E.outCubic(seg(p, 0.5, 0.62)), roar = E.outCubic(seg(p, 0.62, 0.7));
    const coil = (g, z, phase, k, dim) => {                          // one bend of the body, drawn as overlapping scales along a wave
      const N = 64; for (let i = 0; i < N; i++) {
        const u = i / N, x = (u * 2 - 1) * (hw + 0.6), y = Math.sin(u * 5 + phase + t * 0.5) * 0.2 * z, th = 0.17 * z * k, l = 9 + dim * 13, sc = fr(u * N * 0.5 - t * 3 * z);
        if (th < 0.01) continue;
        g.fillStyle = hsla(162, 60, l * (0.75 + 0.35 * Math.sin(i * 1.3 - t * 6))); g.beginPath(); g.ellipse(x, y, 0.045 * z + 0.02, th, Math.cos(u * 5 + phase + t * 0.5) * 0.35, 0, TAU); g.fill();
        g.strokeStyle = `rgba(150,255,215,${0.1 + dim * 0.25})`; g.lineWidth = 0.003 * z; g.beginPath(); g.ellipse(x, y, 0.045 * z + 0.02, th, Math.cos(u * 5 + phase + t * 0.5) * 0.35, -1.9, -0.2); g.stroke();
        if (i % 3 === 0) { g.fillStyle = hsla(165, 70, l * 0.7); g.beginPath(); g.moveTo(x - 0.03 * z, y - th * 0.93); g.lineTo(x - 0.05 * z + sc * 0.004, y - th - 0.1 * z); g.lineTo(x + 0.03 * z, y - th * 0.93); g.fill(); K.glow(g, x, y + th * 0.3, 0.03 * z, 160, 100, 65, dim * 0.8); }
      }
    };
    K.unit(g, e, () => {
      const kk = q => Math.sin(clamp(q) * Math.PI);
      g.save(); g.translate(0, -0.42); coil(g, 0.6, 1, E.outCubic(seg(p, 0.02, 0.2)) * (1 - face * 0.5), 0.15); g.restore();
      g.save(); g.translate(0, 0.44); coil(g, 0.85, 3, E.outCubic(seg(p, 0.12, 0.3)) * (1 - face * 0.4), 0.35); g.restore();
      g.save(); g.translate(0, lerp(0.5, -0.5, pass)); coil(g, 2.1, 5, kk(pass), 0.9); g.restore();
      if (face > 0) {                                                // head on
        g.save(); const z = lerp(0.3, 1, face) * (1 + roar * 0.1); g.translate(0, -0.02); g.scale(z, z); g.globalAlpha = face; const jaw = roar * 0.24;
        for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { g.save(); g.scale(sd, 1); g.rotate(-0.15 + i * 0.3 + Math.sin(t * 2 + i) * 0.03 - roar * 0.12); K.sil(g, K.poly([[0.16, -0.05], [0.55 - i * 0.05, -0.16], [0.2, 0.05]]), hsla(165, 60, 9 + i), 'rgba(120,255,210,.45)', 0.004); g.restore(); }   // the frill
        K.sil(g, K.poly([[-0.14, 0.05], [-0.1, 0.2 + jaw], [0, 0.27 + jaw], [0.1, 0.2 + jaw], [0.14, 0.05]]), '#04211c', 'rgba(120,255,210,.6)', 0.005);
        if (roar > 0) { g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0.09 + jaw * 0.4, 0.1, 0.02 + jaw * 0.6, 0, 0, TAU); g.fill(); K.glow(g, 0, 0.09 + jaw * 0.5, 0.25 * roar, 160, 100, 60, roar); }
        K.sil(g, new Path2D('M0 -.3 L.05 -.2 L.16 -.36 L.13 -.16 L.24 -.13 L.17 -.02 L.14 .09 L.06 .12 L0 .15 L-.06 .12 L-.14 .09 L-.17 -.02 L-.24 -.13 L-.13 -.16 L-.16 -.36 L-.05 -.2Z'), '#06302a', 'rgba(150,255,220,.8)', 0.006);
        g.strokeStyle = 'rgba(120,255,210,.35)'; g.lineWidth = 0.004; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-0.08 + i * 0.01, -0.12 + i * 0.05); g.lineTo(0, -0.08 + i * 0.05); g.lineTo(0.08 - i * 0.01, -0.12 + i * 0.05); g.stroke(); }
        for (const sd of [-1, 1]) for (const y of [0, 1]) { g.fillStyle = '#eafff4'; g.beginPath(); g.moveTo(sd * 0.13, 0.08); g.lineTo(sd * (0.1 - y * 0.05), 0.17 + jaw * 0.3); g.lineTo(sd * (0.075 - y * 0.04), 0.1); g.fill();
          g.save(); g.translate(sd * (0.1 - y * 0.02), -0.05 - y * 0.065); g.rotate(sd * 0.45); K.glow(g, 0, 0, 0.12 - y * 0.04, 150, 100, 60, 0.9); g.fillStyle = '#eaffd0'; g.beginPath(); g.ellipse(0, 0, 0.032 - y * 0.012, 0.012 - y * 0.004, 0, 0, TAU); g.fill(); g.fillStyle = '#000'; g.fillRect(-0.003, -0.011, 0.006, 0.022); g.restore(); }
        g.restore();
      }
      if (roar > 0) for (let i = 0; i < 6; i++) { const q = fr(t * 0.9 + i / 6); K.ring(g, 0, 0.1, q * (hh + 0.3), 0.006 * (1 - q), `rgba(160,255,220,${(1 - q) * 0.5 * (1 - seg(p, 0.74, 0.86))})`); }
    }, { sh: pass * (1 - face) * 0.35 + bump(p, 0.62, 0.8) * 2 });
    K.stone(g, e, { x: 0, y: 0.13, s: 0.105, k: E.outCubic(seg(p, 0.67, 0.8)), hue: 155, halo: 'rays', kind: 'octa' });
    K.vig(g, e, 0.6);
  });

  /* ================= 11 · 100조 · 심해의 달 - a moon rises out of the trench, and takes the sea up with it ================= */
  let MOON = null;
  function moonTex() {
    if (MOON) return MOON;
    const c = MOON = document.createElement('canvas'); c.width = c.height = 400; const q = c.getContext('2d'), r = rng(404);
    const gr = q.createRadialGradient(150, 140, 20, 200, 200, 200); gr.addColorStop(0, '#fbfdff'); gr.addColorStop(0.6, '#b9c8e6'); gr.addColorStop(1, '#53659a'); q.fillStyle = gr; q.beginPath(); q.arc(200, 200, 199, 0, TAU); q.fill(); q.clip();
    for (let i = 0; i < 16; i++) { q.fillStyle = `rgba(70,90,140,${0.1 + r() * 0.12})`; q.beginPath(); q.ellipse(r() * 400, r() * 400, 20 + r() * 60, 15 + r() * 40, r() * 3, 0, TAU); q.fill(); }
    for (let i = 0; i < 120; i++) { const x = r() * 400, y = r() * 400, s = 2 + r() * r() * 24; q.fillStyle = 'rgba(60,78,125,.35)'; q.beginPath(); q.arc(x, y, s, 0, TAU); q.fill(); q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = Math.max(0.6, s * 0.12); q.beginPath(); q.arc(x, y, s, 2.4, 5.2); q.stroke(); }
    return c;
  }
  reg({ id: 'ab_moon', name: '심해의 달', odds: 1e14, colors: ['#f0f4ff', '#7a90e0', '#020310'], snd: 'rise:gravity hit:bell tail:musicbox amb:sea root:123 scale:hirajoshi' }, (g, e, p, t, hw, hh) => {
    const up = E.inOut(seg(p, 0.05, 0.42)), lift = E.inOut(seg(p, 0.32, 0.6)), ph = seg(p, 0.42, 0.66), full = seg(p, 0.66, 0.72);
    K.bg(g, e, [[0, '#02041a'], [0.55, hsla(228, 60, 8 + up * 8)], [1, '#02020c']]); W_.snow(g, e, t, 90, 41, 0.5 * (1 - lift));
    const my = lerp(hh + 0.35, -0.02, up), R = 0.25;
    K.unit(g, e, () => {
      K.glow(g, 0, my, 0.95, 225, 70, 65, 0.5 * up);
      for (const sd of [-1, 1]) { const q = new Path2D(), r = rng(sd + 5); q.moveTo(sd * (hw + 0.3), hh + 0.5); q.lineTo(sd * (hw + 0.3), 0.25); for (let i = 0; i <= 9; i++) q.lineTo(sd * lerp(hw + 0.2, 0.2, i / 9), 0.3 + i * i * 0.007 + r() * 0.06); q.lineTo(sd * 0.12, hh + 0.5); K.sil(g, q, '#04061a', `rgba(170,190,255,${0.5 * up})`, 0.004); }   // the lips of the trench
      // every drop of the sea leaves the floor and gathers round the moon
      for (let i = 0; i < 190; i++) { const s = fr(i * 0.618), x0 = (fr(i * 0.377) * 2 - 1) * (hw + 0.2), y0 = 0.5 + s * 0.5, k = clamp(lift * 1.7 - s * 0.7), a = i * 2.4 + t * 0.25, rr = R * (1.25 + (i % 7) * 0.09), kx = E.inOut(k); g.fillStyle = `rgba(190,215,255,${0.25 + kx * 0.5})`; g.beginPath(); g.ellipse(lerp(x0, Math.cos(a) * rr, kx), lerp(y0, my + Math.sin(a) * rr * 0.9, kx), 0.004 + (i % 3) * 0.0015, (0.004 + (i % 3) * 0.0015) * (1 + bump(k, 0, 1) * 5), 0, 0, TAU); g.fill(); }
      g.save(); g.translate(0, my); g.rotate(t * 0.02); g.drawImage(moonTex(), -R, -R, R * 2, R * 2); g.restore();
      if (ph > 0) {                                                  // it runs through all of its phases at once
        g.save(); g.beginPath(); g.arc(0, my, R * 1.01, 0, TAU); g.clip(); const c = Math.cos(ph * TAU); g.fillStyle = 'rgba(2,3,18,.94)'; g.beginPath(); const right = ph < 0.5; g.arc(0, my, R * 1.02, -Math.PI / 2, Math.PI / 2, !right); g.ellipse(0, my, Math.abs(c) * R * 1.02, R * 1.02, 0, Math.PI / 2, -Math.PI / 2, right ? c < 0 : c > 0); if (ph < 1) g.fill(); g.restore();
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, on = clamp(ph * 9 - i), x = Math.cos(a) * 0.44, y = my + Math.sin(a) * 0.44, q = i / 8, cc = Math.cos(q * TAU); g.globalAlpha = on; K.glow(g, x, y, 0.09, 225, 60, 75, 0.6); g.fillStyle = '#e8efff'; g.beginPath(); g.arc(x, y, 0.03, 0, TAU); g.fill(); if (i !== 0) { g.fillStyle = '#060a28'; g.beginPath(); const rt = q < 0.5; g.arc(x, y, 0.031, -Math.PI / 2, Math.PI / 2, !rt); g.ellipse(x, y, Math.abs(cc) * 0.031, 0.031, 0, Math.PI / 2, -Math.PI / 2, rt ? cc < 0 : cc > 0); g.fill(); } g.globalAlpha = 1; }
        g.strokeStyle = `rgba(200,215,255,${0.35 * ph})`; g.lineWidth = 0.002; K.ring(g, 0, my, 0.44, 0.002, `rgba(200,215,255,${0.35 * ph})`);
      }
      if (full > 0) K.glow(g, 0, my, 0.5 + full * 0.4, 228, 50, 92, full * (1 - seg(p, 0.72, 0.86) * 0.55));
    });
    K.stone(g, e, { x: 0, y: -0.02, s: 0.15, k: K.pop(seg(p, 0.69, 0.8)), hue: 226, halo: 'soft', kind: 'brilliant' });
    K.vig(g, e, 0.55);
  });

  /* ================= 12 · 1000조 · 잠든 태초 - down past every number, to a line of light on the floor. It is an eyelid ================= */
  reg({ id: 'ab_dreamer', name: '잠든 태초', odds: 1e15, colors: ['#e0fff8', '#18c0c8', '#000000'], snd: 'rise:chant hit:toll tail:choirpad amb:choirdrone root:49 scale:harmonic' }, (g, e, p, t, hw, hh) => {
    const go = seg(p, 0, 0.3), depth = Math.floor(E.inCubic(go) * 999999), line = E.outCubic(seg(p, 0.28, 0.4)), open = E.inOut(seg(p, 0.44, 0.6)), blink = 1 - bump(p, 0.6, 0.64), tear = seg(p, 0.64, 0.76);
    K.bg(g, e, [[0, hsla(190, 70, 12 * (1 - go))], [1, '#000']]); W_.snow(g, e, t * (1 + go * 14), 140, 51, 0.7 * (1 - open));
    K.unit(g, e, () => {
      if (p < 0.42) {                                                // you: one lamp, sinking
        const a = 1 - seg(p, 0.36, 0.42); g.globalAlpha = a; K.beam(g, 0, -0.1, 0, 0.55, 0.01, 0.22, 185, 60, 80, 0.35); K.glow(g, 0, -0.1, 0.07, 185, 40, 90, 1); g.fillStyle = '#04161a'; g.beginPath(); g.ellipse(0, -0.12, 0.014, 0.03, 0, 0, TAU); g.fill();
        if (G.opt('captions')) { g.save(); g.scale(0.01, 0.01); g.font = '300 5px "Helvetica Neue","Segoe UI",sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(210,255,250,.8)'; g.fillText('- ' + G.fmtInt(depth) + ' m', 0, -26); g.restore(); } g.globalAlpha = 1;
      }
      const wd = Math.min(hw * 0.98, 0.95) * line, ht = 0.4 * open * blink;
      if (line > 0) {
        for (let i = 7; i > 0; i--) { g.strokeStyle = `rgba(20,110,120,${(0.4 - i * 0.045) * line})`; g.lineWidth = 0.02; g.beginPath(); g.moveTo(-wd - i * 0.03, 0); g.quadraticCurveTo(0, -ht * 1.6 - i * 0.05, wd + i * 0.03, 0); g.quadraticCurveTo(0, ht * 1.6 + i * 0.05, -wd - i * 0.03, 0); g.stroke(); }     // skin like a sea floor
        const lid = new Path2D(); lid.moveTo(-wd, 0); lid.quadraticCurveTo(0, -ht * 1.6 - 0.004, wd, 0); lid.quadraticCurveTo(0, ht * 1.6 + 0.004, -wd, 0);
        K.glow(g, 0, 0, 0.7 * line, 184, 95, 60, 0.35 + open * 0.3);
        g.save(); g.clip(lid); g.fillStyle = '#012024'; g.fillRect(-1.2, -1, 2.4, 2);
        const IR = 0.31, gr = g.createRadialGradient(0, 0, 0.05, 0, 0, IR); gr.addColorStop(0, '#eafffb'); gr.addColorStop(0.3, '#4af0e8'); gr.addColorStop(0.7, '#0a6a90'); gr.addColorStop(1, '#021830'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, IR, 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 260; i++) { const a = i * 2.39996 + t * 0.03 * (i % 2 ? 1 : -1), d = 0.1 + fr(i * 0.618) * (IR - 0.1), s = 0.0014 + (i % 5) * 0.0006; g.fillStyle = hsla(170 + (i % 60), 90, 80, 0.5 + 0.5 * Math.sin(t * 2 + i)); g.fillRect(Math.cos(a) * d, Math.sin(a) * d, s, s); }           // its iris is full of stars
        g.lineWidth = 0.0022; for (let i = 0; i < 70; i++) { const a = i / 70 * TAU; g.strokeStyle = 'rgba(120,255,245,.2)'; g.beginPath(); g.moveTo(Math.cos(a) * 0.1, Math.sin(a) * 0.1); g.quadraticCurveTo(Math.cos(a + 0.12) * 0.2, Math.sin(a + 0.12) * 0.2, Math.cos(a + 0.05) * IR, Math.sin(a + 0.05) * IR); g.stroke(); }
        g.globalCompositeOperation = 'source-over'; const PR = lerp(0.12, 0.085, seg(p, 0.5, 0.62)); g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, PR, 0, TAU); g.fill();
        K.glow(g, 0, 0.012, 0.02, 185, 30, 95, 0.9); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-0.11, -0.12, 0.045, 0.024, -0.6, 0, TAU); g.fill();        // and you, reflected
        g.restore(); g.strokeStyle = `rgba(190,255,250,${0.9 * line})`; g.lineWidth = 0.006; g.stroke(lid);
      }
      if (tear > 0 && tear < 1) { const y = lerp(0.2, 0.36, tear); K.glow(g, 0, y, 0.2, 180, 90, 75, tear); g.fillStyle = '#e8ffff'; g.beginPath(); g.moveTo(0, y - 0.07 * tear); g.quadraticCurveTo(0.045 * tear, y + 0.01, 0, y + 0.03); g.quadraticCurveTo(-0.045 * tear, y + 0.01, 0, y - 0.07 * tear); g.fill(); }
    }, { y: -0.06, z: 1 + open * 0.06, sh: open * (1 - seg(p, 0.6, 0.7)) * 0.6 });
    const st = seg(p, 0.67, 0.8); K.stone(g, e, { x: 0, y: lerp(0.2, -0.06, E.inOut(st)), s: 0.135, k: K.pop(st), hue: 180, halo: 'cross', kind: 'star' });
    K.vig(g, e, 0.6);
  });
})();
