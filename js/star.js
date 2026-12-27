/* AMETHYST - 별 압축 (from the 6th map on).
   Hand-swung hits on the 6th map and beyond gather a star (NEED hits; up to MAX waiting). Take it out and
   press it, again and again: twelve forms, each worth more than the last, each likelier to give way.
   Stop whenever you like and keep what it is worth - or lose it all. A ring keeps closing on the star:
   press as it touches the edge and the risk falls to two thirds. A lost star leaves ash; enough ash is a
   shield that takes one collapse for you. From the 7th form up the star itself is a mineral (js/cutscenes/star-cuts.js).
   State: G.state.star { hits, n, gold, ash, shield, best, done, run: {k, gold}, glow: {mul, left} }.
   Every outcome is written to the save before it is shown, so closing the page changes nothing. */
(() => {
  const { E, clamp, lerp, rng } = G, K = G.dk, TAU = Math.PI * 2, fr = K.fr, hs = K.hsla;
  const FROM = 5, NEED = 800, MAX = 3, ASH = 30, GOLD = 0.08, GMUL = 5, GLOW = 60, TOL = 0.11;
  /* name, en, hue, r: drawn radius (short-side units), risk of the press that leaves it, coins, luck afterwards, yellow, red, star hearts, mineral */
  const S = [null,
    { name: '원시성',     en: 'PROTOSTAR',      hue: 14,  r: 0.13,  risk: 0.04, coin: 1,    luck: 1.5, y: 0,    red: 0,    h: 0 },
    { name: '황색왜성',   en: 'YELLOW DWARF',   hue: 44,  r: 0.15,  risk: 0.08, coin: 1.5,  luck: 2,   y: 5,    red: 0,    h: 0 },
    { name: '청색거성',   en: 'BLUE GIANT',     hue: 210, r: 0.19,  risk: 0.14, coin: 2.5,  luck: 2.5, y: 10,   red: 0,    h: 0 },
    { name: '적색초거성', en: 'RED SUPERGIANT', hue: 8,   r: 0.27,  risk: 0.2,  coin: 4,    luck: 3,   y: 20,   red: 0,    h: 0 },
    { name: '백색왜성',   en: 'WHITE DWARF',    hue: 190, r: 0.075, risk: 0.27, coin: 7,    luck: 4,   y: 40,   red: 5,    h: 1 },
    { name: '중성자별',   en: 'NEUTRON STAR',   hue: 222, r: 0.11,  risk: 0.34, coin: 12,   luck: 5,   y: 70,   red: 15,   h: 1 },
    { name: '펄서',       en: 'PULSAR',         hue: 186, r: 0.09,  risk: 0.42, coin: 22,   luck: 7,   y: 110,  red: 40,   h: 2,  cut: 'st_pulsar' },
    { name: '마그네타',   en: 'MAGNETAR',       hue: 285, r: 0.1,   risk: 0.5,  coin: 42,   luck: 10,  y: 170,  red: 90,   h: 3,  cut: 'st_magnetar' },
    { name: '쿼크별',     en: 'QUARK STAR',     hue: 320, r: 0.12,  risk: 0.58, coin: 85,   luck: 14,  y: 260,  red: 180,  h: 4,  cut: 'st_quark' },
    { name: '블랙홀',     en: 'BLACK HOLE',     hue: 30,  r: 0.12,  risk: 0.66, coin: 180,  luck: 20,  y: 400,  red: 350,  h: 6,  cut: 'st_hole' },
    { name: '퀘이사',     en: 'QUASAR',         hue: 205, r: 0.1,   risk: 0.75, coin: 400,  luck: 30,  y: 700,  red: 700,  h: 9,  cut: 'st_quasar' },
    { name: '태초의 점',  en: 'THE FIRST POINT', hue: 50, r: 0.09,  risk: 1,    coin: 1000, luck: 50,  y: 1500, red: 2000, h: 15, cut: 'st_first' },
  ], LAST = 12;

  /* ================= the twelve forms. Units of the short side, origin at the centre ================= */
  const TEX = {};                                     // a mottled skin, wrapped round a ball by scrolling it
  function skin(key, base, cols, n, r0, r1, seed) {
    if (TEX[key]) return TEX[key];
    const c = TEX[key] = document.createElement('canvas'); c.width = 512; c.height = 256; const q = c.getContext('2d'), r = rng(seed);
    q.fillStyle = base; q.fillRect(0, 0, 512, 256);
    for (let i = 0; i < n; i++) { const x = r() * 512, y = r() * 256, s = lerp(r0, r1, r() * r()), col = cols[Math.floor(r() * cols.length)]; for (const dx of [-512, 0, 512]) { const gr = q.createRadialGradient(x + dx, y, 0, x + dx, y, s); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(x + dx - s, y - s, s * 2, s * 2); } }
    return c;
  }
  function ball(g, r, tex, spin, h, edge = 0.75, path) {
    g.save(); g.beginPath(); if (path) path(); else g.arc(0, 0, r, 0, TAU); g.clip();
    const w = r * 4.4, x = -r * 1.1 - fr(spin) * w; for (let i = 0; i < 2; i++) g.drawImage(tex, x + i * w, -r * 1.1, w + 0.001, r * 2.2);
    const gr = g.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r * 1.05); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, hs(h, 90, 25, edge * 0.4)); gr.addColorStop(1, hs(h, 95, 12, edge));
    g.fillStyle = gr; g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); g.restore();
  }
  const add = (g, f) => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
  function disc(g, r0, r1, sy, t, h0, h1, front, a = 1) {   // half of a glowing disc seen nearly edge-on
    add(g, () => { for (let i = 0; i < 26; i++) { const u = i / 25, r = lerp(r0, r1, u); g.strokeStyle = hs(lerp(h0, h1, u), 100, lerp(88, 42, u), a * lerp(0.75, 0.05, u) * (0.75 + 0.25 * Math.sin(i * 2.3 + t * 3))); g.lineWidth = (r1 - r0) / 20; g.beginPath(); g.ellipse(0, 0, r, r * sy, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke(); }
      for (let i = 0; i < 46; i++) { const u = fr(i * 0.7549), r = lerp(r0, r1, u), an = i * 2.4 + t * 2.2 / (0.4 + u); if (Math.sin(an) > 0 !== front) continue; g.strokeStyle = `rgba(255,250,235,${a * (1 - u) * 0.8})`; g.lineWidth = r0 * 0.022; g.beginPath(); g.ellipse(0, 0, r, r * sy, 0, an, an + 0.25); g.stroke(); } });
  }
  const dipole = (g, r, L, n, t) => { for (let i = 0; i < n; i++) { const a = r * (1.5 + i * L); g.beginPath(); for (let j = 0; j <= 40; j++) { const th = j / 40 * Math.PI, rr = a * Math.sin(th) ** 2 * (1 + 0.03 * Math.sin(t * 7 + j * 0.6 + i)); const x = rr * Math.sin(th), y = -rr * Math.cos(th); j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } };
  const DRAW = [null,
    (g, r, t) => {                                    // a clot of dust falling in on itself
      K.glow(g, 0, 0, r * 4, 14, 90, 35, 0.6); const d = i => { const u = fr(i * 0.7549 - t * 0.05), an = i * 2.399 + t * 0.5 + u * 5, R = r * (0.7 + u * 2.3); return [Math.cos(an) * R, Math.sin(an) * R * 0.42, u, Math.sin(an)]; };
      const dust = f => { for (let i = 0; i < 260; i++) { const [x, y, u, s] = d(i); if (s > 0 !== f) continue; g.fillStyle = hs(12 + (i % 5) * 7, 70, 28 + (1 - u) * 45, (1 - u * 0.8) * 0.9); const q = r * (0.02 + (i % 7) * 0.008); g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); } };
      g.save(); g.rotate(-0.35); dust(false); K.glow(g, 0, 0, r * (1.15 + 0.1 * Math.sin(t * 2.3)), 18, 100, 60, 0.95); K.glow(g, 0, 0, r * 0.45, 35, 100, 85, 0.9); dust(true); g.restore();
    },
    (g, r, t) => {                                    // a quiet yellow sun, with loops of fire on its edge
      K.glow(g, 0, 0, r * 3.6, 42, 100, 55, 0.8); add(g, () => { for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.06, q = r * (0.16 + 0.07 * Math.sin(t * 0.9 + i * 2)); g.save(); g.rotate(a); g.translate(r * 0.97, 0); for (const [w, l, o] of [[0.07, 50, 0.4], [0.025, 80, 0.9]]) { g.strokeStyle = hs(26, 100, l, o); g.lineWidth = r * w; g.beginPath(); g.ellipse(0, 0, q * 1.7, q, 0, -TAU / 4, TAU / 4); g.stroke(); } g.restore(); } });
      ball(g, r, skin('sun', '#ffb52e', ['rgba(255,240,150,.8)', 'rgba(230,110,10,.6)', 'rgba(255,205,80,.7)'], 520, 5, 18, 4), t * 0.03, 30, 0.6);
    },
    (g, r, t) => {                                    // huge, blue, blowing itself away
      K.glow(g, 0, 0, r * 3.4, 212, 100, 58, 0.95); add(g, () => { for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + t * 0.05, l = r * (1.6 + 0.9 * Math.abs(Math.sin(i * 4.7 + t * 0.7))); g.fillStyle = hs(205, 100, 75, 0.17); g.beginPath(); g.moveTo(Math.cos(a - 0.05) * r * 0.9, Math.sin(a - 0.05) * r * 0.9); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.lineTo(Math.cos(a + 0.05) * r * 0.9, Math.sin(a + 0.05) * r * 0.9); g.fill(); } for (let i = 0; i < 3; i++) { const q = fr(t * 0.35 + i / 3); K.ring(g, 0, 0, r * (1 + q * 1.5), r * 0.02 * (1 - q), hs(200, 100, 85, (1 - q) * 0.7)); } });
      ball(g, r, skin('blue', '#6fb4ff', ['rgba(255,255,255,.75)', 'rgba(40,90,255,.5)', 'rgba(170,220,255,.7)'], 160, 14, 50, 8), t * 0.08, 222, 0.55);
    },
    (g, r, t) => {                                    // swollen and boiling, its edge never still
      K.glow(g, 0, 0, r * 2.1, 6, 100, 42, 0.9); const rim = a => r * (1 + 0.035 * Math.sin(a * 5 + t * 1.1) + 0.025 * Math.sin(a * 9 - t * 1.7) + 0.015 * Math.sin(a * 17 + t * 2.3));
      for (let i = 0; i < 9; i++) { const q = fr(t * 0.22 + i * 0.377), a = i * 2.4 + Math.floor(t * 0.22 + i * 0.377) * 1.7, R = r * (0.95 + q * 0.5); g.fillStyle = hs(16, 100, 60 - q * 30, 1 - q); g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, r * 0.06 * (1 - q * 0.6), 0, TAU); g.fill(); }
      ball(g, r * 1.08, skin('red', '#d8301a', ['rgba(255,150,60,.75)', 'rgba(70,0,6,.8)', 'rgba(255,90,40,.6)', 'rgba(110,8,8,.7)'], 90, 24, 80, 15), t * 0.018, 0, 0.9, () => { for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, R = rim(a); i ? g.lineTo(Math.cos(a) * R, Math.sin(a) * R) : g.moveTo(R, 0); } });
    },
    (g, r, t) => {                                    // what is left: an ember inside the flower it threw off
      add(g, () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.save(); g.rotate(i / 6 * Math.PI + j * 0.26 + t * 0.04 * (j % 2 ? -1 : 1)); g.strokeStyle = hs([330, 285, 190, 165][j], 85, 66, 0.34); g.lineWidth = r * 0.06; g.fillStyle = hs([330, 285, 190, 165][j], 90, 50, 0.045); g.beginPath(); g.ellipse(0, 0, r * (3.7 - j * 0.6) * (1 + 0.03 * Math.sin(t + j)), r * (1.5 - j * 0.2), 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } });
      K.glow(g, 0, 0, r * 2.2, 190, 80, 75, 0.6); K.glow(g, 0, 0, r * 1.2, 200, 40, 96, 0.9); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); g.fill();
    },
    (g, r, t) => {                                    // a city's width, a sun's weight: a crust of iron, and space bent round it
      add(g, () => { for (let i = 0; i < 9; i++) { const R = r * (1.35 + i * 0.27), a = i * 1.9 + t * (0.5 - i * 0.04); g.strokeStyle = hs(222, 80, 80, 0.55 - i * 0.05); g.lineWidth = r * 0.018; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(0, 0, R, a + j * 2.1, a + j * 2.1 + 1.1 - i * 0.07); g.stroke(); } } });
      K.glow(g, 0, 0, r * 2.6, 222, 100, 65, 0.8); ball(g, r, skin('iron', '#8aa4d8', ['rgba(235,245,255,.7)', 'rgba(30,45,110,.7)'], 110, 10, 40, 21), t * 0.5, 228, 0.85);
      g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.strokeStyle = 'rgba(225,240,255,.6)'; g.lineWidth = r * 0.014; for (let i = 0; i < 8; i++) { const q = Math.cos(fr(i / 8 + t * 0.25) * Math.PI); g.beginPath(); g.ellipse(0, 0, Math.abs(q) * r, r, 0, q > 0 ? -TAU / 4 : TAU / 4, q > 0 ? TAU / 4 : TAU * 0.75); g.stroke(); } for (let i = 1; i < 6; i++) { const y = lerp(-r, r, i / 6); g.beginPath(); g.moveTo(-r, y); g.lineTo(r, y); g.stroke(); } g.restore();
    },
    (g, r, t) => {                                    // the same star with its lamp lit
      const a = t * 2.6, c = Math.cos(a), tilt = -0.45, len = 1.6, fl = Math.max(0, Math.sin(a)) ** 14;
      g.save(); g.rotate(tilt); for (const s of [-1, 1]) { const x = c * len * s, y = -0.5 * len * s, w = 0.05 + 0.12 * Math.max(0, Math.sin(a) * s); K.beam(g, 0, 0, x, y, r * 0.2, w * 2.4, 186, 100, 70, 0.35); K.beam(g, 0, 0, x, y, r * 0.09, w, 186, 100, 90, 0.85); } g.restore();
      add(g, () => { for (let i = 0; i < 4; i++) { const q = fr(t * 2.6 / TAU * 2 / 4 + i / 4); K.ring(g, 0, 0, r * (1 + q * 4), r * 0.05 * (1 - q), hs(186, 100, 80, (1 - q) * 0.6)); } });
      K.glow(g, 0, 0, r * (3 + fl * 5), 186, 100, 70, 0.9); ball(g, r, skin('iron', '#8aa4d8', ['rgba(235,245,255,.7)', 'rgba(30,45,110,.7)'], 110, 10, 40, 21), t * 1.2, 190, 0.7); K.glow(g, 0, 0, r * 1.4, 186, 60, 95, 0.4 + fl * 0.6);
    },
    (g, r, t) => {                                    // a magnet the size of a town: field lines you can see
      K.glow(g, 0, 0, r * 4.2, 288, 100, 45, 0.7); g.save(); g.rotate(0.35 + Math.sin(t * 0.4) * 0.12);
      add(g, () => { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); for (const [w, l, a] of [[0.09, 45, 0.22], [0.022, 82, 0.85]]) { g.lineWidth = r * w; g.strokeStyle = hs(s > 0 ? 292 : 158, 100, l, a); dipole(g, r, 0.75, 6, t); } g.restore(); } });
      ball(g, r, skin('mag', '#7a2ad8', ['rgba(255,170,255,.75)', 'rgba(20,0,50,.8)', 'rgba(90,255,190,.35)'], 80, 14, 44, 33), t * 0.7, 285, 0.85); g.restore();
      const st = Math.floor(t * 5); for (let i = 0; i < 3; i++) { const a = K.fr(Math.sin(st * 7.7 + i * 3.1) * 43758) * TAU; if ((st + i) % 2) K.zap(g, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 0.5) * r * 3.6, Math.sin(a + 0.5) * r * 3.6, st * 9 + i, i ? 292 : 158, r * 0.02, 0.9); }
    },
    (g, r, t) => {                                    // no atoms any more: three colours that cannot be parted
      const P = [0, 1, 2].map(i => { const a = i / 3 * TAU + t * 0.9, q = r * (0.62 + 0.16 * Math.sin(t * 2.4 + i * 2)); return [Math.cos(a) * q, Math.sin(a) * q]; }), H = [350, 128, 218];
      const V = [], ph = (1 + Math.sqrt(5)) / 2; for (const a of [-1, 1]) for (const b of [-ph, ph]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
      const rot = V.map(([x, y, z]) => { const c = Math.cos(t * 0.5), s = Math.sin(t * 0.5), X = x * c - z * s, Z = x * s + z * c, d = Math.cos(t * 0.33), e = Math.sin(t * 0.33); return [X, y * d - Z * e]; });
      add(g, () => { [[-0.05, 350], [0, 128], [0.05, 218]].forEach(([o, h], n) => { g.strokeStyle = hs(h, 100, 62, 0.75); g.lineWidth = r * 0.022; g.beginPath(); for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]) - 2) < 0.01) { const f = r * 0.62; g.moveTo(rot[i][0] * f + o * r * Math.sin(t * 3 + n), rot[i][1] * f); g.lineTo(rot[j][0] * f + o * r * Math.sin(t * 3 + n), rot[j][1] * f); } g.stroke(); });
        for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3]; for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = r * 0.02; g.beginPath(); for (let j = 0; j <= 14; j++) { const u = j / 14, w = Math.sin(u * Math.PI) * Math.sin(u * 14 + t * 9 + k * 2) * r * 0.1; const x = lerp(a[0], b[0], u) + w, y = lerp(a[1], b[1], u) + w; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } } });
      P.forEach(([x, y], i) => { K.glow(g, x, y, r * 1.5, H[i], 100, 55, 0.8); K.glow(g, x, y, r * 0.42, H[i], 70, 90, 1); });
    },
    (g, r, t) => {                                    // the light bends over the top of it, and under
      K.glow(g, 0, 0, r * 5, 26, 100, 40, 0.6); g.save(); g.rotate(-0.16); disc(g, r * 1.25, r * 3.7, 0.17, t, 42, 10, false);
      add(g, () => { for (let i = 0; i < 12; i++) { const u = i / 11, R = r * lerp(1.12, 1.75, u); g.strokeStyle = hs(lerp(46, 14, u), 100, lerp(85, 45, u), lerp(0.7, 0.05, u)); g.lineWidth = r * 0.06; g.beginPath(); g.ellipse(0, -r * 0.06 * u, R, R * 0.98, 0, 0, TAU); g.stroke(); } });
      g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, r * 1.04, 0, TAU); g.fill(); K.ring(g, 0, 0, r * 1.05, r * 0.03, 'rgba(255,246,220,.95)'); disc(g, r * 1.12, r * 3.7, 0.17, t, 46, 10, true); g.restore();
    },
    (g, r, t) => {                                    // the hole fed until it outshines a galaxy: two jets to the end of the sky
      g.save(); g.rotate(0.3); for (const s of [-1, 1]) { K.beam(g, 0, 0, 0, s * 1.8, r * 0.5, r * 2.6, 215, 100, 60, 0.5); K.beam(g, 0, 0, 0, s * 1.8, r * 0.2, r * 0.7, 200, 100, 88, 1); add(g, () => { for (let i = 0; i < 12; i++) { const q = fr(i / 12 + t * 0.45), y = s * (r + q * 1.4); K.glow(g, Math.sin(q * 22 - t * 5) * r * 0.4 * (0.4 + q), y, r * (0.35 + q * 0.6), 205, 100, 80, (1 - q) * 0.8); } }); }
      disc(g, r * 0.7, r * 4.6, 0.26, t * 1.6, 190, 262, false); K.glow(g, 0, 0, r * 3.4, 205, 100, 75, 1); K.glow(g, 0, 0, r * 1.5, 200, 60, 97, 1); disc(g, r * 0.7, r * 4.6, 0.26, t * 1.6, 190, 262, true, 0.9); g.restore();
    },
    (g, r, t) => {                                    // everything it has been, going back into one point
      add(g, () => { for (let i = 0; i < 11; i++) { const h = S[i + 1].hue; for (let j = 0; j < 26; j++) { const u = fr(j / 26 + t * 0.12 + i * 0.09), a = i / 11 * TAU + u * 5 - t * 0.5, R = r * 5.4 * (1 - u) ** 1.6; g.fillStyle = hs(h, 100, 68, u * 0.85); g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, r * 0.06 * (1.3 - u), 0, TAU); g.fill(); } } });
      const cg = g.createConicGradient(t * 0.6, 0, 0); for (let i = 0; i <= 12; i++) cg.addColorStop(i / 12, hs(i * 30, 100, 68)); add(g, () => { for (const [R, w, a] of [[1, 0.05, 0.95], [1.06, 0.18, 0.25], [1.5, 0.012, 0.6], [2.1, 0.008, 0.4]]) K.ring(g, 0, 0, r * R, r * w, cg), g.globalAlpha = a; });
      K.glow(g, 0, 0, r * (1.5 + 0.2 * Math.sin(t * 5)), 50, 60, 95, 1); K.glow(g, 0, 0, r * 0.4, 50, 10, 100, 1); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r * 0.09, 0, TAU); g.fill();
    },
  ];
  const draw = (g, k, r, t) => { g.save(); g.lineCap = g.lineJoin = 'round'; DRAW[k](g, r, t); g.restore(); };

  /* ================= state ================= */
  const ST = () => { const s = G.state; if (!s.star || typeof s.star !== 'object') s.star = {}; const q = s.star; for (const k of ['hits', 'n', 'gold', 'ash', 'shield', 'best', 'done']) if (!(q[k] >= 0)) q[k] = 0; return q; };
  const open = () => !G.config.viewer && G.state.maxZone >= FROM;
  const waiting = () => ST().n + ST().gold;
  const mulOf = () => { const w = ST().glow; return w && w.left > 0 ? w.mul : 1; };
  function onHit(auto) {
    if (auto || G.state.zone < FROM || !open()) return 1;
    const s = ST();
    if (s.n < MAX && ++s.hits >= NEED) { s.hits = 0; s.n++; G.save(); G.audio.potion(); G.buzz && G.buzz([30, 30, 60]); G.emit('toast', '별이 하나 모였습니다'); paint(); btn.classList.remove('up'); void btn.offsetWidth; btn.classList.add('up'); }
    return mulOf();
  }
  function give(kind) { if (!open() || ST().gold >= 9) return false; ST().gold++; G.save(); paint(); return true; }
  // what the star is worth right now: coins follow your own luck and pickaxe, so it never goes stale
  function worth(run) {
    const s = S[run.k], m = run.gold ? GMUL : 1, st = G.stats;
    return { coins: Math.floor((st.luck() * 3000 * st.coinMul() * (1 + st.val('reward')) + st.clickValue() * 500) * s.coin * m), luck: s.luck, y: s.y * m, red: s.red * m, h: s.h * m, cut: s.cut };
  }
  const riskOf = (k, perfect) => S[k].risk * (perfect ? 2 / 3 : 1);
  function rollPress(perfect) {                       // the outcome, saved at once
    const s = ST(), k = s.run.k, lost = Math.random() < riskOf(k, perfect); let res = 'up';
    if (!lost) s.run.k++;
    else if (s.shield > 0) { s.shield = 0; res = 'saved'; }
    else { s.run = null; s.ash = Math.min(ASH * 2 - 1, s.ash + k); res = 'lost'; }
    if (s.ash >= ASH && !s.shield) { s.ash -= ASH; s.shield = 1; }
    if (s.run) s.best = Math.max(s.best, s.run.k);
    G.save(); return res;
  }
  function takeOut() {
    const s = ST(), w = worth(s.run), k = s.run.k; G.addCoins(w.coins); G.state.yellow = (G.state.yellow || 0) + w.y; G.state.red = (G.state.red || 0) + w.red;
    s.glow = { mul: w.luck, left: GLOW }; s.best = Math.max(s.best, k); s.done++; s.run = null;
    if (w.h) G.inv.add('neoncube', w.h, true);
    G.save(); G.emit('change'); return w;
  }

  /* ================= the button, beside the bag ================= */
  const btn = document.createElement('button'); btn.id = 'btnStar'; btn.type = 'button'; btn.className = 'bevel'; btn.hidden = true; btn.setAttribute('aria-label', '별 압축');
  btn.innerHTML = '<canvas width="76" height="76"></canvas><span></span><i></i>'; document.body.appendChild(btn);
  const bc = btn.querySelector('canvas').getContext('2d'), bl = btn.querySelector('span'), bn = btn.querySelector('i');
  function paint() {
    if (!G.state) return; btn.hidden = !open(); if (btn.hidden) return; const s = ST(), w = waiting(), gl = mulOf();
    const tx = s.run ? '이어하기' : gl > 1 ? `행운 x${gl}` : w ? '별 압축' : Math.floor(s.hits / NEED * 100) + '%'; if (bl.textContent !== tx) bl.textContent = tx;
    bn.textContent = gl > 1 ? Math.ceil(s.glow.left) : w || ''; btn.classList.toggle('ready', !!(s.run || w)); btn.classList.toggle('glow', gl > 1);
  }
  function drawBtn() {
    if (document.hidden || busy() || btn.hidden || !btn.getClientRects().length) return; const s = ST(), t = performance.now() / 1000, w = waiting(), p = s.run || w ? 1 : s.hits / NEED, col = s.gold ? '#ffd766' : '#8ab4ff';
    bc.setTransform(2, 0, 0, 2, 0, 0); bc.clearRect(0, 0, 38, 38); bc.lineWidth = 2.4; bc.strokeStyle = 'rgba(255,255,255,.12)'; bc.beginPath(); bc.arc(19, 19, 17, 0, TAU); bc.stroke(); bc.strokeStyle = col; bc.beginPath(); bc.arc(19, 19, 17, -TAU / 4, -TAU / 4 + TAU * p); bc.stroke();
    bc.save(); bc.beginPath(); bc.arc(19, 19, 15.5, 0, TAU); bc.clip(); bc.translate(19, 19); const k = s.run ? s.run.k : w ? 2 : 1; bc.globalAlpha = w || s.run ? 1 : 0.35 + p * 0.5; bc.scale(38, 38); draw(bc, k, k === 4 ? 0.27 : k > 4 ? 0.09 : 0.17, t); bc.restore();
  }
  setInterval(drawBtn, 90); setInterval(paint, 500);
  btn.addEventListener('click', () => {
    G.audio.init(); const s = ST();
    if (!s.run && !waiting()) { G.audio.tab(); G.emit('toast', G.state.zone >= FROM ? `손으로 ${G.fmtInt(NEED - s.hits)}번 더 캐면 별이 모입니다` : '6번째 맵부터 손으로 캐면 별이 모입니다'); return; }
    enter();
  });

  /* ================= the stage ================= */
  const box = document.createElement('div'); box.id = 'starStage'; box.hidden = true;
  box.innerHTML = `<canvas></canvas><div class="sthead"><div class="stpips">${S.slice(1).map((s, i) => `<i data-k="${i + 1}" style="--h:${s.hue}"></i>`).join('')}</div><small></small><b></b><em></em></div>
    <div class="stcall"></div><button class="stx" type="button" aria-label="닫기">×</button>
    <div class="stfoot"><div class="stworth"></div><div class="stbtns"><button class="buy bevel stout" type="button"><span></span></button><button class="buy bevel ready stpress" type="button"><span></span></button></div><p></p></div>`;
  document.body.appendChild(box);
  const $ = q => box.querySelector(q), cv = $('canvas'), g = cv.getContext('2d');
  let on = false, W = 0, H = 0, raf = 0, k = 1, gold = 0, mode = 'idle', at = 0, dur = 0, res = null, hit = false, ring0 = 0, shake = 0, white = 0, pendCut = null, bits = [], callT = 0;
  const busy = () => on;
  const now = () => performance.now() / 1000;
  const period = () => 1.75 - k * 0.07;
  const ringAt = t => lerp(2.5, 0.5, fr((t - ring0) / period()));                     // in star radii; 1 = the edge
  function fit() { const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  function enter() {
    const s = ST(); if (on || G.cutscenes.active || (G.boss && G.boss.active)) return;
    let fresh = false;
    if (!s.run) { if (s.gold > 0) { s.gold--; s.run = { k: 1, gold: 1 }; } else if (s.n > 0) { s.n--; s.run = { k: 1, gold: Math.random() < GOLD ? 1 : 0 }; } else return; fresh = true; G.save(); }
    on = true; k = s.run.k; gold = s.run.gold; mode = 'idle'; ring0 = now(); bits = []; res = null; white = 0; shake = 0; pendCut = null; if (G.ui) G.ui.closePanel(); document.body.classList.add('starring');
    box.hidden = false; fit(); void box.offsetWidth; box.classList.add('show'); show(); if (fresh) { G.audio.blast(gold ? 6 : 2); call(gold ? '황금 별 · 보상 5배' : S[1].name, gold ? 'gold' : ''); } cancelAnimationFrame(raf); loop();
  }
  function leave() {
    if (!on || mode === 'press') return; on = false; box.classList.remove('show'); document.body.classList.remove('starring'); setTimeout(() => { if (!on) box.hidden = true; }, 260); cancelAnimationFrame(raf); paint(); G.emit('change');
    if (pendCut) { const c = G.cutscenes.byId[pendCut]; pendCut = null; if (c) G.game.grantCut(c); }
  }
  function call(txt, cls = '') { const c = $('.stcall'); c.textContent = txt; c.className = 'stcall ' + cls; void c.offsetWidth; c.classList.add('go'); }
  const chips = w => [`<b class="c">+${G.fmt(w.coins)} 코인</b>`, `<span>${GLOW}초간 행운 x${w.luck}</span>`, w.y ? `<span class="y">옐로우 ${G.fmtInt(w.y)}</span>` : '', w.red ? `<span class="r">레드 ${G.fmtInt(w.red)}</span>` : '', w.h ? `<span class="h">별의 심장 ${w.h}</span>` : '', w.cut ? `<span class="m">별 광물 · ${G.cutscenes.byId[w.cut].name}</span>` : ''].join('');
  function show(w) {
    const s = ST(), d = S[k], pr = $('.stpress'), out = $('.stout'), lost = mode === 'lost', done = mode === 'done', end = lost || done, press = mode === 'press';
    box.style.setProperty('--h', gold ? 46 : d.hue); box.classList.toggle('gold', !!gold); box.classList.toggle('pressing', press);
    box.querySelectorAll('.stpips i').forEach(i => { const q = +i.dataset.k; i.className = lost ? '' : q < k ? 'on' : q === k ? 'on now' : ''; });
    $('.sthead small').textContent = lost ? 'COLLAPSED' : d.en; $('.sthead b').textContent = lost ? '붕괴' : d.name; $('.sthead em').textContent = `${k} / ${LAST}단계${s.best ? ` · 최고 ${s.best}` : ''}`;
    $('.stworth').innerHTML = lost ? `<span>별의 재 ${s.ash} / ${ASH}</span>${s.shield ? '<span class="h">보호막 준비됨</span>' : ''}` : `<small>${done ? '받은 보상' : '지금 꺼내면'}</small>${chips(w || worth({ k, gold }))}`;
    out.hidden = lost; pr.hidden = !end && k >= LAST; out.disabled = pr.disabled = press;
    out.firstChild.textContent = done ? '확인' : '꺼내기'; pr.firstChild.innerHTML = end ? (waiting() ? `다음 별 (${waiting()})` : '확인') : `압축 <i>붕괴 ${Math.round(d.risk * 100)}%</i>`;
    if (done && (!waiting() || pendCut)) pr.hidden = true;
    $('.stfoot p').textContent = lost ? (s.shield ? '' : `재 ${ASH}개가 모이면 붕괴를 한 번 막아줍니다`) : end ? '' : k >= LAST ? '더 압축할 수 없습니다' : `고리가 별에 닿을 때 누르면 붕괴 ${Math.round(riskOf(k, true) * 100)}%${s.shield ? ' · 보호막이 한 번 막아줍니다' : ''}`;
  }
  function press() {
    if (mode !== 'idle' || k >= LAST) return; const rr = ringAt(now()); hit = Math.abs(rr - 1) <= TOL; res = rollPress(hit); mode = 'press'; at = now(); dur = 0.75 + k * 0.11;
    if (hit) { call('PERFECT', 'perf'); G.audio.tone({ f: 1318, type: 'triangle', d: 0.35, v: 0.12 }); G.audio.tone({ f: 1976, type: 'sine', t: 0.06, d: 0.5, v: 0.1 }); }
    G.audio.tone({ f: 60 + k * 8, f2: 240 + k * 60, type: 'sawtooth', d: dur, v: 0.05, a: dur * 0.9 }); G.audio.noise({ d: dur, v: 0.1, f: 200, f2: 2600 + k * 200, q: 2, a: dur * 0.92 }); G.buzz && G.buzz(20); show();
  }
  function settle() {                                 // the held breath ends
    const c = S[k];
    if (res === 'lost') { mode = 'lost'; burst(150, c.hue, 1.5); shake = 1; G.audio.shatter('void'); G.audio.tone({ f: 110, f2: 32, type: 'sawtooth', d: 1.3, v: 0.16 }); G.buzz && G.buzz([80, 40, 160]); call('붕괴', 'bad'); }
    else if (res === 'saved') { mode = 'idle'; shake = 0.8; white = 0.4; G.audio.crack('glass', 1); G.audio.potion(); call('보호막이 막아냈습니다', 'perf'); burst(50, 190, 1); }
    else { k++; mode = 'idle'; shake = 0.4 + k * 0.05; white = 0.35 + k * 0.045; burst(40 + k * 8, S[k].hue, 0.8 + k * 0.06); G.audio.blast(Math.min(8, Math.floor(k * 0.75))); if (k >= 7) G.audio.shatter('glass'); G.buzz && G.buzz(20 + k * 8); call(S[k].name, k >= 7 ? 'big' : ''); }
    ring0 = now(); at = now(); show(); paint();
  }
  function cash() {
    if (mode !== 'idle') return; const w = takeOut(); pendCut = w.cut || null; mode = 'done'; at = now(); white = 1; shake = 1; burst(120 + k * 14, S[k].hue, 2); burst(60, 46, 1.4); G.audio.blast(Math.min(8, 3 + Math.floor(k / 2))); G.audio.pour(12); G.buzz && G.buzz([50, 30, 90]); call('초신성', gold ? 'gold' : 'big'); show(w); paint();
  }
  function burst(n, h, v) { n = Math.round(n * G.fxK()); for (let i = 0; i < n && bits.length < 420; i++) { const a = Math.random() * TAU, s = v * (0.15 + Math.random() ** 2 * 0.9); bits.push({ x: 0, y: 0, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, d: 0.5 + Math.random() * 0.9, h: h + (Math.random() - 0.5) * 40, s: 0.002 + Math.random() * 0.006 }); } }
  $('.stpress').addEventListener('pointerdown', e => { e.preventDefault(); G.audio.init(); if (mode === 'idle') press(); });          // on the way down: timing matters
  $('.stpress').addEventListener('click', () => { if ((mode === 'lost' || mode === 'done') && now() - at > 0.5) { if (waiting() && !pendCut) { on = false; enter(); } else leave(); } });
  $('.stout').addEventListener('click', () => { if (mode === 'idle') cash(); else if (mode === 'done' && now() - at > 0.5) leave(); });
  $('.stx').addEventListener('click', () => { G.audio.tab(); leave(); });
  addEventListener('resize', () => { if (on) fit(); });
  addEventListener('keydown', e => { if (!on) return; e.stopImmediatePropagation(); if (e.repeat) { e.preventDefault(); return; } if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (mode === 'idle') { if (k < LAST) press(); else cash(); } else if (now() - at > 0.6) leave(); } else if (e.code === 'Escape') leave(); }, true);

  let lt = 0;
  function loop() {
    if (!on) return; raf = requestAnimationFrame(loop); const t = now(), dt = Math.min(0.05, t - lt); lt = t; if (mode === 'press' && t - at >= dur) settle(); frame(t, dt);
  }
  function frame(t, dt) {
    const m = Math.min(W, H), hi = G.opt('fx') !== 'low', d = S[k], pr = mode === 'press' ? clamp((t - at) / dur) : 0, h = d.hue, cx = W / 2, cy = H * 0.44, D = Math.hypot(W, H) / m / 2 + 0.1;
    shake = Math.max(0, shake - dt * 1.8); white = Math.max(0, white - dt * 1.5);
    const bg = g.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * 0.6); bg.addColorStop(0, hs(h, 60, 9)); bg.addColorStop(0.5, hs(h + 20, 60, 4)); bg.addColorStop(1, '#010103'); g.globalAlpha = 1; g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.save(); const sh = shake + pr * pr * 0.5; g.translate(cx + Math.sin(t * 91) * sh * m * 0.014, cy + Math.cos(t * 113) * sh * m * 0.014); g.scale(m, m); g.lineCap = 'round';
    // the sky: drifting, then dragged in while it is pressed
    const n = hi ? 150 : 50; g.fillStyle = '#fff'; g.strokeStyle = hs(h, 90, 82, 0.6); g.lineWidth = 0.002;
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + t * 0.01, z = fr(i * 0.7549), u = pr ? fr(z - pr * pr * (1.2 + z)) : z, R = 0.12 + u * D; g.globalAlpha = 0.2 + 0.6 * fr(i * 0.377); const x = Math.cos(a) * R, y = Math.sin(a) * R; if (pr > 0.15) { g.beginPath(); g.moveTo(x, y); const R2 = R + 0.12 * pr; g.lineTo(Math.cos(a) * R2, Math.sin(a) * R2); g.stroke(); } else g.fillRect(x, y, 0.0028, 0.0028); }
    g.globalAlpha = 1;
    const since = t - at;
    if (mode === 'lost') { const q = Math.min(1, since / 1.2); for (let i = 0; i < 3; i++) K.ring(g, 0, 0, E.outCubic(clamp(q - i * 0.12)) * 0.9, 0.012 * (1 - q), hs(h, 90, 65, 1 - q)); K.glow(g, 0, 0, 0.3 * (1 - q) + 0.03, h, 90, 50, 0.7 * (1 - q) + 0.12); for (let i = 0; i < 40; i++) { const a = i * 2.4, R = 0.03 + fr(i * 0.7549) * 0.3 * E.outCubic(q); g.fillStyle = `rgba(150,150,165,${0.5 * fr(i * 0.31)})`; g.fillRect(Math.cos(a) * R, Math.sin(a) * R + since * 0.004, 0.005, 0.005); } }
    else if (mode === 'done') { const q = Math.min(1, since / 1.6), e = E.outCubic(q); add(g, () => { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + t * 0.05, l = 0.25 + 0.5 * e * (0.6 + 0.4 * Math.sin(i * 5.1)); g.fillStyle = hs(gold ? 46 : h, 100, 72, 0.13); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.04) * l, Math.sin(a - 0.04) * l); g.lineTo(Math.cos(a + 0.04) * l, Math.sin(a + 0.04) * l); g.fill(); } for (let i = 0; i < 3; i++) K.ring(g, 0, 0, e * (0.35 + i * 0.13), 0.008 * (1.2 - q), hs(h + i * 20, 100, 75, 0.8 - q * 0.6)); }); K.glow(g, 0, 0, 0.5, gold ? 46 : h, 100, 65, 0.9); K.glow(g, 0, 0, 0.16, h, 40, 95, 1); g.save(); g.scale(1 / m, 1 / m); G.tx.gem(g, 'octa', 0, 0, 0.12 * m * K.pop(clamp(since / 0.7)), gold ? 46 : h, t * 1000, { glow: 1.2 }); g.restore(); }
    else {
      const born = mode === 'idle' ? E.outBack(clamp((t - at) / 0.45)) : 1, sq = 1 - 0.55 * E.inCubic(pr) + Math.sin(t * 60) * 0.03 * pr, r = d.r * Math.max(0.05, at ? born : 1) * sq;
      if (gold) K.glow(g, 0, 0, d.r * 4.5, 46, 100, 55, 0.55 + 0.15 * Math.sin(t * 3)); draw(g, k, r, t); if (gold) add(g, () => { for (let i = 0; i < 18; i++) { const q = fr(i * 0.7549 + t * 0.25), a = i * 2.4 + t * 0.4, R = d.r * (1.2 + q * 1.6); g.fillStyle = hs(48, 100, 78, 1 - q); g.beginPath(); g.arc(Math.cos(a) * R, Math.sin(a) * R, 0.004, 0, TAU); g.fill(); } });
      if (mode === 'press') { for (let i = 0; i < 3; i++) K.ring(g, 0, 0, d.r * (1 + (1 - fr(pr * 2.5 + i / 3)) * 2.4), 0.003, hs(h, 100, 85, 0.6 * pr)); K.glow(g, 0, 0, d.r * 2.6 * pr, h, 60, 92, pr * pr); }
      else if (k < LAST) { const rr = ringAt(t), ok = Math.abs(rr - 1) <= TOL; K.ring(g, 0, 0, d.r, 0.0035, 'rgba(255,255,255,.55)'); K.ring(g, 0, 0, d.r * rr, ok ? 0.012 : 0.006, ok ? '#ffffff' : hs(h, 100, 78, clamp((2.5 - rr) * 2) * clamp((rr - 0.5) * 6))); }
      if (ST().shield) { g.save(); g.setLineDash([0.02, 0.014]); g.lineDashOffset = -t * 0.03; K.ring(g, 0, 0, d.r * 1.32, 0.004, 'rgba(120,240,255,.8)'); g.restore(); }
    }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.l -= dt / b.d; if (b.l <= 0) { bits.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.985; b.vy *= 0.985; g.fillStyle = hs(b.h, 100, 72, b.l); g.beginPath(); g.arc(b.x, b.y, b.s * (0.4 + b.l), 0, TAU); g.fill(); }
    g.restore();
    if (white > 0) { g.fillStyle = `rgba(255,255,255,${Math.min(1, white) * 0.85 * G.flashMul()})`; g.fillRect(0, 0, W, H); }
  }

  let last = 0;
  setInterval(() => {                                  // the glow left by a star runs out only while you can use it
    const t = now(), dt = Math.min(1, t - last); last = t; if (!G.state || on || G.cutscenes.active || document.hidden) return; const w = ST().glow; if (w && w.left > 0) w.left = Math.max(0, w.left - dt);
  }, 250);
  G.on('ready', paint); G.on('change', paint);
  G.star = { onHit, give, open, busy, enter, draw, forms: S, NEED, worth, riskOf, state: ST, _: { press, cash, leave, frame, set: (a, b, c = 0) => { k = a; mode = b; gold = c; at = now() - 1; show(); } } };
})();
