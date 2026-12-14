import type {
  BatterRow,
  BowlerRow,
  ComputedInningsSummary,
  ExtrasData,
  InningsData,
  ScorecardState,
} from './types'
import {
  DEFAULT_TEAM_A_CAPTAIN_SVG,
  DEFAULT_TEAM_A_LOGO_SVG,
  DEFAULT_TEAM_B_CAPTAIN_SVG,
  DEFAULT_TEAM_B_LOGO_SVG,
} from './defaultAssets'

export function createRowId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

/**
 * Converts cricket overs notation ("3.4" = 3 overs + 4 balls) to total legal balls.
 */
export function oversToBalls(oversInput: string | number): number {
  const raw = String(oversInput ?? '').trim()
  if (!raw) return 0
  const parsed = Number(raw)
  if (!Number.isFinite(parsed) || parsed < 0) return 0

  const parts = raw.split('.')
  const wholeOvers = Math.max(0, Math.floor(Number(parts[0]) || 0))
  const ballDigits = parts[1] ? Number(parts[1].slice(0, 1)) : 0
  const validBalls = Number.isFinite(ballDigits) ? Math.min(5, Math.max(0, ballDigits)) : 0
  return wholeOvers * 6 + validBalls
}

export function oversToDecimal(oversInput: string | number): number {
  const balls = oversToBalls(oversInput)
  return balls / 6
}

export function ballsToOversDisplay(totalBalls: number, trimZero = false): string {
  const safeBalls = Math.max(0, Math.round(totalBalls))
  const whole = Math.floor(safeBalls / 6)
  const rem = safeBalls % 6
  if (rem === 0) return trimZero ? String(whole) : `${whole}.0`
  return `${whole}.${rem}`
}

export function sumBowlerBalls(bowlers: BowlerRow[]): number {
  return bowlers.reduce((sum, b) => sum + oversToBalls(b.overs), 0)
}

/**
 * Batter Strike Rate = (Runs / Balls) * 100. Returns "—" if balls <= 0.
 */
export function calcStrikeRate(runs: number, balls: number): string {
  const r = Number(runs) || 0
  const b = Number(balls) || 0
  if (b <= 0) return '—'
  return ((r / b) * 100).toFixed(2)
}

/**
 * Bowler Economy Rate = Runs / Decimal Overs (where 3.4 overs = 3 + 4/6).
 */
export function calcEconomy(runs: number, oversInput: string | number): string {
  const r = Number(runs) || 0
  const decOvers = oversToDecimal(oversInput)
  if (decOvers <= 0) return '—'
  return (r / decOvers).toFixed(2)
}

/**
 * Bowler Bowling Average = Runs / Wickets. Returns "—" if wickets <= 0.
 */
export function calcBowlingAverage(runs: number, wickets: number): string {
  const r = Number(runs) || 0
  const w = Number(wickets) || 0
  if (w <= 0) return '—'
  return (r / w).toFixed(2)
}

/**
 * Bowler Strike Rate = Balls / Wickets. Returns "—" if wickets <= 0.
 */
export function calcBowlingStrikeRate(oversInput: string | number, wickets: number): string {
  const balls = oversToBalls(oversInput)
  const w = Number(wickets) || 0
  if (w <= 0 || balls <= 0) return '—'
  return (balls / w).toFixed(1)
}

export function calcExtrasTotal(extras: ExtrasData): number {
  return (
    (Number(extras.byes) || 0) +
    (Number(extras.legByes) || 0) +
    (Number(extras.wides) || 0) +
    (Number(extras.noBalls) || 0) +
    (Number(extras.penalties) || 0)
  )
}

export function isBatterDismissed(batter: BatterRow): boolean {
  const d = (batter.dismissal || '').trim().toLowerCase()
  if (!d || d === '-' || d === '—' || d === '–') return false
  if (d.includes('not out') || d.includes('did not bat') || d.includes('dnb') || d.includes('retired hurt')) {
    return false
  }
  return true
}

export function isBatterYetToBat(batter: BatterRow): boolean {
  return (Number(batter.balls) || 0) === 0 && (Number(batter.runs) || 0) === 0
}

export function sumBowlerWickets(bowlers: BowlerRow[]): number {
  return bowlers.reduce((sum, b) => sum + Math.max(0, Math.floor(Number(b.wickets) || 0)), 0)
}

export function calcInningsSummary(innings: InningsData): ComputedInningsSummary {
  const batterRuns = innings.batters.reduce((sum, b) => sum + (Number(b.runs) || 0), 0)
  const bowlerRuns = innings.bowlers.reduce((sum, b) => sum + (Number(b.runs) || 0), 0)
  const extrasTotal = calcExtrasTotal(innings.extras)
  const totalRuns =
    batterRuns > 0
      ? batterRuns + extrasTotal
      : bowlerRuns > 0
        ? bowlerRuns + (Number(innings.extras.byes) || 0) + (Number(innings.extras.legByes) || 0)
        : extrasTotal

  const hasWicketsOverride =
    innings.wicketsOverride !== undefined &&
    innings.wicketsOverride.trim() !== '' &&
    Number.isFinite(Number(innings.wicketsOverride))
  const rawWickets = hasWicketsOverride
    ? Math.max(0, Math.floor(Number(innings.wicketsOverride)))
    : innings.showBowling === false
      ? 0
      : sumBowlerWickets(innings.bowlers)
  const wickets = Math.min(10, rawWickets)

  const overrideBalls = innings.oversOverride.trim() ? oversToBalls(innings.oversOverride) : 0
  const bowlerBalls = innings.showBowling === false ? 0 : sumBowlerBalls(innings.bowlers)
  const effectiveBalls = overrideBalls > 0 ? overrideBalls : bowlerBalls
  const oversDecimal = effectiveBalls / 6

  const oversDisplay = innings.oversOverride.trim()
    ? ballsToOversDisplay(overrideBalls, false)
    : ballsToOversDisplay(bowlerBalls, false)

  const oversHeaderDisplay = innings.oversOverride.trim()
    ? ballsToOversDisplay(overrideBalls, true)
    : ballsToOversDisplay(bowlerBalls, true)

  const runRate = oversDecimal > 0 ? (totalRuns / oversDecimal).toFixed(2) : '0.00'
  const battingAvg = wickets > 0 ? (totalRuns / wickets).toFixed(2) : totalRuns.toFixed(2)

  let yetToBatList = innings.yetToBatOverride.trim()
  if (!yetToBatList) {
    const dnb = innings.batters.filter(isBatterYetToBat).map((b) => b.name.trim()).filter(Boolean)
    yetToBatList = dnb.length > 0 ? dnb.join(', ') : '—'
  }

  return {
    batterRuns,
    extrasTotal,
    totalRuns,
    wickets,
    oversDisplay,
    oversHeaderDisplay,
    oversDecimal,
    runRate,
    battingAvg,
    yetToBatList,
  }
}

export function calcAutoMatchResult(state: ScorecardState): string {
  const a = calcInningsSummary(state.inningsA)
  const b = calcInningsSummary(state.inningsB)
  if (a.totalRuns === 0 && b.totalRuns === 0) return ''
  if (a.totalRuns > b.totalRuns) {
    const diff = a.totalRuns - b.totalRuns
    return `${state.teamA.name} won by ${diff} run${diff === 1 ? '' : 's'}`
  }
  if (b.totalRuns > a.totalRuns) {
    const wicketsLeft = Math.max(1, 10 - b.wickets)
    return `${state.teamB.name} won by ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}`
  }
  return 'Match Tied'
}

export function buildWhatsAppSummary(state: ScorecardState): string {
  const sumA = calcInningsSummary(state.inningsA)
  const sumB = calcInningsSummary(state.inningsB)
  const result = state.match.resultOverride.trim() || calcAutoMatchResult(state)

  const topBatters = (batters: BatterRow[]) =>
    [...batters]
      .filter((b) => (Number(b.runs) || 0) > 0)
      .sort((x, y) => (Number(y.runs) || 0) - (Number(x.runs) || 0))
      .slice(0, 2)
      .map((b) => `${b.name} ${b.runs}(${b.balls})`)
      .join(', ')

  const topBowlers = (bowlers: BowlerRow[]) =>
    [...bowlers]
      .filter((b) => (Number(b.wickets) || 0) > 0 || oversToBalls(b.overs) > 0)
      .sort((x, y) => (Number(y.wickets) || 0) - (Number(x.wickets) || 0) || (Number(x.runs) || 0) - (Number(y.runs) || 0))
      .slice(0, 2)
      .map((b) => `${b.name} ${b.wickets}/${b.runs} (${b.overs} ov)`)
      .join(', ')

  const lines = [
    `🏏 *${state.teamA.name} vs ${state.teamB.name}* — ${state.match.matchType}`,
    `📅 ${state.match.date} | 📍 ${state.match.venue}`,
    '',
    `🔵 *${state.teamA.name}: ${sumA.totalRuns}-${sumA.wickets}* (${sumA.oversHeaderDisplay} ov, RR: ${sumA.runRate})`,
    topBatters(state.inningsA.batters) ? `   Bat: ${topBatters(state.inningsA.batters)}` : '',
    state.inningsA.showBowling !== false && topBowlers(state.inningsA.bowlers)
      ? `   Bowl: ${topBowlers(state.inningsA.bowlers)}`
      : '',
    '',
    `🟣 *${state.teamB.name}: ${sumB.totalRuns}-${sumB.wickets}* (${sumB.oversHeaderDisplay} ov, RR: ${sumB.runRate})`,
    topBatters(state.inningsB.batters) ? `   Bat: ${topBatters(state.inningsB.batters)}` : '',
    state.inningsB.showBowling !== false && topBowlers(state.inningsB.bowlers)
      ? `   Bowl: ${topBowlers(state.inningsB.bowlers)}`
      : '',
    '',
    result ? `🏆 *Result:* ${result}` : '',
    'Created with ImgMojo Cricket Clash Scorecard',
  ]

  return lines.filter((line, idx) => line !== '' || (idx > 0 && lines[idx - 1] !== '')).join('\n')
}

export function createSampleScorecard(): ScorecardState {
  return {
    match: {
      badgeTitle: 'CRICKET',
      badgeSubtitle: 'MATCH',
      date: '14 Dec 2026',
      venue: 'City Cricket Stadium',
      matchType: 'T20 Match',
      showResultBanner: false,
      resultOverride: '',
    },
    teamA: {
      name: 'Team A',
      captainLabel: 'Team A (C)',
      primaryColor: '#1559d6',
      secondaryColor: '#0b2d82',
      logoUrl: DEFAULT_TEAM_A_LOGO_SVG,
      captainPhotoUrl: DEFAULT_TEAM_A_CAPTAIN_SVG,
    },
    teamB: {
      name: 'Team B',
      captainLabel: 'Team B (C)',
      primaryColor: '#9c27b0',
      secondaryColor: '#581275',
      logoUrl: DEFAULT_TEAM_B_LOGO_SVG,
      captainPhotoUrl: DEFAULT_TEAM_B_CAPTAIN_SVG,
    },
    inningsA: {
      batters: [
        { id: 'a1', name: 'Player A1 (wk)', dismissal: 'c Player B5 b Player B3', runs: 89, balls: 42, fours: 8, sixes: 7 },
        { id: 'a2', name: 'Player A2', dismissal: 'c Player B4 b Player B3', runs: 9, balls: 7, fours: 2, sixes: 0 },
        { id: 'a3', name: 'Player A3', dismissal: 'c Player B6 b Player B7', runs: 39, balls: 18, fours: 4, sixes: 2 },
        { id: 'a4', name: 'Player A4', dismissal: 'run out (Player B8)', runs: 43, balls: 25, fours: 1, sixes: 4 },
        { id: 'a5', name: 'Player A5 (c)', dismissal: 'st Player B1 b Player B7', runs: 11, balls: 6, fours: 0, sixes: 1 },
        { id: 'a6', name: 'Player A6', dismissal: 'run out (Player B2/Player B1)', runs: 27, balls: 12, fours: 3, sixes: 2 },
        { id: 'a7', name: 'Player A7', dismissal: 'b Player B9', runs: 21, balls: 7, fours: 0, sixes: 3 },
        { id: 'a8', name: 'Player A8', dismissal: 'not out', runs: 2, balls: 2, fours: 0, sixes: 0 },
        { id: 'a9', name: 'Player A9', dismissal: 'not out', runs: 0, balls: 1, fours: 0, sixes: 0 },
        { id: 'a10', name: 'Player A10', dismissal: '—', runs: 0, balls: 0, fours: 0, sixes: 0 },
        { id: 'a11', name: 'Player A11', dismissal: '—', runs: 0, balls: 0, fours: 0, sixes: 0 },
      ],
      bowlers: [
        { id: 'bwl_b1', name: 'Player B1', overs: '4', maidens: 0, runs: 61, wickets: 1, noBalls: 0, wides: 2 },
        { id: 'bwl_b2', name: 'Player B2', overs: '4', maidens: 0, runs: 40, wickets: 2, noBalls: 0, wides: 1 },
        { id: 'bwl_b3', name: 'Player B3', overs: '4', maidens: 0, runs: 52, wickets: 2, noBalls: 0, wides: 3 },
        { id: 'bwl_b4', name: 'Player B4', overs: '4', maidens: 0, runs: 36, wickets: 1, noBalls: 0, wides: 2 },
        { id: 'bwl_b5', name: 'Player B5', overs: '2', maidens: 0, runs: 22, wickets: 0, noBalls: 0, wides: 1 },
        { id: 'bwl_b6', name: 'Player B6', overs: '2', maidens: 0, runs: 20, wickets: 0, noBalls: 0, wides: 0 },
      ],
      extras: { byes: 2, legByes: 1, wides: 9, noBalls: 0, penalties: 0 },
      showBowling: true,
      wicketsOverride: '',
      oversOverride: '20.0',
      yetToBatOverride: '—',
    },
    inningsB: {
      batters: [
        { id: 'b1', name: 'Player B1 (wk)', dismissal: 'c Player A3 b Player A8', runs: 34, balls: 20, fours: 4, sixes: 2 },
        { id: 'b2', name: 'Player B2', dismissal: 'b Player A7', runs: 12, balls: 9, fours: 1, sixes: 1 },
        { id: 'b3', name: 'Player B3', dismissal: 'c Player A5 b Player A9', runs: 56, balls: 31, fours: 6, sixes: 3 },
        { id: 'b4', name: 'Player B4 (c)', dismissal: 'run out (Player A4)', runs: 41, balls: 28, fours: 5, sixes: 1 },
        { id: 'b5', name: 'Player B5', dismissal: 'c Player A1 b Player A6', runs: 27, balls: 15, fours: 2, sixes: 2 },
        { id: 'b6', name: 'Player B6', dismissal: 'b Player A6', runs: 18, balls: 12, fours: 1, sixes: 1 },
        { id: 'b7', name: 'Player B7', dismissal: 'c Player A2 b Player A7', runs: 22, balls: 14, fours: 2, sixes: 1 },
        { id: 'b8', name: 'Player B8', dismissal: 'b Player A8', runs: 11, balls: 7, fours: 1, sixes: 0 },
        { id: 'b9', name: 'Player B9', dismissal: 'c Player A5 b Player A7', runs: 8, balls: 5, fours: 1, sixes: 0 },
        { id: 'b10', name: 'Player B10', dismissal: 'b Player A9', runs: 6, balls: 4, fours: 0, sixes: 1 },
        { id: 'b11', name: 'Player B11', dismissal: 'not out', runs: 3, balls: 3, fours: 0, sixes: 0 },
      ],
      bowlers: [
        { id: 'bwl_a6', name: 'Player A6', overs: '4', maidens: 0, runs: 48, wickets: 2, noBalls: 0, wides: 2 },
        { id: 'bwl_a7', name: 'Player A7', overs: '4', maidens: 0, runs: 52, wickets: 2, noBalls: 0, wides: 1 },
        { id: 'bwl_a8', name: 'Player A8', overs: '4', maidens: 0, runs: 36, wickets: 2, noBalls: 0, wides: 2 },
        { id: 'bwl_a9', name: 'Player A9', overs: '3.4', maidens: 0, runs: 44, wickets: 2, noBalls: 0, wides: 2 },
        { id: 'bwl_a10', name: 'Player A10', overs: '2', maidens: 0, runs: 28, wickets: 1, noBalls: 0, wides: 0 },
      ],
      extras: { byes: 1, legByes: 2, wides: 7, noBalls: 0, penalties: 0 },
      showBowling: true,
      wicketsOverride: '',
      oversOverride: '19.4',
      yetToBatOverride: '—',
    },
  }
}

export function createBlankScorecard(): ScorecardState {
  const sample = createSampleScorecard()
  return {
    ...sample,
    inningsA: {
      batters: Array.from({ length: 11 }, (_, idx) => ({
        id: createRowId(`a${idx + 1}`),
        name: `Player A${idx + 1}`,
        dismissal: '',
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
      })),
      bowlers: Array.from({ length: 5 }, (_, idx) => ({
        id: createRowId(`ba${idx + 1}`),
        name: `Player B${idx + 1}`,
        overs: '',
        maidens: 0,
        runs: 0,
        wickets: 0,
        noBalls: 0,
        wides: 0,
      })),
      extras: { byes: 0, legByes: 0, wides: 0, noBalls: 0, penalties: 0 },
      showBowling: true,
      wicketsOverride: '',
      oversOverride: '',
      yetToBatOverride: '—',
    },
    inningsB: {
      batters: Array.from({ length: 11 }, (_, idx) => ({
        id: createRowId(`b${idx + 1}`),
        name: `Player B${idx + 1}`,
        dismissal: '',
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
      })),
      bowlers: Array.from({ length: 5 }, (_, idx) => ({
        id: createRowId(`bb${idx + 1}`),
        name: `Player A${idx + 1}`,
        overs: '',
        maidens: 0,
        runs: 0,
        wickets: 0,
        noBalls: 0,
        wides: 0,
      })),
      extras: { byes: 0, legByes: 0, wides: 0, noBalls: 0, penalties: 0 },
      showBowling: true,
      wicketsOverride: '',
      oversOverride: '',
      yetToBatOverride: '—',
    },
  }
}
