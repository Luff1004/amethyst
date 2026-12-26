/* AMETHYST - 정령 (AWAKENING): eggs, the nest, followers, merging. Data: js/data/spirits.js, drawings:
   js/spirit-art.js, places and birth films: js/spirit-scenes.js.
   State: G.state.spirit = { own: {id: [n at 1 star .. n at 5 stars]}, eq: [ids], eggs: {kind: n},
     nest: {egg, id, hp, need, at} | null, hatched, gift }.
   A follower always counts at the best star you own of it. Nothing here ever takes a spirit away:
   merging turns three equal ones (two from 5 stars up) into one with a higher star, and that is the only way any leave. */
(() => {
  if (!G.spiritArt || G.config.viewer) return;
  const D = G.data, A = G.spiritArt, SC = G.spiritScenes, { clamp, seg, lerp, E, rng } = G, TAU = Math.PI * 2;
  const LIST = D.spirits, RANK = D.spiritRanks, FREE = !!G.config.dev;
  const sp = id => LIST.find(s => s.id === id), eggOf = id => D.eggs.find(e => e.id === id) || D.sealed.find(e => e.id === id);
  const MAX = D.spiritStar.length;                    // the highest star
  const rankCol = r => RANK[r].color;

  /* ---------------- state ---------------- */
  function S() {
    let s = G.state.spirit;
    if (!s || typeof s !== 'object') s = G.state.spirit = {};
    s.own = s.own || {}; s.eq = Array.isArray(s.eq) ? s.eq : []; s.eggs = s.eggs || {}; if (s.nest === undefined) s.nest = null; s.hatched = s.hatched || 0;
    if (!s.gift) { s.gift = 1; s.eggs.stone = (s.eggs.stone || 0) + 3; s.eggs.crystal = (s.eggs.crystal || 0) + 1; }   // everyone starts with a few
    if (!s.seal || typeof s.seal !== 'object') s.seal = { on: null, hp: {} }; if (!s.seal.hp) s.seal.hp = {};
    if (s.nest && (!sp(s.nest.id) || !eggOf(s.nest.egg))) s.nest = null;
    return s;
  }
  const count = id => (S().own[id] || []).reduce((a, b) => a + (b || 0), 0);
  const star = id => { const o = S().own[id] || []; for (let i = MAX - 1; i >= 0; i--) if (o[i] > 0) return i + 1; return FREE ? 1 : 0; };     // the developer has all of them, without writing any into the save
  const species = () => LIST.filter(s => star(s.id) > 0).length;
  const slots = () => D.spiritSlots.filter(n => species() >= n).length;
  const eggs = id => (FREE ? 99 : S().eggs[id] || 0);
  const team = () => S().eq.filter(id => sp(id) && star(id) > 0).slice(0, 3);
  const bonusOf = (id, st, k) => (sp(id).fx[k] || 0) * D.spiritStar[Math.max(1, st) - 1];
  function bonus(k) { if (!G.state) return 0; let v = 0; for (const id of team()) v += bonusOf(id, star(id), k); return v; }
  const fxText = (id, st) => Object.keys(sp(id).fx).map(k => `${D.spiritFx[k]} +${Math.round(bonusOf(id, st, k) * 100)}%`);

  /* ---------------- eggs ---------------- */
  function onFind(def) {
    if (!def || def.special) return;
    let e = D.eggs[0]; for (const q of D.eggs) if (def.odds >= q.from) e = q;
    if (Math.random() >= e.drop) return;
    const s = S(); s.eggs[e.id] = (s.eggs[e.id] || 0) + 1; G.save(); pickup(e); paintBtn(true); refresh();
  }
  function pickup(e) {
    const el = document.createElement('div'); el.className = 'bagpick eggpick'; el.style.setProperty('--rc', `hsl(${e.hue},${Math.max(40, e.sat)}%,68%)`);
    el.innerHTML = `<img src="${eggThumb(e.id, 22)}" width="22" height="22" alt=""><b>+1</b><span>${e.name}</span>`; document.body.appendChild(el); setTimeout(() => el.remove(), 2600);
  }
  /* which spirit is inside: tried from the rarest down, so a better egg shifts the whole ladder up.
     Your luck helps, gently (its order of magnitude) - luck bombs must not buy the rarest outright. */
  const eggLuck = e => e.q * Math.min(6, 1 + Math.log10(Math.max(1, G.stats.luck())) * 0.5);
  const LADDER = LIST.filter(s => !s.egg).sort((a, b) => a.odds - b.odds);      // the three commonest are what's left when nothing else hits
  const biomeNow = () => { const b = G.biome && G.biome.current(); return b ? b.id : null; };
  function rollSpirit(e) {
    const q = eggLuck(e), bio = biomeNow();
    for (let i = LADDER.length - 1; i > 2; i--) { const s = LADDER[i]; if (s.only && !s.only.includes(bio)) continue; if (Math.random() < Math.min(s.only ? 0.25 : 0.5, q / s.odds)) return s.id; }
    const r = Math.random(); return r < 0.5 ? 'pebble' : r < 0.8 ? 'dewdrop' : 'cinder';
  }
  function lay(kind) {
    const s = S(), e = D.eggs.find(q => q.id === kind); if (!e || s.nest || eggs(kind) < 1) return false;
    if (!FREE) s.eggs[kind]--;
    s.nest = { egg: kind, id: rollSpirit(e), hp: 0, need: FREE ? Math.ceil(e.taps / 5) : e.taps, at: Date.now() };
    G.save(); paintBtn(); refresh(); return true;
  }
  const prog = () => { const n = S().nest; return n ? clamp(n.hp / n.need) : 0; };
  const ready = () => { const n = S().nest; return !!n && n.hp >= n.need; };
  // while it is being mined the light says nothing about the rank: that is what opening it is for
  const light = () => { const n = S().nest, e = n && eggOf(n.egg); return e ? G.hsl(e.hue, Math.max(45, e.sat), 72) : '#8a78b8'; };
  /* ---------------- the sealed eggs (금단): they crack beside the nest, and nothing uses them up ---------------- */
  const sealOpen = () => FREE || !!S().seal.open || LIST.some(s => s.rank === D.sealRank && star(s.id) >= MAX);
  const sealE = () => (sealOpen() ? D.sealed.find(e => e.id === S().seal.on) : null);
  const sealNeed = e => (FREE ? 30 : e.taps), sealHp = e => Math.min(sealNeed(e), S().seal.hp[e.id] || 0);
  const sealReady = () => { const e = sealE(); return !!e && sealHp(e) >= sealNeed(e); };
  const eok = n => (n >= 1e8 ? G.fmtInt(n / 1e8) + '억' : G.fmtInt(n));
  // once open it stays open, whatever happens to the spirit that opened it
  function checkSeal() { const q = S().seal; if (FREE || q.open || !sealOpen()) return; q.open = 1; G.save(); G.emit('toast', '봉인이 풀렸습니다 - 둥지에 봉인된 알 3개가 열렸습니다'); refresh(); }
  function pickSeal(id) { const q = S().seal; if (!sealOpen() || !D.sealed.some(e => e.id === id)) return false; q.on = q.on === id && !sealReady() ? null : id; G.save(); paintBtn(); refresh(); return true; }
  function crackSeal(n) {
    const e = sealE(); if (!e) return; const h = S().seal.hp, a = sealHp(e), N = sealNeed(e); if (a >= N) return; h[e.id] = Math.min(N, a + n);
    if (Math.floor(a / N * 100) !== Math.floor(h[e.id] / N * 100)) G.audio.crack('glass', h[e.id] / N);
    if (h[e.id] >= N) { G.audio.arm(); G.emit('toast', `${e.name}의 봉인이 부서졌습니다 - 작은 알을 누르세요`); G.save(); refresh(); }
  }
  // so many hits must never end in one you already have while another is still inside
  function rollSeal(e) { const all = LIST.filter(s => s.egg === e.id), un = all.filter(s => !count(s.id)), P = un.length ? un : all; let r = Math.random() * P.reduce((a, s) => a + s.w, 0); for (const s of P) if ((r -= s.w) < 0) return s.id; return P[0].id; }
  let bump = 0;
  function onMine(auto) {
    const n = S().nest, hit = (auto ? 0.1 : 1) * (1 + bonus('hatch')); crackSeal(hit); if (!n || n.hp >= n.need) { live(); return; }
    const p0 = prog();
    n.hp = Math.min(n.need, n.hp + hit);
    if (!auto) bump = 1;
    if (Math.floor(p0 * 10) !== Math.floor(prog() * 10)) G.audio.crack('glass', prog());
    if (n.hp >= n.need) { G.audio.arm(); G.emit('toast', '알이 깨어나려고 합니다 - 둥지를 누르세요'); G.save(); refresh(); }
    live();
  }
  function hatch(which) {
    const s = S(), se = sealE(), sealed = which === 'seal' && sealReady(), n = sealed ? { id: rollSeal(se), egg: se.id } : s.nest; if (stage || !(sealed || (which !== 'seal' && ready()))) return;
    const first = !count(n.id), o = s.own[n.id] || (s.own[n.id] = [0, 0, 0, 0, 0]); o[0]++; s.hatched++; if (sealed) s.seal.hp[se.id] = 0; else s.nest = null;
    if (first && s.eq.length < slots() && !s.eq.includes(n.id)) s.eq.push(n.id);
    G.save(); G.emit('change'); paintBtn();
    play({ type: 'hatch', id: n.id, egg: n.egg, first });
  }

  /* ---------------- followers and merging ---------------- */
  function toggle(id) {
    const s = S(); if (!star(id)) return; s.eq = team(); const i = s.eq.indexOf(id);
    if (i >= 0) s.eq.splice(i, 1); else { if (s.eq.length >= slots()) { if (slots() === 1) s.eq = []; else { G.audio.deny(); G.emit('toast', `데려갈 자리가 없습니다 (${slots()}마리까지)`); return; } } s.eq.push(id); }
    G.audio.tab(); G.save(); G.emit('change'); refresh();
  }
  // on the developer's machine a merge costs nothing: the best star you have simply goes up
  // how many of the star at index i make one of the next; 금단 always takes two, and red crystals on top
  const costAt = (i, id) => (sp(id).rank === 9 || i >= D.spiritCheap - 1 ? 2 : 3), redFor = id => (!FREE && sp(id).rank === 9 ? D.sealRed : 0);
  const mergeAt = id => { if (FREE) { const n = star(id); return n > 0 && n < MAX ? n - 1 : -1; } const o = S().own[id] || []; for (let i = 0; i < MAX - 1; i++) if (o[i] >= costAt(i, id)) return i; return -1; };
  function mergeOnce(id) { const i = mergeAt(id); if (i < 0 || (redFor(id) && !(G.state.red >= redFor(id)))) return null; const o = S().own[id] || (S().own[id] = []), great = i < MAX - 2 && Math.random() < D.spiritGreat, to = i + (great ? 2 : 1); if (!FREE) { o[i] -= costAt(i, id); G.state.red -= redFor(id); } o[to] = (o[to] || 0) + 1; return { id, from: i + 1, to: to + 1, great, cost: costAt(i, id) }; }
  function merge(id) { if (stage) return; if (mergeAt(id) >= 0 && redFor(id) && !(G.state.red >= redFor(id))) { G.audio.deny(); G.emit('toast', `레드 크리스탈이 부족합니다 (${G.fmtInt(redFor(id))}개 필요)`); return; } const r = mergeOnce(id); if (!r) { G.audio.deny(); return; } G.save(); G.emit('change'); play(Object.assign({ type: 'merge' }, r)); }
  function mergeAll() {
    let n = 0, g = 0, best = null; for (const s of LIST) { if (s.rank === 9) continue; let r;     // 금단 cost red crystals: only ever merged on purpose
      while ((r = mergeOnce(s.id))) { n++; if (r.great) g++; if (!best || r.to > best.to || (r.to === best.to && s.rank > sp(best.id).rank)) best = r; } }
    if (!n) { G.audio.deny(); return; } G.save(); G.emit('change'); play(Object.assign({ type: 'merge', many: n, greats: g }, best));
  }

  /* ---------------- on the field: they circle the amethyst and help dig ---------------- */
  const act = {};                                   // id -> time of its last strike
  function place(i, n, t, c, R, W) {
    const a = t * 0.34 + i / Math.max(1, n) * TAU, r = R * 0.235, rx = Math.min(R * 1.72, W / 2 - r * 1.35);
    return { x: c.x + Math.cos(a) * rx, y: c.y + Math.sin(a) * R * 0.52 - R * 0.08 + Math.sin(t * 2.1 + i * 2) * R * 0.045, z: Math.sin(a), r: r * (1 + 0.16 * Math.sin(a)) };
  }
  function drawField(g, W, H, t, front) {
    const T = team(); if (!T.length || !G.game) return; const c = G.game.center(), R = G.game.crystalR(), now = performance.now();
    T.forEach((id, i) => {
      const p = place(i, T.length, t, c, R, W); if ((p.z > 0) !== front) return; const st = star(id); if (sp(id).rank === 9 && st > 1) p.r *= 0.72; const    // what it wears reaches twice as far out as the body
        h = A.hueOf(sp(id).hue, st, t, sp(id));
      const q = clamp((now - (act[id] || -9999)) / 420), hit = q < 1 ? Math.sin(q * Math.PI) : 0, dx = c.x - p.x, dy = c.y - p.y, L = Math.hypot(dx, dy) || 1;
      if (hit > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const tx = c.x - dx / L * R * 0.7, ty = c.y - dy / L * R * 0.7; for (const [w, l, a] of [[R * 0.05, 55, 0.25], [R * 0.018, 72, 0.8], [R * 0.006, 96, 1]]) { g.strokeStyle = `hsla(${h},100%,${l}%,${a * hit})`; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(tx, ty); g.stroke(); } A.glow(g, tx, ty, R * 0.24 * hit, h, 100, 74, 0.9); g.restore(); }
      for (let j = 1; j < 5; j++) { const b = place(i, T.length, t - j * 0.16, c, R, W); A.mote(g, b.x + Math.sin(j * 9 + t * 3) * 3, b.y + p.r * 0.4, p.r * 0.17 * (1 - j / 6), h, 82, 0.55 - j * 0.1); }
      A.draw(g, id, p.x + dx / L * hit * p.r * 0.4, p.y + dy / L * hit * p.r * 0.4, p.r, t + i * 1.7, { look: [clamp(dx / R, -1, 1), clamp(dy / R, -1, 1)], star: st, happy: hit > 0.2, sq: hit * 0.1, a: p.z > 0 ? 1 : 0.9 });
      if (st > 1) for (let j = 0; j < st; j++) A.mote(g, p.x + (j - (st - 1) / 2) * p.r * 0.3, p.y + p.r * 1.35, p.r * 0.16, 48, 80, 0.95);
    });
  }
  let turn = 0;
  setInterval(() => {
    const T = team(); if (!T.length || document.hidden || stage || !G.game || !G.state.autoOn || G.cutscenes.active || (G.boss && G.boss.active) || (G.biome && G.biome.noAuto()) || G.state.level1.crystalGone) return;
    if (++turn % 3 >= T.length) return; const id = T[turn % 3], c = G.game.center(), R = G.game.crystalR(), i = T.indexOf(id), p = place(i, T.length, performance.now() / 1000, c, R, innerWidth), L = Math.hypot(p.x - c.x, p.y - c.y) || 1;
    act[id] = performance.now(); G.game.mine(c.x + (p.x - c.x) / L * R * 0.6, c.y + (p.y - c.y) / L * R * 0.6, true);
  }, 560);

  /* ---------------- the stage: births and merges, full screen ---------------- */
  const SND = { pebble: ['drone', 'glass', 196], dewdrop: ['water', 'splash', 294], cinder: ['engine', 'boom', 147], mossling: ['wind', 'harp', 220], frostling: ['shimmer', 'glass', 330], voltling: ['static', 'zap', 220], echobat: ['whoosh', 'bell', 175], lunabit: ['shimmer', 'bell', 262, 'lydian'], magmander: ['engine', 'boom', 110, 'phrygian'], prismoth: ['glass', 'harp', 294, 'lydian'], astrawhale: ['choir', 'gong', 147, 'lydian'], chronowl: ['ticks', 'gong', 165, 'dorian'], errorcat: ['static', 'zap', 139, 'phrygian'], dreamedusa: ['choir', 'bell', 208, 'lydian'], heart: ['heart', 'cathedral', 131, 'major'],
    novaphoenix: ['engine', 'crash', 147, 'lydian'], ouroboros: ['ticks', 'gong', 139, 'harmonic'], eventide: ['drone', 'whomp', 98, 'phrygian'], seraphim: ['choir', 'choirstab', 196, 'lydian'], amethystdragon: ['engine', 'cathedral', 110, 'harmonic'], kraken: ['water', 'horn', 82, 'phrygian'], reaper: ['wind', 'bell', 117, 'harmonic'], cerberus: ['engine', 'crash', 92, 'phrygian'], swordsaint: ['strings', 'anvil', 147, 'dorian'], raijin: ['engine', 'zap', 110, 'pent'], gorgon: ['static', 'gong', 123, 'harmonic'], voidking: ['drone', 'cathedral', 73, 'phrygian'], genesis: ['choir', 'choirstab', 131, 'lydian'], dreamlamb: ['strings', 'harp', 262, 'pent'], doorling: ['shimmer', 'bell', 233, 'whole'], nightcast: ['static', 'zap', 104, 'phrygian'] };
  const climb = r => (r === 8 ? [0, 1, 2, 3, 4, 5, 8] : r === 9 ? [0, 1, 2, 3, 4, 5, 6, 7, 9] : RANK.map((_, i) => i).slice(0, r + 1));   // the colours an egg passes through on its way to rank r
  const tierOf = r => [0, 1, 2, 3, 4, 5, 7, 7, 6, 7][r];
  const box = document.createElement('div'); box.id = 'spiritStage'; box.hidden = true; box.innerHTML = '<canvas></canvas><div class="ssinfo"></div>'; document.body.appendChild(box);
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), info = box.querySelector('.ssinfo');
  let stage = null;
  function fit() { const d = Math.min(2, window.devicePixelRatio || 1) * (G.opt('quality') === 'low' ? 0.6 : 1); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); if (stage) stage.d = d; }
  function env(t, p) { const W = innerWidth, H = innerHeight; return { W, H, cx: W / 2, cy: H / 2, u: Math.min(W, H) / 100, R: Math.hypot(W, H) / 2, t, p, k: 1 }; }
  function play(o) {
    const s = sp(o.id), film = o.type === 'hatch' && SC.CINE[o.id] && !(G.opt('autoSkipSeen') && !o.first && !o.replay) && !(performance.now() < G.cutPauseUntil && !o.first && !o.replay) ? SC.CINE[o.id] : null;
    const T1 = o.type === 'merge' ? (s.rank === 9 ? 9.5 : 2.3) : 1e9, T2 = T1;                    // an egg waits for the hand that opens it
    stage = Object.assign({ t0: performance.now(), T1, T2, film, step: -1, hitAt: 0, burst: 0, rev: false, d: 1 }, o);
    fit(); box.hidden = false; info.className = 'ssinfo'; info.innerHTML = ''; requestAnimationFrame(() => box.classList.add('show')); document.body.classList.add('staging');
    if (o.type === 'merge') G.audio.riser(tierOf(s.rank), s.rank === 9 ? T1 * 0.56 : T1, s.rank === 9 ? sound(s.id) : undefined); if (!raf) raf = requestAnimationFrame(frame);
  }
  const time = () => (performance.now() - stage.t0) / 1000;
  function jump(to) { stage.t0 = performance.now() - to * 1000; }
  let raf = 0;
  function frame() {
    raf = 0; if (!stage) return; const t = time(), s = sp(stage.id), e = env(t, 0);
    g.setTransform(stage.d, 0, 0, stage.d, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; SC.black(g, e);
    g.save();
    try { if (t < stage.T1) (stage.type !== 'merge' ? eggScene : s.rank === 9 ? rite : fuse)(e, t, s); else if (t < stage.T2) { const q = env(t - stage.T1, (t - stage.T1) / stage.film.dur); if (!stage.filmOn) { stage.filmOn = true; if (s.rank >= 5) G.audio.blackout(tierOf(s.rank)); G.audio.riser(tierOf(s.rank), stage.film.dur, sound(s.id)); } g.save(); stage.film.draw(g, q); g.restore(); if (G.opt('captions')) SC.captions(g, q, stage.film.caps); if (t - stage.T1 < 0.3) SC.white(g, e, 1 - (t - stage.T1) / 0.3); } else revealScene(e, t - stage.T2, s); }
    catch (err) { console.error('spirit stage', stage.id, err); if (t < stage.T2) { stage.T1 = stage.T2 = t; } }
    g.restore(); raf = requestAnimationFrame(frame);
  }
  const sound = id => { const q = SND[id]; return q ? { rise: q[0], hit: q[1], root: q[2], scale: q[3] || 'major' } : undefined; };
  /* the egg, opened by hand: every tap climbs one rank and the light changes colour. The tap after its
     true rank is the one that breaks it - so each colour might be the last, and nothing says which */
  const RAW = '#cfc6ea';
  function tapEgg() {
    const t = time(), s = sp(stage.id), way = climb(s.rank); if (stage.burst || t - stage.hitAt < 0.16) return;
    stage.hitAt = t; G.buzz && G.buzz(20 + stage.step * 8);
    if (stage.step >= way.length - 1) { stage.burst = t; stage.T1 = t + 0.65; stage.T2 = stage.T1 + (stage.film ? stage.film.dur : 0); G.audio.shatter('glass'); G.audio.riser(tierOf(s.rank), 0.65); return; }
    const r = way[++stage.step]; G.audio.crack('glass', Math.min(1, (stage.step + 1) / 8)); G.audio.coin(Math.min(12, stage.step * 2)); if (r >= 3) G.audio.arm(); if (r >= 5) G.audio.shatter('glass');
  }
  function eggScene(e, t, s) {
    const n = stage.step, r0 = n < 0 ? -1 : climb(s.rank)[n], col = r0 < 0 ? RAW : rankCol(r0), since = t - stage.hitAt, u = e.u, bk = stage.burst ? clamp((t - stage.burst) / 0.65) : 0;
    stage.pw = lerp(stage.pw || 0.08, Math.min(0.8, (n + 2) / 11), 0.14); const k = lerp(stage.pw, 1, bk), kick = Math.max(0, 1 - since * 3.4), sh = (kick * (0.8 + Math.max(0, n) * 0.35) + bk * 2.2) * G.opt('shake'); g.translate((Math.random() - 0.5) * sh * u * 2, (Math.random() - 0.5) * sh * u * 2);
    SC.habitat(g, e, 'pebble', 0.22); const gr = g.createRadialGradient(e.cx, e.cy, 0, e.cx, e.cy, e.R); gr.addColorStop(0, G.rgba(col, 0.2 + k * 0.45)); gr.addColorStop(0.6, G.rgba(col, 0.05 + k * 0.14)); gr.addColorStop(1, G.rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, e.W, e.H);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + t * 0.25 + Math.sin(i * 5) * 0.2, L = e.R * (0.25 + k * 1.1) * (0.6 + 0.4 * Math.sin(i * 3.1 + t * 4)) * (1 + kick * 0.4), w = 0.03 + k * 0.03, lg = g.createLinearGradient(e.cx, e.cy, e.cx + Math.cos(a) * L, e.cy + Math.sin(a) * L); lg.addColorStop(0, G.rgba(col, 0.6 * k)); lg.addColorStop(1, G.rgba(col, 0)); g.fillStyle = lg; g.beginPath(); g.moveTo(e.cx, e.cy); g.lineTo(e.cx + Math.cos(a - w) * L, e.cy + Math.sin(a - w) * L); g.lineTo(e.cx + Math.cos(a + w) * L, e.cy + Math.sin(a + w) * L); g.fill(); }
    if (n >= 0) for (let i = 0; i < 1 + (r0 >= 3) + (r0 >= 5); i++) { const q = (since - i * 0.1) / 0.7; if (q > 0 && q < 1) { g.strokeStyle = G.rgba(i === 1 ? '#ffffff' : col, 1 - q); g.lineWidth = u * (1.6 + n * 0.3) * (1 - q); g.beginPath(); g.arc(e.cx, e.cy, u * 14 + E.outCubic(q) * (u * 46 + e.R * n * 0.08), 0, TAU); g.stroke(); } }
    const r = rng(7); for (let i = 0; i < 40; i++) { const q = (t * (0.5 + r()) + r()) % 1, a = r() * TAU, d = u * (70 * (1 - q) + 10); g.fillStyle = G.rgba(col, q * k); g.beginPath(); g.arc(e.cx + Math.cos(a) * d, e.cy + Math.sin(a) * d, u * 0.4, 0, TAU); g.fill(); } g.restore();
    // chips knocked off by the last tap
    if (n >= 0 && since < 0.8) { const c = rng(n * 31 + 5), eg = eggOf(stage.egg); for (let i = 0; i < 12 + n * 2; i++) { const a = c() * TAU, v = u * (30 + c() * 60), z = u * (0.7 + c() * 1.8), x = e.cx + Math.cos(a) * (u * 12 + v * since), y = e.cy + Math.sin(a) * (u * 14 + v * since) + u * 90 * since * since; g.save(); g.globalAlpha = 1 - since / 0.8; g.translate(x, y); g.rotate(a + since * 12); A.path(g, [[-z, z * 0.6], [0, -z], [z, z * 0.4]]); g.fillStyle = i % 3 ? `hsl(${eg.hue},${eg.sat}%,60%)` : col; g.fill(); g.restore(); } }
    A.egg(g, stage.egg, e.cx, e.cy - kick * u * 3, u * 17 * (1 - kick * 0.07 + k * 0.1 + bk * 0.25), t, { crack: 0.4 + k * 0.6, col, wob: Math.sin(t * 34) * (0.012 + 0.12 * kick + 0.12 * bk) });
    // the rank it has reached, and what to do
    const f = Math.min(u * 11, 78), y = e.cy + u * 40; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (n >= 0 && !bk) { const z = 1 + 0.9 * Math.pow(Math.max(0, 1 - since * 5), 2); g.save(); g.translate(e.cx, y); g.scale(z, z); g.font = `900 ${f}px system-ui,"Malgun Gothic",sans-serif`; g.shadowColor = col; g.shadowBlur = 26; g.fillStyle = col; g.fillText(RANK[r0].ko, 0, 0); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillText(RANK[r0].ko, 0, 0); g.restore(); }
    if (!bk && since > (n < 0 ? 0.3 : 0.9)) { g.font = `700 ${Math.min(u * 4.4, 24)}px system-ui,"Malgun Gothic",sans-serif`; g.fillStyle = `rgba(255,255,255,${0.55 + 0.4 * Math.sin(t * 5)})`; g.fillText(n < 0 ? '알을 누르세요' : '한 번 더!', e.cx, n < 0 ? y : y + f); }
    SC.white(g, e, E.inCubic(seg(bk, 0.35, 1)));
  }
  /* the ones being merged, circling in until they are one */
  function rite(e, t, s) {
    const p = clamp(t / stage.T1), n = stage.to, B = stage.beats || (stage.beats = SC.beats(s, n)); if (!(stage.step >= 0)) stage.step = 0;
    while (stage.step < B.length && p >= B[stage.step][0]) {
      const k = B[stage.step++][1], f = stage.step / B.length, au = G.audio;
      if (k === 'stop') au.stopCut(); else if (k === 'reveal') { au.shatter('glass'); au.reveal(7, sound(s.id)); G.buzz && G.buzz(120); }
      else { k === 'B' ? au.blast(3) : k === 'K' ? au.blackout(7) : k === 'A' ? au.arm() : k === 'S' ? au.shatter('void') : au.crack({ g: 'glass', s: 'stone', v: 'void', l: 'lava', o: 'ore' }[k], f); G.buzz && G.buzz(k < 'a' ? 60 : 20); }
    }
    SC.ascend(g, Object.assign({}, e, { p }), { s, from: stage.from, to: n, great: stage.great, cost: stage.cost || 3 });
  }
  function fuse(e, t, s) {
    const N = stage.cost || 3, k = clamp(t / stage.T1), u = e.u, h = s.hue; SC.habitat(g, e, s.id, 0.3); const a0 = t * 1.2 + Math.pow(k, 3) * 15, d = u * 31 * (1 - E.inCubic(k)), col = stage.great && k > 0.72 ? 46 : h;
    if (Math.floor(k * 6) !== stage.step) { stage.step = Math.floor(k * 6); G.audio.coin(stage.step * 2); }
    g.save(); g.globalCompositeOperation = 'lighter'; A.glow(g, e.cx, e.cy, u * (20 + k * 60), col, 100, 66, 0.3 + k * 0.6); for (let i = 0; i < N; i++) for (let j = 1; j < 16; j++) { const a = a0 - j * 0.07 * (1 + k * 2) + i / N * TAU; g.fillStyle = `hsla(${col},100%,75%,${(1 - j / 16) * 0.5})`; g.beginPath(); g.arc(e.cx + Math.cos(a) * d, e.cy + Math.sin(a) * d * 0.8, u * (3 - j * 0.16), 0, TAU); g.fill(); } g.restore();
    for (let i = 0; i < N; i++) { const a = a0 + i / N * TAU; A.draw(g, s.id, e.cx + Math.cos(a) * d, e.cy + Math.sin(a) * d * 0.8, u * 9 * (1 - k * 0.35), t + i, { star: stage.from, look: [-Math.cos(a), -Math.sin(a)], happy: k > 0.6 }); }
    if (stage.great && k > 0.72) A.arcBolt(g, e.cx - u * 40, e.cy - u * 30, e.cx + u * 40, e.cy + u * 30, (t * 20) | 0, 48, u * 0.5, 0.3);
    SC.white(g, e, E.inCubic(seg(k, 0.86, 1)));
  }
  function revealScene(e, t, s) {
    const u = e.u, r = s.rank, col = rankCol(r), cy = e.H * 0.4, pop = E.outBack(clamp(t / 0.7)), size = Math.min(u * 24, e.H * 0.165) * (0.2 + 0.8 * pop);
    if (!stage.rev) { stage.rev = true; G.audio.stopCut(); G.audio.reveal(tierOf(r) + (stage.great ? 1 : 0), sound(s.id)); G.audio.shatter('glass'); G.buzz && G.buzz(60); showInfo(s); }
    const sh = Math.max(0, 0.5 - t) * G.opt('shake') * (1 + r * 0.3); g.translate((Math.random() - 0.5) * sh * u * 6, (Math.random() - 0.5) * sh * u * 6);
    const q = Object.assign({}, e, { cy, k: clamp(0.3 + t) }); SC.habitat(g, q, SC.homeOf(s, stage.type === 'merge' ? stage.to : 1), 1);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12 + r * 2; i++) { const a = i / (12 + r * 2) * TAU + t * 0.12, L = e.R * 1.2 * E.outCubic(clamp(t / 0.9)), w = 0.035, lg = g.createLinearGradient(e.cx, cy, e.cx + Math.cos(a) * (L + 1), cy + Math.sin(a) * (L + 1)); lg.addColorStop(0, G.rgba(col, 0.32)); lg.addColorStop(1, G.rgba(col, 0)); g.fillStyle = lg; g.beginPath(); g.moveTo(e.cx, cy); g.lineTo(e.cx + Math.cos(a - w) * L, cy + Math.sin(a - w) * L); g.lineTo(e.cx + Math.cos(a + w) * L, cy + Math.sin(a + w) * L); g.fill(); }
    A.glow(g, e.cx, cy, size * 3.2, s.hue, 95, 70, 0.55); for (let i = 0; i < 2 + (r > 2 ? 2 : 0); i++) { const k = clamp((t - i * 0.13) / 0.9); if (k < 1 && k > 0) { g.strokeStyle = G.rgba(i % 2 ? '#ffffff' : col, 1 - k); g.lineWidth = u * 2 * (1 - k); g.beginPath(); g.arc(e.cx, cy, E.outCubic(k) * e.R, 0, TAU); g.stroke(); } } g.restore();
    A.draw(g, s.id, e.cx, cy + Math.sin(t * 1.7) * u * 0.9, size, t, { star: stage.type === 'merge' ? stage.to : 1, happy: t > 0.5 && t < 1.7, sq: Math.sin(clamp(t / 0.9) * Math.PI * 3) * 0.12 * (1 - clamp(t / 0.9)) });
    // the shell, thrown outward (a merge throws sparks instead)
    const rn = rng(19), hue = stage.type === 'merge' ? (stage.great ? 46 : s.hue) : eggOf(stage.egg).hue, sat = stage.type === 'merge' ? 95 : eggOf(stage.egg).sat; if (t < 2) for (let i = 0; i < 34; i++) { const a = rn() * TAU, v = u * (40 + rn() * 90), x = e.cx + Math.cos(a) * v * t, y = cy + Math.sin(a) * v * t - u * 20 * t + u * 70 * t * t, z = u * (1.4 + rn() * 3.6); g.save(); g.globalAlpha = 1 - t / 2; g.translate(x, y); g.rotate(rn() * 6 + t * (rn() - 0.5) * 14); A.path(g, [[-z, z * 0.6], [-z * 0.2, -z], [z, z * 0.3]]); g.fillStyle = `hsl(${hue},${sat}%,${45 + rn() * 35}%)`; g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = u * 0.15; g.stroke(); g.restore(); }
    if (r >= 4 || stage.great) { const rc = rng(3); for (let i = 0; i < 60; i++) { const k = (t * (0.12 + rc() * 0.14) + rc()) % 1, x = rc() * e.W + Math.sin(t * 2 + i) * u * 3, y = k * e.H * 1.1 - 20, z = u * (0.5 + rc() * 0.9); g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.scale(1, Math.cos(t * 5 + i)); g.fillStyle = r >= 6 ? `hsl(${270 + i % 7 * 14},95%,80%)` : `hsl(${i % 3 ? 46 : s.hue},95%,72%)`; g.globalAlpha = clamp(t) * 0.9; g.fillRect(-z, -z, z * 2, z * 1.2); g.restore(); } }
    SC.white(g, e, 1 - t / 0.45);
  }
  function showInfo(s) {
    const m = stage.type === 'merge', st = m ? stage.to : 1, next = m ? null : stage.replay ? null : nextEgg();
    info.style.setProperty('--rc', rankCol(s.rank)); info.innerHTML = `${m ? `<small class="${stage.great ? 'great' : ''}">${stage.great ? '대성공!' : '합성 성공'} · ${A.formOf(s, stage.to).name}${stage.many > 1 ? ` · 총 ${stage.many}번${stage.greats ? ` (대성공 ${stage.greats})` : ''}` : ''}</small>` : `<small>${RANK[s.rank].en}${s.rank === 8 ? '' : ' · ' + RANK[s.rank].ko}</small>`}
      <h2>${s.name}${!m && stage.first ? '<i>NEW</i>' : ''}</h2><div class="sstars">${D.spiritStar.map((_, i) => i + 1).map(i => `<s class="${i <= st ? 'on' : ''}" style="--d:${0.35 + i * 0.1}s">★</s>`).join('')}</div>
      ${m ? '' : `<b class="ssodds">${oddsOf(s)}</b>`}<p>${s.say}</p><div class="ssfx">${fxText(s.id, m ? stage.to : star(s.id) || 1).map(x => `<span>${x}</span>`).join('')}</div>
      <div class="ssbtn"><button class="buy bevel" data-ssend><span>확인</span></button>${next ? `<button class="buy bevel ready" data-ssnext="${next}"><span>다음 알 넣기</span></button>` : ''}</div>`;
    requestAnimationFrame(() => info.classList.add('show'));
  }
  const oddsOf = s => (s.egg ? `${eggOf(s.egg).name} ${s.w}%` : `1 / ${G.fmtInt(s.odds)}`);
  const nextEgg = () => { if (stage && sp(stage.id).egg) return null; if (stage && eggs(stage.egg) > 0) return stage.egg; const e = D.eggs.slice().reverse().find(q => eggs(q.id) > 0); return e ? e.id : null; };
  function end() { if (!stage) return; stage = null; G.audio.stopCut(); box.classList.remove('show'); document.body.classList.remove('staging'); setTimeout(() => { if (!stage) box.hidden = true; }, 300); refresh(); paintBtn(); checkSeal(); }
  box.addEventListener('click', ev => {
    if (!stage) return; G.audio.init(); const b = ev.target.closest('[data-ssend],[data-ssnext]');
    if (b) { if (time() - stage.T2 < 0.5) return; const k = b.dataset.ssnext; G.audio.tab(); end(); if (k && lay(k)) { close(); G.emit('toast', `${eggOf(k).name}을 둥지에 넣었습니다`); } return; }
    if (stage.type === 'hatch' && time() < stage.T1) { tapEgg(); return; }
    // a first birth of a great one plays through; anything already seen can be tapped past
    if (time() < stage.T2 && !(stage.first && stage.film && !stage.replay) && time() > (stage.film ? stage.T1 + 0.8 : 0.4)) { G.audio.stopCut(); jump(stage.T2); }
  });
  addEventListener('resize', () => { if (stage) fit(); });
  addEventListener('keydown', ev => { if (stage && !ev.repeat && (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'Escape')) { ev.preventDefault(); ev.stopImmediatePropagation(); if (time() > stage.T2 + 0.7) end(); else box.click(); } }, true);

  /* ---------------- the nest button, above the bag ---------------- */
  const btn = document.createElement('button'); btn.id = 'btnEgg'; btn.type = 'button'; btn.className = 'bevel'; btn.innerHTML = '<canvas width="104" height="104"></canvas><span></span><i class="bagdot"></i>'; document.body.appendChild(btn);
  const bc = btn.querySelector('canvas').getContext('2d'), bl = btn.querySelector('span');
  function drawBtn() {
    if (document.hidden || stage || !btn.getClientRects().length) return; drawSeal(); const n = S().nest, t = performance.now() / 1000; bump *= 0.7; bc.setTransform(2, 0, 0, 2, 0, 0); bc.clearRect(0, 0, 52, 52);
    if (n) { const p = prog(), col = light(), rd = ready(); bc.lineWidth = 3; bc.strokeStyle = 'rgba(255,255,255,.12)'; bc.beginPath(); bc.arc(26, 26, 23.5, 0, TAU); bc.stroke(); bc.strokeStyle = col; bc.beginPath(); bc.arc(26, 26, 23.5, -TAU / 4, -TAU / 4 + TAU * p); bc.stroke(); A.egg(bc, n.egg, 26, 27 - (rd ? Math.abs(Math.sin(t * 6)) * 3 : bump * 2), 15.5, t, { crack: p, col, wob: rd ? Math.sin(t * 24) * 0.14 : Math.sin(t * 40) * 0.12 * bump }); }
    else { bc.globalAlpha = 0.45; A.egg(bc, 'stone', 26, 27, 15.5, t); bc.globalAlpha = 1; }
  }
  setInterval(drawBtn, 66);
  function paintBtn(got) { const n = S().nest, rd = ready(); paintSeal(); bl.textContent = rd ? '부화!' : !n ? '알 넣기' : Math.floor(prog() * 100) + '%'; btn.classList.toggle('ready', rd); const any = D.eggs.some(e => (S().eggs[e.id] || 0) > 0); btn.classList.toggle('new', (!n && any) || (!!got && modal.hidden)); }
  btn.addEventListener('click', () => { G.audio.init(); if (ready()) { hatch(); return; } G.audio.tab(); open('nest'); });

  /* and beside it, smaller, the sealed egg being worked on. It is there once the seals are open */
  const sbtn = document.createElement('button'); sbtn.id = 'btnSeal'; sbtn.type = 'button'; sbtn.className = 'bevel'; sbtn.hidden = true; sbtn.innerHTML = '<canvas width="76" height="76"></canvas><span></span>'; document.body.appendChild(sbtn);
  const sc = sbtn.querySelector('canvas').getContext('2d'), sl = sbtn.querySelector('span');
  const short = n => (n >= 1e8 ? (Math.floor(n / 1e7) / 10) + '억' : n >= 1e4 ? G.fmtInt(n / 1e4) + '만' : G.fmtInt(n));
  function paintSeal() { const e = sealE(), rd = sealReady(); sbtn.hidden = !sealOpen(); sl.textContent = !e ? '봉인' : rd ? '부화!' : short(sealHp(e)); sbtn.classList.toggle('ready', rd); sbtn.setAttribute('aria-label', e ? `${e.name} ${sealText(e)}` : '봉인된 알'); }
  function drawSeal() {
    if (sbtn.hidden || !sbtn.getClientRects().length) return; const e = sealE(), t = performance.now() / 1000; sc.setTransform(2, 0, 0, 2, 0, 0); sc.clearRect(0, 0, 38, 38);
    if (!e) { sc.globalAlpha = 0.45; A.egg(sc, D.sealed[0].id, 19, 21, 10, t); sc.globalAlpha = 1; return; }
    const p = sealHp(e) / sealNeed(e), rd = p >= 1; sc.lineWidth = 2.4; sc.strokeStyle = 'rgba(255,255,255,.12)'; sc.beginPath(); sc.arc(19, 19, 17, 0, TAU); sc.stroke(); sc.strokeStyle = rankCol(9); sc.beginPath(); sc.arc(19, 19, 17, -TAU / 4, -TAU / 4 + TAU * p); sc.stroke();
    A.egg(sc, e.id, 19, 21 - (rd ? Math.abs(Math.sin(t * 6)) * 2 : bump), 10, t, { crack: p, col: rankCol(9), wob: rd ? Math.sin(t * 24) * 0.14 : Math.sin(t * 40) * 0.1 * bump });
  }
  sbtn.addEventListener('click', () => { G.audio.init(); if (sealReady()) { hatch('seal'); return; } G.audio.tab(); open('nest'); modal.querySelector('.bbody').scrollTop = 9999; });

  /* ---------------- the window: 둥지 / 정령 ---------------- */
  const thumbs = {}; function eggThumb(id, px) { const key = id + px; if (!thumbs[key]) { const c = document.createElement('canvas'); c.width = c.height = px * 2; const q = c.getContext('2d'); q.scale(2, 2); A.egg(q, id, px / 2, px / 2 + 1, px * 0.33, 1); thumbs[key] = c.toDataURL(); } return thumbs[key]; }
  const modal = document.createElement('div'); modal.id = 'spiritModal'; modal.hidden = true; document.body.appendChild(modal);
  let tab = 'nest', sel = null, last = '', vis = 0;
  const seen = id => star(id) > 0;
  const stars = n => '★'.repeat(n) + `<u>${'★'.repeat(MAX - n)}</u>`;
  function nestView() {
    const n = S().nest, bio = biomeNow(), here = LIST.filter(s => s.only && s.only.includes(bio));
    return `<div class="snest"><canvas class="slive"></canvas><div class="snbar"><i style="width:${prog() * 100}%"></i></div><p class="sntxt">${nestText()}</p>${ready() ? '<button class="buy bevel ready shatch" data-shatch><span>부화!</span></button>' : ''}</div>
      ${here.length ? `<div class="shere">지금 <b>${D.biomes[bio].name}</b> · 지금 넣는 알에서만 ${here.map(s => `<b>${seen(s.id) ? s.name : '???'}</b>`).join(', ')} 정령이 나올 수 있습니다</div>` : ''}
      <div class="seggs">${D.eggs.map(e => { const c = eggs(e.id); return `<button class="segg ${c && !n ? '' : 'off'}" data-slay="${e.id}" style="--eh:${e.hue}"><img src="${eggThumb(e.id, 52)}" width="52" height="52" alt=""><b>${e.name}</b><em>${G.fmtInt(c)}</em><small>${n ? '부화 중' : c ? '넣기' : '없음'}</small></button>`; }).join('')}</div>
      <p class="snote">광물을 찾으면 가끔 알이 나옵니다. 희귀한 광물일수록 좋은 알이 나오고, 좋은 알에서 희귀한 정령이 태어납니다.</p>${sealView()}`;
  }
  function sealView() {
    const op = sealOpen(), on = sealE(), best = Math.max(0, ...LIST.filter(s => s.rank === D.sealRank).map(s => star(s.id)));
    return `<div class="sealh"><b>봉인된 알</b><span>${op ? '둥지의 알과 동시에 깨집니다' : `희귀 정령을 ★${MAX}까지 합성하면 열립니다 (지금 ★${best})`}</span></div>
      <div class="seals">${D.sealed.map(e => { const N = sealNeed(e), h = sealHp(e), me = on === e, rd = h >= N; return `<button class="segg seal ${op ? '' : 'off'} ${me ? 'on' : ''} ${me && rd ? 'rd' : ''}" data-sseal="${e.id}" style="--eh:${e.hue}"><img src="${eggThumb(e.id, 64)}" width="64" height="64" alt=""><b>${e.name}</b><span class="sbarx"><i style="width:${h / N * 100}%"></i></span><small data-sealn="${e.id}">${sealText(e)}</small><small class="act">${!op ? '잠김' : rd ? '부화!' : me ? '깨는 중' : '깨기'}</small></button>`; }).join('')}</div>`;
  }
  const sealText = e => `${G.fmtInt(sealHp(e))} / ${eok(sealNeed(e))}`;
  function nestText() { const n = S().nest; if (!n) return '아래에서 알을 골라 둥지에 넣으세요'; if (ready()) return '<b>껍데기가 흔들립니다!</b>'; const left = Math.ceil((n.need - n.hp) / (1 + bonus('hatch'))); return `손으로 <b>${G.fmtInt(left)}번</b> 더 채굴하면 깨어납니다`; }
  function dexView() {
    const T = team(), s = sp(sel) || sp(T[0]) || LIST.find(q => seen(q.id)) || LIST[0]; sel = s.id; const ok = seen(s.id), st = star(s.id), on = T.includes(s.id), mi = mergeAt(s.id), c = S().own[s.id] || [], can = LIST.some(q => q.rank !== 9 && mergeAt(q.id) >= 0), openN = slots();
    const lo = Math.max(0, c.findIndex(v => v > 0)), need = costAt(lo, s.id), red = redFor(s.id), cap = mi >= 0 ? `<button class="buy bevel small ${red && !(G.state.red >= red) ? 'poor' : 'ready'}" data-smerge="${s.id}"><span>합성 ★${mi + 1} ${FREE ? '무료' : costAt(mi, s.id) + '마리' + (red ? '<small class="redcost">레드 ' + G.fmtInt(red) + '</small>' : '')}</span></button>` : `<button class="buy bevel small poor" disabled><span>${st >= MAX ? '최고 등급' : `합성 ${Math.min(need - 1, c[lo] || 0)}/${need}`}</span></button>`;
    return `<div class="sshow" style="--rc:${rankCol(s.rank)}"><canvas class="slive"></canvas><div class="ssinf"><small>${RANK[s.rank].en}</small><b>${ok ? s.name : '???'}</b>${ok ? `<em>${stars(st)}</em><i class="sform">${A.formOf(s, st).name}</i>` : ''}<span>${ok ? fxText(s.id, st).join(' · ') : s.only ? `${s.only.map(k => D.biomes[k].name).join(' · ')}에서 넣은 알에서만` : oddsOf(s)}</span></div></div>
      ${ok ? `<p class="ssay">${s.say}</p><div class="sact"><button class="buy bevel small ${on ? 'offbtn' : 'ready'}" data-seq="${s.id}"><span>${on ? '쉬게 하기' : '데려가기'}</span></button>${cap}<button class="buy bevel small" data-sreplay="${s.id}"><span>탄생 다시 보기</span></button></div>` : ''}
      <div class="sbar"><span>함께 <b>${T.length}/${openN}</b>${openN < 3 ? ` · 정령 ${D.spiritSlots[openN]}종을 모으면 자리 +1` : ''}</span><span>${species()}/${LIST.length}종</span>${can ? '<button data-smergeall>모두 합성</button>' : ''}</div>
      <div class="sgrid">${LIST.map(q => { const has = seen(q.id), k = count(q.id); return `<button class="scell ${q.id === sel ? 'sel' : ''} ${has ? '' : 'no'} ${T.includes(q.id) ? 'on' : ''}" data-ssel="${q.id}" style="--rc:${rankCol(q.rank)}"><img src="${A.thumb(q.id, 72, has ? null : '#2a2442', star(q.id) || 1)}" alt=""><b>${has ? q.name : '???'}</b><small>${has ? (star(q.id) > 5 ? '★' + star(q.id) : '★'.repeat(star(q.id))) : RANK[q.rank].ko}</small>${k > 1 ? `<em>${G.fmtInt(k)}</em>` : ''}${mergeAt(q.id) >= 0 ? '<i class="mg"></i>' : ''}</button>`; }).join('')}</div>`;
  }
  function paint(force) {
    if (modal.hidden) return; const html = `<div class="scrim" data-sclose></div><div class="tcard bevel spwin"><button class="xclose" data-sclose aria-label="닫기">&times;</button><div class="bhead"><b>SPIRITS</b><small>정령</small></div>
      <div class="btabs"><button class="${tab === 'nest' ? 'on' : ''}" data-stab="nest">둥지</button><button class="${tab === 'dex' ? 'on' : ''}" data-stab="dex">정령 <i>${species()}/${LIST.length}</i></button></div><div class="bbody">${tab === 'nest' ? nestView() : dexView()}</div></div>`;
    if (html === last && !force) return; last = html; const b = modal.querySelector('.bbody'), keep = b && force !== 'top' ? b.scrollTop : 0; modal.innerHTML = html; modal.querySelector('.bbody').scrollTop = keep;
  }
  const refresh = () => paint();
  function live() { paintBtn(); }
  function open(t) { if (t) tab = t; modal.hidden = false; paint(true); requestAnimationFrame(() => modal.classList.add('show')); btn.classList.remove('new'); if (!vis) vis = requestAnimationFrame(liveLoop); }
  function close() { modal.classList.remove('show'); setTimeout(() => { modal.hidden = true; }, 280); }
  function liveLoop() {
    vis = 0; if (modal.hidden) return; vis = requestAnimationFrame(liveLoop); if (stage) return; const c = modal.querySelector('.slive'); if (!c) return; const w = c.clientWidth, h = c.clientHeight; if (!w) return; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; } const q = c.getContext('2d'), t = performance.now() / 1000; q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, w, h); const e = { W: w, H: h, cx: w / 2, cy: h / 2, u: Math.min(w, h) / 100 * 1.3, R: Math.hypot(w, h) / 2, t, p: 1, k: 1 };
    if (tab === 'nest') {
      const n = S().nest, col = light(); SC.habitat(q, e, 'pebble', 0.8); q.save(); q.globalCompositeOperation = 'lighter'; const gr = q.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, h * 0.9); gr.addColorStop(0, G.rgba(col, 0.2 + prog() * 0.35)); gr.addColorStop(1, G.rgba(col, 0)); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.restore();
      const rd = ready(), X = w / 2, Y = h * 0.8; const back = rng(6); for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.27, L = h * (0.27 + back() * 0.12); q.save(); q.translate(X + (i - 5) * h * 0.055, Y); q.scale(L, L); A.spike(q, 0, 0, a, 1, 0.16, 268 + back() * 24, 65, 40 + back() * 12); q.restore(); }
      if (n) A.egg(q, n.egg, X, h * 0.5 - (rd ? Math.abs(Math.sin(t * 5)) * 5 : 0), h * 0.265, t, { crack: prog(), col, wob: rd ? Math.sin(t * 22) * 0.09 : Math.sin(t * 1.3) * 0.02 });
      const se = sealE(); if (se) { const sp1 = sealHp(se) / sealNeed(se), r1 = sp1 >= 1, x1 = Math.min(w - h * 0.2, X + h * 0.58), y1 = h * 0.6 - (r1 ? Math.abs(Math.sin(t * 5 + 1)) * 4 : 0); A.glow(q, x1, h * 0.62, h * 0.42, se.hue, 100, 50, 0.4); for (let i = 0; i < 5; i++) { const L = h * 0.2; q.save(); q.translate(x1 + (i - 2) * h * 0.06, h * 0.86); q.scale(L, L); A.spike(q, 0, 0, -Math.PI / 2 + (i - 2) * 0.36, 1, 0.18, se.hue + i * 5, 75, 34); q.restore(); } A.egg(q, se.id, x1, y1, h * 0.155, t, { crack: sp1, col: rankCol(9), wob: r1 ? Math.sin(t * 22 + 1) * 0.09 : Math.sin(t * 1.1 + 2) * 0.02 }); q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '700 11px system-ui,"Malgun Gothic",sans-serif'; q.fillStyle = '#fff'; q.shadowColor = '#000'; q.shadowBlur = 6; q.fillText(r1 ? '부화!' : `${short(sealHp(se))} / ${eok(sealNeed(se))}`, x1, h * 0.93); q.shadowBlur = 0; }
      for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.34, L = h * 0.24; q.save(); q.translate(X + (i - 4) * h * 0.075, Y + h * 0.05); q.scale(L, L); A.spike(q, 0, 0, a, 1, 0.19, 274 + (i % 3) * 8, 72, 54 + (i % 2) * 9); q.restore(); }
      for (const el of modal.querySelectorAll('[data-sealn]')) { const v = eggOf(el.dataset.sealn), s2 = sealText(v); if (el.textContent !== s2) { el.textContent = s2; el.parentNode.querySelector('.sbarx i').style.width = sealHp(v) / sealNeed(v) * 100 + '%'; } }
      const bar = modal.querySelector('.snbar i'), tx = modal.querySelector('.sntxt'); if (bar) bar.style.width = prog() * 100 + '%'; if (tx) { const s2 = nestText(); if (tx._t !== s2) { tx._t = s2; tx.innerHTML = s2; } }
    } else { const ok = seen(sel); SC.habitat(q, e, SC.homeOf(sp(sel), star(sel)), ok ? 1 : 0.25); A.draw(q, sel, w / 2, h * 0.47 + Math.sin(t * 1.7) * 2, h * 0.215, t, ok ? { star: star(sel), happy: performance.now() < petUntil } : { sil: '#1a1430' }); }
  }
  let petUntil = 0;
  modal.addEventListener('click', ev => {
    const b = ev.target.closest('[data-sclose],[data-stab],[data-slay],[data-sseal],[data-shatch],[data-ssel],[data-seq],[data-smerge],[data-smergeall],[data-sreplay],.slive'); if (!b || stage) return; const d = b.dataset;
    if (d.sclose != null) close();
    else if (d.stab) { G.audio.tab(); tab = d.stab; paint('top'); }
    else if (d.slay) { const n = S().nest; if (lay(d.slay)) { G.audio.buy(); G.emit('toast', '둥지에 넣었습니다 - 손으로 채굴하면 금이 갑니다'); } else { G.audio.deny(); G.emit('toast', n ? '둥지에 이미 알이 있습니다' : '그 알이 없습니다'); } }
    else if (d.sseal) { const e = eggOf(d.sseal); if (!sealOpen()) { G.audio.deny(); G.emit('toast', '희귀 등급 정령을 ★' + MAX + '까지 합성하면 열립니다'); } else if (sealE() === e && sealReady()) hatch('seal'); else { pickSeal(e.id); G.audio.buy(); } }
    else if (d.shatch != null) hatch();
    else if (d.ssel) { G.audio.tab(); sel = d.ssel; paint('top'); }
    else if (d.seq) toggle(d.seq);
    else if (d.smerge) merge(d.smerge);
    else if (d.smergeall != null) mergeAll();
    else if (d.sreplay) play({ type: 'hatch', id: d.sreplay, egg: sp(d.sreplay).egg || ['stone', 'stone', 'crystal', 'crystal', 'radiant', 'divine', 'primal', 'primal', 'divine'][sp(d.sreplay).rank], first: false, replay: true });
    else if (tab === 'dex' && seen(sel)) { petUntil = performance.now() + 900; G.audio.coin(6); }
  });
  G.on('change', () => { paintBtn(); refresh(); });

  G.spirit = { S, bonus, pickSeal, sealOpen, sealReady, onFind, onMine, lay, hatch, merge, mergeAll, toggle, team, star, rollSpirit, eggLuck, open, close, play, end, drawField, busy: () => !!stage, stage: () => stage, jump };
  S(); checkSeal(); paintBtn();
})();
