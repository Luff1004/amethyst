/*
  별 압축's own minerals (js/star.js): the star you dared to press seven times or more, taken out whole.
  Six films, one per form from PULSAR up. Never rolled while mining; kept on the codex's SP shelf.
    7 a lighthouse and the ships it was for      8 ten thousand iron filings and the thing they were hiding
    9 three colours that won't be parted        10 the fall into the dark, and the last light above it
   11 one dim dot over a mountain, up close     12 all of it, backwards, into a point
  Star drawings come from G.star.draw at run time (js/star.js loads later).
*/
(() => {
  const { E, seg, rng, clamp, lerp } = G, TAU = Math.PI * 2, K = G.dk, hs = K.hsla, fr = K.fr, bump = (p, a, b) => G.tx.bump(p, a, b);
  const reg = (def, body) => K.film(-1, Object.assign({ boss: true, bossName: '별 압축', rewardMul: 0.05 }, def), body);
  const star = (g, k, r, t) => G.star.draw(g, k, r, t);
  const sky = (g, hw, hh, n, seed, t, a = 1) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = (r() * 2 - 1) * hw * 1.1, y = (r() * 2 - 1) * hh * 1.1, s = r(); g.fillStyle = `rgba(${200 + s * 55 | 0},${215 + s * 30 | 0},255,${a * (0.25 + 0.6 * s) * (0.75 + 0.25 * Math.sin(t * 2 + i))})`; const q = 0.0012 + s * s * 0.0028; g.fillRect(x, y, q, q); } };

  /* ================= 7 · 펄서 - every turn of the lamp shows a little more of what is out there ================= */
  const HULL = new Path2D('M-.5 .02 L-.42 -.05 L-.2 -.06 L-.16 -.13 L-.02 -.14 L.02 -.07 L.24 -.06 L.52 0 L.4 .07 L.1 .1 L-.3 .1Z M-.1 -.14 L-.09 -.25 L-.075 -.25 L-.07 -.14Z M-.34 .1 L-.4 .2 L-.24 .1Z');
  reg({ id: 'st_pulsar', star: 7, name: '죽은 별의 등대', odds: 1e9, colors: ['#e0ffff', '#2ac8d8', '#000407'], snd: 'rise:heart hit:bell tail:echo amb:space root:147 scale:dorian', captions: [{ a: 0.12, b: 0.36, ko: '아직도 누군가를 기다리며 도는 빛이 있다', style: 'engrave', size: 22, pos: 'bottom' }] }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#00060a'], [1, '#000102']]);
    const turns = 5, a = seg(p, 0.02, 0.64) * turns * TAU, n = Math.floor(a / TAU), fr1 = (a % TAU) / TAU, face = E.inCubic(seg(p, 0.6, 0.68)), z = 1 + E.inOut(seg(p, 0.1, 0.64)) * 0.6;
    K.unit(g, e, () => {
      sky(g, hw, hh, 130, 7, t);
      const sweep = lerp(-hw - 0.9, hw + 0.9, fr1), R = rng(77), ships = 5 + n * 5;                     // where the beam is lying now
      for (let i = 0; i < Math.min(28, ships); i++) {
        const d = 0.3 + R() * 0.7, x = (R() * 2 - 1) * hw * 1.1, y = (R() * 2 - 1) * hh * 0.92, rot = (R() - 0.5) * 1.6, s = 0.1 + d * d * 0.32, lit = clamp(1 - Math.abs(sweep - x) * 2.6) * (1 - face) + face * 0.8, mem = 0.13 * clamp(n + 1 - i / 5);
        if (Math.hypot(x, y) < 0.23) continue;
        g.save(); g.translate(x + Math.sin(t * 0.1 + i) * 0.02, y); g.rotate(rot + t * 0.02 * (i % 2 ? 1 : -1)); g.scale(s, s); K.sil(g, HULL, hs(195, 45, 3 + lit * 24), hs(186, 90, 70, mem + lit * 0.9), 0.02); g.fillStyle = `rgba(255,220,150,${lit * 0.9})`; for (let j = 0; j < 5; j++) g.fillRect(-0.3 + j * 0.13, 0.005, 0.03, 0.018); g.restore();
      }
      K.beam(g, 0, 0, sweep * 1.2, 0.18 * Math.sin(a), 0.012, 0.36, 186, 100, 72, 0.42 * (1 - face)); K.beam(g, 0, 0, -sweep * 1.2, -0.18 * Math.sin(a), 0.012, 0.3, 186, 100, 72, 0.2 * (1 - face));
      star(g, 7, 0.05 * z, t); const tick = Math.exp(-fr1 * 9) * (n > 0 ? 1 : 0); K.glow(g, 0, 0, 0.7, 186, 90, 80, tick * 0.7);
      if (face > 0) { K.glow(g, 0, 0, 0.3 + face * 2.4, 186, 80, 88, face * (1 - seg(p, 0.7, 0.86) * 0.75)); for (let i = 0; i < 28; i++) { const q = i / 28 * TAU + t * 0.03; K.beam(g, 0, 0, Math.cos(q) * 1.5, Math.sin(q) * 1.5, 0.004, 0.05, 186, 90, 80, 0.16 * face); } }
    }, { sh: bump(p, 0.655, 0.72) });
    K.stone(g, e, { x: 0, y: 0, s: 0.15, k: K.pop(seg(p, 0.67, 0.78)), hue: 186, halo: 'rays', kind: 'octa' }); K.vig(g, e, 0.55);
  });

  /* ================= 8 · 마그네타 - filings on black paper; a hand under the paper ================= */
  reg({ id: 'st_magnetar', star: 8, name: '자기폭풍의 심장', odds: 1e10, colors: ['#f4d0ff', '#a030e8', '#040008'], snd: 'rise:static hit:zap tail:pad amb:machine root:110 scale:harmonic' }, (g, e, p, t, hw, hh) => {
    g.fillStyle = '#060309'; g.fillRect(0, 0, e.W, e.H);
    const wake = E.inOut(seg(p, 0.08, 0.3)), turn = seg(p, 0.28, 0.6), rip = E.inCubic(seg(p, 0.6, 0.665)), out = E.outCubic(seg(p, 0.665, 0.8));
    const poles = Math.floor(lerp(1, 5, turn)), ph = turn * 6 + t * 0.15;
    K.unit(g, e, () => {
      // the field: a dipole first, then more and more poles, until it can't hold its own shape
      const st = 0.052, r = rng(3), NX = Math.ceil(hw / st) + 1, NY = Math.ceil(hh / st) + 1, lines = [[], [], []];
      const src = []; for (let i = 0; i < poles * 2; i++) { const q = i / (poles * 2) * TAU + ph, R = 0.09 + 0.05 * poles; src.push([Math.cos(q) * R, Math.sin(q) * R, i % 2 ? -1 : 1]); }
      for (let iy = -NY; iy <= NY; iy++) for (let ix = -NX; ix <= NX; ix++) for (let j = 0; j < 2; j++) {
        let x = ix * st + (r() - 0.5) * st, y = iy * st + (r() - 0.5) * st; const a0 = r() * TAU; let fx = 0, fy = 0; for (const [sx, sy, c] of src) { const dx = x - sx, dy = y - sy, d = dx * dx + dy * dy + 0.004; fx += c * dx / (d * Math.sqrt(d)); fy += c * dy / (d * Math.sqrt(d)); }
        const m = Math.hypot(fx, fy) || 1, D = Math.hypot(x, y); if (rip > 0 && D > lerp(Math.hypot(hw, hh), Math.min(hw, hh), Math.min(1, rip * 3))) continue; const on = clamp(wake * 2.4 - D * 0.9), dir = Math.atan2(fy, fx), an = on >= 1 ? dir : a0 + (Math.atan2(Math.sin(dir - a0), Math.cos(dir - a0))) * on, L = 0.011 + 0.018 * on * clamp(m / 40);
        if (rip > 0 || out > 0) { const k = 1 - 0.75 * rip + out * 3.4; x *= k; y *= k; } const c = Math.cos(an) * L, s = Math.sin(an) * L; lines[on < 0.3 ? 0 : fx * x + fy * y > 0 ? 1 : 2].push(x - c, y - s, x + c, y + s);
      }
      lines.forEach((l, i) => { g.strokeStyle = [`rgba(150,140,165,${0.55 * (1 - out)})`, hs(288, 95, 72, 0.9 * (1 - out * 0.8)), hs(158, 85, 66, 0.8 * (1 - out * 0.8))][i]; g.lineWidth = 0.0042; g.beginPath(); for (let j = 0; j < l.length; j += 4) { g.moveTo(l[j], l[j + 1]); g.lineTo(l[j + 2], l[j + 3]); } g.stroke(); });
      K.glow(g, 0, 0, 0.2 + wake * 0.35, 288, 100, 50, wake * 0.6 * (1 - out * 0.4)); if (turn > 0 && out < 1) { const s0 = Math.floor(t * 9); for (let i = 0; i < 1 + poles; i++) { const q = fr(Math.sin(s0 * 3.7 + i) * 4375.5) * TAU, l = 0.3 + turn * 0.8; K.zap(g, 0, 0, Math.cos(q) * l, Math.sin(q) * l, s0 * 5 + i, i % 2 ? 288 : 158, 0.0022, (turn * 0.9 + rip) * (1 - out)); } }
      if (rip > 0 && out < 0.5) star(g, 8, 0.1 * rip, t); for (let i = 0; i < 4; i++) K.ring(g, 0, 0, out * (0.5 + i * 0.32), 0.012 * (1 - out), hs(i % 2 ? 158 : 288, 100, 75, 1 - out));
    }, { sh: turn * 0.35 + bump(p, 0.62, 0.74) * 2 });
    K.stone(g, e, { x: 0, y: 0, s: 0.15, k: K.pop(seg(p, 0.675, 0.78)), hue: 288, halo: 'rings', kind: 'octa' }); K.vig(g, e, 0.55);
  });

  /* ================= 9 · 쿼크별 - pull them apart, and the thread itself becomes two more ================= */
  reg({ id: 'st_quark', star: 9, name: '갈라지지 않는 셋', odds: 1e11, colors: ['#ffffff', '#ff5ab0', '#030306'], snd: 'rise:strings hit:choirstab tail:chime amb:none root:196 scale:lydian', captions: [{ a: 0.08, b: 0.24, ko: '떼어 놓으려 할수록', style: 'engrave', size: 22, pos: 'bottom' }, { a: 0.4, b: 0.58, ko: '더 많이 태어난다', style: 'engrave', size: 22, pos: 'bottom' }] }, (g, e, p, t, hw, hh) => {
    g.fillStyle = '#030307'; g.fillRect(0, 0, e.W, e.H); const H = [350, 128, 218], CUT = [0.2, 0.32, 0.43, 0.53], gen = CUT.filter(x => p >= x).length, c0 = gen ? CUT[gen - 1] : 0.02, c1 = CUT[gen] || 0.6, q = seg(p, c0, c1), home = E.inCubic(seg(p, 0.58, 0.665)), fl = E.outCubic(seg(p, 0.665, 0.8));
    K.unit(g, e, () => {
      const N = 3 ** gen, cols = [], G0 = 0.36 / Math.sqrt(N) + 0.03;                                    // 1, 3, 9, 27, 81 families
      for (let i = 0; i < N; i++) { const R = N === 1 ? 0 : Math.sqrt((i + 0.5) / N) * Math.min(0.62, 0.2 * gen + 0.06), a = i * 2.39996 + gen; cols.push([Math.cos(a) * R * (hw > hh ? 1.35 : 1), Math.sin(a) * R * (hh > hw ? 1.35 : 1)]); }
      const pull = home > 0 ? 0.5 : 0.35 + 0.65 * E.inOut(q) + 0.05 * Math.sin(t * 40) * q * q, k = 1 - home, sp = t * 0.7;
      cols.forEach(([cx, cy], i) => {
        const B = E.outBack(clamp(q * 5)), P = [0, 1, 2].map(j => { const a = j / 3 * TAU + sp * (i % 2 ? 1 : -1) + i; return [(cx * B + Math.cos(a) * G0 * pull) * k, (cy * B + Math.sin(a) * G0 * pull) * k]; });
        g.save(); g.globalCompositeOperation = 'lighter'; const thin = 1 - 0.75 * q;
        for (let j = 0; j < 3; j++) { const a = P[j], b = P[(j + 1) % 3]; g.strokeStyle = `rgba(255,255,255,${0.35 + 0.5 * q})`; g.lineWidth = 0.007 * thin * (gen > 2 ? 0.5 : 1); g.beginPath(); const S = gen > 2 ? 3 : 14; for (let s = 0; s <= S; s++) { const u = s / S, w = Math.sin(u * Math.PI) * Math.sin(u * 18 + t * 22) * G0 * 0.1 * (1 - q * 0.7); g.lineTo(lerp(a[0], b[0], u) + w, lerp(a[1], b[1], u) - w); } g.stroke(); } g.restore();
        const s = gen > 3 ? 0.035 : 0.05 + 0.1 / (gen + 1); P.forEach(([x, y], j) => { K.glow(g, x, y, s, H[j], 100, 56, 0.85); if (gen < 4) K.glow(g, x, y, s * 0.35, H[j], 60, 92, 1); });
      });
      const sn = CUT.reduce((s, x) => Math.max(s, bump(p, x - 0.004, x + 0.035)), 0); K.glow(g, 0, 0, 0.8, 0, 0, 100, sn * 0.5); K.glow(g, 0, 0, 0.12 + home * 0.3, 0, 0, 100, home * (1 - fl * 0.6));
      if (fl > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4 * fl; for (const [w, l, o] of [[0.5, 50, 0.4], [0.22, 62, 0.6], [0.05, 88, 0.8]]) K.beam(g, 0, 0, Math.cos(a) * 1.8 * fl, Math.sin(a) * 1.8 * fl, 0.02, w, H[i], 100, l, o); } g.restore(); }
    }, { sh: CUT.reduce((s, x) => s + bump(p, x - 0.004, x + 0.04), 0) + q * q * 0.2 });
    K.stone(g, e, { x: 0, y: 0, s: 0.15, k: K.pop(seg(p, 0.67, 0.78)), hue: 320, halo: 'cross', kind: 'octa' }); K.vig(g, e, 0.5);
  });

  /* ================= 10 · 블랙홀 - first from outside; then not from outside ================= */
  reg({ id: 'st_hole', star: 10, name: '빛을 삼킨 눈', odds: 1e12, colors: ['#ffe8c0', '#ff7a1a', '#000000'], snd: 'rise:gravity hit:boom tail:pad amb:whisper root:41 scale:phrygian', captions: [{ a: 0.42, b: 0.56, ko: '돌아보면, 하늘은 동전만 하다', style: 'engrave', size: 22, pos: 'bottom' }] }, (g, e, p, t, hw, hh) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, e.W, e.H); const near = E.inCubic(seg(p, 0.02, 0.36)), back = seg(p, 0.36, 0.4), coin = E.inOut(seg(p, 0.38, 0.6)), gone = seg(p, 0.6, 0.635), birth = E.outCubic(seg(p, 0.67, 0.84));
    if (back < 1) K.unit(g, e, () => {                                  // stars slide round it as it comes
      const r = rng(5), rh = 0.05 + near * 1.6; for (let i = 0; i < 260; i++) { const a = r() * TAU, d0 = 0.05 + r() * (Math.hypot(hw, hh) + 0.2), d = Math.sqrt(d0 * d0 + rh * rh * 1.7), s = 0.0015 + r() * 0.003; g.strokeStyle = `rgba(230,238,255,${0.3 + r() * 0.6})`; g.lineWidth = s; g.beginPath(); g.arc(0, 0, d, a, a + 0.004 + 0.5 * rh * rh / d); g.stroke(); }
      star(g, 10, rh, t * (1 - near * 0.8)); g.fillStyle = `rgba(0,0,0,${seg(p, 0.33, 0.37)})`; g.fillRect(-3, -3, 6, 6);
    }, { sh: near * 0.7 });
    if (back > 0 && gone < 1) K.unit(g, e, () => {                      // looking back up: every star there is, in a closing disc
      const R = lerp(0.62, 0.035, coin), r = rng(9); g.globalAlpha = back * (1 - gone); for (let i = 0; i < 26; i++) { const q = fr(i / 26 + t * 0.12), rr = R * 1.05 + (1 - q) ** 2 * 1.6; K.ring(g, 0, 0, rr, 0.0015 + 0.006 * (1 - q), hs(lerp(20, 215, q), 90, 55, q * 0.28)); }
      g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.fillStyle = hs(222, 70, 9 + coin * 22); g.fillRect(-1, -1, 2, 2); for (let i = 0; i < 420; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R; g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.65})`; const s = 0.0016 + r() * 0.003; g.fillRect(Math.cos(a) * d, Math.sin(a) * d, s, s); } K.glow(g, 0, 0, R, 218, 90, 80, coin); g.restore(); K.ring(g, 0, 0, R, 0.004 + coin * 0.003, hs(210, 100, 88, 0.6 + coin * 0.4)); K.glow(g, 0, 0, R * 2.6, 215, 100, 65, coin * 0.6);
    });
    // nothing at all for a moment. then the light it kept, all of it
    if (birth > 0) K.unit(g, e, () => { K.glow(g, 0, 0, 1.6 * birth, 30, 100, 55, 0.75); g.save(); g.rotate(-0.16 + (1 - birth) * 0.6); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const u = i / 33, R = birth * (0.24 + u * 0.75); g.strokeStyle = hs(lerp(48, 12, u), 100, lerp(80, 45, u), 0.3 * (1 - u)); g.lineWidth = 0.045; g.beginPath(); g.ellipse(0, 0, R, R * 0.24, 0, 0, TAU); g.stroke(); } for (let i = 0; i < 10; i++) K.ring(g, 0, 0, birth * (0.235 + i * 0.012), 0.007, hs(42 - i * 2, 100, 74, 0.5 - i * 0.045)); g.restore(); }, { sh: bump(p, 0.665, 0.74) * 2 });
    K.stone(g, e, { x: 0, y: 0, s: 0.15, k: K.pop(seg(p, 0.68, 0.79)), hue: 30, halo: 'soft', kind: 'octa' }); K.vig(g, e, 0.5);
  });

  /* ================= 11 · 퀘이사 - the faintest dot over the mountain, and how far you must go to it ================= */
  reg({ id: 'st_quasar', star: 11, name: '우주 끝의 등불', odds: 1e13, colors: ['#e8f6ff', '#3a9aff', '#00020a'], snd: 'rise:tidal hit:cathedral tail:choirpad amb:wind root:73 scale:lydian', captions: [{ a: 0.05, b: 0.2, ko: '가장 희미한 별 하나를 골랐다', style: 'engrave', size: 22, pos: 'bottom' }] }, (g, e, p, t, hw, hh) => {
    const fly = E.inOut(seg(p, 0.2, 0.62)), near = E.inCubic(seg(p, 0.5, 0.66)), fire = E.outCubic(seg(p, 0.66, 0.78)), Z = Math.pow(60, fly);
    K.bg(g, e, [[0, '#010312'], [0.6, hs(222, 70, 9 * (1 - fly) + 2)], [1, hs(232, 60, 14 * (1 - fly) + 2)]]);
    K.unit(g, e, () => {
      sky(g, hw, hh, 200, 21, t, 1 - fly);
      const r = rng(31); g.save(); for (let i = 0; i < 150; i++) {                                          // galaxies going past, the near ones first
        const a = r() * TAU, d = 0.16 + r() * 0.9, dep = 0.015 + r() ** 2.2, z = Z * dep, x = Math.cos(a) * d * z * 0.5, y = Math.sin(a) * d * z * 0.5, s = 0.0085 * z, h = [210, 35, 290, 180][i % 4], tilt = r() * 3, sq = 0.25 + r() * 0.6; if (z < 0.4 || Math.abs(x) > hw + s * 3 || Math.abs(y) > hh + s * 3) continue;
        const al = clamp((z - 0.4) * 1.2) * clamp(fly * 6) * clamp(3 - s * 5); g.save(); g.translate(x, y); g.rotate(tilt); g.scale(1, sq); g.globalAlpha = al; K.glow(g, 0, 0, s * 3, h, 80, 50, 0.6); K.glow(g, 0, 0, s * 0.8, 45, 80, 88, 0.95);
        if (s > 0.02) { g.globalCompositeOperation = 'lighter'; g.fillStyle = hs(h, 80, 80, 0.75); for (let j = 0; j < 70; j++) { const u = j / 70, q = u * 5.5 + (j % 2) * Math.PI, R = s * 2.5 * u; g.fillRect(Math.cos(q) * R, Math.sin(q) * R, s * 0.05, s * 0.05); } } g.restore();
      } g.restore();
      K.glow(g, 0, 0, 0.02 + near * 0.25, 210, 90, 85, 0.75 + 0.25 * Math.sin(t * 9) * (1 - fly)); if (near > 0.02) { g.globalAlpha = clamp(near * 4); star(g, 11, 0.005 + near * 0.09, t); g.globalAlpha = 1; }
      if (fire > 0) for (const s of [-1, 1]) { g.save(); g.rotate(0.3); K.beam(g, 0, 0, 0, s * 2.2 * fire, 0.07, 0.42, 212, 100, 66, 0.8); K.beam(g, 0, 0, 0, s * 2.2 * fire, 0.03, 0.12, 200, 90, 94, 1); g.restore(); }
      if (fly < 0.35) {                                                                                     // the ground it was seen from
        const dy = E.inCubic(fly / 0.35) * 1.4, q = new Path2D(), m = rng(4); q.moveTo(-hw - 0.2, hh + 2); for (let i = 0; i <= 40; i++) { const x = lerp(-hw - 0.2, hw + 0.2, i / 40); q.lineTo(x, hh * 0.52 + 0.16 * Math.abs(x + 0.18) + m() * 0.035); } q.lineTo(hw + 0.2, hh + 2); q.closePath(); g.save(); g.translate(0, dy); K.sil(g, q, '#01020a', 'rgba(90,130,220,.4)', 0.004);
        const oy = hh * 0.52 + 0.02; g.save(); g.translate(-0.18, oy); g.fillStyle = '#050a1c'; g.strokeStyle = 'rgba(130,170,250,.7)'; g.lineWidth = 0.003; g.fillRect(-0.075, -0.05, 0.15, 0.09); g.beginPath(); g.arc(0, -0.05, 0.075, Math.PI, 0); g.fill(); g.stroke(); g.save(); g.translate(0, -0.06); g.rotate(Math.atan2(0.18, oy - 0.06)); g.fillStyle = '#0a1430'; g.fillRect(-0.016, -0.15, 0.032, 0.15); g.strokeRect(-0.016, -0.15, 0.032, 0.15); g.restore(); g.fillStyle = 'rgba(255,200,110,.9)'; g.fillRect(-0.045, -0.015, 0.02, 0.026); g.restore(); g.restore();
        const lk = bump(p, 0.06, 0.24); K.ring(g, 0, 0, 0.05 + 0.02 * Math.sin(t * 3), 0.0025, `rgba(190,220,255,${lk})`);
      }
    }, { sh: fly * (1 - seg(p, 0.6, 0.64)) * 0.25 + bump(p, 0.655, 0.74) * 1.8 });
    K.stone(g, e, { x: 0, y: 0, s: 0.15, k: K.pop(seg(p, 0.675, 0.79)), hue: 208, halo: 'rays', kind: 'octa' }); K.vig(g, e, 0.5);
  });

  /* ================= 12 · 태초의 점 - a room, a town, a world, a sky; each folded into the next, backwards ================= */
  let WEB = null;                                                       // the threads between galaxies, worked out once per screen shape
  const web = D => { if (WEB && WEB.D === D) return WEB; const r = rng(37), P = []; for (let j = 0; j < 170; j++) { const a = r() * TAU, d = Math.sqrt(r()) * D; P.push([Math.cos(a) * d, Math.sin(a) * d]); } return (WEB = { D, P, N: P.map(a => P.map((b, n) => [n, Math.hypot(a[0] - b[0], a[1] - b[1])]).sort((x, y) => x[1] - y[1]).slice(1, 4).map(x => x[0])) }); };
  reg({ id: 'st_first', star: 12, name: '태초의 점', odds: 1e15, duration: 24000, colors: ['#ffffff', '#ffd75a', '#000000'], snd: 'rise:choir hit:orchestra tail:choirpad amb:choirdrone root:65 scale:major', captions: [{ a: 0.02, b: 0.16, ko: '모든 것이 있었다', style: 'engrave', size: 22, pos: 'bottom' }, { a: 0.52, b: 0.62, ko: '그리고, 아직 아무것도 없었다', style: 'engrave', size: 22, pos: 'bottom' }] }, (g, e, p, t, hw, hh) => {
    const T = [0, 0.13, 0.25, 0.37, 0.49], i = Math.min(3, T.filter(x => p >= x).length - 1), q = clamp((p - T[i]) / (T[i + 1] - T[i])), sh = 1 - E.inCubic(clamp((q - 0.45) / 0.55)), D = Math.hypot(hw, hh) + 0.05, dot = seg(p, 0.46, 0.5) * (1 - seg(p, 0.64, 0.655)), bang = E.outCubic(seg(p, 0.655, 0.86));
    g.fillStyle = '#000'; g.fillRect(0, 0, e.W, e.H);
    const scene = [() => {                                              // a street at dusk, windows lit
      const b = g.createLinearGradient(0, -hh, 0, hh); b.addColorStop(0, '#1a1850'); b.addColorStop(0.55, '#e0607a'); b.addColorStop(0.75, '#ffc070'); g.fillStyle = b; g.fillRect(-D, -D, D * 2, D * 2); const r = rng(8); for (let l = 0; l < 3; l++) for (let x = -D; x < D;) { const w = 0.07 + r() * 0.1, h = 0.16 + r() * 0.34 - l * 0.06, y = hh * 0.55 + l * 0.12; g.fillStyle = ['#7a3460', '#3a1c4c', '#120a24'][l]; g.fillRect(x, y - h, w + 0.004, hh + 1); g.fillStyle = 'rgba(255,225,150,.9)'; for (let a = 0.014; a < w - 0.014; a += 0.024) for (let c = 0.02; c < h + 0.2; c += 0.034) if (r() < 0.42) g.fillRect(x + a, y - h + c, 0.01, 0.015); x += w; }
    }, () => {                                                          // the world it was on
      sky(g, D, D, 260, 41, t); const R = 0.34; K.glow(g, 0, 0, R * 1.7, 205, 100, 55, 0.7); g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); const b = g.createLinearGradient(-R, -R, R, R); b.addColorStop(0, '#5ab8ff'); b.addColorStop(0.6, '#0c3a90'); b.addColorStop(1, '#010818'); g.fillStyle = b; g.fillRect(-R, -R, R * 2, R * 2); const r = rng(14); for (let j = 0; j < 34; j++) { const c = Math.floor(j / 7), x = fr(c * 0.29 + t * 0.03) * R * 3.4 - R * 1.7 + (r() - 0.5) * 0.17, y = (r() - 0.5) * 0.17 + (fr(c * 0.618) - 0.5) * 0.42; g.fillStyle = `rgba(${60 + r() * 60 | 0},${140 + r() * 40 | 0},80,.8)`; g.beginPath(); g.ellipse(x, y, 0.03 + r() * 0.04, 0.02 + r() * 0.03, r() * 3, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.5)'; for (let j = 0; j < 11; j++) { g.lineWidth = 0.006 + 0.008 * fr(j * 0.37); const y = -R + j * R * 0.19, a = fr(j * 0.61 + t * 0.02) * 0.5 - 0.35; g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo(a + 0.12, y + 0.03, a + 0.26, y); g.stroke(); } const s = g.createRadialGradient(-0.12, -0.12, 0.1, 0, 0, R * 1.1); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,10,.85)'); g.fillStyle = s; g.fillRect(-R, -R, R * 2, R * 2); g.restore();
    }, () => {                                                          // the galaxy that was in
      K.glow(g, 0, 0, 0.7, 265, 80, 35, 0.7); g.save(); g.rotate(-0.4); g.scale(1, 0.62); g.globalCompositeOperation = 'lighter'; const r = rng(23); for (let j = 0; j < 1100; j++) { const u = r(), a = u * 7.5 + (j % 3) * TAU / 3 + (r() - 0.5) * (0.35 + u * 0.4) - t * 0.15, R = 0.05 + u * 0.62; g.fillStyle = hs(lerp(42, 225, u) + r() * 30, 90, 74, 0.75 * (1.1 - u)); const s = 0.002 + r() * 0.004; g.fillRect(Math.cos(a) * R, Math.sin(a) * R, s, s); } g.restore(); K.glow(g, 0, 0, 0.22, 42, 100, 80, 1);
    }, () => {                                                          // and every galaxy: threads of light with dark between
      const { P, N } = web(D); g.save(); g.globalCompositeOperation = 'lighter'; P.forEach((a, j) => { N[j].forEach(n => { const b = P[n]; for (const [w, o] of [[0.014, 0.1], [0.003, 0.5]]) { g.strokeStyle = hs(268 + (j % 5) * 14, 90, 68, o); g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + 0.02, (a[1] + b[1]) / 2 - 0.02, b[0], b[1]); g.stroke(); } }); K.glow(g, a[0], a[1], 0.05, 45, 90, 78, 0.9); }); g.restore();
    }];
    if (p < 0.49) K.unit(g, e, () => {
      const R = Math.max(0.004, D * sh), next = i < 3 && q > 0.45;
      if (next) { g.save(); g.globalAlpha = clamp((q - 0.45) * 2.2); scene[i + 1](); g.restore(); }       // what it was inside of shows round its edge
      g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.scale(Math.max(0.02, sh), Math.max(0.02, sh)); g.fillStyle = '#000'; g.fillRect(-4, -4, 8, 8); scene[i](); g.restore(); if (sh < 1) { K.ring(g, 0, 0, R, 0.005, 'rgba(255,240,200,.9)'); K.glow(g, 0, 0, R * 1.8, 46, 100, 70, 0.5 * (1 - sh)); }
    }, { sh: (1 - sh) * 0.3 });
    if (dot > 0) K.unit(g, e, () => { const b = 1 + 0.35 * Math.sin(t * 6); K.glow(g, 0, 0, 0.05 * b, 46, 60, 90, dot); g.fillStyle = `rgba(255,255,255,${dot})`; g.beginPath(); g.arc(0, 0, 0.0035, 0, TAU); g.fill(); });
    if (bang > 0) { K.unit(g, e, () => {
      const cg = g.createConicGradient(t * 0.12, 0, 0); for (let j = 0; j <= 12; j++) cg.addColorStop(j / 12, hs(j * 30, 95, 60)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 - bang * 0.22; g.fillStyle = cg; g.beginPath(); g.arc(0, 0, bang * 2.2, 0, TAU); g.fill(); for (let j = 0; j < 5; j++) { g.globalAlpha = 0.8 - j * 0.13; K.ring(g, 0, 0, bang * (0.27 + j * j * 0.055), 0.006, cg); } g.globalAlpha = 1; const r = rng(51); for (let j = 0; j < 420; j++) { const a = r() * TAU, v = r(), R = bang * (0.12 + v * 1.7); g.strokeStyle = hs(r() * 360, 95, 76, 0.85); g.lineWidth = 0.002 + r() * 0.003; g.beginPath(); g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a) * (R + 0.09 * (1 - bang) + 0.004), Math.sin(a) * (R + 0.09 * (1 - bang) + 0.004)); g.stroke(); } g.restore();
      K.glow(g, 0, 0, 0.8, 46, 80, 75, 0.8);
    }, { sh: bump(p, 0.65, 0.78) * 2.5 }); const w = bump(p, 0.648, 0.73); if (w > 0) K.shade(g, e, w * G.flashMul(), 45, 40, 98); }
    K.stone(g, e, { x: 0, y: 0, s: 0.16, k: K.pop(seg(p, 0.69, 0.8)), hue: 48, halo: 'cross', kind: 'octa' }); K.vig(g, e, 0.4);
  });
})();
