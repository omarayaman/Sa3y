/**
 * src/duas.js
 * -----------------------------------------------------------------------------
 * مجموعة أدعية مأثورة ولطيفة تظهر بعد كل صلاة أو عند إتمام الأذكار،
 * ومحتوى تذكير أذكار الصباح والمساء، ومكتبة الأذكار الكاملة من alazkar.today
 * (محفوظة أوفلاين بالكامل داخل src/adhkar-alazkar.json) بالإضافة لأذكار بعد الصلاة.
 */

const ALAZKAR_DATA = require('./adhkar-alazkar.json');

const AFTER_PRAYER_DUAS = [
  'اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام — تقبّل الله صلاتك 🤍',
  'اللهم أعنّي على ذكرك وشكرك وحسن عبادتك — ربنا يتقبّل منك ويبارك في يومك 🤍',
  'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار — تقبّل الله 🤍',
  'اللهم إني أسألك علماً نافعاً ورزقاً طيباً وعملاً متقبلاً — عاش يا بطل 🤍',
  'اللهم بارك لي في وقتي وجهدي ويسّر لي أمري — تقبّل الله منك 🤍',
  'يا مقلّب القلوب ثبّت قلبي على دينك — ربنا يتقبّل صلاتك 🤍',
];

let lastDuaIndex = -1;

function pickAfterPrayerDua() {
  if (AFTER_PRAYER_DUAS.length === 1) return AFTER_PRAYER_DUAS[0];
  let idx;
  do {
    idx = Math.floor(Math.random() * AFTER_PRAYER_DUAS.length);
  } while (idx === lastDuaIndex);
  lastDuaIndex = idx;
  return AFTER_PRAYER_DUAS[idx];
}

const ADHKAR_CONTENT = {
  morning: {
    id: 'rel-morning-adhkar',
    title: 'تذكير أذكار الصباح ☀️',
    subtitle: 'ابدأ يومك بذكر الله — كلها دقيقتين وتنور يومك',
    lines: [
      'أصبحنا وأصبح الملك لله والحمد لله، لا إله إلا الله وحده لا شريك له',
      'اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور',
      'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً ورسولاً',
      'آية الكرسي + المعوذات (3 مرات)',
    ],
    dua: 'اللهم اجعل صباحك كله بركة وتوفيق وفتح من عنده 🤍',
  },
  evening: {
    id: 'rel-evening-adhkar',
    title: 'تذكير أذكار المساء 🌙',
    subtitle: 'حصّن نفسك بأذكار المساء قبل المغرب',
    lines: [
      'أمسينا وأمسى الملك لله والحمد لله، لا إله إلا الله وحده لا شريك له',
      'اللهم بك أمسينا وبك أصبحنا وبك نحيا وبك نموت وإليك المصير',
      'أعوذ بكلمات الله التامات من شر ما خلق (3 مرات)',
      'آية الكرسي + المعوذات (3 مرات)',
    ],
    dua: 'اللهم اجعل مساءك سكون وراحة وحفظ من كل سوء 🤍',
  },
};

const AYAT_AL_KURSI =
  'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ: ﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾';

const ARABIC_DIACRITICS_RE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

function formatRepeatLabel(count) {
  const n = Math.max(1, Number(count) || 1);
  if (n === 1) return 'مرة واحدة';
  if (n === 3) return 'ثلاث مرات';
  if (n === 4) return 'أربع مرات';
  if (n === 7) return 'سبع مرات';
  if (n === 10) return 'عشر مرات';
  if (n === 33) return 'ثلاثاً وثلاثين مرة';
  if (n === 100) return 'مائة مرة';
  return `${n} مرات`;
}

function deriveDhikrTitle(item, idx) {
  const ref = String(item && item.reference ? item.reference : '').trim();
  if (ref && /^(آية|سورة)/.test(ref)) {
    return ref;
  }
  const plain = String(item && item.zekr ? item.zekr : '')
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/بسم الله الرحمن الرحيم\s+/g, (m, _off, full) =>
      full.trim().split(/\s+/).length > 6 ? '' : m
    )
    .replace(/[«»﴿﴾.,،:؛()"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return `ذكر ${idx + 1}`;
  const words = plain.split(' ').slice(0, 5).join(' ');
  return words.length > 36 ? `${words.slice(0, 35).trim()}…` : words;
}

function mapCategoryItems(categoryAr, idPrefix) {
  return ALAZKAR_DATA.filter((item) => item && item.category === categoryAr).map(
    (item, idx) => {
      const count = Math.max(1, Number(item.count) || 1);
      return {
        id: `${idPrefix}-${idx + 1}`,
        title: deriveDhikrTitle(item, idx),
        text: String(item.zekr || '').trim(),
        count,
        note: formatRepeatLabel(count),
        description: String(item.description || '').trim(),
        reference: String(item.reference || '').trim(),
      };
    }
  );
}

const ADHKAR_LIBRARY = {
  morning: {
    key: 'morning',
    title: 'أذكار الصباح',
    subtitle: 'اضغط على أي ذكر للعدّ — من alazkar.today ويتسجّل تلقائياً في وردك اليومي',
    journalId: 'rel-morning-adhkar',
    dua: 'تقبّل الله منك أذكار الصباح، وحفظك وبارك في يومك 🤍',
    items: mapCategoryItems('أذكار الصباح', 'm'),
  },
  evening: {
    key: 'evening',
    title: 'أذكار المساء',
    subtitle: 'اضغط على أي ذكر للعدّ — من alazkar.today ويتسجّل تلقائياً في وردك اليومي',
    journalId: 'rel-evening-adhkar',
    dua: 'تقبّل الله منك أذكار المساء، وجعل ليلتك سكينةً وحفظاً 🤍',
    items: mapCategoryItems('أذكار المساء', 'e'),
  },
  sleep: {
    key: 'sleep',
    title: 'أذكار النوم',
    subtitle: 'أذكار النوم والتحصين قبل النوم — من alazkar.today',
    journalId: null,
    dua: 'تقبّل الله منك أذكار النوم، ورزقك نوماً هانئاً وحفظاً 🤍',
    items: mapCategoryItems('أذكار النوم', 's'),
  },
  'after-prayer': {
    key: 'after-prayer',
    title: 'أذكار بعد الصلاة',
    subtitle: 'الأذكار المأثورة عقب السلام من الصلاة المفروضة',
    journalId: null,
    dua: 'تقبّل الله صلاتك وذكرك، وبارك لك في وقتك وعملك 🤍',
    items: [
      {
        id: 'p-istighfar',
        title: 'الاستغفار',
        text: 'أَسْتَغْفِرُ اللَّهَ.',
        count: 3,
        note: 'ثلاث مرات',
      },
      {
        id: 'p-salam',
        title: 'اللهم أنت السلام',
        text: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ.',
        count: 1,
        note: 'مرة واحدة',
      },
      {
        id: 'p-tahlil',
        title: 'لا إله إلا الله وحده',
        text: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ.',
        count: 1,
        note: 'مرة واحدة',
      },
      {
        id: 'p-subhan',
        title: 'التسبيح',
        text: 'سُبْحَانَ اللَّهِ.',
        count: 33,
        note: 'ثلاثاً وثلاثين مرة',
      },
      {
        id: 'p-hamd',
        title: 'التحميد',
        text: 'الْحَمْدُ لِلَّهِ.',
        count: 33,
        note: 'ثلاثاً وثلاثين مرة',
      },
      {
        id: 'p-akbar',
        title: 'التكبير',
        text: 'اللَّهُ أَكْبَرُ.',
        count: 33,
        note: 'ثلاثاً وثلاثين مرة',
      },
      {
        id: 'p-100',
        title: 'تمام المائة',
        text: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.',
        count: 1,
        note: 'تمام المائة',
      },
      {
        id: 'p-kursi',
        title: 'آية الكرسي',
        text: AYAT_AL_KURSI,
        count: 1,
        note: 'مرة واحدة',
      },
    ],
  },
};

module.exports = {
  AFTER_PRAYER_DUAS,
  ADHKAR_CONTENT,
  ADHKAR_LIBRARY,
  pickAfterPrayerDua,
};
