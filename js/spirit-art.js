/* AMETHYST - the tools the spirits are drawn with: cut facets, spikes, fire, eggs. The spirits: js/spirit-forms.js.
   Everything is drawn in a unit space (body radius ~1, y down) so one drawing serves the field
   (30px), the window (100px) and the birth scenes (half the screen).
     G.spiritArt.draw(g, id, x, y, r, t, { look:[x,y], blink, star, aura, happy, sil, a })
     G.spiritArt.egg(g, kind, x, y, r, t, { crack:0..1, col, wob })
     G.spiritArt.thumb(id, px, sil)  -> cached data URL */
(() => {
  const TAU = Math.PI * 2, { rng, clamp } = G, sin = Math.sin, cos = Math.cos;
  const LIGHT = -2.25;                                   // the key light: upper left

  /* what merging does to the look: each star is a form with its own colours, and (behind, below) more
     of an entourage. Every colour the drawings use passes through hsl(), so a form recolours all of them */
  const wrap = h => ((h % 360) + 360) % 360, near = (h, c, w) => c + (wrap(h - c + 180) - 180) / 180 * w;
  const FORMS = [null,
    { name: '원형' },
    { name: '각성', f: (h, s, l) => [h + 48, s, l] },
    { name: '격노', f: (h, s, l) => [h + 118, s, l] },
    { name: '초극', f: (h, s, l) => [h + 196, s, l] },
    { name: '황금', f: (h, s, l) => [near(h, 44, 15), Math.max(s, 82), l * 1.06] },
    { name: '심연', f: (h, s, l) => [near(h, 352, 15), Math.max(s, 85), l * 0.8] },
    { name: '성광', f: (h, s, l) => [near(h, 206, 24), s * 0.6, 40 + l * 0.58] },
    { name: '프리즘', f: (h, s, l, t) => [h + t * 75 + l * 2.2, 100, l * 1.08] }];
  // 금단 (rank 9) become something else entirely with every star: js/spirit-evo.js holds all of it
  const formOf = (s, n) => (s && s.rank === 9 && G.spiritArt.EVO ? G.spiritArt.EVO[s.id][n] : FORMS[n]);
  let TINT = null, TT = 0;
  const hueOf = (h, star, t = 0, s) => { const F = formOf(s, star); return F && F.f ? wrap(F.f(h, 80, 60, t)[0]) : h; };
  const hsl = (h, s, l, a = 1) => { if (TINT) [h, s, l] = TINT(h, s, l, TT); return `hsla(${h},${s}%,${Math.min(100, l)}%,${a})`; };
  function entourage(g, n, h, t) {                                       // drawn behind the body, in units of its radius
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 1.6 + n * 0.05, h, 100, 55, 0.1 + n * 0.035); g.restore();
    const ring = (r, w, l, a) => { g.strokeStyle = hsl(h, 100, l, a); g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
    ring(1.5, 0.03, 72, 0.75);
    if (n >= 4) { g.save(); g.rotate(-t * 0.16); const c = n >= 6 ? 20 : 12; for (let i = 0; i < c; i++) spike(g, cos(i / c * TAU) * 1.12, sin(i / c * TAU) * 1.12, i / c * TAU, (i % 2 ? 0.42 : 0.7) + (n >= 6 ? 0.08 : 0), 0.07, h + i * 4, 95, 56, 0.9); g.restore(); }
    if (n >= 5) { g.save(); g.rotate(t * 0.22); ring(1.36, 0.05, 66, 0.9); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.lineWidth = i % 3 ? 0.02 : 0.05; g.beginPath(); g.moveTo(cos(a) * 1.36, sin(a) * 1.36); g.lineTo(cos(a) * 1.5, sin(a) * 1.5); g.stroke(); } g.restore(); }
    if (n >= 6) for (let i = 0; i < 9; i++) flame(g, cos(i / 9 * TAU + 0.35) * 1.25, sin(i / 9 * TAU + 0.35) * 1.05 + 0.3, 0.34, t, h, i * 2);
    if (n >= 7) for (const d of [-1, 1]) for (let i = 5; i >= 0; i--) { const a = -1.15 + i * 0.3 + sin(t * 1.4) * 0.05; spike(g, d * 0.4, 0, d > 0 ? a : Math.PI - a, 2.05 - i * 0.12, 0.13, h + i * 12, 90, 66, 0.9); }
    if (n >= 8) for (let j = 0; j < 2; j++) { g.save(); g.rotate(t * (j ? -0.5 : 0.4)); g.scale(1, 0.36); for (let i = 0; i < 36; i++) { g.strokeStyle = hsl(h + i * 10, 100, 66, 0.95); g.lineWidth = 0.075; g.beginPath(); g.arc(0, 0, 1.86, i / 36 * TAU, (i + 1.1) / 36 * TAU); g.stroke(); } g.restore(); }
  }
  function retinue(g, n, h, t) {                                         // and in front: shards that circle it, a crown
    if (n >= 3) for (let i = 0; i < n; i++) { const a = t * 0.7 + i / n * TAU, x = cos(a) * 1.62, y = sin(a) * 1.5, z = 0.1 + n * 0.008; path(g, [[x, y - z * 1.7], [x + z * 0.7, y], [x, y + z * 1.7], [x - z * 0.7, y]]); g.fillStyle = hsl(h + i * 9, 100, 62); g.fill(); path(g, [[x, y - z * 1.7], [x + z * 0.7, y], [x, y]]); g.fillStyle = hsl(h, 100, 90); g.fill(); }
    if (n >= 7) for (let i = 0; i < 10; i++) { const k = (t * 0.4 + i / 10) % 1; mote(g, sin(i * 7.3) * 1.5, 1.4 - k * 2.9, 0.13 * sin(k * Math.PI), h + i * 12, 88, 0.95); }
  }

  /* ---------------- building blocks ---------------- */
  const path = (g, P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  const ngon = (n, rx, ry = rx, rot = 0, seed = 0, jit = 0.06) => { const r = rng(seed + 11); return Array.from({ length: n }, (_, i) => { const a = rot + (i / n) * TAU, k = 1 - r() * jit; return [cos(a) * rx * k, sin(a) * ry * k]; }); };
  const at = (P, x, y) => P.map(p => [p[0] + x, p[1] + y]);
  function glow(g, x, y, r, h, s, l, a) {
    if (a <= 0 || r <= 0) return;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, hsl(h, s, l, a)); gr.addColorStop(0.4, hsl(h, s, l, a * 0.38)); gr.addColorStop(1, hsl(h, s, l, 0));
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  /* a cut stone filling the outline P: an outer row of facets, an inner row turned half a step, and
     the flat table - lit from the upper left, with a glint that travels round as time passes */
  function mesh(g, P, o) {
    const n = P.length, k = o.k || 0.52, h = o.h, s = o.s == null ? 72 : o.s, l = o.l == null ? 50 : o.l, h2 = o.h2 == null ? h + 22 : o.h2, t = o.t || 0, a = o.a == null ? 1 : o.a;
    let cx = 0, cy = 0; for (const p of P) { cx += p[0] / n; cy += p[1] / n; }
    const ox = cx + (o.ox || 0), oy = cy + (o.oy || 0);
    const I = P.map((p, i) => { const q = P[(i + 1) % n]; return [ox + ((p[0] + q[0]) / 2 - cx) * k, oy + ((p[1] + q[1]) / 2 - cy) * k]; });
    const tri = (A, B, C, bias) => {
      const mx = (A[0] + B[0] + C[0]) / 3 - cx, my = (A[1] + B[1] + C[1]) / 3 - cy, an = Math.atan2(my, mx);
      const d = cos(an - LIGHT), gl = Math.pow(Math.max(0, cos(an - t * 0.55 - bias * 2)), 18) * 26;
      const L = clamp(l + d * 23 + bias * 8 + gl, 4, 96);
      g.fillStyle = hsl(h + (h2 - h) * (0.5 - d * 0.5), s, L, a);
      path(g, [A, B, C]); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 0.012; g.stroke();
    };
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(P[i], P[j], I[i], -0.25); tri(I[i], P[j], I[j], 0.35); }
    // the table, with the light falling across it
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of I) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const tg = g.createLinearGradient(x0, y0, x1, y1);
    tg.addColorStop(0, hsl(h, s, clamp(l + 30, 0, 95), a)); tg.addColorStop(0.45, hsl(h, s, l + 6, a)); tg.addColorStop(1, hsl(h2, s, Math.max(6, l - 14), a));
    path(g, I); g.fillStyle = tg; g.fill();
    if (o.wire !== 0) { g.strokeStyle = hsl(h, 100, 90, 0.16 * a); g.lineWidth = 0.016; g.stroke(); }
    path(g, P);
    // light that bounced back up into the stone, and the dark side
    const bg = g.createRadialGradient(cx - 0.3, cy - 0.45, 0.1, cx, cy, 1.35);
    bg.addColorStop(0, 'rgba(255,255,255,.12)'); bg.addColorStop(0.55, 'rgba(0,0,0,0)'); bg.addColorStop(1, hsl(h2 + 20, 70, 6, 0.5 * a));
    g.fillStyle = bg; g.fill();
    g.strokeStyle = hsl(h, 100, 90, (o.rim == null ? 0.7 : o.rim) * a); g.lineWidth = 0.034; g.lineJoin = 'round'; g.stroke();
  }
  /* a crystal spike growing from (x,y): one lit side, one in shadow */
  function spike(g, x, y, ang, len, w, h, s, l, a = 1) {
    const c = cos(ang), n = sin(ang), at2 = (d, e) => [x + c * d - n * e, y + n * d + c * e];
    const B = at2(0, 0), A1 = at2(len * 0.32, -w), A2 = at2(len * 0.32, w), T = at2(len, 0), lit = cos(ang - Math.PI / 2 - LIGHT) > 0 ? 1 : -1;
    path(g, [B, A1, T]); g.fillStyle = hsl(h, s, l - lit * 13, a); g.fill();
    path(g, [B, A2, T]); g.fillStyle = hsl(h, s, l + lit * 13, a); g.fill();
    path(g, [B, A1, T, A2]); g.strokeStyle = hsl(h, 100, 92, 0.6 * a); g.lineWidth = 0.022; g.lineJoin = 'round'; g.stroke();
  }
  const mote = (g, x, y, r, h, l = 80, a = 1) => { g.fillStyle = hsl(h, 100, l, a); g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
  function flame(g, x, y, r, t, h = 24, seed = 0) {
    g.save(); g.globalCompositeOperation = 'lighter';
    glow(g, x, y - r * 0.5, r * 2, h, 100, 55, 0.4);
    for (let i = 0; i < 3; i++) {
      const k = 1 - i * 0.3, w = sin(t * 9 + i * 1.7 + seed) * 0.16 * r, H = r * (1.7 + 0.3 * sin(t * 13 + i + seed)) * k;
      g.fillStyle = hsl(h + i * 14, 100, 48 + i * 17, 0.9);
      g.beginPath(); g.moveTo(x - r * 0.55 * k, y); g.bezierCurveTo(x - r * 0.8 * k, y - H * 0.5, x - r * 0.1 + w, y - H * 0.55, x + w, y - H);
      g.bezierCurveTo(x + r * 0.15 + w, y - H * 0.55, x + r * 0.85 * k, y - H * 0.45, x + r * 0.55 * k, y); g.quadraticCurveTo(x, y + r * 0.35 * k, x - r * 0.55 * k, y); g.fill();
    }
    g.restore();
  }
  // glowing veins across a dark body
  function veins(g, seed, h, a, n = 5, R = 0.85) {
    const r = rng(seed); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      let an = r() * TAU, x = cos(an) * R, y = sin(an) * R; const P = [[x, y]]; an += Math.PI;
      for (let j = 0; j < 4; j++) { an += (r() - 0.5) * 1.3; x += cos(an) * 0.2; y += sin(an) * 0.2; P.push([x, y]); }
      for (const [w, l, al] of [[0.13, 50, 0.22], [0.06, 58, 0.7], [0.022, 88, 0.95]]) { g.strokeStyle = hsl(h, 100, l, al * a); g.lineWidth = w; g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
    }
    g.restore();
  }
  function arcBolt(g, x0, y0, x1, y1, seed, h, w, amp = 0.16) {
    const r = rng(seed), n = 6; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    const P = []; for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? (r() - 0.5) * amp * 2 : 0; P.push([x0 + (x1 - x0) * k - (y1 - y0) * j, y0 + (y1 - y0) * k + (x1 - x0) * j]); }
    for (const [ww, l, a] of [[4, 55, 0.25], [1.8, 68, 0.8], [0.7, 96, 1]]) { g.strokeStyle = hsl(h, 100, l, a); g.lineWidth = w * ww; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
    g.restore();
  }

  const A = {};                                          // id -> drawing, filled in by js/spirit-forms.js

  /* ---------------- drawing one ---------------- */
  // how far each drawing reaches past its body, so different spirits sit at a comparable size
  const FIT = {}, OFF = {};
  const def = id => G.data.spirits.find(s => s.id === id);
  function draw(g, id, x, y, r, t, o = {}) {
    const s = def(id); if (!s || r <= 0) return;
    const off = OFF[id] || [0, 0], k = r * FIT[id];
    const n = o.star || 1, F = formOf(s, n), T0 = TINT, T1 = TT;
    if (o.sil) { const c = silhouette(id, o.sil, t); g.save(); if (o.a != null) g.globalAlpha *= o.a; g.drawImage(c, x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2); g.restore(); return; }
    g.save(); TINT = (F && F.f) || null; TT = t; try {
    g.translate(x, y); if (o.a != null) g.globalAlpha *= o.a;
    const ev = s.rank === 9 && n > 1 ? F : null, kk = k * (ev && ev.k || 1);
    if (ev) { TINT = null; g.save(); g.scale(r, r); G.spiritArt.dress(g, id, n, t); g.restore(); TINT = F.f; for (const [hx, hy, hk, hr] of ev.heads || []) { g.save(); g.translate(hx * r, hy * r + sin(t * 1.4 + hx * 3) * r * 0.04); g.rotate(hr); g.scale(kk * hk, kk * hk); g.translate(off[0], off[1]); A[id](g, t + hx * 2, { look: [0, 0], blink: 0, happy: o.happy, bare: 1 }); g.restore(); } g.translate(0, (ev.y || 0) * r); }
    else if (n > 1) { g.save(); g.scale(r, r); entourage(g, n, s.hue, t); g.restore(); }
    if (o.rot) g.rotate(o.rot); g.scale(kk * (o.flip ? -1 : 1), kk);
    if (o.sq) g.scale(1 + o.sq, 1 - o.sq);
    if (o.aura !== 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 1.9, s.hue, 90, 60, 0.2 * (o.aura || 1)); g.restore(); }
    g.translate(off[0], off[1]);
    const bt = (t + s.hue) % 4.1, blink = o.blink != null ? o.blink : bt < 0.16 ? sin(bt / 0.16 * Math.PI) : 0;
    A[id](g, t, { look: o.look || [sin(t * 0.7) * 0.6, sin(t * 0.43) * 0.4], blink, happy: o.happy, wings: o.wings, bare: ev && ev.bare });
    if (ev) { TINT = null; g.restore(); g.save(); g.translate(x, y); g.scale(r, r); G.spiritArt.dress(g, id, n, t, true); }
    else if (n > 2) { g.restore(); g.save(); g.translate(x, y); g.scale(r, r); retinue(g, n, s.hue, t); }
    } finally { TINT = T0; TT = T1; }
    g.restore();
  }
  const silCache = {};
  function silhouette(id, col) {
    const key = id + col; if (silCache[key]) return silCache[key];
    const c = document.createElement('canvas'); c.width = c.height = 416; const q = c.getContext('2d');
    draw(q, id, 208, 208, 80, 1, { aura: 0, blink: 0 });
    q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, 416, 416);
    return (silCache[key] = c);
  }
  const thumbs = {};
  function thumb(id, px = 72, sil, star = 1) {
    const key = `${id}|${px}|${sil || ''}|${star}`; if (thumbs[key]) return thumbs[key];
    const c = document.createElement('canvas'), d = 2; c.width = c.height = px * d; const q = c.getContext('2d'); q.scale(d, d);
    draw(q, id, px / 2, px / 2, px * 0.255, 1.3, { blink: 0, look: [0, 0], sil, star });
    return (thumbs[key] = c.toDataURL());
  }

  /* ---------------- eggs ---------------- */
  const EGG = (() => { const P = []; for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i / 14) * TAU, u = -sin(a); P.push([cos(a) * (0.82 - u * 0.1 - Math.max(0, u) * 0.08), sin(a) * (u > 0 ? 1.12 : 0.96)]); } return P; })();
  // the cracks are always the same ones, opening further as the egg gives way
  const CR = (() => { const r = rng(41), out = []; for (let i = 0; i < 9; i++) { let an = r() * TAU, x = (r() - 0.5) * 0.5, y = -0.15 + (r() - 0.5) * 0.7; const P = [[x, y]]; const n = 6 + (r() * 4 | 0); for (let j = 0; j < n; j++) { an += (r() - 0.5) * 1.7; x += cos(an) * 0.17; y += sin(an) * 0.17; P.push([x, y]); } out.push({ P, at: i / 9 * 0.82 }); } return out; })();
  function egg(g, kind, x, y, r, t, o = {}) {
    const sl = G.data.sealed.findIndex(q => q.id === kind), e = G.data.sealed[sl] || G.data.eggs.find(q => q.id === kind) || G.data.eggs[0], ck = o.crack || 0, col = o.col || '#ffffff', h = e.hue, i0 = sl >= 0 ? 5 + sl : G.data.eggs.indexOf(e);
    g.save(); g.translate(x, y); g.rotate(o.wob || 0); g.scale(r, r);
    g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, 1.9, h, e.sat, 60, 0.1 + i0 * 0.05);
    if (ck > 0) { const gr = g.createRadialGradient(0, 0, 0.3, 0, 0, 2.1); gr.addColorStop(0, G.rgba(col, 0.55 * ck)); gr.addColorStop(1, G.rgba(col, 0)); g.fillStyle = gr; g.fillRect(-2.1, -2.1, 4.2, 4.2); } g.restore();
    if (i0 >= 2) for (let i = 0; i < 2; i++) { g.save(); g.rotate(t * (i ? -0.4 : 0.3) + i); g.scale(1, 0.32); g.strokeStyle = hsl(h + i * 30, 95, 78, 0.6); g.lineWidth = 0.035; g.beginPath(); g.arc(0, 0, 1.36 + i * 0.12, 0, TAU); g.stroke(); g.restore(); }
    if (i0 >= 3) for (const d of [-1, 1]) for (let i = 0; i < 4; i++) spike(g, d * 0.6, 0.35 - i * 0.05, (d > 0 ? -0.75 : Math.PI + 0.75) + d * i * 0.26 + sin(t * 2) * 0.03 * d, 1.05 - i * 0.15, 0.1, h + i * 9, 85, 74, 0.9);
    mesh(g, EGG, { h, h2: h + [22, 30, -26, 30, 70, 40, -34, -60][i0], s: e.sat, l: sl >= 0 ? 17 : i0 ? 54 : 46, t, k: 0.6, oy: -0.03, rim: 0.8 });
    if (sl >= 0) for (let i = -sl - 1; i <= sl + 1; i++) spike(g, i * 0.2, -0.86 + Math.abs(i) * 0.08, -Math.PI / 2 + i * 0.3, 0.62 - Math.abs(i) * 0.08, 0.1, h + i * 6, 90, 48);
    // each shell's own markings
    g.save(); path(g, EGG); g.clip();
    if (i0 === 0) { const q = rng(5); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(20,14,40,${0.1 + q() * 0.18})`; g.beginPath(); g.arc(-0.8 + q() * 1.6, -1 + q() * 2, 0.02 + q() * 0.06, 0, TAU); g.fill(); } spike(g, -0.2, 0.96, -1.9, 0.6, 0.12, 278, 80, 60); spike(g, 0.16, 0.98, -1.3, 0.48, 0.11, 278, 80, 66); }
    if (i0 >= 1) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const yy = -0.62 + i * 0.34; g.strokeStyle = hsl(h + i * (i0 === 4 ? 40 : 8), 100, 80, 0.3 + 0.2 * sin(t * 2 + i)); g.lineWidth = 0.035; g.beginPath(); for (let j = 0; j <= 12; j++) g.lineTo(-0.9 + j * 0.15, yy + (j % 2 ? -0.09 : 0.09)); g.stroke(); } }
    g.restore();
    if (ck > 0) { g.save(); path(g, EGG); g.clip(); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const c of CR) { const k = clamp((ck - c.at) / 0.24); if (k <= 0) continue; const n = Math.max(1, Math.ceil(k * (c.P.length - 1)));
        for (const [w, st, op] of [[0.1, 'rgba(8,2,18,.75)', 'source-over'], [0.15, G.rgba(col, 0.35), 'lighter'], [0.055, G.rgba(col, 0.95), 'lighter'], [0.022, 'rgba(255,255,255,.95)', 'lighter']]) { g.globalCompositeOperation = op; g.strokeStyle = st; g.lineWidth = w * (0.6 + ck * 0.6); g.beginPath(); for (let i = 0; i <= n; i++) i ? g.lineTo(c.P[i][0], c.P[i][1]) : g.moveTo(c.P[i][0], c.P[i][1]); g.stroke(); } }
      g.restore(); }
    // a sealed one is chained, and the chains let go as it cracks
    if (sl >= 0) { const L = [[-1.05, -0.62, 1.0, 0.5], [1.05, -0.62, -1.0, 0.5], [-1.02, 0.06, 1.02, 0.06]]; L.forEach(([x0, y0, x1, y1], j) => { const f = clamp((ck - 0.3 - j * 0.22) / 0.2); if (f >= 1) return; g.save(); g.globalAlpha *= 1 - f; g.translate(0, f * 0.9); for (let i = 0; i <= 12; i++) { const k = i / 12; g.save(); g.translate(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sin(k * Math.PI) * 0.14); g.rotate(Math.atan2(y1 - y0, x1 - x0)); for (const [w, c] of [[0.09, '#08040e'], [0.045, i % 2 ? '#cfc6dc' : '#8d84a0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, 0.115, i % 2 ? 0.03 : 0.07, 0, 0, TAU); g.stroke(); } g.restore(); } g.restore(); });
      if (ck < 0.75) { g.save(); g.globalAlpha *= 1 - clamp((ck - 0.6) / 0.15); g.translate(0, 0.02); g.scale(0.3, 0.3); mesh(g, [[0, -1.2], [0.95, -0.4], [0.7, 0.9], [0, 1.25], [-0.7, 0.9], [-0.95, -0.4]], { h, h2: h + 20, s: 60, l: 26, t }); g.fillStyle = hsl(h, 100, 72); g.beginPath(); g.arc(0, -0.15, 0.24, 0, TAU); g.fill(); path(g, [[-0.12, -0.1], [0.12, -0.1], [0.2, 0.6], [-0.2, 0.6]]); g.fill(); g.restore(); } }
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.065; g.lineCap = 'round'; g.beginPath(); g.ellipse(-0.05, -0.06, 0.6, 0.84, 0, -2.75, -2.15); g.stroke();
    g.restore();
  }

  const define = (id, fn, fit, off) => { A[id] = fn; FIT[id] = fit; if (off) OFF[id] = off; };
  G.spiritArt = { draw, egg, thumb, glow, mesh, spike, mote, flame, arcBolt, ngon, path, hsl, silhouette, veins, at, define, FORMS, formOf, hueOf };
})();
