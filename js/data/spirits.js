/* AMETHYST - 정령 (AWAKENING): the living crystals that hatch out of ore eggs.
   Finding a mineral may leave an EGG behind (the rarer the mineral, the better the egg). An egg in the
   nest cracks as you mine by hand; which spirit is inside is rolled the moment it is laid there.

   odds   1 in N for a plain egg; a better egg multiplies the chance by its `q`
   rank   0..9 - picks colour, the hatching light and how grand the birth scene is
   egg/w  only out of that sealed egg, with weight w among its own (no odds, never from a plain egg)
   only   hatches only from an egg laid in the nest while one of these rare biomes is up
   fx     bonuses while it follows you (added together over the three, times the star multiplier):
          coin / luck / auto / yellow / mats (resource drop rate) / hatch (cracks eggs faster) */
G.data.spiritRanks = [
  { ko: '일반', en: 'COMMON',    color: '#b9c2dc' },
  { ko: '고급', en: 'UNCOMMON',  color: '#4fe0c4' },
  { ko: '희귀', en: 'RARE',      color: '#5aa8ff' },
  { ko: '영웅', en: 'EPIC',      color: '#b878ff' },
  { ko: '전설', en: 'LEGENDARY', color: '#ffb63d' },
  { ko: '신화', en: 'MYTHIC',    color: '#ff4f7b' },
  { ko: '시원', en: 'ORIGIN',    color: '#f3dcff' },
  { ko: '초월', en: 'TRANSCENDENT', color: '#c8ff5a' },
  { ko: 'DREAMCORE', en: 'DREAMCORE', color: '#ffc4ee' },
  { ko: '금단', en: 'FORBIDDEN', color: '#ff4326' },
];

G.data.spirits = [
  { id: 'pebble',    name: '흑석 파수꾼', en: 'OBSIDIAN WARDEN', odds: 2,     rank: 0, hue: 262, fx: { coin: 0.10 },
    say: '무너진 갱도를 홀로 지킨다. 지나간 자는 아직 없다.' },
  { id: 'dewdrop',   name: '수류룡', en: 'STREAM SERPENT', odds: 4,     rank: 0, hue: 192, fx: { luck: 0.05 },
    say: '물 한 줄기가 천 년 동안 바위를 갈랐다. 이제는 이빨이 있다.' },
  { id: 'cinder',    name: '잿불 해골', en: 'EMBER SKULL', odds: 8,     rank: 0, hue: 18,  fx: { coin: 0.18 },
    say: '꺼진 적이 없다. 태울 것이 남아 있는 한.' },
  { id: 'mossling',  name: '숲의 군주', en: 'STAG LORD', odds: 20,    rank: 1, hue: 128, fx: { mats: 0.15 },
    say: '뿔에 돋은 것은 가지가 아니다. 그가 이긴 싸움의 수다.' },
  { id: 'frostling', name: '서리 구미호', en: 'NINE-TAILED FROST', odds: 60,    rank: 1, hue: 200, fx: { luck: 0.12 },
    say: '아홉 꼬리는 아홉 자루의 검이다. 여덟 번째까지 본 자는 없다.' },
  { id: 'voltling',  name: '뇌전 맹금', en: 'STORM RAPTOR', odds: 200,   rank: 2, hue: 52,  fx: { auto: 0.20 },
    say: '빛이 보였다면 이미 늦었다. 천둥은 그 뒤에 온다.' },
  { id: 'echobat',   name: '심연의 박쥐', en: 'ABYSS BAT', odds: 700,   rank: 2, hue: 286, fx: { yellow: 0.30 },
    say: '네가 숨을 쉬는 순간, 위치는 이미 들켰다.' },
  { id: 'lunabit',   name: '월영', en: 'LUNAR SHADE', odds: 3000,  rank: 3, hue: 226, fx: { luck: 0.30 },
    say: '달이 기우는 밤마다 칼날을 간다. 달은 매달 한 번 베인다.' },
  { id: 'magmander', name: '용암 드레이크', en: 'MAGMA DRAKE', odds: 15000, rank: 3, hue: 12,  fx: { coin: 0.90 },
    say: '맨틀을 갑옷으로 둘렀다. 화산은 그가 숨 쉬는 구멍이다.' },
  { id: 'prismoth',  name: '프리즘 사신', en: 'PRISM REAPER', odds: 8e4,   rank: 4, hue: 310, fx: { mats: 0.60 },
    say: '일곱 빛깔의 날개. 어느 색에 베였는지는 끝까지 알 수 없다.' },
  { id: 'astrawhale', name: '성해의 레비아탄', en: 'ASTRAL LEVIATHAN', odds: 5e5,   rank: 4, hue: 218, fx: { luck: 0.80 },
    say: '별자리를 삼키며 헤엄친다. 밤하늘의 빈자리는 전부 그의 항로다.' },
  { id: 'chronowl',  name: '시간의 심판자', en: 'JUDGE OF HOURS', odds: 3e6,   rank: 5, hue: 40,  fx: { auto: 0.50, hatch: 1 },
    say: '판결은 이미 내려졌다. 죄는 아직 저지르지 않았을 뿐이다.' },
  { id: 'errorcat',  name: 'ERR0R.CAT', en: 'ERR0R.CAT', odds: 5000,  rank: 5, hue: 335, only: ['glitch'], fx: { yellow: 1.50 },
    say: '이 정령은 존재하지 않습니다. 그런데 방금 움직였습니다.' },
  { id: 'dreamedusa', name: '악몽 포식자', en: 'NIGHTMARE EATER', odds: 8000,  rank: 5, hue: 292, only: ['dream', 'lucid', 'nightmare'], fx: { mats: 1.5, luck: 0.60 },
    say: '악몽이 그녀를 만나면, 악몽이 비명을 지른다.' },
  { id: 'heart',     name: '태초의 심장', en: 'THE FIRST HEART', odds: 1e8, rank: 6, hue: 272, fx: { luck: 2, coin: 2, mats: 1 },
    say: '모든 자수정은 이 심장이 한 번 뛸 때 태어났다. 지금도 뛰고 있다.' },
  // 초월: past the first heart. Even a 태초의 알 rarely holds one
  { id: 'novaphoenix', name: '초신성 불사조', en: 'NOVA PHOENIX', odds: 3e8,  rank: 7, hue: 326, fx: { luck: 3, auto: 1 },
    say: '별이 죽은 자리에서 일어선다. 죽음은 그의 날갯짓이다.' },
  { id: 'ouroboros', name: '무한의 뱀', en: 'OUROBOROS', odds: 1e9,   rank: 7, hue: 160, fx: { coin: 5, hatch: 2 },
    say: '시작을 삼키고 끝을 물었다. 도망칠 방향은 없다.' },
  { id: 'eventide',  name: '사건의 지평선', en: 'EVENT HORIZON', odds: 5e9, rank: 7, hue: 28,  fx: { luck: 4.5, mats: 2 },
    say: '빛조차 돌아오지 못한 왕좌. 그 안에서 무언가가 보고 있다.' },
  { id: 'seraphim',  name: '천 개의 눈', en: 'SERAPHIM', odds: 3e10,  rank: 7, hue: 48,  fx: { luck: 7, yellow: 3 },
    say: '두려워하지 말라. 두려워해도 결과는 같다.' },
  { id: 'amethystdragon', name: '자수정룡', en: 'AMETHYST DRAGON', odds: 1e12, rank: 7, hue: 278, fx: { luck: 12, coin: 12, auto: 2 },
    say: '첫 광산은 산에 뚫은 것이 아니었다. 잠든 용의 등이었다.' },
  // DREAMCORE: one for each of the three night biomes
  { id: 'dreamlamb', name: '마지막 양', en: 'THE LAST SHEEP', odds: 3e5, rank: 8, hue: 318, only: ['dream'], fx: { coin: 1.5, hatch: 1.5 },
    say: '당신이 양을 세는 동안, 이 양은 당신을 세고 있었다.' },
  { id: 'doorling',  name: '어디에도 없는 문', en: 'THE NOWHERE GATE', odds: 1e6,  rank: 8, hue: 200, only: ['lucid'], fx: { luck: 1.5, mats: 1.5 },
    say: '열지 마라. 이미 저쪽에서 열고 있다.' },
  { id: 'nightcast', name: '심야방송 04:44', en: 'CHANNEL 04:44', odds: 3e6, rank: 8, hue: 350, only: ['nightmare'], fx: { yellow: 2.5, auto: 0.8 },
    say: '코드는 뽑혀 있다. 시청을 멈추지 마십시오.' },
  // 금단: only out of the sealed eggs below
  { id: 'kraken',     name: '심해의 군주', en: 'ABYSSAL KRAKEN', egg: 'abyss', w: 60, rank: 9, hue: 176, fx: { luck: 15, mats: 5, hatch: 5 },
    say: '바다가 고요했던 것은, 바다도 숨을 죽이고 있었기 때문이다.' },
  { id: 'reaper',     name: '명계의 사신', en: 'THE LAST REAPER', egg: 'abyss', w: 30, rank: 9, hue: 142, fx: { luck: 22, yellow: 5 },
    say: '그는 한 번도 늦은 적이 없다. 당신의 시간도 알고 있다.' },
  { id: 'cerberus',   name: '지옥의 파수견', en: 'CERBERUS', egg: 'abyss', w: 10, rank: 9, hue: 12, fx: { luck: 25, coin: 40, auto: 2.5 },
    say: '들어오는 자는 막지 않는다. 나가는 자는 없었다.' },
  { id: 'swordsaint', name: '천검의 성좌', en: 'SAINT OF A THOUSAND BLADES', egg: 'judgment', w: 60, rank: 9, hue: 212, fx: { luck: 45, auto: 3 },
    say: '천 명이 도전했고, 천 자루가 남았다. 그의 검은 아직 뽑히지 않았다.' },
  { id: 'raijin',     name: '뇌신', en: 'RAIJIN', egg: 'judgment', w: 30, rank: 9, hue: 52, fx: { coin: 80, hatch: 10 },
    say: '여덟 북이 모두 울리는 날, 하늘은 하나도 남지 않는다.' },
  { id: 'gorgon',     name: '석화의 여왕', en: 'GORGON QUEEN', egg: 'judgment', w: 10, rank: 9, hue: 96, fx: { luck: 65, yellow: 10, mats: 8 },
    say: '정원의 조각상은 모두 같은 표정이다. 모두 그녀를 보았다.' },
  { id: 'voidking',   name: '공허의 왕', en: 'KING OF NOTHING', egg: 'doom', w: 70, rank: 9, hue: 276, fx: { luck: 120, coin: 120 },
    say: '별을 하나씩 꺼서 왕관을 만들었다. 이제 다스릴 것이 없다.' },
  { id: 'genesis',    name: '창세의 거신', en: 'GENESIS TITAN', egg: 'doom', w: 30, rank: 9, hue: 44, fx: { luck: 200, coin: 200, auto: 3, hatch: 20 },
    say: '세상을 만들고 손바닥 위에 올려 두었다. 우리는 아직 그 손 위에 있다.' },
];
G.data.spiritFx = { coin: '코인', luck: '행운', auto: '자동 채굴', yellow: '옐로우 확률', mats: '자원 획득', hatch: '부화 속도' };
G.data.spiritStar = [1, 1.5, 2.2, 3.2, 5, 8, 13, 21];          // bonus multiplier at 1..8 stars; the length is the cap
G.data.spiritCheap = 5;                              // from this star on a merge takes 2 instead of 3
G.data.spiritGreat = 0.1;                           // 합성: chance of jumping two stars at once
G.data.spiritSlots = [0, 3, 7];                     // species found before the 1st / 2nd / 3rd follower slot opens

/* eggs, by the odds of the mineral that left them. drop = chance per find, taps = hand hits to hatch */
G.data.eggs = [
  { id: 'stone',   name: '돌 알',     en: 'STONE EGG',    hue: 258, sat: 14, from: 0,    drop: 0.12, q: 1,    taps: 800 },
  { id: 'crystal', name: '수정 알',   en: 'CRYSTAL EGG',  hue: 276, sat: 70, from: 1e5,  drop: 0.25, q: 6,    taps: 1400 },
  { id: 'radiant', name: '빛나는 알', en: 'RADIANT EGG',  hue: 44,  sat: 88, from: 1e7,  drop: 0.5,  q: 50,   taps: 2200 },
  { id: 'divine',  name: '신성한 알', en: 'DIVINE EGG',   hue: 188, sat: 85, from: 1e8,  drop: 1,    q: 500,  taps: 3200 },
  { id: 'primal',  name: '태초의 알', en: 'PRIMAL EGG',   hue: 322, sat: 85, from: 1e10, drop: 1,    q: 5000, taps: 4400 },
];

/* sealed eggs: always there once open, never used up. They crack beside the nest, not in it, each keeping its
   own count. All three open when any spirit of rank `sealRank` (희귀) has been merged to the highest star */
G.data.sealRank = 2;
G.data.sealRed = 1000;                              // red crystals for each 금단 merge
G.data.sealed = [
  { id: 'abyss',    name: '심연의 알', en: 'EGG OF THE ABYSS', hue: 182, sat: 70, taps: 5e8 },
  { id: 'judgment', name: '천벌의 알', en: 'EGG OF JUDGMENT',  hue: 46,  sat: 80, taps: 10e8 },
  { id: 'doom',     name: '종말의 알', en: 'EGG OF THE END',   hue: 352, sat: 85, taps: 15e8 },
];
