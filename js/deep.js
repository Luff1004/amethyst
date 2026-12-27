/* AMETHYST - the 7th and 8th maps' own rules and scenery (zone.gimmick in js/data/zones.js).
   dive : 심연의 바다. Every hand-swung hit takes you deeper, and the deeper you are the luckier each hit is
          (x1 at the surface, x3 on the floor). Stop for a few seconds and you float back up.
   seals: 신들의 무덤. Hand-swung hits break seven seals; when the last goes a god wakes and every hit is
          luck x10 for 15 seconds, then the seals close again.
   Nothing here touches the save: depth and seals belong to the visit. The auto-miner doesn't count. */
(() => {
  const { E, clamp, lerp, rng } = G, TAU = Math.PI * 2;
  const MAX = 10994, STEP = 22, HOLD = 5, FLOAT = 420, SEALS = 7, PER = 40, WAKE = 15, LUCK = 10;
  let depth = 0, idle = 0, hits = 0, wake = 0, shown = 0, eye = 0, last = 0, bestSaid = 0;
  const kind = () => (G.stats.zone().gimmick || null);
  const diveMul = d => 1 + 2 * Math.pow(d / MAX, 0.8);

  /* a hit landed; returns what this hit's luck is multiplied by */
  function onHit(auto) {
    const k = kind(); if (!k || auto) return 1;
    if (k === 'dive') {
      depth = Math.min(MAX, depth + STEP); idle = 0;
      const mark = Math.floor(depth / 2000); if (mark > bestSaid || (depth === MAX && bestSaid < 99)) { bestSaid = depth === MAX ? 99 : mark; G.emit('toast', depth === MAX ? '바닥에 닿았습니다 · 행운 x3' : `수심 ${G.fmtInt(mark * 2000)}m · 행운 x${diveMul(depth).toFixed(1)}`); }
      return diveMul(depth);
    }
    if (wake > 0) return LUCK;
    hits++;
    if (hits % PER === 0) { G.audio.crack('glass', 1); G.game.shake(0.5); }
    if (hits >= SEALS * PER) { hits = 0; wake = WAKE; G.game.shake(1); G.game.flash(0.4); G.audio.shatter('void'); G.buzz && G.buzz(60); G.emit('toast', `신이 깨어났습니다 · ${WAKE}초간 행운 x${LUCK}`); return LUCK; }
    return 1;
  }
  function tick(t) {
    const dt = Math.min(0.1, Math.max(0, t - last)); last = t;
    if (!G.cutscenes.active) {                                        // a film stops the clock on both
      idle += dt; if (idle > HOLD) { depth = Math.max(0, depth - FLOAT * dt); bestSaid = Math.min(bestSaid, Math.floor(depth / 2000)); }
      if (wake > 0) wake = Math.max(0, wake - dt);
    }
    shown += (depth - shown) * Math.min(1, dt * 6); eye += ((wake > 0 ? 1 : 0) - eye) * Math.min(1, dt * 2.5);
  }

  /* ---------------- scenery (the default theme only; every other theme brings its own) ---------------- */
  const K = G.dk, W_ = K.water;
  const layer = {};                                                   // still parts are painted once per size
  function cached(key, W, H, paint) { const k = `${W}x${H}`; let c = layer[key]; if (!c || c.k !== k) { const cv = document.createElement('canvas'); cv.width = Math.max(1, W); cv.height = Math.max(1, H); paint(cv.getContext('2d')); c = layer[key] = { k, cv }; } return c.cv; }

  function sea(g, W, H, t, hi) {
    const d = shown / MAX, e = { W, H, cx: W / 2, cy: H / 2, time: t * 1000 }, m = Math.min(W, H);
    const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, `hsl(${lerp(188, 215, d)},75%,${lerp(24, 4, d)}%)`); b.addColorStop(0.6, `hsl(${lerp(196, 222, d)},80%,${lerp(11, 2.5, d)}%)`); b.addColorStop(1, `hsl(215,80%,${lerp(5, 1, d)}%)`);
    g.fillStyle = b; g.fillRect(0, 0, W, H);
    if (hi) W_.shafts(g, e, t, 188, 0.22 * Math.max(0, 1 - d * 1.8), 6);
    // what lives at this depth: a shoal near the light, a whale halfway, eyes at the bottom
    const near = clamp(1 - Math.abs(d - 0.12) * 5), mid = clamp(1 - Math.abs(d - 0.45) * 4.5), low = clamp((d - 0.62) * 4);
    if (near > 0) for (let i = 0; i < 22; i++) { const q = K.fr(i * 0.021 + t * 0.018), y = H * (0.24 + Math.sin(i * 2.1) * 0.05 + Math.sin(t * 0.8 + i * 0.5) * 0.012); W_.fish(g, (q * 1.3 - 0.15) * W, y, m * 0.012, 1, `rgba(170,235,245,${0.4 * near})`); }
    if (mid > 0) { const q = K.fr(t * 0.012), x = (1.5 - q * 2) * W, y = H * 0.27 + Math.sin(t * 0.5) * 8; g.save(); g.translate(x, y); g.scale(-m * 0.5, m * 0.5); g.globalAlpha = 0.55 * mid; g.fillStyle = '#04182c'; g.fill(BEAST); g.strokeStyle = 'rgba(150,210,255,.35)'; g.lineWidth = 0.005; g.stroke(BEAST); g.restore(); }
    if (low > 0) for (let i = 0; i < 5; i++) { const x = W * (0.12 + K.fr(i * 0.618) * 0.76), y = H * (0.2 + K.fr(i * 0.377) * 0.2), bl = Math.sin(t * 0.7 + i * 2) > -0.9 ? 1 : 0.1, s = m * (0.006 + i * 0.0016); for (const sd of [-1, 1]) { K.glow(g, x + sd * s * 3, y, s * 6, 165, 90, 60, 0.5 * low * bl); g.fillStyle = `rgba(215,255,240,${0.85 * low})`; g.beginPath(); g.ellipse(x + sd * s * 3, y, s, s * 0.7 * bl, 0, 0, TAU); g.fill(); } }
    const fl = clamp((d - 0.8) * 5);                                   // the floor comes up to meet you
    if (fl > 0) g.drawImage(cached('floor', W, H, q => { const r = rng(12); q.fillStyle = '#01060c'; q.beginPath(); q.moveTo(0, H); for (let i = 0; i <= 26; i++) q.lineTo(i / 26 * W, H * 0.9 - r() * H * 0.035); q.lineTo(W, H); q.fill(); for (let i = 0; i < 9; i++) { const x = r() * W, h = H * (0.03 + r() * 0.07), w = m * (0.012 + r() * 0.02); q.beginPath(); q.moveTo(x - w, H * 0.92); q.lineTo(x - w * 0.5, H * 0.9 - h); q.lineTo(x + w * 0.5, H * 0.9 - h * 0.92); q.lineTo(x + w, H * 0.92); q.fill(); K.glow(q, x, H * 0.9 - h, w * 3, 18, 95, 50, 0.6); } }), 0, H * 0.12 * (1 - fl), W, H);
    W_.snow(g, e, t, hi ? 50 : 22, 3, 0.3 + d * 0.3); if (hi && d < 0.9) W_.snow(g, e, t, 16, 6, 0.5, 6);
  }
  const BEAST = new Path2D('M.62 .03 C.6 -.1 .42 -.17 .18 -.17 C-.1 -.17 -.3 -.08 -.52 -.03 L-.7 -.15 Q-.72 -.05 -.61 0 Q-.72 .06 -.68 .15 L-.5 .04 C-.3 .12 0 .19 .24 .17 C.44 .15 .62 .12 .62 .03Z');

  function graves(g, W, H, t, hi) {
    const m = Math.min(W, H), cx = W / 2;
    g.drawImage(cached('graves', W, H, q => {
      const b = q.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#0a0608'); b.addColorStop(0.5, '#24140c'); b.addColorStop(0.72, '#4a2a10'); b.addColorStop(0.76, '#120a06'); b.addColorStop(1, '#040202'); q.fillStyle = b; q.fillRect(0, 0, W, H);
      K.glow(q, cx, H * 0.72, W * 0.8, 34, 85, 45, 0.45); const r = rng(5);
      // swords the size of towers, standing where they fell
      for (let L = 0; L < 3; L++) for (let i = 0; i < 7 - L; i++) { const x = W * ((i + 0.5) / (7 - L) + (r() - 0.5) * 0.08); if (L === 2 && Math.abs(x - cx) < m * 0.28) continue; const s = m * (0.3 + L * 0.24) * (0.8 + r() * 0.4), y = H * (0.735 + L * 0.055); q.save(); q.translate(x, y); q.rotate((r() - 0.5) * 0.34); q.scale(s, s); const P = new Path2D('M-.028 .1 L-.034 -.72 L-.17 -.72 L-.18 -.78 L-.022 -.78 L-.022 -.94 A.03 .03 0 1 1 .022 -.94 L.022 -.78 L.18 -.78 L.17 -.72 L.034 -.72 L.028 .1Z'); q.fillStyle = `hsl(24,35%,${11 - L * 3.5}%)`; q.fill(P); q.strokeStyle = `rgba(255,185,95,${0.18 + L * 0.13})`; q.lineWidth = 0.006; q.stroke(P); q.restore(); }
      // half a colossus, asleep in the sand on the left
      q.save(); q.translate(W * 0.13, H * 0.86); q.rotate(-0.24); const s = m * 0.5; q.scale(s, s); const F = new Path2D('M-.2 .3 C-.27 0 -.2 -.34 .02 -.36 C.2 -.36 .28 -.18 .26 0 L.32 .1 L.25 .13 L.24 .3Z'); q.fillStyle = '#120a08'; q.fill(F); q.strokeStyle = 'rgba(255,185,95,.5)'; q.lineWidth = 0.006; q.stroke(F); q.beginPath(); q.moveTo(0.05, -0.06); q.quadraticCurveTo(0.13, -0.02, 0.21, -0.06); q.moveTo(0.02, -0.14); q.lineTo(0.23, -0.13); q.stroke(); q.restore();
      q.fillStyle = '#060303'; q.beginPath(); q.moveTo(0, H); for (let i = 0; i <= 30; i++) q.lineTo(i / 30 * W, H * 0.885 + Math.sin(i * 1.1) * H * 0.008 - r() * H * 0.006); q.lineTo(W, H); q.fill();
    }), 0, 0, W, H);
    if (eye > 0.01) {                                                  // awake: something opens its eyes above the horizon
      const y = H * 0.27, w = Math.min(W * 0.2, m * 0.24), sp = Math.min(W * 0.25, m * 0.32); K.glow(g, cx, y + H * 0.05, m * 0.9, 40, 90, 50, 0.4 * eye);
      for (const sd of [-1, 1]) { const x = cx + sd * sp, o = w * 0.34 * E.outCubic(eye), q = new Path2D(); q.moveTo(x - sd * w * 0.5, y + w * 0.1); q.quadraticCurveTo(x, y - o, x + sd * w * 0.62, y - w * 0.12); q.quadraticCurveTo(x, y + o * 0.7, x - sd * w * 0.5, y + w * 0.1); K.glow(g, x, y, w * 1.3, 42, 100, 62, 0.7 * eye); g.fillStyle = `rgba(255,246,205,${eye})`; g.fill(q); g.save(); g.clip(q); g.fillStyle = '#e08a10'; g.beginPath(); g.arc(x + Math.sin(t * 0.8) * w * 0.05, y, w * 0.15, 0, TAU); g.fill(); g.fillStyle = '#1a0600'; g.beginPath(); g.ellipse(x + Math.sin(t * 0.8) * w * 0.05, y, w * 0.03, w * 0.14, 0, 0, TAU); g.fill(); g.restore(); }
    }
    const n = hi ? 34 : 14; for (let i = 0; i < n; i++) { const q = K.fr(i * 0.618 + t * (0.012 + (i % 5) * 0.004) * (1 + eye * 2)), x = (K.fr(i * 0.377) + Math.sin(t * 0.5 + i) * 0.012) * W; g.fillStyle = `rgba(255,${175 + (i % 4) * 18},90,${(1 - q) * (0.45 + eye * 0.4)})`; const s = m * (0.002 + (i % 3) * 0.0012); g.fillRect(x, H * (0.95 - q * 0.9), s, s); }
  }

  /* one line and one bar over the crystal */
  function gauge(g, W, H, t) {
    const k = kind(); if (!k) return;
    const c = G.game.center(), R = G.game.crystalR(), y = c.y - R * 1.72, fs = clamp(R * 0.1, 11, 16), w = R * 1.5;
    g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `700 ${fs}px ui-monospace,Consolas,"Malgun Gothic",monospace`; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 5;
    if (k === 'dive') {
      const d = depth / MAX; g.fillStyle = '#d8f8ff'; g.fillText(`수심 ${G.fmtInt(shown)}m · 행운 x${diveMul(depth).toFixed(1)}`, c.x, y);
      g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(c.x - w / 2, y + 8, w, 3); g.fillStyle = '#5ae8ff'; g.fillRect(c.x - w / 2, y + 8, w * d, 3);
    } else if (wake > 0) {
      g.fillStyle = '#ffe9a0'; g.fillText(`신이 깨어났다 · 행운 x${LUCK}`, c.x, y); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(c.x - w / 2, y + 8, w, 3); g.fillStyle = '#ffc040'; g.fillRect(c.x - w / 2, y + 8, w * wake / WAKE, 3);
    } else {
      const done = hits / PER; g.fillStyle = '#ffe2b0'; g.fillText(`봉인 ${Math.floor(done)} / ${SEALS}`, c.x, y); g.shadowBlur = 0;
      for (let i = 0; i < SEALS; i++) { const x = c.x + (i - (SEALS - 1) / 2) * fs * 1.7, s = fs * 0.42, f = clamp(done - i); g.beginPath(); g.moveTo(x, y + 14 - s); g.lineTo(x + s, y + 14); g.lineTo(x, y + 14 + s); g.lineTo(x - s, y + 14); g.closePath(); g.fillStyle = f >= 1 ? '#ffc040' : `rgba(255,190,90,${0.1 + f * 0.45})`; g.fill(); g.strokeStyle = 'rgba(255,205,120,.7)'; g.lineWidth = 1; g.stroke(); }
    }
    g.restore();
  }
  G.on('zone', () => { depth = shown = 0; hits = 0; wake = 0; bestSaid = 0; idle = 0; });
  G.deep = {
    onHit, tick, gauge,
    /* true = painted, so the plain backdrop and its lattice are skipped */
    back(g, W, H, t) {
      const k = kind(); if (!k || (G.activeTheme && G.activeTheme().ambient !== 'dust') || G.opt('fx') === 'low') return false;
      (k === 'dive' ? sea : graves)(g, W, H, t, G.opt('fx') === 'high'); return true;
    },
    get state() { return { depth, hits, wake }; },
  };
})();
