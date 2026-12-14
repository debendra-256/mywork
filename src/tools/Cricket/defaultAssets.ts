function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

/** Default Royal Blue & Gold Lion Shield Emblem for Team A */
export const DEFAULT_TEAM_A_LOGO_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 190">
  <defs>
    <linearGradient id="shieldA" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1b54c5"/>
      <stop offset="55%" stop-color="#0d2a6b"/>
      <stop offset="100%" stop-color="#07163c"/>
    </linearGradient>
    <linearGradient id="goldA" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffe787"/>
      <stop offset="50%" stop-color="#f5b31a"/>
      <stop offset="100%" stop-color="#c97b08"/>
    </linearGradient>
  </defs>
  <path d="M90 8 L166 30 L156 122 C152 152 124 172 90 184 C56 172 28 152 24 122 L14 30 Z" fill="url(#goldA)"/>
  <path d="M90 16 L158 36 L149 120 C145 146 121 164 90 175 C59 164 35 146 31 120 L22 36 Z" fill="url(#shieldA)" stroke="#4d8eff" stroke-width="2.5"/>
  <!-- Stylized Roaring Lion Head -->
  <g transform="translate(90 92)">
    <path d="M-38 -18 L-28 -44 L-12 -36 L0 -48 L16 -38 L34 -42 L40 -16 L46 4 L32 22 L14 38 L-10 38 L-30 24 L-44 6 Z" fill="url(#goldA)" stroke="#4c2300" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-24 -18 C-18 -30 16 -30 24 -16 C30 -4 26 16 14 24 C4 30 -8 30 -18 22 C-28 14 -30 -4 -24 -18 Z" fill="#ffd966"/>
    <path d="M-16 -6 L-4 -10 L-6 2 Z" fill="#111827"/>
    <path d="M16 -6 L4 -10 L6 2 Z" fill="#111827"/>
    <path d="M-5 4 L5 4 L0 12 Z" fill="#3b1d06"/>
    <path d="M-12 16 Q0 26 12 16" fill="none" stroke="#3b1d06" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-28 -6 L-38 2 M28 -6 L38 2 M-22 14 L-32 22 M22 14 L32 22" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>
  </g>
</svg>
`)

/** Default Royal Purple & White Eagle Shield Emblem for Team B */
export const DEFAULT_TEAM_B_LOGO_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 190">
  <defs>
    <linearGradient id="shieldB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9e25b8"/>
      <stop offset="55%" stop-color="#5d1278"/>
      <stop offset="100%" stop-color="#2c0740"/>
    </linearGradient>
    <linearGradient id="silverB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="55%" stop-color="#e9d5ff"/>
      <stop offset="100%" stop-color="#c084fc"/>
    </linearGradient>
  </defs>
  <path d="M90 8 L166 30 L156 122 C152 152 124 172 90 184 C56 172 28 152 24 122 L14 30 Z" fill="url(#silverB)"/>
  <path d="M90 16 L158 36 L149 120 C145 146 121 164 90 175 C59 164 35 146 31 120 L22 36 Z" fill="url(#shieldB)" stroke="#e879f9" stroke-width="2.5"/>
  <!-- Stylized Fierce Eagle Head -->
  <g transform="translate(90 92)">
    <path d="M-40 -26 C-12 -46 28 -36 42 -6 L28 4 L38 18 L18 22 L24 36 L-12 34 L-34 14 L-24 2 L-44 -8 Z" fill="#ffffff" stroke="#2e1065" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-12 -14 L10 -6 L-4 2 Z" fill="#1e1b4b"/>
    <path d="M-38 -6 C-46 4 -44 18 -26 24 C-30 14 -24 6 -16 4 Z" fill="#fbbf24" stroke="#78350f" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M8 -22 L28 -12 M12 -8 L32 2 M4 8 L22 16" stroke="#c084fc" stroke-width="3" stroke-linecap="round"/>
  </g>
</svg>
`)

/** Default Captain A Illustrated Avatar Portrait (Blue Jersey) */
export const DEFAULT_TEAM_A_CAPTAIN_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 250">
  <defs>
    <linearGradient id="jerseyA" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2563eb"/>
      <stop offset="60%" stop-color="#1d4ed8"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    <linearGradient id="skinA" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e7b68e"/>
      <stop offset="100%" stop-color="#c98c63"/>
    </linearGradient>
  </defs>
  <!-- Shoulders & Blue Cricket Jersey -->
  <path d="M26 250 C30 188 54 162 84 152 L110 166 L136 152 C166 162 190 188 194 250 Z" fill="url(#jerseyA)"/>
  <path d="M84 152 L110 182 L136 152 L124 144 L110 160 L96 144 Z" fill="#1e3a8a"/>
  <path d="M56 174 L76 250 M164 174 L144 250" stroke="#60a5fa" stroke-width="4" opacity="0.6"/>
  <circle cx="144" cy="198" r="10" fill="#fbbf24" opacity="0.9"/>
  <!-- Neck -->
  <rect x="94" y="122" width="32" height="36" rx="12" fill="url(#skinA)"/>
  <!-- Head -->
  <ellipse cx="110" cy="86" rx="40" ry="48" fill="url(#skinA)"/>
  <!-- Hair -->
  <path d="M70 80 C68 42 86 24 112 24 C138 24 154 44 150 80 C145 58 134 46 110 46 C86 46 76 58 70 80 Z" fill="#18181b"/>
  <!-- Beard & Smile -->
  <path d="M74 96 C78 124 94 136 110 136 C126 136 142 124 146 96 C140 112 128 118 110 118 C92 118 80 112 74 96 Z" fill="#27272a" opacity="0.88"/>
  <path d="M96 110 Q110 120 124 110" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round"/>
  <!-- Eyes & Brows -->
  <ellipse cx="95" cy="84" rx="4.5" ry="3.2" fill="#18181b"/>
  <ellipse cx="125" cy="84" rx="4.5" ry="3.2" fill="#18181b"/>
  <path d="M86 75 Q95 71 103 75 M117 75 Q125 71 134 75" stroke="#18181b" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>
`)

/** Default Captain B Illustrated Avatar Portrait (Purple Jersey + Cap) */
export const DEFAULT_TEAM_B_CAPTAIN_SVG = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 250">
  <defs>
    <linearGradient id="jerseyB" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9333ea"/>
      <stop offset="60%" stop-color="#7e22ce"/>
      <stop offset="100%" stop-color="#4c1d95"/>
    </linearGradient>
    <linearGradient id="skinB" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#e5b089"/>
      <stop offset="100%" stop-color="#c3845d"/>
    </linearGradient>
  </defs>
  <!-- Shoulders & Purple Cricket Jersey -->
  <path d="M26 250 C30 188 54 162 84 152 L110 166 L136 152 C166 162 190 188 194 250 Z" fill="url(#jerseyB)"/>
  <path d="M84 152 L110 182 L136 152 L124 144 L110 160 L96 144 Z" fill="#4c1d95"/>
  <path d="M56 174 L76 250 M164 174 L144 250" stroke="#e879f9" stroke-width="4" opacity="0.55"/>
  <circle cx="76" cy="198" r="10" fill="#fbbf24" opacity="0.9"/>
  <!-- Neck -->
  <rect x="94" y="122" width="32" height="36" rx="12" fill="url(#skinB)"/>
  <!-- Head -->
  <ellipse cx="110" cy="88" rx="40" ry="46" fill="url(#skinB)"/>
  <!-- Purple Cricket Cap -->
  <path d="M68 74 C70 36 88 22 110 22 C132 22 150 36 152 74 Z" fill="#7e22ce"/>
  <path d="M64 72 Q110 58 158 74 Q112 78 64 72 Z" fill="#4c1d95"/>
  <!-- Beard & Confident Expression -->
  <path d="M74 98 C78 124 94 136 110 136 C126 136 142 124 146 98 C140 113 128 119 110 119 C92 119 80 113 74 98 Z" fill="#27272a" opacity="0.88"/>
  <path d="M98 112 Q110 116 122 112" fill="none" stroke="#451a03" stroke-width="3" stroke-linecap="round"/>
  <!-- Eyes & Brows -->
  <ellipse cx="95" cy="86" rx="4.5" ry="3.2" fill="#18181b"/>
  <ellipse cx="125" cy="86" rx="4.5" ry="3.2" fill="#18181b"/>
  <path d="M86 78 Q95 75 103 78 M117 78 Q125 75 134 78" stroke="#18181b" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>
`)
