import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

const targetDirs = [
  path.join(rootDir, 'public', 'certificate'),
  path.join(rootDir, 'certificate'),
  path.resolve(rootDir, '..', 'certificate')
]

targetDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
})

// 0. Employee of the Year & Award Certificate (Navy Blue & Gold Prestige)
const employeeOfTheYearSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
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

  <!-- Clean Off-White Background Canvas -->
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
    <!-- Red Ribbons Hanging Down -->
    <path d="M-40,60 L-70,240 L-25,205 L10,240 L-10,60 Z" fill="url(#eyRedRibbon)"/>
    <path d="M10,60 L-10,240 L25,205 L70,240 L40,60 Z" fill="url(#eyRedRibbon)"/>
    <!-- Gold Medallion Badge Outer Ring -->
    <circle cx="0" cy="0" r="95" fill="url(#eyGoldGrad)"/>
    <circle cx="0" cy="0" r="82" fill="#0f224a"/>
    <circle cx="0" cy="0" r="74" fill="url(#eyGoldLight)"/>
    <!-- Trophy Icon in Badge -->
    <path d="M-28,-36 L28,-36 L20,10 C16,28 -16,28 -20,10 Z" fill="#0f224a"/>
    <path d="M-28,-30 C-45,-26 -42,-6 -25,2 L-23,-6 C-33,-10 -35,-22 -26,-24 Z" fill="#0f224a"/>
    <path d="M28,-30 C45,-26 42,-6 25,2 L23,-6 C33,-10 35,-22 26,-24 Z" fill="#0f224a"/>
    <rect x="-8" y="24" width="16" height="18" fill="#0f224a"/>
    <rect x="-24" y="42" width="48" height="8" rx="2" fill="#0f224a"/>
    <polygon points="0,-16 4,-4 16,-4 7,3 10,14 0,7 -10,14 -7,3 -16,-4 -4,-4" fill="url(#eyGoldLight)"/>
  </g>

  <!-- Top Center Certificate Heading & Laurel Wreath -->
  <g transform="translate(960, 220)">
    <!-- Laurel Wreath Left -->
    <path d="M-280,30 C-270,-30 -220,-80 -140,-95 C-155,-70 -160,-35 -145,5 C-190,-10 -240,-10 -280,30 Z" fill="url(#eyGoldGrad)" opacity="0.9"/>
    <!-- Laurel Wreath Right -->
    <path d="M280,30 C270,-30 220,-80 140,-95 C155,-70 160,-35 145,5 C190,-10 240,-10 280,30 Z" fill="url(#eyGoldGrad)" opacity="0.9"/>
    <!-- Certificate Heading Text -->
    <text x="0" y="-15" font-family="'Cinzel', Georgia, serif" font-size="64" font-weight="800" fill="#0f224a" text-anchor="middle" letter-spacing="8">CERTIFICATE</text>
    <text x="0" y="38" font-family="'Cinzel', Georgia, serif" font-size="28" font-weight="700" fill="#c59b27" text-anchor="middle" letter-spacing="12">OF ACHIEVEMENT</text>
    <line x1="-320" y1="52" x2="320" y2="52" stroke="url(#eyGoldGrad)" stroke-width="2"/>
  </g>

  <!-- Navy Award Ribbon Banner Across Center -->
  <g transform="translate(960, 395)" filter="url(#eyShadow)">
    <!-- Ribbon ends -->
    <path d="M-450,-35 L-480,0 L-450,35 L-410,35 L-410,-35 Z" fill="#091530"/>
    <path d="M450,-35 L480,0 L450,35 L410,35 L410,-35 Z" fill="#091530"/>
    <!-- Main Banner Body -->
    <rect x="-420" y="-35" width="840" height="70" rx="4" fill="url(#eyNavyGrad)" stroke="url(#eyGoldLight)" stroke-width="2.5"/>
  </g>

  <!-- Subtitle -->
  <text x="960" y="495" font-family="'Playfair Display', Georgia, serif" font-size="24" font-style="italic" fill="#475569" text-anchor="middle">This is to proudly certify that</text>

  <!-- Recipient Underline Accent -->
  <line x1="480" y1="640" x2="1440" y2="640" stroke="#e2e8f0" stroke-width="1.5"/>

  <!-- Achievement Details Description -->
  <text x="960" y="730" font-family="'Playfair Display', Georgia, serif" font-size="22" fill="#334155" text-anchor="middle">has been awarded the <tspan font-style="italic" font-weight="bold">Best Employee of the Year</tspan></text>
  <text x="960" y="765" font-family="'Playfair Display', Georgia, serif" font-size="20" fill="#475569" text-anchor="middle">in recognition of their outstanding performance, dedication, teamwork,</text>
  <text x="960" y="798" font-family="'Playfair Display', Georgia, serif" font-size="20" fill="#475569" text-anchor="middle">and valuable contributions to the organization throughout the year.</text>

  <!-- Bottom Center Gold Stars & Laurel Accent -->
  <g transform="translate(960, 1175)">
    <!-- 3 Stars -->
    <polygon points="0,-18 4,-6 16,-6 6,2 10,14 0,6 -10,14 -6,2 -16,-6 -4,-6" fill="url(#eyGoldGrad)"/>
    <polygon points="-35,-14 -32,-4 -22,-4 -30,2 -27,12 -35,6 -43,12 -40,2 -48,-4 -38,-4" fill="url(#eyGoldGrad)"/>
    <polygon points="35,-14 38,-4 48,-4 40,2 43,12 35,6 27,12 30,2 22,-4 32,-4" fill="url(#eyGoldGrad)"/>
  </g>

  <!-- Date Line (Bottom Left) -->
  <g transform="translate(360, 1150)">
    <line x1="-140" y1="0" x2="140" y2="0" stroke="#0f224a" stroke-width="1.5"/>
    <text x="0" y="24" font-family="'Montserrat', sans-serif" font-size="16" font-weight="600" fill="#64748b" text-anchor="middle" letter-spacing="1">Date</text>
  </g>

  <!-- Signatory Line (Bottom Right) -->
  <g transform="translate(1500, 1150)">
    <line x1="-160" y1="0" x2="160" y2="0" stroke="#0f224a" stroke-width="1.5"/>
    <!-- Stylized signature flourish -->
    <path d="M-90,-16 C-70,-45 -40,-25 -10,-8 C15,-40 30,-5 80,-12" fill="none" stroke="#0f224a" stroke-width="2.5" opacity="0.85"/>
    <text x="0" y="24" font-family="'Montserrat', sans-serif" font-size="16" font-weight="600" fill="#64748b" text-anchor="middle" letter-spacing="1">Authorized Signatory</text>
  </g>
</svg>`

// 1. Classic Academic Diploma (Gold & Navy)
const classicDiplomaSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#dfba73"/>
      <stop offset="35%" stop-color="#c59b27"/>
      <stop offset="70%" stop-color="#f3e5ab"/>
      <stop offset="100%" stop-color="#9a7b1c"/>
    </linearGradient>
    <linearGradient id="navyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a192f"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
    <pattern id="guilloche" width="120" height="120" patternUnits="userSpaceOnUse" opacity="0.035">
      <circle cx="60" cy="60" r="50" fill="none" stroke="#1e3a8a" stroke-width="1"/>
      <circle cx="60" cy="60" r="35" fill="none" stroke="#c59b27" stroke-width="1"/>
      <path d="M0,60 Q30,0 60,60 T120,60" fill="none" stroke="#1e3a8a" stroke-width="0.8"/>
      <path d="M60,0 Q120,30 60,60 T60,120" fill="none" stroke="#c59b27" stroke-width="0.8"/>
    </pattern>
  </defs>

  <!-- Background Canvas -->
  <rect width="1920" height="1358" fill="#fdfcf7"/>
  <rect width="1920" height="1358" fill="url(#guilloche)"/>

  <!-- Outer Navy Frame -->
  <rect x="40" y="40" width="1840" height="1278" fill="none" stroke="#0a192f" stroke-width="16" rx="8"/>
  <rect x="62" y="62" width="1796" height="1234" fill="none" stroke="url(#goldGrad)" stroke-width="4"/>
  <rect x="74" y="74" width="1772" height="1210" fill="none" stroke="#0a192f" stroke-width="1.5"/>

  <!-- Inner Elegant Border -->
  <rect x="110" y="110" width="1700" height="1138" fill="none" stroke="url(#goldGrad)" stroke-width="2.5" stroke-dasharray="16, 6"/>

  <!-- Ornate Corner Decorations -->
  <!-- Top-Left -->
  <g transform="translate(48, 48)">
    <path d="M0,0 L120,0 L120,16 L16,16 L16,120 L0,120 Z" fill="url(#goldGrad)"/>
    <path d="M30,30 L90,30 L90,36 L36,36 L36,90 L30,90 Z" fill="#0a192f"/>
    <circle cx="48" cy="48" r="7" fill="url(#goldGrad)"/>
    <path d="M20,60 Q50,50 60,20 Q70,50 100,60 Q70,70 60,100 Q50,70 20,60" fill="none" stroke="url(#goldGrad)" stroke-width="1.5"/>
  </g>
  <!-- Top-Right -->
  <g transform="translate(1872, 48) scale(-1, 1)">
    <path d="M0,0 L120,0 L120,16 L16,16 L16,120 L0,120 Z" fill="url(#goldGrad)"/>
    <path d="M30,30 L90,30 L90,36 L36,36 L36,90 L30,90 Z" fill="#0a192f"/>
    <circle cx="48" cy="48" r="7" fill="url(#goldGrad)"/>
    <path d="M20,60 Q50,50 60,20 Q70,50 100,60 Q70,70 60,100 Q50,70 20,60" fill="none" stroke="url(#goldGrad)" stroke-width="1.5"/>
  </g>
  <!-- Bottom-Left -->
  <g transform="translate(48, 1310) scale(1, -1)">
    <path d="M0,0 L120,0 L120,16 L16,16 L16,120 L0,120 Z" fill="url(#goldGrad)"/>
    <path d="M30,30 L90,30 L90,36 L36,36 L36,90 L30,90 Z" fill="#0a192f"/>
    <circle cx="48" cy="48" r="7" fill="url(#goldGrad)"/>
    <path d="M20,60 Q50,50 60,20 Q70,50 100,60 Q70,70 60,100 Q50,70 20,60" fill="none" stroke="url(#goldGrad)" stroke-width="1.5"/>
  </g>
  <!-- Bottom-Right -->
  <g transform="translate(1872, 1310) scale(-1, -1)">
    <path d="M0,0 L120,0 L120,16 L16,16 L16,120 L0,120 Z" fill="url(#goldGrad)"/>
    <path d="M30,30 L90,30 L90,36 L36,36 L36,90 L30,90 Z" fill="#0a192f"/>
    <circle cx="48" cy="48" r="7" fill="url(#goldGrad)"/>
    <path d="M20,60 Q50,50 60,20 Q70,50 100,60 Q70,70 60,100 Q50,70 20,60" fill="none" stroke="url(#goldGrad)" stroke-width="1.5"/>
  </g>

  <!-- Golden Crest / Medallion (Left side / seal area) -->
  <g transform="translate(230, 1080)">
    <!-- Ribbons -->
    <path d="M-28,40 L-42,120 L0,98 L42,120 L28,40 Z" fill="#991b1b" opacity="0.95"/>
    <path d="M-28,40 L-42,120 L-15,104 L0,98 Z" fill="#7f1d1d"/>
    <!-- Medallion -->
    <circle cx="0" cy="0" r="64" fill="url(#goldGrad)" filter="drop-shadow(0 6px 12px rgba(0,0,0,0.18))"/>
    <circle cx="0" cy="0" r="56" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6,3"/>
    <circle cx="0" cy="0" r="48" fill="#0a192f"/>
    <circle cx="0" cy="0" r="44" fill="none" stroke="url(#goldGrad)" stroke-width="2"/>
    <!-- Star & Laurel -->
    <path d="M0,-24 L6,-8 L22,-8 L10,2 L14,18 L0,8 L-14,18 L-10,2 L-22,-8 L-6,-8 Z" fill="url(#goldGrad)"/>
    <text x="0" y="28" font-family="'Cinzel', serif" font-size="9" fill="#f3e5ab" font-weight="bold" text-anchor="middle" letter-spacing="2">OFFICIAL SEAL</text>
  </g>

  <!-- Signature Baseline Accents -->
  <line x1="420" y1="1130" x2="740" y2="1130" stroke="#94a3b8" stroke-width="1.5"/>
  <line x1="1180" y1="1130" x2="1500" y2="1130" stroke="#94a3b8" stroke-width="1.5"/>
</svg>`

// 2. Modern Appreciation Prestige (Royal Blue & Amber Gold)
const modernAppreciationSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="blueAccent" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e40af"/>
      <stop offset="50%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
    <linearGradient id="goldStripe" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="50%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
  </defs>

  <!-- Clean Base -->
  <rect width="1920" height="1358" fill="#ffffff"/>

  <!-- Left Side Geometric Brand Waves -->
  <path d="M0,0 L320,0 L180,1358 L0,1358 Z" fill="#0f172a"/>
  <path d="M295,0 L345,0 L205,1358 L155,1358 Z" fill="url(#goldStripe)"/>
  <path d="M335,0 L365,0 L225,1358 L195,1358 Z" fill="#2563eb" opacity="0.6"/>

  <!-- Top Right Header Accent -->
  <polygon points="1600,0 1920,0 1920,320 1820,180" fill="#0f172a"/>
  <polygon points="1560,0 1620,0 1920,380 1920,320" fill="url(#goldStripe)"/>

  <!-- Subtle Framing lines -->
  <rect x="360" y="60" width="1490" height="1238" fill="none" stroke="#e2e8f0" stroke-width="2" rx="4"/>
  <rect x="375" y="75" width="1460" height="1208" fill="none" stroke="#f1f5f9" stroke-width="1.5"/>

  <!-- Bottom Right Seal -->
  <g transform="translate(1640, 1070)">
    <circle cx="0" cy="0" r="68" fill="url(#goldStripe)" filter="drop-shadow(0 6px 14px rgba(0,0,0,0.15))"/>
    <circle cx="0" cy="0" r="60" fill="#0f172a"/>
    <circle cx="0" cy="0" r="54" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="8,4"/>
    <path d="M0,-26 L6,-8 L24,-8 L10,4 L15,22 L0,10 L-15,22 L-10,4 L-24,-8 L-6,-8 Z" fill="#fbbf24"/>
    <text x="0" y="32" font-family="'Montserrat', sans-serif" font-size="9" fill="#f8fafc" font-weight="700" text-anchor="middle" letter-spacing="2">EXCELLENCE</text>
  </g>

  <!-- Signature Underlines -->
  <line x1="560" y1="1130" x2="880" y2="1130" stroke="#cbd5e1" stroke-width="2"/>
  <line x1="1140" y1="1130" x2="1460" y2="1130" stroke="#cbd5e1" stroke-width="2"/>
</svg>`

// 3. Achievement Gold & Emerald Prestige
const achievementGoldSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="emeraldDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#064e3b"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
    <linearGradient id="richGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="40%" stop-color="#ca8a04"/>
      <stop offset="70%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#a16207"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1920" height="1358" fill="#fbfdfb"/>

  <!-- Ornate Triple Borders -->
  <rect x="40" y="40" width="1840" height="1278" fill="none" stroke="url(#emeraldDark)" stroke-width="24"/>
  <rect x="74" y="74" width="1772" height="1210" fill="none" stroke="url(#richGold)" stroke-width="6"/>
  <rect x="94" y="94" width="1732" height="1170" fill="none" stroke="url(#emeraldDark)" stroke-width="2"/>

  <!-- Geometric Corner Accents -->
  <polygon points="40,40 180,40 40,180" fill="url(#richGold)"/>
  <polygon points="1880,40 1740,40 1880,180" fill="url(#richGold)"/>
  <polygon points="40,1318 180,1318 40,1178" fill="url(#richGold)"/>
  <polygon points="1880,1318 1740,1318 1880,1178" fill="url(#richGold)"/>

  <!-- Top Laurels Crown Motif -->
  <g transform="translate(960, 160)" fill="url(#richGold)">
    <circle cx="0" cy="0" r="28" fill="url(#richGold)"/>
    <path d="M-50,15 C-40,-5 -20,-15 0,-15 C20,-15 40,-5 50,15 C35,5 20,0 0,0 C-20,0 -35,5 -50,15 Z" fill="url(#emeraldDark)"/>
    <polygon points="0,-18 5,-4 19,-4 8,4 12,18 0,9 -12,18 -8,4 -19,-4 -5,-4" fill="#ffffff"/>
  </g>

  <!-- Signature Lines -->
  <line x1="440" y1="1130" x2="760" y2="1130" stroke="#a16207" stroke-width="1.5"/>
  <line x1="1160" y1="1130" x2="1480" y2="1130" stroke="#a16207" stroke-width="1.5"/>
</svg>`

// 4. Modern Professional Training & Course Completion
const modernTrainingSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="slateGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#334155"/>
    </linearGradient>
    <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#06b6d4"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
  </defs>

  <rect width="1920" height="1358" fill="#f8fafc"/>

  <!-- Modern Framing Header and Footer -->
  <rect x="0" y="0" width="1920" height="36" fill="url(#slateGrad)"/>
  <rect x="0" y="36" width="1920" height="12" fill="url(#cyanGrad)"/>
  <rect x="0" y="1310" width="1920" height="12" fill="url(#cyanGrad)"/>
  <rect x="0" y="1322" width="1920" height="36" fill="url(#slateGrad)"/>

  <!-- Inner clean box -->
  <rect x="60" y="80" width="1800" height="1198" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" rx="12" filter="drop-shadow(0 4px 16px rgba(0,0,0,0.04))"/>

  <!-- Tech Verified Badge (Bottom Center) -->
  <g transform="translate(960, 1140)">
    <rect x="-90" y="-22" width="180" height="44" rx="22" fill="#f1f5f9" stroke="#0284c7" stroke-width="1.5"/>
    <text x="0" y="6" font-family="'Montserrat', sans-serif" font-size="12" font-weight="700" fill="#0369a1" text-anchor="middle" letter-spacing="2">VERIFIED CERTIFICATE</text>
  </g>

  <!-- Signature Baselines -->
  <line x1="380" y1="1130" x2="680" y2="1130" stroke="#94a3b8" stroke-width="1.5"/>
  <line x1="1240" y1="1130" x2="1540" y2="1130" stroke="#94a3b8" stroke-width="1.5"/>
</svg>`

// 5. Sports Excellence & Athletics Trophy Certificate
const sportsExcellenceSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1358" width="1920" height="1358">
  <defs>
    <linearGradient id="crimsonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#991b1b"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </linearGradient>
    <linearGradient id="bronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="50%" stop-color="#d97706"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
  </defs>

  <rect width="1920" height="1358" fill="#fffdfb"/>

  <!-- Dynamic Athletic Angled Ribbons -->
  <polygon points="0,0 480,0 0,480" fill="url(#crimsonGrad)"/>
  <polygon points="460,0 520,0 0,520 0,460" fill="url(#bronzeGrad)"/>
  <polygon points="1920,1358 1440,1358 1920,878" fill="url(#crimsonGrad)"/>
  <polygon points="1460,1358 1400,1358 1920,838 1920,898" fill="url(#bronzeGrad)"/>

  <!-- Inner Border Frame -->
  <rect x="70" y="70" width="1780" height="1218" fill="none" stroke="#7f1d1d" stroke-width="4"/>
  <rect x="86" y="86" width="1748" height="1186" fill="none" stroke="url(#bronzeGrad)" stroke-width="2"/>

  <!-- Sports Medal Icon (Bottom Left) -->
  <g transform="translate(300, 1080)">
    <circle cx="0" cy="0" r="62" fill="url(#bronzeGrad)" filter="drop-shadow(0 6px 12px rgba(0,0,0,0.18))"/>
    <circle cx="0" cy="0" r="52" fill="#7f1d1d"/>
    <polygon points="0,-22 6,-6 22,-6 10,4 14,20 0,10 -14,20 -10,4 -22,-6 -6,-6" fill="url(#bronzeGrad)"/>
    <text x="0" y="32" font-family="'Montserrat', sans-serif" font-size="9" fill="#fef3c7" font-weight="700" text-anchor="middle" letter-spacing="2">CHAMPION</text>
  </g>

  <!-- Signatures -->
  <line x1="560" y1="1130" x2="880" y2="1130" stroke="#b45309" stroke-width="1.5"/>
  <line x1="1140" y1="1130" x2="1460" y2="1130" stroke="#b45309" stroke-width="1.5"/>
</svg>`

const files = [
  { name: 'employee-of-the-year.svg', content: employeeOfTheYearSvg },
  { name: 'classic-diploma.svg', content: classicDiplomaSvg },
  { name: 'modern-appreciation.svg', content: modernAppreciationSvg },
  { name: 'achievement-gold.svg', content: achievementGoldSvg },
  { name: 'modern-training.svg', content: modernTrainingSvg },
  { name: 'sports-excellence.svg', content: sportsExcellenceSvg }
]

// Default Certificate Templates Catalog (metadata + editable text areas)
const templatesCatalog = [
  {
    id: 'employee-of-the-year',
    title: 'Employee of the Year & Award Certificate',
    category: 'Achievement',
    background: '/certificate/employee-of-the-year.svg',
    aspectRatio: 'landscape',
    defaultWidth: 1920,
    defaultHeight: 1358,
    isAdminUploaded: false,
    fields: [
      {
        id: 'awardTitle',
        label: 'Award Banner Text',
        value: 'BEST EMPLOYEE OF THE YEAR',
        x: 50,
        y: 395,
        fontSize: 34,
        fontFamily: 'Montserrat',
        fontWeight: '700',
        color: '#fbbf24',
        align: 'center',
        bgColor: '#0f224a',
        bgPadding: 10,
        visible: true
      },
      {
        id: 'recipientName',
        label: 'Recipient Name',
        value: 'Debendra Das',
        x: 50,
        y: 585,
        fontSize: 76,
        fontFamily: 'Great Vibes',
        fontWeight: 'normal',
        color: '#0f172a',
        align: 'center',
        bgColor: '#ffffff',
        bgPadding: 8,
        visible: true
      },
      {
        id: 'dateText',
        label: 'Date of Issue',
        value: 'December 31, 2026',
        x: 18,
        y: 1180,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center',
        bgColor: '#ffffff',
        bgPadding: 6,
        visible: true
      },
      {
        id: 'sign1Title',
        label: 'Authorized Signatory',
        value: 'Director / CEO',
        x: 78,
        y: 1180,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center',
        bgColor: '#ffffff',
        bgPadding: 6,
        visible: true
      }
    ]
  },
  {
    id: 'classic-diploma',
    title: 'Classic Academic Diploma',
    category: 'Academic',
    background: '/certificate/classic-diploma.svg',
    aspectRatio: 'landscape',
    defaultWidth: 1920,
    defaultHeight: 1358,
    isAdminUploaded: false,
    fields: [
      {
        id: 'headerSub',
        label: 'Header / Organization',
        value: 'INSTITUTE OF ACADEMIC EXCELLENCE',
        x: 50,
        y: 200,
        fontSize: 26,
        fontFamily: 'Cinzel',
        fontWeight: '700',
        color: '#854d0e',
        align: 'center',
        letterSpacing: 4
      },
      {
        id: 'title',
        label: 'Certificate Title',
        value: 'CERTIFICATE OF DIPLOMA',
        x: 50,
        y: 310,
        fontSize: 56,
        fontFamily: 'Cinzel',
        fontWeight: '800',
        color: '#0a192f',
        align: 'center',
        letterSpacing: 6
      },
      {
        id: 'subtitle',
        label: 'Presentation Subtitle',
        value: 'PROUDLY PRESENTED TO',
        x: 50,
        y: 410,
        fontSize: 22,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#64748b',
        align: 'center',
        letterSpacing: 6
      },
      {
        id: 'recipientName',
        label: 'Recipient / Student Name',
        value: 'Alexander James Montgomery',
        x: 50,
        y: 530,
        fontSize: 72,
        fontFamily: 'Playfair Display',
        fontWeight: '700',
        fontStyle: 'italic',
        color: '#0f172a',
        align: 'center',
        letterSpacing: 1
      },
      {
        id: 'description',
        label: 'Achievement Description',
        value: 'For outstanding scholastic performance, remarkable dedication to intellectual discovery, and exemplary completion of the prescribed curriculum with highest academic honors.',
        x: 50,
        y: 690,
        fontSize: 24,
        fontFamily: 'Merriweather',
        fontWeight: '400',
        color: '#334155',
        align: 'center',
        maxWidth: 1300,
        lineHeight: 1.6
      },
      {
        id: 'dateText',
        label: 'Date of Issue',
        value: 'November 28, 2026',
        x: 30,
        y: 1090,
        fontSize: 22,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#475569',
        align: 'center'
      },
      {
        id: 'sign1Title',
        label: 'Signatory 1 (Dean / President)',
        value: 'Prof. Ronald Vance, Ph.D.',
        x: 30,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Playfair Display',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center'
      },
      {
        id: 'sign1Role',
        label: 'Signatory 1 Role',
        value: 'Dean of Academic Affairs',
        x: 30,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      },
      {
        id: 'sign2Title',
        label: 'Signatory 2 (Chancellor)',
        value: 'Dr. Eleanor Kensington',
        x: 70,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Playfair Display',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center'
      },
      {
        id: 'sign2Role',
        label: 'Signatory 2 Role',
        value: 'University Chancellor',
        x: 70,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      }
    ]
  },
  {
    id: 'modern-appreciation',
    title: 'Certificate of Appreciation',
    category: 'Appreciation',
    background: '/certificate/modern-appreciation.svg',
    aspectRatio: 'landscape',
    defaultWidth: 1920,
    defaultHeight: 1358,
    isAdminUploaded: false,
    fields: [
      {
        id: 'headerSub',
        label: 'Organization Name',
        value: 'GLOBAL INNOVATION NETWORK',
        x: 58,
        y: 200,
        fontSize: 24,
        fontFamily: 'Montserrat',
        fontWeight: '700',
        color: '#d97706',
        align: 'center',
        letterSpacing: 4
      },
      {
        id: 'title',
        label: 'Certificate Title',
        value: 'CERTIFICATE OF APPRECIATION',
        x: 58,
        y: 300,
        fontSize: 54,
        fontFamily: 'Cinzel',
        fontWeight: '800',
        color: '#0f172a',
        align: 'center',
        letterSpacing: 4
      },
      {
        id: 'subtitle',
        label: 'Presentation Subtitle',
        value: 'THIS CERTIFICATE IS HONORED TO',
        x: 58,
        y: 400,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#64748b',
        align: 'center',
        letterSpacing: 5
      },
      {
        id: 'recipientName',
        label: 'Recipient Name',
        value: 'Samantha Marie Walker',
        x: 58,
        y: 520,
        fontSize: 68,
        fontFamily: 'Playfair Display',
        fontWeight: '700',
        fontStyle: 'italic',
        color: '#1e40af',
        align: 'center'
      },
      {
        id: 'description',
        label: 'Appreciation Reason',
        value: 'In sincere appreciation of your exceptional contributions, visionary leadership, and unwavering commitment to excellence during the annual strategic initiative.',
        x: 58,
        y: 680,
        fontSize: 24,
        fontFamily: 'Merriweather',
        fontWeight: '400',
        color: '#334155',
        align: 'center',
        maxWidth: 1200,
        lineHeight: 1.6
      },
      {
        id: 'sign1Title',
        label: 'Director Signature',
        value: 'Marcus Sterling',
        x: 37,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Playfair Display',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center'
      },
      {
        id: 'sign1Role',
        label: 'Signatory 1 Role',
        value: 'Managing Director',
        x: 37,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      },
      {
        id: 'sign2Title',
        label: 'Vice President Signature',
        value: 'Clara Oswald',
        x: 68,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Playfair Display',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center'
      },
      {
        id: 'sign2Role',
        label: 'Signatory 2 Role',
        value: 'Vice President of HR',
        x: 68,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      }
    ]
  },
  {
    id: 'achievement-gold',
    title: 'Prestige Achievement Award',
    category: 'Achievement',
    background: '/certificate/achievement-gold.svg',
    aspectRatio: 'landscape',
    defaultWidth: 1920,
    defaultHeight: 1358,
    isAdminUploaded: false,
    fields: [
      {
        id: 'headerSub',
        label: 'Organization Name',
        value: 'NATIONAL LEADERSHIP COUNCIL',
        x: 50,
        y: 220,
        fontSize: 24,
        fontFamily: 'Cinzel',
        fontWeight: '700',
        color: '#ca8a04',
        align: 'center',
        letterSpacing: 5
      },
      {
        id: 'title',
        label: 'Certificate Title',
        value: 'CERTIFICATE OF ACHIEVEMENT',
        x: 50,
        y: 330,
        fontSize: 54,
        fontFamily: 'Cinzel',
        fontWeight: '800',
        color: '#064e3b',
        align: 'center',
        letterSpacing: 6
      },
      {
        id: 'subtitle',
        label: 'Subtitle',
        value: 'FOR EXTRAORDINARY MERIT AND DEDICATION PRESENTED TO',
        x: 50,
        y: 430,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#64748b',
        align: 'center',
        letterSpacing: 4
      },
      {
        id: 'recipientName',
        label: 'Recipient Name',
        value: 'David Chen-Williams',
        x: 50,
        y: 550,
        fontSize: 70,
        fontFamily: 'Playfair Display',
        fontWeight: '700',
        fontStyle: 'italic',
        color: '#022c22',
        align: 'center'
      },
      {
        id: 'description',
        label: 'Description',
        value: 'In recognition of outstanding triumph, steadfast perseverance, and exemplary leadership in achieving groundbreaking milestones for the national honors cohort.',
        x: 50,
        y: 700,
        fontSize: 24,
        fontFamily: 'Merriweather',
        fontWeight: '400',
        color: '#334155',
        align: 'center',
        maxWidth: 1260,
        lineHeight: 1.6
      },
      {
        id: 'sign1Title',
        label: 'Signature 1',
        value: 'Arthur Pendelton',
        x: 31,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Playfair Display',
        fontWeight: '600',
        color: '#064e3b',
        align: 'center'
      },
      {
        id: 'sign1Role',
        label: 'Signatory 1 Role',
        value: 'Council Chairman',
        x: 31,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      },
      {
        id: 'sign2Title',
        label: 'Signature 2',
        value: 'Gwendolyn Croft',
        x: 69,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Playfair Display',
        fontWeight: '600',
        color: '#064e3b',
        align: 'center'
      },
      {
        id: 'sign2Role',
        label: 'Signatory 2 Role',
        value: 'Executive Secretary',
        x: 69,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      }
    ]
  },
  {
    id: 'modern-training',
    title: 'Professional Training & Course',
    category: 'Training',
    background: '/certificate/modern-training.svg',
    aspectRatio: 'landscape',
    defaultWidth: 1920,
    defaultHeight: 1358,
    isAdminUploaded: false,
    fields: [
      {
        id: 'headerSub',
        label: 'Academy Name',
        value: 'ADVANCED TECH ACADEMY',
        x: 50,
        y: 200,
        fontSize: 24,
        fontFamily: 'Montserrat',
        fontWeight: '700',
        color: '#0284c7',
        align: 'center',
        letterSpacing: 4
      },
      {
        id: 'title',
        label: 'Certificate Title',
        value: 'CERTIFICATE OF COMPLETION',
        x: 50,
        y: 310,
        fontSize: 54,
        fontFamily: 'Montserrat',
        fontWeight: '800',
        color: '#0f172a',
        align: 'center',
        letterSpacing: 4
      },
      {
        id: 'subtitle',
        label: 'Subtitle',
        value: 'THIS VERIFIES THAT',
        x: 50,
        y: 410,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#64748b',
        align: 'center',
        letterSpacing: 5
      },
      {
        id: 'recipientName',
        label: 'Recipient Name',
        value: 'Sarah Jessica Parker',
        x: 50,
        y: 530,
        fontSize: 66,
        fontFamily: 'Playfair Display',
        fontWeight: '700',
        color: '#0f172a',
        align: 'center'
      },
      {
        id: 'description',
        label: 'Course Description',
        value: 'Has successfully fulfilled all intensive curriculum requirements, capstone projects, and examinations for Full-Stack AI Engineering & Modern Cloud Architecture.',
        x: 50,
        y: 690,
        fontSize: 24,
        fontFamily: 'Montserrat',
        fontWeight: '400',
        color: '#334155',
        align: 'center',
        maxWidth: 1260,
        lineHeight: 1.6
      },
      {
        id: 'sign1Title',
        label: 'Lead Instructor',
        value: 'Michael Brooks',
        x: 28,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center'
      },
      {
        id: 'sign1Role',
        label: 'Instructor Role',
        value: 'Head of Curriculum',
        x: 28,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      },
      {
        id: 'sign2Title',
        label: 'Program Director',
        value: 'Evelyn St. Claire',
        x: 72,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center'
      },
      {
        id: 'sign2Role',
        label: 'Director Role',
        value: 'Global Program Director',
        x: 72,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      }
    ]
  },
  {
    id: 'sports-excellence',
    title: 'Sports & Athletics Champion',
    category: 'Sports',
    background: '/certificate/sports-excellence.svg',
    aspectRatio: 'landscape',
    defaultWidth: 1920,
    defaultHeight: 1358,
    isAdminUploaded: false,
    fields: [
      {
        id: 'headerSub',
        label: 'Tournament / Federation',
        value: 'NATIONAL ATHLETICS ASSOCIATION',
        x: 50,
        y: 200,
        fontSize: 24,
        fontFamily: 'Montserrat',
        fontWeight: '700',
        color: '#b45309',
        align: 'center',
        letterSpacing: 4
      },
      {
        id: 'title',
        label: 'Certificate Title',
        value: 'CERTIFICATE OF EXCELLENCE',
        x: 50,
        y: 310,
        fontSize: 54,
        fontFamily: 'Cinzel',
        fontWeight: '800',
        color: '#7f1d1d',
        align: 'center',
        letterSpacing: 5
      },
      {
        id: 'subtitle',
        label: 'Subtitle',
        value: 'PROUDLY CONFERRED UPON',
        x: 50,
        y: 410,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#64748b',
        align: 'center',
        letterSpacing: 5
      },
      {
        id: 'recipientName',
        label: 'Athlete Name',
        value: 'Brandon "Ace" Thorne',
        x: 50,
        y: 530,
        fontSize: 68,
        fontFamily: 'Playfair Display',
        fontWeight: '700',
        fontStyle: 'italic',
        color: '#7f1d1d',
        align: 'center'
      },
      {
        id: 'description',
        label: 'Achievement Details',
        value: 'For exhibiting unmatched sportsmanship, athletic dominance, and capturing 1st Place Championship Gold in the 2026 National Inter-Collegiate Tournament.',
        x: 50,
        y: 690,
        fontSize: 24,
        fontFamily: 'Merriweather',
        fontWeight: '400',
        color: '#334155',
        align: 'center',
        maxWidth: 1200,
        lineHeight: 1.6
      },
      {
        id: 'sign1Title',
        label: 'Head Coach',
        value: "Coach Liam O'Connor",
        x: 37,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Playfair Display',
        fontWeight: '600',
        color: '#7f1d1d',
        align: 'center'
      },
      {
        id: 'sign1Role',
        label: 'Role',
        value: 'Head Coach',
        x: 37,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      },
      {
        id: 'sign2Title',
        label: 'Federation President',
        value: 'Patricia Sterling',
        x: 68,
        y: 1160,
        fontSize: 24,
        fontFamily: 'Playfair Display',
        fontWeight: '600',
        color: '#7f1d1d',
        align: 'center'
      },
      {
        id: 'sign2Role',
        label: 'Role',
        value: 'Tournament Director',
        x: 68,
        y: 1200,
        fontSize: 18,
        fontFamily: 'Montserrat',
        fontWeight: '500',
        color: '#64748b',
        align: 'center',
        letterSpacing: 2
      }
    ]
  }
]

// Write SVGs and templates.json to each destination
targetDirs.forEach((dir) => {
  files.forEach(({ name, content }) => {
    fs.writeFileSync(path.join(dir, name), content.trim(), 'utf8')
  })
  fs.writeFileSync(
    path.join(dir, 'templates.json'),
    JSON.stringify(templatesCatalog, null, 2),
    'utf8'
  )
})

console.log(`Successfully generated ${files.length} certificate SVG templates and templates.json across all target certificate directories!`)
