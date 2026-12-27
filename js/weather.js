/* AMETHYST - weather. Rolls each region's sky from js/data/weather.js, applies its multipliers
   (read by G.stats in js/core/state.js and by js/game.js), paints it behind and in front of the
   crystal, announces the rare ones, and decides mutations. Bosses live in js/boss.js. */
(() => {
  const D = G.data, TAU = Math.PI * 2;
  const region = z => D.weatherRegions.find(r => r.zones.includes(z)) || D.weatherRegions[0];
  const isDay = () => { const h = new Date().getHours(); return h >= 6 && h < 18; };
  const store = () => (G.state.wx || (G.state.wx = {}));
  let prev = null, fadeT = 0;                 // for the crossfade between two weathers

  function roll(reg) {
    // a short, strong sky (RARE below) is never followed straight away by another one
    const table = (!isDay() && reg.night) ? reg.night : reg.day, last = store()[reg.id];
    const ids = Object.keys(table).filter(k => table[k] > 0 && !(last && RARE.includes(last.id) && RARE.includes(k))), total = ids.reduce((a, k) => a + table[k], 0);
    let r = Math.random() * total;
    for (const k of ids) { r -= table[k]; if (r < 0) return k; }
    return ids[0];
  }
  function setWeather(regId, id, silent) {
    const w = D.weathers[id], s = store(), old = s[regId];
    if (old && old.id !== id) { prev = old.id; fadeT = performance.now(); }
    s[regId] = { id, until: Date.now() + w.min * 60000, t0: Date.now() };
    G.save();
    G.emit('weather', { region: regId, id, silent });
    if (!silent) announce(w);
    if (G.biome) G.biome.onWeather(silent);            // every change of sky is a 1-in-1000 shot at GLITCH
  }
  function current() {
    const reg = region(G.state.zone), s = store()[reg.id];
    return D.weathers[s && s.id] || D.weathers[Object.keys(reg.day)[0]];
  }
  function tick() {
    if (!G.state || G.config.viewer) return;
    const reg = region(G.state.zone), s = store()[reg.id];
    if (!s || !D.weathers[s.id] || Date.now() >= s.until) setWeather(reg.id, roll(reg), !s);
  }

  /* ---------------- effects ---------------- */
  const mul = kind => { if (G.config.viewer || !G.state) return 1; const w = current(); return w[kind] || 1; };
  function rollMutation(def) {
    if (!def || def.odds < D.MUT_MIN_ODDS || def.special || def.boss) return null;
    const w = current();
    // 옐로우 상점 - 변이 확정권: this sky's mutation for sure (or any one, under a sky that has none)
    if (G.state.mutTickets > 0) {
      G.state.mutTickets--; G.save();
      if (w.mut) return D.mutations[w.mut];
      const all = Object.values(D.mutations); return all[Math.floor(Math.random() * all.length)];
    }
    if (!w.mut) return null;
    const m = D.mutations[w.mut];
    return Math.random() < m.chance * (1 + G.stats.val('mutate')) * (1 + G.stats.lab('mut')) ? m : null;     // 강화 - 변이 촉매, 연구소 - 변이 생물학
  }

  /* ---------------- announcement for rare skies ---------------- */
  const RARE = ['meteor', 'lightning', 'rainbow', 'solar', 'moonlight', 'sandstorm', 'eruption', 'voidstorm', 'starflux', 'rift', 'radio', 'acid', 'oasis', 'worldfall'];
  function announce(w) {
    const el = document.getElementById('wxAnnounce');
    if (!el) return;
    if (!RARE.includes(w.id)) { G.emit('toast', `날씨가 바뀌었습니다 · ${w.name}`); return; }
    const big = ['solar', 'moonlight', 'rainbow', 'sandstorm', 'eruption', 'voidstorm', 'oasis', 'worldfall'].includes(w.id);
    el.className = big ? 'big' : '';
    el.style.setProperty('--wc', w.color);
    el.innerHTML = `<small>${big ? 'RARE WEATHER' : 'WEATHER'}</small><b>${w.name}</b><span>${w.desc}</span>`;
    el.hidden = false; void el.offsetWidth; el.classList.add('show');
    clearTimeout(announce.t); announce.t = setTimeout(() => { el.classList.remove('show'); setTimeout(() => { el.hidden = true; }, 500); }, big ? 4200 : 2800);
    if (big) { G.audio.blast(5); G.buzz && G.buzz([40, 30, 80]); } else G.audio.potion();
  }

  /* ---------------- sky painting ---------------- */
  const fr = v => v - Math.floor(v);
  function glow(g, x, y, r, col, a) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  function clouds(g, W, H, t, col, n, y0, alpha) {
    for (let i = 0; i < n; i++) {
      const sp = 6 + (i % 4) * 4, x = fr(i * 0.37 + t * sp / (W + 600)) * (W + 600) - 300, y = y0 + (i % 5) * H * 0.045, r = 90 + (i % 3) * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${col},${alpha})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.55, 0, 0, TAU); g.fill();
    }
  }
  function streaks(g, W, H, t, n, col, len, ang, speed, width) {
    g.strokeStyle = col; g.lineWidth = width; g.beginPath();
    const dx = Math.cos(ang), dy = Math.sin(ang);
    for (let i = 0; i < n; i++) {
      const k = fr(t * speed * (0.7 + (i % 5) * 0.12) + i * 0.618);
      const x = fr(i * 0.381) * (W + 200) - 100 + dx * k * (H + 200) * 0.3, y = -60 + k * (H + 120);
      g.moveTo(x, y); g.lineTo(x - dx * len, y - dy * len);
    }
    g.stroke();
  }
  const BACK = {
    cloudy(g, W, H, t) { g.fillStyle = 'rgba(20,18,32,.35)'; g.fillRect(0, 0, W, H); clouds(g, W, H, t, '150,140,180', 9, H * 0.12, 0.22); },
    rain(g, W, H) { g.fillStyle = 'rgba(10,30,60,.28)'; g.fillRect(0, 0, W, H); },
    lightning(g, W, H, t) { g.fillStyle = 'rgba(8,8,24,.45)'; g.fillRect(0, 0, W, H); clouds(g, W, H, t, '70,70,110', 10, H * 0.08, 0.35); },
    sunny(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      glow(g, W * 0.92, -H * 0.02, Math.max(W, H) * 0.55, 'rgba(255,210,140,A)', 0.2);
      for (let i = 0; i < 6; i++) {
        const a = 1.95 + i * 0.12 + Math.sin(t * 0.2 + i) * 0.03, l = Math.hypot(W, H);
        g.fillStyle = 'rgba(255,220,160,.035)'; g.beginPath(); g.moveTo(W * 0.92, 0); g.lineTo(W * 0.92 + Math.cos(a - 0.03) * l, Math.sin(a - 0.03) * l); g.lineTo(W * 0.92 + Math.cos(a + 0.03) * l, Math.sin(a + 0.03) * l); g.fill();
      }
      g.restore();
    },
    meteor(g, W, H, t) {
      g.fillStyle = 'rgba(4,4,20,.35)'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff';
      for (let i = 0; i < 70; i++) { g.globalAlpha = 0.25 + 0.5 * fr(Math.sin(i * 12.9) * 43758) * (0.6 + 0.4 * Math.sin(t * 2 + i)); g.fillRect(fr(i * 0.6180) * W, fr(i * 0.3819) * H * 0.8, 1.5, 1.5); }
      g.globalAlpha = 1;
    },
    rainbow(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      const cx = W * 0.5, cy = H * 0.72, R = Math.max(W, H) * 0.62;
      ['255,60,60', '255,150,40', '255,235,60', '80,255,110', '60,200,255', '90,110,255', '190,80,255'].forEach((c, i) => {
        g.strokeStyle = `rgba(${c},${0.13 + 0.03 * Math.sin(t + i)})`; g.lineWidth = R * 0.028;
        g.beginPath(); g.arc(cx, cy, R - i * R * 0.028, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      });
      for (let i = 0; i < 26; i++) { const tw = Math.pow(Math.max(0, Math.sin(t * 2 + i * 1.7)), 6); g.fillStyle = `rgba(255,255,255,${0.7 * tw})`; g.fillRect(fr(i * 0.618) * W, fr(i * 0.381) * H, 2, 2); }
      g.restore();
    },
    solar(g, W, H, t) {
      const cx = W * 0.5, cy = H * 0.18, R = Math.min(W, H) * 0.2;
      g.fillStyle = 'rgba(60,30,0,.28)'; g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter';
      glow(g, cx, cy, Math.max(W, H) * 0.8, 'rgba(255,170,60,A)', 0.35);
      g.translate(cx, cy); g.rotate(t * 0.05);
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * TAU, l = R * (2.6 + 0.8 * Math.sin(t * 1.3 + i * 2)), w = i % 2 ? 0.05 : 0.09;
        g.fillStyle = `rgba(255,${190 + (i % 3) * 20},90,.12)`;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); g.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l); g.fill();
      }
      g.rotate(-t * 0.05);
      const sg = g.createRadialGradient(0, 0, 0, 0, 0, R);
      sg.addColorStop(0, 'rgba(255,255,230,.95)'); sg.addColorStop(0.6, 'rgba(255,200,90,.8)'); sg.addColorStop(1, 'rgba(255,120,20,0)');
      g.fillStyle = sg; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.strokeStyle = `rgba(255,230,160,${0.25 + 0.15 * Math.sin(t * 3)})`; g.lineWidth = 2;
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, 0, R * (1.15 + k * 0.22 + fr(t * 0.3 + k / 3) * 0.3), 0, TAU); g.stroke(); }
      g.restore();
    },
    moonlight(g, W, H, t) {
      const cx = W * 0.26, cy = H * 0.17, R = Math.min(W, H) * 0.14;
      g.fillStyle = 'rgba(4,8,26,.45)'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff';
      for (let i = 0; i < 90; i++) { g.globalAlpha = (0.2 + 0.6 * fr(i * 0.77)) * (0.5 + 0.5 * Math.sin(t * 1.5 + i)); g.fillRect(fr(i * 0.618) * W, fr(i * 0.3819) * H, 1.4, 1.4); }
      g.globalAlpha = 1;
      g.save(); g.globalCompositeOperation = 'lighter';
      glow(g, cx, cy, R * 6, 'rgba(180,200,255,A)', 0.3);
      for (let i = 0; i < 7; i++) {
        const a = 0.55 + i * 0.12 + Math.sin(t * 0.3 + i) * 0.02, l = Math.hypot(W, H);
        g.fillStyle = 'rgba(200,215,255,.035)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - 0.025) * l, cy + Math.sin(a - 0.025) * l); g.lineTo(cx + Math.cos(a + 0.025) * l, cy + Math.sin(a + 0.025) * l); g.fill();
      }
      g.restore();
      const mg = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
      mg.addColorStop(0, '#ffffff'); mg.addColorStop(0.7, '#dfe6ff'); mg.addColorStop(1, '#a8b8e8');
      g.fillStyle = mg; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
      g.fillStyle = 'rgba(120,130,170,.25)';
      [[-0.3, -0.1, 0.22], [0.25, 0.2, 0.16], [0.05, -0.4, 0.1], [-0.1, 0.35, 0.12]].forEach(([x, y, r]) => { g.beginPath(); g.arc(cx + x * R, cy + y * R, r * R, 0, TAU); g.fill(); });
    },
    acid(g, W, H, t) { g.fillStyle = `rgba(40,80,10,${0.25 + 0.05 * Math.sin(t)})`; g.fillRect(0, 0, W, H); clouds(g, W, H, t, '120,200,40', 6, H * 0.1, 0.12); },
    radio(g, W, H, t) {
      const p = 0.5 + 0.5 * Math.sin(t * 2.4);
      g.fillStyle = `rgba(60,70,0,${0.22 + 0.08 * p})`; g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, W / 2, H * 0.55, Math.max(W, H) * 0.6, 'rgba(210,255,40,A)', 0.08 + 0.06 * p); g.restore();
    },
    sandstorm(g, W, H, t) {
      const hz = g.createLinearGradient(0, 0, 0, H);
      hz.addColorStop(0, 'rgba(150,100,40,.45)'); hz.addColorStop(1, 'rgba(90,60,20,.5)');
      g.fillStyle = hz; g.fillRect(0, 0, W, H);
      clouds(g, W * 3, H, t * 6, '200,150,80', 10, H * 0.2, 0.18);
    },
    eruption(g, W, H, t) {
      const hz = g.createLinearGradient(0, 0, 0, H);
      hz.addColorStop(0, 'rgba(30,6,0,.4)'); hz.addColorStop(1, `rgba(${140 + 40 * Math.sin(t * 1.3)},30,0,.5)`);
      g.fillStyle = hz; g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, W / 2, H * 1.05, Math.max(W, H) * 0.7, 'rgba(255,90,20,A)', 0.35); g.restore();
    },
    starflux(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) { const y = H * (0.15 + i * 0.17) + Math.sin(t * 0.5 + i) * 30; const gr = g.createLinearGradient(0, y - 40, 0, y + 40); gr.addColorStop(0, 'rgba(120,160,255,0)'); gr.addColorStop(0.5, `rgba(${120 + i * 20},170,255,.08)`); gr.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = gr; g.fillRect(0, y - 40, W, 80); }
      g.restore();
    },
    rift(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,80,220,${0.25 + 0.15 * Math.sin(t * 3)})`; g.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) { let x = fr(k * 0.31 + 0.1) * W, y = 0; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 14; s++) { x += Math.sin(k * 7 + s * 3.1) * 30; y += H / 14; g.lineTo(x, y); } g.stroke(); }
      g.restore();
    },
    voidstorm(g, W, H, t) {
      g.fillStyle = 'rgba(20,0,30,.4)'; g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(W / 2, H * 0.5);
      for (let k = 0; k < 5; k++) { g.rotate(t * 0.12 + k); g.strokeStyle = `rgba(190,90,255,${0.06 + k * 0.015})`; g.lineWidth = 30 - k * 4; g.beginPath(); g.arc(0, 0, Math.min(W, H) * (0.3 + k * 0.12), 0, Math.PI * 1.2); g.stroke(); }
      g.restore();
    },
  };
  /* ---- the new everyday skies: softer, but each with its own look ---- */
  // drifting points (snow, petals, motes): n particles falling/rising with a sway
  function drift(g, W, H, t, n, speed, sway, draw) {
    for (let i = 0; i < n; i++) {
      const k = fr(t * speed * (0.6 + (i % 7) * 0.08) + i * 0.618), x = fr(i * 0.381) * W + Math.sin(t * 0.8 + i) * sway, y = -20 + k * (H + 40);
      draw(x, y, i, k);
    }
  }
  function mistBands(g, W, H, t, rgb, a, n = 5) {
    for (let i = 0; i < n; i++) {
      const y = H * (0.2 + i * 0.16) + Math.sin(t * 0.2 + i) * 20, x = fr(t * 0.015 * (1 + i * 0.3) + i * 0.27) * (W + 600) - 300;
      const gr = g.createRadialGradient(x, y, 0, x, y, Math.max(W, H) * 0.45); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  }
  Object.assign(BACK, {
    breeze(g, W, H, t) { clouds(g, W, H, t * 0.6, '220,240,235', 7, H * 0.08, 0.12); },
    fog(g, W, H, t) { g.fillStyle = 'rgba(190,200,215,.12)'; g.fillRect(0, 0, W, H); mistBands(g, W, H, t, '200,210,225', 0.1); },
    drizzle(g, W, H) { g.fillStyle = 'rgba(30,50,80,.18)'; g.fillRect(0, 0, W, H); },
    petals(g, W, H, t) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, W * 0.1, H * 0.1, Math.max(W, H) * 0.6, 'rgba(255,170,210,A)', 0.1); g.restore(); },
    snow(g, W, H) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(200,220,255,.14)'); gr.addColorStop(1, 'rgba(240,248,255,.2)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); },
    starry(g, W, H, t) {
      g.fillStyle = 'rgba(4,6,24,.35)'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,248,220,${(0.2 + 0.6 * fr(i * 0.77)) * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 3))})`; g.fillRect(fr(i * 0.618) * W, fr(i * 0.3819) * H * 0.85, 1.4, 1.4); }
      g.save(); g.globalCompositeOperation = 'lighter';     // a faint milky way band
      g.translate(W / 2, H * 0.3); g.rotate(-0.4); const mg = g.createLinearGradient(0, -60, 0, 60); mg.addColorStop(0, 'rgba(180,170,255,0)'); mg.addColorStop(0.5, 'rgba(200,190,255,.07)'); mg.addColorStop(1, 'rgba(180,170,255,0)'); g.fillStyle = mg; g.fillRect(-W, -60, W * 2, 120);
      g.restore();
    },
    fireflies(g, W, H) { g.fillStyle = 'rgba(6,14,10,.35)'; g.fillRect(0, 0, W, H); },
    damp(g, W, H, t) { g.fillStyle = 'rgba(20,40,50,.2)'; g.fillRect(0, 0, W, H); mistBands(g, W, H, t, '120,170,190', 0.06, 3); },
    geothermal(g, W, H, t) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, W / 2, H * 1.1, Math.max(W, H) * 0.75, 'rgba(255,120,40,A)', 0.16 + 0.04 * Math.sin(t)); g.restore(); },
    resonance(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 4; k++) { const r = fr(t * 0.12 + k / 4) * Math.max(W, H) * 0.8; g.strokeStyle = `rgba(150,240,255,${0.12 * (1 - r / (Math.max(W, H) * 0.8))})`; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H * 0.45, r, 0, TAU); g.stroke(); }
      g.restore();
    },
    rockfall(g, W, H) { g.fillStyle = 'rgba(40,30,20,.2)'; g.fillRect(0, 0, W, H); },
    glowworms(g, W, H, t) {
      g.fillStyle = 'rgba(0,10,12,.3)'; g.fillRect(0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 60; i++) { const x = fr(i * 0.618) * W, y = fr(i * 0.381) * H * 0.35, l = 20 + fr(i * 0.77) * 80; g.strokeStyle = 'rgba(120,255,210,.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y + l * 0.3); g.stroke(); g.fillStyle = `rgba(140,255,215,${0.5 + 0.4 * Math.sin(t * 2 + i)})`; g.beginPath(); g.arc(x, y + l * 0.3, 1.8, 0, TAU); g.fill(); }
      g.restore();
    },
    echoes(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 5; k++) { const r = fr(t * 0.08 + k / 5) * Math.max(W, H); g.strokeStyle = `rgba(180,160,255,${0.1 * (1 - r / Math.max(W, H))})`; g.lineWidth = 2; g.strokeRect(W / 2 - r * 0.6, H / 2 - r * 0.6, r * 1.2, r * 1.2); }
      g.restore();
    },
    gravity(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.translate(W / 2, H * 0.48);
      for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(120,140,255,${0.06 + k * 0.01})`; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, Math.min(W, H) * (0.25 + k * 0.1), Math.min(W, H) * (0.08 + k * 0.03), t * 0.2 * (k % 2 ? 1 : -1), 0, TAU); g.stroke(); }
      g.restore();
    },
    stasis(g, W, H, t) { g.fillStyle = `rgba(20,60,60,${0.18 + 0.04 * Math.sin(t * 0.5)})`; g.fillRect(0, 0, W, H); },
    starwind(g, W, H, t) { g.fillStyle = 'rgba(12,8,30,.3)'; g.fillRect(0, 0, W, H); clouds(g, W * 2, H, t * 3, '160,140,255', 7, H * 0.15, 0.08); },
  });
  let boltAt = 0, boltSeed = 0;
  /* ---- the two skies of the 콜라보 films ---- */
  const h1 = i => fr(Math.sin(i * 127.1 + 3.7) * 43758.5453);
  const sheet = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
  let CITY = null, PALM = null;
  // the other world's city, painted once and hung upside down from the top of the screen
  const city = () => CITY || (CITY = sheet(1600, 420, q => { q.translate(800, 420); q.scale(600, 600); G.eclipseArt.town(q, 1, 0.4); }));
  const palm = () => PALM || (PALM = sheet(300, 400, q => {
    q.strokeStyle = '#1c0c12'; q.lineCap = 'round';
    for (let i = 0; i < 24; i++) { const a = i / 24, b = (i + 1) / 24, X = v => 120 + 40 * v * v, Y = v => 396 - v * 270; q.lineWidth = 15 - a * 7; q.beginPath(); q.moveTo(X(a), Y(a)); q.lineTo(X(b), Y(b)); q.stroke(); }
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (0.02 + i / 8 * 0.96), L = 118 + (i % 3) * 14, ex = 160 + Math.cos(a) * L, ey = 126 + Math.sin(a) * L * 0.55 + 46, mx = 160 + Math.cos(a) * L * 0.55, my = 126 + Math.sin(a) * L * 0.95 - 16;
      q.lineWidth = 4; q.beginPath(); q.moveTo(160, 126); q.quadraticCurveTo(mx, my, ex, ey); q.stroke();
      q.lineWidth = 2.6;
      for (let j = 2; j < 17; j++) { const v = j / 17, x = (1 - v) ** 2 * 160 + 2 * v * (1 - v) * mx + v * v * ex, y = (1 - v) ** 2 * 126 + 2 * v * (1 - v) * my + v * v * ey, l = 34 * Math.sin(Math.PI * Math.min(1, v * 0.85 + 0.15)); q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l * 0.5 - 3, y + l); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l * 0.8 + 3, y + l * 0.6); q.stroke(); }
    }
  }));
  const BEAT = 7;                                       // the worlds touch every 7 seconds
  const touch = t => { const L = fr(t / BEAT) * BEAT; return { L, hit: Math.exp(-L * 1.6), n: Math.floor(t / BEAT) }; };
  Object.assign(BACK, {
    oasis(g, W, H, t) {
      const m = Math.min(W, H), hz = H * 0.66, sx = W * 0.5, sy = hz - m * 0.13, sr = m * 0.2;
      let gr = g.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, 'rgba(36,18,66,.72)'); gr.addColorStop(0.5, 'rgba(168,58,92,.6)'); gr.addColorStop(0.85, 'rgba(255,140,70,.66)'); gr.addColorStop(1, 'rgba(255,214,140,.8)');
      g.fillStyle = gr; g.fillRect(0, 0, W, hz);
      for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(255,244,220,${(0.25 + 0.5 * h1(i)) * (0.55 + 0.45 * Math.sin(t * 1.4 + i * 2))})`; g.fillRect(h1(i + 50) * W, h1(i + 90) * H * 0.32, 1.6, 1.6); }
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, sx, sy, m * 0.75, 'rgba(255,170,80,A)', 0.42); g.restore();
      // the sun, sliced by the heat
      g.save(); g.beginPath(); g.rect(0, 0, W, hz); g.clip();
      gr = g.createLinearGradient(0, sy - sr, 0, sy + sr); gr.addColorStop(0, '#fff3c8'); gr.addColorStop(1, '#ff7a3c'); g.fillStyle = gr;
      for (let y = -sr; y < sr; y += 3) { const q = (y + sr) / (sr * 2), w = Math.sqrt(sr * sr - y * y), o = Math.sin(y * 0.16 - t * 2.4) * q * q * sr * 0.07; if (q > 0.55 && fr((y + sr) / (sr * 0.17) - t * 0.25) < (q - 0.55) * 0.9) continue; g.fillRect(sx - w + o, sy + y, w * 2, 3.4); }
      g.restore();
      const dune = (y0, amp, f, ph, c0, c1) => { const b = g.createLinearGradient(0, y0 - amp, 0, H); b.addColorStop(0, c0); b.addColorStop(1, c1); g.fillStyle = b; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 40; i++) { const x = i / 40; g.lineTo(x * W, y0 - amp * (0.5 + 0.5 * Math.sin(x * f + ph)) - amp * 0.25 * Math.sin(x * f * 2.3 + ph)); } g.lineTo(W, H); g.fill(); };
      g.fillStyle = '#c86a48'; g.fillRect(0, hz - 1, W, H - hz + 1); dune(hz + m * 0.02, m * 0.07, 6, 0.6, '#d8784a', '#7a3040'); dune(hz + m * 0.05, m * 0.045, 9, 2.4, '#a84a42', '#4a1c34');
      // the pool, holding the sun
      const py = hz + m * 0.15, pw = Math.min(W * 0.46, m * 0.72), ph = m * 0.085;
      g.save(); g.beginPath(); g.ellipse(sx, py, pw, ph, 0, 0, TAU); g.fillStyle = '#2a1020'; g.fill(); g.beginPath(); g.ellipse(sx, py + 2, pw * 0.975, ph * 0.94, 0, 0, TAU); g.clip();
      gr = g.createLinearGradient(0, py - ph, 0, py + ph); gr.addColorStop(0, '#ffb070'); gr.addColorStop(0.45, '#4aa8a8'); gr.addColorStop(1, '#0c4a62'); g.fillStyle = gr; g.fillRect(sx - pw, py - ph, pw * 2, ph * 2);
      for (let i = 0; i < 22; i++) { const q = i / 22, w = sr * (1.05 - q * 0.5) * (0.6 + 0.4 * Math.sin(t * 2.2 + i * 1.9)); g.fillStyle = `rgba(255,236,180,${0.75 * (1 - q * 0.7)})`; g.fillRect(sx - w + Math.sin(t * 1.7 + i) * 6, py - ph + q * ph * 2, w * 2, Math.max(1, ph * 0.045)); }
      g.restore();
      const P = palm(), tree = (x, y, s, fl, i) => { g.save(); g.translate(x, y); g.rotate(Math.sin(t * 0.8 + i) * 0.018); g.scale(fl ? -s : s, s); g.drawImage(P, -120, -396); g.restore(); };
      const s = m / 900; tree(sx - pw * 0.98, py + ph * 0.25, s * 1.05, false, 0); tree(sx - pw * 1.16, py + ph * 0.7, s * 0.78, true, 1); tree(sx + pw * 1.0, py + ph * 0.35, s * 1.15, true, 2); tree(sx + pw * 0.86, py - ph * 0.35, s * 0.66, false, 3);
    },
    worldfall(g, W, H, t) {
      const A = G.eclipseArt; if (!A) return;
      const m = Math.min(W, H), { L, hit, n } = touch(t), sink = 0.5 - 0.5 * Math.cos(t * 0.35);
      let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(30,6,58,.86)'); gr.addColorStop(0.5, 'rgba(96,24,120,.55)'); gr.addColorStop(1, 'rgba(255,96,40,.34)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // the other world, far too close
      const R = Math.max(W * 0.34, m * 0.56), wx = W * 0.5 + Math.sin(t * 0.11) * W * 0.02, wy = -R * (0.42 - sink * 0.1) + hit * m * 0.012;
      g.save(); g.globalCompositeOperation = 'lighter'; glow(g, wx, wy, R * 1.7, 'rgba(200,100,255,A)', 0.45 + hit * 0.25); g.restore();
      g.save(); g.translate(wx, wy); g.rotate(3.87 + Math.sin(t * 0.05) * 0.2); g.drawImage(A.world(1), -R, -R, R * 2, R * 2); g.restore();
      // where it presses on our sky: a burning rim
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const [w, c] of [[m * 0.03, `rgba(255,110,60,${0.12 + hit * 0.25})`], [m * 0.01, `rgba(255,190,130,${0.35 + hit * 0.4})`], [m * 0.003, 'rgba(255,248,225,.9)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(wx, wy, R, 0.12, Math.PI - 0.12); g.stroke(); }
      // the sky splits from the point of contact
      const x0 = wx, y0 = wy + R;
      for (let k = 0; k < 7; k++) {
        const grow = Math.min(1, L * 2.2), a0 = 0.2 + k / 6 * (Math.PI - 0.4); let a = a0, x = x0 + Math.cos(a0) * R * 0.35, y = wy + Math.sqrt(Math.max(0, R * R - (x - wx) ** 2)); const p = [[x, y]];
        for (let s = 0; s < 12 * grow; s++) { a = a0 + (h1(n * 31 + k * 13 + s) - 0.5) * 1.5; x += Math.cos(a) * m * 0.045; y += Math.sin(a) * m * 0.045; p.push([x, y]); }
        for (const [w, c] of [[7, `rgba(210,90,255,${0.3 * hit + 0.05})`], [1.6, `rgba(255,240,255,${0.8 * hit + 0.1})`]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); }
      }
      for (let i = 0; i < 2; i++) { const q = (L - i * 0.35) / 2.2; if (q > 0 && q < 1) { g.strokeStyle = `rgba(255,220,190,${(1 - q) * 0.5})`; g.lineWidth = m * 0.02 * (1 - q) + 1; g.beginPath(); g.ellipse(x0, y0, q * W * 0.75, q * m * 0.3, 0, 0, TAU); g.stroke(); } }
      g.restore();
      // its city hangs over ours
      const C = city(), cw = Math.max(W * 1.08, m * 1.5), ch = cw * 420 / 1600; g.save(); g.translate(W / 2 + Math.sin(t * 34) * hit * 3, -ch * (0.12 - sink * 0.1)); g.scale(-1, -1); g.globalAlpha *= 0.94; g.drawImage(C, -cw / 2, -ch, cw, ch); g.restore();
    },
  });
  const FRONT = {
    oasis(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) { const k = fr(h1(i) + t * (0.02 + h1(i + 7) * 0.03)), x = fr(h1(i + 20) + t * 0.012) * W, y = H * (1 - k), s = 1 + h1(i + 40) * 2.2; g.fillStyle = `rgba(255,214,140,${Math.sin(k * Math.PI) * 0.6})`; g.fillRect(x + Math.sin(t + i) * 12, y, s, s); }
      g.restore();
    },
    worldfall(g, W, H, t) {
      const { hit } = touch(t), m = Math.min(W, H);
      // everything loose here is falling up
      for (let i = 0; i < 48; i++) {
        const a = h1(i), k = fr(h1(i + 60) + t * (0.03 + a * 0.07)), s = m * (0.003 + a * a * 0.014); g.save(); g.globalAlpha *= Math.sin(k * Math.PI);
        g.translate(h1(i + 120) * W, H * (1.05 - k * 1.1)); g.rotate(t * (a - 0.5) * 3 + i); g.fillStyle = ['#2a1238', '#54246e', '#ff9a5a', '#d890ff'][i % 4]; g.beginPath(); g.moveTo(-s, -s * 0.5); g.lineTo(s * 0.7, -s); g.lineTo(s, s * 0.7); g.lineTo(-s * 0.4, s); g.fill(); g.restore();
      }
      if (hit > 0.05) { g.fillStyle = `rgba(255,210,235,${hit * 0.13})`; g.fillRect(0, 0, W, H); }
    },
    rain(g, W, H, t) { streaks(g, W, H, t, 90, 'rgba(170,215,255,.35)', 22, 1.75, 1.3, 1.2); },
    lightning(g, W, H, t) {
      streaks(g, W, H, t, 110, 'rgba(170,190,255,.3)', 26, 1.8, 1.6, 1.2);
      const now = performance.now();
      if (now > boltAt + 2600 + fr(boltSeed * 0.618) * 4000) { boltAt = now; boltSeed++; G.audio && G.audio.noise && G.audio.noise({ d: 0.9, v: 0.18, f: 700, q: 0.3 }); }
      const k = (now - boltAt) / 1000;
      if (k < 0.35) {
        const a = (1 - k / 0.35);
        g.fillStyle = `rgba(210,220,255,${0.35 * a * a * G.flashMul()})`; g.fillRect(0, 0, W, H);
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(230,240,255,${a})`; g.lineWidth = 2.5; g.shadowColor = '#bcd0ff'; g.shadowBlur = 16;
        let x = W * (0.15 + fr(boltSeed * 0.381) * 0.7), y = 0; g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 16; s++) { x += (fr(Math.sin(boltSeed * 99 + s) * 999) - 0.5) * 50; y += H * 0.045; g.lineTo(x, y); }
        g.stroke(); g.restore();
      }
    },
    meteor(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) {
        const k = fr(t * (0.35 + (i % 3) * 0.1) + i * 0.29); if (k > 0.45) continue;
        const q = k / 0.45, x0 = W * (0.2 + fr(i * 0.7) * 0.9), y0 = -40, x = x0 - q * W * 0.7, y = y0 + q * H * 0.6;
        const gr = g.createLinearGradient(x, y, x + 120, y - 100); gr.addColorStop(0, `rgba(255,240,200,${1 - q})`); gr.addColorStop(1, 'rgba(255,200,120,0)');
        g.strokeStyle = gr; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 120, y - 100); g.stroke();
        g.fillStyle = `rgba(255,255,230,${1 - q})`; g.beginPath(); g.arc(x, y, 2.5, 0, TAU); g.fill();
      }
      g.restore();
    },
    acid(g, W, H, t) { streaks(g, W, H, t, 80, 'rgba(160,255,60,.4)', 18, 1.72, 1.1, 1.5); },
    radio(g, W, H, t) {
      streaks(g, W, H, t, 60, 'rgba(220,255,60,.35)', 14, 1.75, 1.0, 1.4);
      for (let i = 0; i < 30; i++) { const tw = fr(t * 3 + i * 0.37) < 0.1; if (tw) { g.fillStyle = 'rgba(230,255,90,.8)'; g.fillRect(fr(i * 0.618 + t * 0.1) * W, fr(i * 0.381 + t * 0.07) * H, 2, 2); } }
    },
    sandstorm(g, W, H, t) {
      g.strokeStyle = 'rgba(240,200,130,.28)'; g.lineWidth = 1.2; g.beginPath();
      for (let i = 0; i < 90; i++) { const y = fr(i * 0.381) * H, x = fr(t * (0.5 + (i % 5) * 0.12) + i * 0.618) * (W + 200) - 100, l = 30 + (i % 4) * 25; g.moveTo(x, y); g.lineTo(x - l, y + 4); }
      g.stroke();
    },
    eruption(g, W, H, t) {
      for (let i = 0; i < 60; i++) {
        const up = i % 2, k = fr(t * (0.08 + (i % 5) * 0.03) + i * 0.618), x = fr(i * 0.381) * W + Math.sin(t + i) * 10, y = up ? H - k * H : k * H;
        g.fillStyle = up ? `rgba(255,${120 + (i % 4) * 30},40,${0.7 * (1 - k)})` : 'rgba(80,70,70,.45)';
        g.fillRect(x, y, up ? 2 : 2.5, up ? 2 : 2.5);
      }
    },
    starflux(g, W, H, t) { g.fillStyle = '#dbe6ff'; for (let i = 0; i < 40; i++) { const k = fr(t * 0.6 + i * 0.618); g.globalAlpha = 1 - k; g.fillRect(fr(i * 0.381) * W + k * 80, fr(i * 0.77) * H - k * 40, 2, 2); } g.globalAlpha = 1; },
    voidstorm(g, W, H, t) {
      if (fr(t * 0.7) < 0.06) { g.fillStyle = 'rgba(200,90,255,.08)'; g.fillRect(0, fr(t * 13) * H, W, 20 + fr(t * 7) * 40); }
    },
    breeze(g, W, H, t) { g.strokeStyle = 'rgba(220,255,240,.18)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 14; i++) { const x = fr(t * 0.15 + i * 0.37) * (W + 300) - 150, y = fr(i * 0.618) * H; g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 10, x + 90, y); } g.stroke(); },
    fog(g, W, H, t) { mistBands(g, W, H, t * 1.3, '215,222,235', 0.08, 3); },
    drizzle(g, W, H, t) { streaks(g, W, H, t, 60, 'rgba(180,220,255,.25)', 10, 1.68, 0.9, 1); },
    petals(g, W, H, t) {
      drift(g, W, H, t, 26, 0.05, 40, (x, y, i) => { g.save(); g.translate(x, y); g.rotate(t * (1 + (i % 3)) + i); g.fillStyle = `rgba(255,${160 + (i % 4) * 15},${200 + (i % 3) * 15},.8)`; g.beginPath(); g.ellipse(0, 0, 5, 2.6, 0, 0, TAU); g.fill(); g.restore(); });
    },
    snow(g, W, H, t) { g.fillStyle = 'rgba(255,255,255,.85)'; drift(g, W, H, t, 70, 0.04, 20, (x, y, i) => { g.globalAlpha = 0.4 + 0.6 * fr(i * 0.77); g.beginPath(); g.arc(x, y, 1 + (i % 3) * 0.8, 0, TAU); g.fill(); }); g.globalAlpha = 1; },
    starry(g, W, H, t) {
      const k = fr(t * 0.09); if (k > 0.12) return;
      const q = k / 0.12, x = W * (0.8 - q * 0.6), y = H * (0.05 + q * 0.25);
      g.strokeStyle = `rgba(255,250,220,${1 - q})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 70, y - 28); g.stroke();
    },
    fireflies(g, W, H, t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 28; i++) { const x = fr(i * 0.618) * W + Math.sin(t * 0.5 + i * 3) * 40, y = H * 0.35 + fr(i * 0.381) * H * 0.6 + Math.cos(t * 0.6 + i) * 30, b = Math.max(0, Math.sin(t * 1.6 + i * 2.3)); glow(g, x, y, 12, 'rgba(200,255,140,A)', 0.6 * b); }
      g.restore();
    },
    damp(g, W, H, t) { g.fillStyle = 'rgba(160,210,230,.6)'; for (let i = 0; i < 16; i++) { const k = fr(t * 0.3 + i * 0.37); g.globalAlpha = 1 - k; g.fillRect(fr(i * 0.618) * W, k * H, 1.5, 4); } g.globalAlpha = 1; },
    geothermal(g, W, H, t) { drift(g, W, H, -t, 30, 0.05, 25, (x, y, i) => { g.fillStyle = `rgba(255,${140 + (i % 4) * 20},60,${0.5})`; g.fillRect(x, H - y, 2, 2); }); },
    resonance(g, W, H, t) { for (let i = 0; i < 24; i++) { const tw = Math.pow(Math.max(0, Math.sin(t * 2.2 + i * 1.9)), 8); if (tw < 0.05) continue; const x = fr(i * 0.618) * W, y = fr(i * 0.381) * H; g.fillStyle = `rgba(180,250,255,${tw})`; g.fillRect(x - 3, y, 7, 1); g.fillRect(x, y - 3, 1, 7); } },
    rockfall(g, W, H, t) {
      for (let i = 0; i < 10; i++) { const k = fr(t * (0.25 + (i % 3) * 0.1) + i * 0.37), x = fr(i * 0.618) * W, y = k * k * (H + 40) - 20; g.fillStyle = 'rgba(120,100,80,.8)'; g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(160,140,120,.35)'; drift(g, W, H, t, 30, 0.08, 10, (x, y) => g.fillRect(x, y, 1.5, 1.5));
    },
    glowworms(g, W, H, t) { g.fillStyle = 'rgba(140,255,215,.5)'; drift(g, W, H, -t, 14, 0.02, 30, (x, y) => g.fillRect(x, H - y, 1.6, 1.6)); },
    echoes(g, W, H, t) { if (fr(t * 0.25) < 0.05) { g.fillStyle = 'rgba(180,160,255,.06)'; g.fillRect(0, 0, W, H); } },
    gravity(g, W, H, t) {
      g.fillStyle = 'rgba(160,170,255,.6)';
      for (let i = 0; i < 40; i++) { const a = i * 2.39 + t * (0.2 + (i % 5) * 0.05), r = fr(i * 0.618 - t * 0.03) * Math.max(W, H) * 0.7; g.fillRect(W / 2 + Math.cos(a) * r, H * 0.48 + Math.sin(a) * r * 0.5, 1.6, 1.6); }
    },
    stasis(g, W, H, t) { g.fillStyle = 'rgba(170,255,240,.55)'; for (let i = 0; i < 40; i++) { const x = fr(i * 0.618) * W + Math.sin(t * 0.05 + i) * 4, y = fr(i * 0.381) * H + Math.cos(t * 0.05 + i) * 4; g.fillRect(x, y, 1.5, 1.5); } },
    starwind(g, W, H, t) { streaks(g, W, H, t, 40, 'rgba(210,200,255,.3)', 40, 0.4, 0.5, 1); },
  };
  function paint(which, g, W, H, t) {
    if (G.config.viewer || !G.state) return;
    const fxL = G.opt('fx');                       // 설정 - 이펙트: mid drops the front layer (rain, snow...), low draws no sky at all
    if (fxL === 'low' || (fxL === 'mid' && which === 'front')) return;
    const w = current(), tbl = which === 'back' ? BACK : FRONT;
    const k = prev ? Math.min(1, (performance.now() - fadeT) / 2500) : 1;
    if (prev && k < 1 && tbl[prev]) { g.save(); g.globalAlpha = 1 - k; tbl[prev](g, W, H, t); g.restore(); }
    if (k >= 1) prev = null;
    if (tbl[w.id]) { g.save(); g.globalAlpha = k; tbl[w.id](g, W, H, t); g.restore(); }
  }

  /* ---------------- mutation overlays on the cutscene ---------------- */
  function mutOverlay(g, e, m, time) {
    if (G.opt('fx') === 'low') return;
    const { W, H, cx, cy, u } = e, t = time / 1000, k = Math.min(1, Math.max(0, time / 1200));
    g.save(); g.globalAlpha = k;
    switch (m.id) {
      case 'bolt': {
        g.globalCompositeOperation = 'lighter';
        const n = Math.floor(t * 3);
        for (let b = 0; b < 2; b++) {
          const ph = fr(t * 3) , a = (1 - ph);
          if (ph > 0.4) continue;
          g.strokeStyle = `rgba(255,240,120,${a})`; g.lineWidth = u * 0.5; g.shadowColor = '#ffe84a'; g.shadowBlur = u * 3;
          let x = W * fr((n + b) * 0.618), y = 0; g.beginPath(); g.moveTo(x, y);
          for (let s = 0; s < 14; s++) { x += (fr(Math.sin((n + b) * 91 + s) * 999) - 0.5) * u * 10; y += H / 14; g.lineTo(x, y); }
          g.stroke();
        }
        const eg = g.createRadialGradient(cx, H / 2, Math.min(W, H) * 0.35, cx, H / 2, e.R); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, `rgba(255,230,60,${0.18 + 0.1 * Math.sin(t * 20)})`);
        g.shadowBlur = 0; g.fillStyle = eg; g.fillRect(0, 0, W, H);
        break;
      }
      case 'rainbow': {
        g.globalCompositeOperation = 'hue'; g.globalAlpha = 0.35 * k; g.fillStyle = `hsl(${(t * 90) % 360},100%,50%)`; g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 * k;
        for (let i = 0; i < 7; i++) { g.strokeStyle = `hsl(${(i * 51 + t * 60) % 360},100%,60%)`; g.lineWidth = u * 0.7; g.beginPath(); g.arc(cx, cy, Math.min(W, H) * (0.36 + i * 0.022), 0, TAU); g.stroke(); }
        break;
      }
      case 'meteor': FRONT.meteor(g, W, H, t * 1.6); break;
      case 'tide': {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) { const r = fr(t * 0.4 + i / 4) * e.R; g.strokeStyle = `rgba(90,200,255,${0.35 * (1 - r / e.R)})`; g.lineWidth = u * 0.5; g.beginPath(); g.ellipse(cx, cy, r, r * 0.8, 0, 0, TAU); g.stroke(); }
        break;
      }
      case 'shadow': {
        const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.2, cx, cy, e.R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(40,10,60,${0.7 + 0.1 * Math.sin(t * 2)})`);
        g.fillStyle = vg; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(150,120,210,.08)';
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.4, d = Math.min(W, H) * (0.3 + 0.06 * Math.sin(t + i)); g.beginPath(); g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, u * 8, u * 3, a, 0, TAU); g.fill(); }
        break;
      }
      case 'giant': {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) { const r = fr(t * 0.35 + i / 3) * e.R * 1.2; g.strokeStyle = `rgba(255,180,90,${0.5 * (1 - r / (e.R * 1.2))})`; g.lineWidth = u * 1.2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
        break;
      }
      case 'solar': case 'lunar': {
        g.globalCompositeOperation = 'lighter'; g.translate(cx, cy); g.rotate(t * 0.15);
        const col = m.id === 'solar' ? '255,190,80' : '200,215,255';
        for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, l = e.R; g.fillStyle = `rgba(${col},.1)`; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.04) * l, Math.sin(a - 0.04) * l); g.lineTo(Math.cos(a + 0.04) * l, Math.sin(a + 0.04) * l); g.fill(); }
        break;
      }
      case 'acid': case 'irradiated': case 'dune': {
        const f = { acid: FRONT.acid, irradiated: FRONT.radio, dune: FRONT.sandstorm }[m.id]; f(g, W, H, t * 1.4);
        const col = { acid: '120,255,40', irradiated: '220,255,40', dune: '230,180,100' }[m.id];
        const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.25, cx, cy, e.R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(${col},.22)`);
        g.fillStyle = vg; g.fillRect(0, 0, W, H);
        break;
      }
      case 'volcanic': FRONT.eruption(g, W, H, t * 2); { const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.25, cx, cy, e.R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(255,70,20,${0.25 + 0.08 * Math.sin(t * 4)})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); } break;
      case 'void': case 'rift': {
        g.globalCompositeOperation = 'lighter';
        const col = m.id === 'void' ? '190,90,255' : '255,80,220';
        g.strokeStyle = `rgba(${col},.55)`; g.lineWidth = u * 0.35;
        for (let c = 0; c < 5; c++) { let x = cx, y = cy, a = c / 5 * TAU + t * 0.2; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 10; s++) { a += Math.sin(c * 5 + s * 2.3) * 0.5; x += Math.cos(a) * u * 5; y += Math.sin(a) * u * 5; g.lineTo(x, y); } g.stroke(); }
        if (fr(t * 1.3) < 0.08) { g.fillStyle = `rgba(${col},.12)`; g.fillRect(0, fr(t * 7) * H, W, u * 3); }
        break;
      }
      case 'nebula': {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 5; i++) { const x = cx + Math.cos(t * 0.3 + i * 1.3) * W * 0.3, y = cy + Math.sin(t * 0.25 + i * 2) * H * 0.2; glow(g, x, y, Math.min(W, H) * 0.4, `rgba(${[120, 200, 255, 180, 90][i]},${[140, 110, 150, 220, 200][i]},255,A)`, 0.12); }
        break;
      }
      case 'mist': mistBands(g, W, H, t * 2, '220,228,240', 0.14, 4); break;
      case 'frost': {
        const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.3, cx, cy, e.R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(200,235,255,.35)');
        g.fillStyle = vg; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(230,248,255,.5)'; g.lineWidth = u * 0.15;
        for (let c = 0; c < 8; c++) { const x0 = c % 2 ? 0 : W, y0 = fr(c * 0.37) * H; let x = x0, y = y0, a = c % 2 ? 0 : Math.PI; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 8; s++) { a += (fr(c * 7 + s * 0.61) - 0.5) * 1.2; x += Math.cos(a) * u * 3 * k; y += Math.sin(a) * u * 3 * k; g.lineTo(x, y); } g.stroke(); }
        FRONT.snow(g, W, H, t);
        break;
      }
      case 'bloom': FRONT.petals(g, W, H, t * 1.5); break;
      case 'ember': FRONT.geothermal(g, W, H, t * 2); { const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.3, cx, cy, e.R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(255,120,40,.2)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); } break;
      case 'glow': FRONT.fireflies(g, W, H, t * 1.4); break;
      case 'starlit': {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 30; i++) { const tw = Math.pow(Math.max(0, Math.sin(t * 2 + i * 1.7)), 5); const x = fr(i * 0.618) * W, y = fr(i * 0.381) * H, r = u * (1 + tw * 2); g.fillStyle = `rgba(255,245,200,${tw})`; g.fillRect(x - r, y - 0.5, r * 2, 1.2); g.fillRect(x - 0.5, y - r, 1.2, r * 2); }
        break;
      }
      case 'crystal': BACK.resonance(g, W, H, t * 2); FRONT.resonance(g, W, H, t * 1.5); break;
      case 'echo': {
        g.globalCompositeOperation = 'lighter';
        for (let i = 1; i <= 3; i++) { g.strokeStyle = `rgba(190,170,255,${0.3 / i})`; g.lineWidth = u * 0.3; const s = Math.min(W, H) * (0.28 + i * 0.07 + fr(t * 0.5) * 0.05); g.strokeRect(cx - s, cy - s, s * 2, s * 2); }
        break;
      }
      case 'gravity': BACK.gravity(g, W, H, t * 2); FRONT.gravity(g, W, H, t * 2); break;
      case 'stasis': {
        const vg = g.createRadialGradient(cx, cy, Math.min(W, H) * 0.3, cx, cy, e.R); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(120,255,230,.22)');
        g.fillStyle = vg; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(170,255,240,.4)'; g.lineWidth = u * 0.25; g.beginPath(); g.arc(cx, cy, Math.min(W, H) * 0.42, -Math.PI / 2, -Math.PI / 2 + TAU * fr(t * 0.2)); g.stroke();
        break;
      }
    }
    g.restore();
  }
  // "거대한" draws the whole film bigger - applied as a transform around the scene
  const mutScale = m => (m && m.id === 'giant' ? 1.28 : 1);

  /* ---------------- HUD chip + info popover (with dev controls locally) ---------------- */
  let chip = null, pop = null;
  function paintChip() {
    if (G.config.viewer || !chip) return;
    const w = current(), reg = region(G.state.zone), s = store()[reg.id];
    const left = s ? Math.max(0, (s.until - Date.now()) / 1000) : 0;
    const bossUp = w.boss && G.boss && G.boss.available && G.boss.available();
    chip.hidden = false; chip.style.setProperty('--wc', w.color);
    chip.classList.toggle('boss', !!bossUp);
    const bio = G.biome && G.biome.current();
    chip.classList.toggle('biome', !!bio); if (bio) chip.style.setProperty('--wc', bio.color);
    chip.innerHTML = bio ? `<b class="bioname">${bio.name}</b><em>${G.fmtTime(G.biome.left())}</em><i class="biowx">${G.icon(w.icon, 12)}${w.name}</i>`
      : `${G.icon(w.icon, 14)}<b>${w.name}</b><em>${bossUp ? '보스 출현!' : G.fmtTime(left)}</em>`;
  }
  function openPop() {
    const w = current(), reg = region(G.state.zone), s = store()[reg.id], m = w.mut && D.mutations[w.mut];
    const left = s ? Math.max(0, (s.until - Date.now()) / 1000) : 0;
    const table = (!isDay() && reg.night) ? reg.night : reg.day, tot = Object.values(table).reduce((a, b) => a + b, 0);
    const bossUp = w.boss && G.boss && G.boss.available && G.boss.available();
    pop.style.setProperty('--wc', w.color);
    pop.innerHTML = `<div class="wxh">${G.icon(w.icon, 22)}<div><small>${reg.id === 'surface' ? (isDay() ? '낮' : '밤') + ' · 지상' : reg.id === 'deep' ? '지하 깊은 곳' : '공허'}</small><b>${w.name}</b></div><em>${G.fmtTime(left)}</em><button class="wxinfo" data-wxinfo="1" aria-label="희귀 바이옴 안내">i</button></div>
      ${G.biome && G.biome.current() ? `<div class="bioactive" style="--bc:${G.biome.current().color}"><small>RARE BIOME</small><b>${G.biome.current().name}</b><em>${G.fmtTime(G.biome.left())}</em><span>${G.biome.current().fx}</span></div>` : ''}
      ${G.biome ? G.biome.infoHTML().replace('<div class="bioinfo">', '<div class="bioinfo" hidden>') : ''}
      <p>${w.desc}</p>
      ${m ? `<div class="wxm" style="--mc:${m.color}"><span>변이</span><b>${m.name}</b><i>1천만대 이상 · ${Math.round(m.chance * 100)}% · 보상 x${m.mul}</i></div>` : '<div class="wxm off"><span>변이</span><b>없음</b></div>'}
      ${bossUp ? '<button class="buy bevel wxboss" data-wxboss="1"><span>보스에 맞서기</span></button>' : ''}
      <div class="wxtable">${Object.keys(table).filter(k => table[k] > 0).map(k => `<span style="--c:${D.weathers[k].color}" class="${k === w.id ? 'on' : ''}">${D.weathers[k].name}<i>${(table[k] / tot * 100).toFixed(table[k] / tot < 0.01 ? 1 : 0)}%</i></span>`).join('')}</div>
      ${G.config.dev ? `<div class="wxdev"><small>DEV · 날씨 바꾸기</small><button data-bioset="glitch">▶ GLITCH</button><button data-bioset="heaven">▶ THE HEAVEN</button><button data-bioset="null">▶ NULL</button><button data-bioset="dream">▶ DREAM</button><button data-bioset="lucid">▶ LUCID DREAM</button><button data-bioset="nightmare">▶ NIGHTMARE</button>${Object.keys(table).map(k => `<button data-wxset="${k}">${D.weathers[k].name}</button>`).join('')}${reg.night ? Object.keys(reg.night).filter(k => !table[k]).map(k => `<button data-wxset="${k}">${D.weathers[k].name}</button>`).join('') : ''}</div>` : ''}`;
    pop.hidden = false; void pop.offsetWidth; pop.classList.add('show');
  }
  function closePop() { pop.classList.remove('show'); setTimeout(() => { if (!pop.classList.contains('show')) pop.hidden = true; }, 200); }

  G.weather = {
    current, region: () => region(G.state.zone), isDay, mul, rollMutation, mutOverlay, mutScale,
    drawBack: (g, W, H, t) => paint('back', g, W, H, t), drawFront: (g, W, H, t) => paint('front', g, W, H, t),
    left: () => { const s = store()[region(G.state.zone).id]; return s ? Math.max(0, (s.until - Date.now()) / 1000) : 0; },
    set: id => { const reg = region(G.state.zone); setWeather(reg.id, id); },
    instance: () => store()[region(G.state.zone).id],
  };

  G.on('ready', () => {
    if (G.config.viewer) return;
    chip = document.getElementById('wxChip'); pop = document.getElementById('wxPop');
    tick(); paintChip();
    setInterval(() => { tick(); paintChip(); }, 1000);
    chip.addEventListener('click', () => { G.audio.init(); G.audio.tab(); if (pop.classList.contains('show')) closePop(); else openPop(); });
    pop.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.wxinfo) { const box = pop.querySelector('.bioinfo'); if (box) box.hidden = !box.hidden; G.audio.tab(); return; }
      if (b.dataset.bioset) { G.biome.end(); G.biome.start(b.dataset.bioset); closePop(); paintChip(); return; }
      if (b.dataset.wxset) { G.weather.set(b.dataset.wxset); closePop(); paintChip(); }
      else if (b.dataset.wxboss) { closePop(); G.boss && G.boss.prompt(true); }
    });
    document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !chip.contains(e.target)) closePop(); });
  });
  G.on('zone', () => { tick(); paintChip(); });
  G.on('weather', paintChip);
})();
