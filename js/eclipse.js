/*
  일식의 관리자 - the boss at the end of THE END OF THE WORLD (js/cutscenes/collab.js). The film can't be
  skipped and runs straight into this fight. Three phases, each with its own hands:
    1 받아치기   worlds are thrown at you: strike as each one meets the ring. The black ones are traps - leave them
    2 밀어내기   the other city is lowered onto you: break its lit weak points to push it back up
    3 개기일식   step out of the marked lane, then hit the eye while it is open
  Runs on js/boss.js (clock, HP bar, combo, result). A fight that is lost is not used up: G.state.bossDue keeps
  it until it is won, and watching the film again in the codex starts it again (연습전 once it is beaten).
*/
(() => {
  const { E, seg, rng, clamp, lerp } = G, TAU = Math.PI * 2, K = G.dk, hs = K.hsla, fr = K.fr, kit = G.boss.kit, now = kit.now;
  const ID = 'eclipse', BEAT = 60000 / 128, TRAVEL = 1250, WARN = 950, STRIKE = 260, OPEN = 1700, LIFE = 1600, DY = 0.1;
  const add = (g, f) => { g.save(); g.globalCompositeOperation = 'lighter'; f(); g.restore(); };
  const art = () => G.eclipseArt;
  const DEF = { id: ID, name: '일식의 관리자', en: 'THE ECLIPSE KEEPER', color: '#ff6a4a', hp: 2100, time: 240, cut: 'boss_eclipse', weather: false, lost: '일식이 끝나지 않는다…',
    how: '1페이즈: 날아오는 세계가 고리에 닿는 순간 탭해서 받아치세요 (검은 일식은 치지 마세요). 2페이즈: 내려오는 도시의 빛나는 약점을 부숴 밀어 올리세요. 3페이즈: 붉은 줄을 피해 움직이고, 눈이 열리면 연타하세요.',
    keys: '마우스 / 터치 · 키보드: 스페이스 = 공격, A S D = 이동' };

  // everything here is in units of the short side, origin in the middle of the screen
  const geo = B => { const m = Math.min(B.W, B.H), hw = B.W / m / 2, hh = B.H / m / 2, gy = Math.min(hh - 0.1, 0.62), lx = Math.min(hw * 0.62, 0.42); return { m, hw, hh, gy, lx, px: (x, y) => [B.W / 2 + x * m, B.H / 2 + y * m], head: [0, -hh * 0.62 + DY], ring: [0, gy - 0.14], e1: gy - 0.27, sc: hh > 0.7 ? 0.62 : 0.42 }; };
  const edge = (B, o) => lerp(o.e1 - 0.34, o.e1, clamp(B.low));
  const noteAt = (n, q, o, t) => { const [ax, ay] = art().HAND(n.s, n.i, o.hw, o.hh, t / 1000), a = Math.atan2(ay + DY - o.ring[1], ax - o.ring[0]), bx = o.ring[0] + Math.cos(a) * 0.12, by = o.ring[1] + Math.sin(a) * 0.12, cx = ax * 1.7, cy = lerp(ay, by, 0.6), u = q * 0.65 + q * q * 0.35, v = 1 - u; return [v * v * ax + 2 * v * u * cx + u * u * bx, v * v * (ay + DY) + 2 * v * u * cy + u * u * by]; };

  function pulse(B, t) {                                              // the drums, and a bass line under them
    const i = Math.floor(t / BEAT); if (i === B.lastBeat || i < 0) return; B.lastBeat = i; B.pulse = now(); const tone = G.audio.tone, noise = G.audio.noise; if (!tone) return;
    const root = [55, 55, 65.4, 49][Math.floor(i / 8) % 4] * (B.phase === 3 ? 1.122 : 1), s = BEAT / 1000;
    tone({ f: 118, f2: 38, type: 'sine', d: 0.22, v: i % 4 === 0 ? 0.6 : 0.42 }); for (const k of [0, 0.5, 0.75]) tone({ f: root * (k === 0.75 ? 1.5 : 1), type: 'sawtooth', t: k * s, d: 0.13, v: 0.09 });
    if (noise) { noise({ t: s / 2, d: 0.04, v: 0.05, f: 8500, q: 0.7 }); if (i % 2) noise({ d: 0.13, v: 0.13, f: 1900, q: 0.8 }); }
    if (i % 8 === 0) for (const r of [2, 2.378, 3]) tone({ f: root * r, type: 'triangle', d: s * 6, v: 0.05, a: 0.2 });
  }

  const Eclipse = {
    init() { const B = kit.B; Object.assign(B, { win: [75, 150], notes: [], next: 1900, bar: 1, low: 0.15, weak: [], weakAt: 0, cyc: null, lane: 1, hx: 0, back: [], last: 0, phaseAt: B.t0 }); },
    onPhase(ph) { const B = kit.B, t = kit.T(); B.notes = []; B.weak = []; B.back = []; B.lane = 1; if (ph === 2) { B.low = 0.15; B.weakAt = t + 1700; } if (ph === 3) B.cyc = { t0: t + 2000, w: [], done: 0 }; if (ph === 3) B.cyc.w = this.waves(B); },
    waves(B) { const n = B.hp / B.max < 0.17 ? 3 : B.hp / B.max < 0.25 ? 2 : 1; return Array.from({ length: n }, () => { const safe = Math.floor(Math.random() * 3), all = [0, 1, 2].filter(l => l !== safe); return Math.random() < 0.7 ? all : [B.lane === safe ? all[0] : B.lane]; }); },
    update() {
      const B = kit.B, t = kit.T(), o = geo(B), dt = clamp((t - B.last) / 1000, 0, 0.1); B.last = t; pulse(B, t);
      if (B.phase === 1) {
        while (B.next < t + 3200) { const r = rng(B.bar++ * 7919 + (B.t0 | 0)), P = [[0, 1, 2, 3], [0, 1, 1.5, 3], [0, 0.5, 1, 2, 3], [0, 2, 2.5, 3], [0, 1, 2, 2.5, 3]][Math.floor(r() * 5)]; P.forEach((k, j) => B.notes.push({ hit: B.next + k * BEAT, s: r() < 0.5 ? -1 : 1, i: r() < 0.5 ? 0 : 1, n: r() < 0.5 ? 0 : 1, trap: j > 0 && B.bar > 3 && r() < 0.2 })); B.next += BEAT * 4; }
        for (const n of B.notes) if (!n.done && t > n.hit + B.win[1]) { n.done = true; if (!n.trap) { const [x, y] = o.px(0, o.ring[1] - 0.1); kit.missed(x, y); B.struck = now(); } }
        B.notes = B.notes.filter(n => !n.done);
      } else if (B.phase === 2) {
        if (t < B.weakAt - 900) return; B.low += dt / 12; if (t > B.weakAt && B.weak.length < 4) { B.weakAt = t + 560; const w = Math.min(o.hw - 0.09, 0.62); let x = 0; for (let k = 0; k < 12; k++) { x = (Math.random() * 2 - 1) * w; if (B.weak.every(q => Math.abs(q.x - x) > 0.17)) break; } B.weak.push({ x, dy: 0.02 + Math.random() * 0.2 * o.sc / 0.62, t }); }
        for (const w of B.weak) if (t - w.t > LIFE) { w.gone = true; B.low += 0.035; const [x, y] = o.px(w.x, edge(B, o) - w.dy); kit.missed(x, y); } B.weak = B.weak.filter(w => !w.gone);
        if (B.low >= 1) { const [x, y] = o.px(0, o.gy - 0.3); kit.heal(0.06, x, y, '세계가 닿았다'); G.audio.blast(6); B.low = 0.2; B.weak = []; B.weakAt = t + 700; B.crash = now(); }
      } else {
        const C = B.cyc, q = t - C.t0; if (q < 0) return;
        while (C.done < C.w.length && q >= WARN * (C.done + 1)) { const L = C.w[C.done++], [x, y] = o.px((B.lane - 1) * o.lx, o.gy - 0.34); B.strike = { L, t }; G.audio.blast(4); G.game.shake(0.8); if (L.includes(B.lane)) kit.heal(0.04, x, y, '일식에 삼켜졌다'); else { B.perfect++; kit.popText('회피', x, y, '#9adfff', 20); kit.hurt(4, x, y); } if (B.hp <= 0) return; }
        C.open = C.w.length * WARN + STRIKE; if (q >= C.open && !C.rang) { C.rang = true; G.audio.crit && G.audio.crit(); } if (q > C.open + OPEN) B.cyc = { t0: t + 250, w: this.waves(B), done: 0 };
      }
    },
    eyeOpen(B, t) { const C = B.cyc; return B.phase === 3 && C && C.open && t - C.t0 >= C.open && t - C.t0 <= C.open + OPEN; },
    swing() {
      const B = kit.B, t = kit.T(), o = geo(B); B.swing = now(); let best = null; for (const n of B.notes) if (!n.done && t - n.hit <= B.win[1] && (!best || n.hit < best.hit)) best = n; if (!best) return; const d = t - best.hit, [x, y] = o.px(0, o.ring[1] - 0.17);
      if (d < -330) return; best.done = true;
      if (best.trap) { if (d < -B.win[1]) { best.done = false; return; } kit.heal(0.03, x, y, '함정!'); return; }
      if (d < -B.win[1]) { kit.missed(x, y); return; }                 // struck too early: that one is lost
      const j = Math.abs(d) <= B.win[0] ? 'perfect' : 'good', p = noteAt(best, 1, o, t); kit.hitFx(j, x, y); B.back.push({ p, n: best.n, at: now() }); const [hx, hy] = o.px(...o.head); kit.hurt(j === 'perfect' ? 10 : 6, hx, hy);
    },
    breakWeak(w) { const B = kit.B, o = geo(B), t = kit.T(), j = t - w.t < 750 ? 'perfect' : 'good', [x, y] = o.px(w.x, edge(B, o) - w.dy); B.weak = B.weak.filter(q => q !== w); B.low = Math.max(0, B.low - 0.06); B.pushAt = now(); kit.hitFx(j, x, y - 30); kit.hurt(j === 'perfect' ? 9 : 6, x, y); },
    hitEye() { const B = kit.B, o = geo(B), [x, y] = o.px(...o.head); B.swing = now(); B.back.push({ p: [B.hx, o.gy - 0.2], n: 2, at: now() }); kit.hitFx('perfect', x + (Math.random() - 0.5) * 90, y - 40); kit.hurt(7, x, y); },
    tap(x, y) {
      const B = kit.B, o = geo(B), ux = (x - B.W / 2) / o.m, uy = (y - B.H / 2) / o.m, t = kit.T(); if (B.phase === 1) return this.swing();
      if (B.phase === 2) { let b = null, bd = 0.11; for (const w of B.weak) { const d = Math.hypot(ux - w.x, uy - edge(B, o) + w.dy); if (d < bd) { bd = d; b = w; } } if (b) this.breakWeak(b); return; }
      if (Math.hypot(ux - o.head[0], uy - o.head[1]) < 0.2) { if (this.eyeOpen(B, t)) this.hitEye(); return; } this.move(ux < -o.lx / 2 ? 0 : ux > o.lx / 2 ? 2 : 1);
    },
    move(l) { const B = kit.B; if (l !== B.lane) { B.lane = l; B.dash = now(); G.buzz && G.buzz(8); } },
    key(k) {
      const B = kit.B, t = kit.T(); if (k === ' ' || k === 'enter') { if (B.phase === 1) this.swing(); else if (B.phase === 2) { if (B.weak[0]) this.breakWeak(B.weak[0]); } else if (this.eyeOpen(B, t)) this.hitEye(); return true; }
      if (B.phase !== 3) return false; const l = { a: 0, s: 1, d: 2 }[k]; if (l != null) { this.move(l); return true; } if (k === 'arrowleft') { this.move(Math.max(0, B.lane - 1)); return true; } if (k === 'arrowright') { this.move(Math.min(2, B.lane + 1)); return true; } return false;
    },

    /* ---------------- the picture ---------------- */
    draw(g, W, H, n, dead) {
      const B = kit.B, A = art(), o = geo(B), { hw, hh, gy } = o, t = kit.T(), s = n / 1000, ph = B.phase, won = B.over && B.over.win, up = clamp((n - B.intro) / 2600), hot = clamp(1 - (n - B.flash) / 170), bt = B.pulse ? Math.exp(-(n - B.pulse) / 130) : 0;
      B.hx = lerp(B.hx, (B.lane - 1) * o.lx, 0.25); const D = won ? dead : 0;
      g.save(); g.translate(W / 2, H / 2); g.scale(o.m, o.m); g.lineCap = g.lineJoin = 'round';
      const sky = g.createLinearGradient(0, -hh, 0, gy), C = [['#0a0208', '#3a0a18', '#a02c22'], ['#08041c', '#2c0e52', '#8a3aa0'], ['#000002', '#0a0208', '#2c0610']][ph - 1]; sky.addColorStop(0, C[0]); sky.addColorStop(0.6, C[1]); sky.addColorStop(1, C[2]); g.fillStyle = sky; g.fillRect(-hw - 0.1, -hh - 0.1, hw * 2 + 0.2, hh * 2 + 0.2); A.stars(g, hw, hh, s, 0);
      // pieces of the two worlds, still hanging where they broke
      for (let i = 0; i < 26; i++) { const a = fr(Math.sin(i * 12.99) * 43758.5), v = fr(Math.sin(i * 78.23) * 9631.7), x = (fr(a + s * 0.006 * (1 + v)) * 2 - 1) * (hw + 0.1), y = lerp(-hh, gy - 0.12, v) + Math.sin(s * 0.7 + i) * 0.012, z = 0.012 + a * a * 0.05; g.save(); g.translate(x, y); g.rotate(i + s * 0.1 * (v - 0.5)); g.fillStyle = i % 2 ? '#1c0a1e' : '#22080e'; g.beginPath(); g.moveTo(-z, -z * 0.3); g.lineTo(z * 0.4, -z * 0.7); g.lineTo(z, z * 0.2); g.lineTo(-z * 0.2, z * 0.8); g.closePath(); g.fill(); g.strokeStyle = i % 2 ? 'rgba(205,130,255,.6)' : 'rgba(255,140,80,.6)'; g.lineWidth = 0.0018; g.stroke(); g.restore(); }
      this.boss(g, B, A, o, s, up, hot, bt, D, won, t);
      // the ruined town, then a floor like black glass
      g.save(); g.translate(0, gy - 0.012); g.scale(Math.max(0.5, hw * 0.8), 0.3); A.town(g, 0, s); g.restore(); { const b = g.createLinearGradient(0, gy - 0.24, 0, gy); b.addColorStop(0, 'rgba(8,1,8,0)'); b.addColorStop(1, 'rgba(8,1,8,.55)'); g.fillStyle = b; g.fillRect(-hw - 0.1, gy - 0.24, hw * 2 + 0.2, 0.24); }
      const fl = g.createLinearGradient(0, gy, 0, hh); fl.addColorStop(0, ph === 2 ? '#3a1658' : '#4a1018'); fl.addColorStop(0.35, '#0e0310'); fl.addColorStop(1, '#030004'); g.fillStyle = fl; g.fillRect(-hw - 0.1, gy, hw * 2 + 0.2, hh - gy + 0.2);
      add(g, () => { for (let i = 0; i < 16; i++) { const y = gy + 0.012 + i * i * 0.0021, w = (0.09 + 0.05 * Math.sin(s * 3 + i * 1.7)) * (1 + bt * 0.3); g.fillStyle = `rgba(255,120,70,${0.32 * (1 - i / 16)})`; g.fillRect(-w / 2, y, w, 0.004); } for (let i = 0; i < 3; i++) { const q = fr(s * 0.5 + i / 3); g.strokeStyle = `rgba(255,150,100,${0.4 * (1 - q)})`; g.lineWidth = 0.002; g.beginPath(); g.ellipse(B.hx, gy + 0.03, 0.05 + q * 0.4, (0.05 + q * 0.4) * 0.14, 0, 0, TAU); g.stroke(); } });
      for (let i = 0; i < 44; i++) { const q = fr(i * 0.7549 + s * (0.05 + (i % 5) * 0.015)); g.fillStyle = `rgba(255,${120 + i % 4 * 30},70,${(1 - q) * 0.75})`; g.fillRect((fr(Math.sin(i * 31.7) * 811.3) * 2 - 1) * hw + Math.sin(s + i) * 0.02, lerp(hh, -hh * 0.4, q), 0.0036, 0.0036); }
      if (!B.over && t > -400) { if (ph === 1) this.p1(g, B, A, o, t, s, n, bt); else if (ph === 2) this.p2(g, B, A, o, t, s, n); else this.p3(g, B, o, t, s, n, 0); }
      this.hero(g, B, A, o, s, n, D, won);
      if (!B.over && ph === 3) this.p3(g, B, o, t, s, n, 1);
      for (const b of B.back) { const q = (n - b.at) / 300; if (q < 1) { const u = E.inQuad(q), x = lerp(b.p[0], o.head[0], u), y = lerp(b.p[1], o.head[1], u); K.beam(g, x, y, b.p[0], b.p[1], 0.02, 0.002, b.n === 1 ? 285 : b.n === 2 ? 45 : 205, 100, 72, 0.9); K.glow(g, x, y, 0.1, b.n === 1 ? 285 : b.n === 2 ? 45 : 205, 100, 75, 1); if (b.n < 2) g.drawImage(A.world(b.n), x - 0.035, y - 0.035, 0.07, 0.07); } else { const k = (q - 1) / 1.1; if (k < 1) { K.ring(g, o.head[0], o.head[1], 0.05 + E.outCubic(k) * 0.32, 0.014 * (1 - k), `rgba(255,240,210,${1 - k})`); K.glow(g, o.head[0], o.head[1], 0.24, 30, 100, 80, (1 - k) * 0.8); } } } B.back = B.back.filter(b => n - b.at < 640);
      if (won) this.fall(g, o, D, s);
      if (B.crash && n - B.crash < 500) { g.fillStyle = `rgba(255,235,220,${(1 - (n - B.crash) / 500) * 0.9 * G.flashMul()})`; g.fillRect(-hw - 0.1, -hh - 0.1, hw * 2 + 0.2, hh * 2 + 0.2); }
      g.restore(); K.vig(g, { W, H, cx: W / 2, cy: H / 2, R: Math.hypot(W, H) / 2 }, 0.6);
      if (B.over && !won) { g.fillStyle = `rgba(0,0,0,${dead * 0.7})`; g.fillRect(0, 0, W, H); }
      if (t > 0 && !B.over) kit.phaseBanner(g, W, H, [['1페이즈 · 받아치기', '세계가 고리에 닿는 순간 탭! 검은 일식은 치지 마세요'], ['2페이즈 · 밀어내기', '빛나는 약점을 부숴 도시를 밀어 올리세요'], ['3페이즈 · 개기일식', '붉은 줄을 피해 탭으로 이동, 눈이 열리면 연타!']][ph - 1]);
    },
    boss(g, B, A, o, s, up, hot, bt, D, won, t) {
      const { hw, hh } = o, eye = won ? 1 : this.eyeOpen(B, t) ? 1.25 + 0.1 * Math.sin(s * 20) : B.phase === 3 ? 0.06 : 0.55 + bt * 0.12, busy = B.phase === 1 ? B.notes.filter(n => !n.trap && t > n.hit - TRAVEL) : [], opt = { bare: true, eye, hot: hot * 0.6 + (B.phase === 3 && eye > 1 ? 0.35 : 0), held: (x, i) => B.phase !== 2 && !busy.some(n => n.s === x && n.i === i) };
      K.glow(g, 0, o.head[1], 0.75 + bt * 0.05, B.phase === 2 ? 300 : 8, 100, 45, 0.5 * up);
      const body = () => { g.save(); g.translate(Math.sin(s * 70) * 0.006 * hot, DY + Math.sin(s * 0.9) * 0.008); A.herald(g, hw, hh, up, s, opt); g.restore(); };
      if (!won || D < 0.3) { body(); return; } const k = E.inOut(seg(D, 0.3, 0.95)); if (k >= 1) return;      // cut in two along the last stroke
      for (const q of [-1, 1]) { g.save(); g.globalAlpha = 1 - k * k; g.translate(q * k * 0.16, q * -k * 0.1); g.rotate(q * k * 0.12); g.beginPath(); const c = o.head[1]; g.moveTo(-2, c + 1.2); g.lineTo(2, c - 1.2); g.lineTo(2 * q, c + 4 * q); g.lineTo(-2 * -q, c + 4 * q); if (q > 0) { g.lineTo(-2, c + 4); } else { g.lineTo(-2, c - 4); } g.closePath(); g.clip(); body(); g.restore(); }
    },
    hero(g, B, A, o, s, n, D, won) {
      const sw = clamp(1 - (n - (B.swing || -1e9)) / 200), dash = clamp(1 - (n - (B.dash || -1e9)) / 220), bad = B.struck && n - B.struck < 260, jump = won ? E.outCubic(seg(D, 0.02, 0.28)) * (1 - E.inQuad(seg(D, 0.45, 0.8))) : 0, y = o.gy + 0.035 - jump * (o.gy - o.head[1] - 0.12);
      K.glow(g, B.hx, y - 0.13, 0.2, 38, 100, 60, 0.35 + sw * 0.4); if (dash > 0) add(g, () => { g.fillStyle = `rgba(255,190,120,${dash * 0.4})`; g.fillRect(Math.min(B.hx, (B.lane - 1) * o.lx) - 0.02, y - 0.2, Math.abs(B.hx - (B.lane - 1) * o.lx) + 0.04, 0.15); });
      g.save(); g.translate(B.hx, y); A.person(g, s * 0.2, { s: 1.0, stand: dash > 0.2 ? 0 : 1, run: dash > 0.2 ? 1 : 0, wind: 0.8, scarf: '#ff4a34', t: s, reach: 0.5 + sw * 0.5, fill: bad ? '#6a1010' : '#060208', rim: 'rgba(255,220,170,1)', rimx: 0.003 });
      // a blade of light
      const a = -1.2 + sw * 2.0; g.translate(0.07, -0.16); g.rotate(a); add(g, () => { g.strokeStyle = 'rgba(255,170,80,.55)'; g.lineWidth = 0.02; g.beginPath(); g.moveTo(0.01, 0); g.lineTo(0.2, 0); g.stroke(); g.strokeStyle = '#fffbe8'; g.lineWidth = 0.0055; g.beginPath(); g.moveTo(-0.02, 0); g.lineTo(0.2, 0); g.stroke(); }); g.restore();
      if (sw > 0) add(g, () => { for (let i = 0; i < 3; i++) { g.strokeStyle = `rgba(255,${230 - i * 45},${190 - i * 60},${sw * (0.9 - i * 0.25)})`; g.lineWidth = 0.008 + i * 0.012; g.beginPath(); g.arc(B.hx, y - 0.15, 0.19 + i * 0.012, -2.4 + (1 - sw) * 1.4, -0.4 + (1 - sw) * 0.9); g.stroke(); } });
    },
    p1(g, B, A, o, t, s, n, bt) {
      const [rx, ry] = o.ring, nx = B.notes.filter(q => !q.done && q.hit - t < TRAVEL).sort((a, b) => a.hit - b.hit)[0], close = nx ? clamp(1 - Math.abs(nx.hit - t) / 260) : 0; g.strokeStyle = nx && nx.trap && close > 0 ? `rgba(255,60,60,${0.5 + close * 0.5})` : `rgba(255,232,190,${0.45 + close * 0.55})`; g.lineWidth = 0.003 + close * 0.004 + bt * 0.001; g.beginPath(); g.arc(rx, ry, 0.15, 0, TAU); g.stroke(); g.lineWidth = 0.0015; g.beginPath(); g.arc(rx, ry, 0.163, s, s + 4.4); g.stroke();
      for (const q of B.notes) { const k = 1 - (q.hit - t) / TRAVEL; if (k <= 0 || q.done) continue; const [x, y] = noteAt(q, k, o, t), r = lerp(0.036, 0.056, k), h = q.trap ? 2 : q.n ? 285 : 205; for (let j = 1; j < 7; j++) { const [tx, ty] = noteAt(q, Math.max(0, k - j * 0.028), o, t); K.glow(g, tx, ty, r * (1.7 - j * 0.18), h, 100, 58, 0.5 - j * 0.07); }
        if (q.trap) { K.glow(g, x, y, r * 2.6, 2, 100, 52, 0.9); g.fillStyle = '#030005'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#ff5038'; g.lineWidth = 0.005; g.stroke(); g.lineWidth = 0.006; g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.4); g.lineTo(x + r * 0.4, y + r * 0.4); g.moveTo(x + r * 0.4, y - r * 0.4); g.lineTo(x - r * 0.4, y + r * 0.4); g.stroke(); }
        else { K.glow(g, x, y, r * 2.4, h, 100, 66, 0.9); g.save(); g.translate(x, y); g.rotate(s * 3); g.drawImage(A.world(q.n), -r, -r, r * 2, r * 2); g.restore(); K.ring(g, x, y, r + (1 - k) * 0.11, 0.003, `rgba(255,255,255,${0.25 + k * 0.6})`); } }
    },
    p2(g, B, A, o, t, s, n) {
      const y = edge(B, o) + Math.sin(s * 30) * 0.002 * B.low, sc = o.sc, kick = clamp(1 - (n - (B.pushAt || -1e9)) / 200), hx = Math.max(o.hw + 0.05, 0.6); add(g, () => { const b = g.createLinearGradient(0, y, 0, o.gy); b.addColorStop(0, 'rgba(225,160,255,0)'); b.addColorStop(0.55, `rgba(225,160,255,${0.12 + B.low * 0.35})`); b.addColorStop(1, `rgba(255,190,140,${B.low * 0.5})`); g.fillStyle = b; g.fillRect(-hx, y, hx * 2, Math.max(0, o.gy - y)); });
      const base = y - 0.4 * sc; g.save(); g.translate(0, base); g.beginPath(); g.moveTo(-hx, 0.012); g.lineTo(-hx, -0.1 * sc); const r = rng(8); for (let i = 0; i <= 16; i++) { const x = lerp(-hx, hx, i / 16); g.lineTo(x, (-0.09 - r() * 0.16) * sc - 0.05 * Math.cos(x * 2) * sc); } g.lineTo(hx, 0.012); g.closePath(); g.fillStyle = '#160828'; g.fill(); g.strokeStyle = `rgba(222,150,255,${0.8 + kick * 0.2})`; g.lineWidth = 0.004; g.stroke(); g.scale(-Math.max(sc, hx / 1.3), -sc * 0.85); A.town(g, 1, s); g.restore();
      const f = Math.floor(s * 11); for (let i = 0; i < 2; i++) if (fr(Math.sin(f * 3.1 + i) * 999) < 0.2 + B.low * 0.6) { const x = (fr(Math.sin(f + i * 7.7) * 4321) * 2 - 1) * o.hw * 0.9; K.zap(g, x, y - 0.06, x + 0.05, o.gy, f * 9 + i, i ? 28 : 285, 0.0022, 0.8); }
      for (const w of B.weak) { const k = clamp((t - w.t) / LIFE), x = w.x, wy = y - w.dy, a = clamp((t - w.t) / 120), c = k > 0.7 ? '255,80,70' : '255,236,190'; K.glow(g, x, wy, 0.13, k > 0.7 ? 5 : 42, 100, 62, 0.85 * a); g.save(); g.translate(x, wy); g.rotate(s * 1.5); g.fillStyle = '#fffbe6'; g.beginPath(); for (let i = 0; i < 8; i++) { const R = (i % 2 ? 0.013 : 0.04) * a, q = i / 8 * TAU; g.lineTo(Math.cos(q) * R, Math.sin(q) * R); } g.fill(); g.restore(); g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = 0.005; g.beginPath(); g.arc(x, wy, 0.055, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); g.stroke(); }
      const L = 0.2, my = o.gy + 0.075; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-L - 0.005, my - 0.005, L * 2 + 0.01, 0.022); g.fillStyle = B.low > 0.7 ? '#ff4a4a' : '#d890ff'; g.fillRect(-L, my, L * 2 * clamp(B.low), 0.012);
    },
    p3(g, B, o, t, s, n, front) {
      const C = B.cyc; if (!C) return; const q = t - C.t0, w = Math.min(o.lx * 0.92, 0.36), top = -o.hh - 0.1, len = o.gy + 0.07 - top;
      if (!front) { const i = C.done; if (q >= 0 && i < C.w.length) { const k = clamp((q - i * WARN) / WARN); for (const l of C.w[i]) { const x = (l - 1) * o.lx; g.fillStyle = `rgba(255,40,40,${0.1 + 0.2 * k + 0.1 * Math.sin(s * 30) * k})`; g.fillRect(x - w / 2, top, w, len); g.fillStyle = `rgba(255,90,70,${0.4 + k * 0.6})`; g.fillRect(x - w / 2 * k, o.gy + 0.055, w * k, 0.012); g.fillRect(x - w / 2, top, 0.003, len); g.fillRect(x + w / 2 - 0.003, top, 0.003, len); g.font = '900 .09px system-ui'; g.textAlign = 'center'; g.fillText('!', x, o.gy - 0.36); } } for (const l of [0, 1, 2]) if (l !== B.lane) { g.strokeStyle = 'rgba(255,230,200,.28)'; g.lineWidth = 0.002; g.beginPath(); g.ellipse((l - 1) * o.lx, o.gy + 0.035, 0.06, 0.012, 0, 0, TAU); g.stroke(); }
        if (this.eyeOpen(B, t)) { const k = clamp((q - C.open) / OPEN), [x, y] = o.head; g.strokeStyle = '#fff2c8'; g.lineWidth = 0.007; g.beginPath(); g.arc(x, y, 0.15 + 0.008 * Math.sin(s * 16), -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k)); g.stroke(); } return; }
      const S = B.strike; if (S) { const k = (t - S.t) / (STRIKE + 160); if (k >= 0 && k < 1) for (const l of S.L) { const x = (l - 1) * o.lx, W = w * (1 - k * k); add(g, () => { const b = g.createLinearGradient(x - W, 0, x + W, 0); b.addColorStop(0, 'rgba(255,60,20,0)'); b.addColorStop(0.25, 'rgba(255,120,50,.9)'); b.addColorStop(0.75, 'rgba(255,120,50,.9)'); b.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = b; g.fillRect(x - W, top, W * 2, len); }); g.fillStyle = '#050006'; g.fillRect(x - W * 0.36, top, W * 0.72, len); g.fillStyle = '#fff4dc'; g.fillRect(x - W * 0.37, top, 0.006, len); g.fillRect(x + W * 0.37 - 0.006, top, 0.006, len); K.glow(g, x, o.gy + 0.04, 0.32, 18, 100, 62, 1 - k); K.ring(g, x, o.gy + 0.05, 0.1 + k * 0.3, 0.01 * (1 - k), `rgba(255,220,180,${1 - k})`, 0.2); } }
    },
    fall(g, o, D, s) {                                                  // one stroke, then all the light it was keeping
      const [x, y] = o.head, cut = seg(D, 0.24, 0.3), k = seg(D, 0.3, 1); if (cut > 0 && D < 0.62) add(g, () => { const a = 1 - seg(D, 0.4, 0.62), L = 1.6 * E.outCubic(cut), dx = 0.857, dy = -0.514; for (const [w, c] of [[0.05, `rgba(255,120,50,${a * 0.5})`], [0.014, `rgba(255,250,230,${a})`]]) { g.strokeStyle = c; g.lineWidth = w * a; g.beginPath(); g.moveTo(x - dx * 1.6, y - dy * 1.6); g.lineTo(x - dx * 1.6 + dx * L * 2, y - dy * 1.6 + dy * L * 2); g.stroke(); } });
      if (k > 0) { add(g, () => { for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + s * 0.12, w = 0.02 + 0.05 * k * Math.abs(Math.sin(i * 5.1)), L = 2.4 * E.outCubic(clamp(k * 1.6)); g.fillStyle = hs(36 + i % 4 * 6, 100, 74, 0.2 * k); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - w) * L, y + Math.sin(a - w) * L); g.lineTo(x + Math.cos(a + w) * L, y + Math.sin(a + w) * L); g.fill(); } }); K.glow(g, x, y, 0.2 + k * 1.3, 42, 100, 80, k); g.fillStyle = `rgba(255,248,228,${E.inCubic(k) * 0.9})`; g.fillRect(-o.hw - 0.1, -o.hh - 0.1, o.hw * 2 + 0.2, o.hh * 2 + 0.2); }
    },
  };
  G.boss.add(DEF, Eclipse);

  /* ---------------- 돌아온 태양 - what is given for it: the shadow slides off, and it is only a morning ---------------- */
  K.film(-1, { id: 'boss_eclipse', name: '돌아온 태양', bossName: '일식의 관리자', boss: true, odds: 1e12, rewardMul: 0.05, fullscreen: true, colors: ['#fff2c0', '#ff9a4a', '#0a0208'], duration: 17000, snd: 'rise:choir hit:bell tail:choir amb:space root:131 scale:lydian' }, (g, e0, p, t, hw, hh) => {
    const e = Object.assign({}, e0, { cy: e0.H / 2 }), A = art(), off = E.inOut(seg(p, 0.3, 0.72)), day = E.inOut(seg(p, 0.34, 0.8)), y = -hh * 0.26, R = 0.17, ring = seg(p, 0.27, 0.34) * (1 - seg(p, 0.42, 0.56)), hz = Math.min(hh - 0.16, 0.4);
    K.unit(g, e, () => {
      const b = g.createLinearGradient(0, -hh, 0, hz); b.addColorStop(0, hs(226 - day * 14, 60, 4 + day * 40)); b.addColorStop(0.55, hs(262 - day * 56, 55, 7 + day * 56)); b.addColorStop(1, hs(14 + day * 24, 85, 16 + day * 62)); g.fillStyle = b; g.fillRect(-hw - 0.1, -hh - 0.1, hw * 2 + 0.2, hh * 2 + 0.2); if (day < 0.8) { g.save(); g.globalAlpha = 1 - day / 0.8; A.stars(g, hw, hh, t, 0); g.restore(); }
      add(g, () => { for (let i = 0; i < 54; i++) { const a = i / 54 * TAU + t * 0.02, l = R * (1.7 + 0.9 * Math.abs(Math.sin(i * 7.3 + t * 0.6))) * (1 + day * 2.4), w = 0.035 + day * 0.02; g.fillStyle = hs(30 + i % 5 * 5, 100, 72, 0.2 + day * 0.02); g.beginPath(); g.moveTo(Math.cos(a - w) * R * 0.9, y + Math.sin(a - w) * R * 0.9); g.lineTo(Math.cos(a) * l, y + Math.sin(a) * l); g.lineTo(Math.cos(a + w) * R * 0.9, y + Math.sin(a + w) * R * 0.9); g.fill(); } }); K.glow(g, 0, y, R * (2.6 + day * 4), 38, 100, 66, 0.7 + day * 0.2);
      g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(0, y, R * 0.985, 0, TAU); g.fill(); const mx = off * (hw + 0.5), my = y - off * 0.16; if (off < 1) { g.save(); g.globalAlpha = 1 - E.inQuad(seg(off, 0.4, 1)); g.fillStyle = '#050208'; g.beginPath(); g.arc(mx, my, R * 1.01, 0, TAU); g.fill(); const ck = seg(p, 0.06, 0.28); if (ck > 0) { g.beginPath(); g.arc(mx, my, R, 0, TAU); g.clip(); g.strokeStyle = '#ffd890'; for (let i = 0; i < 9; i++) { const r = rng(i * 77 + 3); let a = i / 9 * TAU, x = mx, yy = my; g.lineWidth = 0.003; g.beginPath(); g.moveTo(x, yy); for (let j = 0; j < 12 * ck; j++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * R * 0.12; yy += Math.sin(a) * R * 0.12; g.lineTo(x, yy); } g.stroke(); } } g.restore(); }
      if (ring > 0) { const rx = -R * 0.72, ry = y + R * 0.68; K.glow(g, rx, ry, 0.5 * ring, 44, 100, 88, ring); K.beam(g, rx, ry, rx - 0.9, ry, 0.008, 0.001, 44, 100, 92, ring); K.beam(g, rx, ry, rx + 0.9, ry, 0.008, 0.001, 44, 100, 92, ring); K.beam(g, rx, ry, rx, ry - 0.6, 0.006, 0.001, 44, 100, 92, ring); K.beam(g, rx, ry, rx, ry + 0.6, 0.006, 0.001, 44, 100, 92, ring); }
      // the crown lets go of its pieces, and they find where they came from
      for (let i = 0; i < 130; i++) { const n = i % 2, k = E.inOut(clamp((p - 0.12 - fr(i * 0.618) * 0.16) / 0.42)), a = i * 2.39996, d = Math.sqrt(fr(i * 0.7549)) * 0.1, tx = (n ? 1 : -1) * hw * 0.68 + Math.cos(a) * d, ty = -hh * 0.52 + n * 0.1 + Math.sin(a) * d, x = lerp(Math.cos(a) * 0.3, tx, k) + Math.sin(k * Math.PI) * 0.12 * Math.cos(a * 3), yy = lerp(y + Math.sin(a) * 0.3, ty, k), z = 0.006 + fr(i * 0.31) * 0.01, w = 1 - seg(p, 0.66, 0.74); if (w <= 0) continue; g.save(); g.globalAlpha = w; g.translate(x, yy); g.rotate(a + t * (1 - k)); g.fillStyle = n ? '#b070ff' : '#5ab0ff'; g.beginPath(); g.moveTo(-z, -z * 0.4); g.lineTo(z, 0); g.lineTo(-z * 0.3, z); g.fill(); g.restore(); }
      const wh = E.outBack(seg(p, 0.6, 0.74)); if (wh > 0) for (const n of [0, 1]) { const r = 0.12 * wh, x = (n ? 1 : -1) * hw * 0.68, yy = -hh * 0.52 + n * 0.1; K.glow(g, x, yy, r * 2, n ? 285 : 205, 90, 72, 0.6); g.drawImage(A.world(n), x - r, yy - r, r * 2, r * 2); }
      for (let l = 0; l < 3; l++) { g.fillStyle = hs(lerp(300, 128, day) + l * 6, 34, 6 + day * (40 - l * 9)); g.beginPath(); g.moveTo(-hw - 0.2, hh + 0.2); for (let i = 0; i <= 40; i++) { const x = lerp(-hw - 0.2, hw + 0.2, i / 40); g.lineTo(x, hz - 0.03 + l * 0.05 - Math.sin(x * (3 - l * 0.6) + l * 2) ** 2 * (0.08 - l * 0.024)); } g.lineTo(hw + 0.2, hh + 0.2); g.fill(); }
      for (let i = 0; i < 70; i++) { const q = fr(i * 0.7549 + t * 0.04); g.fillStyle = `rgba(255,236,180,${Math.sin(q * Math.PI) * day * 0.9})`; g.fillRect((fr(Math.sin(i * 31.7) * 811.3) * 2 - 1) * hw, lerp(hh, -hh * 0.3, q), 0.004, 0.004); }
      g.save(); g.translate(0, hz + 0.09); A.person(g, 0.12, { s: 1.0, stand: 1, wind: 0.4 + day * 0.3, scarf: '#e0442e', t, fill: '#12060e', rim: `rgba(255,236,190,${0.4 + day * 0.6})` }); g.restore();
    }, { z: 1.12 - 0.1 * E.inOut(p) });
    K.stone(g, e, { x: 0, y, s: 0.15, k: K.pop(seg(p, 0.67, 0.78)), hue: 42, halo: 'rays', kind: 'octa' }); K.vig(g, e, 0.55 - day * 0.35);
  });

  /* ---------------- how it begins ---------------- */
  const due = () => (G.state.bossDue || {})[ID];
  // no card and no question: the film ends and the fight is on. Seen again from the codex it is 연습전, unless a fight is still owed.
  G.on('cut:end', a => {
    if (a.def.thenBoss !== ID || G.config.viewer) return;
    if (!a.replay) { (G.state.bossDue || (G.state.bossDue = {}))[ID] = 1; G.save(); }
    setTimeout(() => { if (!G.cutscenes.active && !G.boss.active) G.boss.start(ID, { practice: !due() }); }, 80);
  });
  // lost: not used up - the film in the codex brings it back (never on its own, or a losing player could not leave)
  G.on('boss:end', r => {
    if (r.def.id !== ID || r.won || !due()) return;
    G.emit('toast', '일식은 아직 끝나지 않았다 · 도감에서 THE END OF THE WORLD를 보면 다시 나타납니다');
  });
})();
