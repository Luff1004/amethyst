/* AMETHYST - save data, derived stats and player actions */
/* every player setting and its default (the 설정 panel, js/settings.js). Saves from before a setting
   existed simply pick up its default - settings are merged key by key on load. */
G.defaultSettings = () => ({
  // sound
  volume: 100, cutVolume: 100, sndMine: true, sndUi: true, bgMute: false,
  // screen
  shake: 1, lessFlash: false, particles: 1, floatText: true, quality: 'high', numFmt: 'short',
  fx: 'high',                        // 이펙트: high / mid / low - how much screen effects (weather, particles, backdrop) to draw
  // cutscenes
  autoSkipSeen: false, minOdds: 0, bannerStyle: 'banner', bannerTime: 1, captions: true,
  // convenience
  boxSpin: true, boxMulti: 1, pkgConfirm: true, wakeLock: false, vibrate: false, offlineAuto: false,
  upgMulti: 1,                       // 강화 tab: how many levels one tap buys (1 / 10 / 'max')
  drinkN: 1,                         // 크리스탈 tab: how many of a crystal one 마시기 drinks (typed by the player)
});
/* 설정 - 이펙트: one dial for everything decorative (particle budget, weather layers, backdrop motion) */
G.fxK = () => ({ high: 1, mid: 0.45, low: 0.15 })[G.opt('fx')] || 1;
G.opt = key => {
  const s = G.state && G.state.settings;
  return s && key in s ? s[key] : G.defaultSettings()[key];
};
(() => {
  const KEY = 'amethyst_save_v1';
  const fresh = () => ({
    v: 1, coins: 0, total: 0, clicks: 0, shatters: 0,
    zone: 0, maxZone: 0,
    upg: {}, buffs: {}, codex: {}, muted: false,
    crystals: 0, potions: {}, armed: {}, autoOn: true,
    mats: {}, cauldron: {},          // resources gathered from the skies, and what's already in the cauldron per recipe (js/inventory.js)
    charms: {}, charmUntil: {}, autoCraft: {},   // luck charms held / running until (ms), and which recipes 자동 추가 is on for
    spirit: null,                    // 정령: eggs, the nest, spirits owned and following (js/spirits.js fills it in)
    star: null,                      // 별 압축: hits gathered, stars waiting, the one being pressed (js/star.js fills it in)
    gate: null,                      // THE HEAVEN's gates and NULL's empty rolls so far (js/biome.js)
    items: {},                       // 아이템 held: biome keys, sky calls, the hourglass (js/data/materials.js G.data.items)
    gear: { owned: {}, equipped: null, forge: null },   // gauntlets: held, worn, and the one on the forge { id, end, dur }
    dreamNight: '',                  // the night (local date) DREAM last opened - once a night, 00:00~03:00 (js/biome.js)
    yellow: 0, red: 0,               // YELLOW crystals (drop from hand-mining, 3rd map on) and RED (crafted, 4th map on)
    ybuff: { luck: 0, coin: 0 },     // 옐로우 상점 buffs: timestamps they last until
    mutTickets: 0,                   // 옐로우 상점 - 변이 확정권 waiting to be used
    biome: null,                     // the rare biome in effect { id, until, t0 } (js/biome.js)
    eggCoin: false,                  // the old coin-counter easter egg (75 quick taps) - retired, kept so old saves stay as they were
    eggCode: false,                  // the secret code typed into 코드 불러오기 - paid out once per save
    ach: { run8: 0, best8: 0 },      // achievement themes: current / best run of 1억+ finds in a row
    lab: { n: 0, run: null },        // 연구소: cubes finished along the path, and the one researching now { end, dur }
    stats: { playMs: 0, boxes: 0, drunk: 0, since: Date.now() },   // 설정 - 통계 (counted from the update that added them)
    tutorialDone: false, tutorialStep: 0, tutorialPotionGiven: false, eventRedeemed: {},
    /* monthly event packages (js/data/events.js): free box openings, limited foods waiting to be
       eaten, permanent foods already eaten, and how many of each package were bought */
    tickets: {}, foodInv: {}, perm: {}, pkgBought: {},
    lastSeen: 0,                     // when the game was last saved - offline mining (js/offline.js)
    theme: 'amethyst', themesOwned: { amethyst: true },   // 설정 - 테마 (js/data/themes.js)
    codexSeen: null,                 // minerals already looked at in the codex (anything found but not in here shows NEW)
    wx: {},                          // each region's current weather {id, until} (js/weather.js)
    bossKills: {},                   // bosses beaten, by id (js/boss.js)
    bossDue: {},                     // a boss a film has let loose and that is still not beaten, by id (js/eclipse.js)
    settings: G.defaultSettings(),
    /* LEVEL 1 - the secret ARG-ish sequence gating the real 5th map (js/level1.js).
       gauge: 0..1 progress this run through the crystal-crack ending (resets each playthrough).
       endingSeen: finished the crack -> eye -> captions -> credits sequence at least once.
       crystalGone: the MAIN crystal is missing (set true right when the ending finishes; the
                    codex tab becomes a jumpscare trigger while this is true and !restored).
       restored: the player has clicked "자수정 회복하기" after the jumpscare - the real void
                 rift map (zone 4) is unlocked for good from this point on. */
    level1: { gauge: 0, endingSeen: false, crystalGone: false, restored: false },
  });

  G.state = fresh();

  /* SAVE SAFETY
     - nothing is ever written until the save has actually been read (`loaded`): if any script dies
       before G.load() runs, the blank starting state must never overwrite a real save.
     - a save that can't be parsed is left untouched (and not overwritten) instead of being replaced.
     - BAK_KEY keeps a copy of the most-progressed save ever seen on this device (by lifetime coins),
       restorable from 설정 - 데이터. */
  const BAK_KEY = 'amethyst_save_v1_backup';
  let loaded = false;
  const progressOf = st => (st && typeof st.total === 'number' ? st.total : 0) + (st && st.codex ? Object.keys(st.codex).length : 0);
  function keepBackup(raw) {
    try {
      const cur = JSON.parse(raw), bakRaw = localStorage.getItem(BAK_KEY), bak = bakRaw ? JSON.parse(bakRaw) : null;
      if (!bak || progressOf(cur) >= progressOf(bak)) localStorage.setItem(BAK_KEY, raw);
    } catch (e) {}
  }
  G.load = () => {
    if (G.config.viewer) { Object.assign(G.state, { tutorialDone: true, autoOn: false }); G.audio.setMuted(false); return; }
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return; }          // storage blocked - play without saving
    try {
      if (raw) { G.state = Object.assign(fresh(), JSON.parse(raw)); G.state.settings = Object.assign(G.defaultSettings(), G.state.settings); }
    } catch (e) { G.state = fresh(); return; }                             // unreadable save: keep it on disk, don't overwrite it
    try {
      if (!G.state.armed || typeof G.state.armed !== 'object') G.state.armed = {};   // older saves had a single id string
      // saves from before the NEW badge: everything already found counts as seen
      if (!G.state.codexSeen) { G.state.codexSeen = {}; for (const id in G.state.codex) if (G.state.codex[id] && G.state.codex[id].n > 0) G.state.codexSeen[id] = 1; }
    } catch (e) {}
    if (raw) keepBackup(raw);
    // saves that finished LEVEL 1 before the map unlocked itself on restore: open it now (only ever raises maxZone)
    try { const gate = G.data.zones.findIndex(z => z.unlock && z.unlock.type === 'level1'); if (G.state.level1 && G.state.level1.restored && gate >= 0 && G.state.maxZone < gate) G.state.maxZone = gate; } catch (e) {}
    loaded = true;
    G.audio.setMuted(G.state.muted);
  };
  G.backupInfo = () => { try { const b = JSON.parse(localStorage.getItem(BAK_KEY)); return b ? { at: b.lastSeen, total: b.total, codex: Object.keys(b.codex || {}).length } : null; } catch (e) { return null; } };
  G.restoreBackup = () => { try { const raw = localStorage.getItem(BAK_KEY); return raw ? G.act.importSave(btoa(unescape(encodeURIComponent(raw)))) : false; } catch (e) { return false; } };
  /* local dev (js/config.js dev, localhost only): coins and crystals are effectively unlimited -
     anything spent is topped straight back up, so every shop/package/box can be tested freely */
  const devTopUp = () => {
    if (!G.config.dev) return;
    if (!(G.state.coins >= 1e20)) G.state.coins = 1e21;
    if (!(G.state.crystals >= 1e14)) G.state.crystals = 1e15;
    if (!(G.state.yellow >= 1e6)) G.state.yellow = 1e7;
    if (!(G.state.red >= 1e5)) G.state.red = 1e6;
  };
  G.on('change', devTopUp);
  const load0 = G.load;
  G.load = () => { load0(); devTopUp(); };
  G.save = () => {
    if (G.config.viewer || !loaded) return;
    G.state.lastSeen = Date.now();
    try { const raw = JSON.stringify(G.state); localStorage.setItem(KEY, raw); if (++saveN % 60 === 1) keepBackup(raw); } catch (e) {}
  };
  let saveN = 0;
  G.reset = () => { G.state = fresh(); loaded = true; G.save(); G.emit('change'); };

  const now = () => Date.now();
  const upg = id => G.data.upgrades.find(u => u.id === id);
  const lv = id => G.state.upg[id] || 0;

  G.stats = {
    zone: () => G.data.zones[G.state.zone],
    level: lv,
    val: id => upg(id).value(lv(id)),
    coinMul() { return this.val('value') * this.zone().coinMul * this.permCoinMul() * (G.weather ? G.weather.mul('coin') : 1) * (this.ybuffLeft('coin') > 0 ? 2 : 1) * (G.biome ? G.biome.mul('coin') : 1) * (1 + this.lab('coin')) * (1 + this.spirit('coin')); },
    /* what the 정령 following you add up to (js/spirits.js) */
    spirit(k) { return G.spirit ? G.spirit.bonus(k) : 0; },
    ybuffLeft(k) { const b = G.state.ybuff; return b ? Math.max(0, ((b[k] || 0) - now()) / 1000) : 0; },
    permCoinMul() { let m = 1; for (const f of G.data.foods) if (f.perm && G.state.perm[f.id]) m *= f.coinMul || 1; return m; },
    clickValue() { return this.val('power') * this.coinMul(); },
    critChance() { return this.val('crit'); },
    critMul() { return this.val('critMul'); },
    autoRate() { return this.val('auto') * (G.weather ? G.weather.mul('auto') : 1) * (1 + this.lab('auto')) * (1 + this.spirit('auto')); },
    /* 연구소 bonus for one research (per x level collected) */
    labN() { const L = G.state.lab; return (L && L.n) || 0; },
    lab(type) { const n = this.labN(), t = G.data.labTypes[type]; if (!n || !t) return 0; let c = 0; for (let i = 0; i < n; i++) if (G.data.lab[i].type === type) c++; return c * t.per; },
    labOpen() { return G.config.unlockCodex || G.state.maxZone >= 1; },
    labDur(i) { return G.data.lab[i].time * (1 - this.lab('speed')) * 60000; },
    foodLuck() {
      let s = 0;
      for (const f of G.data.foods) if (f.perm ? G.state.perm[f.id] : (G.state.buffs[f.id] || 0) > now()) s += f.bonus;
      return s;
    },
    luck() { return (1 + this.val('luck') + this.foodLuck()) * (G.weather ? G.weather.mul('luck') : 1) * (this.ybuffLeft('luck') > 0 ? 1.5 : 1) * (G.biome ? G.biome.mul('luck') : 1) * (1 + this.lab('luck')) * this.charmMul() * this.gauntletMul() * (1 + this.spirit('luck')); },
    /* the gauntlet being worn (js/data/materials.js) */
    gauntletMul() { const e = G.state && G.state.gear && G.state.gear.equipped, g = e && (G.data.gauntlets || []).find(x => x.id === e); return g ? g.mul : 1; },
    /* the strongest luck charm running (js/data/materials.js) */
    charmMul() { const u = (G.state && G.state.charmUntil) || {}, now = Date.now(); let m = 1; for (const c of G.data.charms || []) if ((u[c.id] || 0) > now) m = Math.max(m, c.mul); return m; },
    potion: id => G.data.potions.find(p => p.id === id),
    /* several crystals can be armed at once now - their luck stacks (adds up) for the next click */
    armedList() {
      const out = [];
      for (const id in G.state.armed) { const n = G.state.armed[id], pt = this.potion(id); if (n > 0 && pt) for (let i = 0; i < n; i++) out.push(pt); }
      return out;
    },
    armedCount() { return this.armedList().length; },
    /* stacked crystals: the strongest counts in full, each further one a bit less (x0.85 per step),
       so 20 of the same can't brute-force the rarest mineral - then 강화 - 크리스탈 증폭 on top.
       A red crystal only does anything on its own maps (minZone). */
    luckOf(list) {
      const ls = list.filter(p => !(p.minZone && G.state.zone < p.minZone)).map(p => p.luck || 0).sort((a, b) => b - a);
      let s = 0; ls.forEach((l, i) => { s += l * Math.pow(0.85, i); });
      return s * (1 + this.val('potency')) * (1 + this.lab('reson'));
    },
    armedLuck() { return this.luckOf(this.armedList()); },
    boxCost(b) { return Math.ceil(b.cost * (1 - this.val('discount'))); },
    /* the crystal tab (blue crystals) opens once any 1억+ mineral has been found */
    crystalsOpen() {
      if (G.config.unlockCodex) return true;
      for (const id in G.state.codex) { const rec = G.state.codex[id], d = G.cutscenes.byId[id]; if (rec && rec.n > 0 && d && !d.special && d.odds >= 1e8) return true; }
      return false;
    },
    yellowOpen() { return G.config.unlockCodex || G.state.maxZone >= 2; },     // 3rd map unlocked
    redOpen() { return G.config.unlockCodex || G.state.maxZone >= 3; },        // 4th map unlocked
    /* the crystal to represent with a single accent colour for the HUD/halo - a "guarantee"
       crystal (event rewards etc.) wins out over sorting by luck, since it has none */
    armedTop() {
      const list = this.armedList();
      return list.find(p => p.grantCut) || list.find(p => p.guarantee) || list.slice().sort((a, b) => (b.luck || 0) - (a.luck || 0))[0] || null;
    },
    /* chance to see at least one mineral of tier >= `tier` in the current zone on a click with this luck */
    chanceAtLeast(luck, tier, cap = 0.5) {
      let miss = 1, n = 0;
      for (const c of G.cutscenes.inZone(G.state.zone)) if (c.tierIdx >= tier) { miss *= 1 - Math.min(cap, luck / c.odds); n++; }
      return n ? 1 - miss : null;
    },
    buffLeft(id) { return Math.max(0, ((G.state.buffs[id] || 0) - now()) / 1000); },
    /* how many DISTINCT 1억+ (DIVINE tier and up) cutscenes you've ever discovered, across every map */
    divineFound() {
      let n = 0;
      for (const id in G.state.codex) { const rec = G.state.codex[id], d = G.cutscenes.byId[id]; if (rec && rec.n > 0 && d && d.tierIdx >= 6 && !d.special && !d.weather && !d.boss && !d.biome) n++; }
      return n;
    },
    /* how many DISTINCT SECRET-tier cutscenes (the one-per-map hidden mineral) you've ever found */
    secretFound() {
      let n = 0;
      for (const id in G.state.codex) { const rec = G.state.codex[id], d = G.cutscenes.byId[id]; if (rec && rec.n > 0 && d && G.isSecret(d) && !d.special && !d.weather && !d.boss && !d.biome) n++; }
      return n;
    },
    /* every SECRET-tier cutscene in the whole game found at least once - the gate for LEVEL 1.
       same review-mode bypass as the codex (js/config.js unlockCodex, auto-true on localhost) so
       LEVEL 1 - and ENDING 1 - is reachable locally without grinding out all 4 secrets first. */
    allSecretsFound() {
      if (G.config.unlockCodex) return true;
      // only maps BEFORE the LEVEL 1 zone count - that zone's own secret is unreachable until LEVEL 1 is done
      const gate = G.data.zones.findIndex(z => z.unlock && z.unlock.type === 'level1');
      const pre = G.cutscenes.list.filter(c => G.isSecret(c) && !c.special && !c.weather && !c.boss && !c.biome && (gate < 0 || c.zone < gate));
      return pre.length > 0 && pre.every(c => G.state.codex[c.id] && G.state.codex[c.id].n > 0);
    },
    /* the way into LEVEL 1 (replaces "every secret found"): crystals of all three colours + coins,
       one 10억+ find, then the question (js/ui.js). Paid once - keyPaid remembers it. */
    level1Gate() {
      const z = G.data.zones.find(x => x.unlock && x.unlock.type === 'level1'), q = z.unlock.gate, s = G.state;
      let found = false;
      for (const id in s.codex) { const r = s.codex[id], d = G.cutscenes.byId[id]; if (r && r.n > 0 && d && d.odds >= q.findOdds && !d.special && !d.biome) { found = true; break; } }
      const rows = [
        [s.red >= q.red, `레드 크리스탈 ${G.fmtInt(q.red)}개`, `${G.fmtInt(Math.min(s.red || 0, q.red))}/${G.fmtInt(q.red)}`],
        [s.coins >= q.coins, `코인 ${G.fmt(q.coins)}`, ''],
        [s.crystals >= q.blue, `블루 크리스탈 ${G.fmtInt(q.blue)}개`, ''],
        [s.yellow >= q.yellow, `옐로우 크리스탈 ${G.fmtInt(q.yellow)}개`, `${G.fmtInt(Math.min(s.yellow || 0, q.yellow))}/${G.fmtInt(q.yellow)}`],
        [found, '10억 이상 광물 1개 발견', ''],
      ];
      const paid = !!s.level1.keyPaid;
      return { rows, paid, met: paid || rows.every(r => r[0]), cost: q };
    },
    zoneFound: i => G.cutscenes.inZone(i).filter(c => (G.state.codex[c.id] || {}).n > 0).length,
    /* does the player currently satisfy a zone's `unlock` requirement? */
    meetsUnlock(req) {
      if (!req) return true;
      if (req.type === 'divine') return this.divineFound() >= req.n;
      if (req.type === 'secret') return this.secretFound() >= req.n;
      if (req.type === 'level1') return G.state.level1.restored;
      if (req.type === 'combo') return (!req.divine || this.divineFound() >= req.divine) && (!req.found || this.zoneFound(req.found.zone) >= req.found.n) && G.state.coins >= (req.coins || 0) && G.state.crystals >= (req.crystals || 0);
      return true;
    },
  };

  G.addCoins = n => { G.state.coins += n; G.state.total += n; };

  /* ---- actions (return true on success) ---- */
  G.act = {
    buyUpgrade(id, n = 1) {
      const u = upg(id);
      let bought = 0;
      while (bought < n) {
        const l = lv(id), c = u.cost(l);
        if (l >= u.max || G.state.coins < c) break;
        G.state.coins -= c; G.state.upg[id] = l + 1; bought++;
      }
      if (!bought) return 0;
      G.save(); G.emit('change'); return bought;
    },
    /* how many levels `mode` (1 / 10 / 'max') would buy right now, and what they cost together */
    upgradePlan(id, mode) {
      const u = upg(id), want = mode === 'max' ? Infinity : mode;
      let l = lv(id), n = 0, cost = 0;
      while (n < want && l < u.max && n < 5000) {
        const c = u.cost(l);
        if (mode === 'max' && cost + c > G.state.coins) break;
        cost += c; l++; n++;
      }
      return { n, cost };
    },
    buyFood(id) {
      const f = G.data.foods.find(x => x.id === id);
      if (G.state.coins < f.cost) return false;
      G.state.coins -= f.cost;
      const base = Math.max(now(), G.state.buffs[id] || 0);
      G.state.buffs[id] = base + f.duration * 1000;
      G.save(); G.emit('change'); return true;
    },
    /* coins -> crystals */
    exchange(n) {
      const cost = n * G.data.exchange.rate;
      if (n < 1 || G.state.coins < cost || !G.stats.crystalsOpen()) return false;
      G.state.coins -= cost; G.state.crystals += n;
      G.save(); G.emit('change'); return true;
    },
    exchangeMax() { return this.exchange(Math.floor(G.state.coins / G.data.exchange.rate)); },
    /* 1 box = 1 crystal item; which one is a weighted dice roll */
    openBox(id) {
      const b = G.data.boxes.find(x => x.id === id), t = G.state.tickets;
      if (!b) return null;
      if (t[id] > 0) { t[id]--; if (!t[id]) delete t[id]; }            // a free-open ticket goes first
      else if (G.state.crystals < G.stats.boxCost(b)) return null;
      else G.state.crystals -= G.stats.boxCost(b);
      const total = b.w.reduce((a, v) => a + v, 0);
      let r = Math.random() * total, idx = 0;
      for (let i = 0; i < b.w.length; i++) { r -= b.w[i]; if (r < 0) { idx = i; break; } }
      const pt = G.data.potions[idx];
      G.state.potions[pt.id] = (G.state.potions[pt.id] || 0) + 1;
      if (G.state.stats) G.state.stats.boxes++;
      G.save(); G.emit("change"); G.emit("box", { box: b, potion: pt, idx });
      return pt;
    },
    /* drink (arm) a crystal for the next manual click - several can be armed at once and their
       luck stacks; arming the same one again drinks another unit rather than replacing it */
    armPotion(id, n = 1) {
      const s = G.state, pt = G.stats.potion(id);
      if (!(s.potions[id] > 0)) return false;
      if (pt && pt.event && !G.event.isActive(pt.event)) return false;   // limited items only work in their month
      if (pt && pt.minZone && s.zone < pt.minZone) return 'zone';        // red crystals: 5th map and deeper only
      if (pt && (pt.grantCut || pt.guarantee)) n = 1;                    // one guarantee per click is all that can matter
      n = Math.max(1, Math.min(Math.floor(n) || 1, s.potions[id]));
      s.potions[id] -= n; s.armed[id] = (s.armed[id] || 0) + n;
      if (s.stats) s.stats.drunk += n;
      G.save(); G.emit('change'); return n;
    },
    /* 30 yellow + 70,000 blue -> 10 red, `times` batches at once */
    craftRed(times = 1) {
      const s = G.state, r = G.data.redRecipe;
      if (!G.stats.redOpen()) return 'locked';
      times = Math.max(1, Math.floor(times));
      times = Math.min(times, Math.floor(s.yellow / r.yellow), Math.floor(s.crystals / r.blue));
      if (times < 1) return 'poor';
      s.yellow -= r.yellow * times; s.crystals -= r.blue * times; s.red += r.out * times;
      G.save(); G.emit('change'); return times;
    },
    /* 옐로우 상점: a buff (adds time if already running) or a 변이 확정권 */
    buyYellow(id) {
      const s = G.state, it = G.data.yshop.find(x => x.id === id);
      if (!it || !G.stats.yellowOpen()) return 'locked';
      if (s.yellow < it.price) return 'poor';
      s.yellow -= it.price;
      if (it.min) { s.ybuff = s.ybuff || {}; s.ybuff[id] = Math.max(now(), s.ybuff[id] || 0) + it.min * 60000; }
      else s.mutTickets = (s.mutTickets || 0) + 1;
      G.save(); G.emit('change'); return 'ok';
    },
    /* 옐로우 상점 - 날씨 소환: any sky of the region you're standing in */
    summonWeather(id) {
      const s = G.state, reg = G.weather.region(), w = G.data.weathers[id];
      if (!w || !G.stats.yellowOpen() || !((reg.day && id in reg.day) || (reg.night && id in reg.night))) return 'locked';
      const price = G.data.ysummon.price[id] || G.data.ysummon.base;
      if (s.yellow < price) return 'poor';
      s.yellow -= price; G.weather.set(id);
      G.save(); G.emit('change'); return 'ok';
    },
    buyRedCrystal(id) {
      const s = G.state, pt = G.stats.potion(id);
      if (!pt || !pt.red || !G.stats.redOpen()) return 'locked';
      if (s.red < pt.red) return 'poor';
      s.red -= pt.red; s.potions[id] = (s.potions[id] || 0) + 1;
      G.save(); G.emit('change'); return 'ok';
    },
    /* put one armed unit back into the inventory */
    unarmPotion(id) {
      const s = G.state;
      if (!(s.armed[id] > 0)) return false;
      s.armed[id]--; if (!s.armed[id]) delete s.armed[id];
      s.potions[id] = (s.potions[id] || 0) + 1;
      G.save(); G.emit('change'); return 'off';
    },
    /* monthly event package (js/data/events.js): pay the sale price in crystals, receive every item.
       Only the package of the event that's running right now can be bought. */
    buyPackage(pkgId) {
      const ev = G.event.current(), pk = ev && ev.packages.find(p => p.id === pkgId), s = G.state;
      if (!pk) return 'closed';
      if ((s.pkgBought[pk.id] || 0) >= 1) return 'limit';                 // one of each package per player
      if (s.crystals < pk.sale) return 'poor';
      s.crystals -= pk.sale;
      for (const it of pk.items) {
        const bag = it.k === 'potion' ? s.potions : it.k === 'ticket' ? s.tickets : s.foodInv;
        bag[it.id] = (bag[it.id] || 0) + it.n;
      }
      s.pkgBought[pk.id] = (s.pkgBought[pk.id] || 0) + 1;
      G.save(); G.emit('change'); return 'ok';
    },
    /* eat a food from the inventory (event foods): timed ones stack time like shop food, a
       permanent one switches its effect on forever (a second one of the same kind does nothing) */
    eatFood(id) {
      const s = G.state, f = G.data.foods.find(x => x.id === id);
      if (!f || !(s.foodInv[id] > 0)) return 'none';
      if (f.perm && s.perm[id]) return 'already';
      s.foodInv[id]--; if (!s.foodInv[id]) delete s.foodInv[id];
      if (f.perm) s.perm[id] = true;
      else s.buffs[id] = Math.max(now(), s.buffs[id] || 0) + f.duration * 1000;
      G.save(); G.emit('change'); return f.perm ? 'perm' : 'ok';
    },
    /* 연구소: the path is walked one cube at a time - pay for the next one, wait, collect, repeat */
    labStart() {
      const s = G.state;
      if (!s.lab || s.lab.n == null) s.lab = { n: 0, run: null };     // older local shape
      const L = s.lab, r = G.data.lab[L.n];
      if (!G.stats.labOpen()) return 'locked';
      if (!r) return 'max';
      if (L.run) return 'running';
      if (s.coins < r.cost) return 'poor';
      s.coins -= r.cost;
      const dur = G.stats.labDur(L.n);
      L.run = { end: now() + dur, dur };
      G.save(); G.emit('change'); return 'ok';
    },
    labCollect() {
      const L = G.state.lab;
      if (!L || !L.run || L.run.end > now()) return false;
      L.run = null; L.n = (L.n || 0) + 1;
      G.save(); G.emit('change'); return true;
    },
    /* finish now for blue crystals - priced by the minutes left */
    labRush() {
      const s = G.state, L = s.lab;
      if (!L || !L.run) return 'none';
      const cost = Math.max(1, Math.ceil(Math.max(0, L.run.end - now()) / 60000)) * G.data.labRush.perMin;
      if (s.crystals < cost) return 'poor';
      s.crystals -= cost; L.run.end = now();
      return this.labCollect() ? 'ok' : 'none';
    },
    /* LEVEL 1's toll: taken once, after the question is answered */
    level1Pay() {
      const s = G.state, gt = G.stats.level1Gate();
      if (gt.paid) return true;
      if (!gt.met) return false;
      s.red -= gt.cost.red; s.coins -= gt.cost.coins; s.crystals -= gt.cost.blue; s.yellow -= gt.cost.yellow;
      s.level1.keyPaid = true;
      G.save(); G.emit('change'); return true;
    },
    /* LEVEL 1 (js/level1.js): one "?" and one gauge tick per click on its crystal */
    level1Click() {
      const l1 = G.state.level1;
      l1.gauge = Math.min(1, l1.gauge + 1 / 40);
      G.save();
      return l1.gauge;
    },
    /* the crack -> eye -> captions -> credits sequence just finished - the MAIN crystal vanishes */
    level1Finish() {
      const l1 = G.state.level1;
      l1.endingSeen = true; l1.crystalGone = true; l1.gauge = 0;
      G.save(); G.emit('change');
    },
    /* after the jumpscare: bring the main crystal back for good and unlock the real void rift map */
    level1Restore() {
      const l1 = G.state.level1;
      l1.crystalGone = false; l1.restored = true;
      const gate = G.data.zones.findIndex(z => z.unlock && z.unlock.type === 'level1');   // the void rift opens right here, for good
      if (gate >= 0) G.state.maxZone = Math.max(G.state.maxZone, gate);
      G.save(); G.emit('change');
    },
    toggleAuto() { G.state.autoOn = !G.state.autoOn; G.save(); G.emit('change'); return G.state.autoOn; },
    setSetting(key, val) { G.state.settings[key] = val; G.save(); G.emit('settings', key); G.emit('change'); },
    /* themes: buy once with crystals, then switch freely */
    buyTheme(id) {
      const t = G.data.themes.find(x => x.id === id), s = G.state;
      if (!t) return 'none';
      if (s.themesOwned[id]) return 'owned';
      if (t.unlock) return 'locked';               // achievement themes can't be bought
      if (s.crystals < t.price) return 'poor';
      s.crystals -= t.price; s.themesOwned[id] = true; s.theme = id;
      G.save(); G.emit('theme'); G.emit('change'); return 'ok';
    },
    setTheme(id) {
      if (!G.state.themesOwned[id]) return false;
      G.state.theme = id; G.save(); G.emit('theme'); G.emit('change'); return true;
    },
    resetSettings() { G.state.settings = G.defaultSettings(); G.save(); G.emit('settings', '*'); G.emit('change'); },
    /* tutorial: step forward, or finish. The practice potion is granted exactly once ever -
       replaying the tutorial from settings walks through it again but never re-grants it. */
    tutorialNext() {
      G.state.tutorialStep++;
      if (G.state.tutorialStep >= G.data.tutorialSteps.length) {
        G.state.tutorialDone = true;
        if (!G.state.tutorialPotionGiven) {
          G.state.tutorialPotionGiven = true;
          G.state.armed.tutorial = (G.state.armed.tutorial || 0) + 1;      // armed straight away - the crystal tab opens later
          G.emit('tutorialDone');
        } else {
          G.emit('tutorialReplayDone');
        }
      }
      G.save(); G.emit('change');
    },
    tutorialSkip() { G.state.tutorialDone = true; G.save(); G.emit('change'); },
    /* codex: stop watching a cutscene (the reward still arrives) / watch it again */
    toggleSkip(id) {
      const rec = G.state.codex[id] || (G.state.codex[id] = { n: 0, t: Date.now(), best: 0 });
      rec.skip = !rec.skip;
      G.save(); G.emit('change'); return rec.skip;
    },
    /* portable save code - survives clearing the browser's site data/localStorage (a plain
       "clear cache" alone does NOT touch localStorage, but "clear cookies and site data" does) */
    exportSave() { try { return btoa(unescape(encodeURIComponent(JSON.stringify(G.state)))); } catch (e) { return null; } },
    importSave(code) {
      try {
        const data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
        if (!data || typeof data !== 'object' || !('coins' in data)) return false;
        G.state = Object.assign(fresh(), data);
        G.state.settings = Object.assign(G.defaultSettings(), G.state.settings);
        if (!G.state.codexSeen) { G.state.codexSeen = {}; for (const id in G.state.codex) if (G.state.codex[id].n > 0) G.state.codexSeen[id] = 1; }
        if (!G.state.armed || typeof G.state.armed !== 'object') G.state.armed = {};
        loaded = true; G.save(); G.audio.setMuted(G.state.muted); G.emit('change'); return true;
      } catch (e) { return false; }
    },
    travel(i) {
      const z = G.data.zones[i];
      if (!z) return false;
      // review mode (js/config.js, auto-true on localhost): every zone is freely reachable, no
      // coin cost, no walking through zones in order, no unlock conditions
      if (G.config.unlockCodex) { G.state.maxZone = Math.max(G.state.maxZone, i); G.state.zone = i; G.save(); G.emit('change'); G.emit('zone'); return true; }
      if (i > G.state.maxZone) {
        if (i !== G.state.maxZone + 1) return false;
        if (z.unlock) {
          if (!G.stats.meetsUnlock(z.unlock)) return false;
          if (z.unlock.type === 'combo') { G.state.coins -= z.unlock.coins || 0; G.state.crystals -= z.unlock.crystals || 0; }   // the toll is paid on unlock
        }
        else { if (G.state.coins < z.cost) return false; G.state.coins -= z.cost; }
        G.state.maxZone = i;
      }
      G.state.zone = i;
      G.save(); G.emit('change'); G.emit('zone'); return true;
    },
  };

  setInterval(G.save, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });
  window.addEventListener('pagehide', G.save);
})();
