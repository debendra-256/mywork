import type { InningsData, ScorecardState, TeamProfile } from './types'
import {
  calcAutoMatchResult,
  calcEconomy,
  calcInningsSummary,
  calcStrikeRate,
} from './cricketMath'

const CANVAS_W = 1400
const FONT_FAMILY = '"Inter", "Segoe UI", system-ui, -apple-system, sans-serif'

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null)
  return new Promise((resolve) => {
    const img = new Image()
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous'
    }
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | [number, number, number, number],
) {
  const [tl, tr, br, bl] = Array.isArray(r) ? r : [r, r, r, r]
  ctx.beginPath()
  ctx.moveTo(x + tl, y)
  ctx.lineTo(x + w - tr, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr)
  ctx.lineTo(x + w, y + h - br)
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h)
  ctx.lineTo(x + bl, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl)
  ctx.lineTo(x, y + tl)
  ctx.quadraticCurveTo(x, y, x + tl, y)
  ctx.closePath()
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  alignTop = false,
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const boxRatio = w / Math.max(1, h)
  let sw = img.naturalWidth
  let sh = img.naturalHeight
  let sx = 0
  let sy = 0

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = img.naturalWidth / boxRatio
    sy = alignTop ? 0 : (img.naturalHeight - sh) / 2
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const boxRatio = w / Math.max(1, h)
  let dw = w
  let dh = h
  let dx = x
  let dy = y
  if (imgRatio > boxRatio) {
    dh = w / imgRatio
    dy = y + (h - dh) / 2
  } else {
    dw = h * imgRatio
    dx = x + (w - dw) / 2
  }
  ctx.drawImage(img, dx, dy, dw, dh)
}

function drawCircularLogo(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  srcUrl: string,
  cx: number,
  cy: number,
  diameter: number,
  ringColor = 'rgba(255,255,255,0.92)',
) {
  const r = diameter / 2
  const isCustomUpload = !srcUrl.startsWith('data:image/svg+xml')
  ctx.save()
  if (isCustomUpload) {
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2)
    ctx.clip()
    drawImageCover(ctx, img, cx - r, cy - r, diameter, diameter, false)
    ctx.restore()
    ctx.beginPath()
    ctx.arc(cx, cy, r - 1, 0, Math.PI * 2)
    ctx.strokeStyle = ringColor
    ctx.lineWidth = Math.max(2, diameter * 0.035)
    ctx.stroke()
  } else {
    drawImageContain(ctx, img, cx - r, cy - r, diameter, diameter)
  }
  ctx.restore()
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (!text) return ''
  if (ctx.measureText(text).width <= maxWidth) return text
  let trimmed = text
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1)
  }
  return `${trimmed}…`
}

function drawCenterCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  title: string,
  subtitle: string,
) {
  ctx.save()
  ctx.translate(cx, topY + 90)

  // Crossed cricket bats behind shield
  for (const angle of [-0.62, 0.62]) {
    ctx.save()
    ctx.rotate(angle)
    const batGrad = ctx.createLinearGradient(-12, -90, 12, 85)
    batGrad.addColorStop(0, '#fef08a')
    batGrad.addColorStop(0.5, '#f59e0b')
    batGrad.addColorStop(1, '#92400e')
    ctx.fillStyle = batGrad
    roundRectPath(ctx, -11, -30, 22, 108, 6)
    ctx.fill()
    ctx.fillStyle = '#1e293b'
    roundRectPath(ctx, -5, -86, 10, 58, 4)
    ctx.fill()
    ctx.restore()
  }

  // Golden laurel glow ring
  ctx.strokeStyle = '#facc15'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(0, 6, 76, 0.35, Math.PI - 0.35)
  ctx.stroke()

  // Shield shape
  const shieldPath = () => {
    ctx.beginPath()
    ctx.moveTo(0, -68)
    ctx.lineTo(74, -46)
    ctx.lineTo(66, 26)
    ctx.quadraticCurveTo(58, 68, 0, 88)
    ctx.quadraticCurveTo(-58, 68, -66, 26)
    ctx.lineTo(-74, -46)
    ctx.closePath()
  }

  const goldBorder = ctx.createLinearGradient(-75, -70, 75, 90)
  goldBorder.addColorStop(0, '#fef08a')
  goldBorder.addColorStop(0.5, '#f59e0b')
  goldBorder.addColorStop(1, '#b45309')
  shieldPath()
  ctx.fillStyle = goldBorder
  ctx.fill()

  ctx.save()
  ctx.scale(0.9, 0.9)
  shieldPath()
  const innerBg = ctx.createLinearGradient(0, -70, 0, 88)
  innerBg.addColorStop(0, '#1e3a8a')
  innerBg.addColorStop(0.55, '#0f172a')
  innerBg.addColorStop(1, '#1e1b4b')
  ctx.fillStyle = innerBg
  ctx.fill()
  ctx.restore()

  // Crown on top
  ctx.fillStyle = '#facc15'
  ctx.beginPath()
  ctx.moveTo(-26, -64)
  ctx.lineTo(-32, -88)
  ctx.lineTo(-12, -74)
  ctx.lineTo(0, -96)
  ctx.lineTo(12, -74)
  ctx.lineTo(32, -88)
  ctx.lineTo(26, -64)
  ctx.closePath()
  ctx.fill()

  // Title text inside crest
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.font = `900 24px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, (title || 'CRICKET').toUpperCase(), 116), 0, -16)

  ctx.fillStyle = '#facc15'
  ctx.font = `900 26px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, (subtitle || 'MATCH').toUpperCase(), 114), 0, 14)

  // Red leather cricket ball
  const ballGrad = ctx.createRadialGradient(-4, 46, 2, 0, 50, 16)
  ballGrad.addColorStop(0, '#f87171')
  ballGrad.addColorStop(0.55, '#dc2626')
  ballGrad.addColorStop(1, '#7f1d1d')
  ctx.beginPath()
  ctx.arc(0, 50, 15, 0, Math.PI * 2)
  ctx.fillStyle = ballGrad
  ctx.fill()
  ctx.strokeStyle = '#fef08a'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.arc(-2, 50, 12, -0.8, 0.9)
  ctx.stroke()

  ctx.restore()
}

function measureInningsCardHeight(innings: InningsData): number {
  const rowH = 38
  const batRows = Math.max(1, innings.batters.length)
  const batTableH = 38 + batRows * rowH
  const bowlRows = Math.max(1, innings.bowlers.length)
  const bowlCardH = innings.showBowling === false ? 0 : 54 + 34 + bowlRows * 42 + 16
  const bodyH = Math.max(batTableH, bowlCardH)
  // Header (64) + top pad (14) + body + bottom pad (14) + footer (58)
  return 64 + 14 + bodyH + 14 + 58
}

function drawInningsCard(
  ctx: CanvasRenderingContext2D,
  y: number,
  cardH: number,
  battingTeam: TeamProfile,
  bowlingTeam: TeamProfile,
  battingLogo: HTMLImageElement | null,
  bowlingLogo: HTMLImageElement | null,
  innings: InningsData,
) {
  const padX = 28
  const cardW = CANVAS_W - padX * 2
  const sum = calcInningsSummary(innings)

  // Outer card drop shadow + white body
  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)'
  ctx.shadowBlur = 24
  ctx.shadowOffsetY = 10
  roundRectPath(ctx, padX, y, cardW, cardH, 24)
  ctx.fillStyle = '#f8fafc'
  ctx.fill()
  ctx.restore()

  // Clip card interior
  ctx.save()
  roundRectPath(ctx, padX, y, cardW, cardH, 24)
  ctx.clip()

  // Card top gradient header bar
  const headerH = 64
  const hGrad = ctx.createLinearGradient(padX, y, padX + cardW, y)
  hGrad.addColorStop(0, battingTeam.secondaryColor)
  hGrad.addColorStop(0.45, battingTeam.primaryColor)
  hGrad.addColorStop(1, battingTeam.secondaryColor)
  ctx.fillStyle = hGrad
  ctx.fillRect(padX, y, cardW, headerH)

  // Subtle glossy diagonal sheen on header
  ctx.fillStyle = 'rgba(255,255,255,0.09)'
  ctx.beginPath()
  ctx.moveTo(padX + 260, y)
  ctx.lineTo(padX + 520, y)
  ctx.lineTo(padX + 460, y + headerH)
  ctx.lineTo(padX + 200, y + headerH)
  ctx.closePath()
  ctx.fill()

  // Batting team logo in header (always circular when uploaded)
  if (battingLogo) {
    drawCircularLogo(ctx, battingLogo, battingTeam.logoUrl, padX + 44, y + 32, 48)
  }

  // Header left title
  const headerTitleX = battingLogo ? padX + 82 : padX + 24
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 28px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, `${battingTeam.name} Innings`, 540), headerTitleX, y + headerH / 2 + 1)

  // Header right score summary
  ctx.textAlign = 'right'
  ctx.font = `800 26px ${FONT_FAMILY}`
  const scoreMain = `${sum.totalRuns}-${sum.wickets}`
  const scoreMeta = ` (${sum.oversHeaderDisplay} Overs, RR: ${sum.runRate})`
  ctx.font = `600 21px ${FONT_FAMILY}`
  const metaW = ctx.measureText(scoreMeta).width
  ctx.fillStyle = 'rgba(255,255,255,0.92)'
  ctx.fillText(scoreMeta, padX + cardW - 26, y + headerH / 2 + 1)
  ctx.font = `900 27px ${FONT_FAMILY}`
  ctx.fillStyle = '#ffffff'
  ctx.fillText(scoreMain, padX + cardW - 26 - metaW, y + headerH / 2 + 1)

  // Inner layout: 2-column with bowling, or full-width batting when bowling is hidden
  const hasBowling = innings.showBowling !== false
  const innerY = y + headerH + 14
  const innerX = padX + 16
  const innerW = cardW - 32
  const gap = 14
  const batW = hasBowling ? Math.round(innerW * 0.56) : innerW
  const bowlX = innerX + batW + gap
  const bowlW = innerW - batW - gap

  // --- LEFT: BATTING TABLE ---
  const rowH = 38
  const batRows = Math.max(1, innings.batters.length)
  const batTableH = 38 + batRows * rowH

  ctx.save()
  roundRectPath(ctx, innerX, innerY, batW, batTableH, 12)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.strokeStyle = '#cbd5e1'
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.clip()

  // Batting table header bar
  const thGrad = ctx.createLinearGradient(innerX, innerY, innerX + batW, innerY)
  thGrad.addColorStop(0, '#0f2759')
  thGrad.addColorStop(1, '#1e3a8a')
  ctx.fillStyle = thGrad
  ctx.fillRect(innerX, innerY, batW, 38)

  // Column x offsets inside batW (~734px) — no Dismissal column
  const colHash = innerX + 26
  const colName = innerX + 60
  const colR = innerX + batW - 320
  const colB = innerX + batW - 252
  const col4s = innerX + batW - 186
  const col6s = innerX + batW - 122
  const colSR = innerX + batW - 18

  ctx.fillStyle = '#ffffff'
  ctx.font = `700 16px ${FONT_FAMILY}`
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.fillText('#', colHash, innerY + 19)
  ctx.textAlign = 'left'
  ctx.fillText('Batter', colName, innerY + 19)
  ctx.textAlign = 'center'
  ctx.fillText('R', colR, innerY + 19)
  ctx.fillText('B', colB, innerY + 19)
  ctx.fillText('4s', col4s, innerY + 19)
  ctx.fillText('6s', col6s, innerY + 19)
  ctx.textAlign = 'right'
  ctx.fillText('SR', colSR, innerY + 19)

  // Batting rows
  innings.batters.forEach((b, idx) => {
    const ry = innerY + 38 + idx * rowH
    if (idx % 2 === 1) {
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(innerX, ry, batW, rowH)
    }
    ctx.strokeStyle = '#e2e8f0'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(innerX, ry + rowH)
    ctx.lineTo(innerX + batW, ry + rowH)
    ctx.stroke()

    const midY = ry + rowH / 2
    ctx.textAlign = 'center'
    ctx.fillStyle = '#475569'
    ctx.font = `600 15px ${FONT_FAMILY}`
    ctx.fillText(`${idx + 1}.`, colHash, midY)

    ctx.textAlign = 'left'
    ctx.fillStyle = '#0f172a'
    ctx.font = `700 16.5px ${FONT_FAMILY}`
    ctx.fillText(fitText(ctx, b.name || `Player ${idx + 1}`, colR - colName - 36), colName, midY)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#0f172a'
    ctx.font = `800 16.5px ${FONT_FAMILY}`
    ctx.fillText(String(Number(b.runs) || 0), colR, midY)

    ctx.fillStyle = '#1e293b'
    ctx.font = `600 15.5px ${FONT_FAMILY}`
    ctx.fillText(String(Number(b.balls) || 0), colB, midY)
    ctx.fillText(String(Number(b.fours) || 0), col4s, midY)
    ctx.fillText(String(Number(b.sixes) || 0), col6s, midY)

    ctx.textAlign = 'right'
    ctx.fillStyle = '#0f172a'
    ctx.font = `600 15.5px ${FONT_FAMILY}`
    ctx.fillText(calcStrikeRate(b.runs, b.balls), colSR, midY)
  })
  ctx.restore()

  // --- RIGHT: BOWLING SUB-CARD (Optional) ---
  if (hasBowling) {
    const bowlRows = Math.max(1, innings.bowlers.length)
    const bowlRowH = 42
    const bowlCardH = 54 + 34 + bowlRows * bowlRowH + 14

    ctx.save()
    roundRectPath(ctx, bowlX, innerY, bowlW, bowlCardH, 14)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
    ctx.strokeStyle = '#cbd5e1'
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.clip()

    // Bowling sub-card colored header
    const bHeadGrad = ctx.createLinearGradient(bowlX, innerY, bowlX + bowlW, innerY)
    bHeadGrad.addColorStop(0, bowlingTeam.secondaryColor)
    bHeadGrad.addColorStop(1, bowlingTeam.primaryColor)
    ctx.fillStyle = bHeadGrad
    ctx.fillRect(bowlX, innerY, bowlW, 54)

    if (bowlingLogo) {
      drawCircularLogo(ctx, bowlingLogo, bowlingTeam.logoUrl, bowlX + 34, innerY + 27, 40)
    }
    const bowlTitleX = bowlingLogo ? bowlX + 64 : bowlX + 16
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffffff'
    ctx.font = `800 22px ${FONT_FAMILY}`
    ctx.fillText(fitText(ctx, `${bowlingTeam.name} Bowling`, bowlW - (bowlingLogo ? 76 : 32)), bowlTitleX, innerY + 28)

    // Bowling column sub-header
    const subY = innerY + 54
    ctx.fillStyle = bowlingTeam.secondaryColor
    ctx.fillRect(bowlX, subY, bowlW, 34)

    const bwName = bowlX + 14
    const bwO = bowlX + bowlW - 282
    const bwM = bowlX + bowlW - 242
    const bwR = bowlX + bowlW - 202
    const bwW = bowlX + bowlW - 158
    const bwNB = bowlX + bowlW - 116
    const bwWD = bowlX + bowlW - 76
    const bwECO = bowlX + bowlW - 14

    ctx.fillStyle = '#ffffff'
    ctx.font = `700 14.5px ${FONT_FAMILY}`
    ctx.textAlign = 'left'
    ctx.fillText('Bowler', bwName, subY + 17)
    ctx.textAlign = 'center'
    ctx.fillText('O', bwO, subY + 17)
    ctx.fillText('M', bwM, subY + 17)
    ctx.fillText('R', bwR, subY + 17)
    ctx.fillText('W', bwW, subY + 17)
    ctx.fillText('NB', bwNB, subY + 17)
    ctx.fillText('WD', bwWD, subY + 17)
    ctx.textAlign = 'right'
    ctx.fillText('ECO', bwECO, subY + 17)

    innings.bowlers.forEach((bw, idx) => {
      const ry = subY + 34 + idx * bowlRowH
      if (idx % 2 === 1) {
        ctx.fillStyle = '#f8fafc'
        ctx.fillRect(bowlX, ry, bowlW, bowlRowH)
      }
      ctx.strokeStyle = '#e2e8f0'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(bowlX, ry + bowlRowH)
      ctx.lineTo(bowlX + bowlW, ry + bowlRowH)
      ctx.stroke()

      const midY = ry + bowlRowH / 2
      ctx.textAlign = 'left'
      ctx.fillStyle = '#0f172a'
      ctx.font = `700 15.5px ${FONT_FAMILY}`
      ctx.fillText(fitText(ctx, bw.name || `Bowler ${idx + 1}`, bwO - bwName - 24), bwName, midY)

      ctx.textAlign = 'center'
      ctx.fillStyle = '#1e293b'
      ctx.font = `600 15px ${FONT_FAMILY}`
      ctx.fillText(String(bw.overs || '0'), bwO, midY)
      ctx.fillText(String(Number(bw.maidens) || 0), bwM, midY)
      ctx.fillText(String(Number(bw.runs) || 0), bwR, midY)

      ctx.fillStyle = '#0f172a'
      ctx.font = `800 16px ${FONT_FAMILY}`
      ctx.fillText(String(Number(bw.wickets) || 0), bwW, midY)

      ctx.fillStyle = '#334155'
      ctx.font = `600 15px ${FONT_FAMILY}`
      ctx.fillText(String(Number(bw.noBalls) || 0), bwNB, midY)
      ctx.fillText(String(Number(bw.wides) || 0), bwWD, midY)

      ctx.textAlign = 'right'
      ctx.fillStyle = '#0f172a'
      ctx.font = `700 15px ${FONT_FAMILY}`
      ctx.fillText(calcEconomy(bw.runs, bw.overs), bwECO, midY)
    })
    ctx.restore()
  }

  // --- CARD FOOTER BAR ---
  const footY = y + cardH - 58
  ctx.fillStyle = '#f1f5f9'
  ctx.fillRect(padX, footY, cardW, 58)
  ctx.strokeStyle = '#dbe4f0'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(padX, footY)
  ctx.lineTo(padX + cardW, footY)
  ctx.stroke()

  const footMidY = footY + 29
  // Extras
  const extrasLabel = `Extras: ${sum.extrasTotal} (b ${innings.extras.byes}, lb ${innings.extras.legByes}, w ${innings.extras.wides}, nb ${innings.extras.noBalls}, p ${innings.extras.penalties})`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#1e293b'
  ctx.font = `700 16px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, extrasLabel, 420), padX + 24, footMidY)

  // Center Total Pill
  const pillW = 205
  const pillH = 38
  const pillX = padX + 462
  const pillY = footMidY - pillH / 2
  const pillGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY)
  pillGrad.addColorStop(0, battingTeam.primaryColor)
  pillGrad.addColorStop(1, battingTeam.secondaryColor)
  roundRectPath(ctx, pillX, pillY, pillW, pillH, 19)
  ctx.fillStyle = pillGrad
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 19px ${FONT_FAMILY}`
  ctx.fillText(`Total: ${sum.totalRuns}-${sum.wickets}`, pillX + pillW / 2, footMidY + 1)

  // Overs & Run Rate
  ctx.textAlign = 'left'
  ctx.fillStyle = '#0f172a'
  ctx.font = `700 17px ${FONT_FAMILY}`
  ctx.fillText(`Overs: ${sum.oversDisplay}   |   Run Rate: ${sum.runRate}`, pillX + pillW + 24, footMidY)

  // Yet to Bat pill on far right
  ctx.textAlign = 'right'
  ctx.fillStyle = '#334155'
  ctx.font = `700 16px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, `Yet to Bat: ${sum.yetToBatList}`, 320), padX + cardW - 24, footMidY)

  ctx.restore()
}

/**
 * Renders the full Cricket Clash – Premium Scorecard poster onto an offscreen
 * high-resolution Canvas and returns a downloadable Blob (PNG or JPEG).
 */
export async function renderScorecardToBlob(
  state: ScorecardState,
  format: 'png' | 'jpeg' = 'png',
): Promise<Blob> {
  const heroH = 324
  const cardAH = measureInningsCardHeight(state.inningsA)
  const cardBH = measureInningsCardHeight(state.inningsB)
  const gapBetweenCards = 24
  const resultText = state.match.resultOverride.trim() || calcAutoMatchResult(state)
  const showResult = Boolean(state.match.showResultBanner && resultText)
  const resultH = showResult ? 76 : 0
  const bottomPad = 36

  const totalH = heroH + cardAH + gapBetweenCards + cardBH + resultH + bottomPad
  const scale = 1.5

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(CANVAS_W * scale)
  canvas.height = Math.round(totalH * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is unavailable.')
  ctx.scale(scale, scale)

  const [logoA, logoB, capA, capB] = await Promise.all([
    loadImage(state.teamA.logoUrl),
    loadImage(state.teamB.logoUrl),
    loadImage(state.teamA.captainPhotoUrl),
    loadImage(state.teamB.captainPhotoUrl),
  ])

  // 1. Stadium Night Sky + Vibrant Cricket Turf Background
  const skyGrad = ctx.createLinearGradient(0, 0, 0, heroH + 60)
  skyGrad.addColorStop(0, '#07132f')
  skyGrad.addColorStop(0.65, '#0f275c')
  skyGrad.addColorStop(1, '#184b26')
  ctx.fillStyle = skyGrad
  ctx.fillRect(0, 0, CANVAS_W, heroH + 60)

  // Left & right stadium floodlight glows
  const glowL = ctx.createRadialGradient(210, 80, 15, 210, 120, 440)
  glowL.addColorStop(0, 'rgba(59, 130, 246, 0.45)')
  glowL.addColorStop(1, 'rgba(59, 130, 246, 0)')
  ctx.fillStyle = glowL
  ctx.fillRect(0, 0, CANVAS_W, heroH + 60)

  const glowR = ctx.createRadialGradient(CANVAS_W - 210, 80, 15, CANVAS_W - 210, 120, 440)
  glowR.addColorStop(0, 'rgba(192, 38, 211, 0.42)')
  glowR.addColorStop(1, 'rgba(192, 38, 211, 0)')
  ctx.fillStyle = glowR
  ctx.fillRect(0, 0, CANVAS_W, heroH + 60)

  // Floodlight towers
  for (const fx of [360, 1040]) {
    const fl = ctx.createRadialGradient(fx, 44, 4, fx, 44, 150)
    fl.addColorStop(0, 'rgba(255,255,255,0.92)')
    fl.addColorStop(0.25, 'rgba(224,242,254,0.42)')
    fl.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = fl
    ctx.beginPath()
    ctx.arc(fx, 44, 150, 0, Math.PI * 2)
    ctx.fill()
  }

  // Stadium tier arc
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)'
  ctx.beginPath()
  ctx.moveTo(0, 175)
  ctx.quadraticCurveTo(CANVAS_W / 2, 118, CANVAS_W, 175)
  ctx.lineTo(CANVAS_W, heroH)
  ctx.lineTo(0, heroH)
  ctx.closePath()
  ctx.fill()

  // Lush Green Cricket Turf below hero
  const turfY = 248
  const turfGrad = ctx.createLinearGradient(0, turfY, 0, totalH)
  turfGrad.addColorStop(0, '#208218')
  turfGrad.addColorStop(0.45, '#2da21b')
  turfGrad.addColorStop(1, '#16610f')
  ctx.fillStyle = turfGrad
  ctx.fillRect(0, turfY, CANVAS_W, totalH - turfY)

  // Mowed grass vertical stripes
  for (let i = 0; i < 14; i += 2) {
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    ctx.fillRect(i * (CANVAS_W / 14), turfY, CANVAS_W / 14, totalH - turfY)
  }

  // 2. Captain Portraits (Left & Right)
  if (capA) {
    ctx.save()
    roundRectPath(ctx, 42, 12, 240, 248, 22)
    ctx.clip()
    drawImageCover(ctx, capA, 42, 12, 240, 248, true)
    ctx.restore()
  }
  if (capB) {
    ctx.save()
    roundRectPath(ctx, CANVAS_W - 282, 12, 240, 248, 22)
    ctx.clip()
    drawImageCover(ctx, capB, CANVAS_W - 282, 12, 240, 248, true)
    ctx.restore()
  }

  // 3. Team Logos (flanking center crest — always circular when uploaded)
  if (logoA) {
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = 18
    drawCircularLogo(ctx, logoA, state.teamA.logoUrl, 366, 106, 152, '#facc15')
    ctx.restore()
  }
  if (logoB) {
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = 18
    drawCircularLogo(ctx, logoB, state.teamB.logoUrl, CANVAS_W - 366, 106, 152, '#f0abfc')
    ctx.restore()
  }

  // 4. Center CRICKET MATCH Crest
  drawCenterCrest(ctx, CANVAS_W / 2, 6, state.match.badgeTitle, state.match.badgeSubtitle)

  // 5. Angled Broadcast Team A VS Team B Ribbon
  const ribY = 192
  const ribH = 64
  // Left ribbon (Team A)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(316, ribY)
  ctx.lineTo(662, ribY)
  ctx.lineTo(646, ribY + ribH)
  ctx.lineTo(340, ribY + ribH)
  ctx.closePath()
  const ribAGrad = ctx.createLinearGradient(316, ribY, 662, ribY + ribH)
  ribAGrad.addColorStop(0, state.teamA.primaryColor)
  ribAGrad.addColorStop(1, state.teamA.secondaryColor)
  ctx.fillStyle = ribAGrad
  ctx.fill()
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.85)'
  ctx.lineWidth = 2.5
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.font = `900 38px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, state.teamA.name, 280), 492, ribY + ribH / 2 + 2)
  ctx.restore()

  // Right ribbon (Team B)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(738, ribY)
  ctx.lineTo(1084, ribY)
  ctx.lineTo(1060, ribY + ribH)
  ctx.lineTo(754, ribY + ribH)
  ctx.closePath()
  const ribBGrad = ctx.createLinearGradient(738, ribY, 1084, ribY + ribH)
  ribBGrad.addColorStop(0, state.teamB.secondaryColor)
  ribBGrad.addColorStop(1, state.teamB.primaryColor)
  ctx.fillStyle = ribBGrad
  ctx.fill()
  ctx.strokeStyle = 'rgba(240, 171, 252, 0.85)'
  ctx.lineWidth = 2.5
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.font = `900 38px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, state.teamB.name, 280), 908, ribY + ribH / 2 + 2)
  ctx.restore()

  // Center VS Metallic Shield
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(648, ribY - 4)
  ctx.lineTo(752, ribY - 4)
  ctx.lineTo(736, ribY + ribH + 4)
  ctx.lineTo(664, ribY + ribH + 4)
  ctx.closePath()
  const vsGrad = ctx.createLinearGradient(700, ribY - 4, 700, ribY + ribH + 4)
  vsGrad.addColorStop(0, '#ffffff')
  vsGrad.addColorStop(1, '#cbd5e1')
  ctx.fillStyle = vsGrad
  ctx.fill()
  ctx.strokeStyle = '#94a3b8'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#0f172a'
  ctx.font = `900 36px ${FONT_FAMILY}`
  ctx.fillText('VS', 700, ribY + ribH / 2 + 2)
  ctx.restore()

  // 6. Captain Badges (Left & Right)
  // Left Captain Pill
  ctx.save()
  roundRectPath(ctx, 36, 232, 260, 44, 22)
  ctx.fillStyle = state.teamA.secondaryColor
  ctx.fill()
  ctx.strokeStyle = '#93c5fd'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(60, 254, 18, 0, Math.PI * 2)
  ctx.fillStyle = '#facc15'
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#0f172a'
  ctx.font = `900 20px ${FONT_FAMILY}`
  ctx.fillText('C', 60, 255)
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 19px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, state.teamA.captainLabel || `${state.teamA.name} (C)`, 184), 178, 255)
  ctx.restore()

  // Right Captain Pill
  ctx.save()
  roundRectPath(ctx, CANVAS_W - 296, 232, 260, 44, 22)
  ctx.fillStyle = state.teamB.secondaryColor
  ctx.fill()
  ctx.strokeStyle = '#f0abfc'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(CANVAS_W - 60, 254, 18, 0, Math.PI * 2)
  ctx.fillStyle = '#facc15'
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#0f172a'
  ctx.font = `900 20px ${FONT_FAMILY}`
  ctx.fillText('C', CANVAS_W - 60, 255)
  ctx.fillStyle = '#ffffff'
  ctx.font = `800 19px ${FONT_FAMILY}`
  ctx.fillText(fitText(ctx, state.teamB.captainLabel || `${state.teamB.name} (C)`, 184), CANVAS_W - 178, 255)
  ctx.restore()

  // 7. Meta Strip (Date | Venue | Match Type)
  ctx.save()
  roundRectPath(ctx, 356, 268, 688, 38, 19)
  ctx.fillStyle = 'rgba(10, 24, 52, 0.78)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#f8fafc'
  ctx.font = `700 17px ${FONT_FAMILY}`
  const metaLine = `${state.match.date}   |   ${state.match.venue}   |   ${state.match.matchType}`
  ctx.fillText(fitText(ctx, metaLine, 650), CANVAS_W / 2, 288)
  ctx.restore()

  // 8. Innings 1 Card (Team A Innings + Team B Bowling)
  drawInningsCard(ctx, heroH, cardAH, state.teamA, state.teamB, logoA, logoB, state.inningsA)

  // 9. Innings 2 Card (Team B Innings + Team A Bowling)
  const cardBY = heroH + cardAH + gapBetweenCards
  drawInningsCard(ctx, cardBY, cardBH, state.teamB, state.teamA, logoB, logoA, state.inningsB)

  // 10. Optional Result Ribbon
  if (showResult) {
    const resY = cardBY + cardBH + 18
    ctx.save()
    roundRectPath(ctx, 220, resY, CANVAS_W - 440, 50, 25)
    const rGrad = ctx.createLinearGradient(220, resY, CANVAS_W - 220, resY)
    rGrad.addColorStop(0, '#0f172a')
    rGrad.addColorStop(0.5, '#1e293b')
    rGrad.addColorStop(1, '#0f172a')
    ctx.fillStyle = rGrad
    ctx.fill()
    ctx.strokeStyle = '#facc15'
    ctx.lineWidth = 2.5
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fef08a'
    ctx.font = `800 22px ${FONT_FAMILY}`
    ctx.fillText(fitText(ctx, `🏆  ${resultText}`, CANVAS_W - 490), CANVAS_W / 2, resY + 26)
    ctx.restore()
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Could not generate scorecard image.'))
        else resolve(blob)
      },
      format === 'jpeg' ? 'image/jpeg' : 'image/png',
      format === 'jpeg' ? 0.94 : 1,
    )
  })
}
