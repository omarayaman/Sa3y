/**
 * src/pixel-art.js
 * -----------------------------------------------------------------------------
 * رسومات Pixel-Art مرسومة بالحروف (ASCII Sprites) وبنحولها لمربعات ألوان على Canvas.
 * ده بيخلي الرسومات واضحة وحادة بأي مقاس بدون صور خارجية.
 */

const PALETTE = {
  K: '#111111', // أسود للحدود والتفاصيل
  W: '#ffffff', // أبيض
  S: '#f2c79b', // لون البشرة
  B: '#3b6fd4', // أزرق
  P: '#2b3a55', // كحلي
  R: '#e0393e', // أحمر
  Y: '#f5c518', // أصفر / ذهبي
  G: '#4caf50', // أخضر
  T: '#c96a1e', // لون الشاي الدافي
  g: '#8fd0ff', // أزرق فاتح / زجاج
  H: '#2b1d14', // شعر بني غامق
  M: '#c4553a', // ابتسامة دافية
  O: '#f2b632', // تيشيرت ذهبي
  D: '#3b4a6b', // بنطلون جينز
  N: '#8c6239', // قاعدة الكأس الخشبية
  A: '#d4a640', // صينية نحاس
  a: '#8a6820', // ظل النحاس
  V: '#22252a', // صديري القهوجي
  c: '#cfe3e8', // زجاج كوباية الشاي
  w: '#f5ecd7', // بخار ومريلة
  r: '#c8382e', // طربوش / تفاصيل حمرا
};

// القهوجي المصري (12×16) — صينية نحاس وكوباية شاي ببخار + شنب + صديري
const AHWAGI_BASE = [
  '.........w..',
  '........cTc.',
  '........cTc.',
  '.......AAAAA',
  '...HHHH.aaa.',
  '..HHHHHH.S..',
  '..HSSSSH.S..',
  '..SKSSKS.S..',
  '..SSSSSS.S..',
  '...HHHH..S..',
  '..WVVVVWWS..',
  '.SWVVVVWW...',
  '.S.VVVVW....',
  '...wwwwww...',
  '...DD..DD...',
  '...DD..DD...',
];

function modAhwagi(overrides) {
  return AHWAGI_BASE.map((row, idx) => (overrides[idx] !== undefined ? overrides[idx] : row));
}

const AHWAGI_SLEEP_1 = modAhwagi({
  0: '............',
  1: '............',
  7: '..SHSSHS.S..',
  9: '...SSSS..S..',
});

const PERSON_BASE = [
  '..HHHH..',
  '.HHHHHH.',
  '.HSSSSH.',
  '.SKSSKS.',
  '.SSSSSS.',
  '..SMMS..',
  '..OOOO..',
  '.OOOOOO.',
  'SOOOOOOS',
  'S.OOOO.S',
  '..DD.DD.',
  '..DD.DD.',
];

function modPerson(overrides) {
  return PERSON_BASE.map((row, idx) => (overrides[idx] !== undefined ? overrides[idx] : row));
}

const PERSON_SLEEP_1 = modPerson({ 3: '.SHSSHS.', 5: '..SSSS..' });

const SPRITES = {
  // الشخصية الأساسية (تيشيرت ذهبي 8×12)
  person: PERSON_BASE,

  // بترمش
  personBlink: modPerson({ 3: '.SSSSSS.' }),

  // حركة خفيفة أثناء الشغل
  personBob: ['........', ...PERSON_BASE.slice(0, 11)],

  // بيكتب / شغّال
  personType: modPerson({ 8: 'SOOOOOOS', 9: '.SOOOOS.' }),

  // نايم لما التايمر متوقف
  personSleep1: PERSON_SLEEP_1,
  personSleep2: ['........', ...PERSON_SLEEP_1.slice(0, 11)],

  // ماشي
  personWalk1: modPerson({ 10: '..DD.DD.', 11: '.DD...DD' }),
  personWalk2: modPerson({ 10: '..DDDD..', 11: '...DD...' }),

  // نطّة الفرحة
  personJump: modPerson({
    5: 'S.SMMS.S',
    6: 'S.OOOO.S',
    7: 'SOOOOOOS',
    8: '.OOOOOO.',
    9: '..OOOO..',
    10: '..DD.DD.',
    11: '.D....D.',
  }),

  // لحظة النزول / الهبوط
  personSquash: [
    '........',
    '........',
    PERSON_BASE[0],
    PERSON_BASE[1],
    PERSON_BASE[2],
    PERSON_BASE[3],
    PERSON_BASE[5],
    PERSON_BASE[6],
    'OOOOOOOO',
    'SOOOOOOS',
    PERSON_BASE[10],
    PERSON_BASE[11],
  ],

  // رافع إيديه بيتمطّع!
  personStretch: [
    'S......S',
    'SOOOOOOS',
    '..HHHH..',
    '.HHHHHH.',
    '.SKSSKS.',
    '.SSSSSS.',
    '..SMMS..',
    '..OOOO..',
    '..OOOO..',
    '..OOOO..',
    '..DD.DD.',
    '..DD.DD.',
  ],

  // الرأس بس (عشان يطلّ من الشريط المصغّر)
  personHead: PERSON_BASE.slice(0, 7),

  // =========================================================================
  // القهوجي المتحرك (Ahwagi Sprites — 12×16)
  // =========================================================================
  ahwagiIdle: AHWAGI_BASE,
  ahwagiBlink: modAhwagi({
    0: '........w...',
    7: '..SSSSSS.S..',
  }),
  ahwagiBob: ['........w...', ...AHWAGI_BASE.slice(0, 15)],
  ahwagiServe: [
    '..........w.',
    '.........cTc',
    '.........cTc',
    '........AAAA',
    '...HHHH..aa.',
    '..HHHHHH.S..',
    '..HSSSSH.S..',
    '..SKSSKS.S..',
    '..SSSSSS.S..',
    '...HHHH..S..',
    '..WVVVVWWS..',
    '.SWVVVVWW...',
    '.S.VVVVW....',
    '...wwwwww...',
    '...DD..DD...',
    '..DD...DD...',
  ],
  ahwagiWalk1: modAhwagi({
    0: '........w...',
    3: '.......AAAA.',
    14: '...DD..DD...',
    15: '..DD....DD..',
  }),
  ahwagiWalk2: modAhwagi({
    0: '..........w.',
    1: '........cTc.',
    14: '....DDDD....',
    15: '....DD.DD...',
  }),
  ahwagiCheer: [
    '..Y.....w.Y.',
    '........cTc.',
    'Y.......cTc.',
    '.......AAAAA',
    '..SHHHH.aaa.',
    '..SHHHHH.S..',
    '..SHSSSH.S..',
    '..SKSSKS.S..',
    '...SSSS..S..',
    '...HrrH..S..',
    '..WVVVVWWS..',
    '..WVVVVWW...',
    '...VVVVW....',
    '...wwwwww...',
    '..DD...DD...',
    '.DD.....DD..',
  ],
  ahwagiSquash: [
    '............',
    '............',
    '.........w..',
    '........cTc.',
    '........cTc.',
    '.......AAAAA',
    '...HHHH.aaa.',
    '..HHHHHH.S..',
    '..SKSSKS.S..',
    '...HHHH..S..',
    '.SWVVVVWWWS.',
    '.SWVVVVWW...',
    '...wwwwww...',
    '...DD..DD...',
    '..DD....DD..',
    '............',
  ],
  ahwagiSleep1: AHWAGI_SLEEP_1,
  ahwagiSleep2: ['............', ...AHWAGI_SLEEP_1.slice(0, 15)],
  ahwagiStretch: [
    '.S........S.',
    '.SW......WS.',
    '..W.HHHH.W..',
    '..WHHHHHHW..',
    '...HSSSSH...',
    '...SKSSKS...',
    '...SSSSSS...',
    '....HHHH....',
    '...VVVVVV...',
    '...VVVVVV...',
    '...wwwwww...',
    '...wwwwww...',
    '...DD..DD...',
    '...DD..DD...',
    '...DD..DD...',
    '............',
  ],
  ahwagiHead: [
    '..HHHH..',
    '.HHHHHH.',
    '.HSSSSH.',
    '.SKSSKS.',
    '.SSSSSS.',
    '..HHHH..',
    '..WVVW..',
    '........',
  ],

  // كوباية شاي
  tea: [
    '..RRRRRRRRRRR..',
    '..RYYYYYYYYR...',
    '..RYRRRRRYYR...',
    '..RYYYYYYYYR...',
    '..RRRRRRRRRRR..',
    '......K........',
    '.....KKK.......',
    '....gTTTg......',
    '...gTTTTTg.....',
    '...gTTTTTg.....',
    '....gTTTg......',
    '.....ggg.......',
  ],

  // دراع ألعاب / موبايل
  game: [
    '..KKK......KKK..',
    '.KWWWKKKKKKWWWK.',
    'KWgKWKWWWWKWKgWK',
    'KWWKWKWRRWKWKWWK',
    '.KWWWKKKKKKWWWK.',
    '..KKK......KKK..',
  ],

  // كورة قدم
  match: [
    '...WWWWWWW...',
    '..WWKKKWWWW..',
    '.WKKWWWKKWW..',
    '.WKWWKWWWKW..',
    '.WKKWWWKKWW..',
    '..WWKKKWWWW..',
    '...WWWWWWW...',
  ],

  // شاشة تلفزيون / مسلسل
  series: [
    '..KKKKKKKKKK..',
    '.KWWWWWWWWWWK.',
    '.KWKKKKKKKKWK.',
    '.KWKggggggKWK.',
    '.KWKggggggKWK.',
    '.KWKKKKKKKKWK.',
    '.KWWWWWWWWWWK.',
    '..KKKKKKKKKK..',
    '.....KKKK.....',
    '...KKKKKKKK...',
  ],

  // فنجان قهوة
  coffee: [
    '.....KKKKK.....',
    '....KWWWWWK....',
    '....KWWWWWK.KK.',
    '....KWWWWWKKWK.',
    '....KWWWWWK.KK.',
    '....KWWWWWK....',
    '.....KKKKK.....',
    '..KKKKKKKKKKK..',
    '...KKKKKKKKK...',
  ],

  // هدية افتراضية
  gift: [
    '....K...K....',
    '...KWK.KWK...',
    '....KKKKK....',
    '..KKKKKKKKK..',
    '.KWWWKKKWWWK.',
    '..KKKKKKKKK..',
    '..KWWKKKWWK..',
    '..KWWKKKWWK..',
    '..KKKKKKKKK..',
  ],

  // مسجد (قبة وهلال ومنارة) لتنبيهات الصلاة
  mosque: [
    '......Y......',
    '.....KYK.....',
    '......K......',
    '....KGGGK....',
    '...KGGGGGK...',
    '..KGGGGGGGK..',
    '.KKKKKKKKKKK.',
    '.KWWWWWWWWWK.',
    '.KWWKKWKKWWK.',
    '.KWWKKWKKWWK.',
    '.KWKKKKKKKWK.',
    '.KKKKKKKKKKK.',
  ],

  // نجمة ذهبية لعداد الصلاة على النبي ﷺ
  star: [
    '.....KYK.....',
    '.....KYK.....',
    '....KYYYK....',
    '.KKKYYYYYKKK.',
    '.KYYYYYYYYYK.',
    '..KYYYYYYYK..',
    '...KYYYYYK...',
    '..KYYKKKYYK..',
    '.KYK.....KYK.',
  ],

  // كأس الإنجاز للداشبورد الأسبوعي
  trophy: [
    '..KKKKKKKKK..',
    '.KYYYYYYYYYK.',
    'KKYWWWWWWWYKK',
    'KYKYYYYYYYKYK',
    'KK.KYYYYYK.KK',
    '...KYYYYYK...',
    '....KYYYK....',
    '.....KYK.....',
    '....KKKKK....',
    '..KKKKKKKKK..',
  ],
};

/**
 * يرسم أي Sprite داخل سياق Canvas موجود في موضع ومقاس محددين
 */
window.drawSpriteToCtx = function drawSpriteToCtx(ctx, spriteName, x0, y0, scale = 1) {
  const map = SPRITES[spriteName] || SPRITES.gift;
  const s = Math.max(1, Math.floor(scale));
  for (let y = 0; y < map.length; y++) {
    const row = map[y];
    for (let x = 0; x < row.length; x++) {
      const color = PALETTE[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x0 + x * s, y0 + y * s, s, s);
    }
  }
};

/**
 * يرسم أي Sprite بالاسم على عنصر Canvas بمربعات بيكسل حادة
 * @param {HTMLCanvasElement} canvas
 * @param {string} spriteName
 */
window.drawPixelArt = function drawPixelArt(canvas, spriteName) {
  if (!canvas) return;
  const map = SPRITES[spriteName] || SPRITES.gift;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cols = Math.max(...map.map((row) => row.length));
  const rows = map.length;
  const scale = Math.max(1, Math.floor(Math.min(canvas.width / cols, canvas.height / rows)));
  const offX = Math.floor((canvas.width - cols * scale) / 2);
  const offY = Math.floor((canvas.height - rows * scale) / 2);

  window.drawSpriteToCtx(ctx, spriteName, offX, offY, scale);
};
