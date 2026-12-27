/**
 * src/ahwagi-3d.js
 * -----------------------------------------------------------------------------
 * شخصية "القهوجي" 3D الناعمة (Articulated Volumetric 3D-Shaded SVG Rig):
 * - تدرّجات إضاءة Pixar/Clay ثلاثية الأبعاد ولمعات Specular واقعية
 * - عينين بلمعتين + رمش تلقائي + شنب مصري منحوت + ابتسامة مشجّعة
 * - صينية نحاس 3D بكوباية شاي ازاز شفافة ببخار متموج حيّ
 * - ذراع بتعمل Thumbs-up تحفيزي + ذراعين للتمطّع + رجلين متحركتين + نجوم احتفال
 * - 60fps CSS Motion Graphics لكل الحالات (idle/serve/walk/cheer/squash/sleep/stretch)
 */
(function initAhwagi3DRig() {
  let uidCounter = 0;

  function buildAhwagiSvg(id, mode = 'full') {
    const isHead = mode === 'head';
    const vb = isHead ? '24 6 102 88' : '0 0 156 178';
    const g = (name) => `aw${id}_${name}`;

    return `
<svg class="aw-svg" viewBox="${vb}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <!-- بشرة ناعمة بإضاءة علوية يسرى -->
    <radialGradient id="${g('skin')}" cx="36%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#ffe7ca"/>
      <stop offset="52%" stop-color="#f2bd8b"/>
      <stop offset="100%" stop-color="#c68455"/>
    </radialGradient>
    <radialGradient id="${g('ear')}" cx="40%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#f4c496"/>
      <stop offset="100%" stop-color="#b9784c"/>
    </radialGradient>
    <!-- شعر 3D بني غامق بلمعة -->
    <radialGradient id="${g('hair')}" cx="35%" cy="22%" r="75%">
      <stop offset="0%" stop-color="#6b4b39"/>
      <stop offset="48%" stop-color="#2e1e15"/>
      <stop offset="100%" stop-color="#140c08"/>
    </radialGradient>
    <!-- شنب مصري منحوت -->
    <linearGradient id="${g('stache')}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#523728"/>
      <stop offset="45%" stop-color="#24160f"/>
      <stop offset="100%" stop-color="#120b07"/>
    </linearGradient>
    <!-- قزحية العين -->
    <radialGradient id="${g('eye')}" cx="38%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#5c3822"/>
      <stop offset="55%" stop-color="#23140b"/>
      <stop offset="100%" stop-color="#0d0704"/>
    </radialGradient>
    <!-- قميص أبيض -->
    <linearGradient id="${g('shirt')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#ebe4d8"/>
      <stop offset="100%" stop-color="#c4bab0"/>
    </linearGradient>
    <!-- صديري القهوجي الداكن -->
    <linearGradient id="${g('vest')}" x1="15%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="#4e5864"/>
      <stop offset="52%" stop-color="#252b33"/>
      <stop offset="100%" stop-color="#12161b"/>
    </linearGradient>
    <!-- مريلة كريمي -->
    <linearGradient id="${g('apron')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fffdf7"/>
      <stop offset="60%" stop-color="#f0e4cb"/>
      <stop offset="100%" stop-color="#ccb993"/>
    </linearGradient>
    <!-- بنطلون كحلي 3D -->
    <linearGradient id="${g('pants')}" x1="15%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#536d98"/>
      <stop offset="52%" stop-color="#2c3e5e"/>
      <stop offset="100%" stop-color="#162033"/>
    </linearGradient>
    <!-- جزمة بني بلمعة -->
    <linearGradient id="${g('shoe')}" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#a86a38"/>
      <stop offset="55%" stop-color="#6b3e1c"/>
      <stop offset="100%" stop-color="#3c200d"/>
    </linearGradient>
    <!-- صينية نحاس ذهبية -->
    <linearGradient id="${g('brass')}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#9e701a"/>
      <stop offset="22%" stop-color="#ffeaa1"/>
      <stop offset="50%" stop-color="#e3b142"/>
      <stop offset="78%" stop-color="#fff1b8"/>
      <stop offset="100%" stop-color="#7c5511"/>
    </linearGradient>
    <linearGradient id="${g('brassRim')}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#d49e32"/>
      <stop offset="100%" stop-color="#6c490d"/>
    </linearGradient>
    <!-- كوباية شاي ازاز -->
    <linearGradient id="${g('glass')}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.68)"/>
      <stop offset="30%" stop-color="rgba(218,242,248,0.25)"/>
      <stop offset="80%" stop-color="rgba(195,230,240,0.34)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0.58)"/>
    </linearGradient>
    <linearGradient id="${g('tea')}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f7aa42"/>
      <stop offset="38%" stop-color="#c96518"/>
      <stop offset="100%" stop-color="#733007"/>
    </linearGradient>
    <radialGradient id="${g('shadow')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(18,12,8,0.42)"/>
      <stop offset="70%" stop-color="rgba(18,12,8,0.16)"/>
      <stop offset="100%" stop-color="rgba(18,12,8,0)"/>
    </radialGradient>
    <linearGradient id="${g('goldBtn')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff0a6"/>
      <stop offset="100%" stop-color="#b9831a"/>
    </linearGradient>
  </defs>

  ${isHead ? '' : `<ellipse class="aw-ground-glow" cx="76" cy="166" rx="34" ry="8" fill="url(#${g('shadow')})"/>`}

  <g class="aw-rig">
    ${isHead ? '' : `
    <!-- نجوم احتفال 3D -->
    <g class="aw-sparkles">
      <path class="aw-sp1" d="M22 44 L25 51 L32 54 L25 57 L22 64 L19 57 L12 54 L19 51 Z" fill="#ffe47a" stroke="#a67213" stroke-width="1"/>
      <path class="aw-sp2" d="M132 14 L134 19 L139 21 L134 23 L132 28 L130 23 L125 21 L130 19 Z" fill="#fff3b0" stroke="#a67213" stroke-width="0.9"/>
      <circle class="aw-sp3" cx="138" cy="70" r="3.4" fill="#f6c945" stroke="#a67213" stroke-width="0.9"/>
      <circle class="aw-sp4" cx="18" cy="86" r="2.6" fill="#ff9e8a"/>
    </g>

    <!-- الأرجل والأحذية 3D -->
    <g class="aw-legs">
      <g class="aw-leg-l">
        <rect x="57" y="131" width="16" height="25" rx="7" fill="url(#${g('pants')})"/>
        <path d="M51 155 C51 148 58 147 68 147 C74 147 75 151 75 155 C75 160 72 162 63 162 C54 162 51 160 51 155 Z" fill="url(#${g('shoe')})"/>
        <ellipse cx="60" cy="152" rx="6" ry="2.2" fill="rgba(255,220,180,0.45)"/>
      </g>
      <g class="aw-leg-r">
        <rect x="79" y="131" width="16" height="25" rx="7" fill="url(#${g('pants')})"/>
        <path d="M77 155 C77 148 84 147 94 147 C100 147 101 151 101 155 C101 160 98 162 89 162 C80 162 77 160 77 155 Z" fill="url(#${g('shoe')})"/>
        <ellipse cx="86" cy="152" rx="6" ry="2.2" fill="rgba(255,220,180,0.45)"/>
      </g>
    </g>

    <!-- أذرع التمطّع (تظهر فقط في حالة stretch) -->
    <g class="aw-arms-stretch">
      <path d="M52 94 C38 78 30 58 34 38" stroke="url(#${g('shirt')})" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M35 42 C32 34 34 26 36 22" stroke="url(#${g('skin')})" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="36" cy="21" r="6.5" fill="url(#${g('skin')})"/>

      <path d="M100 94 C114 78 122 58 118 38" stroke="url(#${g('shirt')})" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M117 42 C120 34 118 26 116 22" stroke="url(#${g('skin')})" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="116" cy="21" r="6.5" fill="url(#${g('skin')})"/>
    </g>

    <!-- ذراع التحفيز (Thumbs Up 👍) -->
    <g class="aw-arm-thumb">
      <path d="M53 93 C39 98 33 105 33 111" stroke="url(#${g('shirt')})" stroke-width="13" stroke-linecap="round" fill="none"/>
      <path d="M34 110 C29 108 26 101 27 95" stroke="url(#${g('skin')})" stroke-width="9.5" stroke-linecap="round" fill="none"/>
      <!-- كف يد وإبهام مرفوع 3D -->
      <ellipse cx="26" cy="91" rx="8" ry="7.2" fill="url(#${g('skin')})"/>
      <path d="M24 86 C23 78 27 76 29.5 78 C31.5 80 30 86 29 88 Z" fill="url(#${g('skin')})"/>
      <ellipse cx="26" cy="80" rx="1.6" ry="2.2" fill="rgba(255,255,255,0.45)"/>
      <path d="M20 89 C23 89 26 90 28 90 M20 92.5 C23 92.5 26 93 28 93" stroke="rgba(160,96,58,0.45)" stroke-width="1" stroke-linecap="round"/>
    </g>

    <!-- الجسم والقميص والصديري والمريلة 3D -->
    <g class="aw-torso">
      <!-- القميص -->
      <rect x="49" y="84" width="54" height="50" rx="20" fill="url(#${g('shirt')})"/>
      <!-- الصديري -->
      <path d="M51 94 C51 87 58 84 67 84 L76 96 L85 84 C94 84 101 87 101 94 L100 128 C100 132 95 134 89 134 L63 134 C57 134 52 132 52 128 Z" fill="url(#${g('vest')})"/>
      <!-- ياقة القميص -->
      <path d="M64 84 L76 98 L88 84 Z" fill="url(#${g('shirt')})"/>
      <path d="M66 84 L76 93 L86 84" stroke="#cfc5b5" stroke-width="1.2" fill="none"/>
      <!-- ربطة عنق / فيونكة صغيرة أنيقة -->
      <path d="M71 89 L76 92 L81 89 L81 95 L76 92 L71 95 Z" fill="#c8382e"/>
      <circle cx="76" cy="92" r="2.2" fill="#e55248"/>
      <!-- أزرار نحاس لامعة -->
      <circle cx="76" cy="105" r="2.4" fill="url(#${g('goldBtn')})"/>
      <circle cx="76" cy="113" r="2.4" fill="url(#${g('goldBtn')})"/>
      <!-- لمعة خفيفة على الصديري -->
      <path d="M56 95 C56 90 60 88 63 88" stroke="rgba(255,255,255,0.2)" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <!-- المريلة الكريمي -->
      <path d="M53 118 L99 118 L101 139 C101 143 96 145 90 145 L62 145 C56 145 51 143 51 139 Z" fill="url(#${g('apron')})"/>
      <!-- حزام المريلة -->
      <rect x="51" y="116" width="50" height="5.5" rx="2.8" fill="#d9c6a0"/>
      <path d="M60 124 L60 142" stroke="rgba(160,130,85,0.24)" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M90 124 L90 142" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-linecap="round"/>
    </g>

    <!-- ذراع الصينية + صينية النحاس 3D + كوباية الشاي + البخار الحيّ -->
    <g class="aw-arm-tray">
      <path d="M99 93 C112 91 120 82 121 71" stroke="url(#${g('shirt')})" stroke-width="13" stroke-linecap="round" fill="none"/>
      <path d="M121 73 C122 65 123 60 123 56" stroke="url(#${g('skin')})" stroke-width="9.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="123" cy="57" rx="7.5" ry="4.5" fill="url(#${g('skin')})"/>

      <!-- الصينية النحاس 3D -->
      <g class="aw-tray-group">
        <ellipse cx="123" cy="54" rx="26" ry="7.2" fill="url(#${g('brassRim')})"/>
        <ellipse cx="123" cy="51.5" rx="26" ry="6.8" fill="url(#${g('brass')})"/>
        <ellipse cx="123" cy="51.2" rx="21.5" ry="4.6" fill="rgba(110,72,14,0.26)"/>
        <path d="M104 50 C110 47.5 118 47.5 124 48" stroke="rgba(255,255,255,0.75)" stroke-width="1.6" stroke-linecap="round" fill="none"/>

        <!-- كوباية الشاي الازاز 3D -->
        <g transform="translate(123, 51)">
          <!-- ظل الكوباية على الصينية -->
          <ellipse cx="0" cy="0.5" rx="9" ry="2.2" fill="rgba(80,45,8,0.4)"/>
          <!-- جسم الكوباية -->
          <path d="M-8.2 -24 L8.2 -24 L6.4 -0.6 C6.2 0.8 -6.2 0.8 -6.4 -0.6 Z" fill="url(#${g('glass')})" stroke="rgba(255,255,255,0.75)" stroke-width="0.9"/>
          <!-- الشاي الكهرماني -->
          <path d="M-7.1 -18.5 L7.1 -18.5 L5.9 -2.2 C5.7 -1.4 -5.7 -1.4 -5.9 -2.2 Z" fill="url(#${g('tea')})"/>
          <!-- سطح الشاي اللامع -->
          <ellipse cx="0" cy="-18.5" rx="7.1" ry="1.8" fill="#ffd99a"/>
          <!-- قاعدة ازاز شفافة -->
          <ellipse cx="0" cy="-0.4" rx="6.4" ry="1.6" fill="rgba(255,255,255,0.52)"/>
          <!-- لمعة عمودية حقيقية على الازاز -->
          <path d="M-4.6 -22.5 L-3.6 -3.5" stroke="rgba(255,255,255,0.72)" stroke-width="1.9" stroke-linecap="round"/>
          <!-- حافة الكوباية -->
          <ellipse cx="0" cy="-24" rx="8.2" ry="1.9" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.88)" stroke-width="1"/>
        </g>

        <!-- بخار حيّ متموج -->
        <g class="aw-steam-curls">
          <path class="aw-st1" d="M118 23 C115 18 121 14 118 8" stroke="#fff9eb" stroke-width="2.1" stroke-linecap="round" fill="none"/>
          <path class="aw-st2" d="M123 22 C126 16 120 11 123 4" stroke="#fff9eb" stroke-width="2.4" stroke-linecap="round" fill="none"/>
          <path class="aw-st3" d="M128 24 C126 19 131 15 128 10" stroke="#fff9eb" stroke-width="1.9" stroke-linecap="round" fill="none"/>
        </g>
      </g>
    </g>
    `}

    <!-- الرأس 3D -->
    <g class="aw-head">
      <!-- رقبة قصيرة بظل خفيف -->
      ${isHead ? '' : `<rect x="68" y="76" width="16" height="12" rx="6" fill="#c98758"/>`}

      <!-- الأذنين -->
      <ellipse cx="42" cy="52" rx="7" ry="8.5" fill="url(#${g('ear')})"/>
      <ellipse cx="43.5" cy="52.5" rx="3.2" ry="4.4" fill="rgba(165,95,55,0.38)"/>
      <ellipse cx="110" cy="52" rx="7" ry="8.5" fill="url(#${g('ear')})"/>
      <ellipse cx="108.5" cy="52.5" rx="3.2" ry="4.4" fill="rgba(165,95,55,0.38)"/>

      <!-- الوجه الكروي الناعم (Pixar Chibi Head) -->
      <path d="M44 48 C44 26 57 18 76 18 C95 18 108 26 108 48 C108 71 95 83 76 83 C57 83 44 71 44 48 Z" fill="url(#${g('skin')})"/>

      <!-- خدود وردية دافية -->
      <ellipse cx="56" cy="60" rx="7.5" ry="4.4" fill="#f07864" opacity="0.34"/>
      <ellipse cx="96" cy="60" rx="7.5" ry="4.4" fill="#f07864" opacity="0.34"/>

      <!-- الشعر 3D المجسّم بلمعة -->
      <path d="M42 46 C40 24 54 10 76 10 C98 10 112 24 110 46 C106 37 99 30 89 31 C82 32 77 27 71 27 C60 27 50 32 42 46 Z" fill="url(#${g('hair')})"/>
      <path d="M58 14 C64 8 78 6 88 12 C94 15 97 21 93 25 C84 21 71 19 58 22 Z" fill="url(#${g('hair')})"/>
      <!-- لمعة الشعر -->
      <path d="M58 20 C67 14 82 14 91 19" stroke="rgba(255,235,215,0.3)" stroke-width="3.2" stroke-linecap="round" fill="none"/>

      <!-- حواجب معبرة -->
      <path d="M55 40 C59 36.5 66 36.5 69 39" stroke="#2c1c13" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      <path d="M83 39 C86 36.5 93 36.5 97 40" stroke="#2c1c13" stroke-width="3.2" stroke-linecap="round" fill="none"/>

      <!-- العينين المفتوحتين بلمعتين (تبديل مع الرمش) -->
      <g class="aw-eyes-open">
        <g transform="translate(62, 50)">
          <ellipse cx="0" cy="0" rx="6.6" ry="7.4" fill="#ffffff"/>
          <ellipse cx="0.6" cy="0.5" rx="5.2" ry="5.9" fill="url(#${g('eye')})"/>
          <circle cx="-1.6" cy="-2.2" r="2.1" fill="#ffffff"/>
          <circle cx="2.0" cy="2.1" r="1.0" fill="rgba(255,255,255,0.85)"/>
        </g>
        <g transform="translate(90, 50)">
          <ellipse cx="0" cy="0" rx="6.6" ry="7.4" fill="#ffffff"/>
          <ellipse cx="-0.4" cy="0.5" rx="5.2" ry="5.9" fill="url(#${g('eye')})"/>
          <circle cx="-2.0" cy="-2.2" r="2.1" fill="#ffffff"/>
          <circle cx="1.6" cy="2.1" r="1.0" fill="rgba(255,255,255,0.85)"/>
        </g>
      </g>

      <!-- عينين فرحانين (cheer) -->
      <g class="aw-eyes-happy">
        <path d="M55 52 C58 44 66 44 69 52" stroke="#1f130c" stroke-width="3.6" stroke-linecap="round" fill="none"/>
        <path d="M83 52 C86 44 94 44 97 52" stroke="#1f130c" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      </g>

      <!-- عينين نايمتين (sleep) -->
      <g class="aw-eyes-sleep">
        <path d="M55 50 C58 55 66 55 69 50" stroke="#2c1c13" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <path d="M83 50 C86 55 94 55 97 50" stroke="#2c1c13" stroke-width="3.2" stroke-linecap="round" fill="none"/>
      </g>

      <!-- الأنف 3D الصغير -->
      <ellipse cx="76" cy="57.5" rx="4.4" ry="3.2" fill="#e5a272"/>
      <ellipse cx="74.8" cy="56.4" rx="1.6" ry="1.0" fill="rgba(255,245,230,0.65)"/>

      <!-- الابتسامة -->
      <g class="aw-mouth-smile">
        <path d="M67 69 C70 76 82 76 85 69 Z" fill="#a83d38"/>
        <path d="M69 69.2 C72 72.5 80 72.5 83 69.2 Z" fill="#ffffff"/>
        <path d="M71 74 C74 75.8 78 75.8 81 74" fill="#ea7d76"/>
      </g>
      <path class="aw-mouth-sleep" d="M72 70 C74.5 72.2 77.5 72.2 80 70" stroke="#9e5a3e" stroke-width="2.1" stroke-linecap="round" fill="none"/>

      <!-- الشنب المصري 3D المنحوت -->
      <path d="M76 62.5 C71 58.2 61 59.5 58 66 C57 68 60 69.5 64 67.5 C68 65.5 73 66.2 76 64.5 C79 66.2 84 65.5 88 67.5 C92 69.5 95 68 94 66 C91 59.5 81 58.2 76 62.5 Z" fill="url(#${g('stache')})"/>
      <path d="M63 63 C67 61 72 61.5 75 63.2 M77 63.2 C80 61.5 85 61 89 63" stroke="rgba(255,225,200,0.28)" stroke-width="1.4" stroke-linecap="round" fill="none"/>
    </g>
  </g>
</svg>`;
  }

  function mountAhwagi3D(containerEl, opts = {}) {
    if (!containerEl) return;
    uidCounter += 1;
    const mode = opts.mode === 'head' ? 'head' : 'full';
    const state = opts.state || 'idle';
    containerEl.dataset.ahwagiMounted = mode;
    containerEl.dataset.state = state;
    containerEl.innerHTML = buildAhwagiSvg(uidCounter, mode);
  }

  function setAhwagiState(containerEl, state) {
    if (!containerEl) return;
    if (!containerEl.dataset.ahwagiMounted) {
      mountAhwagi3D(containerEl, { mode: 'full', state: state || 'idle' });
      return;
    }
    const valid = ['idle', 'serve', 'walk', 'cheer', 'squash', 'sleep', 'stretch'];
    const next = valid.includes(state) ? state : 'idle';
    if (containerEl.dataset.state !== next) {
      containerEl.dataset.state = next;
    }
  }

  window.mountAhwagi3D = mountAhwagi3D;
  window.setAhwagiState = setAhwagiState;
})();
