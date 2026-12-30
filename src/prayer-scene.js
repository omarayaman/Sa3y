/**
 * src/prayer-scene.js
 * -----------------------------------------------------------------------------
 * مشاهد 3D مظللة ومتحركة للمسجد والسماء حسب وقت الصلاة والأذكار
 * تدعم: fajr | dhuhr | asr | maghrib | isha | morning | evening
 * SVG نقي بتدرجات حجمية ثلاثية الأبعاد وحركة CSS 60fps بلا أي ملفات خارجية.
 */
(function () {
  let uidCounter = 0;

  const THEMES = {
    fajr: {
      sky: ['#161c3d', '#343568', '#7d547c', '#e69f8c'],
      glow: '#ffd2a6',
      glowAlpha: 0.55,
      orbType: 'crescent',
      orbX: 294,
      orbY: 36,
      orbColor: '#fff2cf',
      orbShadow: '#2a2d5c',
      stars: true,
      starOpacity: 0.72,
      rays: false,
      cloudFill: '#f6bfb4',
      cloudOpacity: 0.24,
      domeLight: '#f8e6e2',
      domeMid: '#cbb8c9',
      domeDark: '#6b6088',
      domeAccent: '#f2c86b',
      wallLight: '#efe1dc',
      wallDark: '#9e8ba8',
      archDark: '#261f3a',
      windowGlow: '#ffd485',
      windowAlpha: 0.88,
      terraceTop: '#d7c4c9',
      terraceFront: '#7d6b85',
      terraceEdge: '#f4d9a6',
      lanternBody: '#ffcf6b',
      lanternGlow: '#ffae42',
      lanternHalo: 0.48,
      frameGold: '#e9c46a',
      moteColor: '#ffe3a8',
      archRim: '#e9b899',
      vignette: 'rgba(18, 16, 40, 0.45)',
    },
    dhuhr: {
      sky: ['#1e6fb8', '#4fa0d9', '#99d1ef', '#eef6ea'],
      glow: '#fff4bd',
      glowAlpha: 0.65,
      orbType: 'sun',
      orbX: 190,
      orbY: 26,
      orbColor: '#fff7cc',
      orbShadow: '#ffd45e',
      stars: false,
      starOpacity: 0,
      rays: true,
      cloudFill: '#ffffff',
      cloudOpacity: 0.46,
      domeLight: '#fffdf7',
      domeMid: '#e2eadc',
      domeDark: '#9cb2b8',
      domeAccent: '#e7b547',
      wallLight: '#fdf9ef',
      wallDark: '#b9cad0',
      archDark: '#36586b',
      windowGlow: '#d7eef5',
      windowAlpha: 0.6,
      terraceTop: '#f5efe0',
      terraceFront: '#a6b5ba',
      terraceEdge: '#e7b547',
      lanternBody: '#f8d26c',
      lanternGlow: '#ffce54',
      lanternHalo: 0.18,
      frameGold: '#e7b547',
      moteColor: '#fff9d9',
      archRim: '#f7de9a',
      vignette: 'rgba(20, 62, 92, 0.22)',
    },
    asr: {
      sky: ['#2a6c8e', '#6f9ea8', '#dfb47a', '#f7deb0'],
      glow: '#ffdf8c',
      glowAlpha: 0.58,
      orbType: 'sun',
      orbX: 98,
      orbY: 44,
      orbColor: '#fff0b8',
      orbShadow: '#f5b34c',
      stars: false,
      starOpacity: 0,
      rays: true,
      cloudFill: '#ffecc2',
      cloudOpacity: 0.34,
      domeLight: '#fff6e0',
      domeMid: '#e2caa0',
      domeDark: '#997c5e',
      domeAccent: '#e9af3c',
      wallLight: '#faeed4',
      wallDark: '#b69772',
      archDark: '#3c2e22',
      windowGlow: '#ffd87a',
      windowAlpha: 0.5,
      terraceTop: '#eedcba',
      terraceFront: '#9d8263',
      terraceEdge: '#f0bd52',
      lanternBody: '#ffce60',
      lanternGlow: '#ffa733',
      lanternHalo: 0.28,
      frameGold: '#e8b349',
      moteColor: '#ffe79e',
      archRim: '#f5c774',
      vignette: 'rgba(54, 34, 16, 0.28)',
    },
    maghrib: {
      sky: ['#1e1538', '#5e2454', '#c14b46', '#f4a24d'],
      glow: '#ffb15a',
      glowAlpha: 0.72,
      orbType: 'sun',
      orbX: 190,
      orbY: 88,
      orbColor: '#ffe59c',
      orbShadow: '#f06e3e',
      stars: true,
      starOpacity: 0.48,
      rays: true,
      cloudFill: '#ff9e6e',
      cloudOpacity: 0.3,
      domeLight: '#ffd7b3',
      domeMid: '#b56e79',
      domeDark: '#4f2c4e',
      domeAccent: '#ffcf61',
      wallLight: '#e8b49b',
      wallDark: '#693c57',
      archDark: '#23132b',
      windowGlow: '#ffcb66',
      windowAlpha: 0.96,
      terraceTop: '#c4867e',
      terraceFront: '#4e2b45',
      terraceEdge: '#ffc863',
      lanternBody: '#ffd26a',
      lanternGlow: '#ff8e2b',
      lanternHalo: 0.62,
      frameGold: '#f2bd57',
      moteColor: '#ffd485',
      archRim: '#ffad66',
      vignette: 'rgba(26, 10, 32, 0.46)',
    },
    isha: {
      sky: ['#090f24', '#122147', '#1c3563', '#264a78'],
      glow: '#a9d0ff',
      glowAlpha: 0.32,
      orbType: 'crescent',
      orbX: 100,
      orbY: 32,
      orbColor: '#fff5d1',
      orbShadow: '#13244a',
      stars: true,
      starOpacity: 0.95,
      rays: false,
      cloudFill: '#4d73a3',
      cloudOpacity: 0.16,
      domeLight: '#c7d9ea',
      domeMid: '#6885a8',
      domeDark: '#253c5e',
      domeAccent: '#f7c95c',
      wallLight: '#a9bfd4',
      wallDark: '#364d70',
      archDark: '#101829',
      windowGlow: '#ffcb63',
      windowAlpha: 1,
      terraceTop: '#7f98b3',
      terraceFront: '#283c59',
      terraceEdge: '#f2c763',
      lanternBody: '#ffd86e',
      lanternGlow: '#ffaa30',
      lanternHalo: 0.78,
      frameGold: '#f3ca66',
      moteColor: '#ffe399',
      archRim: '#e9c36e',
      vignette: 'rgba(6, 10, 24, 0.56)',
    },
    morning: {
      sky: ['#1f6f7a', '#3fa0a3', '#9ed1bf', '#fce8b3'],
      glow: '#fff0ad',
      glowAlpha: 0.68,
      orbType: 'sun',
      orbX: 190,
      orbY: 74,
      orbColor: '#fff9d6',
      orbShadow: '#f5c255',
      stars: false,
      starOpacity: 0,
      rays: true,
      cloudFill: '#fff5dc',
      cloudOpacity: 0.38,
      domeLight: '#fffcf2',
      domeMid: '#d5e6dc',
      domeDark: '#709896',
      domeAccent: '#f0be4e',
      wallLight: '#faf5e6',
      wallDark: '#87aba6',
      archDark: '#1b474d',
      windowGlow: '#ffe08f',
      windowAlpha: 0.72,
      terraceTop: '#ede5cf',
      terraceFront: '#6f918d',
      terraceEdge: '#f0c45c',
      lanternBody: '#ffdc75',
      lanternGlow: '#ffb938',
      lanternHalo: 0.3,
      frameGold: '#ecc05a',
      moteColor: '#fff3ba',
      archRim: '#f3d47d',
      vignette: 'rgba(18, 56, 60, 0.28)',
    },
    evening: {
      sky: ['#12243b', '#20455e', '#4d5d7a', '#cf8d6d'],
      glow: '#ffbe82',
      glowAlpha: 0.45,
      orbType: 'crescent',
      orbX: 286,
      orbY: 32,
      orbColor: '#fff1c7',
      orbShadow: '#23445e',
      stars: true,
      starOpacity: 0.8,
      rays: false,
      cloudFill: '#e6a58c',
      cloudOpacity: 0.2,
      domeLight: '#ecd8cc',
      domeMid: '#8a8ca3',
      domeDark: '#36415c',
      domeAccent: '#f5c75c',
      wallLight: '#dfc8be',
      wallDark: '#555e78',
      archDark: '#182133',
      windowGlow: '#ffcb69',
      windowAlpha: 0.94,
      terraceTop: '#bfa9a6',
      terraceFront: '#3e455c',
      terraceEdge: '#f0c462',
      lanternBody: '#ffd36a',
      lanternGlow: '#ff9d33',
      lanternHalo: 0.58,
      frameGold: '#f0c563',
      moteColor: '#ffdfa0',
      archRim: '#eebc78',
      vignette: 'rgba(12, 20, 36, 0.48)',
    },
  };

  const STARS = [
    [28, 22, 1.4, '0s'],
    [54, 42, 1.0, '0.7s'],
    [82, 18, 1.6, '1.3s'],
    [122, 34, 1.1, '0.4s'],
    [146, 15, 1.5, '1.8s'],
    [172, 28, 0.9, '1.1s'],
    [214, 16, 1.5, '0.2s'],
    [242, 36, 1.1, '1.5s'],
    [268, 20, 1.3, '0.9s'],
    [322, 24, 1.6, '0.5s'],
    [348, 40, 1.0, '1.2s'],
    [364, 19, 1.2, '1.7s'],
    [42, 62, 0.9, '0.6s'],
    [134, 56, 1.0, '1.4s'],
    [252, 58, 0.9, '0.3s'],
    [336, 62, 1.1, '1.6s'],
  ];

  const MOTES = [
    [86, 114, 1.7, '0s'],
    [118, 108, 1.3, '1.2s'],
    [152, 116, 1.6, '2.4s'],
    [228, 114, 1.5, '0.8s'],
    [262, 106, 1.4, '1.9s'],
    [296, 116, 1.8, '3.0s'],
  ];

  function buildLantern(p, t, x, wireLen, delay) {
    const topY = wireLen;
    return `
      <g class="ps-lantern" style="transform-origin:${x}px -10px;animation-delay:${delay}">
        <line x1="${x}" y1="-12" x2="${x}" y2="${topY}" stroke="${t.frameGold}" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="${x}" cy="${topY + 18}" r="24" fill="url(#${p}lanternHalo)" class="ps-halo" style="animation-delay:${delay}"/>
        <path d="M${x - 4} ${topY} L${x + 4} ${topY} L${x + 2} ${topY - 3} L${x - 2} ${topY - 3} Z" fill="${t.frameGold}"/>
        <path d="M${x - 3} ${topY + 1} C${x - 7} ${topY + 5}, ${x - 10} ${topY + 10}, ${x - 10} ${topY + 13} L${x + 10} ${topY + 13} C${x + 10} ${topY + 10}, ${x + 7} ${topY + 5}, ${x + 3} ${topY + 1} Z" fill="url(#${p}gold)"/>
        <polygon points="${x - 8},${topY + 13} ${x + 8},${topY + 13} ${x + 6},${topY + 27} ${x - 6},${topY + 27}" fill="url(#${p}lanternGlass)" stroke="#5b3b12" stroke-width="0.9"/>
        <line x1="${x - 3}" y1="${topY + 13}" x2="${x - 2.3}" y2="${topY + 27}" stroke="rgba(91,59,18,0.55)" stroke-width="0.7"/>
        <line x1="${x + 3}" y1="${topY + 13}" x2="${x + 2.3}" y2="${topY + 27}" stroke="rgba(91,59,18,0.55)" stroke-width="0.7"/>
        <ellipse cx="${x}" cy="${topY + 20}" rx="2.6" ry="4.4" fill="#fffbe0" opacity="0.92"/>
        <path d="M${x - 7} ${topY + 27} L${x + 7} ${topY + 27} L${x + 4} ${topY + 32} L${x - 4} ${topY + 32} Z" fill="url(#${p}gold)"/>
        <circle cx="${x}" cy="${topY + 34.5}" r="2.2" fill="${t.frameGold}"/>
      </g>`;
  }

  function buildMinaret(p, t, cx, side) {
    const dir = side === 'left' ? -1 : 1;
    return `
      <g>
        <!-- Shaft with 3D cylindrical shading -->
        <rect x="${cx - 10}" y="42" width="20" height="72" fill="url(#${p}wallCyl)"/>
        <rect x="${cx - 10}" y="42" width="20" height="72" fill="${dir < 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)'}"/>
        <!-- Decorative bands -->
        <rect x="${cx - 10.5}" y="58" width="21" height="2.4" fill="${t.domeAccent}" opacity="0.85"/>
        <rect x="${cx - 10.5}" y="79" width="21" height="2.4" fill="${t.domeAccent}" opacity="0.85"/>
        <!-- Slit windows -->
        <path d="M${cx - 2.2} 96 L${cx - 2.2} 90 Q${cx} 86.5 ${cx + 2.2} 90 L${cx + 2.2} 96 Z" fill="${t.windowGlow}" opacity="${t.windowAlpha}"/>
        <path d="M${cx - 2} 73 L${cx - 2} 68 Q${cx} 65 ${cx + 2} 68 L${cx + 2} 73 Z" fill="${t.windowGlow}" opacity="${t.windowAlpha * 0.92}"/>
        <!-- Lower balcony -->
        <path d="M${cx - 15} 56 L${cx + 15} 56 L${cx + 12.5} 61 L${cx - 12.5} 61 Z" fill="${t.wallDark}"/>
        <rect x="${cx - 15}" y="51.5" width="30" height="4.8" rx="1" fill="url(#${p}wallCyl)"/>
        <rect x="${cx - 15}" y="51.5" width="30" height="1.4" fill="${t.domeAccent}"/>
        <!-- Upper lantern gallery -->
        <rect x="${cx - 7.5}" y="30" width="15" height="14" fill="url(#${p}wallCyl)"/>
        <path d="M${cx - 2.3} 41 L${cx - 2.3} 35.5 Q${cx} 32.5 ${cx + 2.3} 35.5 L${cx + 2.3} 41 Z" fill="${t.windowGlow}" opacity="${t.windowAlpha}"/>
        <!-- Upper balcony -->
        <rect x="${cx - 11.5}" y="27" width="23" height="3.8" rx="1" fill="url(#${p}wallCyl)"/>
        <rect x="${cx - 11.5}" y="27" width="23" height="1.1" fill="${t.domeAccent}"/>
        <!-- Conical / bulbous finial cap -->
        <path d="M${cx - 8} 27 C${cx - 8} 19, ${cx - 4.5} 14, ${cx} 9 C${cx + 4.5} 14, ${cx + 8} 19, ${cx + 8} 27 Z" fill="url(#${p}dome3d)"/>
        <!-- Crescent finial -->
        <line x1="${cx}" y1="4.5" x2="${cx}" y2="9.5" stroke="${t.domeAccent}" stroke-width="1.3" stroke-linecap="round"/>
        <circle cx="${cx}" cy="6.2" r="1.4" fill="${t.domeAccent}"/>
      </g>`;
  }

  function buildSceneSvg(themeKey) {
    const t = THEMES[themeKey] || THEMES.dhuhr;
    const p = `ps${++uidCounter}_`;

    const raysMarkup = t.rays
      ? `<g class="ps-halo" opacity="0.24" style="transform-origin:${t.orbX}px ${t.orbY}px">
          <polygon points="${t.orbX},${t.orbY} ${t.orbX - 95},148 ${t.orbX - 55},148" fill="${t.glow}"/>
          <polygon points="${t.orbX},${t.orbY} ${t.orbX - 24},148 ${t.orbX + 24},148" fill="${t.glow}"/>
          <polygon points="${t.orbX},${t.orbY} ${t.orbX + 55},148 ${t.orbX + 95},148" fill="${t.glow}"/>
        </g>`
      : '';

    const orbMarkup =
      t.orbType === 'crescent'
        ? `<g>
            <circle cx="${t.orbX}" cy="${t.orbY}" r="28" fill="url(#${p}orbGlow)" class="ps-halo"/>
            <mask id="${p}crescMask">
              <rect x="${t.orbX - 20}" y="${t.orbY - 20}" width="40" height="40" fill="#fff"/>
              <circle cx="${t.orbX + 5.5}" cy="${t.orbY - 2.5}" r="11.5" fill="#000"/>
            </mask>
            <circle cx="${t.orbX}" cy="${t.orbY}" r="12.5" fill="${t.orbColor}" mask="url(#${p}crescMask)"/>
          </g>`
        : `<g>
            <circle cx="${t.orbX}" cy="${t.orbY}" r="42" fill="url(#${p}orbGlow)" class="ps-halo"/>
            <circle cx="${t.orbX}" cy="${t.orbY}" r="16" fill="${t.orbColor}" opacity="0.96"/>
            <circle cx="${t.orbX - 2}" cy="${t.orbY - 2}" r="12" fill="#fffdf0" opacity="0.55"/>
          </g>`;

    const starsMarkup = t.stars
      ? `<g opacity="${t.starOpacity}">${STARS.map(
          ([x, y, r, delay]) =>
            `<circle class="ps-star" cx="${x}" cy="${y}" r="${r}" fill="#fff8dc" style="animation-delay:${delay}"/>`
        ).join('')}</g>`
      : '';

    const motesMarkup = MOTES.map(
      ([x, y, r, delay]) =>
        `<circle class="ps-mote" cx="${x}" cy="${y}" r="${r}" fill="${t.moteColor}" style="animation-delay:${delay}"/>`
    ).join('');

    return `<svg class="prayer-scene-svg" viewBox="0 -10 380 158" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${t.sky[0]}"/>
          <stop offset="38%" stop-color="${t.sky[1]}"/>
          <stop offset="72%" stop-color="${t.sky[2]}"/>
          <stop offset="100%" stop-color="${t.sky[3]}"/>
        </linearGradient>

        <radialGradient id="${p}horizonGlow" cx="50%" cy="76%" r="54%">
          <stop offset="0%" stop-color="${t.glow}" stop-opacity="${t.glowAlpha}"/>
          <stop offset="100%" stop-color="${t.glow}" stop-opacity="0"/>
        </radialGradient>

        <radialGradient id="${p}orbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${t.orbColor}" stop-opacity="0.72"/>
          <stop offset="45%" stop-color="${t.glow}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="${t.glow}" stop-opacity="0"/>
        </radialGradient>

        <radialGradient id="${p}dome3d" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stop-color="${t.domeLight}"/>
          <stop offset="52%" stop-color="${t.domeMid}"/>
          <stop offset="100%" stop-color="${t.domeDark}"/>
        </radialGradient>

        <linearGradient id="${p}wallCyl" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="${t.wallDark}"/>
          <stop offset="32%" stop-color="${t.wallLight}"/>
          <stop offset="68%" stop-color="${t.wallLight}"/>
          <stop offset="100%" stop-color="${t.wallDark}"/>
        </linearGradient>

        <linearGradient id="${p}wallMain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${t.wallLight}"/>
          <stop offset="100%" stop-color="${t.wallDark}"/>
        </linearGradient>

        <linearGradient id="${p}terraceTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${t.terraceEdge}" stop-opacity="0.48"/>
          <stop offset="28%" stop-color="${t.terraceTop}"/>
          <stop offset="100%" stop-color="${t.terraceFront}"/>
        </linearGradient>

        <linearGradient id="${p}gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff0a6"/>
          <stop offset="45%" stop-color="${t.frameGold}"/>
          <stop offset="100%" stop-color="#9e6d1c"/>
        </linearGradient>

        <linearGradient id="${p}lanternGlass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fff8c9"/>
          <stop offset="55%" stop-color="${t.lanternBody}"/>
          <stop offset="100%" stop-color="${t.lanternGlow}"/>
        </linearGradient>

        <radialGradient id="${p}lanternHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${t.lanternGlow}" stop-opacity="${t.lanternHalo}"/>
          <stop offset="100%" stop-color="${t.lanternGlow}" stop-opacity="0"/>
        </radialGradient>

        <radialGradient id="${p}doorSpill" cx="50%" cy="0%" r="85%">
          <stop offset="0%" stop-color="${t.windowGlow}" stop-opacity="${t.windowAlpha * 0.48}"/>
          <stop offset="100%" stop-color="${t.windowGlow}" stop-opacity="0"/>
        </radialGradient>

        <radialGradient id="${p}vignette" cx="50%" cy="48%" r="72%">
          <stop offset="60%" stop-color="transparent"/>
          <stop offset="100%" stop-color="${t.vignette}"/>
        </radialGradient>
      </defs>

      <!-- Sky backdrop -->
      <rect x="0" y="-12" width="380" height="162" fill="url(#${p}sky)"/>
      <rect x="0" y="-12" width="380" height="162" fill="url(#${p}horizonGlow)"/>
      ${raysMarkup}
      ${starsMarkup}
      ${orbMarkup}

      <!-- Drifting volumetric clouds -->
      <g class="ps-cloud ps-cloud-a" fill="${t.cloudFill}" opacity="${t.cloudOpacity}">
        <ellipse cx="64" cy="48" rx="34" ry="8"/>
        <ellipse cx="80" cy="43" rx="18" ry="8"/>
        <ellipse cx="48" cy="46" rx="15" ry="6"/>
      </g>
      <g class="ps-cloud ps-cloud-b" fill="${t.cloudFill}" opacity="${t.cloudOpacity * 0.85}">
        <ellipse cx="308" cy="56" rx="38" ry="8.5"/>
        <ellipse cx="292" cy="50" rx="19" ry="8"/>
        <ellipse cx="326" cy="52" rx="14" ry="6"/>
      </g>

      <!-- Distant misty city/ridge silhouette for atmospheric depth -->
      <path d="M0 118 L0 100 Q22 92 48 102 Q74 90 100 100 L280 100 Q306 90 332 102 Q358 94 380 100 L380 118 Z" fill="${t.domeDark}" opacity="0.24"/>

      <!-- Twin 3D minarets -->
      ${buildMinaret(p, t, 66, 'left')}
      ${buildMinaret(p, t, 314, 'right')}

      <!-- Side cupolas -->
      <g>
        <path d="M108 86 C108 66, 121 57, 132 54 C143 57, 156 66, 156 86 Z" fill="url(#${p}dome3d)"/>
        <line x1="132" y1="47" x2="132" y2="54.5" stroke="${t.domeAccent}" stroke-width="1.4"/>
        <circle cx="132" cy="48.5" r="1.5" fill="${t.domeAccent}"/>

        <path d="M224 86 C224 66, 237 57, 248 54 C259 57, 272 66, 272 86 Z" fill="url(#${p}dome3d)"/>
        <line x1="248" y1="47" x2="248" y2="54.5" stroke="${t.domeAccent}" stroke-width="1.4"/>
        <circle cx="248" cy="48.5" r="1.5" fill="${t.domeAccent}"/>
      </g>

      <!-- Central grand 3D dome -->
      <g>
        <!-- Dome drum -->
        <rect x="150" y="70" width="80" height="18" fill="url(#${p}wallCyl)"/>
        <rect x="150" y="70" width="80" height="2" fill="${t.domeAccent}" opacity="0.9"/>
        ${[160, 172, 184, 196, 208, 220]
          .map(
            (wx) =>
              `<path d="M${wx - 2.3} 84 L${wx - 2.3} 78.5 Q${wx} 75.5 ${wx + 2.3} 78.5 L${wx + 2.3} 84 Z" fill="${t.windowGlow}" opacity="${t.windowAlpha * 0.92}"/>`
          )
          .join('')}
        <!-- Bulbous dome -->
        <path d="M148 70 C145 48, 162 28, 190 19 C218 28, 235 48, 232 70 Z" fill="url(#${p}dome3d)"/>
        <!-- Subtle vertical ribs for 3D curvature -->
        <path d="M168 70 C166 50, 175 33, 190 20" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
        <path d="M212 70 C214 50, 205 33, 190 20" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="1"/>
        <!-- Dome specular sheen -->
        <path d="M162 56 C163 44, 172 32, 182 27" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.34"/>
        <!-- Golden spire & crescent -->
        <rect x="187" y="16" width="6" height="4" rx="1.5" fill="url(#${p}gold)"/>
        <line x1="190" y1="6.5" x2="190" y2="17" stroke="${t.domeAccent}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="190" cy="11.5" r="2.2" fill="url(#${p}gold)"/>
        <path d="M192.2 3.2 A4 4 0 1 0 192.2 8.8 A3.1 3.1 0 1 1 192.2 3.2 Z" fill="#ffe68c"/>
      </g>

      <!-- Mosque main facade -->
      <g>
        <!-- Left & right wings -->
        <rect x="86" y="86" width="208" height="32" fill="url(#${p}wallMain)"/>
        <rect x="86" y="86" width="208" height="2.8" fill="${t.domeAccent}"/>
        <!-- Subtle crenellations -->
        ${Array.from({ length: 16 }, (_, i) => {
          const cx = 92 + i * 13;
          return `<rect x="${cx}" y="82.5" width="7" height="3.5" rx="1" fill="${t.wallLight}" opacity="0.92"/>`;
        }).join('')}

        <!-- Side arched colonnades -->
        ${[102, 122, 142, 238, 258, 278]
          .map(
            (ax) =>
              `<path d="M${ax - 5.5} 118 L${ax - 5.5} 101 Q${ax} 92 ${ax + 5.5} 101 L${ax + 5.5} 118 Z" fill="${t.archDark}"/>
               <path d="M${ax - 3.6} 118 L${ax - 3.6} 102 Q${ax} 95 ${ax + 3.6} 102 L${ax + 3.6} 118 Z" fill="${t.windowGlow}" opacity="${t.windowAlpha * 0.72}"/>`
          )
          .join('')}

        <!-- Central grand entrance portal -->
        <rect x="164" y="79" width="52" height="39" rx="1" fill="url(#${p}wallCyl)" stroke="${t.domeAccent}" stroke-width="1"/>
        <path d="M174 118 L174 96 Q190 82 206 96 L206 118 Z" fill="${t.archDark}"/>
        <path d="M177.5 118 L177.5 97.5 Q190 86.5 202.5 97.5 L202.5 118 Z" fill="${t.windowGlow}" opacity="${t.windowAlpha * 0.92}"/>
        <!-- Portal inner sheen -->
        <path d="M174 118 L174 96 Q190 82 206 96 L206 118" fill="none" stroke="${t.domeAccent}" stroke-width="1.2" opacity="0.88"/>
      </g>

      <!-- Marble courtyard terrace -->
      <rect x="0" y="117" width="380" height="31" fill="url(#${p}terraceTop)"/>
      <line x1="0" y1="117.5" x2="380" y2="117.5" stroke="${t.terraceEdge}" stroke-width="1.4" opacity="0.8"/>
      <!-- Perspective marble tile lines -->
      <g stroke="rgba(255,255,255,0.18)" stroke-width="0.9">
        <line x1="190" y1="118" x2="18" y2="148"/>
        <line x1="190" y1="118" x2="96" y2="148"/>
        <line x1="190" y1="118" x2="162" y2="148"/>
        <line x1="190" y1="118" x2="218" y2="148"/>
        <line x1="190" y1="118" x2="284" y2="148"/>
        <line x1="190" y1="118" x2="362" y2="148"/>
        <line x1="0" y1="127" x2="380" y2="127"/>
        <line x1="0" y1="138" x2="380" y2="138"/>
      </g>
      <!-- Warm doorway light reflection on marble terrace -->
      <polygon points="174,118 206,118 232,148 148,148" fill="url(#${p}doorSpill)"/>

      <!-- Rising golden light motes -->
      <g>${motesMarkup}</g>

      <!-- Swaying 3D hanging lanterns -->
      ${buildLantern(p, t, 28, 22, '0s')}
      ${buildLantern(p, t, 352, 22, '-1.7s')}

      <!-- Subtle vignette & Islamic arch top corner filigree -->
      <rect x="0" y="-12" width="380" height="162" fill="url(#${p}vignette)" pointer-events="none"/>
      <path d="M0 34 Q0 -10 44 -10 L0 -10 Z" fill="rgba(16,12,10,0.22)"/>
      <path d="M380 34 Q380 -10 336 -10 L380 -10 Z" fill="rgba(16,12,10,0.22)"/>
      <path d="M0 32 Q2 -6 42 -8" fill="none" stroke="${t.archRim}" stroke-width="1.2" opacity="0.65"/>
      <path d="M380 32 Q378 -6 338 -8" fill="none" stroke="${t.archRim}" stroke-width="1.2" opacity="0.65"/>
    </svg>`;
  }

  window.mountPrayerScene = function mountPrayerScene(containerEl, themeKey) {
    if (!containerEl) return;
    const key = THEMES[themeKey] ? themeKey : 'dhuhr';
    containerEl.dataset.prayerTheme = key;
    containerEl.innerHTML = buildSceneSvg(key);
  };
})();
