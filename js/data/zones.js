/*
  MAP ZONES
  cost     : coins to unlock (0 = open from the start). Ignored if `unlock` is set (see below).
  coinMul  : multiplies every coin gain (clicks AND cutscene rewards) while you are here
  hue      : colour of the crystal / world (0-360)
  hp       : clicks needed to shatter one crystal (bonus coins on shatter)
  snd      : cracking-sound profile: stone | ore | glass | lava | void   (see js/core/audio.js)
  unlock   : if present, this zone opens on a CODEX milestone instead of coins - { type: 'divine', n: 3 }
             means "3+ distinct 1억+ (DIVINE) cutscenes found anywhere", { type: 'secret', n: 1 } means
             "1+ distinct SECRET-tier cutscene found anywhere" (each map has exactly one SECRET).
             See G.stats.meetsUnlock() in js/core/state.js. A badge appears on the 지도 tab once it's met.
  Every cutscene belongs to one zone (its `zone` index) and only appears while you are in that zone.
*/
G.data.zones = [
  { id: 'quarry', name: '지표 채석장', en: 'SURFACE QUARRY', cost: 0,     coinMul: 1,   hue: 268, hp: 20, snd: 'stone' },
  { id: 'vein',   name: '심층 광맥',   en: 'DEEP VEIN',      cost: 1e8,   coinMul: 3,   hue: 212, hp: 24, snd: 'ore' },
  { id: 'cavern', name: '수정 동굴',   en: 'CRYSTAL CAVERN', cost: 1.5e5, coinMul: 10,  hue: 172, hp: 28, snd: 'glass',
    unlock: { type: 'divine', n: 3, label: '1억대 이상 컷신 3종 발견' } },   // coins alone won't open this one - see below
  { id: 'core',   name: '용융 핵',     en: 'MOLTEN CORE',    cost: 6e6,   coinMul: 40,  hue: 18,  hp: 32, snd: 'lava',
    unlock: { type: 'combo', divine: 20, coins: 5e12, crystals: 1e6, label: '억대 광물 20종 발견 + 5T 코인 + 100만 블루 크리스탈' } },
  { id: 'void',   name: '공허의 균열', en: 'VOID RIFT',      cost: 3e8,   coinMul: 200, hue: 322, hp: 36, snd: 'void',
    unlock: { type: 'level1', label: 'LEVEL 1 완료',      // see js/level1.js - not a normal zone unlock
      // the way IN to LEVEL 1: pay all of this once, find one 10억+ mineral, then answer the question
      gate: { red: 1e4, coins: 4.5e13, blue: 1e5, yellow: 600, findOdds: 1e9 } } },
  /* 6th map: hand-mining only - the auto-miner still earns coins here, but never rolls a mineral (noAutoRoll) */
  { id: 'cosmos', name: '우주의 끝',   en: 'EDGE OF THE COSMOS', cost: 1e20, coinMul: 1000, hue: 228, hp: 40, snd: 'void', noAutoRoll: true,
    unlock: { type: 'combo', coins: 1e20, label: '100Qi 코인' } },
  /* 7th and 8th maps: each has its own rule (gimmick, js/deep.js) and its own scenery. `found` in a combo
     unlock = minerals of that map already in the codex. `note` is the line shown on the map card */
  { id: 'abyss',  name: '심연의 바다', en: 'THE ABYSSAL SEA', cost: 1e21, coinMul: 5000, hue: 190, hp: 44, snd: 'glass', noAutoRoll: true, gimmick: 'dive',
    note: '직접 캘수록 깊이 잠수 · 깊을수록 행운 최대 x3 · 멈추면 떠오름',
    unlock: { type: 'combo', coins: 1e21, found: { zone: 5, n: 8 }, label: '1Sx 코인' } },
  { id: 'graves', name: '신들의 무덤', en: 'GRAVE OF THE GODS', cost: 5e22, coinMul: 25000, hue: 42, hp: 48, snd: 'stone', noAutoRoll: true, gimmick: 'seals',
    note: '직접 캐서 봉인 7개 해제 · 신이 깨어나 15초간 행운 x10',
    unlock: { type: 'combo', coins: 5e22, found: { zone: 6, n: 8 }, label: '50Sx 코인' } },
];
