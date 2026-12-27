/* AMETHYST - RARE BIOMES. Far rarer than weather and they cover every map at once.
     THE HEAVEN  : twelve DIFFERENT 1조+ minerals (the twelve gates). 7 min. luck x7, and only 1억+ minerals
                   can drop (js/cutscenes/engine.js roll) - plus THE GODS, found nowhere else.
     NULL        : ten million mining rolls that turned up nothing, on the 5th map and beyond. 13 min 13 s.
                   Its own mineral NULLSCAPES (js/cutscenes/nullscapes.js) drops nowhere else.
                   Neither is luck any more: progress is kept in G.state.gate { heaven: {id: 1}, nul: n },
                   shown in the biome guide, and starts over once the biome has opened.
     GLITCH      : 1 in 1000 whenever a weather changes. 9 min. luck x10, coins x14, no auto-mining,
                   every 19s a 3.12% shot at an 에러 크리스탈, and the 19 error minerals can drop.
   Biome minerals never appear in the codex. State: G.state.biome = { id, until, t0 } (null = none).
   Multipliers are read by G.stats (js/core/state.js); painting is called from js/game.js render. */
(() => {
  const TAU = Math.PI * 2, fr = v => v - Math.floor(v);
  const D = G.data.biomes = {
    glitch: { id: 'glitch', name: 'GLITCH', ko: '글리치', color: '#ff2a6a', color2: '#2affd0', min: 9, luck: 10, coin: 14, noAuto: true, chance: 0.001,
      gift: { every: 19, chance: 0.0312, potion: 'errorc' },
      how: '날씨가 바뀔 때마다 1000분의 1', fx: '럭 x10 · 코인 x14 · 자동 클릭 불가 · 19초마다 3.12% 확률로 에러 크리스탈',
      extra: '에러 광물 19종 (3분의 2가 억대)' },
    heaven: { id: 'heaven', name: 'THE HEAVEN', ko: '천국', color: '#bfe6ff', color2: '#ffffff', min: 7, luck: 7, onlyOver: 1e8,
      how: '서로 다른 1조 이상 광물 12종을 캐면 열립니다', prog: () => `${heavenN()} / ${HEAVEN_N}종`, k: () => heavenN() / HEAVEN_N, fx: '1억 미만 광물은 나오지 않습니다 · 럭 x7',
      extra: '한정 광물 THE GODS · 1 in 12,049,712,324' },
    null: { id: 'null', name: 'NULL', ko: '널', color: '#ffffff', color2: '#7a7aff', min: 793 / 60, dur: '13분 13초', minZone: 4,
      how: '5번째 맵부터 · 아무 광물도 나오지 않은 채굴 1,000만 번', prog: () => `${G.fmtInt(gate().nul)} / ${G.fmtInt(NULL_N)}번`, k: () => gate().nul / NULL_N, fx: '땅도 하늘도 없는 곳 · 이곳에서만 NULLSCAPES',
      extra: '한정 광물 NULLSCAPES · 1 in 555,555,555,555' },
    /* the dream biomes: once a night, between 00:00 and 03:00 local time, DREAM opens for 45 minutes -
       or, 1 time in 30, LUCID DREAM, or 1 in 24, NIGHTMARE. No auto-mining in any of them. Each has its
       own mineral (js/cutscenes/dreams.js) and its own resource (js/data/materials.js). */
    dream: { id: 'dream', name: 'DREAM', ko: '꿈', color: '#ffc4ee', color2: '#bfeeff', min: 45, noAuto: true, night: true,
      how: '밤 12시~새벽 3시 사이 · 하룻밤에 한 번', fx: '자동 채굴 불가 · 10초마다 꿈 조각',
      extra: '한정 광물 DREAM MAKER · 1 in 1,000,000,000,000' },
    lucid: { id: 'lucid', name: 'LUCID DREAM', ko: '자각몽', color: '#bfeeff', color2: '#fff2c4', min: 45, noAuto: true, night: true,
      how: 'DREAM이 열릴 때 30분의 1', fx: '자동 채굴 불가 · 10초마다 뒤틀린 꿈의 조각',
      extra: '한정 광물 NOSTALGIA · 럭과 상관없이 1천만분의 1' },
    nightmare: { id: 'nightmare', name: 'NIGHTMARE', ko: '악몽', color: '#ff2a3a', color2: '#ffffff', min: 45, noAuto: true, night: true,
      how: 'DREAM이 열릴 때 24분의 1', fx: '자동 채굴 불가 · 10초마다 악몽 조각',
      extra: '한정 광물 RUNRUNRUNRUNRUNRUN · 럭과 상관없이 100만분의 1' },
  };
  const durOf = b => b.dur || b.min + '분';
  const now = () => Date.now();
  const current = () => { const b = G.state && G.state.biome; return b && D[b.id] && now() < b.until ? D[b.id] : null; };
  const left = () => { const b = current(); return b ? (G.state.biome.until - now()) / 1000 : 0; };
  let giftAt = 0, pendingIntro = null;

  // DREAM is the common one: any other biome may open over it. What was left of the dream is held
  // (G.state.biome.held, ms) and goes on once that biome is over.
  const busy = id => { const b = current(); return !!b && (b.id !== 'dream' || id === 'dream'); };
  function start(id) {
    if (!D[id] || busy(id) || G.config.viewer) return false;
    const held = current() ? G.state.biome.until - now() : 0;
    G.state.biome = { id, until: now() + D[id].min * 60000, t0: now() };
    if (held > 0) G.state.biome.held = held;
    const A = G.state.ach || (G.state.ach = { run8: 0, best8: 0 }); (A.biomes || (A.biomes = {}))[id] = true;   // the discovery themes (js/data/themes.js)
    giftAt = now(); G.save();
    paintBody();
    // the trigger usually fires just as a cutscene starts - the title card waits until it's over
    setTimeout(() => { if (G.cutscenes.active) pendingIntro = D[id]; else intro(D[id]); }, 60);
    if (D[id].noAuto) G.emit('toast', `${D[id].name} - 이 동안에는 자동 채굴이 멈춥니다. 직접 캐세요!`);
    G.emit('biome', id); G.emit('change');
    return true;
  }
  function end() {
    const b = G.state.biome, back = b && b.id !== 'dream' && b.held > 0;
    G.state.biome = back ? { id: 'dream', until: now() + b.held, t0: now() } : null; G.save(); paintBody();
    if (b && D[b.id]) G.emit('toast', `${D[b.id].name}이(가) 끝났습니다${back ? ' · DREAM이 이어집니다' : ''}`);
    G.emit('change');
  }

  /* triggers */
  const HEAVEN_N = 12, HEAVEN_ODDS = 1e12, NULL_N = 1e7;
  const gate = () => { const s = G.state; if (!s.gate || typeof s.gate !== 'object') s.gate = {}; if (!s.gate.heaven) s.gate.heaven = {}; if (!(s.gate.nul >= 0)) s.gate.nul = 0; return s.gate; };
  const heavenN = () => Object.keys(gate().heaven).length;
  // progress never fills past the last step while another biome is up: the door opens as soon as it's gone
  function tryGates() {
    if (busy() || !G.state.tutorialDone) return;
    const q = gate();
    if (heavenN() >= HEAVEN_N) { if (start('heaven')) { q.heaven = {}; G.save(); } }
    else if (q.nul >= NULL_N && G.state.zone >= D.null.minZone) { if (start('null')) { q.nul = 0; G.save(); } }
  }
  function onFind(def) {                       // every real find (js/game.js startCut)
    if (!def || def.special || def.boss || def.biome || def.odds < HEAVEN_ODDS) return;
    const q = gate(); if (q.heaven[def.id] || heavenN() >= HEAVEN_N) return;
    q.heaven[def.id] = 1;
    G.emit('toast', `천국의 문 ${heavenN()} / ${HEAVEN_N}`); tryGates();
  }
  function onMiss() {                          // a mining roll that found nothing (js/game.js roll)
    if (G.state.zone < D.null.minZone) return;
    const q = gate(); if (q.nul < NULL_N && ++q.nul === NULL_N) tryGates();
  }
  function onWeather(silent) {                 // every weather change (js/weather.js setWeather)
    if (silent || busy()) return;
    if (Math.random() < D.glitch.chance) start('glitch');
  }
  // a biome's luck-blind mineral (LUCID DREAM's and NIGHTMARE's): its own roll per
  // mining action at exactly 1 in its odds
  function auraRoll() {
    const b = current(); if (!b) return null;
    const a = G.cutscenes.list.find(c => c.aura && c.biome === b.id);
    return a && Math.random() < 1 / a.odds ? a : null;
  }
  // the dream window: 00:00 - 03:00 local, once a night
  function dreamCheck() {
    const s = G.state; if (current() || !s.tutorialDone) return;
    const d = new Date(); if (d.getHours() >= 3) return;
    const night = d.toDateString(); if (s.dreamNight === night) return;
    s.dreamNight = night;
    const r = Math.random();
    start(r < 1 / 30 ? 'lucid' : r < 1 / 30 + 1 / 24 ? 'nightmare' : 'dream');
  }

  /* gifts + expiry, once a second */
  function tick() {
    if (!G.state || G.config.viewer) return;
    const s = G.state;
    if (s.biome && !current()) { end(); return; }
    dreamCheck(); tryGates();
    const b = current(); if (!b || !b.gift) return;
    // the gift clock starts fresh after a reload (or a long sleep) - never a burst of catch-up rolls
    if (!giftAt || now() - giftAt > b.gift.every * 3000) giftAt = now();
    if (now() - giftAt >= b.gift.every * 1000) {
      giftAt += b.gift.every * 1000;
      if (Math.random() < b.gift.chance) {
        const pt = G.stats.potion(b.gift.potion);
        s.potions[pt.id] = (s.potions[pt.id] || 0) + 1; G.save();
        G.emit('toast', `${b.name} 선물 · ${pt.name} +1`); G.audio.potion(); G.audio.blast(6); G.emit('change');
      }
    }
  }

  /* the arrival: a full-screen title card */
  let introEl = null;
  function intro(b) {
    if (!introEl) { introEl = document.createElement('div'); introEl.id = 'biomeIntro'; introEl.hidden = true; document.body.appendChild(introEl); }
    introEl.className = 'bi-' + b.id;
    introEl.innerHTML = `<div class="bibg"></div><div class="bibox"><small>RARE BIOME</small><b data-t="${b.name}">${b.name}</b><em>${b.ko} · ${durOf(b)}</em><span>${b.fx}</span></div>`;
    introEl.hidden = false; void introEl.offsetWidth; introEl.classList.add('show');
    G.audio.blackout && G.audio.blackout(7); setTimeout(() => G.audio.blast(8), 500); G.buzz && G.buzz([60, 40, 120, 40, 200]);
    clearTimeout(intro.t); intro.t = setTimeout(() => { introEl.classList.remove('show'); setTimeout(() => { introEl.hidden = true; }, 700); }, 4800);
  }
  const paintBody = () => { const b = current(); for (const id in D) document.body.classList.toggle('biome-' + id, !!b && b.id === id); };

  /* ---------------- the world itself ---------------- */
  function drawBack(g, W, H, t) {
    const b = current(); if (!b || G.config.viewer) return;
    const fx = G.opt('fx');
    if (b.night) {
      if (G.dreams) G.dreams.back(g, W, H, t, b.id); else { g.fillStyle = 'rgba(10,6,20,.8)'; g.fillRect(0, 0, W, H); }
    } else if (b.id === 'null') {
      if (G.n3 && G.n3.biomeBack) G.n3.biomeBack(g, W, H, t); else { g.fillStyle = 'rgba(0,0,2,.88)'; g.fillRect(0, 0, W, H); }
    } else if (b.id === 'heaven') {
      // THE HEAVEN: the whole mine opens onto a bright sky, clouds drifting, winged eyes gliding past
      const S = G.gods, sec = t;
      if (S && S.sky) { g.save(); g.globalAlpha = 0.86; S.sky(g, W, H, 0); g.restore(); S.clouds(g, W, H, sec * 1000, sec * 0.004, 0.8); }
      if (fx === 'low' || !S || !S.ready) return;
      S.flock.forEach((s, i) => {
        const dir = i % 2 ? -1 : 1, x = fr(i * 0.31 + dir * sec * (0.012 + i * 0.003)) * (W + 400) - 200, y = H * (0.18 + i * 0.17) + Math.sin(sec * 0.6 + i) * 18;
        g.save(); if (dir < 0) { g.translate(W, 0); g.scale(-1, 1); }
        S.draw(g, s, dir < 0 ? W - x : x, y, Math.min(W, H) * (0.22 + (i % 2) * 0.08), sec, 0.9);
        g.restore();
      });
    } else {
      g.fillStyle = 'rgba(6,0,10,.6)'; g.fillRect(0, 0, W, H);
      if (fx === 'low') return;
      const r = (n) => fr(Math.sin(n * 91.7 + Math.floor(t * 9) * 13.1) * 43758.5);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) { if (r(i) < 0.5) continue; const x = r(i + 1) * W, y = r(i + 2) * H, w = 20 + r(i + 3) * W * 0.4, h = 2 + r(i + 4) * 26; g.fillStyle = ['rgba(255,42,106,.25)', 'rgba(42,255,208,.22)', 'rgba(120,80,255,.22)'][i % 3]; g.fillRect(x, y, w, h); }
      g.restore();
    }
  }
  function drawFront(g, W, H, t) {
    const b = current(); if (!b || G.config.viewer || G.opt('fx') === 'low') return;
    if (b.id === 'null') { if (G.n3 && G.n3.biomeFront) G.n3.biomeFront(g, W, H, t); return; }
    if (b.night) { if (G.dreams) G.dreams.front(g, W, H, t, b.id); return; }
    if (b.id === 'heaven') {                   // a soft white veil, brightest at the edges
      const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
      v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(255,255,255,.3)');
      g.fillStyle = v; g.fillRect(0, 0, W, H);
      return;
    }
    // GLITCH: torn slices of the frame, RGB fringes, the odd frozen burst of noise
    const step = Math.floor(t * 12), rnd = n => fr(Math.sin(n * 12.9898 + step * 78.233) * 43758.5453);
    if (rnd(1) < 0.35) {
      const cv = g.canvas, dpr = cv.width / W;
      for (let i = 0; i < 3; i++) {
        const y = rnd(i + 2) * H, h = 6 + rnd(i + 5) * 40, dx = (rnd(i + 8) - 0.5) * 60;
        try { g.drawImage(cv, 0, y * dpr, cv.width, h * dpr, dx, y, W, h); } catch (e) {}
      }
    }
    g.save(); g.globalCompositeOperation = 'lighter';
    if (rnd(3) < 0.2) { g.fillStyle = 'rgba(255,0,80,.07)'; g.fillRect(4, 0, W, H); g.fillStyle = 'rgba(0,255,220,.06)'; g.fillRect(-4, 0, W, H); }
    g.restore();
    if (rnd(4) < 0.06) {
      g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '700 12px ui-monospace,Consolas,monospace';
      const msg = ['ERR_CRYSTAL_NOT_FOUND', '0xC0000005', 'NaN', 'undefined is not a function', 'SEGMENTATION FAULT', '■■■■■■■■', 'stack overflow', 'null'][Math.floor(rnd(5) * 8)];
      g.fillText(msg, rnd(6) * (W - 200), 40 + rnd(7) * (H - 80));
    }
  }

  /* the rare-biome explainer in the weather popover (the (i) button there) */
  function infoHTML() {
    const b = current();
    return `<div class="bioinfo">
      <b>희귀 바이옴</b><p>날씨보다 훨씬 드물게 나타나 모든 맵을 덮는 특별한 세계입니다. 바이옴 한정 광물은 도감에 기록되지 않습니다.</p>
      ${Object.values(D).map(x => `<div class="biorow ${b && b.id === x.id ? 'on' : ''}" style="--bc:${x.color}">
        <div><b>${x.name}</b><small>${x.ko} · ${durOf(x)}</small></div>
        <span>등장: ${x.how}</span>${x.prog ? `<span class="bioprog"><i style="width:${Math.min(100, x.k() * 100)}%"></i><b>${x.prog()}</b></span>` : ''}<span>효과: ${x.fx}</span><span>${x.extra}</span></div>`).join('')}
    </div>`;
  }

  G.biome = { current, left, start, end, onFind, onMiss, onWeather, auraRoll, drawBack, drawFront, infoHTML, list: D,
    mul: kind => { const b = current(); return b ? (b[kind] || 1) : 1; },
    noAuto: () => { const b = current(); return !!(b && b.noAuto); } };
  G.on('ready', () => { paintBody(); setInterval(tick, 1000); });
  G.on('cut:end', () => { if (pendingIntro) { const b = pendingIntro; pendingIntro = null; setTimeout(() => intro(b), 400); } });
})();
