/*
  MAP 7 - THE GRAVE OF GODS (신들의 무덤), the 8th map: under the last sea lie the ones who made it.
  12 minerals, 1억 -> 100경. Every film is one god's death, or what was left of it: a mask, ten suns,
  a hammer, a scale, six wings, a sword, a thousand hands, an empty throne, a bell, a wolf, a field of
  swords - and the one who is still there. Drawn with G.dk (map6-abyss.js).
*/
(() => {
  const { E, seg, rng, clamp, lerp } = G, K = G.dk, { fr, hsla, TAU, bump } = K;
  const reg = (def, body) => K.film(7, def, body);
  const ember = (g, e, t, n, h, a, seed = 3) => { const r = rng(seed), m = Math.min(e.W, e.H); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = r(), v = 0.02 + r() * 0.05, y = 1 - fr(r() + t * v), s = r(); g.fillStyle = hsla(h + s * 14, 95, 65, a * (0.3 + s * 0.7) * (0.5 + 0.5 * Math.sin(t * 3 + i))); g.beginPath(); g.arc((x + Math.sin(t * 0.7 + i) * 0.015) * e.W, y * e.H, m * (0.001 + s * 0.0025), 0, TAU); g.fill(); } g.restore(); };
  const mount = (seed, n, x0, x1, base, amp, floor) => { const r = rng(seed), p = new Path2D(); p.moveTo(x0, floor); for (let i = 0; i <= n; i++) p.lineTo(lerp(x0, x1, i / n), base - (i % 2 ? r() * amp : r() * amp * 0.35)); p.lineTo(x1, floor); p.closePath(); return p; };

  /* ================= 1 · 1억 · 부서진 가면 - twelve pieces of a face, and gold where they broke ================= */
  let FACE = null;
  function face() {
    if (FACE) return FACE;
    const c = FACE = document.createElement('canvas'); c.width = 400; c.height = 520; const q = c.getContext('2d'), L = new Path2D('M200 12 C330 12 388 110 380 235 C374 350 300 480 200 508 C100 480 26 350 20 235 C12 110 70 12 200 12Z');
    const gr = q.createLinearGradient(60, 0, 360, 520); gr.addColorStop(0, '#fffdf4'); gr.addColorStop(0.55, '#d8cdb8'); gr.addColorStop(1, '#6a5a48'); q.fillStyle = gr; q.fill(L); q.save(); q.clip(L);
    const sh = (d, col, blur = 18) => { q.save(); q.filter = 'none'; q.shadowColor = col; q.shadowBlur = blur; q.fillStyle = col; q.fill(new Path2D(d)); q.restore(); };
    sh('M70 205 Q125 165 178 210 Q130 188 70 205Z M330 205 Q275 165 222 210 Q270 188 330 205Z', 'rgba(70,45,25,.75)'); sh('M200 190 L178 325 Q200 345 222 325Z', 'rgba(110,80,50,.28)', 26);
    q.fillStyle = '#0a0503'; q.fill(new Path2D('M84 242 Q126 212 172 246 Q128 266 84 242Z M316 242 Q274 212 228 246 Q272 266 316 242Z')); sh('M142 400 Q178 382 200 394 Q222 382 258 400 Q200 432 142 400Z', 'rgba(130,40,30,.85)', 8); q.strokeStyle = '#2a0a06'; q.lineWidth = 3; q.stroke(new Path2D('M140 401 Q200 410 260 401'));
    q.strokeStyle = '#d8a020'; q.lineWidth = 5; q.stroke(new Path2D('M200 20 L200 120 M200 120 L176 150 L200 180 L224 150Z M120 275 L112 370 M280 275 L288 370')); q.fillStyle = '#d8a020'; for (const [x, y] of [[112, 388], [288, 388], [200, 150]]) { q.beginPath(); q.arc(x, y, 7, 0, TAU); q.fill(); }
    q.restore(); return c;
  }
  const SH = (r => { const n = 13, c = [0.04, -0.03], out = []; const A = Array.from({ length: n }, (_, i) => (i + (r() - 0.5) * 0.6) / n * TAU).sort((a, b) => a - b); for (let i = 0; i < n; i++) { const a = A[i], b = A[(i + 1) % n] + (i === n - 1 ? TAU : 0), M = (a + b) / 2; out.push({ pts: [c, [Math.cos(a) * 0.9, Math.sin(a) * 0.9], [Math.cos(M) * 1.1, Math.sin(M) * 1.1], [Math.cos(b) * 0.9, Math.sin(b) * 0.9]], a: M, d: 0.8 + r() * 0.8, rot: (r() - 0.5) * 7, at: r() * 0.12 }); } return out; })(rng(8));
  reg({ id: 'gg_mask', name: '부서진 가면', odds: 1e8, colors: ['#fff0c0', '#c89a30', '#060403'], snd: 'rise:glass hit:bell tail:musicbox amb:whisper root:220 scale:hirajoshi' }, (g, e, p, t) => {
    K.bg(g, e, [[0, '#120c08'], [1, '#030202']]); ember(g, e, t, 40, 40, 0.5);
    const seam = seg(p, 0.46, 0.6), eyes = seg(p, 0.58, 0.68), off = E.inOut(seg(p, 0.7, 0.86));
    K.unit(g, e, () => {
      K.glow(g, 0, 0, 0.8, 38, 80, 45, 0.25 + seam * 0.35); const sx = 0.29, sy = 0.377;
      g.save(); g.translate(0, -off * 0.09); g.scale(1, 1 - off * 0.05);
      for (const s of SH) {
        const k = E.inOut(seg(p, 0.06 + s.at, 0.4 + s.at)), d = (1 - k) * s.d, fl = Math.sin(t * 0.9 + s.rot) * 0.015 * (1 - k);
        g.save(); g.translate(Math.cos(s.a) * d, Math.sin(s.a) * d + fl); g.rotate((1 - k) * s.rot + fl); g.save(); g.clip(K.poly(s.pts)); g.drawImage(face(), -sx, -sy, sx * 2, sy * 2); g.restore(); g.restore();
      }
      if (seam > 0) { g.save(); const q = new Path2D('M0 -.36 C.236 -.36 .28 -.21 .26 -.03 C.255 .13 .145 .32 0 .36 C-.145 .32 -.255 .13 -.26 -.03 C-.28 -.21 -.236 -.36 0 -.36Z'); g.clip(q); g.globalCompositeOperation = 'lighter'; for (const [w, a, l] of [[0.022, 0.25, 50], [0.007, 1, 70]]) { g.strokeStyle = hsla(43, 95, l, a); g.lineWidth = w; for (const s of SH) { const b = s.pts[1]; g.beginPath(); g.moveTo(0.04, -0.03); for (let i = 1; i <= 6; i++) { const u = i / 6 * E.outCubic(seam); g.lineTo(0.04 + (b[0] - 0.04) * u * 0.5, -0.03 + (b[1] + 0.03) * u * 0.5); } g.stroke(); } } g.restore(); }
      for (const sd of [-1, 1]) { K.glow(g, sd * 0.105, -0.022, 0.16 * eyes, 42, 100, 65, eyes); K.beam(g, sd * 0.105, -0.022, sd * 0.5, -0.05, 0.004, 0.05, 42, 100, 70, eyes * 0.6 * (1 - off)); }
      g.restore();
    }, { sh: seam * (1 - seg(p, 0.6, 0.66)) * 0.4 });
    K.stone(g, e, { x: 0, y: -0.15 - off * 0.05, s: 0.1, k: K.pop(seg(p, 0.67, 0.77)), hue: 42, halo: 'cross', kind: 'octa' });
    K.vig(g, e, 0.6);
  });

  /* ================= 2 · 10억 · 태양을 쏜 화살 - ten suns, nine arrows ================= */
  const SUNS = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (1.08 + (i / 9) * 0.84); return [Math.cos(a) * 0.46, 0.12 + Math.sin(a) * 0.52, i]; }), ORDER = [2, 7, 0, 9, 5, 3, 8, 1, 6], LAST = 4;
  reg({ id: 'gg_arrow', name: '태양을 쏜 화살', odds: 1e9, colors: ['#fff0a0', '#ff7a1a', '#0a0301'], snd: 'rise:drums hit:taiko tail:pluck amb:wind root:147 scale:pent' }, (g, e, p, t, hw, hh) => {
    const shot = clamp((p - 0.12) / 0.48) * 9, left = 1 - Math.min(9, Math.floor(shot)) / 9, sky = 0.15 + left * 0.85, one = E.inOut(seg(p, 0.58, 0.72));
    K.bg(g, e, [[0, hsla(18, 80, 26 * sky)], [0.6, hsla(28, 90, 46 * sky)], [1, hsla(16, 80, 14 * sky)]]);
    K.unit(g, e, () => {
      const feet = 0.42, bow = [-0.02, feet - 0.13];
      SUNS.forEach(([x, y, i]) => {
        const n = ORDER.indexOf(i), dead = n < 0 ? 0 : shot - n - 0.55, z = i === LAST ? one : 0, sx = lerp(x, 0, z), sy = lerp(y, -0.08, z), wob = Math.sin(t * 2 + i) * 0.004;
        if (dead < 0 || i === LAST) { const R = 0.052 * (1 + z * 1.1) * (1 + 0.03 * Math.sin(t * 5 + i)); K.glow(g, sx, sy + wob, R * 5, 34, 100, 55, 0.6); g.fillStyle = '#fff6cc'; g.beginPath(); g.arc(sx, sy + wob, R, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,190,60,.8)'; g.lineWidth = 0.004; for (let j = 0; j < 14; j++) { const a = j / 14 * TAU + t * 0.3; g.beginPath(); g.moveTo(sx + Math.cos(a) * R * 1.2, sy + wob + Math.sin(a) * R * 1.2); g.lineTo(sx + Math.cos(a) * R * 1.5, sy + wob + Math.sin(a) * R * 1.5); g.stroke(); } }
        else if (dead < 2.6) {                                       // struck: it was a crow all along, and it comes apart in feathers
          const q = dead / 2.6; K.glow(g, x, y + q * q * 0.5, 0.2 * (1 - q), 20, 100, 60, 1 - q); if (dead < 0.35) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 0.09 * (1 - dead / 0.35), 0, TAU); g.fill(); }
          for (let j = 0; j < 12; j++) { const a = j * 2.4, d = E.outCubic(q) * 0.16, fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d + q * q * 0.55; g.save(); g.translate(fx, fy); g.rotate(a + t * 3); g.fillStyle = `rgba(20,6,2,${1 - q})`; g.beginPath(); g.ellipse(0, 0, 0.022, 0.005, 0, 0, TAU); g.fill(); g.restore(); }
        }
      });
      const cur = Math.floor(shot), f = fr(shot); if (shot > 0 && shot < 9 && f < 0.55) { const T = SUNS[ORDER[cur]], u = f / 0.55, ax = lerp(bow[0], T[0], u), ay = lerp(bow[1], T[1], u); K.beam(g, ax, ay, lerp(bow[0], ax, 0.3), lerp(bow[1], ay, 0.3), 0.005, 0.001, 45, 100, 80, 0.9); K.glow(g, ax, ay, 0.05, 45, 100, 80, 1); }
      for (let L = 0; L < 3; L++) { const q = new Path2D(), b = feet + L * 0.09 - 0.03; q.moveTo(-hw - 0.2, hh + 0.4); for (let i = 0; i <= 20; i++) { const x = (i / 20 * 2 - 1) * (hw + 0.2); q.lineTo(x, b + Math.sin(x * (4 + L) + L * 2) * 0.03 + (L ? 0 : x * x * 0.12)); } q.lineTo(hw + 0.2, hh + 0.4); q.closePath(); K.sil(g, q, hsla(16, 70, 5 - L * 1.5), hsla(32, 100, 60, 0.5 * sky), 0.004); }
      const T = SUNS[ORDER[Math.min(8, cur)]] || SUNS[LAST], an = Math.atan2(T[1] - bow[1], T[0] - bow[0]), pull = f > 0.55 ? (f - 0.55) / 0.45 : 0;   // the archer, very small under all this
      g.fillStyle = g.strokeStyle = '#080200'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(-0.045, feet); g.lineTo(-0.02, feet - 0.07); g.lineTo(0.015, feet); g.moveTo(-0.02, feet - 0.07); g.lineTo(-0.02, feet - 0.13); g.stroke(); g.beginPath(); g.arc(-0.02, feet - 0.155, 0.016, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(-0.03, feet - 0.13); g.quadraticCurveTo(-0.08, feet - 0.08 + Math.sin(t * 3) * 0.01, -0.1, feet - 0.09); g.lineTo(-0.02, feet - 0.06); g.fill();
      g.save(); g.translate(bow[0], bow[1]); g.rotate(an); g.lineWidth = 0.007; g.beginPath(); g.moveTo(0, 0); g.lineTo(0.05, 0); g.stroke(); g.beginPath(); g.arc(0.005, 0, 0.055, -1.15, 1.15); g.stroke(); g.lineWidth = 0.002; g.strokeStyle = '#ffd890'; g.beginPath(); g.moveTo(0.027, -0.05); g.lineTo(0.02 - pull * 0.04, 0); g.lineTo(0.027, 0.05); g.stroke(); g.restore();
    });
    K.stone(g, e, { x: 0, y: -0.08, s: 0.13, k: E.outCubic(seg(p, 0.66, 0.78)), hue: 36, halo: 'rays', kind: 'brilliant' });
    ember(g, e, t, 40, 25, 0.6 * (1 - left)); K.vig(g, e, 0.5);
  });

  /* ================= 3 · 100억 · 천둥의 망치 - nobody is holding it ================= */
  reg({ id: 'gg_hammer', name: '천둥의 망치', odds: 1e10, colors: ['#d8f0ff', '#4a80ff', '#02040c'], snd: 'rise:static hit:thunder tail:echo amb:rain root:98 scale:minor' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#0a1024'], [0.6, '#141c34'], [1, '#04060e']]);
    const ch = seg(p, 0.05, 0.36), up = E.inOut(seg(p, 0.34, 0.52)), down = E.inCubic(seg(p, 0.6, 0.665)), hit = seg(p, 0.665, 0.8), F = 0.3, y = lerp(0, -0.46, up) * (1 - down);
    K.unit(g, e, () => {
      for (let i = 0; i < 30; i++) { const a = i * 2.4 + t * (0.1 + up * 0.5), r = 0.15 + (i % 7) * 0.13; K.glow(g, Math.cos(a) * r * 1.5, -hh * 0.72 + Math.sin(a) * r * 0.3, 0.3, 222, 30, 15, 0.8, false); }  // the storm turns round it
      const st = Math.floor(t * 5), f = fr(t * 5), rr = rng(st * 13 + 2); if (hit <= 0 && rr() < 0.35 + ch * 0.5) { K.zap(g, (rr() - 0.5) * hw * 1.6, -hh - 0.1, (rr() - 0.5) * 0.06, F - 0.2 + y, st, 212, 0.004, (1 - f) * (0.4 + ch)); g.fillStyle = `rgba(170,200,255,${0.1 * (1 - f) * G.flashMul()})`; g.fillRect(-hw - 0.1, -hh - 0.3, hw * 2 + 0.2, hh * 2 + 0.6); }
      K.sil(g, mount(4, 12, -hw - 0.2, hw + 0.2, 0.42, 0.22, hh + 0.5), '#0a1020', 'rgba(130,160,230,.25)', 0.004);
      K.sil(g, K.poly([[-0.62, hh + 0.4], [-0.34, F + 0.2], [-0.2, F + 0.05], [-0.13, F], [0.13, F], [0.22, F + 0.07], [0.36, F + 0.22], [0.66, hh + 0.4]]), '#05070f', 'rgba(170,200,255,.55)', 0.005);
      if (hit > 0) {                                                 // the mountain opens down its middle
        g.save(); g.globalCompositeOperation = 'lighter'; const r = rng(5); for (let j = 0; j < 7; j++) { let x = 0, yy = F, a = Math.PI / 2 + (j - 3) * 0.33; g.beginPath(); g.moveTo(x, yy); const n = Math.ceil(9 * E.outCubic(clamp(hit * 2))); for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 0.05; yy += Math.abs(Math.sin(a)) * 0.05; g.lineTo(x, yy); } g.strokeStyle = 'rgba(80,140,255,.4)'; g.lineWidth = 0.022; g.stroke(); g.strokeStyle = '#eaf4ff'; g.lineWidth = 0.005; g.stroke(); } g.restore();
        for (let i = 0; i < 3; i++) K.ring(g, 0, F, E.outCubic(clamp(hit * 1.6 - i * 0.12)) * 1.3, 0.012 * (1 - hit), `rgba(200,225,255,${1 - hit})`, 0.2);
        for (let i = 0; i < 22; i++) { const a = -Math.PI * (0.1 + 0.8 * fr(i * 0.618)), d = E.outCubic(hit) * (0.3 + fr(i * 0.37) * 0.5); g.fillStyle = `rgba(20,26,46,${1 - hit * 0.7})`; g.save(); g.translate(Math.cos(a) * d, F + Math.sin(a) * d + hit * hit * 0.5); g.rotate(i + t * 4); g.fillRect(-0.012, -0.012, 0.024, 0.02); g.restore(); }
      }
      g.save(); g.translate(0, F + y - 0.075); g.rotate(up * (1 - down) * Math.sin(t * 9) * 0.03 + E.inOut(seg(p, 0.4, 0.6)) * TAU * 2);
      K.glow(g, 0, 0, 0.35, 212, 95, 60, 0.3 + ch * 0.5);
      g.fillStyle = '#3a2414'; g.fillRect(-0.017, -0.33, 0.034, 0.3); g.strokeStyle = '#8a6030'; g.lineWidth = 0.006; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-0.017, -0.31 + i * 0.027); g.lineTo(0.017, -0.295 + i * 0.027); g.stroke(); } g.fillStyle = '#c8d4e8'; g.beginPath(); g.arc(0, -0.34, 0.025, 0, TAU); g.fill();
      K.sil(g, K.poly([[-0.17, -0.055], [-0.145, -0.08], [0.145, -0.08], [0.17, -0.055], [0.17, 0.055], [0.145, 0.08], [-0.145, 0.08], [-0.17, 0.055]]), '#4a566e', '#e8f2ff', 0.006); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-0.17, 0.01, 0.34, 0.06);
      g.strokeStyle = hsla(208, 100, 60 + ch * 25, 0.3 + ch * 0.7); g.lineWidth = 0.006; g.stroke(new Path2D('M-.11 -.045 L-.11 .045 M-.11 -.045 L-.08 -.02 L-.11 0 M-.05 -.045 L-.02 0 L-.05 .045 M.02 -.045 L.02 .045 M.02 0 L.055 -.045 M.09 -.045 L.12 .045 M.12 -.045 L.09 .045'));
      g.restore();
    }, { sh: bump(p, 0.655, 0.82) * 2.6 + ch * 0.12 });
    K.shade(g, e, (1 - seg(p, 0.665, 0.71)) * (p >= 0.665 ? 0.85 : 0) * G.flashMul(), 210, 100, 92);
    const st = E.outCubic(seg(p, 0.7, 0.86)); K.stone(g, e, { x: 0, y: lerp(0.22, -0.1, st), s: 0.13, k: st, hue: 212, halo: 'drops', kind: 'cluster' });
    K.vig(g, e, 0.55);
  });

  /* ================= 4 · 1000억 · 심판의 저울 - a heart against a feather ================= */
  reg({ id: 'gg_scale', name: '심판의 저울', odds: 1e11, colors: ['#ffe8a8', '#c07a20', '#070401'], snd: 'rise:chant hit:gong tail:choirpad amb:choirdrone root:110 scale:harmonic' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#0c0703'], [0.6, '#1c1006'], [1, '#050301']]);
    const w1 = E.inOut(seg(p, 0.12, 0.3)), w2 = E.inOut(seg(p, 0.42, 0.58)), tilt = -0.26 * w1 * (1 - w2) + Math.sin(t * 1.2) * 0.02 * (1 - w2), burn = seg(p, 0.42, 0.56), lit = seg(p, 0.6, 0.7);
    K.unit(g, e, () => {
      for (let L = 0; L < 4; L++) for (const sd of [-1, 1]) {        // a hall of columns, cut with signs
        const x = sd * (0.75 - L * 0.15) * Math.max(1, hw * 1.3), w = 0.085 - L * 0.017, l = 4 + L * 3, gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, hsla(32, 50, l * 0.5)); gr.addColorStop(sd < 0 ? 0.8 : 0.2, hsla(36, 60, l * 2.2)); gr.addColorStop(1, hsla(32, 50, l * 0.5)); g.fillStyle = gr; g.fillRect(x - w, -hh - 0.3, w * 2, hh * 2 + 0.6);
        g.strokeStyle = `rgba(255,200,100,${0.12 + L * 0.04})`; g.lineWidth = 0.003; const r = rng(L * 2 + sd + 9); for (let i = 0; i < 14; i++) { const y = -hh + i * 0.11 + r() * 0.03, s = w * 0.4; g.beginPath(); const k = Math.floor(r() * 4); if (k === 0) g.arc(x, y, s * 0.6, 0, TAU); else if (k === 1) { g.moveTo(x - s, y); g.lineTo(x, y - s); g.lineTo(x + s, y); } else if (k === 2) { g.moveTo(x, y - s); g.lineTo(x, y + s); g.moveTo(x - s, y); g.lineTo(x + s, y); } else { g.moveTo(x - s, y); g.quadraticCurveTo(x, y - s, x + s, y); g.quadraticCurveTo(x, y + s, x - s, y); } g.stroke(); }
      }
      K.beam(g, 0, -hh - 0.1, 0, 0.5, 0.1, 0.42, 42, 80, 65, 0.28 + lit * 0.4);
      const gold = '#c89030', py = -0.2;
      g.fillStyle = '#140b04'; g.beginPath(); g.ellipse(0, 0.5, 0.3, 0.06, 0, 0, TAU); g.fill(); K.sil(g, K.poly([[-0.016, py], [0.016, py], [0.026, 0.45], [0.12, 0.5], [-0.12, 0.5], [-0.026, 0.45]]), gold, '#fff0c0', 0.005);
      g.save(); g.translate(0, py); g.rotate(tilt); K.sil(g, new Path2D('M-.37 0 Q-.18 -.05 0 -.022 Q.18 -.05 .37 0 Q.18 -.02 0 .022 Q-.18 -.02 -.37 0Z'), gold, '#fff0c0', 0.005); g.restore();
      for (const sd of [-1, 1]) {
        const bx = Math.cos(tilt) * 0.36 * sd, by = py + Math.sin(tilt) * 0.36 * sd, pw = 0.13, pl = by + 0.32, sw = Math.sin(t * 1.4 + sd) * 0.008; g.strokeStyle = 'rgba(255,215,130,.8)'; g.lineWidth = 0.003; for (const q of [-1, 0, 1]) { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + q * pw + sw, pl); g.stroke(); }
        g.save(); g.translate(bx + sw, pl);
        if (sd < 0) {                                                // the heart, beating; what is heavy in it burns off
          const b = 1 + 0.08 * Math.pow(Math.max(0, Math.sin(t * 5)), 4); g.save(); g.translate(0, -0.055); g.scale(b, b); K.glow(g, 0, 0, 0.16, lerp(355, 44, burn), 90, 55, 0.7); K.sil(g, new Path2D('M0 .06 C-.1 0 -.07 -.075 -.015 -.045 L0 -.03 L.015 -.045 C.07 -.075 .1 0 0 .06Z'), hsla(lerp(355, 405, burn), 85, lerp(28, 62, burn)), '#ffd8c0', 0.004); g.restore();
          if (burn > 0) for (let i = 0; i < 18; i++) { const q = fr(i * 0.37 + t * 0.7); K.glow(g, Math.sin(i * 9) * 0.05, -0.06 - q * 0.25, 0.03 * (1 - q) + 0.01, 0, 10, 6, (1 - q) * bump(burn, 0, 1.01), false); }
        } else { g.save(); g.translate(0, -0.05 + Math.sin(t * 2) * 0.006); g.rotate(-0.4); K.glow(g, 0, 0, 0.14, 48, 60, 80, 0.5); K.sil(g, new Path2D('M-.1 .03 C-.06 -.05 .06 -.06 .11 -.03 C.08 .04 -.02 .05 -.1 .03Z'), '#f6efdc', '#fff', 0.003); g.strokeStyle = '#a89060'; g.lineWidth = 0.003; g.beginPath(); g.moveTo(-0.13, 0.05); g.quadraticCurveTo(0, -0.005, 0.11, -0.03); g.stroke(); g.restore(); }
        K.sil(g, new Path2D('M-.14 0 L.14 0 Q.1 .07 0 .07 Q-.1 .07 -.14 0Z'), gold, '#fff0c0', 0.005); g.restore();
      }
      K.glow(g, 0, py, 0.5 * lit, 44, 95, 70, lit);
    });
    ember(g, e, t, 50, 38, 0.5); K.stone(g, e, { x: 0, y: -0.24, s: 0.12, k: K.pop(seg(p, 0.66, 0.77)), hue: 44, halo: 'rings', kind: 'octa' });
    K.vig(g, e, 0.6);
  });

  /* ================= 5 · 5000억 · 추락한 날개 - six wings, six chains ================= */
  function wing(g, len, spread, t, dark, seed) {                      // feathers fanned from the shoulder: three rows, longest first
    for (let row = 0; row < 3; row++) for (let i = 0; i < 13; i++) {
      const u = i / 12, a = lerp(-0.1, 0.72, u) * spread + 0.1 * row + Math.sin(t * 1.4 + u * 2 + seed) * 0.02, L = len * [1, 0.7, 0.42][row] * (0.62 + 0.38 * Math.sin((1 - u) * Math.PI * 0.62 + 0.5)), x = Math.cos(-0.5 * spread) * len * 0.16 * (1 - u), y = -len * 0.12 * (1 - u) * spread;
      g.save(); g.translate(x, y); g.rotate(a - 0.3 * spread); const l = dark ? 9 + row * 5 + (i % 2) * 3 : 62 + row * 13 + (i % 2) * 6;
      g.fillStyle = dark ? hsla(265, 25, l) : hsla(45, 40, l); g.beginPath(); g.moveTo(0, -0.008); g.quadraticCurveTo(L * 0.6, -len * 0.055, L, 0); g.quadraticCurveTo(L * 0.6, len * 0.045, 0, 0.008); g.fill();
      g.strokeStyle = dark ? 'rgba(200,165,255,.6)' : 'rgba(190,130,40,.75)'; g.lineWidth = 0.0024; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.95, 0); g.stroke(); g.restore();
    }
  }
  reg({ id: 'gg_wings', name: '추락한 날개', odds: 5e11, colors: ['#f4e8ff', '#7a4ac8', '#040208'], snd: 'rise:clang hit:choirstab tail:harp amb:wind root:117 scale:harmonic' }, (g, e, p, t, hw, hh) => {
    const snap = clamp((p - 0.2) / 0.36) * 6, fly = E.outBack(seg(p, 0.6, 0.7)), white = seg(p, 0.62, 0.74);
    K.bg(g, e, [[0, hsla(265 - white * 220, 40, 7 + white * 14)], [1, '#030106']]);
    K.unit(g, e, () => {
      K.glow(g, 0, -0.1, 0.9, 268, 60, 45, 0.3 * (1 - white)); K.glow(g, 0, -0.1, 1, 42, 80, 50, white * 0.45);
      K.sil(g, mount(12, 16, -hw - 0.2, hw + 0.2, 0.42, 0.1, hh + 0.5), '#050208', 'rgba(170,130,230,.3)', 0.004);
      const by = lerp(0.2, 0.06, fly), S = Math.min(1, hw * 1.7);
      g.save(); g.translate(0, by); g.scale(S, S);
      for (const pass of [0, 1]) for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) {
        const id = k * 2 + (sd > 0 ? 1 : 0), free = clamp(snap - id), op = 0.35 + 0.25 * E.outCubic(free) + fly * 0.45, len = [0.55, 0.47, 0.36][k];
        g.save(); g.scale(sd, 1); g.translate(0.02, -0.1 + k * 0.05); g.rotate([-0.98, -0.08, 0.72][k] * op + (1 - op) * 0.75);
        if (!pass) { if (white < 1) wing(g, len, op, t, true, k); if (white > 0) { g.globalAlpha = white; wing(g, len, op, t, false, k); g.globalAlpha = 1; } }
        g.restore();
        if (pass) {                                                  // each chain runs off the screen, pulls tight, and goes
          const ax = sd * (0.2 + k * 0.05), ay = -0.22 + k * 0.17, bx = sd * (hw / S + 0.15), byy = -0.75 + k * 0.62, q = free, n = 16;
          if (q < 1) for (let i = 0; i < n; i++) { const u = i / n, mid = Math.abs(u - 0.5) * 2, fall = q > 0 ? q * q * (0.5 + (1 - mid) * 0.7) : 0, x = lerp(ax, bx, u) + (q > 0 ? (u < 0.5 ? -1 : 1) * sd * q * 0.12 : 0), y = lerp(ay, byy, u) + fall + (q > 0 ? 0 : Math.sin(u * Math.PI) * 0.03 + Math.sin(t * 22) * 0.003 * clamp(snap - id + 1)); g.save(); g.translate(x, y); g.rotate(Math.atan2(byy - ay, bx - ax) + q * i); g.globalAlpha = 1 - q; g.strokeStyle = '#9a90b8'; g.lineWidth = 0.007; g.beginPath(); g.ellipse(0, 0, 0.024, i % 2 ? 0.012 : 0.003, 0, 0, TAU); g.stroke(); g.restore(); }
          if (q > 0 && q < 0.4) K.glow(g, lerp(ax, bx, 0.5), lerp(ay, byy, 0.5), 0.2, 45, 100, 75, 1 - q / 0.4);
        }
      }
      const up = E.inOut(seg(p, 0.58, 0.7)), bodyC = white > 0.5 ? '#fff8e4' : '#0a0610';   // kneeling, then not
      g.save(); g.translate(0, lerp(0.02, -0.02, up)); K.sil(g, new Path2D('M0 -.16 L.03 -.15 Q.105 -.14 .1 -.07 L.09 .05 L.065 .04 L.05 .09 Q.12 .14 .17 .25 Q0 .3 -.17 .25 Q-.12 .14 -.05 .09 L-.065 .04 L-.09 .05 L-.1 -.07 Q-.105 -.14 -.03 -.15Z'), bodyC, white > 0.5 ? '#ffe090' : 'rgba(200,170,255,.7)', 0.005); g.translate(0, -0.2); g.rotate((1 - up) * 0.35); K.sil(g, new Path2D('M0 -.055 C.045 -.055 .045 .03 0 .045 C-.045 .03 -.045 -.055 0 -.055Z'), bodyC, white > 0.5 ? '#ffe090' : 'rgba(200,170,255,.7)', 0.005); g.restore();
      if (white > 0) { K.ring(g, 0, -0.33, 0.1 * white, 0.008, `rgba(255,225,130,${white})`, 0.3); K.glow(g, 0, -0.33, 0.25, 45, 100, 70, white * 0.7); }
      g.restore();
      for (let i = 0; i < 26; i++) { const q = fr(i * 0.618 + t * 0.07), x = (fr(i * 0.377) * 2 - 1) * hw + Math.sin(t * 1.3 + i) * 0.05; g.save(); g.translate(x, (q * 2 - 1) * hh); g.rotate(Math.sin(t * 1.3 + i) * 1.2); g.fillStyle = white > 0.5 ? 'rgba(255,248,225,.8)' : 'rgba(30,18,46,.95)'; g.beginPath(); g.ellipse(0, 0, 0.026, 0.006, 0, 0, TAU); g.fill(); g.restore(); }
    }, { sh: bump(fr(snap), 0, 0.4) * (snap > 0 && snap < 6 ? 0.8 : 0) + bump(p, 0.6, 0.7) });
    K.stone(g, e, { x: 0, y: 0.0, s: 0.1, k: K.pop(seg(p, 0.67, 0.78)), hue: 272, halo: 'cross', kind: 'prism' });
    K.vig(g, e, 0.5);
  });

  /* ================= 6 · 1조 · 하늘을 가른 검 - it takes a long time to come all the way down ================= */
  reg({ id: 'gg_sword', name: '하늘을 가른 검', odds: 1e12, colors: ['#ffffff', '#ff5a3a', '#050203'], snd: 'rise:gravity hit:quake tail:bells amb:wind root:65 scale:phrygian' }, (g, e, p, t, hw, hh) => {
    const ring = E.outCubic(seg(p, 0.06, 0.26)), fall = E.inQuad(seg(p, 0.2, 0.58)), hit = seg(p, 0.58, 0.68), cut = E.inOut(seg(p, 0.64, 0.8));
    const world = () => {
      K.bg(g, e, [[0, '#1c0c14'], [0.55, '#5a2018'], [0.62, '#d86a30'], [0.63, '#1a0808'], [1, '#050202']]);
      K.unit(g, e, () => {
        const HZ = 0.24;
        for (let i = 0; i < 46; i++) { const a = i * 2.4 + t * 0.05, r = 0.34 * ring + 0.06 + (i % 6) * 0.14; K.glow(g, Math.cos(a) * r * 1.4, -hh * 0.86 + Math.sin(a) * r * 0.36, 0.2, 8, 40, 14, 0.85, false); }     // clouds pushed back into a ring
        K.glow(g, 0, -hh * 0.9, 0.6 * ring, 20, 90, 70, ring * 0.8);
        K.sil(g, mount(31, 34, -hw - 0.2, hw + 0.2, HZ, 0.05, HZ + 0.03), '#1a0808', 'rgba(255,150,90,.7)', 0.002); g.fillStyle = '#100505'; g.fillRect(-hw - 0.2, HZ, hw * 2 + 0.4, hh + 0.4);
        const tip = lerp(-hh - 0.15, HZ + 0.01, fall), L = 2.6, bw = 0.085;                         // the blade: only ever partly in frame
        if (fall > 0) {
          K.glow(g, 0, tip, 0.35, 16, 100, 65, 0.6 * fall); const gr = g.createLinearGradient(-bw, 0, bw, 0); gr.addColorStop(0, '#5a5662'); gr.addColorStop(0.48, '#f4f0ff'); gr.addColorStop(0.5, '#3a3440'); gr.addColorStop(1, '#a8a0b4'); g.fillStyle = gr;
          const q = K.poly([[0, tip], [bw * 0.8, tip - 0.22], [bw, tip - L], [-bw, tip - L], [-bw * 0.8, tip - 0.22]]); g.fill(q); g.strokeStyle = 'rgba(255,220,190,.9)'; g.lineWidth = 0.004; g.stroke(q);
          g.save(); g.clip(q); g.fillStyle = `rgba(255,120,60,${0.6 + 0.4 * Math.sin(t * 3)})`; for (let i = 0; i < 16; i++) { const y = tip - 0.3 - i * 0.12; g.save(); g.translate(0, y); g.rotate(Math.PI / 4); g.fillRect(-0.012, -0.012, 0.024, 0.024); g.restore(); g.fillRect(-0.002, y - 0.085, 0.004, 0.05); } g.restore();
          if (hit <= 0) for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(255,220,200,${0.3 - i * 0.04})`; g.lineWidth = 0.003; g.beginPath(); g.moveTo(sd * 0.02, tip + 0.02); g.quadraticCurveTo(sd * (0.12 + i * 0.03), tip - 0.12, sd * (0.14 + i * 0.05), tip - 0.5 - i * 0.05); g.stroke(); }
        }
        if (hit > 0) { for (let i = 0; i < 4; i++) K.ring(g, 0, HZ + 0.01, E.outCubic(clamp(hit - i * 0.1)) * 1.7, 0.014 * (1 - hit), `rgba(255,210,160,${1 - hit})`, 0.11); for (let i = 0; i < 28; i++) { const x = (i / 27 * 2 - 1) * hw * 1.2 * E.outCubic(hit), h = 0.24 * (1 - Math.abs(i / 27 * 2 - 1)) * Math.sin(Math.min(1, hit * 1.3) * Math.PI); K.glow(g, x, HZ - h * 0.5, 0.07 + h * 0.4, 18, 50, 25, 0.6 * (1 - hit), false); } }
      }, { sh: bump(p, 0.57, 0.76) * 3 + fall * 0.2 });
    };
    if (cut <= 0) { world(); K.vig(g, e, 0.55); }
    else {                                                            // and then the picture itself comes apart along the cut
      const x = e.cx, d = cut * Math.min(e.W, e.H) * 0.13, m = Math.min(e.W, e.H); g.fillStyle = '#fffaf2'; g.fillRect(0, 0, e.W, e.H);
      for (const sd of [-1, 1]) { g.save(); g.translate(sd * d, sd * d * 0.55); g.beginPath(); g.moveTo(x + m * 0.05, -e.H); g.lineTo(x - m * 0.05, e.H * 2); g.lineTo(sd > 0 ? e.W * 2 : -e.W, e.H * 2); g.lineTo(sd > 0 ? e.W * 2 : -e.W, -e.H); g.closePath(); g.clip(); g.fillStyle = sd > 0 ? '#1c0c14' : '#050202'; g.fillRect(-e.W, -e.H, e.W * 3, e.H * 3); world(); g.restore(); }
      K.beam(g, x, e.cy, x + e.W * 0.6, e.cy, m * 0.3, m * 0.02, 30, 60, 90, 0.35 * cut); K.beam(g, x, e.cy, x - e.W * 0.6, e.cy, m * 0.3, m * 0.02, 30, 60, 90, 0.35 * cut); K.vig(g, e, 0.4);
    }
    K.stone(g, e, { x: 0, y: -0.04, s: 0.13, k: E.outCubic(seg(p, 0.7, 0.84)), hue: 12, halo: 'soft', kind: 'spire' });
  });

  /* ================= 7 · 10조 · 천 개의 손 - they open one ring at a time, and every palm can see ================= */
  function hand(g, s, glow, t, i) {
    g.save(); g.scale(s, s); g.strokeStyle = '#d8a648'; g.fillStyle = '#e8b858'; g.lineCap = 'round';
    g.lineWidth = 0.3; g.beginPath(); g.moveTo(0, 2.4); g.lineTo(0, 0.4); g.stroke(); g.strokeStyle = '#8a5a18'; g.lineWidth = 0.42; g.beginPath(); g.moveTo(-0.02, 1.5); g.lineTo(0.02, 1.5); g.stroke(); g.strokeStyle = '#e8b858';
    for (const [x, y, a, L, w] of [[-0.28, -0.2, -0.2, 0.62, 0.17], [-0.1, -0.3, -0.06, 0.76, 0.18], [0.1, -0.3, 0.07, 0.72, 0.18], [0.28, -0.18, 0.22, 0.54, 0.16], [-0.36, 0.2, -0.95, 0.42, 0.18]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * L, y - Math.cos(a) * L); g.stroke(); }
    g.beginPath(); g.ellipse(0, 0.08, 0.4, 0.44, 0, 0, TAU); g.fill(); g.fillStyle = '#2a1402'; const op = 0.13 * glow * (Math.sin(t * 0.9 + i * 1.7) > 0.96 ? 0.1 : 1); g.beginPath(); g.moveTo(-0.22, 0.05); g.quadraticCurveTo(0, 0.05 - op * 2, 0.22, 0.05); g.quadraticCurveTo(0, 0.05 + op * 2, -0.22, 0.05); g.fill(); if (glow > 0.3) { g.fillStyle = '#c8fff0'; g.beginPath(); g.arc(0, 0.05, op * 0.7, 0, TAU); g.fill(); }
    g.restore();
  }
  reg({ id: 'gg_hands', name: '천 개의 손', odds: 1e13, colors: ['#ffe6a0', '#2ab89a', '#040302'], snd: 'rise:chant hit:gong tail:bells amb:choirdrone root:87 scale:pent' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#0c0a06'], [0.5, '#14100a'], [1, '#040302']]);
    const R = [[34, 0.62, 0.036], [28, 0.52, 0.04], [22, 0.42, 0.044], [16, 0.31, 0.048]], S = Math.min(1.1, hw * 1.6);
    K.unit(g, e, () => {
      K.glow(g, 0, -0.05, 1.1, 165, 60, 35, 0.35); g.scale(S, S); g.translate(0, 0.02);
      R.forEach(([n, r, s], L) => {
        const k = E.outCubic(seg(p, 0.42 - L * 0.11, 0.6 - L * 0.11)), eye = seg(p, 0.6 - L * 0.02, 0.66 - L * 0.02); if (k <= 0) return;
        const dir = L % 2 ? 1 : -1; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = lerp(-Math.PI / 2, -Math.PI / 2 + (u - 0.5) * TAU * 0.93, k) + dir * Math.sin(t * 0.35) * 0.05, rr = r * (0.4 + 0.6 * k); g.save(); g.translate(Math.cos(a) * rr, Math.sin(a) * rr); g.rotate(a + Math.PI / 2); g.globalAlpha = Math.min(1, k * 2) * (0.55 + L * 0.15); hand(g, s, eye, t, i + L * 40); g.restore(); }
      });
      g.globalAlpha = 1; for (let i = 0; i < 3; i++) K.ring(g, 0, -0.12, 0.15 + i * 0.013, 0.003, `rgba(255,225,140,${0.7 - i * 0.2})`);
      K.glow(g, 0, -0.12, 0.3, 46, 90, 60, 0.6);
      const B = '#1c1206', rim = 'rgba(255,215,120,.95)';             // the one in the middle does not move at all
      K.sil(g, new Path2D('M-.3 .3 Q-.32 .22 -.16 .2 L-.1 .02 Q-.12 -.02 -.04 -.035 L.04 -.035 Q.12 -.02 .1 .02 L.16 .2 Q.32 .22 .3 .3 Q0 .37 -.3 .3Z'), B, rim, 0.005);
      K.sil(g, new Path2D('M0 -.2 Q.045 -.2 .045 -.12 Q.042 -.05 0 -.04 Q-.042 -.05 -.045 -.12 Q-.045 -.2 0 -.2Z M-.05 -.17 L-.035 -.23 L-.018 -.2 L0 -.26 L.018 -.2 L.035 -.23 L.05 -.17Z'), B, rim, 0.004);
      g.strokeStyle = rim; g.lineWidth = 0.003; g.stroke(new Path2D('M-.03 -.115 Q-.018 -.105 -.006 -.115 M.03 -.115 Q.018 -.105 .006 -.115 M-.012 -.07 Q0 -.064 .012 -.07'));
      const pr = 1 - E.inOut(seg(p, 0.62, 0.72)); for (const sd of [-1, 1]) { g.strokeStyle = '#3a260c'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(sd * 0.09, 0.02); g.lineTo(sd * 0.12, 0.13); g.lineTo(sd * lerp(0.075, 0.012, pr), 0.09); g.stroke(); g.save(); g.translate(sd * lerp(0.085, 0.016, pr), 0.065); g.rotate(sd * (1 - pr) * 0.5); K.sil(g, new Path2D('M-.012 .04 L-.014 -.03 Q0 -.075 .012 -.03 L.012 .04Z'), '#8a6220', rim, 0.003); g.restore(); }
      for (let i = 0; i < 12; i++) { const a = Math.PI * (0.06 + 0.88 * i / 11), x = Math.cos(a) * 0.4, y = 0.31 + Math.sin(a) * 0.08; g.save(); g.translate(x, y); g.rotate(-(a - Math.PI / 2) * 0.6); K.sil(g, new Path2D('M0 .05 Q-.055 0 0 -.07 Q.055 0 0 .05Z'), '#0c3a30', 'rgba(150,255,220,.6)', 0.003); g.restore(); }
    });
    ember(g, e, t, 40, 45, 0.5, 9);
    K.stone(g, e, { x: 0, y: 0.05 * S, s: 0.075 + seg(p, 0.72, 0.86) * 0.035, k: E.outCubic(seg(p, 0.67, 0.77)), hue: 165, halo: 'rays', kind: 'brilliant' });
    K.vig(g, e, 0.55);
  });

  /* ================= 8 · 100조 · 빈 왕좌 - a very long way up, and nobody there ================= */
  reg({ id: 'gg_throne', name: '빈 왕좌', odds: 1e14, colors: ['#ffd8d8', '#c01830', '#050102'], snd: 'rise:strings hit:organ tail:choirpad amb:choirdrone root:73 scale:minor' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#080306'], [0.5, '#1a060a'], [1, '#050102']]);
    const climb = E.inOut(seg(p, 0.03, 0.5)), crown = E.inOut(seg(p, 0.5, 0.66)), sit = seg(p, 0.66, 0.74), z = lerp(0.2, 1, climb * climb), ty = lerp(-0.12, -0.02, climb);
    K.unit(g, e, () => {
      for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const u = fr(i / 9 + climb * 1.6), w = 0.03 + u * u * 0.8; g.fillStyle = hsla(350, 45, 2 + u * 5, Math.min(1, u * 4) * (1 - seg(u, 0.85, 1))); g.beginPath(); g.moveTo(sd * w, ty - u * u * 2.2 - 0.05); g.lineTo(sd * w * 1.35, ty - u * u * 2.2 - 0.05); g.lineTo(sd * w * 1.35, ty + 0.1 + u * u); g.lineTo(sd * w, ty + 0.1 + u * u); g.fill(); }
      const N = 26; for (let i = 0; i < N; i++) {                    // stairs, coming down past us
        const u = fr((i + climb * 18) / N), v = Math.pow(u, 2.2), y = ty + 0.2 * z + v * (hh + 0.35), w = 0.2 * z + v * 0.95, h = 0.006 + v * 0.07; g.fillStyle = hsla(350, 30, 5 + (1 - u) * 5); g.fillRect(-w, y, w * 2, h * 1.6); g.fillStyle = hsla(352, 75, 16 + (1 - u) * 14); g.fillRect(-w * 0.3, y, w * 0.6, h * 1.6); g.fillStyle = `rgba(255,190,170,${0.12 + 0.25 * (1 - u)})`; g.fillRect(-w, y, w * 2, 0.0025 + v * 0.004);
        if (i % 4 === 0) for (const sd of [-1, 1]) { const lit = clamp(p * 14 - (1 - u) * 5), s = 0.25 + v * 1.1; g.fillStyle = '#1c0a08'; g.fillRect(sd * w * 1.06 - 0.012 * s, y - 0.17 * s, 0.024 * s, 0.17 * s); K.glow(g, sd * w * 1.06, y - 0.2 * s, 0.16 * s * (1 + 0.1 * Math.sin(t * 13 + i)), 16, 100, 58, lit); g.fillStyle = `rgba(255,235,170,${lit})`; g.beginPath(); g.ellipse(sd * w * 1.06, y - 0.2 * s, 0.013 * s, 0.03 * s * (1 + 0.2 * Math.sin(t * 17 + i)), 0, 0, TAU); g.fill(); }
      }
      g.save(); g.translate(0, ty); g.scale(z, z); K.glow(g, 0, -0.1, 0.65, 350, 90, 45, 0.6);
      for (let i = -5; i <= 5; i++) { const a = i * 0.17, L = 0.46 - Math.abs(i) * 0.03; g.save(); g.rotate(a); K.sil(g, K.poly([[-0.017, -0.08], [0, -L], [0.017, -0.08]]), '#1c070b', 'rgba(255,120,120,.7)', 0.003); g.restore(); }   // the back is a fan of blades
      K.sil(g, new Path2D('M-.13 .22 L-.13 -.2 Q0 -.4 .13 -.2 L.13 .22Z'), '#220a0f', '#e85060', 0.005); K.sil(g, new Path2D('M-.09 .06 L-.09 -.17 Q0 -.3 .09 -.17 L.09 .06Z'), '#5a0a18', 'rgba(255,150,150,.5)', 0.004); g.fillStyle = 'rgba(255,190,190,.25)'; for (let y = 0; y < 5; y++) for (let x = -1; x <= 1; x++) { g.beginPath(); g.arc(x * 0.045 + (y % 2) * 0.012, -0.17 + y * 0.047, 0.004, 0, TAU); g.fill(); }
      K.sil(g, K.poly([[-0.19, 0.04], [-0.12, 0.04], [-0.12, 0.23], [-0.19, 0.23]]), '#2a0c12', '#ff8080', 0.004); K.sil(g, K.poly([[0.19, 0.04], [0.12, 0.04], [0.12, 0.23], [0.19, 0.23]]), '#2a0c12', '#ff8080', 0.004); K.sil(g, K.poly([[-0.12, 0.06], [0.12, 0.06], [0.14, 0.12], [-0.14, 0.12]]), '#7a1020', '#ffb0a0', 0.004); g.fillStyle = '#16060a'; g.fillRect(-0.12, 0.12, 0.24, 0.11);
      for (const sd of [-1, 1]) { K.glow(g, sd * 0.155, 0.025, 0.07, 350, 100, 60, 0.8); g.fillStyle = '#ffdede'; g.beginPath(); g.arc(sd * 0.155, 0.022, 0.014, 0, TAU); g.fill(); }
      if (sit > 0) { g.globalAlpha = sit * 0.55; K.sil(g, new Path2D('M0 -.17 Q.035 -.17 .033 -.12 Q.03 -.08 0 -.075 Q-.03 -.08 -.033 -.12 Q-.035 -.17 0 -.17Z M-.075 -.05 Q0 -.09 .075 -.05 L.09 .08 L.06 .2 L-.06 .2 L-.09 .08Z'), 'rgba(255,190,190,.2)', '#fff0f0', 0.004); g.globalAlpha = 1; }          // for a moment there is
      if (crown > 0) { g.save(); g.translate(0, lerp(-0.8, -0.215, crown)); g.rotate((1 - crown) * Math.sin(t) * 0.3); K.glow(g, 0, 0, 0.2, 45, 95, 60, 0.7); K.sil(g, new Path2D('M-.065 .03 L-.078 -.045 L-.04 -.01 L-.026 -.062 L0 -.016 L.026 -.062 L.04 -.01 L.078 -.045 L.065 .03Z'), '#e8b440', '#fffae0', 0.004); g.fillStyle = '#d01830'; for (const x of [-0.04, 0, 0.04]) { g.beginPath(); g.arc(x, 0.013, 0.007, 0, TAU); g.fill(); } g.restore(); }
      g.restore();
      K.beam(g, 0, -hh - 0.2, 0, 0.35, 0.03, 0.26, 40, 70, 75, 0.45 * crown);
    });
    ember(g, e, t, 50, 12, 0.6, 14);
    K.stone(g, e, { x: 0, y: lerp(-0.23, -0.31, seg(p, 0.72, 0.9)), s: 0.1, k: E.outCubic(seg(p, 0.69, 0.8)), hue: 350, halo: 'cross', kind: 'octa' });
    K.vig(g, e, 0.6);
  });

  /* ================= 9 · 1000조 · 종말의 종 - three tolls. Each one takes something away: colour, matter, everything ================= */
  reg({ id: 'gg_bell', name: '종말의 종', odds: 1e15, colors: ['#ffffff', '#8a90a8', '#000000'], snd: 'rise:bowed hit:toll tail:bells amb:wind root:55 scale:minor' }, (g, e, p, t, hw, hh) => {
    const TL = [0.2, 0.37, 0.54], done = TL.filter(x => p >= x).length, D = Math.hypot(hw, hh) + 0.3, sw = Math.sin((p - 0.2) / 0.17 * Math.PI + Math.PI / 2) * 0.42 * seg(p, 0.02, 0.12) * (1 - seg(p, 0.55, 0.68));
    const scene = mode => {                                          // 0 colour, 1 grey, 2 only lines, 3 white
      if (mode === 3) { g.fillStyle = '#f6f6fa'; g.fillRect(-hw - 0.3, -hh - 0.4, hw * 2 + 0.6, hh * 2 + 0.8); return; }
      const c = (h, s, l, a) => (mode === 0 ? hsla(h, s, l, a) : hsla(230, 6, l, a)), wire = mode === 2, F = 0.36;
      const b = g.createLinearGradient(0, -hh, 0, hh); if (wire) { b.addColorStop(0, '#000'); b.addColorStop(1, '#000'); } else { b.addColorStop(0, c(262, 55, 12)); b.addColorStop(0.62, c(22, 85, 48)); b.addColorStop(1, c(350, 60, 8)); } g.fillStyle = b; g.fillRect(-hw - 0.3, -hh - 0.4, hw * 2 + 0.6, hh * 2 + 0.8);
      if (!wire) { K.glow(g, 0.2, F - 0.08, 0.6, mode ? 230 : 30, mode ? 5 : 95, 65, 0.7); g.fillStyle = c(44, 95, 85); g.beginPath(); g.arc(0.2, F - 0.08, 0.075, 0, TAU); g.fill(); }
      const put = (q, fill, rim) => { if (wire) { g.strokeStyle = 'rgba(235,240,255,.85)'; g.lineWidth = 0.0025; g.stroke(q); } else K.sil(g, q, fill, rim, 0.004); };
      put(mount(41, 18, -hw - 0.2, hw + 0.2, F, 0.16, hh + 0.5), c(280, 45, 14), c(28, 90, 60, 0.5));
      const r = rng(17); for (let i = 0; i < 16; i++) { const x = (i / 15 * 2 - 1) * hw * 1.05, w = 0.02 + r() * 0.028, h = 0.05 + r() * 0.12, y = F + 0.1; const q = new Path2D(); q.rect(x - w, y - h, w * 2, h + 0.1); q.moveTo(x - w * 1.2, y - h); q.lineTo(x, y - h - w * 1.6); q.lineTo(x + w * 1.2, y - h); put(q, c(270, 50, 7), c(28, 90, 60, 0.35)); if (!wire) { g.fillStyle = c(45, 95, 65); g.fillRect(x - 0.004, y - h * 0.6, 0.008, 0.012); } }
      const q2 = new Path2D(); q2.rect(-hw - 0.2, F + 0.12, hw * 2 + 0.4, hh); put(q2, c(300, 50, 4), null);
      g.save(); g.translate(0, -0.42); const beam = new Path2D(); beam.rect(-hw - 0.2, -0.05, hw * 2 + 0.4, 0.06); put(beam, c(25, 45, 9), c(30, 80, 45, 0.6)); g.rotate(sw);
      const BL = new Path2D('M-.045 .02 Q0 -.03 .045 .02 L.045 .055 Q.15 .08 .16 .24 Q.165 .4 .235 .5 L.225 .535 L-.225 .535 L-.235 .5 Q-.165 .4 -.16 .24 Q-.15 .08 -.045 .055Z');
      g.save(); g.rotate(-sw * 0.45); const cl = new Path2D(); cl.rect(-0.007, 0.1, 0.014, 0.44); cl.moveTo(0.05, 0.57); cl.arc(0, 0.57, 0.05, 0, TAU); put(cl, c(38, 50, 25), c(44, 95, 75)); g.restore(); put(BL, wire ? null : c(36, 65, 24), c(45, 95, 72));
      if (!wire) { const gr = g.createLinearGradient(-0.2, 0, 0.2, 0); gr.addColorStop(0.1, 'rgba(0,0,0,.45)'); gr.addColorStop(0.35, 'rgba(255,245,210,.4)'); gr.addColorStop(0.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = gr; g.fill(BL); }
      g.strokeStyle = wire ? 'rgba(235,240,255,.6)' : c(45, 90, 65, 0.8); g.lineWidth = 0.004; for (const [y, w] of [[0.12, 0.128], [0.15, 0.145], [0.41, 0.178], [0.44, 0.195]]) { g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 0.03, w, y); g.stroke(); } for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, x = u * 0.13, y = 0.3 + (1 - u * u) * 0.02; g.beginPath(); g.moveTo(x, y - 0.03); g.lineTo(x + 0.008, y); g.lineTo(x, y + 0.03); g.moveTo(x - 0.008, y - 0.01); g.lineTo(x + 0.01, y + 0.01); g.stroke(); }
      g.restore();
    };
    K.unit(g, e, () => {
      scene(Math.min(3, Math.max(0, done - 1)));
      if (done > 0) { const k = E.outCubic(seg(p, TL[done - 1], TL[done - 1] + 0.12)); g.save(); g.beginPath(); g.arc(0, 0.12, D * k * 1.2, 0, TAU); g.clip(); scene(done); g.restore(); if (k < 1) { K.ring(g, 0, 0.12, D * k * 1.2, 0.03 * (1 - k) + 0.004, done === 3 ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.95)'); K.ring(g, 0, 0.12, D * k, 0.006, `rgba(255,255,255,${0.6 * (1 - k)})`); } }
      if (done === 3) { const a = seg(p, 0.6, 0.68), q = K.poly([[0, -0.21], [0.13, -0.05], [0, 0.17], [-0.13, -0.05]]); g.strokeStyle = `rgba(20,20,40,${bump(p, 0.56, 0.72)})`; g.lineWidth = 0.003; g.setLineDash([a * 1.2, 1.2]); g.stroke(q); g.setLineDash([]); }   // on the blank, one shape gets drawn
    }, { sh: TL.reduce((s, x) => s + bump(p, x - 0.005, x + 0.07), 0) * 2 });
    const st = seg(p, 0.66, 0.78); if (st > 0) { const m = Math.min(e.W, e.H); g.save(); g.fillStyle = `rgba(10,10,24,${0.85 * st})`; g.beginPath(); g.arc(e.cx, e.cy, Math.hypot(e.W, e.H) * E.outCubic(st), 0, TAU); g.fill(); g.restore(); for (let i = 0; i < 5; i++) { const q = fr(t * 0.25 + i / 5); g.strokeStyle = `rgba(220,225,255,${(1 - q) * 0.35 * st})`; g.lineWidth = m * 0.002; g.beginPath(); g.arc(e.cx, e.cy, m * q * 0.9, 0, TAU); g.stroke(); } }
    K.stone(g, e, { x: 0, y: 0, s: 0.15, k: E.outCubic(st), hue: 232, halo: 'soft', kind: 'octa' });
    K.vig(g, e, done === 3 && st < 0.5 ? 0.15 : 0.5);
  });

  /* ================= 10 · 1경 · 태양을 삼킨 늑대 - the last day, from the ground ================= */
  const WOLF_U = new Path2D('M1.2 -.75 L.72 -.62 L.6 -.86 L.5 -.6 L.36 -.78 L.31 -.52 L.12 -.42 L-.08 -.24 L-.3 -.16 L-.37 -.09 L-.34 -.045 L-.2 -.03 L.1 -.05 L.3 .02 L.5 .1 L1.2 .2Z');
  const WOLF_L = new Path2D('M1.2 .1 L.5 .08 L.3 .03 L.06 .035 L-.2 .02 L-.29 .035 L-.27 .085 L-.1 .13 L.14 .2 L.36 .34 L.5 .52 L1.2 .7Z');
  reg({ id: 'gg_wolf', name: '태양을 삼킨 늑대', odds: 1e16, colors: ['#ffd890', '#e03a10', '#030101'], snd: 'rise:drums hit:roar tail:echo amb:wind root:62 scale:phrygian' }, (g, e, p, t, hw, hh) => {
    const come = E.inOut(seg(p, 0.05, 0.36)), bite = E.inCubic(seg(p, 0.44, 0.54)), dark = seg(p, 0.48, 0.55), burst = E.outCubic(seg(p, 0.655, 0.78)), day = 1 - dark;
    K.bg(g, e, [[0, hsla(14, 70, 4 + day * 12 + burst * 6)], [0.6, hsla(22, 85, 6 + day * 34 + burst * 14)], [1, hsla(10, 70, 3 + day * 4)]]);
    const open = lerp(0.08, 0.5, E.outCubic(seg(p, 0.14, 0.42))) * (1 - bite) + burst * 0.42 + (dark > 0 && burst === 0 ? Math.sin(t * 9) * 0.008 : 0), x = lerp(hw + 0.6, 0.1, come), sx = -0.02;
    K.unit(g, e, () => {
      const S = 1.02; if (bite < 1) { K.glow(g, sx, 0, 0.9, 32, 100, 58, 0.9 * day); g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(sx, 0, 0.14, 0, TAU); g.fill(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + t * 0.1; K.beam(g, sx + Math.cos(a) * 0.15, Math.sin(a) * 0.15, sx + Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.012, 0.03, 38, 100, 65, 0.2 * day); } }
      if (dark > 0) K.glow(g, 0.12, 0, 0.5, 18, 100, 50, dark * (0.45 + 0.2 * Math.sin(t * 6)) + burst * 0.5);   // it is still alight in there
      for (const [q, sd] of [[WOLF_L, 1], [WOLF_U, -1]]) {
        g.save(); g.translate(x + 0.42, sd * 0.02); g.rotate(-sd * open * 0.62); g.translate(-0.42, 0); g.scale(S, S);
        K.sil(g, q, '#0a0304', `rgba(255,${120 + burst * 90 | 0},60,${0.45 + day * 0.4 + burst * 0.4})`, 0.007);
        const n = 11; for (let i = 0; i < n; i++) { const u = i / (n - 1), tx = lerp(-0.3, 0.26, u), ty = sd > 0 ? 0.03 : -0.045 + u * 0.02, L = (i === 1 ? 0.125 : 0.045 + 0.02 * Math.sin(i * 2.7)); g.fillStyle = '#ffe9cc'; g.beginPath(); g.moveTo(tx - 0.014, ty); g.quadraticCurveTo(tx - 0.004, ty - sd * L * 0.6, tx + 0.006, ty - sd * L); g.quadraticCurveTo(tx + 0.014, ty - sd * L * 0.5, tx + 0.018, ty); g.fill(); }
        if (sd < 0) { const r = rng(6); g.strokeStyle = 'rgba(255,130,60,.4)'; g.lineWidth = 0.003; for (let i = 0; i < 46; i++) { const fx = 0.05 + r() * 1, fy = -0.5 + r() * 0.5; if (fy < -0.42 + (0.4 - fx) * 0.5) continue; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 0.09, fy - 0.03 - r() * 0.02); g.stroke(); }
          K.glow(g, 0.13, -0.24, 0.16, 12, 100, 55, 0.5 + dark * 0.5); g.fillStyle = '#fff0b0'; g.beginPath(); g.moveTo(0.075, -0.215); g.quadraticCurveTo(0.12, -0.275, 0.2, -0.265); g.quadraticCurveTo(0.15, -0.215, 0.075, -0.215); g.fill(); g.fillStyle = '#1a0000'; g.fillRect(0.128, -0.262, 0.008, 0.042); g.fillStyle = '#000'; g.beginPath(); g.ellipse(-0.325, -0.1, 0.022, 0.014, 0.4, 0, TAU); g.fill(); }
        g.restore();
      }
      const F = Math.min(hh - 0.02, 0.52); K.sil(g, mount(51, 26, -hw - 0.2, hw + 0.2, F, 0.08, hh + 0.5), '#050102', `rgba(255,140,70,${0.3 * day + burst * 0.6 + 0.1})`, 0.003);
      for (let i = 0; i < 40; i++) { const x2 = (i / 39 * 2 - 1) * hw, h = 0.03 + fr(i * 0.618) * 0.035; g.strokeStyle = '#020000'; g.lineWidth = 0.003; g.beginPath(); g.moveTo(x2, F + 0.03); g.lineTo(x2 + Math.sin(t + i) * 0.003, F + 0.03 - h); g.stroke(); if (i % 5 === 0) { g.fillStyle = '#1c0202'; g.beginPath(); g.moveTo(x2, F + 0.03 - h); g.lineTo(x2 + 0.03, F + 0.038 - h + Math.sin(t * 5 + i) * 0.004); g.lineTo(x2, F + 0.048 - h); g.fill(); } }   // spears on the ridge; an army this small
      if (burst > 0) { K.glow(g, 0, 0, 1.1 * burst, 40, 100, 65, 0.75 * (1 - seg(p, 0.76, 0.95) * 0.4)); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + 0.1; K.beam(g, 0, 0, Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0.005, 0.05 + (i % 3) * 0.02, 40, 100, 68, 0.32 * burst); } }
    }, { sh: bump(p, 0.52, 0.6) * 2 + bump(p, 0.64, 0.8) * 2 });
    K.shade(g, e, dark * (1 - burst) * 0.35); ember(g, e, t, 60, 16, 0.4 + burst * 0.5, 22);
    K.stone(g, e, { x: 0, y: 0, s: 0.14, k: K.pop(seg(p, 0.67, 0.78)), hue: 28, halo: 'rays', kind: 'star' });
    K.vig(g, e, 0.55);
  });

  /* ================= 11 · 10경 · 묘비의 은하 - every grave lets go of a light, and together they remember someone ================= */
  const TOMB = (r => { const out = []; for (let row = 0; row < 15; row++) { const z = Math.pow(row / 14, 1.9), n = 34 - row * 2; for (let i = 0; i < n; i++) out.push({ x: (i / (n - 1) * 2 - 1) + (r() - 0.5) * 0.06, z, tilt: (r() - 0.5) * 0.5, s: 0.8 + r() * 0.5, k: Math.floor(r() * 3), d: r() }); } return out; })(rng(61));
  const GOD = [[0, -.5], [-.05, -.46], [.05, -.46], [-.045, -.39], [.045, -.39], [0, -.35], [-.2, -.31], [.2, -.31], [-.27, -.17], [.27, -.17], [-.17, -.06], [.17, -.06], [-.05, -.1], [.05, -.1], [-.1, -.2], [.1, -.2], [-.11, .02], [.11, .02], [-.26, .14], [.26, .14], [-.3, .2], [.3, .2], [0, .1], [-.12, -.58], [.12, -.58], [0, -.66]];
  const GLINE = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5], [5, 6], [5, 7], [6, 8], [7, 9], [8, 10], [9, 11], [10, 12], [11, 13], [6, 14], [7, 15], [14, 16], [15, 17], [16, 18], [17, 19], [18, 20], [19, 21], [16, 22], [17, 22], [20, 22], [21, 22], [1, 23], [2, 24], [23, 25], [24, 25], [23, 0], [24, 0]];
  reg({ id: 'gg_tombs', name: '묘비의 은하', odds: 1e17, colors: ['#e0f0ff', '#6a8aff', '#02030a'], snd: 'rise:choir hit:orchestra tail:musicbox amb:choirdrone root:98 scale:lydian' }, (g, e, p, t, hw, hh) => {
    const rise = seg(p, 0.12, 0.6), join = seg(p, 0.48, 0.66), bow = E.inOut(seg(p, 0.7, 0.85)), HZ = 0.17;
    K.bg(g, e, [[0, '#02030e'], [0.55, '#0c1330'], [0.68, '#26305e'], [0.7, '#070a18'], [1, '#020308']]);
    G.apex.stars(g, e.W, e.H * 0.6, t, 110, 5, 0.5);
    const fy = Math.min(0.92, hh * 0.84 / 0.74), hx = i => { const q = GOD[i % GOD.length]; return [q[0] * 1.05, q[1] * fy - 0.02 + bow * 0.03 * (q[1] < -0.3 ? 1 : 0)]; };
    K.unit(g, e, () => {
      K.glow(g, 0, HZ, 0.8, 225, 80, 50, 0.4 + rise * 0.3);
      if (join > 0) { K.glow(g, 0, -0.25, 0.6, 222, 80, 60, join * 0.45); g.save(); g.globalCompositeOperation = 'lighter'; GLINE.forEach(([a, b], i) => { const k = clamp(join * 1.8 - i / GLINE.length * 0.8), A = hx(a), B = hx(b); if (k <= 0) return; g.strokeStyle = `rgba(170,200,255,${0.65 * k})`; g.lineWidth = 0.003; g.beginPath(); g.moveTo(...A); g.lineTo(lerp(A[0], B[0], k), lerp(A[1], B[1], k)); g.stroke(); }); g.restore(); }
      TOMB.forEach((q, i) => {
        const y = HZ + 0.01 + q.z * (hh - HZ + 0.15), s = (0.05 + q.z * 0.34) * q.s, x = q.x * (hw * 1.05 + q.z * 0.5) , l = 8 - q.z * 6;
        g.save(); g.translate(x, y); g.rotate(q.tilt * 0.6); g.scale(s, s); g.fillStyle = hsla(228, 40, l + 3); g.strokeStyle = `rgba(165,190,255,${0.75 - q.z * 0.35})`; g.lineWidth = 0.02; const Q = q.k === 0 ? 'M-.045 0 L-.045 -.62 L-.2 -.62 L-.2 -.69 L-.03 -.69 L-.03 -.86 L.03 -.86 L.03 -.69 L.2 -.69 L.2 -.62 L.045 -.62 L.045 0Z' : q.k === 1 ? 'M-.02 0 L-.02 -.8 L-.07 -.8 L0 -1.05 L.07 -.8 L.02 -.8 L.02 0Z' : 'M-.14 0 L-.14 -.4 Q0 -.62 .14 -.4 L.14 0Z'; const P = PC[Q] || (PC[Q] = new Path2D(Q)); g.fill(P); g.stroke(P); g.restore();
        const k = clamp((rise * 1.6 - q.d * 0.6)), top = y - s * 0.8; if (k <= 0) return;   // the light leaves the blade, and finds its place
        const D = hx(i), u = E.inOut(k), sp = i < GOD.length * 6, jx = sp ? (fr(i * 0.618) - 0.5) * 0.035 : (fr(i * 0.618) * 2 - 1) * hw, jy = sp ? (fr(i * 0.377) - 0.5) * 0.035 : -hh + fr(i * 0.377) * (hh + HZ - 0.1), X = lerp(x, sp ? D[0] + jx : jx, u) + Math.sin(k * Math.PI) * Math.sin(i) * 0.12, Y = lerp(top, sp ? D[1] + jy : jy, u), tw = 0.6 + 0.4 * Math.sin(t * 3 + i);
        g.fillStyle = `rgba(225,236,255,${tw})`; const r = i < GOD.length ? 0.007 : 0.0028; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); if (i < GOD.length || i % 6 === 0) K.glow(g, X, Y, r * 6, 220, 80, 75, tw * 0.7);
      });
    });
    const st = seg(p, 0.67, 0.8); K.stone(g, e, { x: 0, y: lerp(-0.3, -0.1, E.inOut(st)), s: 0.085, k: E.outCubic(st), hue: 222, halo: 'rings', kind: 'brilliant' });
    K.vig(g, e, 0.55);
  });
  const PC = {};

  /* ================= 12 · 100경 · 마지막 신 - the graves are the setting of a ring. It is on somebody's finger ================= */
  reg({ id: 'gg_last', name: '마지막 신', odds: 1e18, colors: ['#fff8dc', '#ffb84a', '#000000'], snd: 'rise:tidal hit:orchestra tail:choirpad amb:choirdrone root:41 scale:harmonic' }, (g, e, p, t, hw, hh) => {
    K.bg(g, e, [[0, '#060309'], [0.5, '#100810'], [1, '#020103']]); G.apex.stars(g, e.W, e.H, t, 150, 9, 0.7);
    // one continuous pull back: ZL is the log of the zoom, each layer lives at its own scale
    const ZL = E.inOut(seg(p, 0.02, 0.54)) * 2, at = (L, sz) => sz * Math.pow(12, L - ZL), vis = L => clamp(1.25 - Math.abs(L - ZL) * 1.15 + (L > ZL ? 0 : -0.1)), eyes = seg(p, 0.56, 0.62), halo = E.outCubic(seg(p, 0.5, 0.64)), give = E.inOut(seg(p, 0.62, 0.74));
    K.unit(g, e, () => {
      const a0 = vis(0); if (a0 > 0) {                               // the grave field, on a round plain
        const s = at(0, 1); g.save(); g.globalAlpha = a0; g.scale(s, s); K.glow(g, 0, 0.1, 0.9, 40, 80, 45, 0.5); g.fillStyle = '#0a0604'; g.beginPath(); g.ellipse(0, 0.14, 0.62, 0.17, 0, 0, TAU); g.fill(); const r = rng(71); for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.58, x = Math.cos(a) * d, y = 0.14 + Math.sin(a) * d * 0.27, h = 0.05 + r() * 0.1 * (1 + Math.sin(a)); g.strokeStyle = i % 3 ? '#1c120a' : '#3a2410'; g.lineWidth = 0.007; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 0.03, y - h); g.moveTo(x - 0.016, y - h * 0.75); g.lineTo(x + 0.018, y - h * 0.75); g.stroke(); g.fillStyle = 'rgba(255,210,120,.8)'; g.fillRect(x - 0.002, y - h * 0.75, 0.004, 0.004); } g.restore();
      }
      const a1 = vis(1); if (a1 > 0) {                               // ... which is the bezel of a ring, on a knuckle the size of a mountain range
        const s = at(1, 1); g.save(); g.globalAlpha = a1; g.scale(s, s); g.save(); g.translate(0, 0.02); const fg = g.createLinearGradient(0, -0.3, 0, 0.6); fg.addColorStop(0, '#8a6040'); fg.addColorStop(0.45, '#4a2e1c'); fg.addColorStop(1, '#140a06'); g.fillStyle = fg; g.beginPath(); g.moveTo(-1.6, 0.05); g.bezierCurveTo(-0.8, 0.02, -0.5, 0.05, 0, 0.04); g.bezierCurveTo(0.5, 0.05, 0.9, -0.02, 1.3, 0.06); g.quadraticCurveTo(1.75, 0.25, 1.3, 0.55); g.lineTo(-1.6, 0.62); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,205,140,.7)'; g.lineWidth = 0.008; g.stroke(); g.strokeStyle = 'rgba(255,200,130,.35)'; g.lineWidth = 0.006; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0.62 + i * 0.03, 0.07); g.quadraticCurveTo(0.68 + i * 0.03, 0.3, 0.6 + i * 0.03, 0.5); g.stroke(); } g.restore();
        const rg = g.createLinearGradient(-0.12, 0, 0.12, 0); rg.addColorStop(0, '#5a3608'); rg.addColorStop(0.4, '#ffe9a0'); rg.addColorStop(1, '#6a4008'); g.fillStyle = rg; g.beginPath(); g.moveTo(-0.11, 0.02); g.quadraticCurveTo(-0.15, 0.35, -0.1, 0.63); g.quadraticCurveTo(0.01, 0.66, 0.12, 0.63); g.quadraticCurveTo(0.06, 0.35, 0.11, 0.02); g.fill(); g.fillStyle = '#c88a20'; g.beginPath(); g.ellipse(0, 0.03, 0.13, 0.045, 0, 0, TAU); g.fill(); g.fillStyle = '#1a0e04'; g.beginPath(); g.ellipse(0, 0.018, 0.1, 0.03, 0, 0, TAU); g.fill(); K.glow(g, 0, 0.01, 0.16, 42, 95, 62, 0.8); g.restore();
      }
      const a2 = seg(ZL, 1.12, 1.5); if (a2 > 0) {       // ... who has been sitting here the whole time
        const s = at(2, 1), PX = -0.066, S = Math.min(1.1, hw * 1.75), hy = lerp(0.24, 0.1, give); g.save(); g.globalAlpha = a2; g.translate(PX / s, 0.02 + (hy + 0.07) / s); g.scale(s * S, s * S); g.translate(-PX, -hy - 0.07);
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + t * 0.03, r = 0.36 + (i % 2) * 0.05; g.save(); g.globalAlpha = a2 * halo; g.translate(0, -0.27); g.rotate(a); K.sil(g, K.poly([[-0.012, -0.3], [0, -r - 0.05], [0.012, -0.3]]), '#ffce60', '#fff6d0', 0.003); g.restore(); } g.save(); g.globalAlpha = a2 * halo; for (const [r, w] of [[0.3, 0.007], [0.27, 0.002], [0.24, 0.002]]) K.ring(g, 0, -0.27, r * halo, w, 'rgba(255,220,130,.9)'); K.glow(g, 0, -0.27, 0.6, 42, 95, 58, 0.6); g.restore();
        const D = '#0c0709', R = 'rgba(255,205,130,.8)';
        K.sil(g, new Path2D('M-.62 .6 Q-.62 .4 -.36 .36 L-.3 .1 Q-.38 -.02 -.25 -.09 L-.08 -.14 L.08 -.14 L.25 -.09 Q.38 -.02 .3 .1 L.36 .36 Q.62 .4 .62 .6Z'), D, R, 0.006);           // shoulders, knees
        g.strokeStyle = 'rgba(255,205,130,.3)'; g.lineWidth = 0.004; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-0.2 + i * 0.066, -0.08); g.quadraticCurveTo(-0.14 + i * 0.046, 0.15, -0.3 + i * 0.1, 0.5); g.stroke(); }
        K.sil(g, new Path2D('M0 -.42 C.075 -.42 .1 -.35 .09 -.27 C.085 -.2 .04 -.14 0 -.13 C-.04 -.14 -.085 -.2 -.09 -.27 C-.1 -.35 -.075 -.42 0 -.42Z'), D, R, 0.005); K.sil(g, new Path2D('M-.105 -.34 L-.15 -.5 L-.075 -.42 L-.045 -.56 L0 -.43 L.045 -.56 L.075 -.42 L.15 -.5 L.105 -.34 Q0 -.4 -.105 -.34Z'), '#5a3a10', '#fff0b8', 0.004);
        g.strokeStyle = 'rgba(255,215,150,.55)'; g.lineWidth = 0.003; g.stroke(new Path2D('M0 -.29 L-.012 -.215 L.01 -.212 M-.025 -.175 Q0 -.168 .025 -.175'));
        for (const sd of [-1, 1]) { const o = 0.013 * eyes; g.fillStyle = eyes > 0 ? '#fffbe6' : D; g.strokeStyle = 'rgba(255,215,150,.8)'; g.beginPath(); g.moveTo(sd * 0.018, -0.272); g.quadraticCurveTo(sd * 0.042, -0.278 - o * 1.6, sd * 0.068, -0.28); g.quadraticCurveTo(sd * 0.042, -0.27 + o, sd * 0.018, -0.272); g.fill(); g.stroke(); K.glow(g, sd * 0.043, -0.276, 0.13 * eyes, 44, 100, 70, eyes); }
        for (const sd of [-1, 1]) { g.save(); g.scale(sd, 1); const q = K.limb([[0.27, 0.0], [0.36, 0.2], [0.24, hy + 0.12], [0.1, hy + 0.05]], 0.13, 0.07); K.sil(g, q, '#120a0a', R, 0.005); K.sil(g, new Path2D(`M.14 ${hy + 0.1} Q.02 ${hy + 0.13} .0 ${hy + 0.045} L.03 ${hy + 0.02} Q.08 ${hy + 0.045} .12 ${hy - 0.005} L.15 ${hy + 0.01}Z`), '#1c1010', R, 0.004); g.restore(); }   // two hands, held out
        g.fillStyle = '#ffe9a0'; g.fillRect(-0.075, hy + 0.045, 0.018, 0.05); K.glow(g, 0, hy, 0.4 * give, 44, 95, 66, give * 0.9);
        g.restore();
      }
    }, { sh: bump(p, 0.55, 0.66) * 1.2 });
    ember(g, e, t, 60, 42, 0.5, 33); const S = Math.min(1.1, (hw) * 1.75);
    K.stone(g, e, { x: 0, y: 0.02 + 0.03 * S - seg(p, 0.72, 0.9) * 0.03, s: 0.115, k: E.outCubic(seg(p, 0.67, 0.8)), hue: 44, halo: 'cross', kind: 'star' });
    K.vig(g, e, 0.5);
  });
})();
