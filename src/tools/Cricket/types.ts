export interface BatterRow {
  id: string
  name: string
  dismissal: string
  runs: number
  balls: number
  fours: number
  sixes: number
}

export interface BowlerRow {
  id: string
  name: string
  /** Cricket overs notation, e.g. "4", "3.4" (3 overs 4 balls), "2.0" */
  overs: string
  maidens: number
  runs: number
  wickets: number
  noBalls: number
  wides: number
}

export interface ExtrasData {
  byes: number
  legByes: number
  wides: number
  noBalls: number
  penalties: number
}

export interface InningsData {
  batters: BatterRow[]
  bowlers: BowlerRow[]
  extras: ExtrasData
  /** When false, hides the bowling table in preview, editor, and exported PNG/JPG. */
  showBowling: boolean
  /** Optional wickets override (e.g. when run-outs add to bowler wickets). Empty string = auto-sum bowler wickets. */
  wicketsOverride: string
  /** Overs string e.g. "20.0" or "19.4". Empty string means auto-sum from bowlers. */
  oversOverride: string
  /** Optional custom Yet to Bat text. Empty string means auto-compute from batters who didn't bat. */
  yetToBatOverride: string
}

export interface TeamProfile {
  name: string
  captainLabel: string
  primaryColor: string
  secondaryColor: string
  logoUrl: string
  captainPhotoUrl: string
}

export interface MatchInfo {
  badgeTitle: string
  badgeSubtitle: string
  date: string
  venue: string
  matchType: string
  showResultBanner: boolean
  resultOverride: string
}

export interface ScorecardState {
  match: MatchInfo
  teamA: TeamProfile
  teamB: TeamProfile
  inningsA: InningsData
  inningsB: InningsData
}

export interface ComputedInningsSummary {
  batterRuns: number
  extrasTotal: number
  totalRuns: number
  wickets: number
  oversDisplay: string
  oversHeaderDisplay: string
  oversDecimal: number
  runRate: string
  battingAvg: string
  yetToBatList: string
}
