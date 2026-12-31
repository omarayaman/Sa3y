/**
 * src/ahwagi-3d.js
 * -----------------------------------------------------------------------------
 * شخصية "سعي" 3D شبه الواقعية (Semi-Realistic Stylized 3D SVG Rig):
 * - نسب شاب/شابة عصرية متناسقة (ليست كرتونية/تشيبي) بملامح منحوتة وهادئة
 * - تدعم اختيار المستخدم: ولد (boy) أو بنت (girl) + اسم مخصص
 * - تدعم ملابس يومية (casual) أو ملابس صلاة (prayer: جلابية / إسدال + سبحة)
 * - مشاهد مكتب حقيقية كاملة عند المذاكرة والعمل:
 *   • study: جالس على مكتب خشب جوز + كرسي + أباجورة نحاس دافئة + كشكول سَعْي مفتوح وقلم
 *   • work:  جالس على المكتب + كرسي + لاب توب 3D مضيء بشعار السداسي الذهبي + كوب دافئ
 * - كل الحالات مدعومة بسلاسة 60fps:
 *   idle / serve / walk / cheer / squash / sleep / stretch / wink / peek / study / work / cool / play / surprise
 */
(function initAhwagi3DRig() {
  let uidCounter = 0;
  let globalGender =
    window.__appThemeState && window.__appThemeState.characterGender === 'girl'
      ? 'girl'
      : 'boy';
  const VALID_STYLES = ['casual', 'home', 'street'];
  const VALID_COLORS = ['teal', 'navy', 'burgundy', 'olive', 'plum', 'charcoal'];
  let globalStyle =
    window.__appThemeState && VALID_STYLES.includes(window.__appThemeState.buddyOutfit)
      ? window.__appThemeState.buddyOutfit
      : 'casual';
  let globalColor =
    window.__appThemeState && VALID_COLORS.includes(window.__appThemeState.buddyColor)
      ? window.__appThemeState.buddyColor
      : 'teal';
  const mountedHosts = new Set();
  const recolorCache = new Map();
  const srcImgCache = new Map();

  const COLOR_TARGETS = {
    navy:     { h: 218, sMul: 0.86, lMul: 0.82 },
    burgundy: { h: 348, sMul: 0.92, lMul: 0.78 },
    olive:    { h: 84,  sMul: 0.62, lMul: 0.88 },
    plum:     { h: 280, sMul: 0.72, lMul: 0.82 },
    charcoal: { h: 210, sMul: 0.10, lMul: 0.56 },
  };

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }

  function hslToRgb(h, s, l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const hp = ((h % 360) + 360) % 360 / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r = 0, g = 0, b = 0;
    if (hp < 1) { r = c; g = x; }
    else if (hp < 2) { r = x; g = c; }
    else if (hp < 3) { g = c; b = x; }
    else if (hp < 4) { g = x; b = c; }
    else if (hp < 5) { r = x; b = c; }
    else { r = c; b = x; }
    const m = l - c / 2;
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function getLoadedSrcImg(src) {
    if (srcImgCache.has(src)) return srcImgCache.get(src);
    const p = new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
    srcImgCache.set(src, p);
    return p;
  }

  function resolveBoySpriteSrc(mode, outfit, style, state) {
    const base = './assets/buddy/boy/';
    if (mode === 'head') return base + 'casual-head.webp';
    if (outfit === 'prayer') return base + 'prayer.webp';
    const st = VALID_STYLES.includes(style) ? style : 'casual';
    if (state === 'study') return base + st + '-study.webp';
    if (state === 'work') return base + st + '-work.webp';
    if (state === 'cool' || state === 'cheer') return base + st + '-cool.webp';
    if (state === 'sleep') return base + st + '-sleep.webp';
    return base + st + '-idle.webp';
  }

  function buildPixarSparklesSvg() {
    return `<svg class="aw-sparkles aw-pixar-sparkles" viewBox="0 0 160 180" aria-hidden="true">
      <path class="aw-sp1" d="M22 36 L25 43 L32 46 L25 49 L22 56 L19 49 L12 46 L19 43 Z" fill="#ffe686" stroke="#9e6e14" stroke-width="1"/>
      <path class="aw-sp2" d="M138 22 L140.5 27.5 L146 30 L140.5 32.5 L138 38 L135.5 32.5 L130 30 L135.5 27.5 Z" fill="#fff2b5" stroke="#9e6e14" stroke-width="0.9"/>
      <circle class="aw-sp3" cx="142" cy="70" r="3.2" fill="#f6c945" stroke="#9e6e14" stroke-width="0.8"/>
      <circle class="aw-sp4" cx="18" cy="86" r="2.5" fill="#4ce0d2"/>
    </svg>`;
  }

  function applySelectiveOutfitColor(hostEl, imgEl, src, color) {
    const reqId = (hostEl._pixarReqId || 0) + 1;
    hostEl._pixarReqId = reqId;
    if (!color || color === 'teal' || src.endsWith('prayer.webp') || !COLOR_TARGETS[color]) {
      imgEl.src = src;
      return;
    }
    const cacheKey = src + '|' + color;
    if (recolorCache.has(cacheKey)) {
      imgEl.src = recolorCache.get(cacheKey);
      return;
    }
    getLoadedSrcImg(src)
      .then((srcImg) => {
        if (hostEl._pixarReqId !== reqId || !imgEl.isConnected) return;
        const w = srcImg.naturalWidth;
        const h = srcImg.naturalHeight;
        if (!w || !h) { imgEl.src = src; return; }
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(srcImg, 0, 0);
        const id = ctx.getImageData(0, 0, w, h);
        const d = id.data;
        const tgt = COLOR_TARGETS[color];

        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 16) continue;
          const [hue, sat, lum] = rgbToHsl(d[i], d[i + 1], d[i + 2]);
          if (sat < 0.16 || lum < 0.06 || lum > 0.82) continue;
          // Smooth feathering strictly around deep teal clothing hues (136..222 deg)
          let blend = 0;
          if (hue >= 146 && hue <= 210) blend = 1;
          else if (hue > 134 && hue < 146) blend = (hue - 134) / 12;
          else if (hue > 210 && hue < 222) blend = (222 - hue) / 12;
          if (blend <= 0) continue;

          const ns = Math.max(0, Math.min(1, sat * tgt.sMul));
          const nl = Math.max(0.05, Math.min(0.9, lum * tgt.lMul));
          const [rr, gg, bb] = hslToRgb(tgt.h, ns, nl);
          d[i] = Math.round(d[i] + (rr - d[i]) * blend);
          d[i + 1] = Math.round(d[i + 1] + (gg - d[i + 1]) * blend);
          d[i + 2] = Math.round(d[i + 2] + (bb - d[i + 2]) * blend);
        }
        ctx.putImageData(id, 0, 0);
        const url = c.toDataURL('image/webp', 0.9);
        recolorCache.set(cacheKey, url);
        if (hostEl._pixarReqId === reqId && imgEl.isConnected) {
          imgEl.src = url;
        }
      })
      .catch(() => {
        if (hostEl._pixarReqId === reqId && imgEl.isConnected) imgEl.src = src;
      });
  }

  function buildSharedDefs(g) {
    return `
    <radialGradient id="${g('skin')}" cx="38%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#f7d3b3"/>
      <stop offset="52%" stop-color="#e3ad82"/>
      <stop offset="100%" stop-color="#b97f56"/>
    </radialGradient>
    <linearGradient id="${g('neck')}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#b0754d"/>
      <stop offset="48%" stop-color="#d8a074"/>
      <stop offset="100%" stop-color="#c98e62"/>
    </linearGradient>
    <radialGradient id="${g('ear')}" cx="40%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#e7b288"/>
      <stop offset="100%" stop-color="#b2744a"/>
    </radialGradient>
    <linearGradient id="${g('hair')}" x1="20%" y1="0%" x2="82%" y2="100%">
      <stop offset="0%" stop-color="#533a2b"/>
      <stop offset="46%" stop-color="#281a12"/>
      <stop offset="100%" stop-color="#140d09"/>
    </linearGradient>
    <radialGradient id="${g('iris')}" cx="36%" cy="34%" r="70%">
      <stop offset="0%" stop-color="#805334"/>
      <stop offset="55%" stop-color="#3c2314"/>
      <stop offset="100%" stop-color="#190e08"/>
    </radialGradient>
    <linearGradient id="${g('tealTop')}" x1="12%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#2c8f8a"/>
      <stop offset="52%" stop-color="#1b6764"/>
      <stop offset="100%" stop-color="#0f3e3c"/>
    </linearGradient>
    <linearGradient id="${g('creamTop')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbfaf6"/>
      <stop offset="68%" stop-color="#e8dfd0"/>
      <stop offset="100%" stop-color="#c8bca6"/>
    </linearGradient>
    <linearGradient id="${g('pants')}" x1="18%" y1="0%" x2="88%" y2="100%">
      <stop offset="0%" stop-color="#3e5370"/>
      <stop offset="55%" stop-color="#263448"/>
      <stop offset="100%" stop-color="#141d2a"/>
    </linearGradient>
    <linearGradient id="${g('sneakerUpper')}" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#2b4f60"/>
      <stop offset="100%" stop-color="#132530"/>
    </linearGradient>
    <linearGradient id="${g('shoe')}" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#8d5932"/>
      <stop offset="58%" stop-color="#5c361a"/>
      <stop offset="100%" stop-color="#311a0a"/>
    </linearGradient>
    <linearGradient id="${g('galabeya')}" x1="12%" y1="0%" x2="92%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="58%" stop-color="#f2eadb"/>
      <stop offset="100%" stop-color="#cfc1a8"/>
    </linearGradient>
    <linearGradient id="${g('taqiyah')}" x1="20%" y1="0%" x2="80%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#efe8d6"/>
      <stop offset="100%" stop-color="#c9bc9f"/>
    </linearGradient>
    <linearGradient id="${g('hijab')}" x1="16%" y1="8%" x2="86%" y2="96%">
      <stop offset="0%" stop-color="#bf828e"/>
      <stop offset="48%" stop-color="#985d69"/>
      <stop offset="100%" stop-color="#643640"/>
    </linearGradient>
    <linearGradient id="${g('isdal')}" x1="14%" y1="4%" x2="88%" y2="96%">
      <stop offset="0%" stop-color="#fdfbf6"/>
      <stop offset="48%" stop-color="#dfece7"/>
      <stop offset="100%" stop-color="#b0c7be"/>
    </linearGradient>
    <linearGradient id="${g('sageTrim')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4e8c83"/>
      <stop offset="100%" stop-color="#275751"/>
    </linearGradient>
    <linearGradient id="${g('goldAccent')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffefb0"/>
      <stop offset="50%" stop-color="#d8a83e"/>
      <stop offset="100%" stop-color="#9e6e14"/>
    </linearGradient>
    <linearGradient id="${g('deskTop')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#a67247"/>
      <stop offset="48%" stop-color="#7c4f2a"/>
      <stop offset="100%" stop-color="#563419"/>
    </linearGradient>
    <linearGradient id="${g('deskFront')}" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#6b4222"/>
      <stop offset="100%" stop-color="#3e2410"/>
    </linearGradient>
    <linearGradient id="${g('chairBack')}" x1="10%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#34495c"/>
      <stop offset="60%" stop-color="#202e3b"/>
      <stop offset="100%" stop-color="#121b24"/>
    </linearGradient>
    <radialGradient id="${g('lampLight')}" cx="50%" cy="15%" r="85%">
      <stop offset="0%" stop-color="#ffe899" stop-opacity="0.72"/>
      <stop offset="55%" stop-color="#f6c945" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#f6c945" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${g('laptopBody')}" x1="10%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#e1e8ee"/>
      <stop offset="48%" stop-color="#8d9eaa"/>
      <stop offset="100%" stop-color="#485764"/>
    </linearGradient>
    <linearGradient id="${g('laptopGlow')}" x1="50%" y1="100%" x2="50%" y2="0%">
      <stop offset="0%" stop-color="#4ce0d2" stop-opacity="0.58"/>
      <stop offset="52%" stop-color="#1f7f7a" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#f6c945" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${g('shades')}" x1="10%" y1="0%" x2="90%" y2="100%">
      <stop offset="0%" stop-color="#33414e"/>
      <stop offset="48%" stop-color="#141c24"/>
      <stop offset="100%" stop-color="#070b0e"/>
    </linearGradient>
    <radialGradient id="${g('shadow')}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(16,12,8,0.38)"/>
      <stop offset="72%" stop-color="rgba(16,12,8,0.14)"/>
      <stop offset="100%" stop-color="rgba(16,12,8,0)"/>
    </radialGradient>`;
  }

  function buildSparkles() {
    return `
    <g class="aw-sparkles">
      <path class="aw-sp1" d="M26 38 L28.5 44 L34.5 46.5 L28.5 49 L26 55 L23.5 49 L17.5 46.5 L23.5 44 Z" fill="#ffe686" stroke="#9e6e14" stroke-width="0.9"/>
      <path class="aw-sp2" d="M138 24 L140 28.5 L144.5 30.5 L140 32.5 L138 37 L136 32.5 L131.5 30.5 L136 28.5 Z" fill="#fff2b5" stroke="#9e6e14" stroke-width="0.8"/>
      <circle class="aw-sp3" cx="142" cy="70" r="3" fill="#f6c945" stroke="#9e6e14" stroke-width="0.8"/>
      <circle class="aw-sp4" cx="22" cy="84" r="2.2" fill="#4ce0d2"/>
    </g>`;
  }

  function buildChairBack(g) {
    return `
    <g class="aw-chair-back">
      <rect x="44" y="74" width="76" height="60" rx="16" fill="url(#${g('chairBack')})" stroke="#121920" stroke-width="1.6"/>
      <path d="M53 84 C65 79 99 79 111 84" stroke="rgba(255,255,255,0.12)" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      <rect x="52" y="88" width="60" height="36" rx="10" fill="rgba(255,255,255,0.035)" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>
    </g>`;
  }

  function buildDressShoes(g) {
    return `
      <g class="aw-leg-l">
        <path d="M56 172 C56 165 64 164 73 164 C78 164 79 169 79 173 C79 178 75 180 67 180 C59 180 56 177 56 172 Z" fill="url(#${g('shoe')})"/>
        <ellipse cx="66" cy="168.5" rx="5.4" ry="1.8" fill="rgba(255,220,185,0.34)"/>
      </g>
      <g class="aw-leg-r">
        <path d="M85 172 C85 165 93 164 102 164 C107 164 108 169 108 173 C108 178 104 180 96 180 C88 180 85 177 85 172 Z" fill="url(#${g('shoe')})"/>
        <ellipse cx="95" cy="168.5" rx="5.4" ry="1.8" fill="rgba(255,220,185,0.34)"/>
      </g>`;
  }

  function buildSneakers(g) {
    return `
      <g class="aw-leg-l">
        <rect x="64" y="138" width="15" height="33" rx="6" fill="url(#${g('pants')})"/>
        <path d="M57 173 C57 166 64 165 73 165 C79 165 80 169 80 174 L80 176 L57 176 Z" fill="url(#${g('sneakerUpper')})"/>
        <rect x="56" y="175" width="25" height="4.2" rx="2" fill="#f3f1eb" stroke="#1a242d" stroke-width="0.8"/>
        <path d="M62 168.5 L68 168.5 M63 171 L69 171" stroke="rgba(255,255,255,0.55)" stroke-width="1" stroke-linecap="round"/>
      </g>
      <g class="aw-leg-r">
        <rect x="85" y="138" width="15" height="33" rx="6" fill="url(#${g('pants')})"/>
        <path d="M84 173 C84 166 91 165 100 165 C106 165 107 169 107 174 L107 176 L84 176 Z" fill="url(#${g('sneakerUpper')})"/>
        <rect x="83" y="175" width="25" height="4.2" rx="2" fill="#f3f1eb" stroke="#1a242d" stroke-width="0.8"/>
        <path d="M90 168.5 L96 168.5 M91 171 L97 171" stroke="rgba(255,255,255,0.55)" stroke-width="1" stroke-linecap="round"/>
      </g>`;
  }

  function buildStretchArms(g, sleeveGrad) {
    return `
    <g class="aw-arms-stretch">
      <path d="M56 96 C43 79 38 56 42 36" stroke="url(#${g(sleeveGrad)})" stroke-width="13" stroke-linecap="round" fill="none"/>
      <path d="M42 40 C40 31 42 23 44 19" stroke="url(#${g('skin')})" stroke-width="8.5" stroke-linecap="round" fill="none"/>
      <circle cx="44" cy="18" r="5.4" fill="url(#${g('skin')})"/>
      <path d="M108 96 C121 79 126 56 122 36" stroke="url(#${g(sleeveGrad)})" stroke-width="13" stroke-linecap="round" fill="none"/>
      <path d="M122 40 C124 31 122 23 120 19" stroke="url(#${g('skin')})" stroke-width="8.5" stroke-linecap="round" fill="none"/>
      <circle cx="120" cy="18" r="5.4" fill="url(#${g('skin')})"/>
    </g>`;
  }

  function buildThumbsUpArm(g, sleeveGrad) {
    return `
    <g class="aw-arm-thumb">
      <path d="M56 96 C42 103 36 114 39 122" stroke="url(#${g(sleeveGrad)})" stroke-width="12.5" stroke-linecap="round" fill="none"/>
      <path d="M40 120 C35 117 32 110 33 103" stroke="url(#${g('skin')})" stroke-width="8.2" stroke-linecap="round" fill="none"/>
      <ellipse cx="32.5" cy="99" rx="6.6" ry="5.8" fill="url(#${g('skin')})"/>
      <path d="M31 94.5 C30.5 87 34 85.5 35.8 87.5 C37.2 89.2 35.8 94.5 35 96.5 Z" fill="url(#${g('skin')})"/>
      <path d="M27.5 97.5 L33.5 98 M27.5 100.5 L33.5 101" stroke="rgba(145,88,52,0.42)" stroke-width="0.9" stroke-linecap="round"/>
    </g>`;
  }

  function buildWaveArm(g, sleeveGrad, withTasbih) {
    const tasbih = withTasbih
      ? `
      <g class="aw-tasbih">
        <path d="M130 74 C123 82 123 96 130 101 C137 96 137 82 130 74 Z" fill="none" stroke="url(#${g('goldAccent')})" stroke-width="2" stroke-dasharray="1 4.2" stroke-linecap="round"/>
        <circle cx="130" cy="74" r="2.1" fill="#d4a640"/>
        <circle cx="125" cy="82" r="2.1" fill="#c99326"/>
        <circle cx="125" cy="90" r="2.1" fill="#e5b84b"/>
        <circle cx="130" cy="98" r="2.3" fill="#b9831a"/>
        <circle cx="135" cy="90" r="2.1" fill="#e5b84b"/>
        <circle cx="135" cy="82" r="2.1" fill="#c99326"/>
        <path d="M130 100 L130 108" stroke="#c99326" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M128.4 107.5 L131.6 107.5 L130.8 112 L129.2 112 Z" fill="#e5b84b"/>
      </g>`
      : '';
    return `
    <g class="aw-arm-tray">
      <path d="M108 96 C121 94 128 84 129 73" stroke="url(#${g(sleeveGrad)})" stroke-width="12.5" stroke-linecap="round" fill="none"/>
      <path d="M129 74 C130 68 130.5 63 130.5 60" stroke="url(#${g('skin')})" stroke-width="7.8" stroke-linecap="round" fill="none"/>
      <g transform="translate(130.5, 58)">
        <ellipse cx="0" cy="0" rx="5.8" ry="6.2" fill="url(#${g('skin')})"/>
        <path d="M-4.8 1.8 C-8.2 0 -9.2 -3.4 -6.6 -4.2 C-4.8 -4.6 -3.8 -1.6 -3.2 0 Z" fill="url(#${g('skin')})"/>
        <rect x="-4.4" y="-9.5" width="2.4" height="5.8" rx="1.2" fill="url(#${g('skin')})"/>
        <rect x="-1.4" y="-11" width="2.4" height="7" rx="1.2" fill="url(#${g('skin')})"/>
        <rect x="1.6" y="-10" width="2.4" height="6.3" rx="1.2" fill="url(#${g('skin')})"/>
        <rect x="4.3" y="-7.2" width="2.1" height="4.8" rx="1.05" fill="url(#${g('skin')})"/>
      </g>
      ${tasbih}
    </g>`;
  }

  function buildFaceFeatures(g, isGirl) {
    const browStroke = isGirl ? '1.9' : '2.4';
    const lashes = isGirl
      ? `<path d="M65.8 43.2 L64 41.2 M75.6 43.2 L77 41.6 M88.4 43.2 L87 41.6 M98.2 43.2 L100 41.2" stroke="#1e130c" stroke-width="1.2" stroke-linecap="round"/>`
      : '';
    return `
      <!-- ظلال طبيعية خفيفة تحت الوجنتين -->
      <ellipse cx="66.5" cy="54" rx="5.6" ry="2.8" fill="#d96e5a" opacity="0.18"/>
      <ellipse cx="97.5" cy="54" rx="5.6" ry="2.8" fill="#d96e5a" opacity="0.18"/>

      <!-- حواجب منحوتة طبيعية معبرة -->
      <g class="aw-brows">
        <path d="M64.5 39.2 C68 36.4 73.5 36.6 76.8 38.6" stroke="#23160f" stroke-width="${browStroke}" stroke-linecap="round" fill="none"/>
        <path d="M87.2 38.6 C90.5 36.6 96 36.4 99.5 39.2" stroke="#23160f" stroke-width="${browStroke}" stroke-linecap="round" fill="none"/>
      </g>

      <!-- عينين لوزيتين طبيعيتين بلمعة دقيقة -->
      <g class="aw-eyes-open">
        ${lashes}
        <g transform="translate(71, 46)">
          <path d="M-5.8 0 C-4.4 -4 4.4 -4 5.8 0 C4.4 3.4 -4.4 3.4 -5.8 0 Z" fill="#fbfaf8"/>
          <circle cx="0.2" cy="0" r="3.4" fill="url(#${g('iris')})"/>
          <circle cx="0.2" cy="0" r="1.55" fill="#100906"/>
          <circle cx="-1.1" cy="-1.2" r="1.05" fill="#ffffff"/>
          <path d="M-6 -0.2 C-4.2 -4.2 4.2 -4.2 6 -0.2" stroke="#1e130c" stroke-width="1.55" stroke-linecap="round" fill="none"/>
        </g>
        <g transform="translate(93, 46)">
          <path d="M-5.8 0 C-4.4 -4 4.4 -4 5.8 0 C4.4 3.4 -4.4 3.4 -5.8 0 Z" fill="#fbfaf8"/>
          <circle cx="-0.2" cy="0" r="3.4" fill="url(#${g('iris')})"/>
          <circle cx="-0.2" cy="0" r="1.55" fill="#100906"/>
          <circle cx="-1.4" cy="-1.2" r="1.05" fill="#ffffff"/>
          <path d="M-6 -0.2 C-4.2 -4.2 4.2 -4.2 6 -0.2" stroke="#1e130c" stroke-width="1.55" stroke-linecap="round" fill="none"/>
        </g>
      </g>

      <!-- عينين مبتسمتين (cheer / play) -->
      <g class="aw-eyes-happy">
        <path d="M65.5 47 C68 42.2 74 42.2 76.5 47" stroke="#1e130c" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="M87.5 47 C90 42.2 96 42.2 98.5 47" stroke="#1e130c" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      </g>

      <!-- غمزة واثقة (wink) -->
      <g class="aw-eyes-wink">
        <g transform="translate(71, 46)">
          <path d="M-5.8 0 C-4.4 -4 4.4 -4 5.8 0 C4.4 3.4 -4.4 3.4 -5.8 0 Z" fill="#fbfaf8"/>
          <circle cx="0.2" cy="0" r="3.4" fill="url(#${g('iris')})"/>
          <circle cx="0.2" cy="0" r="1.55" fill="#100906"/>
          <circle cx="-1.1" cy="-1.2" r="1.05" fill="#ffffff"/>
          <path d="M-6 -0.2 C-4.2 -4.2 4.2 -4.2 6 -0.2" stroke="#1e130c" stroke-width="1.55" stroke-linecap="round" fill="none"/>
        </g>
        <path d="M87.5 46.5 C90 42.5 96 42.5 98.5 46.5" stroke="#1e130c" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      </g>

      <!-- نظرة فضولية ناحية التايمر (peek) -->
      <g class="aw-eyes-peek">
        <g transform="translate(71, 46)">
          <path d="M-5.8 0 C-4.4 -4 4.4 -4 5.8 0 C4.4 3.4 -4.4 3.4 -5.8 0 Z" fill="#fbfaf8"/>
          <circle cx="-2.1" cy="0" r="3.1" fill="url(#${g('iris')})"/>
          <circle cx="-2.1" cy="0" r="1.4" fill="#100906"/>
          <circle cx="-3.1" cy="-1.1" r="0.95" fill="#ffffff"/>
          <path d="M-6 -0.2 C-4.2 -4.2 4.2 -4.2 6 -0.2" stroke="#1e130c" stroke-width="1.55" stroke-linecap="round" fill="none"/>
        </g>
        <g transform="translate(93, 46)">
          <path d="M-5.8 0 C-4.4 -4 4.4 -4 5.8 0 C4.4 3.4 -4.4 3.4 -5.8 0 Z" fill="#fbfaf8"/>
          <circle cx="-2.1" cy="0" r="3.1" fill="url(#${g('iris')})"/>
          <circle cx="-2.1" cy="0" r="1.4" fill="#100906"/>
          <circle cx="-3.1" cy="-1.1" r="0.95" fill="#ffffff"/>
          <path d="M-6 -0.2 C-4.2 -4.2 4.2 -4.2 6 -0.2" stroke="#1e130c" stroke-width="1.55" stroke-linecap="round" fill="none"/>
        </g>
      </g>

      <!-- نضارة شمس عصرية أنيقة (cool) -->
      <g class="aw-shades">
        <path d="M58 44.5 L61.5 44.5 M102.5 44.5 L106 44.5" stroke="#c99326" stroke-width="2" stroke-linecap="round"/>
        <path d="M61 42.5 C61 41 62.5 40 65.5 40 L76 40 C79 40 80.5 41.5 80 44.5 L79.2 48.8 C78.5 51.2 75 52.8 70.5 52.8 C65 52.8 61.5 51 61 47.6 Z" fill="url(#${g('shades')})" stroke="#d4a640" stroke-width="1.35"/>
        <path d="M84 44.5 C83.5 41.5 85 40 88 40 L98.5 40 C101.5 40 103 41 103 42.5 L103 47.6 C102.5 51 99 52.8 93.5 52.8 C89 52.8 85.5 51.2 84.8 48.8 Z" fill="url(#${g('shades')})" stroke="#d4a640" stroke-width="1.35"/>
        <path d="M79.8 43.2 C81.2 42 82.8 42 84.2 43.2" stroke="#e5b84b" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M64.5 42.2 L69 42.2 L65.2 49.2 L63 47.6 Z" fill="rgba(255,255,255,0.34)"/>
        <path d="M87.5 42.2 L92 42.2 L88.2 49.2 L86 47.6 Z" fill="rgba(255,255,255,0.34)"/>
      </g>

      <!-- عينين نايمتين (sleep) -->
      <g class="aw-eyes-sleep">
        <path d="M65.5 46 C68 49.4 74 49.4 76.5 46" stroke="#2c1c13" stroke-width="2.2" stroke-linecap="round" fill="none"/>
        <path d="M87.5 46 C90 49.4 96 49.4 98.5 46" stroke="#2c1c13" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      </g>

      <!-- أنف منحوت ناعم -->
      <path d="M82 44.5 L81.2 53 C80.8 54.4 81.8 55.2 83.2 55.2" stroke="rgba(148,92,58,0.45)" stroke-width="1.4" stroke-linecap="round" fill="none"/>
      <ellipse cx="81.6" cy="54.2" rx="3.2" ry="1.8" fill="#d99a6c" opacity="0.52"/>

      <!-- ابتسامة طبيعية دافئة -->
      <g class="aw-mouth-smile">
        <path d="M74.5 62 C78.5 66 85.5 66 89.5 62" stroke="${isGirl ? '#9e4749' : '#8a4c3a'}" stroke-width="2.1" stroke-linecap="round" fill="none"/>
        <path d="M77.5 64.2 C80.5 65.8 83.5 65.8 86.5 64.2" stroke="rgba(155,70,65,0.28)" stroke-width="1.1" stroke-linecap="round" fill="none"/>
      </g>

      <!-- ضحكة فرحة (cheer / play) -->
      <g class="aw-mouth-grin">
        <path d="M73.5 61 C76.5 68.5 87.5 68.5 90.5 61 Z" fill="#9a3a36"/>
        <path d="M75.5 61.5 C78.5 64.2 85.5 64.2 88.5 61.5 Z" fill="#ffffff"/>
        <path d="M77.5 66.2 C80.5 67.6 83.5 67.6 86.5 66.2" fill="#e0746c"/>
      </g>

      <!-- فم هادي وقت النوم -->
      <path class="aw-mouth-sleep" d="M78 63.2 C80.6 64.6 83.4 64.6 86 63.2" stroke="#8a4f38" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
  }

  function buildBoyHead(g, isPrayer, isHead) {
    const taqiyah = isPrayer
      ? `
      <g class="aw-taqiyah">
        <path d="M58 31 C59 15 69 10 82 10 C95 10 105 15 106 31 C99 26.8 91 25 82 25 C73 25 65 26.8 58 31 Z" fill="url(#${g('taqiyah')})" stroke="#c9bc9f" stroke-width="1"/>
        <path d="M58.5 29.5 C65 25 73 23.5 82 23.5 C91 23.5 99 25 105.5 29.5" stroke="#d4a640" stroke-width="1.9" fill="none" stroke-dasharray="3 2"/>
      </g>`
      : '';
    return `
    <g class="aw-head">
      ${isHead ? '' : `<rect x="74" y="70" width="16" height="17" rx="6" fill="url(#${g('neck')})"/>`}
      <ellipse cx="57" cy="48" rx="4.2" ry="6.8" fill="url(#${g('ear')})"/>
      <ellipse cx="107" cy="48" rx="4.2" ry="6.8" fill="url(#${g('ear')})"/>

      <!-- وجه بيضاوي منحوت بفك طبيعي -->
      <path d="M58 44 C58 26 68 18 82 18 C96 18 106 26 106 44 C106 60 97 72 88.5 75.5 C84.5 77.2 79.5 77.2 75.5 75.5 C67 72 58 60 58 44 Z" fill="url(#${g('skin')})"/>
      <path d="M62 56 C65 68 73 74.5 82 75.5 C91 74.5 99 68 102 56" fill="none" stroke="rgba(130,78,46,0.2)" stroke-width="1.6"/>

      <!-- شعر عصري كثيف ومتدرج -->
      <path d="M56 44 C54 24 66 12 82 12 C98 12 110 24 108 44 C105 36 101 30 93 29 C86 28 79 25 72 26 C64 27 59 33 56 44 Z" fill="url(#${g('hair')})"/>
      ${isPrayer ? '' : `
      <path d="M65 17 C73 11 87 10 97 16 C102 19 104 24 100 27 C91 22 76 21 65 24 Z" fill="url(#${g('hair')})"/>
      <path d="M68 20 C76 15.5 88 15 96 19.5" stroke="rgba(255,235,210,0.26)" stroke-width="2.4" stroke-linecap="round" fill="none"/>`}

      ${taqiyah}
      ${buildFaceFeatures(g, false)}
    </g>`;
  }

  function buildGirlHead(g, isPrayer, isHead) {
    const wrapGrad = isPrayer ? 'isdal' : 'hijab';
    const trimColor = isPrayer ? '#3b7f76' : '#d8b4bc';
    const strokeCol = isPrayer ? '#aec5bc' : '#562d36';
    return `
    <g class="aw-head">
      ${isHead ? '' : `<rect x="74" y="70" width="16" height="17" rx="6" fill="url(#${g('neck')})"/>`}

      <!-- حجاب / طرحة إسدال منسدلة برقي وواقعية -->
      <path d="M50 48 C50 21 64 11 82 11 C100 11 114 21 114 48 C114 70 103 86 82 89 C61 86 50 70 50 48 Z" fill="url(#${g(wrapGrad)})" stroke="${strokeCol}" stroke-width="1"/>
      <path d="M62 21 C71 14 91 13.5 101 22" stroke="rgba(255,255,255,0.34)" stroke-width="2.8" stroke-linecap="round" fill="none"/>

      <!-- بونيه علوي ناعم -->
      <path d="M58 34 C63 21 72 17 82 17 C92 17 101 21 106 34 C99 28 91 24.5 82 24.5 C73 24.5 65 28 58 34 Z" fill="${trimColor}" opacity="0.9"/>

      <!-- وجه بيضاوي طبيعي -->
      <path d="M59 45 C59 27 68.5 20 82 20 C95.5 20 105 27 105 45 C105 60 96.5 71 88 74.5 C84.5 76 79.5 76 76 74.5 C67.5 71 59 60 59 45 Z" fill="url(#${g('skin')})"/>

      <!-- ثنيات سفلية ملفوفة حول الذقن -->
      <path d="M54 62 C61 75 71 80 82 80 C93 80 103 75 110 62 C108 75 97 86 82 88 C67 86 56 75 54 62 Z" fill="url(#${g(wrapGrad)})"/>
      <path d="M62 76 C71 82 93 82 102 76" stroke="${strokeCol}" stroke-width="1.2" opacity="0.4" fill="none" stroke-linecap="round"/>

      ${buildFaceFeatures(g, true)}
    </g>`;
  }

  function buildDeskBase(g) {
    return `
      <!-- ظل تحت المكتب -->
      <ellipse cx="82" cy="186" rx="68" ry="6" fill="url(#${g('shadow')})"/>
      <!-- أرجل المكتب الخشبية -->
      <path d="M22 143 L18 184 L26 184 L30 143 Z" fill="url(#${g('deskFront')})" stroke="#2a180c" stroke-width="1"/>
      <path d="M134 143 L138 184 L146 184 L142 143 Z" fill="url(#${g('deskFront')})" stroke="#2a180c" stroke-width="1"/>
      <!-- سطح المكتب الخشب الجوز -->
      <path d="M10 132 L154 132 L150 140 L14 140 Z" fill="url(#${g('deskTop')})" stroke="#2a180c" stroke-width="1.3" stroke-linejoin="round"/>
      <!-- حافة أمامية سميكة للمكتب -->
      <rect x="13" y="139" width="138" height="7" rx="1.5" fill="url(#${g('deskFront')})" stroke="#2a180c" stroke-width="1.2"/>
      <!-- كوب قهوة/مية دافئ -->
      <g transform="translate(128, 121)">
        <path d="M10 3 C14 3 14 10 10 10" stroke="#f0e8d8" stroke-width="2" fill="none"/>
        <rect x="0" y="0" width="11" height="13" rx="2.5" fill="#f5efe2" stroke="#2a2018" stroke-width="1.1"/>
        <rect x="1.5" y="1.2" width="8" height="2" rx="1" fill="#8d5528"/>
      </g>`;
  }

  function buildStudyProp(g, sleeveGrad) {
    return `
    <g class="aw-prop-study">
      ${buildDeskBase(g)}
      <!-- أباجورة مكتب نحاسية بإضاءة دافئة -->
      <g>
        <polygon points="33,103 68,136 14,136" fill="url(#${g('lampLight')})" opacity="0.7"/>
        <ellipse cx="26" cy="133" rx="8.5" ry="2.6" fill="#9e6e14" stroke="#2a180c" stroke-width="1"/>
        <path d="M24 131 L20 112 L31 101" stroke="#c99326" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <path d="M26 98 L40 98 L36 107 L29 107 Z" fill="#1f6d68" stroke="#1a1410" stroke-width="1.2" transform="rotate(18 33 102)"/>
        <circle cx="33" cy="107" r="2.6" fill="#fff0a6"/>
      </g>
      <!-- كشكول سَعْي المفتوح فوق المكتب -->
      <g>
        <path d="M46 127 L82 129 L118 127 L120 144 L82 146 L44 144 Z" fill="#1a6662" stroke="#1a1410" stroke-width="1.3" stroke-linejoin="round"/>
        <path d="M49 125 L81 127 L81 142 L47 140 Z" fill="#fdf9ee" stroke="#c8bda4" stroke-width="0.9"/>
        <path d="M83 127 L115 125 L117 140 L83 142 Z" fill="#fdf9ee" stroke="#c8bda4" stroke-width="0.9"/>
        <line x1="82" y1="127" x2="82" y2="144" stroke="#d4a640" stroke-width="1.6" stroke-dasharray="2 1.8"/>
        <path d="M52 130 L78 131 M51 135 L78 136 M86 131 L112 130 M86 136 L113 135" stroke="rgba(94,145,190,0.48)" stroke-width="1" stroke-linecap="round"/>
        <line x1="108" y1="126" x2="109" y2="140" stroke="rgba(202,86,76,0.52)" stroke-width="1"/>
      </g>
      <!-- الذراع الأيسر مسنود على الكشكول -->
      <path d="M56 97 C46 109 46 122 54 130" stroke="url(#${g(sleeveGrad)})" stroke-width="11.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="56" cy="131" rx="5.5" ry="4.2" fill="url(#${g('skin')})"/>
      <!-- الذراع الأيمن يكتب بالقلم فوق الكشكول -->
      <g class="aw-study-pen">
        <path d="M108 97 C118 108 117 121 104 127" stroke="url(#${g(sleeveGrad)})" stroke-width="11.5" stroke-linecap="round" fill="none"/>
        <g transform="translate(94, 130) rotate(-28)">
          <rect x="-11" y="-1.8" width="18" height="3.6" rx="1.4" fill="#1a6662" stroke="#1a1410" stroke-width="0.8"/>
          <rect x="5" y="-1.8" width="3.4" height="3.6" rx="1" fill="#f6c945"/>
          <polygon points="-11,-1.8 -16,0 -11,1.8" fill="#f3dfc1" stroke="#1a1410" stroke-width="0.7"/>
          <polygon points="-14.5,-0.6 -16.5,0 -14.5,0.6" fill="#1b3556"/>
        </g>
        <ellipse cx="101" cy="128" rx="5.2" ry="4.2" fill="url(#${g('skin')})"/>
      </g>
    </g>`;
  }

  function buildWorkProp(g, sleeveGrad) {
    return `
    <g class="aw-prop-work">
      <!-- وهج ناعم طالع من شاشة اللاب توب -->
      <polygon points="48,108 116,108 132,74 32,74" fill="url(#${g('laptopGlow')})" opacity="0.58"/>
      ${buildDeskBase(g)}
      <!-- ذراعان مسنودتان على المكتب للكتابة -->
      <g class="aw-type-l">
        <path d="M56 97 C44 109 42 123 48 133" stroke="url(#${g(sleeveGrad)})" stroke-width="11.5" stroke-linecap="round" fill="none"/>
        <ellipse cx="48" cy="134" rx="5.2" ry="4" fill="url(#${g('skin')})"/>
      </g>
      <g class="aw-type-r">
        <path d="M108 97 C120 109 122 123 116 133" stroke="url(#${g(sleeveGrad)})" stroke-width="11.5" stroke-linecap="round" fill="none"/>
        <ellipse cx="116" cy="134" rx="5.2" ry="4" fill="url(#${g('skin')})"/>
      </g>
      <!-- لاب توب 3D عصري فوق المكتب -->
      <g>
        <rect x="48" y="101" width="68" height="36" rx="4.5" fill="url(#${g('laptopBody')})" stroke="#1a1410" stroke-width="1.4"/>
        <rect x="51" y="104" width="62" height="30" rx="2.5" fill="rgba(255,255,255,0.14)"/>
        <!-- شعار سداسي ذهبي (سَعْي) -->
        <polygon points="82,112 88.5,115.6 88.5,122.8 82,126.4 75.5,122.8 75.5,115.6" fill="url(#${g('goldAccent')})" stroke="#1a1410" stroke-width="0.9"/>
        <polygon points="82,115 86,117.2 86,121.6 82,123.8 78,121.6 78,117.2" fill="#1a6662"/>
        <!-- قاعدة الكيبورد -->
        <path d="M40 136 L124 136 L120 142 L44 142 Z" fill="url(#${g('laptopBody')})" stroke="#1a1410" stroke-width="1.3" stroke-linejoin="round"/>
        <rect x="72" y="138" width="20" height="2.2" rx="1.1" fill="#4ce0d2" opacity="0.82"/>
      </g>
    </g>`;
  }

  function buildBody(g, gender, outfit) {
    if (gender === 'boy' && outfit === 'casual') {
      return `
      ${buildChairBack(g)}
      <g class="aw-legs">${buildSneakers(g)}</g>
      ${buildStretchArms(g, 'tealTop')}
      ${buildThumbsUpArm(g, 'tealTop')}
      <g class="aw-torso">
        <!-- أكتاف وجذع متناسق (شاب عصري) -->
        <path d="M53 96 C55 86 64 83 82 83 C100 83 109 86 111 96 L108 142 C108 145 96 146 82 146 C68 146 56 145 56 142 Z" fill="url(#${g('tealTop')})"/>
        <!-- ياقة هودي ناعمة وسحّاب بسيط -->
        <path d="M68 84 C72 91 92 91 96 84" stroke="url(#${g('creamTop')})" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="M76 90 L75 103 M88 90 L89 103" stroke="#efe6d3" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="75" cy="104" r="1.3" fill="#d4a640"/>
        <circle cx="89" cy="104" r="1.3" fill="#d4a640"/>
        <path d="M65 122 L99 122 L102 135 L62 135 Z" fill="rgba(10,40,38,0.25)"/>
        <rect x="57" y="139" width="50" height="6" rx="3" fill="#104442"/>
        <path d="M60 94 C61 89 65 87 69 87" stroke="rgba(255,255,255,0.22)" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      </g>
      ${buildWaveArm(g, 'tealTop', false)}
      ${buildStudyProp(g, 'tealTop')}
      ${buildWorkProp(g, 'tealTop')}`;
    }

    if (gender === 'boy' && outfit === 'prayer') {
      return `
      <g class="aw-legs">${buildDressShoes(g)}</g>
      ${buildStretchArms(g, 'galabeya')}
      ${buildThumbsUpArm(g, 'galabeya')}
      <g class="aw-torso">
        <path d="M54 92 C58 83 106 83 110 92 L116 168 C116 172 101 174 82 174 C63 174 48 172 48 168 Z" fill="url(#${g('galabeya')})" stroke="#cfc1a8" stroke-width="1.1"/>
        <path d="M72 84 L82 93 L92 84" stroke="url(#${g('goldAccent')})" stroke-width="2.3" fill="none" stroke-linejoin="round"/>
        <path d="M82 92 L82 119" stroke="url(#${g('goldAccent')})" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="82" cy="99" r="1.25" fill="#c99326"/>
        <circle cx="82" cy="107" r="1.25" fill="#c99326"/>
        <path d="M66 108 C64 132 62 152 60 169" stroke="rgba(160,140,110,0.22)" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M98 108 C100 132 102 152 104 169" stroke="rgba(255,255,255,0.65)" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M50 167 C66 171 98 171 114 167" stroke="#d4a640" stroke-width="1.3" opacity="0.52" fill="none"/>
      </g>
      ${buildWaveArm(g, 'galabeya', true)}`;
    }

    if (gender === 'girl' && outfit === 'casual') {
      return `
      ${buildChairBack(g)}
      <g class="aw-legs">${buildSneakers(g)}</g>
      ${buildStretchArms(g, 'tealTop')}
      ${buildThumbsUpArm(g, 'tealTop')}
      <g class="aw-torso">
        <path d="M55 95 C58 85 67 83 82 83 C97 83 106 85 109 95 L112 152 C112 155 99 157 82 157 C65 157 52 155 52 152 Z" fill="url(#${g('tealTop')})"/>
        <path d="M74 84 L90 84 L87 151 L77 151 Z" fill="url(#${g('creamTop')})"/>
        <!-- طرف الحجاب المنسدل بانسيابية -->
        <path d="M54 84 C61 95 71 102 82 103 C93 102 103 95 110 84 C107 96 96 108 82 109 C68 108 57 96 54 84 Z" fill="url(#${g('hijab')})"/>
        <path d="M62 128 C71 130 93 130 102 128" stroke="rgba(255,255,255,0.2)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      </g>
      ${buildWaveArm(g, 'tealTop', false)}
      ${buildStudyProp(g, 'tealTop')}
      ${buildWorkProp(g, 'tealTop')}`;
    }

    // girl + prayer (إسدال صلاة)
    return `
    <g class="aw-legs">${buildDressShoes(g)}</g>
    ${buildStretchArms(g, 'isdal')}
    ${buildThumbsUpArm(g, 'isdal')}
    <g class="aw-torso">
      <path d="M53 91 C59 82 105 82 111 91 L120 168 C120 172 103 175 82 175 C61 175 44 172 44 168 Z" fill="url(#${g('isdal')})" stroke="#b0c7be" stroke-width="1.1"/>
      <path d="M49 85 C56 106 68 117 82 119 C96 117 108 106 115 85 C112 107 99 124 82 126 C65 124 52 107 49 85 Z" fill="url(#${g('isdal')})" stroke="url(#${g('sageTrim')})" stroke-width="1.4"/>
      <path d="M76 86 L82 94 L88 86" stroke="url(#${g('goldAccent')})" stroke-width="1.9" fill="none" stroke-linejoin="round"/>
      <path d="M46 163 C63 168 101 168 118 163 L120 169 C103 173 61 173 44 169 Z" fill="url(#${g('sageTrim')})" opacity="0.86"/>
      <path d="M64 128 C62 142 60 153 59 162" stroke="rgba(120,150,142,0.26)" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      <path d="M100 128 C102 142 104 153 105 162" stroke="rgba(255,255,255,0.7)" stroke-width="2" stroke-linecap="round" fill="none"/>
    </g>
    ${buildWaveArm(g, 'isdal', true)}`;
  }

  function buildCharacterSvg(id, opts = {}) {
    const mode = opts.mode === 'head' ? 'head' : 'full';
    const gender = opts.gender === 'girl' ? 'girl' : 'boy';
    const outfit = opts.outfit === 'prayer' ? 'prayer' : 'casual';
    const isHead = mode === 'head';
    const vb = isHead ? '40 6 84 82' : '0 0 164 196';
    const g = (name) => `aw${id}_${name}`;

    const headSvg =
      gender === 'girl'
        ? buildGirlHead(g, outfit === 'prayer', isHead)
        : buildBoyHead(g, outfit === 'prayer', isHead);

    return `
<svg class="aw-svg" viewBox="${vb}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>${buildSharedDefs(g)}</defs>
  ${isHead ? '' : `<ellipse class="aw-ground-glow" cx="82" cy="184" rx="34" ry="7" fill="url(#${g('shadow')})"/>`}
  <g class="aw-rig">
    ${isHead ? '' : buildSparkles()}
    ${isHead ? '' : buildBody(g, gender, outfit)}
    ${headSvg}
  </g>
</svg>`;
  }

  function syncPixarBoyImage(el) {
    const imgEl = el.querySelector('.aw-pixar-img');
    if (!imgEl) return;
    const mode = el.dataset.ahwagiMounted === 'head' ? 'head' : 'full';
    const outfit = el.dataset.outfit === 'prayer' ? 'prayer' : 'casual';
    const style = VALID_STYLES.includes(el.dataset.style) ? el.dataset.style : globalStyle;
    const color = VALID_COLORS.includes(el.dataset.color) ? el.dataset.color : globalColor;
    const state = el.dataset.state || 'idle';
    const src = resolveBoySpriteSrc(mode, outfit, style, state);
    const key = src + '|' + color;
    if (el._pixarLastKey === key && imgEl.getAttribute('src')) return;
    el._pixarLastKey = key;
    applySelectiveOutfitColor(el, imgEl, src, color);
  }

  function renderHost(el) {
    if (!el || !el.isConnected) return;
    uidCounter += 1;
    const mode = el.dataset.ahwagiMounted === 'head' ? 'head' : 'full';
    const outfit = el.dataset.outfit === 'prayer' ? 'prayer' : 'casual';
    const gender = el.dataset.gender === 'girl' ? 'girl' : 'boy';

    if (gender === 'boy') {
      el.dataset.renderer = 'pixar';
      el._pixarLastKey = '';
      el.innerHTML = `<div class="aw-pixar-wrap"><img class="aw-pixar-img" draggable="false" alt="" />${mode === 'head' ? '' : buildPixarSparklesSvg()}</div>`;
      const imgEl = el.querySelector('.aw-pixar-img');
      if (imgEl) {
        imgEl.onerror = () => {
          // Graceful fallback to SVG rig if sprite ever fails to load
          el.dataset.renderer = 'svg';
          el.innerHTML = buildCharacterSvg(++uidCounter, { mode, gender, outfit });
        };
      }
      syncPixarBoyImage(el);
      return;
    }

    el.dataset.renderer = 'svg';
    el.innerHTML = buildCharacterSvg(uidCounter, { mode, gender, outfit });
  }

  function refreshAllMountedHosts(updates = {}) {
    if (updates.gender === 'boy' || updates.gender === 'girl') globalGender = updates.gender;
    if (VALID_STYLES.includes(updates.style)) globalStyle = updates.style;
    if (VALID_COLORS.includes(updates.color)) globalColor = updates.color;

    for (const el of mountedHosts) {
      if (!el.isConnected) {
        mountedHosts.delete(el);
        continue;
      }
      let needFullRender = false;
      if (updates.gender && el.dataset.gender !== globalGender) {
        el.dataset.gender = globalGender;
        needFullRender = true;
      }
      if (updates.style && el.dataset.style !== globalStyle) {
        el.dataset.style = globalStyle;
      }
      if (updates.color && el.dataset.color !== globalColor) {
        el.dataset.color = globalColor;
      }
      if (needFullRender) renderHost(el);
      else if (el.dataset.gender === 'boy' && el.dataset.renderer === 'pixar') syncPixarBoyImage(el);
    }
  }

  function mountAhwagi3D(containerEl, opts = {}) {
    if (!containerEl) return;
    const mode = opts.mode === 'head' ? 'head' : 'full';
    const state = opts.state || 'idle';
    const outfit = opts.outfit === 'prayer' ? 'prayer' : 'casual';
    const gender =
      opts.gender === 'girl' || opts.gender === 'boy' ? opts.gender : globalGender;
    const style = VALID_STYLES.includes(opts.style) ? opts.style : globalStyle;
    const color = VALID_COLORS.includes(opts.color) ? opts.color : globalColor;
    containerEl.dataset.ahwagiMounted = mode;
    containerEl.dataset.state = state;
    containerEl.dataset.outfit = outfit;
    containerEl.dataset.gender = gender;
    containerEl.dataset.style = style;
    containerEl.dataset.color = color;
    mountedHosts.add(containerEl);
    renderHost(containerEl);
  }

  function setAhwagiState(containerEl, state) {
    if (!containerEl) return;
    if (!containerEl.dataset.ahwagiMounted) {
      mountAhwagi3D(containerEl, { mode: 'full', state: state || 'idle' });
      return;
    }
    const valid = [
      'idle',
      'serve',
      'walk',
      'cheer',
      'squash',
      'sleep',
      'stretch',
      'wink',
      'peek',
      'study',
      'work',
      'cool',
      'play',
      'surprise',
    ];
    const next = valid.includes(state) ? state : 'idle';
    if (containerEl.dataset.state !== next) {
      containerEl.dataset.state = next;
      if (containerEl.dataset.gender === 'boy' && containerEl.dataset.renderer === 'pixar') {
        syncPixarBoyImage(containerEl);
      }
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
      if (containerEl.dataset.gender === 'boy' && containerEl.dataset.renderer === 'pixar') {
        syncPixarBoyImage(containerEl);
      } else {
        renderHost(containerEl);
      }
    }
  }

  function setAhwagiGender(containerEl, gender) {
    const next = gender === 'girl' ? 'girl' : 'boy';
    if (!containerEl) {
      refreshAllMountedHosts({ gender: next });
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

  function setAhwagiStyle(containerEl, style) {
    const next = VALID_STYLES.includes(style) ? style : 'casual';
    if (!containerEl) {
      refreshAllMountedHosts({ style: next });
      return;
    }
    if (containerEl.dataset.style !== next) {
      containerEl.dataset.style = next;
      if (containerEl.dataset.gender === 'boy' && containerEl.dataset.renderer === 'pixar') {
        syncPixarBoyImage(containerEl);
      }
    }
  }

  function setAhwagiColor(containerEl, color) {
    const next = VALID_COLORS.includes(color) ? color : 'teal';
    if (!containerEl) {
      refreshAllMountedHosts({ color: next });
      return;
    }
    if (containerEl.dataset.color !== next) {
      containerEl.dataset.color = next;
      if (containerEl.dataset.gender === 'boy' && containerEl.dataset.renderer === 'pixar') {
        syncPixarBoyImage(containerEl);
      }
    }
  }

  window.addEventListener('app-theme-change', (e) => {
    const info = e && e.detail;
    if (!info) return;
    refreshAllMountedHosts({
      gender: info.characterGender === 'girl' || info.characterGender === 'boy' ? info.characterGender : undefined,
      style: VALID_STYLES.includes(info.buddyOutfit) ? info.buddyOutfit : undefined,
      color: VALID_COLORS.includes(info.buddyColor) ? info.buddyColor : undefined,
    });
  });

  window.mountAhwagi3D = mountAhwagi3D;
  window.setAhwagiState = setAhwagiState;
  window.setAhwagiOutfit = setAhwagiOutfit;
  window.setAhwagiGender = setAhwagiGender;
  window.setAhwagiStyle = setAhwagiStyle;
  window.setAhwagiColor = setAhwagiColor;
})();
