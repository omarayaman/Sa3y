/**
 * src/reward-art.js
 * -----------------------------------------------------------------------------
 * مشاهد 3D متحركة صغيرة للمكافآت (60fps Volumetric 3D-Shaded SVG Mini-Scenes):
 * - tea    : كوباية شاي بالنعناع ازاز 3D على كوستر خشب + ورقة نعناع + بخار حيّ
 * - coffee : فنجان قهوة 3D وطبق + كريما وحبّتين بن + بخار عطر متموج
 * - game   : يد تحكم جيمينج 3D طايرة + أزرار مضيئة بتتفاعل + شرارات
 * - match  : كرة قدم 3D لامعة بتتنطط فوق ملعب أخضر بظل متزامن
 * - series : شاشة عرض / سينما 3D + زر تشغيل نابض + لمعة ضوء + نجوم
 * - gift   : صندوق هدية 3D بغطاء بيتفتح ويطلع نجوم ذهبية
 */
(function initRewardArt() {
  let uidCounter = 0;

  function teaSvg(g) {
    return `
<svg class="rw-svg rw-tea" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="${g('sh')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(26,20,16,0.34)"/>
      <stop offset="100%" stop-color="rgba(26,20,16,0)"/>
    </radialGradient>
    <linearGradient id="${g('wood')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#c98e52"/>
      <stop offset="55%" stop-color="#8b5523"/>
      <stop offset="100%" stop-color="#4e2a0c"/>
    </linearGradient>
    <linearGradient id="${g('glass')}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.78)"/>
      <stop offset="28%" stop-color="rgba(210,238,246,0.28)"/>
      <stop offset="76%" stop-color="rgba(185,224,238,0.36)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0.68)"/>
    </linearGradient>
    <linearGradient id="${g('tea')}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f7b148"/>
      <stop offset="40%" stop-color="#c96518"/>
      <stop offset="100%" stop-color="#6e2c07"/>
    </linearGradient>
    <linearGradient id="${g('leaf')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7fe38c"/>
      <stop offset="55%" stop-color="#2e9948"/>
      <stop offset="100%" stop-color="#195c2b"/>
    </linearGradient>
  </defs>
  <ellipse cx="48" cy="83" rx="30" ry="7" fill="url(#${g('sh')})"/>
  <!-- كوستر خشب 3D -->
  <ellipse cx="48" cy="80" rx="26" ry="7" fill="#4e2a0c"/>
  <ellipse cx="48" cy="76.5" rx="26" ry="6.8" fill="url(#${g('wood')})"/>
  <ellipse cx="48" cy="76.2" rx="21" ry="4.6" fill="rgba(255,235,205,0.22)"/>
  <!-- بخار حيّ -->
  <g class="rw-steam">
    <path class="rw-st1" d="M38 29 C34 22 41 16 37 9" stroke="#e8f3f5" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path class="rw-st2" d="M48 27 C52 19 45 12 49 5" stroke="#fff9eb" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path class="rw-st3" d="M58 29 C55 22 62 17 58 10" stroke="#e8f3f5" stroke-width="2.4" stroke-linecap="round" fill="none"/>
  </g>
  <!-- كوباية الشاي الازاز 3D -->
  <g class="rw-glass-group">
    <path d="M27 33 L69 33 L63 75 C62 78.5 34 78.5 33 75 Z" fill="url(#${g('glass')})" stroke="#9dbcc7" stroke-width="1.4"/>
    <!-- الشاي الكهرماني -->
    <path d="M29.8 44 L66.2 44 L61.5 73 C60.8 75.5 35.2 75.5 34.5 73 Z" fill="url(#${g('tea')})"/>
    <!-- سطح الشاي اللامع -->
    <ellipse cx="48" cy="44" rx="18.2" ry="4.5" fill="#ffd99a"/>
    <!-- ورقة نعناع طافية -->
    <g class="rw-leaf">
      <path d="M44 43 C44 37 52 34 59 38 C56 44 49 46 44 43 Z" fill="url(#${g('leaf')})" stroke="#144d24" stroke-width="0.9"/>
      <path d="M46 42.5 L55.5 38.8" stroke="#c8ffcf" stroke-width="1.1" stroke-linecap="round"/>
    </g>
    <!-- لمعة الازاز -->
    <path d="M35 37 L38 71" stroke="rgba(255,255,255,0.78)" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M60 39 L58 64" stroke="rgba(255,255,255,0.34)" stroke-width="2" stroke-linecap="round"/>
    <!-- قاعدة ازاز سميكة -->
    <ellipse cx="48" cy="75" rx="14.5" ry="3.4" fill="rgba(255,255,255,0.62)"/>
    <!-- حافة الكوباية -->
    <ellipse cx="48" cy="33" rx="21" ry="4.8" fill="rgba(255,255,255,0.22)" stroke="#ffffff" stroke-width="1.6"/>
  </g>
</svg>`;
  }

  function coffeeSvg(g) {
    return `
<svg class="rw-svg rw-coffee" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="${g('sh')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(26,20,16,0.35)"/>
      <stop offset="100%" stop-color="rgba(26,20,16,0)"/>
    </radialGradient>
    <linearGradient id="${g('cup')}" x1="8%" y1="0%" x2="92%" y2="100%">
      <stop offset="0%" stop-color="#fffdf8"/>
      <stop offset="48%" stop-color="#f2e6d5"/>
      <stop offset="100%" stop-color="#c4b096"/>
    </linearGradient>
    <linearGradient id="${g('saucer')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffdf8"/>
      <stop offset="60%" stop-color="#e5d7c2"/>
      <stop offset="100%" stop-color="#ab957b"/>
    </linearGradient>
    <radialGradient id="${g('espresso')}" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#a66434"/>
      <stop offset="45%" stop-color="#5e3015"/>
      <stop offset="100%" stop-color="#2b1205"/>
    </radialGradient>
    <linearGradient id="${g('band')}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#145653"/>
      <stop offset="50%" stop-color="#2ca19a"/>
      <stop offset="100%" stop-color="#145653"/>
    </linearGradient>
  </defs>
  <ellipse cx="48" cy="83" rx="34" ry="7.5" fill="url(#${g('sh')})"/>
  <!-- الطبق 3D -->
  <ellipse cx="48" cy="77" rx="32" ry="9" fill="#9c876e"/>
  <ellipse cx="48" cy="73.5" rx="32" ry="8.5" fill="url(#${g('saucer')})" stroke="#8f7a61" stroke-width="1"/>
  <ellipse cx="48" cy="73" rx="20" ry="5" fill="rgba(120,95,68,0.22)"/>
  <!-- بخار عطر القهوة -->
  <g class="rw-steam">
    <path class="rw-st1" d="M37 29 C32 22 41 15 36 8" stroke="#d8b99b" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    <path class="rw-st2" d="M48 26 C53 18 44 12 49 4" stroke="#f0dac1" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path class="rw-st3" d="M58 29 C54 22 62 16 58 10" stroke="#d8b99b" stroke-width="2.3" stroke-linecap="round" fill="none"/>
  </g>
  <!-- يد الفنجان -->
  <path d="M68 41 C80 41 82 58 66 61" fill="none" stroke="#c9b499" stroke-width="7.5" stroke-linecap="round"/>
  <path d="M68 41 C79 41 80 57 66 60" fill="none" stroke="#fffaf0" stroke-width="3.6" stroke-linecap="round"/>
  <!-- جسم الفنجان 3D -->
  <path d="M23 36 L71 36 C71 62 63 72 47 72 C31 72 23 62 23 36 Z" fill="url(#${g('cup')})" stroke="#9e8a71" stroke-width="1.2"/>
  <path d="M24.5 52 C34 57 60 57 69.5 52 L68.2 58.5 C59 63 35 63 25.8 58.5 Z" fill="url(#${g('band')})"/>
  <path d="M30 40 C30 52 32 61 36 66" stroke="rgba(255,255,255,0.72)" stroke-width="3.2" stroke-linecap="round" fill="none"/>
  <!-- فوهة الفنجان والقهوة بالوش الكريمي -->
  <ellipse cx="47" cy="36" rx="24" ry="7.2" fill="#efe4d3" stroke="#9e8a71" stroke-width="1.2"/>
  <ellipse cx="47" cy="36.5" rx="20.5" ry="5.5" fill="url(#${g('espresso')})"/>
  <!-- رسمة لاتيه/كريما خفيفة -->
  <path d="M41 36 C41 33 46 33 47 35.5 C48 33 53 33 53 36 C53 38.2 47 40 47 40 C47 40 41 38.2 41 36 Z" fill="#f7e3c3" opacity="0.88"/>
  <!-- حبتين بن على الطبق -->
  <g transform="translate(24,75) rotate(-20)">
    <ellipse cx="0" cy="0" rx="4.2" ry="2.8" fill="#5b3015"/>
    <path d="M-3.2 0 C-1 -1 1 1 3.2 0" stroke="#2c1406" stroke-width="0.9" fill="none"/>
  </g>
  <g transform="translate(69,75) rotate(18)">
    <ellipse cx="0" cy="0" rx="4.2" ry="2.8" fill="#693818"/>
    <path d="M-3.2 0 C-1 -1 1 1 3.2 0" stroke="#2c1406" stroke-width="0.9" fill="none"/>
  </g>
</svg>`;
  }

  function gameSvg(g) {
    return `
<svg class="rw-svg rw-game" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="${g('sh')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(26,20,16,0.34)"/>
      <stop offset="100%" stop-color="rgba(26,20,16,0)"/>
    </radialGradient>
    <linearGradient id="${g('body')}" x1="15%" y1="5%" x2="85%" y2="95%">
      <stop offset="0%" stop-color="#8b73e6"/>
      <stop offset="48%" stop-color="#5a43b5"/>
      <stop offset="100%" stop-color="#2e2169"/>
    </linearGradient>
    <linearGradient id="${g('shine')}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.45)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </linearGradient>
  </defs>
  <ellipse class="rw-pad-shadow" cx="48" cy="80" rx="30" ry="6.5" fill="url(#${g('sh')})"/>
  <!-- شرارات طاقة -->
  <path class="rw-spark rw-sp1" d="M19 20 L21 25 L26 27 L21 29 L19 34 L17 29 L12 27 L17 25 Z" fill="#f6c945" stroke="#996b12" stroke-width="0.9"/>
  <path class="rw-spark rw-sp2" d="M77 16 L78.8 20.2 L83 22 L78.8 23.8 L77 28 L75.2 23.8 L71 22 L75.2 20.2 Z" fill="#63e6be" stroke="#18644f" stroke-width="0.8"/>
  <!-- يد التحكم 3D الطايرة -->
  <g class="rw-pad-group">
    <!-- أكتاف L/R -->
    <rect x="20" y="29" width="16" height="7" rx="3.5" fill="#2b205e"/>
    <rect x="60" y="29" width="16" height="7" rx="3.5" fill="#2b205e"/>
    <!-- الجسم الرئيسي المنحوت -->
    <path d="M24 33 L72 33 C80 33 85 41 87 57 C88.5 68 81 73 74 68 L64 59 L32 59 L22 68 C15 73 7.5 68 9 57 C11 41 16 33 24 33 Z" fill="url(#${g('body')})" stroke="#1f1647" stroke-width="1.8" stroke-linejoin="round"/>
    <!-- لمعة علوية 3D -->
    <path d="M25 36 L71 36 C76 36 80 41 81 47 L15 47 C16 41 20 36 25 36 Z" fill="url(#${g('shine')})"/>
    <!-- D-pad -->
    <g transform="translate(29, 46)">
      <rect x="-8" y="-2.8" width="16" height="5.6" rx="1.6" fill="#22194a"/>
      <rect x="-2.8" y="-8" width="5.6" height="16" rx="1.6" fill="#22194a"/>
      <circle cx="0" cy="0" r="2" fill="#3b2f78"/>
    </g>
    <!-- Analog sticks -->
    <circle cx="40" cy="54" r="5" fill="#1e1640" stroke="#7d69d4" stroke-width="1"/>
    <circle cx="40" cy="53.5" r="3" fill="#3a2f6e"/>
    <circle cx="56" cy="54" r="5" fill="#1e1640" stroke="#7d69d4" stroke-width="1"/>
    <circle cx="56" cy="53.5" r="3" fill="#3a2f6e"/>
    <!-- أزرار ABXY المضيئة -->
    <circle class="rw-btn rw-b1" cx="67" cy="40.5" r="3.4" fill="#ffe066" stroke="#1f1647" stroke-width="0.9"/>
    <circle class="rw-btn rw-b2" cx="73.5" cy="46.5" r="3.4" fill="#ff6b6b" stroke="#1f1647" stroke-width="0.9"/>
    <circle class="rw-btn rw-b3" cx="67" cy="52.5" r="3.4" fill="#51cf66" stroke="#1f1647" stroke-width="0.9"/>
    <circle class="rw-btn rw-b4" cx="60.5" cy="46.5" r="3.4" fill="#4dabf7" stroke="#1f1647" stroke-width="0.9"/>
    <!-- زر مركزي مضيء -->
    <circle cx="48" cy="43" r="2.8" fill="#ffffff" opacity="0.9"/>
  </g>
</svg>`;
  }

  function matchSvg(g) {
    return `
<svg class="rw-svg rw-match" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="${g('ball')}" cx="34%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="58%" stop-color="#eef1f5"/>
      <stop offset="100%" stop-color="#a8b3c2"/>
    </radialGradient>
    <linearGradient id="${g('pitch')}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2e8b57"/>
      <stop offset="50%" stop-color="#4bc474"/>
      <stop offset="100%" stop-color="#2e8b57"/>
    </linearGradient>
    <radialGradient id="${g('sh')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(16,45,25,0.45)"/>
      <stop offset="100%" stop-color="rgba(16,45,25,0)"/>
    </radialGradient>
    <clipPath id="${g('clip')}">
      <circle cx="48" cy="44" r="25"/>
    </clipPath>
  </defs>
  <!-- شريط أرضية الملعب -->
  <ellipse cx="48" cy="79" rx="34" ry="8" fill="url(#${g('pitch')})" stroke="#1d5e3a" stroke-width="1.3"/>
  <path d="M22 79 H74" stroke="rgba(255,255,255,0.65)" stroke-width="1.6"/>
  <ellipse cx="48" cy="79" rx="9" ry="2.6" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1.4"/>
  <!-- ظل متزامن مع نطّ الكرة -->
  <ellipse class="rw-ball-shadow" cx="48" cy="78" rx="18" ry="4.6" fill="url(#${g('sh')})"/>
  <!-- الكورة 3D اللامعة -->
  <g class="rw-ball-group">
    <circle cx="48" cy="44" r="25" fill="url(#${g('ball')})" stroke="#20262e" stroke-width="1.8"/>
    <g clip-path="url(#${g('clip')})">
      <!-- خطوط الخياطة -->
      <path d="M48 33 L48 18 M38 41 L24 35 M58 41 L72 35 M42 52 L32 66 M54 52 L64 66" stroke="#2d3642" stroke-width="2"/>
      <!-- الرقعة الخماسية الوسطى -->
      <polygon points="48,32 59,40 55,53 41,53 37,40" fill="#1e242c"/>
      <!-- الرقع الجانبية -->
      <polygon points="48,16 58,21 48,25 38,21" fill="#1e242c"/>
      <polygon points="21,31 29,34 26,45 19,42" fill="#1e242c"/>
      <polygon points="75,31 67,34 70,45 77,42" fill="#1e242c"/>
      <polygon points="28,69 36,62 42,68 35,73" fill="#1e242c"/>
      <polygon points="68,69 60,62 54,68 61,73" fill="#1e242c"/>
      <!-- لمعة ثلاثية الأبعاد -->
      <ellipse cx="38" cy="31" rx="8" ry="4.8" transform="rotate(-28 38 31)" fill="rgba(255,255,255,0.68)"/>
    </g>
    <circle cx="48" cy="44" r="25" fill="none" stroke="#20262e" stroke-width="1.8"/>
  </g>
</svg>`;
  }

  function seriesSvg(g) {
    return `
<svg class="rw-svg rw-series" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="${g('sh')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(26,20,16,0.34)"/>
      <stop offset="100%" stop-color="rgba(26,20,16,0)"/>
    </radialGradient>
    <linearGradient id="${g('frame')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4d5866"/>
      <stop offset="50%" stop-color="#2b323b"/>
      <stop offset="100%" stop-color="#171b21"/>
    </linearGradient>
    <linearGradient id="${g('scr')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff5e89"/>
      <stop offset="52%" stop-color="#7c52d9"/>
      <stop offset="100%" stop-color="#1f7f7a"/>
    </linearGradient>
    <clipPath id="${g('sclip')}">
      <rect x="17" y="27" width="62" height="39" rx="6"/>
    </clipPath>
  </defs>
  <ellipse cx="48" cy="82" rx="30" ry="6.5" fill="url(#${g('sh')})"/>
  <!-- نجوم عرض -->
  <path class="rw-spark rw-sp1" d="M16 14 L18 18.5 L22.5 20.5 L18 22.5 L16 27 L14 22.5 L9.5 20.5 L14 18.5 Z" fill="#f6c945"/>
  <circle class="rw-spark rw-sp2" cx="81" cy="18" r="3" fill="#ff7aa2"/>
  <!-- قاعدة وحامل الشاشة 3D -->
  <path d="M35 76 L61 76 L58 80 L38 80 Z" fill="#1c2128"/>
  <rect x="43" y="69" width="10" height="8" rx="1.5" fill="#2b323b"/>
  <!-- إطار الشاشة -->
  <rect x="11" y="21" width="74" height="51" rx="10" fill="url(#${g('frame')})" stroke="#12161b" stroke-width="1.8"/>
  <!-- الشاشة المضيئة -->
  <rect x="17" y="27" width="62" height="39" rx="6" fill="url(#${g('scr')})"/>
  <g clip-path="url(#${g('sclip')})">
    <polygon class="rw-sheen" points="8,24 28,24 12,68 -8,68" fill="rgba(255,255,255,0.28)"/>
  </g>
  <!-- زر تشغيل Play نابض -->
  <g class="rw-play-group">
    <circle cx="48" cy="46.5" r="12.5" fill="rgba(255,255,255,0.95)" stroke="#1a1410" stroke-width="1.5"/>
    <polygon points="44.8,40.5 55.2,46.5 44.8,52.5" fill="#e2457a"/>
  </g>
  <!-- شريط تقدّم العرض -->
  <rect x="22" y="60.5" width="52" height="2.6" rx="1.3" fill="rgba(255,255,255,0.35)"/>
  <rect x="22" y="60.5" width="26" height="2.6" rx="1.3" fill="#ffe066"/>
  <!-- لمبة التشغيل -->
  <circle cx="77" cy="69.5" r="1.7" fill="#51cf66"/>
</svg>`;
  }

  function giftSvg(g) {
    return `
<svg class="rw-svg rw-gift" viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="${g('sh')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(26,20,16,0.35)"/>
      <stop offset="100%" stop-color="rgba(26,20,16,0)"/>
    </radialGradient>
    <linearGradient id="${g('box')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f2574d"/>
      <stop offset="52%" stop-color="#c8382e"/>
      <stop offset="100%" stop-color="#871c15"/>
    </linearGradient>
    <linearGradient id="${g('lid')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ff6b61"/>
      <stop offset="55%" stop-color="#d43f35"/>
      <stop offset="100%" stop-color="#962119"/>
    </linearGradient>
    <linearGradient id="${g('ribbon')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff0a6"/>
      <stop offset="50%" stop-color="#f6c945"/>
      <stop offset="100%" stop-color="#bd881a"/>
    </linearGradient>
  </defs>
  <ellipse cx="48" cy="83" rx="30" ry="6.5" fill="url(#${g('sh')})"/>
  <!-- نجوم ذهبية تطير من الهدية -->
  <g class="rw-gift-stars">
    <path class="rw-spark rw-sp1" d="M31 20 L33 25 L38 27 L33 29 L31 34 L29 29 L24 27 L29 25 Z" fill="#ffe066" stroke="#a67213" stroke-width="0.8"/>
    <path class="rw-spark rw-sp2" d="M67 16 L69 21 L74 23 L69 25 L67 30 L65 25 L60 23 L65 21 Z" fill="#ffe899" stroke="#a67213" stroke-width="0.8"/>
    <circle class="rw-spark rw-sp3" cx="48" cy="14" r="3" fill="#ff8787"/>
  </g>
  <!-- جسم الصندوق 3D -->
  <rect x="20" y="47" width="56" height="33" rx="5" fill="url(#${g('box')})" stroke="#4d110d" stroke-width="1.6"/>
  <rect x="42.5" y="47" width="11" height="33" fill="url(#${g('ribbon')})" stroke="#8f6612" stroke-width="0.8"/>
  <path d="M24 52 V74" stroke="rgba(255,255,255,0.28)" stroke-width="3" stroke-linecap="round"/>
  <!-- الغطاء المتحرك وفيونكة الساتان -->
  <g class="rw-lid-group">
    <rect x="16" y="34" width="64" height="14" rx="4" fill="url(#${g('lid')})" stroke="#4d110d" stroke-width="1.6"/>
    <rect x="42" y="34" width="12" height="14" fill="url(#${g('ribbon')})" stroke="#8f6612" stroke-width="0.8"/>
    <!-- الفيونكة 3D -->
    <path d="M48 34 C38 21 25 22 28 31 C30 35 40 35 48 34 Z" fill="url(#${g('ribbon')})" stroke="#8f6612" stroke-width="1.2"/>
    <path d="M48 34 C58 21 71 22 68 31 C66 35 56 35 48 34 Z" fill="url(#${g('ribbon')})" stroke="#8f6612" stroke-width="1.2"/>
    <circle cx="48" cy="33.5" r="4.8" fill="#ffe066" stroke="#8f6612" stroke-width="1.1"/>
  </g>
</svg>`;
  }

  const BUILDERS = {
    tea: teaSvg,
    coffee: coffeeSvg,
    game: gameSvg,
    match: matchSvg,
    series: seriesSvg,
    gift: giftSvg,
  };

  function mountRewardArt(containerEl, iconId, opts = {}) {
    if (!containerEl) return;
    uidCounter += 1;
    const key = BUILDERS[iconId] ? iconId : 'gift';
    const g = (name) => `rw${uidCounter}_${name}`;
    const animate = opts.animate !== false;
    containerEl.classList.add('reward-art-host');
    containerEl.classList.toggle('is-animated', animate);
    containerEl.dataset.rewardIcon = key;
    containerEl.innerHTML = BUILDERS[key](g);
  }

  window.mountRewardArt = mountRewardArt;
})();
