// art.js — hand-drawn SVG portraits and end-screen scenes.
// Madame Equinox is half sun, half moon; the challenger wears a leaf crown.
// No images are loaded: every shape below is code, so the game is fully
// self-contained and renders identically offline.

export function foePortraitSvg() {
  return `
  <svg viewBox="0 0 120 120" role="img" aria-label="Madame Equinox">
    <defs>
      <radialGradient id="foeSky" cx="50%" cy="38%" r="75%">
        <stop offset="0%" stop-color="#fff3cf"/>
        <stop offset="55%" stop-color="#ffd9a0"/>
        <stop offset="100%" stop-color="#f2a65a"/>
      </radialGradient>
      <linearGradient id="foeHair" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#5b4a8a"/>
        <stop offset="50%" stop-color="#8d7fc0"/>
        <stop offset="100%" stop-color="#e07b00"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#foeSky)"/>
    <g fill="#f5a623" opacity="0.85">
      ${sunRays(60, 52, 44, 56, 12)}
    </g>
    <circle cx="60" cy="52" r="40" fill="#ffe9b0"/>
    <path d="M20 120 Q24 84 60 82 Q96 84 100 120 Z" fill="#7a4a9e"/>
    <path d="M34 120 Q40 92 60 90 Q80 92 86 120 Z" fill="#9b6bc4"/>
    <path d="M28 58 Q26 18 60 14 Q94 18 92 58 Q92 34 74 28 Q84 44 80 60 Q76 36 60 34 Q44 36 40 60 Q36 44 46 28 Q28 34 28 58Z" fill="url(#foeHair)"/>
    <ellipse cx="60" cy="54" rx="21" ry="24" fill="#ffdfc4"/>
    <path d="M39 50 Q41 30 60 29 Q79 30 81 50 Q72 38 60 38 Q48 38 39 50Z" fill="#6b549e"/>
    <circle cx="52" cy="54" r="2.6" fill="#3a2c1c"/>
    <circle cx="68" cy="54" r="2.6" fill="#3a2c1c"/>
    <path d="M47 48 Q52 45 57 48" stroke="#3a2c1c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M63 48 Q68 45 73 48" stroke="#3a2c1c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M53 67 Q60 71 67 67" stroke="#b03a5a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="45" cy="63" r="4" fill="#f6a8a8" opacity="0.75"/>
    <circle cx="75" cy="63" r="4" fill="#f6a8a8" opacity="0.75"/>
    <g>
      <circle cx="60" cy="24" r="9" fill="#ffd94d" stroke="#d97c06" stroke-width="2.5"/>
      <path d="M64 17 A8 8 0 1 0 64 31 A6.4 6.4 0 1 1 64 17Z" fill="#5b4a8a"/>
    </g>
    <text x="18" y="34" font-size="15">✿</text>
    <text x="92" y="34" font-size="15">❄</text>
    <text x="14" y="96" font-size="15">🍂</text>
    <text x="94" y="96" font-size="15">☀</text>
  </svg>`;
}

export function playerPortraitSvg() {
  return `
  <svg viewBox="0 0 120 120" role="img" aria-label="You, challenger of the seasons">
    <defs>
      <radialGradient id="plSky" cx="50%" cy="36%" r="78%">
        <stop offset="0%" stop-color="#eafaf0"/>
        <stop offset="58%" stop-color="#bfe8c9"/>
        <stop offset="100%" stop-color="#7cc79a"/>
      </radialGradient>
    </defs>
    <rect width="120" height="120" fill="url(#plSky)"/>
    <circle cx="96" cy="24" r="13" fill="#ffd94d"/>
    <g fill="#f5a623" opacity="0.8">${sunRays(96, 24, 16, 22, 8)}</g>
    <path d="M18 120 Q24 86 60 84 Q96 86 102 120 Z" fill="#2f7fc4"/>
    <path d="M36 120 Q42 94 60 92 Q78 94 84 120 Z" fill="#57a8dd"/>
    <ellipse cx="60" cy="56" rx="21" ry="24" fill="#f2c49b"/>
    <path d="M38 54 Q36 28 60 27 Q84 28 82 54 Q78 38 60 37 Q42 38 38 54Z" fill="#5a3a1e"/>
    <g font-size="17">
      <text x="34" y="36" transform="rotate(-18 42 30)">🌿</text>
      <text x="50" y="28">🌸</text>
      <text x="68" y="36" transform="rotate(18 76 30)">🍁</text>
    </g>
    <circle cx="52" cy="56" r="2.6" fill="#3a2c1c"/>
    <circle cx="68" cy="56" r="2.6" fill="#3a2c1c"/>
    <path d="M47 50 Q52 47 57 50" stroke="#3a2c1c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M63 50 Q68 47 73 50" stroke="#3a2c1c" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M52 68 Q60 74 68 68" stroke="#a85a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="45" cy="65" r="4" fill="#f0a878" opacity="0.8"/>
    <circle cx="75" cy="65" r="4" fill="#f0a878" opacity="0.8"/>
    <g transform="rotate(-14 88 92)">
      <rect x="76" y="72" width="24" height="36" rx="4" fill="#fffdf4" stroke="#f2a007" stroke-width="2.5"/>
      <text x="80" y="88" font-size="13" font-weight="bold" fill="#a86a00">10</text>
      <text x="82" y="104" font-size="13">☀</text>
    </g>
    <g transform="rotate(12 30 94)">
      <rect x="18" y="74" width="24" height="36" rx="4" fill="#fffdf4" stroke="#3fae5a" stroke-width="2.5"/>
      <text x="24" y="90" font-size="13" font-weight="bold" fill="#22703a">7</text>
      <text x="23" y="106" font-size="13">🌸</text>
    </g>
  </svg>`;
}

function sunRays(cx, cy, inner, outer, count) {
  let rays = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const spread = 0.11;
    const x1 = cx + Math.cos(a - spread) * inner;
    const y1 = cy + Math.sin(a - spread) * inner;
    const x2 = cx + Math.cos(a) * outer;
    const y2 = cy + Math.sin(a) * outer;
    const x3 = cx + Math.cos(a + spread) * inner;
    const y3 = cy + Math.sin(a + spread) * inner;
    rays += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} Z"/>`;
  }
  return rays;
}

export function victoryArtSvg() {
  return `
  <svg viewBox="0 0 320 200" role="img" aria-label="Sunrise over the four seasons">
    <defs>
      <linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#aee3fb"/>
        <stop offset="62%" stop-color="#fdf0c4"/>
        <stop offset="100%" stop-color="#ffe3ae"/>
      </linearGradient>
    </defs>
    <rect width="320" height="200" rx="18" fill="url(#winSky)"/>
    <g fill="#f5a623" opacity="0.75">${sunRays(160, 118, 52, 86, 16)}</g>
    <circle cx="160" cy="118" r="50" fill="#ffd94d"/>
    <circle cx="160" cy="118" r="50" fill="none" stroke="#f5a623" stroke-width="4"/>
    <circle cx="143" cy="110" r="4.5" fill="#8a4d00"/>
    <circle cx="177" cy="110" r="4.5" fill="#8a4d00"/>
    <path d="M140 130 Q160 146 180 130" stroke="#8a4d00" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <circle cx="130" cy="124" r="7" fill="#f6a8a8" opacity="0.8"/>
    <circle cx="190" cy="124" r="7" fill="#f6a8a8" opacity="0.8"/>
    <path d="M0 200 Q60 158 120 182 Q180 150 240 180 Q290 160 320 182 L320 200 Z" fill="#7cc79a"/>
    <path d="M0 200 Q80 172 160 190 Q240 170 320 192 L320 200 Z" fill="#4da868"/>
    <g font-size="30">
      <text x="26" y="70">🌸</text>
      <text x="262" y="66">🍂</text>
      <text x="52" y="150">🌷</text>
      <text x="238" y="148">🌻</text>
      <text x="96" y="52">🦋</text>
      <text x="196" y="46">🐝</text>
    </g>
    <g transform="rotate(-12 84 118)">
      <rect x="68" y="92" width="34" height="50" rx="6" fill="#fffdf4" stroke="#3fae5a" stroke-width="3"/>
      <text x="76" y="114" font-size="17" font-weight="bold" fill="#22703a">10</text>
      <text x="77" y="134" font-size="16">🌳</text>
    </g>
    <g transform="rotate(12 238 118)">
      <rect x="222" y="92" width="34" height="50" rx="6" fill="#fffdf4" stroke="#f2a007" stroke-width="3"/>
      <text x="230" y="114" font-size="17" font-weight="bold" fill="#a86a00">10</text>
      <text x="231" y="134" font-size="16">☀</text>
    </g>
  </svg>`;
}

export function defeatArtSvg() {
  return `
  <svg viewBox="0 0 320 200" role="img" aria-label="Winter moon over a quiet table">
    <defs>
      <linearGradient id="loseSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c9d8f2"/>
        <stop offset="60%" stop-color="#e6e0f7"/>
        <stop offset="100%" stop-color="#f4ecdd"/>
      </linearGradient>
    </defs>
    <rect width="320" height="200" rx="18" fill="url(#loseSky)"/>
    <circle cx="160" cy="96" r="46" fill="#f7f3e3"/>
    <path d="M186 58 A46 46 0 1 0 186 134 A36 36 0 1 1 186 58Z" fill="#8d7fc0"/>
    <circle cx="138" cy="88" r="4" fill="#463a75"/>
    <path d="M126 112 Q140 104 154 112" stroke="#463a75" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M0 200 Q70 164 140 184 Q220 158 320 186 L320 200 Z" fill="#eef4fb"/>
    <path d="M0 200 Q90 178 180 192 Q260 176 320 194 L320 200 Z" fill="#d8ecfb"/>
    <g font-size="24" fill="#2f7fc4">
      <text x="34" y="62">❄</text>
      <text x="262" y="56">❄</text>
      <text x="70" y="128">❄</text>
      <text x="232" y="132">❄</text>
      <text x="112" y="44">✦</text>
      <text x="204" y="40">✦</text>
    </g>
    <g transform="rotate(-16 84 150)">
      <rect x="68" y="126" width="34" height="50" rx="6" fill="#fffdf4" stroke="#2f7fc4" stroke-width="3"/>
      <text x="78" y="148" font-size="17" font-weight="bold" fill="#1c5c96">3</text>
      <text x="77" y="168" font-size="16">🧊</text>
    </g>
    <g transform="rotate(14 238 150)">
      <rect x="222" y="126" width="34" height="50" rx="6" fill="#fffdf4" stroke="#5b4a8a" stroke-width="3"/>
      <text x="230" y="148" font-size="17" font-weight="bold" fill="#463a75">🌑</text>
      <text x="231" y="168" font-size="15">✦</text>
    </g>
    <text x="160" y="186" text-anchor="middle" font-size="17" font-weight="bold" fill="#463a75">spring will come again</text>
  </svg>`;
}
