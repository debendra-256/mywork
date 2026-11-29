import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..', '..')

const dirs = [
  path.join(root, 'mywork', 'public', 'certificate'),
  path.join(root, 'mywork', 'certificate'),
  path.join(root, 'certificate'),
]

// Recreate the clean SVGs with all ribbons, borders, crests, but NO text and NO signature squiggles
const templates = [
  {
    name: 'sports-running-champion.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="runGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#b4821a"/>
    </linearGradient>
    <linearGradient id="runCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#991b1b"/>
      <stop offset="50%" stop-color="#b91c1c"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </linearGradient>
    <filter id="runDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fdfdfa"/>

  <!-- Athletic Frame Border -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#runGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#991b1b" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#runGold)" stroke-width="2"/>

  <!-- Top Center Header Crest -->
  <g transform="translate(960, 195)">
    <!-- Torch & Laurels Icon -->
    <g fill="url(#runGold)" transform="translate(0, -65)">
      <path d="M0,-35 C-8,-25 -14,-15 -6,-5 C-2,-1 -2,5 0,8 C2,5 2,-1 6,-5 C14,-15 8,-25 0,-35 Z" fill="#ef4444"/>
      <polygon points="-5,10 5,10 8,30 -8,30" fill="url(#runGold)"/>
      <rect x="-10" y="30" width="20" height="6" rx="2" fill="url(#runGold)"/>
      <polygon points="-45,-15 -41,-3 -30,-3 -39,4 -35,16 -45,9 -55,16 -51,4 -60,-3 -49,-3"/>
      <polygon points="45,-15 49,-3 60,-3 51,4 55,16 45,9 35,16 39,4 30,-3 41,-3"/>
    </g>
    <line x1="-340" y1="58" x2="340" y2="58" stroke="url(#runGold)" stroke-width="2"/>
  </g>

  <!-- Crimson & Gold Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#runDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#450a0a"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#450a0a"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#runCrimson)" stroke="url(#runGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#runGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="url(#runGold)" stroke-width="2"/>

  <!-- 1st Place Gold Medal Rosette Badge (Left) -->
  <g transform="translate(220, 940)" filter="url(#runDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#runGold)"/>
    <circle cx="0" cy="0" r="62" fill="#991b1b"/>
    <polygon points="0,-24 7,-7 25,-7 11,4 16,21 0,11 -16,21 -11,4 -25,-7 -7,-7" fill="url(#runGold)"/>
  </g>

  <!-- Signatures: Clean Straight Baseline Lines (No Fake Signature Scribbles) -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#991b1b" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#991b1b" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'cricket-man-of-the-match.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="crkGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#ab821f"/>
    </linearGradient>
    <linearGradient id="crkGreen" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#064e3b"/>
      <stop offset="50%" stop-color="#047857"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
    <linearGradient id="crkRed" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#dc2626"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </linearGradient>
    <filter id="crkDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fdfdfa"/>

  <!-- Outer Double Gold & Deep Green Border -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#crkGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#064e3b" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#crkGold)" stroke-width="2"/>

  <!-- Cricket Corner Accents -->
  <g fill="url(#crkGreen)">
    <polygon points="52,52 160,52 52,160"/>
    <polygon points="1868,52 1760,52 1868,160"/>
    <polygon points="52,1306 160,1306 52,1198"/>
    <polygon points="1868,1306 1760,1306 1868,1198"/>
  </g>

  <!-- Top Center: Crossed Cricket Bats, Wickets & Ball Crest -->
  <g transform="translate(960, 195)">
    <g transform="translate(0, -68)">
      <rect x="-6" y="-36" width="12" height="60" rx="3" transform="rotate(-35)" fill="url(#crkGold)"/>
      <rect x="-3" y="-54" width="6" height="20" rx="2" transform="rotate(-35)" fill="#064e3b"/>
      <rect x="-6" y="-36" width="12" height="60" rx="3" transform="rotate(35)" fill="url(#crkGold)"/>
      <rect x="-3" y="-54" width="6" height="20" rx="2" transform="rotate(35)" fill="#064e3b"/>
      <circle cx="0" cy="-12" r="14" fill="url(#crkRed)"/>
      <path d="M-10,-12 C-5,-6 5,-6 10,-12" stroke="#ffffff" stroke-width="1.5" fill="none" stroke-dasharray="2,2"/>
    </g>
    <line x1="-320" y1="58" x2="320" y2="58" stroke="url(#crkGold)" stroke-width="2"/>
  </g>

  <!-- Deep Green & Gold Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#crkDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#022c22"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#022c22"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#crkGreen)" stroke="url(#crkGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#crkGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent with Laurel Flank -->
  <g transform="translate(960, 670)">
    <line x1="-420" y1="0" x2="-60" y2="0" stroke="url(#crkGold)" stroke-width="2"/>
    <circle cx="0" cy="0" r="8" fill="url(#crkGold)"/>
    <line x1="60" y1="0" x2="420" y2="0" stroke="url(#crkGold)" stroke-width="2"/>
  </g>

  <!-- Cricket Trophy Rosette Badge (Left) -->
  <g transform="translate(220, 940)" filter="url(#crkDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#crkGold)"/>
    <circle cx="0" cy="0" r="62" fill="#064e3b"/>
    <path d="M-20,-24 L20,-24 L14,10 C10,22 -10,22 -14,10 Z" fill="url(#crkGold)"/>
    <rect x="-6" y="16" width="12" height="14" fill="url(#crkGold)"/>
    <rect x="-16" y="30" width="32" height="6" rx="2" fill="url(#crkGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#064e3b" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#064e3b" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'cricket-best-fielder.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="fldGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#b4821a"/>
    </linearGradient>
    <linearGradient id="fldBlue" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="50%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <filter id="fldDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fcfdfa"/>

  <!-- Frame Border -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#fldGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#1e3a8a" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#fldGold)" stroke-width="2"/>

  <!-- Top Center Header Crest -->
  <g transform="translate(960, 195)">
    <g fill="url(#fldGold)" transform="translate(0, -65)">
      <polygon points="0,-24 5,-8 22,-8 8,2 14,18 0,8 -14,18 -8,2 -22,-8 -5,-8"/>
      <polygon points="-50,-18 -46,-6 -34,-6 -44,2 -40,14 -50,6 -60,14 -56,2 -66,-6 -54,-6"/>
      <polygon points="50,-18 54,-6 66,-6 56,2 60,14 50,6 40,14 44,2 34,-6 46,-6"/>
    </g>
    <line x1="-320" y1="58" x2="320" y2="58" stroke="url(#fldGold)" stroke-width="2"/>
  </g>

  <!-- Blue & Gold Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#fldDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#0f172a"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#0f172a"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#fldBlue)" stroke="url(#fldGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#fldGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="url(#fldGold)" stroke-width="2"/>

  <!-- Best Fielder Rosette Badge -->
  <g transform="translate(220, 940)" filter="url(#fldDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#fldGold)"/>
    <circle cx="0" cy="0" r="62" fill="#1e3a8a"/>
    <polygon points="0,-24 7,-7 25,-7 11,4 16,21 0,11 -16,21 -11,4 -25,-7 -7,-7" fill="url(#fldGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#1e3a8a" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#1e3a8a" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'cricket-best-catches.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="ctcGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#b4821a"/>
    </linearGradient>
    <linearGradient id="ctcOrange" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9a3412"/>
      <stop offset="50%" stop-color="#c2410c"/>
      <stop offset="100%" stop-color="#7c2d12"/>
    </linearGradient>
    <filter id="ctcDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fdfdf9"/>

  <!-- Border -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#ctcGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#7c2d12" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#ctcGold)" stroke-width="2"/>

  <!-- Top Center Header Crest -->
  <g transform="translate(960, 195)">
    <g fill="url(#ctcGold)" transform="translate(0, -65)">
      <polygon points="0,-24 5,-8 22,-8 8,2 14,18 0,8 -14,18 -8,2 -22,-8 -5,-8"/>
      <polygon points="-45,-16 -41,-5 -30,-5 -39,3 -35,14 -45,7 -55,14 -51,3 -60,-5 -49,-5"/>
      <polygon points="45,-16 49,-5 60,-5 51,3 55,14 45,7 35,14 39,3 30,-5 41,-5"/>
    </g>
    <line x1="-320" y1="58" x2="320" y2="58" stroke="url(#ctcGold)" stroke-width="2"/>
  </g>

  <!-- Bronze Amber Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#ctcDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#431407"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#431407"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#ctcOrange)" stroke="url(#ctcGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#ctcGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="url(#ctcGold)" stroke-width="2"/>

  <!-- Left Rosette Badge -->
  <g transform="translate(220, 940)" filter="url(#ctcDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#ctcGold)"/>
    <circle cx="0" cy="0" r="62" fill="#7c2d12"/>
    <polygon points="0,-24 7,-7 25,-7 11,4 16,21 0,11 -16,21 -11,4 -25,-7 -7,-7" fill="url(#ctcGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#7c2d12" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#7c2d12" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'cricket-player-of-tournament.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="potGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#b4821a"/>
    </linearGradient>
    <linearGradient id="potMaroon" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#831843"/>
      <stop offset="50%" stop-color="#9d174d"/>
      <stop offset="100%" stop-color="#500724"/>
    </linearGradient>
    <filter id="potDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fdfdfa"/>

  <!-- Ornate Luxury Frame -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#potGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#831843" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#potGold)" stroke-width="2"/>

  <!-- Top Center Header Crest -->
  <g transform="translate(960, 195)">
    <g fill="url(#potGold)" transform="translate(0, -65)">
      <polygon points="0,-26 6,-8 25,-8 9,3 15,20 0,9 -15,20 -9,3 -25,-8 -6,-8"/>
      <polygon points="-55,-18 -50,-5 -37,-5 -47,3 -43,15 -55,7 -67,15 -63,3 -73,-5 -60,-5"/>
      <polygon points="55,-18 60,-5 73,-5 63,3 67,15 55,7 43,15 47,3 37,-5 50,-5"/>
    </g>
    <line x1="-340" y1="58" x2="340" y2="58" stroke="url(#potGold)" stroke-width="2"/>
  </g>

  <!-- Royal Maroon & Gold Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#potDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#500724"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#500724"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#potMaroon)" stroke="url(#potGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#potGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="url(#potGold)" stroke-width="2"/>

  <!-- MVP Champion Rosette Badge (Left) -->
  <g transform="translate(220, 940)" filter="url(#potDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#potGold)"/>
    <circle cx="0" cy="0" r="62" fill="#831843"/>
    <polygon points="0,-24 7,-7 25,-7 11,4 16,21 0,11 -16,21 -11,4 -25,-7 -7,-7" fill="url(#potGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#831843" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#831843" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'academy-excellence.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="acdGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#b4821a"/>
    </linearGradient>
    <linearGradient id="acdNavy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <filter id="acdDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fefdfb"/>

  <!-- Ornate Academic Frame -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#acdGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#0f172a" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#acdGold)" stroke-width="2"/>

  <!-- Academic Corner Ornaments -->
  <g fill="none" stroke="url(#acdGold)" stroke-width="2.5">
    <path d="M64,150 L150,64"/>
    <circle cx="110" cy="110" r="10" fill="#0f172a"/>
    <path d="M1856,150 L1770,64"/>
    <circle cx="1810" cy="110" r="10" fill="#0f172a"/>
    <path d="M64,1208 L150,1294"/>
    <circle cx="110" cy="1248" r="10" fill="#0f172a"/>
    <path d="M1856,1208 L1770,1294"/>
    <circle cx="1810" cy="1248" r="10" fill="#0f172a"/>
  </g>

  <!-- Top Center Academic Crest -->
  <g transform="translate(960, 195)">
    <g fill="url(#acdGold)" transform="translate(0, -65)">
      <polygon points="0,-24 35,-10 0,4 -35,-10"/>
      <polygon points="0,4 25,12 25,18 0,26 -25,18 -25,12"/>
      <path d="M28,-8 L36,16" stroke="url(#acdGold)" stroke-width="2" fill="none"/>
      <circle cx="36" cy="18" r="3"/>
    </g>
    <line x1="-340" y1="58" x2="340" y2="58" stroke="url(#acdGold)" stroke-width="2"/>
  </g>

  <!-- Navy & Gold Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#acdDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#020617"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#020617"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#acdNavy)" stroke="url(#acdGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#acdGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="url(#acdGold)" stroke-width="2"/>

  <!-- Academic Seal Rosette Badge (Left) -->
  <g transform="translate(220, 940)" filter="url(#acdDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#acdGold)"/>
    <circle cx="0" cy="0" r="62" fill="#0f172a"/>
    <polygon points="0,-24 7,-7 25,-7 11,4 16,21 0,11 -16,21 -11,4 -25,-7 -7,-7" fill="url(#acdGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f172a" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f172a" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'academy-course-completion.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="cmpGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#b4821a"/>
    </linearGradient>
    <linearGradient id="cmpSlate" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f766e"/>
      <stop offset="50%" stop-color="#115e59"/>
      <stop offset="100%" stop-color="#042f2e"/>
    </linearGradient>
    <filter id="cmpDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fcfdfa"/>

  <!-- Border -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#cmpGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#0f766e" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#cmpGold)" stroke-width="2"/>

  <!-- Top Center Header Crest -->
  <g transform="translate(960, 195)">
    <g fill="url(#cmpGold)" transform="translate(0, -65)">
      <polygon points="0,-24 5,-8 22,-8 8,2 14,18 0,8 -14,18 -8,2 -22,-8 -5,-8"/>
    </g>
    <line x1="-340" y1="58" x2="340" y2="58" stroke="url(#cmpGold)" stroke-width="2"/>
  </g>

  <!-- Deep Teal & Gold Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#cmpDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#042f2e"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#042f2e"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#cmpSlate)" stroke="url(#cmpGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#cmpGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="url(#cmpGold)" stroke-width="2"/>

  <!-- Certified Master Rosette Badge (Left) -->
  <g transform="translate(220, 940)" filter="url(#cmpDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#cmpGold)"/>
    <circle cx="0" cy="0" r="62" fill="#0f766e"/>
    <polygon points="0,-24 7,-7 25,-7 11,4 16,21 0,11 -16,21 -11,4 -25,-7 -7,-7" fill="url(#cmpGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f766e" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f766e" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'academy-merit-scholarship.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="schGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#b4821a"/>
    </linearGradient>
    <linearGradient id="schEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#065f46"/>
      <stop offset="50%" stop-color="#047857"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
    <filter id="schDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fdfdf9"/>

  <!-- Border -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#schGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#065f46" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#schGold)" stroke-width="2"/>

  <!-- Top Center Header Crest -->
  <g transform="translate(960, 195)">
    <g fill="url(#schGold)" transform="translate(0, -65)">
      <polygon points="0,-24 5,-8 22,-8 8,2 14,18 0,8 -14,18 -8,2 -22,-8 -5,-8"/>
      <polygon points="-50,-18 -46,-6 -34,-6 -44,2 -40,14 -50,6 -60,14 -56,2 -66,-6 -54,-6"/>
      <polygon points="50,-18 54,-6 66,-6 56,2 60,14 50,6 40,14 44,2 34,-6 46,-6"/>
    </g>
    <line x1="-340" y1="58" x2="340" y2="58" stroke="url(#schGold)" stroke-width="2"/>
  </g>

  <!-- Emerald & Gold Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#schDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#022c22"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#022c22"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#schEmerald)" stroke="url(#schGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#schGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="url(#schGold)" stroke-width="2"/>

  <!-- Scholarship Gold Rosette Badge -->
  <g transform="translate(220, 940)" filter="url(#schDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#schGold)"/>
    <circle cx="0" cy="0" r="62" fill="#065f46"/>
    <polygon points="0,-24 7,-7 25,-7 11,4 16,21 0,11 -16,21 -11,4 -25,-7 -7,-7" fill="url(#schGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#065f46" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#065f46" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'employee-of-the-month.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="emGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f7df8f"/>
      <stop offset="25%" stop-color="#dfb249"/>
      <stop offset="50%" stop-color="#fff2b2"/>
      <stop offset="75%" stop-color="#c59b27"/>
      <stop offset="100%" stop-color="#9a7b1c"/>
    </linearGradient>
    <linearGradient id="emGoldLight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#dfba73"/>
      <stop offset="50%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#c59b27"/>
    </linearGradient>
    <linearGradient id="emNavyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f224a"/>
      <stop offset="50%" stop-color="#142c5f"/>
      <stop offset="100%" stop-color="#08142c"/>
    </linearGradient>
    <linearGradient id="emRibbonGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#162e63"/>
      <stop offset="50%" stop-color="#0f224a"/>
      <stop offset="100%" stop-color="#091530"/>
    </linearGradient>
    <filter id="emShadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fdfdfa"/>

  <!-- Subtle Elegant Corner Rays -->
  <g opacity="0.04" stroke="#0f224a" stroke-width="1.5">
    <line x1="0" y1="0" x2="300" y2="300"/>
    <line x1="0" y1="0" x2="400" y2="200"/>
    <line x1="0" y1="0" x2="200" y2="400"/>
    <line x1="1920" y1="0" x2="1620" y2="300"/>
    <line x1="1920" y1="0" x2="1520" y2="200"/>
    <line x1="1920" y1="0" x2="1720" y2="400"/>
  </g>

  <!-- Luxury Outer Double Gold & Navy Border Frame -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#emGoldGrad)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#0f224a" stroke-width="2.5"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#emGoldLight)" stroke-width="2"/>

  <!-- Ornate Corner Ornaments -->
  <g fill="none" stroke="url(#emGoldGrad)" stroke-width="3">
    <path d="M64,160 L160,64"/>
    <path d="M80,180 L180,80"/>
    <circle cx="120" cy="120" r="14" fill="#0f224a" stroke="url(#emGoldGrad)" stroke-width="2"/>
    <path d="M1856,160 L1760,64"/>
    <path d="M1840,180 L1740,80"/>
    <circle cx="1800" cy="120" r="14" fill="#0f224a" stroke="url(#emGoldGrad)" stroke-width="2"/>
    <path d="M64,1198 L160,1294"/>
    <path d="M80,1178 L180,1278"/>
    <circle cx="120" cy="1238" r="14" fill="#0f224a" stroke="url(#emGoldGrad)" stroke-width="2"/>
    <path d="M1856,1198 L1760,1294"/>
    <path d="M1840,1178 L1740,1278"/>
    <circle cx="1800" cy="1238" r="14" fill="#0f224a" stroke="url(#emGoldGrad)" stroke-width="2"/>
  </g>

  <!-- Top Center Header Graphic: Laurel Wreaths Flanking Title Area -->
  <g transform="translate(960, 200)">
    <g fill="url(#emGoldGrad)">
      <path d="M-360,-20 C-390,-50 -370,-90 -340,-100 C-330,-70 -340,-40 -360,-20 Z"/>
      <path d="M-330,10 C-370,0 -360,-40 -330,-50 C-315,-30 -320,0 -330,10 Z"/>
      <path d="M-290,30 C-330,30 -330,-10 -300,-20 C-290,-5 -290,15 -290,30 Z"/>
      <path d="M-250,45 C-290,60 -300,20 -270,10 C-255,20 -250,35 -250,45 Z"/>
      <path d="M-210,50 C-240,75 -260,40 -230,30 C-220,38 -215,45 -210,50 Z"/>
      <path d="M360,-20 C390,-50 370,-90 340,-100 C330,-70 340,-40 360,-20 Z"/>
      <path d="M330,10 C370,0 360,-40 330,-50 C315,-30 320,0 330,10 Z"/>
      <path d="M290,30 C330,30 330,-10 300,-20 C290,-5 290,15 290,30 Z"/>
      <path d="M250,45 C290,60 300,20 270,10 C255,20 250,35 250,45 Z"/>
      <path d="M210,50 C240,75 260,40 230,30 C220,38 215,45 210,50 Z"/>
    </g>
    <line x1="-340" y1="58" x2="-180" y2="58" stroke="url(#emGoldGrad)" stroke-width="2.5"/>
    <circle cx="-160" cy="58" r="4" fill="url(#emGoldGrad)"/>
    <circle cx="160" cy="58" r="4" fill="url(#emGoldGrad)"/>
    <line x1="180" y1="58" x2="340" y2="58" stroke="url(#emGoldGrad)" stroke-width="2.5"/>
  </g>

  <!-- Navy & Gold Notched Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#emShadow)">
    <path d="M-520,-38 L-570,0 L-520,38 L-470,38 L-470,-38 Z" fill="#08142c"/>
    <path d="M-520,-38 L-570,0 L-520,38" fill="none" stroke="url(#emGoldLight)" stroke-width="2"/>
    <polygon points="-470,38 -470,55 -435,38" fill="#050d1e"/>
    <path d="M520,-38 L570,0 L520,38 L470,38 L470,-38 Z" fill="#08142c"/>
    <path d="M520,-38 L570,0 L520,38" fill="none" stroke="url(#emGoldLight)" stroke-width="2"/>
    <polygon points="470,38 470,55 435,38" fill="#050d1e"/>
    <rect x="-480" y="-38" width="960" height="76" rx="4" fill="url(#emRibbonGrad)" stroke="url(#emGoldLight)" stroke-width="3"/>
    <rect x="-472" y="-30" width="944" height="60" rx="2" fill="none" stroke="url(#emGoldGrad)" stroke-width="1.2" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Gold Flourish -->
  <g transform="translate(960, 670)">
    <line x1="-420" y1="0" x2="-50" y2="0" stroke="url(#emGoldGrad)" stroke-width="2"/>
    <circle cx="0" cy="0" r="7" fill="url(#emGoldGrad)"/>
    <polygon points="0,-14 4,-4 14,-4 6,3 9,13 0,7 -9,13 -6,3 -14,-4 -4,-4" fill="url(#emGoldLight)"/>
    <line x1="50" y1="0" x2="420" y2="0" stroke="url(#emGoldGrad)" stroke-width="2"/>
  </g>

  <!-- Left Rosette Gold Medallion Badge -->
  <g transform="translate(220, 940)" filter="url(#emShadow)">
    <path d="M-35,50 L-60,170 L-20,140 L10,170 L0,50 Z" fill="#b91c1c"/>
    <path d="M0,50 L-10,170 L20,140 L60,170 L35,50 Z" fill="#991b1b"/>
    <circle cx="0" cy="0" r="75" fill="url(#emGoldGrad)"/>
    <circle cx="0" cy="0" r="64" fill="#0f224a"/>
    <circle cx="0" cy="0" r="56" fill="url(#emGoldLight)"/>
    <polygon points="0,-22 6,-6 22,-6 9,4 14,20 0,10 -14,20 -9,4 -22,-6 -6,-6" fill="#0f224a"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f224a" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f224a" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'employee-of-the-quarter.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="eqGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f5d47a"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff0aa"/>
      <stop offset="100%" stop-color="#a37f22"/>
    </linearGradient>
    <linearGradient id="eqNavy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1b3d"/>
      <stop offset="50%" stop-color="#142852"/>
      <stop offset="100%" stop-color="#071228"/>
    </linearGradient>
    <filter id="eqDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.22"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fcfcf9"/>

  <!-- Geometric Luxury Border -->
  <rect x="40" y="40" width="1840" height="1278" fill="none" stroke="url(#eqGold)" stroke-width="6" rx="4"/>
  <rect x="56" y="56" width="1808" height="1246" fill="none" stroke="#0b1b3d" stroke-width="3"/>
  <rect x="68" y="68" width="1784" height="1222" fill="none" stroke="url(#eqGold)" stroke-width="1.5"/>

  <!-- Modern Corner Accents -->
  <g fill="url(#eqNavy)">
    <polygon points="56,56 180,56 56,180"/>
    <polygon points="190,56 210,56 56,210 56,190" fill="url(#eqGold)"/>
    <polygon points="1864,56 1740,56 1864,180"/>
    <polygon points="1730,56 1710,56 1864,210 1864,190" fill="url(#eqGold)"/>
    <polygon points="56,1302 180,1302 56,1178"/>
    <polygon points="190,1302 210,1302 56,1148 56,1168" fill="url(#eqGold)"/>
    <polygon points="1864,1302 1740,1302 1864,1178"/>
    <polygon points="1730,1302 1710,1302 1864,1148 1864,1168" fill="url(#eqGold)"/>
  </g>

  <!-- Top Center Header Crest: 4 Stars for 4 Quarters -->
  <g transform="translate(960, 205)">
    <g fill="url(#eqGold)">
      <polygon points="-75,-70 -71,-58 -59,-58 -69,-50 -65,-38 -75,-46 -85,-38 -81,-50 -91,-58 -79,-58"/>
      <polygon points="-25,-75 -21,-63 -9,-63 -19,-55 -15,-43 -25,-51 -35,-43 -31,-55 -41,-63 -29,-63"/>
      <polygon points="25,-75 29,-63 41,-63 31,-55 35,-43 25,-51 15,-43 19,-55 9,-63 21,-63"/>
      <polygon points="75,-70 79,-58 91,-58 81,-50 85,-38 75,-46 65,-38 69,-50 59,-58 71,-58"/>
    </g>
    <line x1="-300" y1="58" x2="300" y2="58" stroke="url(#eqGold)" stroke-width="2"/>
  </g>

  <!-- Sapphire Navy Award Banner (y: 395) -->
  <g transform="translate(960, 395)" filter="url(#eqDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#071228"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#071228"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#eqNavy)" stroke="url(#eqGold)" stroke-width="2.5"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#eqGold)" stroke-width="1" opacity="0.7"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="500" y1="670" x2="1420" y2="670" stroke="url(#eqGold)" stroke-width="2"/>

  <!-- Left Rosette Badge -->
  <g transform="translate(220, 950)" filter="url(#eqDrop)">
    <circle cx="0" cy="0" r="70" fill="url(#eqGold)"/>
    <circle cx="0" cy="0" r="58" fill="#0b1b3d"/>
    <polygon points="0,-22 6,-6 22,-6 9,4 14,20 0,10 -14,20 -9,4 -22,-6 -6,-6" fill="url(#eqGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(460, 1180)">
    <line x1="-150" y1="0" x2="150" y2="0" stroke="#0b1b3d" stroke-width="1.8"/>
  </g>
  <g transform="translate(1460, 1180)">
    <line x1="-150" y1="0" x2="150" y2="0" stroke="#0b1b3d" stroke-width="1.8"/>
  </g>
</svg>`
  },
  {
    name: 'eminent-awards.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="emntGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae08c"/>
      <stop offset="30%" stop-color="#d4a338"/>
      <stop offset="50%" stop-color="#fff5cc"/>
      <stop offset="70%" stop-color="#be8c21"/>
      <stop offset="100%" stop-color="#8a610e"/>
    </linearGradient>
    <linearGradient id="emntDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#141419"/>
      <stop offset="50%" stop-color="#23232c"/>
      <stop offset="100%" stop-color="#0c0c10"/>
    </linearGradient>
    <linearGradient id="emntCrimsonRibbon" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <filter id="emntShadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="14" flood-opacity="0.3"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fefdfb"/>

  <!-- Ornate Royal Gold Filigree Outer Frame -->
  <rect x="34" y="34" width="1852" height="1290" fill="none" stroke="url(#emntGold)" stroke-width="8" rx="6"/>
  <rect x="50" y="50" width="1820" height="1258" fill="none" stroke="#1e293b" stroke-width="2"/>
  <rect x="62" y="62" width="1796" height="1234" fill="none" stroke="url(#emntGold)" stroke-width="3" stroke-dasharray="14,6"/>

  <!-- Corner Heraldic Fleur-de-lis Ornaments -->
  <g fill="url(#emntGold)">
    <path d="M70,70 L140,70 C140,110 110,140 70,140 Z"/>
    <circle cx="100" cy="100" r="10" fill="#ffffff" stroke="url(#emntGold)" stroke-width="3"/>
    <path d="M1850,70 L1780,70 C1780,110 1810,140 1850,140 Z"/>
    <circle cx="1820" cy="100" r="10" fill="#ffffff" stroke="url(#emntGold)" stroke-width="3"/>
    <path d="M70,1288 L140,1288 C140,1248 110,1218 70,1218 Z"/>
    <circle cx="100" cy="1258" r="10" fill="#ffffff" stroke="url(#emntGold)" stroke-width="3"/>
    <path d="M1850,1288 L1780,1288 C1780,1248 1810,1218 1850,1218 Z"/>
    <circle cx="1820" cy="1258" r="10" fill="#ffffff" stroke="url(#emntGold)" stroke-width="3"/>
  </g>

  <!-- Crown / Crest at Top Center -->
  <g transform="translate(960, 185)">
    <g fill="url(#emntGold)" transform="translate(0, -70)">
      <polygon points="0,-24 10,-8 28,-18 20,8 -20,8 -28,-18 -10,-8"/>
      <circle cx="0" cy="-28" r="4"/>
      <circle cx="-28" cy="-22" r="3.5"/>
      <circle cx="28" cy="-22" r="3.5"/>
      <rect x="-18" y="10" width="36" height="5" rx="1.5"/>
    </g>
    <line x1="-360" y1="62" x2="360" y2="62" stroke="url(#emntGold)" stroke-width="2"/>
  </g>

  <!-- Obsidian & Gold Banner for Eminent Title -->
  <g transform="translate(960, 395)" filter="url(#emntShadow)">
    <path d="M-520,-38 L-570,0 L-520,38 L-470,38 L-470,-38 Z" fill="#0c0c10"/>
    <path d="M520,-38 L570,0 L520,38 L470,38 L470,-38 Z" fill="#0c0c10"/>
    <rect x="-480" y="-38" width="960" height="76" rx="4" fill="url(#emntCrimsonRibbon)" stroke="url(#emntGold)" stroke-width="3"/>
    <rect x="-472" y="-30" width="944" height="60" rx="2" fill="none" stroke="url(#emntGold)" stroke-width="1.2" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent with Central Gem Motif -->
  <g transform="translate(960, 670)">
    <line x1="-400" y1="0" x2="-40" y2="0" stroke="url(#emntGold)" stroke-width="2"/>
    <polygon points="0,-12 12,0 0,12 -12,0" fill="url(#emntGold)"/>
    <line x1="40" y1="0" x2="400" y2="0" stroke="url(#emntGold)" stroke-width="2"/>
  </g>

  <!-- Eminent Wax Seal Rosette (Left) -->
  <g transform="translate(220, 940)" filter="url(#emntShadow)">
    <circle cx="0" cy="0" r="76" fill="url(#emntGold)"/>
    <circle cx="0" cy="0" r="64" fill="#0f172a"/>
    <circle cx="0" cy="0" r="56" fill="none" stroke="url(#emntGold)" stroke-width="2"/>
    <polygon points="0,-22 6,-6 22,-6 9,4 14,20 0,10 -14,20 -9,4 -22,-6 -6,-6" fill="url(#emntGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f172a" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f172a" stroke-width="2"/>
  </g>
</svg>`
  },
  {
    name: 'employee-of-the-year.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="eyGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f6d365"/>
      <stop offset="30%" stop-color="#fda085"/>
      <stop offset="50%" stop-color="#dfba73"/>
      <stop offset="80%" stop-color="#c59b27"/>
      <stop offset="100%" stop-color="#9a7b1c"/>
    </linearGradient>
    <linearGradient id="eyGoldLight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#dfba73"/>
      <stop offset="50%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#c59b27"/>
    </linearGradient>
    <linearGradient id="eyNavyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f224a"/>
      <stop offset="50%" stop-color="#142c5f"/>
      <stop offset="100%" stop-color="#091530"/>
    </linearGradient>
    <linearGradient id="eyRedRibbon" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#b91c1c"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </linearGradient>
    <filter id="eyShadow" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="10" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fdfcf8"/>

  <!-- Outer Double Gold Frame -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#eyGoldGrad)" stroke-width="8" rx="4"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#0f224a" stroke-width="2"/>
  <rect x="62" y="62" width="1796" height="1234" fill="none" stroke="url(#eyGoldLight)" stroke-width="2.5"/>

  <!-- Top-Left Elegant Navy & Gold Corner Swirls -->
  <path d="M36,36 L420,36 C340,120 200,240 36,440 Z" fill="url(#eyNavyGrad)"/>
  <path d="M420,36 C360,110 230,225 36,440" fill="none" stroke="url(#eyGoldGrad)" stroke-width="12"/>
  <path d="M450,36 C390,115 250,240 36,470" fill="none" stroke="url(#eyGoldLight)" stroke-width="4"/>

  <!-- Bottom-Right Elegant Navy & Gold Corner Swirls -->
  <path d="M1884,1322 L1500,1322 C1580,1238 1720,1118 1884,918 Z" fill="url(#eyNavyGrad)"/>
  <path d="M1500,1322 C1560,1248 1690,1133 1884,918" fill="none" stroke="url(#eyGoldGrad)" stroke-width="12"/>
  <path d="M1470,1322 C1530,1243 1670,1118 1884,888" fill="none" stroke="url(#eyGoldLight)" stroke-width="4"/>

  <!-- Left Side Rosette Gold Medallion with Red Ribbons -->
  <g transform="translate(200, 580)" filter="url(#eyShadow)">
    <path d="M-40,60 L-70,240 L-25,205 L10,240 L-10,60 Z" fill="url(#eyRedRibbon)"/>
    <path d="M10,60 L-10,240 L25,205 L70,240 L40,60 Z" fill="url(#eyRedRibbon)"/>
    <circle cx="0" cy="0" r="95" fill="url(#eyGoldGrad)"/>
    <circle cx="0" cy="0" r="82" fill="#0f224a"/>
    <circle cx="0" cy="0" r="74" fill="url(#eyGoldLight)"/>
    <polygon points="0,-22 6,-6 22,-6 9,4 14,20 0,10 -14,20 -9,4 -22,-6 -6,-6" fill="#0f224a"/>
  </g>

  <!-- Top Center Laurel Wreath -->
  <g transform="translate(960, 220)">
    <path d="M-280,30 C-270,-30 -220,-80 -140,-95 C-155,-70 -160,-35 -145,5 C-190,-10 -240,-10 -280,30 Z" fill="url(#eyGoldGrad)" opacity="0.9"/>
    <path d="M280,30 C270,-30 220,-80 140,-95 C155,-70 160,-35 145,5 C190,-10 240,-10 280,30 Z" fill="url(#eyGoldGrad)" opacity="0.9"/>
    <line x1="-320" y1="52" x2="320" y2="52" stroke="url(#eyGoldGrad)" stroke-width="2"/>
  </g>

  <!-- Navy Award Ribbon Banner Across Center -->
  <g transform="translate(960, 395)" filter="url(#eyShadow)">
    <path d="M-450,-35 L-480,0 L-450,35 L-410,35 L-410,-35 Z" fill="#091530"/>
    <path d="M450,-35 L480,0 L450,35 L410,35 L410,-35 Z" fill="#091530"/>
    <rect x="-420" y="-35" width="840" height="70" rx="4" fill="url(#eyNavyGrad)" stroke="url(#eyGoldLight)" stroke-width="2.5"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="#e2e8f0" stroke-width="1.5"/>

  <!-- Bottom Center Gold Stars Accent -->
  <g transform="translate(960, 1175)">
    <polygon points="0,-18 4,-6 16,-6 6,2 10,14 0,6 -10,14 -6,2 -16,-6 -4,-6" fill="url(#eyGoldGrad)"/>
    <polygon points="-35,-14 -32,-4 -22,-4 -30,2 -27,12 -35,6 -43,12 -40,2 -48,-4 -38,-4" fill="url(#eyGoldGrad)"/>
    <polygon points="35,-14 38,-4 48,-4 40,2 43,12 35,6 27,12 30,2 22,-4 32,-4" fill="url(#eyGoldGrad)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(360, 1150)">
    <line x1="-140" y1="0" x2="140" y2="0" stroke="#0f224a" stroke-width="1.5"/>
  </g>
  <g transform="translate(1500, 1150)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f224a" stroke-width="1.5"/>
  </g>
</svg>`
  },
  {
    name: 'corporate-star-performer.svg',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="starGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fae29c"/>
      <stop offset="35%" stop-color="#dfb249"/>
      <stop offset="60%" stop-color="#fff4be"/>
      <stop offset="100%" stop-color="#b4821a"/>
    </linearGradient>
    <linearGradient id="starRuby" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#881337"/>
      <stop offset="50%" stop-color="#9f1239"/>
      <stop offset="100%" stop-color="#4c0519"/>
    </linearGradient>
    <filter id="starDrop" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="12" flood-opacity="0.25"/>
    </filter>
  </defs>

  <rect width="1920" height="1358" fill="#fdfdfa"/>

  <!-- Border -->
  <rect x="36" y="36" width="1848" height="1286" fill="none" stroke="url(#starGold)" stroke-width="8" rx="6"/>
  <rect x="52" y="52" width="1816" height="1254" fill="none" stroke="#881337" stroke-width="3"/>
  <rect x="64" y="64" width="1792" height="1230" fill="none" stroke="url(#starGold)" stroke-width="2"/>

  <!-- Top Center Header Crest: 5 Stars Constellation -->
  <g transform="translate(960, 195)">
    <g fill="url(#starGold)" transform="translate(0, -65)">
      <polygon points="0,-28 6,-10 26,-10 10,2 16,20 0,9 -16,20 -10,2 -26,-10 -6,-10"/>
      <polygon points="-48,-20 -44,-7 -31,-7 -41,1 -37,13 -48,6 -59,13 -55,1 -65,-7 -52,-7"/>
      <polygon points="48,-20 52,-7 65,-7 55,1 59,13 48,6 37,13 41,1 31,-7 44,-7"/>
      <polygon points="-90,-12 -87,0 -76,0 -84,6 -81,16 -90,10 -99,16 -96,6 -104,0 -93,0"/>
      <polygon points="90,-12 93,0 104,0 96,6 99,16 90,10 81,16 84,6 76,0 87,0"/>
    </g>
    <line x1="-340" y1="58" x2="340" y2="58" stroke="url(#starGold)" stroke-width="2"/>
  </g>

  <!-- Ruby & Gold Ribbon Banner for Award Title -->
  <g transform="translate(960, 395)" filter="url(#starDrop)">
    <path d="M-500,-36 L-545,0 L-500,36 L-455,36 L-455,-36 Z" fill="#4c0519"/>
    <path d="M500,-36 L545,0 L500,36 L455,36 L455,-36 Z" fill="#4c0519"/>
    <rect x="-470" y="-36" width="940" height="72" rx="4" fill="url(#starRuby)" stroke="url(#starGold)" stroke-width="2.8"/>
    <rect x="-462" y="-28" width="924" height="56" rx="2" fill="none" stroke="url(#starGold)" stroke-width="1" opacity="0.8"/>
  </g>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="670" x2="1440" y2="670" stroke="url(#starGold)" stroke-width="2"/>

  <!-- Star Performer Rosette Badge -->
  <g transform="translate(220, 940)" filter="url(#starDrop)">
    <circle cx="0" cy="0" r="74" fill="url(#starGold)"/>
    <circle cx="0" cy="0" r="62" fill="#881337"/>
    <polygon points="0,-24 7,-7 25,-7 11,4 16,21 0,11 -16,21 -11,4 -25,-7 -7,-7" fill="url(#starGold)"/>
  </g>

  <!-- Signatures: Clean Straight Lines -->
  <g transform="translate(480, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#881337" stroke-width="2"/>
  </g>
  <g transform="translate(1440, 1190)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#881337" stroke-width="2"/>
  </g>
</svg>`
  }
]

templates.forEach(({ name, svg }) => {
  dirs.forEach(d => {
    if (fs.existsSync(d)) {
      fs.writeFileSync(path.join(d, name), svg, 'utf-8')
    }
  })
  console.log('Saved clean SVG:', name)
})
