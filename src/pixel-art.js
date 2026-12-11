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
  B: '#3b6fd4', // أزرق (التيشيرت)
  P: '#2b3a55', // كحلي (البنطلون)
  R: '#e0393e', // أحمر
  Y: '#f5c518', // أصفر / ذهبي
  G: '#4caf50', // أخضر
  T: '#c96a1e', // لون الشاي الدافي
  g: '#8fd0ff', // أزرق فاتح / زجاج
};

const SPRITES = {
  // الشخصية الصغيرة في الودجت
  person: [
    '...KKKKK...',
    '..KKKKKKK..',
    '..KSSSSSK..',
    '..KSKSKSK..',
    '..KSSSSSK..',
    '...SSSSS...',
    '..BBBBBBB..',
    '.BBBBBBBBB.',
    '.BWBBBBBWB.',
    '.BBBBBBBBB.',
    '..PPPPPPP..',
    '..PPP.PPP..',
    '..PPP.PPP..',
    '..KKK.KKK..',
  ],

  // نفس الشخصية وهي بترمش
  personBlink: [
    '...KKKKK...',
    '..KKKKKKK..',
    '..KSSSSSK..',
    '..KSSSSSK..',
    '..KSSSSSK..',
    '...SSSSS...',
    '..BBBBBBB..',
    '.BBBBBBBBB.',
    '.BWBBBBBWB.',
    '.BBBBBBBBB.',
    '..PPPPPPP..',
    '..PPP.PPP..',
    '..PPP.PPP..',
    '..KKK.KKK..',
  ],

  // الشخصية رافعة إيديها بتتمطّع!
  personStretch: [
    '.SS.....SS.',
    '.SBKKKKKBS.',
    '..BKKKKKB..',
    '..KSSSSSK..',
    '..KSKSKSK..',
    '..KSSSSSK..',
    '...SSSSS...',
    '..BBBBBBB..',
    '..BBBBBBB..',
    '..PPPPPPP..',
    '..PPP.PPP..',
    '..PPP.PPP..',
    '..KKK.KKK..',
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

  for (let y = 0; y < rows; y++) {
    const row = map[y];
    for (let x = 0; x < row.length; x++) {
      const color = PALETTE[row[x]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(offX + x * scale, offY + y * scale, scale, scale);
    }
  }
};
