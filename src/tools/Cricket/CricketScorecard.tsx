import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  Award,
  Camera,
  Check,
  Copy,
  Download,
  ImagePlus,
  MessageCircle,
  Plus,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react'
import type { BatterRow, BowlerRow, InningsData, ScorecardState, TeamProfile } from './types'
import {
  buildWhatsAppSummary,
  calcAutoMatchResult,
  calcBowlingAverage,
  calcEconomy,
  calcInningsSummary,
  calcStrikeRate,
  createBlankScorecard,
  createRowId,
  createSampleScorecard,
} from './cricketMath'
import {
  DEFAULT_TEAM_A_CAPTAIN_SVG,
  DEFAULT_TEAM_A_LOGO_SVG,
  DEFAULT_TEAM_B_CAPTAIN_SVG,
  DEFAULT_TEAM_B_LOGO_SVG,
} from './defaultAssets'
import { renderScorecardToBlob } from './scorecardCanvasEngine'
import './CricketScorecard.css'

type EditorTab = 'match' | 'inningsA' | 'inningsB'

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('Could not read file.'))
    }
    reader.onerror = () => reject(new Error('Failed to load image.'))
    reader.readAsDataURL(file)
  })
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

function CenterCricketCrest({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="cc-crest" aria-hidden="true">
      <svg viewBox="0 0 210 198" className="cc-crest-svg">
        <defs>
          <linearGradient id="ccGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="ccShieldBg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="55%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
          <radialGradient id="ccBall" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="55%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </radialGradient>
        </defs>
        {/* Crossed Cricket Bats */}
        <g transform="translate(105 98) rotate(-36)">
          <rect x="-11" y="-26" width="22" height="106" rx="6" fill="url(#ccGold)" />
          <rect x="-5" y="-82" width="10" height="58" rx="4" fill="#1e293b" />
        </g>
        <g transform="translate(105 98) rotate(36)">
          <rect x="-11" y="-26" width="22" height="106" rx="6" fill="url(#ccGold)" />
          <rect x="-5" y="-82" width="10" height="58" rx="4" fill="#1e293b" />
        </g>
        {/* Golden Laurel Arc */}
        <path
          d="M36 124 C42 162 72 184 105 188 C138 184 168 162 174 124"
          fill="none"
          stroke="url(#ccGold)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Crown */}
        <path
          d="M78 36 L72 12 L92 26 L105 6 L118 26 L138 12 L132 36 Z"
          fill="url(#ccGold)"
        />
        {/* Outer Gold Shield */}
        <path
          d="M105 32 L176 52 L168 122 C160 160 136 178 105 190 C74 178 50 160 42 122 L34 52 Z"
          fill="url(#ccGold)"
        />
        {/* Inner Shield */}
        <path
          d="M105 40 L168 58 L160 120 C153 153 132 169 105 180 C78 169 57 153 50 120 L42 58 Z"
          fill="url(#ccShieldBg)"
        />
        <text
          x="105"
          y="88"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="23"
          fontWeight="900"
          fontFamily="Inter, system-ui, sans-serif"
          letterSpacing="0.5"
        >
          {(title || 'CRICKET').toUpperCase().slice(0, 10)}
        </text>
        <text
          x="105"
          y="116"
          textAnchor="middle"
          fill="#facc15"
          fontSize="25"
          fontWeight="900"
          fontFamily="Inter, system-ui, sans-serif"
          letterSpacing="0.8"
        >
          {(subtitle || 'MATCH').toUpperCase().slice(0, 10)}
        </text>
        {/* Red Cricket Ball */}
        <circle cx="105" cy="148" r="15" fill="url(#ccBall)" />
        <path
          d="M96 138 C102 144 102 152 96 158 M114 138 C108 144 108 152 114 158"
          fill="none"
          stroke="#fef08a"
          strokeWidth="1.6"
          strokeDasharray="2 2"
        />
      </svg>
    </div>
  )
}

function isCustomUploadedLogo(url: string): boolean {
  return Boolean(url) && !url.startsWith('data:image/svg+xml')
}

function parseCleanInt(val: string): number {
  const digits = val.replace(/\D/g, '')
  if (!digits) return 0
  const n = Number(digits)
  return Number.isFinite(n) ? Math.floor(n) : 0
}

function displayNum(n: number): string {
  return n === 0 ? '' : String(n)
}

function sanitizeOversInput(val: string): string {
  const clean = val.replace(/[^0-9.]/g, '')
  const parts = clean.split('.')
  if (parts.length <= 1) return parts[0].replace(/^0+(?=\d)/, '')
  return `${parts[0].replace(/^0+(?=\d)/, '') || '0'}.${parts[1].slice(0, 1)}`
}

function InningsPreviewCard({
  battingTeam,
  bowlingTeam,
  innings,
  onChange,
}: {
  battingTeam: TeamProfile
  bowlingTeam: TeamProfile
  innings: InningsData
  onChange: (next: InningsData) => void
}) {
  const sum = useMemo(() => calcInningsSummary(innings), [innings])

  const updateBatter = (id: string, patch: Partial<BatterRow>) => {
    onChange({
      ...innings,
      batters: innings.batters.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    })
  }

  const addBatter = () => {
    const nextIdx = innings.batters.length + 1
    onChange({
      ...innings,
      batters: [
        ...innings.batters,
        {
          id: createRowId('bat'),
          name: `Player ${nextIdx}`,
          dismissal: '',
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
        },
      ],
    })
  }

  const removeBatter = (id: string) => {
    if (innings.batters.length <= 1) return
    onChange({
      ...innings,
      batters: innings.batters.filter((row) => row.id !== id),
    })
  }

  const updateBowler = (id: string, patch: Partial<BowlerRow>) => {
    onChange({
      ...innings,
      bowlers: innings.bowlers.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    })
  }

  const addBowler = () => {
    const nextIdx = innings.bowlers.length + 1
    onChange({
      ...innings,
      bowlers: [
        ...innings.bowlers,
        {
          id: createRowId('bwl'),
          name: `Bowler ${nextIdx}`,
          overs: '1',
          maidens: 0,
          runs: 0,
          wickets: 0,
          noBalls: 0,
          wides: 0,
        },
      ],
    })
  }

  const removeBowler = (id: string) => {
    if (innings.bowlers.length <= 1) return
    onChange({
      ...innings,
      bowlers: innings.bowlers.filter((row) => row.id !== id),
    })
  }

  return (
    <section className="cc-innings-card">
      <header
        className="cc-innings-head"
        style={{
          background: `linear-gradient(90deg, ${battingTeam.secondaryColor} 0%, ${battingTeam.primaryColor} 48%, ${battingTeam.secondaryColor} 100%)`,
        }}
      >
        <div className="cc-innings-head-left">
          {battingTeam.logoUrl && (
            <img
              src={battingTeam.logoUrl}
              alt=""
              className={`cc-innings-logo ${isCustomUploadedLogo(battingTeam.logoUrl) ? 'is-round-logo' : ''}`}
            />
          )}
          <h3>{battingTeam.name} Innings</h3>
        </div>
        <div className="cc-innings-head-score">
          <strong>
            {sum.totalRuns}-{sum.wickets}
          </strong>{' '}
          <span>
            ({sum.oversHeaderDisplay} Overs, RR: {sum.runRate})
          </span>
        </div>
      </header>

      <div className={`cc-innings-body ${innings.showBowling === false ? 'is-no-bowling' : ''}`}>
        {/* Batting Table — Direct Inline Editable (No Dismissal Column) */}
        <div className="cc-table-card cc-bat-card">
          <table className="cc-table cc-bat-table">
            <thead>
              <tr>
                <th className="col-idx">#</th>
                <th className="col-batter">Batter</th>
                <th className="col-num">R</th>
                <th className="col-num">B</th>
                <th className="col-num">4s</th>
                <th className="col-num">6s</th>
                <th className="col-sr">SR</th>
                <th className="col-act" aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {innings.batters.map((batter, idx) => (
                <tr key={batter.id}>
                  <td className="col-idx">{idx + 1}.</td>
                  <td className="col-batter">
                    <input
                      type="text"
                      className="cc-inline-input cc-inline-name"
                      value={batter.name}
                      aria-label={`Batter ${idx + 1} name`}
                      onChange={(e) => updateBatter(batter.id, { name: e.target.value })}
                    />
                  </td>
                  <td className="col-num col-runs">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="cc-inline-input cc-inline-num cc-inline-bold"
                      value={displayNum(batter.runs)}
                      aria-label={`Batter ${idx + 1} runs`}
                      onChange={(e) => updateBatter(batter.id, { runs: parseCleanInt(e.target.value) })}
                    />
                  </td>
                  <td className="col-num">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="cc-inline-input cc-inline-num"
                      value={displayNum(batter.balls)}
                      aria-label={`Batter ${idx + 1} balls`}
                      onChange={(e) => updateBatter(batter.id, { balls: parseCleanInt(e.target.value) })}
                    />
                  </td>
                  <td className="col-num">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="cc-inline-input cc-inline-num"
                      value={displayNum(batter.fours)}
                      aria-label={`Batter ${idx + 1} fours`}
                      onChange={(e) => updateBatter(batter.id, { fours: parseCleanInt(e.target.value) })}
                    />
                  </td>
                  <td className="col-num">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="cc-inline-input cc-inline-num"
                      value={displayNum(batter.sixes)}
                      aria-label={`Batter ${idx + 1} sixes`}
                      onChange={(e) => updateBatter(batter.id, { sixes: parseCleanInt(e.target.value) })}
                    />
                  </td>
                  <td className="col-sr">{calcStrikeRate(batter.runs, batter.balls)}</td>
                  <td className="col-act">
                    <button
                      type="button"
                      className="cc-inline-del"
                      onClick={() => removeBatter(batter.id)}
                      disabled={innings.batters.length <= 1}
                      title="Remove batter"
                      aria-label={`Remove ${batter.name || 'batter'}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="cc-table-add-bar">
            <div className="cc-table-add-actions">
              <button type="button" className="cc-inline-add-btn" onClick={addBatter}>
                <Plus size={13} /> Add Batter
              </button>
              {innings.showBowling === false && (
                <button
                  type="button"
                  className="cc-inline-add-btn cc-inline-restore-bowl"
                  onClick={() => onChange({ ...innings, showBowling: true })}
                >
                  <Plus size={13} /> Add Bowling
                </button>
              )}
            </div>
            <span className="cc-inline-tip">Edit R &amp; B directly — SR, Total &amp; RR auto-calculate</span>
          </div>
        </div>

        {/* Bowling Sub-Card — Optional, Direct Inline Editable */}
        {innings.showBowling !== false && (
          <div className="cc-table-card cc-bowl-card">
            <div
              className="cc-bowl-banner"
              style={{
                background: `linear-gradient(90deg, ${bowlingTeam.secondaryColor} 0%, ${bowlingTeam.primaryColor} 100%)`,
              }}
            >
              <div className="cc-bowl-banner-left">
                {bowlingTeam.logoUrl && (
                  <img
                    src={bowlingTeam.logoUrl}
                    alt=""
                    className={`cc-bowl-logo ${isCustomUploadedLogo(bowlingTeam.logoUrl) ? 'is-round-logo' : ''}`}
                  />
                )}
                <span>{bowlingTeam.name} Bowling</span>
              </div>
              <button
                type="button"
                className="cc-bowl-hide-btn"
                onClick={() => onChange({ ...innings, showBowling: false })}
                title="Remove bowling section from this innings"
              >
                <X size={13} />
                <span>Remove</span>
              </button>
            </div>
            <table className="cc-table cc-bowl-table">
              <thead>
                <tr style={{ background: bowlingTeam.secondaryColor }}>
                  <th className="col-bowler">Bowler</th>
                  <th className="col-num">O</th>
                  <th className="col-num">M</th>
                  <th className="col-num">R</th>
                  <th className="col-num">W</th>
                  <th className="col-num">NB</th>
                  <th className="col-num">WD</th>
                  <th className="col-sr">ECO</th>
                  <th className="col-act" aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {innings.bowlers.map((bowler, idx) => (
                  <tr key={bowler.id}>
                    <td className="col-bowler">
                      <input
                        type="text"
                        className="cc-inline-input cc-inline-name"
                        value={bowler.name}
                        aria-label={`Bowler ${idx + 1} name`}
                        onChange={(e) => updateBowler(bowler.id, { name: e.target.value })}
                      />
                    </td>
                    <td className="col-num">
                      <input
                        type="text"
                        inputMode="decimal"
                        placeholder="0"
                        className="cc-inline-input cc-inline-num-sm"
                        value={bowler.overs === '0' ? '' : bowler.overs}
                        aria-label={`Bowler ${idx + 1} overs`}
                        onChange={(e) => updateBowler(bowler.id, { overs: sanitizeOversInput(e.target.value) })}
                      />
                    </td>
                    <td className="col-num">
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-inline-input cc-inline-num-xs"
                        value={displayNum(bowler.maidens)}
                        aria-label={`Bowler ${idx + 1} maidens`}
                        onChange={(e) => updateBowler(bowler.id, { maidens: parseCleanInt(e.target.value) })}
                      />
                    </td>
                    <td className="col-num">
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-inline-input cc-inline-num-sm"
                        value={displayNum(bowler.runs)}
                        aria-label={`Bowler ${idx + 1} runs`}
                        onChange={(e) => updateBowler(bowler.id, { runs: parseCleanInt(e.target.value) })}
                      />
                    </td>
                    <td className="col-num col-wkts">
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-inline-input cc-inline-num-xs cc-inline-bold"
                        value={displayNum(bowler.wickets)}
                        aria-label={`Bowler ${idx + 1} wickets`}
                        onChange={(e) => updateBowler(bowler.id, { wickets: parseCleanInt(e.target.value) })}
                      />
                    </td>
                    <td className="col-num">
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-inline-input cc-inline-num-xs"
                        value={displayNum(bowler.noBalls)}
                        aria-label={`Bowler ${idx + 1} no balls`}
                        onChange={(e) => updateBowler(bowler.id, { noBalls: parseCleanInt(e.target.value) })}
                      />
                    </td>
                    <td className="col-num">
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-inline-input cc-inline-num-xs"
                        value={displayNum(bowler.wides)}
                        aria-label={`Bowler ${idx + 1} wides`}
                        onChange={(e) => updateBowler(bowler.id, { wides: parseCleanInt(e.target.value) })}
                      />
                    </td>
                    <td className="col-sr">{calcEconomy(bowler.runs, bowler.overs)}</td>
                    <td className="col-act">
                      <button
                        type="button"
                        className="cc-inline-del"
                        onClick={() => removeBowler(bowler.id)}
                        disabled={innings.bowlers.length <= 1}
                        title="Remove bowler"
                        aria-label={`Remove ${bowler.name || 'bowler'}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="cc-table-add-bar">
              <button type="button" className="cc-inline-add-btn" onClick={addBowler}>
                <Plus size={13} /> Add Bowler
              </button>
              <span className="cc-inline-tip">ECO &amp; Wickets auto-update</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer Summary Strip — Inline Editable Extras, Overs & Yet to Bat */}
      <footer className="cc-innings-foot">
        <div className="cc-foot-extras">
          <span className="cc-foot-dot" style={{ background: battingTeam.primaryColor }} />
          <strong>Extras: {sum.extrasTotal}</strong>
          <span className="cc-foot-extras-inputs">
            (b
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              className="cc-foot-num"
              value={displayNum(innings.extras.byes)}
              aria-label="Byes"
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, byes: parseCleanInt(e.target.value) } })
              }
            />
            , lb
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              className="cc-foot-num"
              value={displayNum(innings.extras.legByes)}
              aria-label="Leg byes"
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, legByes: parseCleanInt(e.target.value) } })
              }
            />
            , w
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              className="cc-foot-num"
              value={displayNum(innings.extras.wides)}
              aria-label="Wides"
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, wides: parseCleanInt(e.target.value) } })
              }
            />
            , nb
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              className="cc-foot-num"
              value={displayNum(innings.extras.noBalls)}
              aria-label="No balls"
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, noBalls: parseCleanInt(e.target.value) } })
              }
            />
            , p
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              className="cc-foot-num"
              value={displayNum(innings.extras.penalties)}
              aria-label="Penalties"
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, penalties: parseCleanInt(e.target.value) } })
              }
            />
            )
          </span>
        </div>

        <div
          className="cc-foot-total-pill"
          style={{
            background: `linear-gradient(90deg, ${battingTeam.primaryColor}, ${battingTeam.secondaryColor})`,
          }}
        >
          <span>Total: {sum.totalRuns}-</span>
          <input
            type="text"
            inputMode="numeric"
            className="cc-foot-wkts-input"
            value={innings.wicketsOverride}
            placeholder={String(sum.wickets)}
            title="Auto-calculated from bowlers' W (or type to override)"
            aria-label="Total wickets"
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, '')
              const capped = raw ? String(Math.min(10, Number(raw))) : ''
              onChange({ ...innings, wicketsOverride: capped })
            }}
          />
        </div>

        <div className="cc-foot-stats">
          <span className="cc-foot-overs-wrap">
            <strong>Overs:</strong>
            <input
              type="text"
              className="cc-foot-overs-input"
              value={innings.oversOverride}
              placeholder={sum.oversDisplay}
              title="Leave blank to auto-sum from bowlers"
              aria-label="Overs"
              onChange={(e) => onChange({ ...innings, oversOverride: e.target.value })}
            />
          </span>
          <span className="cc-foot-sep">|</span>
          <span>
            <strong>Run Rate:</strong> {sum.runRate}
          </span>
        </div>

        <div className="cc-foot-ytb">
          <Users size={13} />
          <strong>Yet to Bat:</strong>
          <input
            type="text"
            className="cc-foot-ytb-input"
            value={innings.yetToBatOverride}
            placeholder={sum.yetToBatList}
            aria-label="Yet to bat"
            onChange={(e) => onChange({ ...innings, yetToBatOverride: e.target.value })}
          />
        </div>
      </footer>
    </section>
  )
}

function InningsEditorPanel({
  battingTeamName,
  bowlingTeamName,
  innings,
  onChange,
}: {
  battingTeamName: string
  bowlingTeamName: string
  innings: InningsData
  onChange: (next: InningsData) => void
}) {
  const sum = useMemo(() => calcInningsSummary(innings), [innings])

  const updateBatter = (id: string, patch: Partial<BatterRow>) => {
    onChange({
      ...innings,
      batters: innings.batters.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    })
  }

  const addBatter = () => {
    const nextIdx = innings.batters.length + 1
    onChange({
      ...innings,
      batters: [
        ...innings.batters,
        {
          id: createRowId('bat'),
          name: `Player ${nextIdx}`,
          dismissal: 'not out',
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
        },
      ],
    })
  }

  const removeBatter = (id: string) => {
    if (innings.batters.length <= 1) return
    onChange({
      ...innings,
      batters: innings.batters.filter((row) => row.id !== id),
    })
  }

  const updateBowler = (id: string, patch: Partial<BowlerRow>) => {
    onChange({
      ...innings,
      bowlers: innings.bowlers.map((row) => (row.id === id ? { ...row, ...patch } : row)),
    })
  }

  const addBowler = () => {
    const nextIdx = innings.bowlers.length + 1
    onChange({
      ...innings,
      bowlers: [
        ...innings.bowlers,
        {
          id: createRowId('bwl'),
          name: `Bowler ${nextIdx}`,
          overs: '1',
          maidens: 0,
          runs: 0,
          wickets: 0,
          noBalls: 0,
          wides: 0,
        },
      ],
    })
  }

  const removeBowler = (id: string) => {
    if (innings.bowlers.length <= 1) return
    onChange({
      ...innings,
      bowlers: innings.bowlers.filter((row) => row.id !== id),
    })
  }

  const toNum = (val: string) => parseCleanInt(val)

  return (
    <div className="cc-editor-stack">
      {/* Live Auto-Calculated Innings KPI Strip */}
      <div className="cc-kpi-strip">
        <div className="cc-kpi-pill">
          <small>Total</small>
          <strong>
            {sum.totalRuns}-{sum.wickets}
          </strong>
        </div>
        <div className="cc-kpi-pill">
          <small>Overs</small>
          <strong>{sum.oversDisplay}</strong>
        </div>
        <div className="cc-kpi-pill">
          <small>Run Rate</small>
          <strong>{sum.runRate}</strong>
        </div>
        <div className="cc-kpi-pill">
          <small>Bat Avg</small>
          <strong>{sum.battingAvg}</strong>
        </div>
        <div className="cc-kpi-pill">
          <small>Extras</small>
          <strong>{sum.extrasTotal}</strong>
        </div>
      </div>

      {/* Extras & Overs Controls */}
      <div className="cc-editor-box">
        <div className="cc-editor-box-head">
          <h4>Extras, Overs &amp; Yet to Bat</h4>
          <span className="cc-auto-hint">Auto-updates Total &amp; Run Rate</span>
        </div>
        <div className="cc-extras-grid">
          <label className="cc-field">
            <span>Byes (b)</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={displayNum(innings.extras.byes)}
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, byes: toNum(e.target.value) } })
              }
            />
          </label>
          <label className="cc-field">
            <span>Leg Byes (lb)</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={displayNum(innings.extras.legByes)}
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, legByes: toNum(e.target.value) } })
              }
            />
          </label>
          <label className="cc-field">
            <span>Wides (w)</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={displayNum(innings.extras.wides)}
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, wides: toNum(e.target.value) } })
              }
            />
          </label>
          <label className="cc-field">
            <span>No Balls (nb)</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={displayNum(innings.extras.noBalls)}
              onChange={(e) =>
                onChange({ ...innings, extras: { ...innings.extras, noBalls: toNum(e.target.value) } })
              }
            />
          </label>
          <label className="cc-field">
            <span>Penalty (p)</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={displayNum(innings.extras.penalties)}
              onChange={(e) =>
                onChange({
                  ...innings,
                  extras: { ...innings.extras, penalties: toNum(e.target.value) },
                })
              }
            />
          </label>
          <label className="cc-field">
            <span>Wickets (blank = auto)</span>
            <input
              type="text"
              inputMode="numeric"
              placeholder={String(sum.wickets)}
              value={innings.wicketsOverride}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, '')
                onChange({
                  ...innings,
                  wicketsOverride: raw ? String(Math.min(10, Number(raw))) : '',
                })
              }}
            />
          </label>
          <label className="cc-field">
            <span>Overs (blank = auto)</span>
            <input
              type="text"
              inputMode="decimal"
              placeholder={sum.oversDisplay}
              value={innings.oversOverride}
              onChange={(e) => onChange({ ...innings, oversOverride: sanitizeOversInput(e.target.value) })}
            />
          </label>
        </div>
        <label className="cc-field cc-field-full">
          <span>Yet to Bat (leave blank to auto-list unbatted players)</span>
          <input
            type="text"
            placeholder="Auto-calculated or type custom names"
            value={innings.yetToBatOverride}
            onChange={(e) => onChange({ ...innings, yetToBatOverride: e.target.value })}
          />
        </label>
      </div>

      {/* Batting Rows Editor (No Dismissal Column) */}
      <div className="cc-editor-box">
        <div className="cc-editor-box-head">
          <h4>{battingTeamName} Batting ({innings.batters.length})</h4>
          <button type="button" className="cc-add-row-btn" onClick={addBatter}>
            <Plus size={14} /> Add Batter
          </button>
        </div>
        <div className="cc-editor-table-wrap">
          <table className="cc-editor-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Batter Name</th>
                <th>R</th>
                <th>B</th>
                <th>4s</th>
                <th>6s</th>
                <th>SR (Auto)</th>
                <th aria-label="Remove" />
              </tr>
            </thead>
            <tbody>
              {innings.batters.map((b, idx) => (
                <tr key={b.id}>
                  <td className="cc-ed-idx">{idx + 1}</td>
                  <td>
                    <input
                      type="text"
                      className="cc-in-name"
                      value={b.name}
                      onChange={(e) => updateBatter(b.id, { name: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="cc-in-num"
                      value={displayNum(b.runs)}
                      onChange={(e) => updateBatter(b.id, { runs: toNum(e.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="cc-in-num"
                      value={displayNum(b.balls)}
                      onChange={(e) => updateBatter(b.id, { balls: toNum(e.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="cc-in-num"
                      value={displayNum(b.fours)}
                      onChange={(e) => updateBatter(b.id, { fours: toNum(e.target.value) })}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      className="cc-in-num"
                      value={displayNum(b.sixes)}
                      onChange={(e) => updateBatter(b.id, { sixes: toNum(e.target.value) })}
                    />
                  </td>
                  <td className="cc-ed-calc">{calcStrikeRate(b.runs, b.balls)}</td>
                  <td>
                    <button
                      type="button"
                      className="cc-del-btn"
                      onClick={() => removeBatter(b.id)}
                      disabled={innings.batters.length <= 1}
                      title="Remove batter"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bowling Rows Editor (Optional) */}
      <div className="cc-editor-box">
        <div className="cc-editor-box-head">
          <h4>
            {bowlingTeamName} Bowling {innings.showBowling !== false ? `(${innings.bowlers.length})` : '(Hidden)'}
          </h4>
          <div className="cc-editor-head-actions">
            <label className="cc-toggle-inline">
              <input
                type="checkbox"
                checked={innings.showBowling !== false}
                onChange={(e) => onChange({ ...innings, showBowling: e.target.checked })}
              />
              <span>Show Bowling Section</span>
            </label>
            {innings.showBowling !== false && (
              <button type="button" className="cc-add-row-btn" onClick={addBowler}>
                <Plus size={14} /> Add Bowler
              </button>
            )}
          </div>
        </div>
        {innings.showBowling !== false ? (
          <div className="cc-editor-table-wrap">
            <table className="cc-editor-table">
              <thead>
                <tr>
                  <th>Bowler Name</th>
                  <th>O</th>
                  <th>M</th>
                  <th>R</th>
                  <th>W</th>
                  <th>NB</th>
                  <th>WD</th>
                  <th>ECO (Auto)</th>
                  <th>AVG (Auto)</th>
                  <th aria-label="Remove" />
                </tr>
              </thead>
              <tbody>
                {innings.bowlers.map((bw) => (
                  <tr key={bw.id}>
                    <td>
                      <input
                        type="text"
                        className="cc-in-name"
                        value={bw.name}
                        onChange={(e) => updateBowler(bw.id, { name: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        inputMode="decimal"
                        className="cc-in-num"
                        value={bw.overs === '0' ? '' : bw.overs}
                        placeholder="0"
                        onChange={(e) => updateBowler(bw.id, { overs: sanitizeOversInput(e.target.value) })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-in-num"
                        value={displayNum(bw.maidens)}
                        onChange={(e) => updateBowler(bw.id, { maidens: toNum(e.target.value) })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-in-num"
                        value={displayNum(bw.runs)}
                        onChange={(e) => updateBowler(bw.id, { runs: toNum(e.target.value) })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-in-num"
                        value={displayNum(bw.wickets)}
                        onChange={(e) => updateBowler(bw.id, { wickets: toNum(e.target.value) })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-in-num"
                        value={displayNum(bw.noBalls)}
                        onChange={(e) => updateBowler(bw.id, { noBalls: toNum(e.target.value) })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        className="cc-in-num"
                        value={displayNum(bw.wides)}
                        onChange={(e) => updateBowler(bw.id, { wides: toNum(e.target.value) })}
                      />
                    </td>
                    <td className="cc-ed-calc">{calcEconomy(bw.runs, bw.overs)}</td>
                    <td className="cc-ed-calc">{calcBowlingAverage(bw.runs, bw.wickets)}</td>
                    <td>
                      <button
                        type="button"
                        className="cc-del-btn"
                        onClick={() => removeBowler(bw.id)}
                        disabled={innings.bowlers.length <= 1}
                        title="Remove bowler"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="cc-bowling-hidden-note">
            Bowling section is hidden for this innings. The batting table will render full width on the
            scorecard and in downloaded images.
          </p>
        )}
      </div>
    </div>
  )
}

export default function CricketScorecard() {
  const [state, setState] = useState<ScorecardState>(() => createBlankScorecard())
  const [activeTab, setActiveTab] = useState<EditorTab>('match')
  const [exporting, setExporting] = useState<'png' | 'jpeg' | 'whatsapp' | null>(null)
  const [copiedText, setCopiedText] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')

  const capAInputRef = useRef<HTMLInputElement>(null)
  const capBInputRef = useRef<HTMLInputElement>(null)
  const logoAInputRef = useRef<HTMLInputElement>(null)
  const logoBInputRef = useRef<HTMLInputElement>(null)

  const autoResult = useMemo(() => calcAutoMatchResult(state), [state])
  const displayResult = state.match.resultOverride.trim() || autoResult

  const flashNotice = (msg: string) => {
    setStatusMessage(msg)
    window.setTimeout(() => {
      setStatusMessage((current) => (current === msg ? '' : current))
    }, 4200)
  }

  const updateTeam = (side: 'teamA' | 'teamB', patch: Partial<TeamProfile>) => {
    setState((prev) => ({ ...prev, [side]: { ...prev[side], ...patch } }))
  }

  const handleImageUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    side: 'teamA' | 'teamB',
    field: 'logoUrl' | 'captainPhotoUrl',
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) {
      flashNotice('Please select a valid PNG, JPG, or WebP image file.')
      return
    }
    try {
      const dataUrl = await readFileAsDataUrl(file)
      updateTeam(side, { [field]: dataUrl })
      flashNotice(field === 'logoUrl' ? 'Team logo updated!' : 'Captain photo updated!')
    } catch {
      flashNotice('Could not load the selected image.')
    }
  }

  const buildFileSlug = () => {
    const clean = `${state.teamA.name}-vs-${state.teamB.name}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    return `${clean || 'cricket-clash'}-scorecard`
  }

  const handleDownload = async (format: 'png' | 'jpeg') => {
    if (exporting) return
    setExporting(format)
    try {
      const blob = await renderScorecardToBlob(state, format)
      triggerBlobDownload(blob, `${buildFileSlug()}.${format === 'jpeg' ? 'jpg' : 'png'}`)
      flashNotice(`Downloaded HD ${format.toUpperCase()} scorecard!`)
    } catch (err) {
      flashNotice(err instanceof Error ? err.message : 'Failed to generate scorecard image.')
    } finally {
      setExporting(null)
    }
  }

  const handleShareWhatsApp = async () => {
    if (exporting) return
    setExporting('whatsapp')
    const summaryText = buildWhatsAppSummary(state)
    try {
      const blob = await renderScorecardToBlob(state, 'png')
      const file = new File([blob], `${buildFileSlug()}.png`, { type: 'image/png' })
      const navWithShare = navigator as Navigator & {
        canShare?: (data?: ShareData) => boolean
      }

      // Use native Web Share with image file on supported mobile browsers (shares image straight to WhatsApp)
      if (navWithShare.share && navWithShare.canShare?.({ files: [file] })) {
        await navWithShare.share({
          title: `${state.teamA.name} vs ${state.teamB.name} Scorecard`,
          text: summaryText,
          files: [file],
        })
        flashNotice('Shared scorecard image!')
        return
      }

      // Desktop fallback: download the HD PNG and open WhatsApp with the formatted match summary
      triggerBlobDownload(blob, `${buildFileSlug()}.png`)
      const waUrl = `https://wa.me/?text=${encodeURIComponent(summaryText)}`
      window.open(waUrl, '_blank', 'noopener,noreferrer')
      flashNotice('HD PNG downloaded & WhatsApp opened — attach the downloaded image to send!')
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return
      const waUrl = `https://wa.me/?text=${encodeURIComponent(summaryText)}`
      window.open(waUrl, '_blank', 'noopener,noreferrer')
      flashNotice('Opened WhatsApp with formatted scorecard summary.')
    } finally {
      setExporting(null)
    }
  }

  const handleCopyText = async () => {
    const summaryText = buildWhatsAppSummary(state)
    try {
      await navigator.clipboard.writeText(summaryText)
      setCopiedText(true)
      flashNotice('Copied WhatsApp-ready scorecard text!')
      window.setTimeout(() => setCopiedText(false), 2200)
    } catch {
      flashNotice('Clipboard access blocked. Please try Share to WhatsApp instead.')
    }
  }

  return (
    <div className="cc-studio-shell">
      {/* Hidden File Inputs for Click-to-Upload on Poster & Editor */}
      <input
        ref={capAInputRef}
        type="file"
        accept="image/*"
        className="cc-hidden-input"
        onChange={(e) => void handleImageUpload(e, 'teamA', 'captainPhotoUrl')}
      />
      <input
        ref={capBInputRef}
        type="file"
        accept="image/*"
        className="cc-hidden-input"
        onChange={(e) => void handleImageUpload(e, 'teamB', 'captainPhotoUrl')}
      />
      <input
        ref={logoAInputRef}
        type="file"
        accept="image/*"
        className="cc-hidden-input"
        onChange={(e) => void handleImageUpload(e, 'teamA', 'logoUrl')}
      />
      <input
        ref={logoBInputRef}
        type="file"
        accept="image/*"
        className="cc-hidden-input"
        onChange={(e) => void handleImageUpload(e, 'teamB', 'logoUrl')}
      />

      {/* Top Studio Header & Export Action Bar */}
      <header className="cc-studio-bar">
        <div className="cc-studio-bar-top">
          <span className="cc-studio-kicker">
            <Award size={14} /> CRICKET CLASH – PREMIUM SCORECARD
          </span>

          <div className="cc-studio-actions">
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={() => void handleDownload('png')}
              disabled={Boolean(exporting)}
            >
              <Download size={16} />
              <span>{exporting === 'png' ? 'Generating PNG…' : 'Download HD PNG'}</span>
            </button>

            <button
              type="button"
              className="cc-btn cc-btn-secondary"
              onClick={() => void handleDownload('jpeg')}
              disabled={Boolean(exporting)}
            >
              <Download size={15} />
              <span>{exporting === 'jpeg' ? 'Saving JPG…' : 'JPG'}</span>
            </button>

            <button
              type="button"
              className="cc-btn cc-btn-whatsapp"
              onClick={() => void handleShareWhatsApp()}
              disabled={Boolean(exporting)}
            >
              <MessageCircle size={16} />
              <span>{exporting === 'whatsapp' ? 'Preparing…' : 'Share to WhatsApp'}</span>
            </button>

            <button type="button" className="cc-btn cc-btn-ghost" onClick={() => void handleCopyText()}>
              {copiedText ? <Check size={15} /> : <Copy size={15} />}
              <span>{copiedText ? 'Copied!' : 'Copy Summary'}</span>
            </button>
          </div>
        </div>

        <div className="cc-studio-title-wrap">
          <h1>Free Online Cricket Scorecard Generator</h1>
          <p>
            Create pro cricket scorecards with logos, captain photos, batting &amp; bowling stats,
            and auto SR, ECO, Total &amp; Run Rate.
          </p>
        </div>
      </header>

      {statusMessage && (
        <div className="cc-status-toast" role="status">
          <Sparkles size={15} />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* LIVE BROADCAST SCORECARD POSTER PREVIEW */}
      <section className="cc-poster-stage" aria-label="Live Cricket Scorecard Preview">
        <div className="cc-poster-scroll">
          <div className="cc-poster">
            {/* Floodlit Stadium Hero */}
            <div className="cc-hero">
              <div className="cc-hero-lights" aria-hidden="true" />
              <div className="cc-hero-arc" aria-hidden="true" />

              <div className="cc-hero-grid">
                {/* Team A Captain + Logo */}
                <div className="cc-hero-side cc-hero-left">
                  <button
                    type="button"
                    className="cc-captain-frame"
                    onClick={() => capAInputRef.current?.click()}
                    title="Click to upload Team A Captain photo"
                  >
                    <img
                      src={state.teamA.captainPhotoUrl}
                      alt={state.teamA.captainLabel}
                      className="cc-captain-img"
                    />
                    <span className="cc-upload-chip">
                      <Camera size={12} /> Photo
                    </span>
                  </button>

                  {state.teamA.logoUrl && (
                    <div className="cc-logo-slot-wrap">
                      <button
                        type="button"
                        className={`cc-logo-frame ${isCustomUploadedLogo(state.teamA.logoUrl) ? 'is-round-frame' : ''}`}
                        onClick={() => logoAInputRef.current?.click()}
                        title="Click to upload Team A Logo"
                      >
                        <img
                          src={state.teamA.logoUrl}
                          alt={`${state.teamA.name} Logo`}
                          className={`cc-hero-logo ${isCustomUploadedLogo(state.teamA.logoUrl) ? 'is-round-logo' : ''}`}
                        />
                        <span className="cc-upload-chip">
                          <ImagePlus size={12} /> Logo
                        </span>
                      </button>
                      <button
                        type="button"
                        className="cc-logo-remove-btn"
                        onClick={() => updateTeam('teamA', { logoUrl: '' })}
                        title="Remove Team A logo"
                        aria-label="Remove Team A logo"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Center Crest */}
                <div className="cc-hero-center">
                  <CenterCricketCrest
                    title={state.match.badgeTitle}
                    subtitle={state.match.badgeSubtitle}
                  />
                </div>

                {/* Team B Logo + Captain */}
                <div className="cc-hero-side cc-hero-right">
                  {state.teamB.logoUrl && (
                    <div className="cc-logo-slot-wrap">
                      <button
                        type="button"
                        className={`cc-logo-frame ${isCustomUploadedLogo(state.teamB.logoUrl) ? 'is-round-frame' : ''}`}
                        onClick={() => logoBInputRef.current?.click()}
                        title="Click to upload Team B Logo"
                      >
                        <img
                          src={state.teamB.logoUrl}
                          alt={`${state.teamB.name} Logo`}
                          className={`cc-hero-logo ${isCustomUploadedLogo(state.teamB.logoUrl) ? 'is-round-logo' : ''}`}
                        />
                        <span className="cc-upload-chip">
                          <ImagePlus size={12} /> Logo
                        </span>
                      </button>
                      <button
                        type="button"
                        className="cc-logo-remove-btn"
                        onClick={() => updateTeam('teamB', { logoUrl: '' })}
                        title="Remove Team B logo"
                        aria-label="Remove Team B logo"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    className="cc-captain-frame"
                    onClick={() => capBInputRef.current?.click()}
                    title="Click to upload Team B Captain photo"
                  >
                    <img
                      src={state.teamB.captainPhotoUrl}
                      alt={state.teamB.captainLabel}
                      className="cc-captain-img"
                    />
                    <span className="cc-upload-chip">
                      <Camera size={12} /> Photo
                    </span>
                  </button>
                </div>
              </div>

              {/* Captain Pills + Angled Broadcast VS Ribbon (Direct Inline Editable) */}
              <div className="cc-ribbon-row">
                <div
                  className="cc-cap-pill cc-cap-pill-left"
                  style={{ background: state.teamA.secondaryColor }}
                >
                  <span className="cc-cap-c">C</span>
                  <input
                    type="text"
                    className="cc-hero-cap-input"
                    value={state.teamA.captainLabel}
                    placeholder={`${state.teamA.name} (C)`}
                    aria-label="Team A Captain label"
                    onChange={(e) => updateTeam('teamA', { captainLabel: e.target.value })}
                  />
                </div>

                <div className="cc-vs-ribbon">
                  <div
                    className="cc-vs-wing cc-vs-wing-left"
                    style={{
                      background: `linear-gradient(90deg, ${state.teamA.primaryColor}, ${state.teamA.secondaryColor})`,
                    }}
                  >
                    <input
                      type="text"
                      className="cc-hero-team-input"
                      value={state.teamA.name}
                      placeholder="Team A"
                      aria-label="Team A Name"
                      onChange={(e) => updateTeam('teamA', { name: e.target.value })}
                    />
                  </div>
                  <div className="cc-vs-badge">VS</div>
                  <div
                    className="cc-vs-wing cc-vs-wing-right"
                    style={{
                      background: `linear-gradient(90deg, ${state.teamB.secondaryColor}, ${state.teamB.primaryColor})`,
                    }}
                  >
                    <input
                      type="text"
                      className="cc-hero-team-input"
                      value={state.teamB.name}
                      placeholder="Team B"
                      aria-label="Team B Name"
                      onChange={(e) => updateTeam('teamB', { name: e.target.value })}
                    />
                  </div>
                </div>

                <div
                  className="cc-cap-pill cc-cap-pill-right"
                  style={{ background: state.teamB.secondaryColor }}
                >
                  <input
                    type="text"
                    className="cc-hero-cap-input cc-hero-cap-right"
                    value={state.teamB.captainLabel}
                    placeholder={`${state.teamB.name} (C)`}
                    aria-label="Team B Captain label"
                    onChange={(e) => updateTeam('teamB', { captainLabel: e.target.value })}
                  />
                  <span className="cc-cap-c">C</span>
                </div>
              </div>

              {/* Match Info Glass Bar (Direct Inline Editable) */}
              <div className="cc-meta-bar">
                <span className="cc-meta-item">
                  📅
                  <input
                    type="text"
                    className="cc-hero-meta-input cc-meta-date"
                    value={state.match.date}
                    aria-label="Match date"
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, match: { ...prev.match, date: e.target.value } }))
                    }
                  />
                </span>
                <span className="cc-meta-div">|</span>
                <span className="cc-meta-item">
                  📍
                  <input
                    type="text"
                    className="cc-hero-meta-input cc-meta-venue"
                    value={state.match.venue}
                    aria-label="Match venue"
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, match: { ...prev.match, venue: e.target.value } }))
                    }
                  />
                </span>
                <span className="cc-meta-div">|</span>
                <span className="cc-meta-item">
                  🏆
                  <input
                    type="text"
                    className="cc-hero-meta-input cc-meta-type"
                    value={state.match.matchType}
                    aria-label="Match type"
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, match: { ...prev.match, matchType: e.target.value } }))
                    }
                  />
                </span>
              </div>
            </div>

            {/* Turf Body with Both Innings Cards (Direct Inline Editing Enabled) */}
            <div className="cc-turf-body">
              <InningsPreviewCard
                battingTeam={state.teamA}
                bowlingTeam={state.teamB}
                innings={state.inningsA}
                onChange={(next) => setState((prev) => ({ ...prev, inningsA: next }))}
              />

              <InningsPreviewCard
                battingTeam={state.teamB}
                bowlingTeam={state.teamA}
                innings={state.inningsB}
                onChange={(next) => setState((prev) => ({ ...prev, inningsB: next }))}
              />

              {state.match.showResultBanner && displayResult && (
                <div className="cc-result-banner">
                  <Award size={18} />
                  <span>{displayResult}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FULL CUSTOMIZATION STUDIO BELOW PREVIEW */}
      <section className="cc-customizer" aria-label="Customize Cricket Scorecard">
        <div className="cc-tabs-bar">
          <div className="cc-tabs">
            <button
              type="button"
              className={`cc-tab ${activeTab === 'match' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('match')}
            >
              <Camera size={15} /> Match, Photos &amp; Logos
            </button>
            <button
              type="button"
              className={`cc-tab ${activeTab === 'inningsA' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('inningsA')}
            >
              <Sparkles size={15} /> {state.teamA.name} Innings
            </button>
            <button
              type="button"
              className={`cc-tab ${activeTab === 'inningsB' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('inningsB')}
            >
              <Sparkles size={15} /> {state.teamB.name} Innings
            </button>
          </div>

          <div className="cc-tab-utilities">
            <button
              type="button"
              className="cc-mini-btn"
              onClick={() => {
                setState(createSampleScorecard())
                flashNotice('Restored sample Cricket Clash scorecard.')
              }}
            >
              <RotateCcw size={13} /> Sample Match
            </button>
            <button
              type="button"
              className="cc-mini-btn cc-mini-danger"
              onClick={() => {
                setState(createBlankScorecard())
                flashNotice('Cleared scores for a new match.')
              }}
            >
              <Trash2 size={13} /> Clear Scores
            </button>
          </div>
        </div>

        {activeTab === 'match' && (
          <div className="cc-match-editor-grid">
            {/* Match Metadata Card */}
            <div className="cc-editor-box cc-match-meta-box">
              <div className="cc-editor-box-head">
                <h4>Match Details &amp; Result</h4>
                <span className="cc-auto-hint">Updates hero banner live</span>
              </div>
              <div className="cc-form-grid">
                <label className="cc-field">
                  <span>Crest Top Text</span>
                  <input
                    type="text"
                    value={state.match.badgeTitle}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        match: { ...prev.match, badgeTitle: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="cc-field">
                  <span>Crest Bottom Text</span>
                  <input
                    type="text"
                    value={state.match.badgeSubtitle}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        match: { ...prev.match, badgeSubtitle: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="cc-field">
                  <span>Match Date</span>
                  <input
                    type="text"
                    value={state.match.date}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        match: { ...prev.match, date: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="cc-field">
                  <span>Venue / Stadium</span>
                  <input
                    type="text"
                    value={state.match.venue}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        match: { ...prev.match, venue: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="cc-field">
                  <span>Match Format / Tournament</span>
                  <input
                    type="text"
                    value={state.match.matchType}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        match: { ...prev.match, matchType: e.target.value },
                      }))
                    }
                  />
                </label>
                <label className="cc-field">
                  <span>Custom Result (blank = auto: {autoResult || '—'})</span>
                  <input
                    type="text"
                    placeholder={autoResult || 'Team A won by 12 runs'}
                    value={state.match.resultOverride}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        match: { ...prev.match, resultOverride: e.target.value },
                      }))
                    }
                  />
                </label>
              </div>
              <label className="cc-checkbox-row">
                <input
                  type="checkbox"
                  checked={state.match.showResultBanner}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      match: { ...prev.match, showResultBanner: e.target.checked },
                    }))
                  }
                />
                <span>Show match result banner at bottom of scorecard</span>
              </label>
            </div>

            {/* Team A Profile Card */}
            <div className="cc-editor-box">
              <div className="cc-editor-box-head">
                <h4>Team A Branding, Photo &amp; Logo</h4>
              </div>
              <div className="cc-form-grid">
                <label className="cc-field">
                  <span>Team A Name</span>
                  <input
                    type="text"
                    value={state.teamA.name}
                    onChange={(e) => updateTeam('teamA', { name: e.target.value })}
                  />
                </label>
                <label className="cc-field">
                  <span>Captain Badge Label</span>
                  <input
                    type="text"
                    value={state.teamA.captainLabel}
                    onChange={(e) => updateTeam('teamA', { captainLabel: e.target.value })}
                  />
                </label>
                <label className="cc-field">
                  <span>Primary Color</span>
                  <input
                    type="color"
                    value={state.teamA.primaryColor}
                    onChange={(e) => updateTeam('teamA', { primaryColor: e.target.value })}
                  />
                </label>
                <label className="cc-field">
                  <span>Dark Accent Color</span>
                  <input
                    type="color"
                    value={state.teamA.secondaryColor}
                    onChange={(e) => updateTeam('teamA', { secondaryColor: e.target.value })}
                  />
                </label>
              </div>
              <div className="cc-media-upload-row">
                <div className="cc-media-slot">
                  <img src={state.teamA.captainPhotoUrl} alt="Team A Captain" />
                  <div className="cc-media-slot-btns">
                    <button
                      type="button"
                      className="cc-upload-btn"
                      onClick={() => capAInputRef.current?.click()}
                    >
                      <Upload size={13} /> Captain Photo
                    </button>
                    <button
                      type="button"
                      className="cc-reset-link"
                      onClick={() =>
                        updateTeam('teamA', { captainPhotoUrl: DEFAULT_TEAM_A_CAPTAIN_SVG })
                      }
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div className="cc-media-slot">
                  {state.teamA.logoUrl ? (
                    <img
                      src={state.teamA.logoUrl}
                      alt="Team A Logo"
                      className={`is-logo ${isCustomUploadedLogo(state.teamA.logoUrl) ? 'is-round-logo' : ''}`}
                    />
                  ) : (
                    <span className="cc-media-empty">No Logo</span>
                  )}
                  <div className="cc-media-slot-btns">
                    <button
                      type="button"
                      className="cc-upload-btn"
                      onClick={() => logoAInputRef.current?.click()}
                    >
                      <Upload size={13} /> Team Logo
                    </button>
                    <div className="cc-media-sub-actions">
                      {state.teamA.logoUrl && (
                        <button
                          type="button"
                          className="cc-reset-link cc-remove-link"
                          onClick={() => updateTeam('teamA', { logoUrl: '' })}
                        >
                          Remove
                        </button>
                      )}
                      <button
                        type="button"
                        className="cc-reset-link"
                        onClick={() => updateTeam('teamA', { logoUrl: DEFAULT_TEAM_A_LOGO_SVG })}
                      >
                        Default
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Team B Profile Card */}
            <div className="cc-editor-box">
              <div className="cc-editor-box-head">
                <h4>Team B Branding, Photo &amp; Logo</h4>
              </div>
              <div className="cc-form-grid">
                <label className="cc-field">
                  <span>Team B Name</span>
                  <input
                    type="text"
                    value={state.teamB.name}
                    onChange={(e) => updateTeam('teamB', { name: e.target.value })}
                  />
                </label>
                <label className="cc-field">
                  <span>Captain Badge Label</span>
                  <input
                    type="text"
                    value={state.teamB.captainLabel}
                    onChange={(e) => updateTeam('teamB', { captainLabel: e.target.value })}
                  />
                </label>
                <label className="cc-field">
                  <span>Primary Color</span>
                  <input
                    type="color"
                    value={state.teamB.primaryColor}
                    onChange={(e) => updateTeam('teamB', { primaryColor: e.target.value })}
                  />
                </label>
                <label className="cc-field">
                  <span>Dark Accent Color</span>
                  <input
                    type="color"
                    value={state.teamB.secondaryColor}
                    onChange={(e) => updateTeam('teamB', { secondaryColor: e.target.value })}
                  />
                </label>
              </div>
              <div className="cc-media-upload-row">
                <div className="cc-media-slot">
                  <img src={state.teamB.captainPhotoUrl} alt="Team B Captain" />
                  <div className="cc-media-slot-btns">
                    <button
                      type="button"
                      className="cc-upload-btn"
                      onClick={() => capBInputRef.current?.click()}
                    >
                      <Upload size={13} /> Captain Photo
                    </button>
                    <button
                      type="button"
                      className="cc-reset-link"
                      onClick={() =>
                        updateTeam('teamB', { captainPhotoUrl: DEFAULT_TEAM_B_CAPTAIN_SVG })
                      }
                    >
                      Reset
                    </button>
                  </div>
                </div>
                <div className="cc-media-slot">
                  {state.teamB.logoUrl ? (
                    <img
                      src={state.teamB.logoUrl}
                      alt="Team B Logo"
                      className={`is-logo ${isCustomUploadedLogo(state.teamB.logoUrl) ? 'is-round-logo' : ''}`}
                    />
                  ) : (
                    <span className="cc-media-empty">No Logo</span>
                  )}
                  <div className="cc-media-slot-btns">
                    <button
                      type="button"
                      className="cc-upload-btn"
                      onClick={() => logoBInputRef.current?.click()}
                    >
                      <Upload size={13} /> Team Logo
                    </button>
                    <div className="cc-media-sub-actions">
                      {state.teamB.logoUrl && (
                        <button
                          type="button"
                          className="cc-reset-link cc-remove-link"
                          onClick={() => updateTeam('teamB', { logoUrl: '' })}
                        >
                          Remove
                        </button>
                      )}
                      <button
                        type="button"
                        className="cc-reset-link"
                        onClick={() => updateTeam('teamB', { logoUrl: DEFAULT_TEAM_B_LOGO_SVG })}
                      >
                        Default
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inningsA' && (
          <InningsEditorPanel
            battingTeamName={state.teamA.name}
            bowlingTeamName={state.teamB.name}
            innings={state.inningsA}
            onChange={(next) => setState((prev) => ({ ...prev, inningsA: next }))}
          />
        )}

        {activeTab === 'inningsB' && (
          <InningsEditorPanel
            battingTeamName={state.teamB.name}
            bowlingTeamName={state.teamA.name}
            innings={state.inningsB}
            onChange={(next) => setState((prev) => ({ ...prev, inningsB: next }))}
          />
        )}

        {/* Bottom Sticky Export Helper */}
        <div className="cc-bottom-cta">
          <div className="cc-bottom-cta-text">
            <strong>Ready to share your match scorecard?</strong>
            <span>Download a high-resolution poster or share directly on WhatsApp.</span>
          </div>
          <div className="cc-bottom-cta-btns">
            <button
              type="button"
              className="cc-btn cc-btn-primary"
              onClick={() => void handleDownload('png')}
              disabled={Boolean(exporting)}
            >
              <Download size={15} /> Download HD PNG
            </button>
            <button
              type="button"
              className="cc-btn cc-btn-whatsapp"
              onClick={() => void handleShareWhatsApp()}
              disabled={Boolean(exporting)}
            >
              <Share2 size={15} /> Share to WhatsApp
            </button>
          </div>
        </div>
      </section>

      {/* SEO & User Guide Section */}
      <article className="cc-seo-guide" aria-labelledby="cc-guide-heading">
        <h2 id="cc-guide-heading">
          How to Create a Professional Cricket Match Scorecard Online with ImgMojo
        </h2>
        <p>
          Whether you are organizing a local T20 tournament, corporate box cricket league, college
          match, or weekend gully cricket clash, the ImgMojo{' '}
          <strong>Free Online Cricket Scorecard Generator</strong> helps you design TV
          broadcast-style match summaries in seconds—complete with team logos, captain photos,
          batting cards, and optional bowling tables.
        </p>

        <div className="cc-seo-grid">
          <div className="cc-seo-card">
            <h3>1. Customize Teams, Captains &amp; Logos</h3>
            <p>
              Click directly on Team A or Team B on the top banner to rename teams, update captain
              names, match date, stadium venue, and format. Upload custom captain photos and round
              team logos, or remove logos cleanly when you prefer a minimal layout.
            </p>
          </div>
          <div className="cc-seo-card">
            <h3>2. Live Auto-Calculation (SR, ECO &amp; RR)</h3>
            <p>
              Type runs, balls, 4s, and 6s directly inside the scorecard—batter Strike Rate (SR),
              extras, team Total, Wickets, Overs, and Run Rate calculate automatically. For bowlers,
              enter cricket overs (such as <code>3.4</code>) to compute Economy Rate (ECO) and
              Bowling Average instantly.
            </p>
          </div>
          <div className="cc-seo-card">
            <h3>3. Flexible Layout &amp; 1-Click WhatsApp Share</h3>
            <p>
              Add or remove any batter or bowler row, or hide the bowling section when you only want
              a batting scorecard. Export a crisp high-resolution PNG or JPG poster and share it
              straight to WhatsApp groups and Instagram Stories.
            </p>
          </div>
        </div>

        <div className="cc-seo-faqs">
          <h3>Frequently Asked Questions</h3>
          <details open>
            <summary>Is the ImgMojo Cricket Scorecard Generator free to use?</summary>
            <p>
              Yes. Creating, customizing, downloading HD PNG/JPG cricket scorecards, and sharing
              them to WhatsApp is 100% free with no sign-up required.
            </p>
          </details>
          <details>
            <summary>How are Strike Rate (SR) and Economy Rate (ECO) calculated?</summary>
            <p>
              Batter Strike Rate is calculated automatically as <code>(Runs / Balls) × 100</code>.
              Bowler Economy Rate accurately converts cricket over notation (for example,{' '}
              <code>3.4</code> overs = 3 overs and 4 balls) to compute runs conceded per over.
            </p>
          </details>
          <details>
            <summary>Can I hide the bowling section or remove team logos?</summary>
            <p>
              Yes. Click <strong>Remove</strong> on the bowling banner to switch to a full-width
              batting scorecard, and use the <strong>Remove</strong> option on either team logo
              whenever you want a logo-free design.
            </p>
          </details>
        </div>
      </article>
    </div>
  )
}
