/**
 * src/ahwagi-3d.js
 * -----------------------------------------------------------------------------
 * شخصية "سعي" 3D الناعمة (Articulated Volumetric 3D-Shaded SVG Rig):
 * - تدعم اختيار المستخدم: ولد (boy) أو بنت (girl) مع مزامنة فورية في كل النوافذ
 * - تدعم ملابس عادية يومية (casual) أو ملابس صلاة (prayer):
 *   • ولد عادي: شاب ودود بدون شنب بهودي/سويت شيرت بترولي مريح + تلويح وتحفيز 👍
 *   • ولد صلاة: جلابية مصرية بيضاء مطرّزة + طاقية بيضاء + سبحة ذهبية
 *   • بنت عادية: شابة محجبة بحجاب وردي-موف دافئ + تونيك بترولي محتشم + تلويح وتحفيز 👍
 *   • بنت صلاة: إسدال صلاة أنيق بلون عاجي-نعناعي هادئ + سبحة ذهبية
 * - 60fps CSS Motion Graphics لكل الحالات (idle/serve/walk/cheer/squash/sleep/stretch)
 */
(function initAhwagi3DRig() {
  let uidCounter = 0;
  let globalGender =
    window.__appThemeState && window.__appThemeState.characterGender === 'girl'
      ? 'girl'
      : 'boy';
  const mountedHosts = new Set();

  function buildSharedDefs(g) {
    return `
    <radialGradient id="${g('skin')}" cx="36%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#ffe7ca"/>
      <stop offset="52%" stop-color="#f2bd8b"/>
      <stop offset="100%" stop-color="#c68455"/>
    </radialGradient>
    <radialGradient id="${g('ear')}" cx="40%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#f4c496"/>
      <stop offset="100%" stop-color="#b9784c"/>
    </radialGradient>
    <radialGradient id="${g('hair')}" cx="35%" cy="22%" r="75%">
      <stop offset="0%" stop-color="#6b4b39"/>
      <stop offset="48%" stop-color="#2e1e15"/>
      <stop offset="100%" stop-color="#140c08"/>
    </radialGradient>
    <radialGradient id="${g('eye')}" cx="38%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#5c3822"/>
      <stop offset="55%" stop-color="#23140b"/>
      <stop offset="100%" stop-color="#0d0704"/>
    </radialGradient>
    <linearGradient id="${g('tealTop')}" x1="15%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="#37aba3"/>
      <stop offset="52%" stop-color="#1f7f7a"/>
      <stop offset="100%" stop-color="#0f4744"/>
    </linearGradient>
    <linearGradient id="${g('creamTop')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#f2e9d8"/>
      <stop offset="100%" stop-color="#d2c3a8"/>
    </linearGradient>
    <linearGradient id="${g('pants')}" x1="15%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#536d98"/>
      <stop offset="52%" stop-color="#2c3e5e"/>
      <stop offset="100%" stop-color="#162033"/>
    </linearGradient>
    <linearGradient id="${g('shoe')}" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#a86a38"/>
      <stop offset="55%" stop-color="#6b3e1c"/>
      <stop offset="100%" stop-color="#3c200d"/>
    </linearGradient>
    <linearGradient id="${g('galabeya')}" x1="12%" y1="0%" x2="92%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#f6efe2"/>
      <stop offset="100%" stop-color="#d7cab2"/>
    </linearGradient>
    <linearGradient id="${g('taqiyah')}" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#f2ebd9"/>
      <stop offset="100%" stop-color="#d1c4a8"/>
    </linearGradient>
    <linearGradient id="${g('hijab')}" x1="18%" y1="8%" x2="85%" y2="95%">
      <stop offset="0%" stop-color="#d89aa4"/>
      <stop offset="48%" stop-color="#b87380"/>
      <stop offset="100%" stop-color="#7f4550"/>
    </linearGradient>
    <linearGradient id="${g('isdal')}" x1="16%" y1="4%" x2="88%" y2="96%">
      <stop offset="0%" stop-color="#fefcf7"/>
      <stop offset="46%" stop-color="#e5f0ec"/>
      <stop offset="100%" stop-color="#b9cfc7"/>
    </linearGradient>
    <linearGradient id="${g('sageTrim')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#589b91"/>
      <stop offset="100%" stop-color="#2c635c"/>
    </linearGradient>
    <linearGradient id="${g('goldAccent')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff0b0"/>
      <stop offset="50%" stop-color="#e5b84b"/>
      <stop offset="100%" stop-color="#ad7c1a"/>
    </linearGradient>
    <radialGradient id="${g('shadow')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(18,12,8,0.40)"/>
      <stop offset="70%" stop-color="rgba(18,12,8,0.15)"/>
      <stop offset="100%" stop-color="rgba(18,12,8,0)"/>
    </radialGradient>`;
  }

  function buildSparkles() {
    return `
    <g class="aw-sparkles">
      <path class="aw-sp1" d="M22 44 L25 51 L32 54 L25 57 L22 64 L19 57 L12 54 L19 51 Z" fill="#ffe47a" stroke="#a67213" stroke-width="1"/>
      <path class="aw-sp2" d="M132 14 L134 19 L139 21 L134 23 L132 28 L130 23 L125 21 L130 19 Z" fill="#fff3b0" stroke="#a67213" stroke-width="0.9"/>
      <circle class="aw-sp3" cx="138" cy="70" r="3.4" fill="#f6c945" stroke="#a67213" stroke-width="0.9"/>
      <circle class="aw-sp4" cx="18" cy="86" r="2.6" fill="#ff9e8a"/>
    </g>`;
  }

  function buildShoes(g) {
    return `
      <g class="aw-leg-l">
        <path d="M51 155 C51 148 58 147 68 147 C74 147 75 151 75 155 C75 160 72 162 63 162 C54 162 51 160 51 155 Z" fill="url(#${g('shoe')})"/>
        <ellipse cx="60" cy="152" rx="6" ry="2.2" fill="rgba(255,220,180,0.45)"/>
      </g>
      <g class="aw-leg-r">
        <path d="M77 155 C77 148 84 147 94 147 C100 147 101 151 101 155 C101 160 98 162 89 162 C80 162 77 160 77 155 Z" fill="url(#${g('shoe')})"/>
        <ellipse cx="86" cy="152" rx="6" ry="2.2" fill="rgba(255,220,180,0.45)"/>
      </g>`;
  }

  function buildStretchArms(g, sleeveGrad) {
    return `
    <g class="aw-arms-stretch">
      <path d="M52 94 C38 78 30 58 34 38" stroke="url(#${g(sleeveGrad)})" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M35 42 C32 34 34 26 36 22" stroke="url(#${g('skin')})" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="36" cy="21" r="6.5" fill="url(#${g('skin')})"/>
      <path d="M100 94 C114 78 122 58 118 38" stroke="url(#${g(sleeveGrad)})" stroke-width="14" stroke-linecap="round" fill="none"/>
      <path d="M117 42 C120 34 118 26 116 22" stroke="url(#${g('skin')})" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="116" cy="21" r="6.5" fill="url(#${g('skin')})"/>
    </g>`;
  }

  function buildThumbsUpArm(g, sleeveGrad) {
    return `
    <g class="aw-arm-thumb">
      <path d="M53 93 C39 98 33 105 33 111" stroke="url(#${g(sleeveGrad)})" stroke-width="13.5" stroke-linecap="round" fill="none"/>
      <path d="M34 110 C29 108 26 101 27 95" stroke="url(#${g('skin')})" stroke-width="9.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="26" cy="91" rx="8" ry="7.2" fill="url(#${g('skin')})"/>
      <path d="M24 86 C23 78 27 76 29.5 78 C31.5 80 30 86 29 88 Z" fill="url(#${g('skin')})"/>
      <ellipse cx="26" cy="80" rx="1.6" ry="2.2" fill="rgba(255,255,255,0.45)"/>
      <path d="M20 89 C23 89 26 90 28 90 M20 92.5 C23 92.5 26 93 28 93" stroke="rgba(160,96,58,0.45)" stroke-width="1" stroke-linecap="round"/>
    </g>`;
  }

  function buildWaveArm(g, sleeveGrad, withTasbih) {
    const tasbih = withTasbih
      ? `
      <g class="aw-tasbih">
        <path d="M124 68 C117 75 117 89 124 94 C131 89 131 75 124 68 Z" fill="none" stroke="url(#${g('goldAccent')})" stroke-width="2.1" stroke-dasharray="1 4.2" stroke-linecap="round"/>
        <circle cx="124" cy="68" r="2.2" fill="#d4a640"/>
        <circle cx="119" cy="75" r="2.2" fill="#c99326"/>
        <circle cx="119" cy="83" r="2.2" fill="#e5b84b"/>
        <circle cx="124" cy="91" r="2.4" fill="#b9831a"/>
        <circle cx="129" cy="83" r="2.2" fill="#e5b84b"/>
        <circle cx="129" cy="75" r="2.2" fill="#c99326"/>
        <path d="M124 93 L124 101" stroke="#c99326" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M122.2 100.5 L125.8 100.5 L124.8 105 L123.2 105 Z" fill="#e5b84b"/>
      </g>`
      : '';
    return `
    <g class="aw-arm-tray">
      <path d="M99 93 C112 91 121 82 122 70" stroke="url(#${g(sleeveGrad)})" stroke-width="13.5" stroke-linecap="round" fill="none"/>
      <path d="M122 71 C123 64 123.5 59 123.5 56" stroke="url(#${g('skin')})" stroke-width="9" stroke-linecap="round" fill="none"/>
      <!-- كف يد مرفوعة تلوّح بودّ -->
      <g transform="translate(123.5, 53)">
        <ellipse cx="0" cy="0" rx="7.2" ry="7.6" fill="url(#${g('skin')})"/>
        <path d="M-6 2 C-10 0 -11 -4 -8 -5 C-6 -5.5 -4.5 -2 -4 0 Z" fill="url(#${g('skin')})"/>
        <rect x="-5.5" y="-11" width="3" height="6.8" rx="1.5" fill="url(#${g('skin')})"/>
        <rect x="-1.8" y="-12.5" width="3" height="8" rx="1.5" fill="url(#${g('skin')})"/>
        <rect x="2" y="-11.5" width="3" height="7.4" rx="1.5" fill="url(#${g('skin')})"/>
        <rect x="5.2" y="-8.5" width="2.6" height="5.8" rx="1.3" fill="url(#${g('skin')})"/>
      </g>
      ${tasbih}
    </g>`;
  }

  function buildFaceFeatures(g, isGirl) {
    const lashes = isGirl
      ? `
        <path d="M56 46 L53.5 43.5 M68 46 L70 43.8" stroke="#23140b" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M84 46 L82 43.8 M96 46 L98.5 43.5" stroke="#23140b" stroke-width="1.4" stroke-linecap="round"/>`
      : '';
    return `
      <!-- خدود وردية دافية -->
      <ellipse cx="56" cy="60" rx="7.5" ry="4.4" fill="#f07864" opacity="0.34"/>
      <ellipse cx="96" cy="60" rx="7.5" ry="4.4" fill="#f07864" opacity="0.34"/>

      <!-- حواجب معبرة -->
      <path d="M55 40 C59 36.5 66 36.5 69 39" stroke="#2c1c13" stroke-width="${isGirl ? '2.4' : '3.0'}" stroke-linecap="round" fill="none"/>
      <path d="M83 39 C86 36.5 93 36.5 97 40" stroke="#2c1c13" stroke-width="${isGirl ? '2.4' : '3.0'}" stroke-linecap="round" fill="none"/>

      <!-- العينين المفتوحتين بلمعتين (تبديل مع الرمش) -->
      <g class="aw-eyes-open">
        ${lashes}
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
        <path d="M55 52 C58 44 66 44 69 52" stroke="#1f130c" stroke-width="3.4" stroke-linecap="round" fill="none"/>
        <path d="M83 52 C86 44 94 44 97 52" stroke="#1f130c" stroke-width="3.4" stroke-linecap="round" fill="none"/>
      </g>

      <!-- عينين نايمتين (sleep) -->
      <g class="aw-eyes-sleep">
        <path d="M55 50 C58 55 66 55 69 50" stroke="#2c1c13" stroke-width="3.0" stroke-linecap="round" fill="none"/>
        <path d="M83 50 C86 55 94 55 97 50" stroke="#2c1c13" stroke-width="3.0" stroke-linecap="round" fill="none"/>
      </g>

      <!-- الأنف 3D الصغير -->
      <ellipse cx="76" cy="57.5" rx="4.0" ry="2.9" fill="#e5a272"/>
      <ellipse cx="74.8" cy="56.4" rx="1.4" ry="0.9" fill="rgba(255,245,230,0.65)"/>

      <!-- الابتسامة الودودة (بدون شنب) -->
      <g class="aw-mouth-smile">
        <path d="M66 67 C69 75.5 83 75.5 86 67 Z" fill="#a83d38"/>
        <path d="M68.5 67.4 C71.5 71 80.5 71 83.5 67.4 Z" fill="#ffffff"/>
        <path d="M70.5 72.8 C74 74.8 78 74.8 81.5 72.8" fill="#ea7d76"/>
      </g>
      <path class="aw-mouth-sleep" d="M71.5 69 C74.2 71.5 77.8 71.5 80.5 69" stroke="#9e5a3e" stroke-width="2.1" stroke-linecap="round" fill="none"/>`;
  }

  function buildBoyHead(g, isPrayer, isHead) {
    const taqiyah = isPrayer
      ? `
      <!-- طاقية بيضاء أنيقة 3D -->
      <g class="aw-taqiyah">
        <path d="M48 31 C49 12 61 6 76 6 C91 6 103 12 104 31 C96 26 86 24 76 24 C66 24 56 26 48 31 Z" fill="url(#${g('taqiyah')})" stroke="#d0c2a7" stroke-width="1"/>
        <path d="M48.5 29 C56 24 66 22.5 76 22.5 C86 22.5 96 24 103.5 29" stroke="#d4a640" stroke-width="2.2" fill="none" stroke-dasharray="3.2 2.2"/>
        <path d="M58 14 C65 9.5 78 8.5 88 12.5" stroke="rgba(255,255,255,0.85)" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      </g>`
      : '';
    return `
    <g class="aw-head">
      ${isHead ? '' : `<rect x="68" y="76" width="16" height="12" rx="6" fill="#c98758"/>`}
      <ellipse cx="42" cy="52" rx="7" ry="8.5" fill="url(#${g('ear')})"/>
      <ellipse cx="43.5" cy="52.5" rx="3.2" ry="4.4" fill="rgba(165,95,55,0.38)"/>
      <ellipse cx="110" cy="52" rx="7" ry="8.5" fill="url(#${g('ear')})"/>
      <ellipse cx="108.5" cy="52.5" rx="3.2" ry="4.4" fill="rgba(165,95,55,0.38)"/>

      <path d="M44 48 C44 26 57 18 76 18 C95 18 108 26 108 48 C108 71 95 83 76 83 C57 83 44 71 44 48 Z" fill="url(#${g('skin')})"/>

      <!-- شعر 3D ناعم بدون شنب -->
      <path d="M42 46 C40 24 54 11 76 11 C98 11 112 24 110 46 C106 37 99 30 89 31 C82 32 77 27 71 27 C60 27 50 32 42 46 Z" fill="url(#${g('hair')})"/>
      ${isPrayer ? '' : `
      <path d="M58 14 C64 8 78 6 88 12 C94 15 97 21 93 25 C84 21 71 19 58 22 Z" fill="url(#${g('hair')})"/>
      <path d="M58 20 C67 14 82 14 91 19" stroke="rgba(255,235,215,0.32)" stroke-width="3.2" stroke-linecap="round" fill="none"/>`}

      ${taqiyah}
      ${buildFaceFeatures(g, false)}
    </g>`;
  }

  function buildGirlHead(g, isPrayer, isHead) {
    const wrapGrad = isPrayer ? 'isdal' : 'hijab';
    const trimColor = isPrayer ? '#3b7f76' : '#f0cdd3';
    const strokeCol = isPrayer ? '#b7cdc5' : '#6e3a44';
    return `
    <g class="aw-head">
      ${isHead ? '' : `<rect x="68" y="76" width="16" height="12" rx="6" fill="#c98758"/>`}

      <!-- حجاب / طرحة إسدال 3D ملفوفة بنعومة حول الوجه والكتفين -->
      <path d="M35 52 C35 20 52 9 76 9 C100 9 117 20 117 52 C117 77 104 94 76 96 C48 94 35 77 35 52 Z" fill="url(#${g(wrapGrad)})" stroke="${strokeCol}" stroke-width="1"/>
      <!-- لمعة ناعمة على الحجاب -->
      <path d="M50 22 C60 13 84 12 97 21" stroke="rgba(255,255,255,0.4)" stroke-width="3.5" stroke-linecap="round" fill="none"/>

      <!-- شريط بونيه علوي متناسق -->
      <path d="M46 35 C52 20 64 16 76 16 C88 16 100 20 106 35 C98 28 87 24 76 24 C65 24 54 28 46 35 Z" fill="${trimColor}" opacity="0.9"/>

      <!-- الوجه الكروي الناعم -->
      <path d="M45 50 C45 28 57 20 76 20 C95 20 107 28 107 50 C107 71 95 82 76 82 C57 82 45 71 45 50 Z" fill="url(#${g('skin')})"/>

      <!-- ثنيات سفلية للحجاب / الإسدال -->
      <path d="M42 68 C49 82 62 88 76 88 C90 88 103 82 110 68 C108 82 95 94 76 95 C57 94 44 82 42 68 Z" fill="url(#${g(wrapGrad)})"/>
      <path d="M52 84 C62 90 88 90 99 84" stroke="${strokeCol}" stroke-width="1.4" opacity="0.45" fill="none" stroke-linecap="round"/>

      ${buildFaceFeatures(g, true)}
    </g>`;
  }

  function buildBody(g, gender, outfit) {
    if (gender === 'boy' && outfit === 'casual') {
      return `
      <!-- أرجل ببنطلون كحلي وأحذية -->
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
      ${buildStretchArms(g, 'tealTop')}
      ${buildThumbsUpArm(g, 'tealTop')}
      <!-- هودي / سويت شيرت بترولي مريح -->
      <g class="aw-torso">
        <rect x="49" y="84" width="54" height="51" rx="19" fill="url(#${g('tealTop')})"/>
        <path d="M62 84 C65 92 87 92 90 84" stroke="url(#${g('creamTop')})" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <!-- أربطة هودي كريمي -->
        <path d="M69 91 L68 104 M83 91 L84 104" stroke="#f5ecd7" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="68" cy="105" r="1.5" fill="#d4a640"/>
        <circle cx="84" cy="105" r="1.5" fill="#d4a640"/>
        <!-- جيب أمامي ناعم -->
        <path d="M60 116 L92 116 L96 128 L56 128 Z" fill="rgba(12,48,46,0.28)" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
        <!-- حافة سفلية -->
        <rect x="51" y="129" width="50" height="6.5" rx="3.2" fill="#13524f"/>
        <!-- لمعة 3D علوية -->
        <path d="M55 93 C55 89 58 87 61 87" stroke="rgba(255,255,255,0.28)" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      </g>
      ${buildWaveArm(g, 'tealTop', false)}`;
    }

    if (gender === 'boy' && outfit === 'prayer') {
      return `
      <!-- أحذية ظاهرة أسفل الجلابية -->
      <g class="aw-legs">${buildShoes(g)}</g>
      ${buildStretchArms(g, 'galabeya')}
      ${buildThumbsUpArm(g, 'galabeya')}
      <!-- جلابية مصرية بيضاء أنيقة 3D -->
      <g class="aw-torso">
        <path d="M51 86 C55 81 97 81 101 86 L108 150 C108 154 96 156 76 156 C56 156 44 154 44 150 Z" fill="url(#${g('galabeya')})" stroke="#d0c3ab" stroke-width="1.2"/>
        <!-- ياقة وشق صدري بتطريز ذهبي هادئ -->
        <path d="M67 84 L76 92 L85 84" stroke="url(#${g('goldAccent')})" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
        <path d="M76 91 L76 116" stroke="url(#${g('goldAccent')})" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="76" cy="97" r="1.4" fill="#c99326"/>
        <circle cx="76" cy="104" r="1.4" fill="#c99326"/>
        <!-- ثنيات عمودية ناعمة للجلابية -->
        <path d="M61 104 C59 124 58 138 56 152" stroke="rgba(160,140,110,0.24)" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M91 104 C93 124 94 138 96 152" stroke="rgba(255,255,255,0.68)" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        <path d="M46 149 C60 153 92 153 106 149" stroke="#d4a640" stroke-width="1.4" opacity="0.55" fill="none"/>
      </g>
      ${buildWaveArm(g, 'galabeya', true)}`;
    }

    if (gender === 'girl' && outfit === 'casual') {
      return `
      <!-- بنطلون واسع محتشم وأحذية -->
      <g class="aw-legs">
        <g class="aw-leg-l">
          <rect x="55" y="133" width="18" height="23" rx="6" fill="url(#${g('pants')})"/>
          <path d="M51 155 C51 149 58 148 68 148 C74 148 75 151 75 155 C75 160 72 162 63 162 C54 162 51 160 51 155 Z" fill="url(#${g('shoe')})"/>
          <ellipse cx="60" cy="152" rx="5.5" ry="2" fill="rgba(255,220,180,0.4)"/>
        </g>
        <g class="aw-leg-r">
          <rect x="79" y="133" width="18" height="23" rx="6" fill="url(#${g('pants')})"/>
          <path d="M77 155 C77 149 84 148 94 148 C100 148 101 151 101 155 C101 160 98 162 89 162 C80 162 77 160 77 155 Z" fill="url(#${g('shoe')})"/>
          <ellipse cx="86" cy="152" rx="5.5" ry="2" fill="rgba(255,220,180,0.4)"/>
        </g>
      </g>
      ${buildStretchArms(g, 'tealTop')}
      ${buildThumbsUpArm(g, 'tealTop')}
      <!-- تونيك محتشم بترولي مع بلوزة كريمي -->
      <g class="aw-torso">
        <path d="M50 87 C55 83 97 83 102 87 L107 141 C107 145 94 147 76 147 C58 147 45 145 45 141 Z" fill="url(#${g('tealTop')})"/>
        <!-- بلوزة كريمي بالمنتصف -->
        <path d="M67 84 L85 84 L82 142 L70 142 Z" fill="url(#${g('creamTop')})"/>
        <!-- طرف الحجاب المنسدل على الصدر -->
        <path d="M44 85 C50 96 63 104 76 105 C89 104 102 96 108 85 C105 97 92 110 76 111 C60 110 47 97 44 85 Z" fill="url(#${g('hijab')})" opacity="0.96"/>
        <path d="M56 122 C65 124 87 124 96 122" stroke="rgba(255,255,255,0.22)" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
      ${buildWaveArm(g, 'tealTop', false)}`;
    }

    // girl + prayer (إسدال صلاة)
    return `
    <!-- أحذية ظاهرة أسفل الإسدال -->
    <g class="aw-legs">${buildShoes(g)}</g>
    ${buildStretchArms(g, 'isdal')}
    ${buildThumbsUpArm(g, 'isdal')}
    <!-- إسدال صلاة عاجي-نعناعي انسيابي 3D -->
    <g class="aw-torso">
      <path d="M48 85 C54 80 98 80 104 85 L112 151 C112 155 96 157 76 157 C56 157 40 155 40 151 Z" fill="url(#${g('isdal')})" stroke="#b7cdc5" stroke-width="1.2"/>
      <!-- خمار الإسدال المنسدل برقي على الصدر -->
      <path d="M42 84 C49 104 62 116 76 118 C90 116 103 104 110 84 C107 104 94 122 76 124 C58 122 45 104 42 84 Z" fill="url(#${g('isdal')})" stroke="url(#${g('sageTrim')})" stroke-width="1.6"/>
      <!-- تطريز ذهبي رقيق على الصدر -->
      <path d="M70 86 L76 94 L82 86" stroke="url(#${g('goldAccent')})" stroke-width="2" fill="none" stroke-linejoin="round"/>
      <!-- شريط نعناعي أنيق بالأسفل -->
      <path d="M42 146 C58 151 94 151 110 146 L112 152 C96 156 56 156 40 152 Z" fill="url(#${g('sageTrim')})" opacity="0.88"/>
      <path d="M58 122 C56 132 54 140 53 147" stroke="rgba(120,150,142,0.28)" stroke-width="2" stroke-linecap="round" fill="none"/>
      <path d="M94 122 C96 132 98 140 99 147" stroke="rgba(255,255,255,0.72)" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    </g>
    ${buildWaveArm(g, 'isdal', true)}`;
  }

  function buildCharacterSvg(id, opts = {}) {
    const mode = opts.mode === 'head' ? 'head' : 'full';
    const gender = opts.gender === 'girl' ? 'girl' : 'boy';
    const outfit = opts.outfit === 'prayer' ? 'prayer' : 'casual';
    const isHead = mode === 'head';
    const vb = isHead ? '24 4 102 92' : '0 0 156 178';
    const g = (name) => `aw${id}_${name}`;

    const headSvg =
      gender === 'girl'
        ? buildGirlHead(g, outfit === 'prayer', isHead)
        : buildBoyHead(g, outfit === 'prayer', isHead);

    return `
<svg class="aw-svg" viewBox="${vb}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>${buildSharedDefs(g)}</defs>
  ${isHead ? '' : `<ellipse class="aw-ground-glow" cx="76" cy="166" rx="34" ry="8" fill="url(#${g('shadow')})"/>`}
  <g class="aw-rig">
    ${isHead ? '' : buildSparkles()}
    ${isHead ? '' : buildBody(g, gender, outfit)}
    ${headSvg}
  </g>
</svg>`;
  }

  function renderHost(el) {
    if (!el || !el.isConnected) return;
    uidCounter += 1;
    const mode = el.dataset.ahwagiMounted === 'head' ? 'head' : 'full';
    const outfit = el.dataset.outfit === 'prayer' ? 'prayer' : 'casual';
    const gender = el.dataset.gender === 'girl' ? 'girl' : 'boy';
    el.innerHTML = buildCharacterSvg(uidCounter, { mode, gender, outfit });
  }

  function refreshAllMountedHosts(gender) {
    const nextGender = gender === 'girl' ? 'girl' : 'boy';
    globalGender = nextGender;
    for (const el of mountedHosts) {
      if (!el.isConnected) {
        mountedHosts.delete(el);
        continue;
      }
      if (el.dataset.gender !== nextGender) {
        el.dataset.gender = nextGender;
        renderHost(el);
      }
    }
  }

  function mountAhwagi3D(containerEl, opts = {}) {
    if (!containerEl) return;
    const mode = opts.mode === 'head' ? 'head' : 'full';
    const state = opts.state || 'idle';
    const outfit = opts.outfit === 'prayer' ? 'prayer' : 'casual';
    const gender =
      opts.gender === 'girl' || opts.gender === 'boy' ? opts.gender : globalGender;
    containerEl.dataset.ahwagiMounted = mode;
    containerEl.dataset.state = state;
    containerEl.dataset.outfit = outfit;
    containerEl.dataset.gender = gender;
    mountedHosts.add(containerEl);
    renderHost(containerEl);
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

  function setAhwagiOutfit(containerEl, outfit) {
    if (!containerEl) return;
    const next = outfit === 'prayer' ? 'prayer' : 'casual';
    if (!containerEl.dataset.ahwagiMounted) {
      mountAhwagi3D(containerEl, { mode: 'full', outfit: next, state: 'idle' });
      return;
    }
    if (containerEl.dataset.outfit !== next) {
      containerEl.dataset.outfit = next;
      renderHost(containerEl);
    }
  }

  function setAhwagiGender(containerEl, gender) {
    const next = gender === 'girl' ? 'girl' : 'boy';
    if (!containerEl) {
      refreshAllMountedHosts(next);
      return;
    }
    if (!containerEl.dataset.ahwagiMounted) {
      mountAhwagi3D(containerEl, { mode: 'full', gender: next, state: 'idle' });
      return;
    }
    if (containerEl.dataset.gender !== next) {
      containerEl.dataset.gender = next;
      renderHost(containerEl);
    }
  }

  window.addEventListener('app-theme-change', (e) => {
    const info = e && e.detail;
    if (info && (info.characterGender === 'boy' || info.characterGender === 'girl')) {
      refreshAllMountedHosts(info.characterGender);
    }
  });

  window.mountAhwagi3D = mountAhwagi3D;
  window.setAhwagiState = setAhwagiState;
  window.setAhwagiOutfit = setAhwagiOutfit;
  window.setAhwagiGender = setAhwagiGender;
})();
