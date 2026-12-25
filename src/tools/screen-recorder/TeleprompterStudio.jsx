import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowDown,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FlipHorizontal,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  RotateCcw,
  Settings,
  Sparkles,
  Video,
  VideoOff,
  X,
} from 'lucide-react'
import {
  closeTeleprompterStudio,
  openFloatingTeleprompter,
  resetTeleprompterScroll,
  setTeleprompterWordIndex,
  stopVoiceTracking,
  toggleReadAllMode,
  toggleTeleprompterScroll,
  toggleVoiceTracking,
  updateTeleprompter,
  useTeleprompterElapsed,
  useTeleprompterState,
} from './Teleprompter'
import {
  SPEECH_LANGUAGES,
  enumerateStudioDevices,
  formatDurationMMSS,
  tokenizeScript,
} from './teleprompterVoice'
import './TeleprompterStudio.css'

const POS_STEPS = ['left', 'center', 'right']
const POS_LABELS = { left: 'Left', center: 'Center', right: 'Right' }

function clamp(val, min, max, fallback) {
  const num = Number(val)
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

function StudioMetricsStrip({ totalWords, currentWordIndex, progressPct, helpOpen, onToggleHelp }) {
  const elapsed = useTeleprompterElapsed()
  const estTotalSec = totalWords > 0 ? Math.max(1, Math.round((totalWords / 145) * 60)) : 0
  const remainingWords = Math.max(0, totalWords - currentWordIndex)
  const remainingSec =
    totalWords > 0 ? Math.max(0, Math.round((remainingWords / 145) * 60)) : 0

  return (
    <div className="tp-studio-metrics-bar">
      <span>
        Progress<strong>{progressPct}%</strong>
      </span>
      <span>
        Est. Read<strong>{estTotalSec > 0 ? formatDurationMMSS(estTotalSec) : '--:--'}</strong>
      </span>
      <span>
        Elapsed<strong>{formatDurationMMSS(elapsed)}</strong>
      </span>
      <span>
        Remaining<strong>{estTotalSec > 0 ? formatDurationMMSS(remainingSec) : '--:--'}</strong>
      </span>
      <button
        type="button"
        className={`tp-studio-help-btn ${helpOpen ? 'active' : ''}`}
        onClick={onToggleHelp}
      >
        Help
      </button>
    </div>
  )
}

export function TeleprompterStudioModal() {
  const tp = useTeleprompterState()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [helpOpen, setHelpOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [devices, setDevices] = useState({ cameras: [], microphones: [] })
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [hoveringText, setHoveringText] = useState(false)
  const [progressPct, setProgressPct] = useState(0)

  const rootRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const camVideoRef = useRef(null)
  const camStreamRef = useRef(null)

  const posRef = useRef(0)
  const maxOffsetRef = useRef(0)
  const hoveringRef = useRef(false)
  const touchStartYRef = useRef(null)
  const speedRef = useRef(tp.speed)
  speedRef.current = tp.speed
  const lastWordSyncTsRef = useRef(0)

  const { tokens, words } = useMemo(() => tokenizeScript(tp.text), [tp.text])
  const totalWords = words.length

  const stopStudioCamera = () => {
    if (camStreamRef.current) {
      camStreamRef.current.getTracks().forEach((track) => track.stop())
      camStreamRef.current = null
    }
    if (camVideoRef.current) {
      camVideoRef.current.pause()
      camVideoRef.current.srcObject = null
    }
    setCameraActive(false)
  }

  const startStudioCamera = async (deviceIdOverride) => {
    setCameraError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access requires a supported browser and HTTPS.')
      return
    }
    stopStudioCamera()
    try {
      const chosenId = deviceIdOverride ?? tp.selectedCamId
      const stream = await navigator.mediaDevices.getUserMedia({
        video: chosenId
          ? { deviceId: { exact: chosenId }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      camStreamRef.current = stream
      setCameraActive(true)
      // Refresh device labels now that permission has been granted
      void enumerateStudioDevices().then(setDevices)
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : 'Could not access camera. Check browser permissions.'
      )
      setCameraActive(false)
    }
  }

  // Bind live camera stream to backdrop video
  useEffect(() => {
    const videoEl = camVideoRef.current
    if (!videoEl || !cameraActive || !camStreamRef.current) return
    videoEl.srcObject = camStreamRef.current
    void videoEl.play().catch(() => undefined)
  }, [cameraActive])

  // Load camera/mic device list & clean up on close
  useEffect(() => {
    if (!tp.studioOpen) {
      stopStudioCamera()
      return
    }
    let mounted = true
    const refresh = () => {
      void enumerateStudioDevices().then((list) => {
        if (mounted) setDevices(list)
      })
    }
    refresh()
    navigator.mediaDevices?.addEventListener?.('devicechange', refresh)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      mounted = false
      navigator.mediaDevices?.removeEventListener?.('devicechange', refresh)
      document.body.style.overflow = prevOverflow
      stopStudioCamera()
    }
  }, [tp.studioOpen])

  // Track Fullscreen API state
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else if (rootRef.current?.requestFullscreen) {
        await rootRef.current.requestFullscreen()
      }
    } catch {
      // Ignore fullscreen error
    }
  }

  const applyPos = (nextPos, maxOffset) => {
    const clamped = maxOffset > 0 ? clamp(nextPos, 0, maxOffset, 0) : 0
    posRef.current = clamped
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(0, ${(-clamped).toFixed(2)}px, 0)`
    }
    const pct = maxOffset > 0 ? Math.round((clamped / maxOffset) * 100) : 0
    setProgressPct((prev) => (prev === pct ? prev : pct))
  }

  const measureGeometry = () => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) {
      maxOffsetRef.current = 0
      return 0
    }
    const nextMax = Math.max(0, track.scrollHeight - viewport.clientHeight)
    maxOffsetRef.current = nextMax
    return nextMax
  }

  // Re-measure on layout/typography changes
  useLayoutEffect(() => {
    if (!tp.studioOpen || tp.readAllMode) return
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) return
    const sync = () => {
      const nextMax = measureGeometry()
      applyPos(clamp(posRef.current, 0, nextMax, 0), nextMax)
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(viewport)
    observer.observe(track)
    return () => observer.disconnect()
  }, [tp.studioOpen, tp.readAllMode, tp.text, tp.fontSize, tp.textWidth, tp.textPosition, sidebarOpen])

  // Reset to top
  useEffect(() => {
    if (!tp.studioOpen) return
    applyPos(0, measureGeometry())
  }, [tp.resetToken, tp.studioOpen])

  // Smoothly scroll active word onto the golden crosshair eyeline (Voice Tracking + Click-to-Jump)
  useEffect(() => {
    if (!tp.studioOpen || tp.wordJumpToken === 0) return
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) return
    const wordEl = track.querySelector(`[data-word-idx="${tp.currentWordIndex}"]`)
    if (!wordEl) return
    const maxOffset = measureGeometry()
    if (maxOffset <= 0) return
    const eyelineY = viewport.clientHeight * 0.26
    const targetOffset = clamp(
      wordEl.offsetTop - eyelineY + wordEl.offsetHeight * 0.35,
      0,
      maxOffset,
      0
    )

    let rafId = 0
    let active = true
    const animate = () => {
      if (!active) return
      const diff = targetOffset - posRef.current
      if (Math.abs(diff) <= 0.6) {
        applyPos(targetOffset, maxOffset)
        return
      }
      applyPos(posRef.current + diff * 0.18, maxOffset)
      rafId = window.requestAnimationFrame(animate)
    }
    rafId = window.requestAnimationFrame(animate)
    return () => {
      active = false
      window.cancelAnimationFrame(rafId)
    }
  }, [tp.wordJumpToken, tp.currentWordIndex, tp.studioOpen])

  // Smooth GPU auto-scroll engine
  useEffect(() => {
    if (!tp.studioOpen || !tp.scrolling) return
    const initialMax = measureGeometry()
    if (initialMax > 2 && posRef.current >= initialMax - 2) {
      applyPos(0, initialMax)
    }

    let rafId = 0
    let active = true
    let lastTs = performance.now()

    const loop = (now) => {
      if (!active) return
      if (hoveringRef.current) {
        lastTs = now
        rafId = window.requestAnimationFrame(loop)
        return
      }
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000))
      lastTs = now
      const maxOffset = maxOffsetRef.current
      if (dt > 0 && speedRef.current > 0 && maxOffset > 1) {
        const pxPerSec = 6 + speedRef.current * 2.14
        const nextPos = posRef.current + pxPerSec * dt
        if (nextPos >= maxOffset - 0.25) {
          applyPos(maxOffset, maxOffset)
          updateTeleprompter({ scrolling: false }, { persist: false })
          return
        }
        applyPos(nextPos, maxOffset)
        if (totalWords > 1 && now - lastWordSyncTsRef.current >= 140) {
          lastWordSyncTsRef.current = now
          const approxWord = Math.round((nextPos / maxOffset) * (totalWords - 1))
          setTeleprompterWordIndex(approxWord, { scrollToWord: false })
        }
      }
      rafId = window.requestAnimationFrame(loop)
    }

    rafId = window.requestAnimationFrame(loop)
    return () => {
      active = false
      window.cancelAnimationFrame(rafId)
    }
  }, [tp.studioOpen, tp.scrolling, totalWords])

  // Wheel scroll on stage (disabled in Read Full mode so native scrollbar handles wheel)
  useEffect(() => {
    if (!tp.studioOpen || tp.readAllMode) return
    const viewport = viewportRef.current
    if (!viewport) return
    const onWheel = (event) => {
      event.preventDefault()
      const maxOffset = maxOffsetRef.current || measureGeometry()
      if (maxOffset <= 0) return
      const delta =
        event.deltaMode === 1
          ? event.deltaY * 28
          : event.deltaMode === 2
          ? event.deltaY * viewport.clientHeight
          : event.deltaY
      const nextPos = clamp(posRef.current + delta, 0, maxOffset, 0)
      applyPos(nextPos, maxOffset)
      if (totalWords > 1) {
        const approxWord = Math.round((nextPos / maxOffset) * (totalWords - 1))
        setTeleprompterWordIndex(approxWord, { scrollToWord: false })
      }
    }
    viewport.addEventListener('wheel', onWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', onWheel)
  }, [tp.studioOpen, tp.readAllMode, totalWords])

  // Keyboard shortcuts inside Studio
  useEffect(() => {
    if (!tp.studioOpen) return
    const onKeyDown = (event) => {
      const tag = event.target?.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return
      if (event.key === 'Escape') {
        if (helpOpen) {
          setHelpOpen(false)
        } else {
          closeTeleprompterStudio()
        }
      } else if (event.code === 'Space') {
        event.preventDefault()
        toggleTeleprompterScroll()
      } else if (event.key === 'v' || event.key === 'V') {
        event.preventDefault()
        toggleVoiceTracking()
      } else if (event.key === 'r' || event.key === 'R') {
        resetTeleprompterScroll()
      } else if (event.key === 'm' || event.key === 'M') {
        updateTeleprompter({ mirror: !tp.mirror })
      } else if (event.key === 'l' || event.key === 'L') {
        event.preventDefault()
        toggleReadAllMode()
      } else if (event.key === 'f' || event.key === 'F') {
        void toggleFullscreen()
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        const maxOffset = measureGeometry()
        applyPos(posRef.current - Math.max(56, tp.fontSize * 2.4), maxOffset)
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        const maxOffset = measureGeometry()
        applyPos(posRef.current + Math.max(56, tp.fontSize * 2.4), maxOffset)
      } else if (event.key === '+' || event.key === '=') {
        updateTeleprompter({ speed: clamp(tp.speed + 5, 0, 100, tp.speed) })
      } else if (event.key === '-' || event.key === '_') {
        updateTeleprompter({ speed: clamp(tp.speed - 5, 0, 100, tp.speed) })
      } else if (event.key === ']') {
        updateTeleprompter({ fontSize: clamp(tp.fontSize + 2, 16, 64, tp.fontSize) })
      } else if (event.key === '[') {
        updateTeleprompter({ fontSize: clamp(tp.fontSize - 2, 16, 64, tp.fontSize) })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [tp.studioOpen, tp.mirror, tp.fontSize, tp.speed, helpOpen])

  if (!tp.studioOpen || typeof document === 'undefined') return null

  const posIndex = Math.max(0, POS_STEPS.indexOf(tp.textPosition || 'center'))
  const reticleLeft =
    tp.textPosition === 'left' ? '24%' : tp.textPosition === 'right' ? '76%' : '50%'
  const statusClass = tp.voiceTracking
    ? 'listening'
    : tp.readAllMode
    ? 'listening'
    : tp.scrolling
    ? 'scrolling'
    : ''
  const statusText = tp.voiceTracking
    ? 'Listening · Voice Tracking'
    : tp.readAllMode
    ? 'Read Full Script (Manual Scroll)'
    : tp.scrolling && hoveringText
    ? 'Hover Hold'
    : tp.scrolling
    ? 'Scrolling'
    : 'Ready'

  const stageThemeVars = {
    '--tp-bg': tp.backgroundColor || '#09090b',
    '--tp-current-color': tp.currentWordColor || '#f5a623',
    '--tp-other-color': tp.otherWordsColor || '#ffffff',
  }

  return createPortal(
    <div ref={rootRef} className="tp-studio-backdrop" role="dialog" aria-label="Pro Teleprompter Studio">
      {/* Top Studio Header */}
      <header className="tp-studio-header">
        <div className="tp-studio-brand">
          <span className="tp-studio-brand-mark" aria-hidden="true">
            <Sparkles size={15} />
          </span>
          <span className="tp-studio-brand-title">
            IMGMOJO <span>TELEPROMPTER</span>
          </span>
          <span className="tp-studio-brand-sep" aria-hidden="true" />
          <span className="tp-studio-brand-sub">PRO STUDIO</span>
        </div>

        <div className="tp-studio-header-right">
          <select
            className="tp-studio-select"
            value={tp.selectedCamId}
            onChange={(event) => {
              const nextId = event.target.value
              updateTeleprompter({ selectedCamId: nextId })
              if (cameraActive) void startStudioCamera(nextId)
            }}
            aria-label="Select camera device"
          >
            <option value="">Default Camera</option>
            {devices.cameras.map((cam) => (
              <option key={cam.deviceId} value={cam.deviceId}>
                {cam.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`tp-studio-gold-btn ${cameraActive ? 'is-active' : ''}`}
            onClick={() => {
              if (cameraActive) {
                stopStudioCamera()
              } else {
                void startStudioCamera()
              }
            }}
          >
            {cameraActive ? <VideoOff size={15} /> : <Video size={15} />}
            <span>{cameraActive ? 'Stop Camera' : 'Start Camera'}</span>
          </button>

          <button
            type="button"
            className="tp-studio-ghost-btn"
            onClick={() => {
              void openFloatingTeleprompter()
              closeTeleprompterStudio()
            }}
            title="Float Always-on-Top across every browser tab & app"
          >
            <ExternalLink size={14} />
            <span>All Tabs</span>
          </button>

          <button
            type="button"
            className="tp-studio-ghost-btn"
            onClick={() => void toggleFullscreen()}
            title="Toggle fullscreen (F)"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span>{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
          </button>

          <button
            type="button"
            className="tp-studio-ghost-btn danger"
            onClick={() => {
              stopStudioCamera()
              closeTeleprompterStudio()
            }}
            title="Close Pro Studio (Esc)"
          >
            <X size={15} />
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="tp-studio-body">
        {sidebarOpen ? (
          <aside className="tp-studio-sidebar" aria-label="Teleprompter settings">
            {/* SCRIPT Section */}
            <div>
              <div className="tp-studio-sec-head">
                <span className="tp-studio-sec-label">Script</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span className="tp-studio-word-pill">
                    {totalWords} {totalWords === 1 ? 'word' : 'words'}
                  </span>
                  <button
                    type="button"
                    className="tp-studio-collapse-btn"
                    onClick={() => setSidebarOpen(false)}
                    title="Collapse sidebar"
                  >
                    <ChevronLeft size={14} />
                  </button>
                </div>
              </div>
              <textarea
                className="tp-studio-textarea"
                value={tp.text}
                onChange={(event) => updateTeleprompter({ text: event.target.value })}
                onWheel={(event) => event.stopPropagation()}
                placeholder="Paste or type your script here..."
              />
            </div>

            {/* DISPLAY Section */}
            <div className="tp-studio-group">
              <span className="tp-studio-sec-label">Display</span>
              <label className="tp-studio-control-row">
                <span>Font Size</span>
                <input
                  type="range"
                  min={16}
                  max={64}
                  step={1}
                  value={tp.fontSize}
                  onChange={(event) =>
                    updateTeleprompter({ fontSize: clamp(event.target.value, 16, 64, tp.fontSize) })
                  }
                />
                <span className="tp-studio-val">{tp.fontSize}px</span>
              </label>

              <label className="tp-studio-control-row">
                <span>Text Width</span>
                <input
                  type="range"
                  min={25}
                  max={100}
                  step={1}
                  value={tp.textWidth}
                  onChange={(event) =>
                    updateTeleprompter({
                      textWidth: clamp(event.target.value, 25, 100, tp.textWidth),
                    })
                  }
                />
                <span className="tp-studio-val">{tp.textWidth}%</span>
              </label>
            </div>

            {/* HIDE / SHOW ADVANCED Toggle */}
            <button
              type="button"
              className="tp-studio-adv-btn"
              onClick={() => updateTeleprompter({ advancedOpen: !tp.advancedOpen })}
            >
              <Settings size={14} />
              <span>{tp.advancedOpen ? 'Hide Advanced' : 'Show Advanced'}</span>
            </button>

            {tp.advancedOpen && (
              <>
                {/* MOTION Section */}
                <div className="tp-studio-group">
                  <span className="tp-studio-sec-label">Motion</span>

                  <label className="tp-studio-control-row">
                    <span>Scroll Speed</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={tp.speed}
                      onChange={(event) =>
                        updateTeleprompter({ speed: clamp(event.target.value, 0, 100, tp.speed) })
                      }
                    />
                    <span className="tp-studio-val">{tp.speed}</span>
                  </label>

                  <label className="tp-studio-control-row">
                    <span>Upcoming Words</span>
                    <input
                      type="range"
                      min={3}
                      max={35}
                      step={1}
                      value={tp.upcomingWords}
                      onChange={(event) =>
                        updateTeleprompter({
                          upcomingWords: clamp(event.target.value, 3, 35, tp.upcomingWords),
                        })
                      }
                    />
                    <span className="tp-studio-val">{tp.upcomingWords}</span>
                  </label>

                  <label className="tp-studio-control-row">
                    <span>Position</span>
                    <input
                      type="range"
                      min={0}
                      max={2}
                      step={1}
                      value={posIndex}
                      onChange={(event) => {
                        const idx = clamp(event.target.value, 0, 2, 1)
                        updateTeleprompter({ textPosition: POS_STEPS[idx] })
                      }}
                    />
                    <span className="tp-studio-val">{POS_LABELS[tp.textPosition] || 'Center'}</span>
                  </label>

                  <label className="tp-studio-control-row">
                    <span>Speech Language</span>
                    <select
                      className="tp-studio-lang-select"
                      value={tp.speechLanguage}
                      onChange={(event) =>
                        updateTeleprompter({ speechLanguage: event.target.value })
                      }
                    >
                      {SPEECH_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* COLOR Section */}
                <div className="tp-studio-group">
                  <span className="tp-studio-sec-label">Color</span>

                  <label className="tp-studio-color-row">
                    <span>Current Word</span>
                    <span
                      className="tp-studio-color-swatch"
                      style={{ background: tp.currentWordColor }}
                    >
                      <input
                        type="color"
                        value={tp.currentWordColor}
                        onChange={(event) =>
                          updateTeleprompter({ currentWordColor: event.target.value })
                        }
                      />
                    </span>
                  </label>

                  <label className="tp-studio-color-row">
                    <span>Other Words</span>
                    <span
                      className="tp-studio-color-swatch"
                      style={{ background: tp.otherWordsColor }}
                    >
                      <input
                        type="color"
                        value={tp.otherWordsColor}
                        onChange={(event) =>
                          updateTeleprompter({ otherWordsColor: event.target.value })
                        }
                      />
                    </span>
                  </label>

                  <label className="tp-studio-color-row">
                    <span>Background</span>
                    <span
                      className="tp-studio-color-swatch"
                      style={{ background: tp.backgroundColor }}
                    >
                      <input
                        type="color"
                        value={tp.backgroundColor}
                        onChange={(event) =>
                          updateTeleprompter({ backgroundColor: event.target.value })
                        }
                      />
                    </span>
                  </label>
                </div>
              </>
            )}
          </aside>
        ) : (
          <button
            type="button"
            className="tp-studio-sidebar-reopen"
            onClick={() => setSidebarOpen(true)}
            title="Show script & settings sidebar"
          >
            <ChevronRight size={14} />
            <span>Controls</span>
          </button>
        )}

        {/* Center Reading Stage */}
        <main
          className="tp-studio-stage"
          style={stageThemeVars}
          onMouseEnter={() => {
            hoveringRef.current = true
            setHoveringText(true)
          }}
          onMouseLeave={() => {
            hoveringRef.current = false
            setHoveringText(false)
          }}
        >
          {cameraActive && (
            <video ref={camVideoRef} className="tp-studio-cam-bg" muted playsInline autoPlay />
          )}

          {/* Top Status Pill */}
          <div className="tp-studio-status-wrap">
            <span className={`tp-studio-status-pill ${statusClass}`}>
              <span className="tp-studio-status-dot" />
              {statusText}
            </span>
          </div>

          {(tp.voiceError || cameraError) && (
            <div className="tp-studio-error-banner" role="alert">
              {tp.voiceError || cameraError}
            </div>
          )}

          {/* Golden Crosshair Eyeline (hidden in Read Full Script mode) */}
          {!tp.readAllMode && (
            <div className="tp-studio-eyeline" aria-hidden="true">
              <span className="tp-studio-reticle" style={{ left: reticleLeft }} />
            </div>
          )}

          <div className="tp-studio-fade-top" aria-hidden="true" />

          {tp.readAllMode ? (
            <div className="tp-studio-read-all-scroll">
              {!tp.text.trim() ? (
                <p className="tp-studio-empty">
                  Paste or write your script in the left panel to read the full text here without running auto-scroll.
                </p>
              ) : (
                <div className={`tp-studio-text-wrap pos-${tp.textPosition || 'center'}`}>
                  <p
                    className={`tp-studio-read-all-text ${tp.mirror ? 'mirrored' : ''}`}
                    style={{
                      fontSize: `${tp.fontSize}px`,
                      width: `${clamp(tp.textWidth, 25, 100, 55)}%`,
                    }}
                  >
                    {tp.text}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div
              ref={viewportRef}
              className="tp-studio-viewport"
              onTouchStart={(event) => {
                if (event.touches.length === 1) {
                  touchStartYRef.current = event.touches[0].clientY
                }
              }}
              onTouchMove={(event) => {
                if (event.touches.length !== 1 || touchStartYRef.current === null) return
                const currentY = event.touches[0].clientY
                const delta = touchStartYRef.current - currentY
                touchStartYRef.current = currentY
                const maxOffset = maxOffsetRef.current || measureGeometry()
                if (maxOffset > 0) applyPos(posRef.current + delta, maxOffset)
              }}
              onTouchEnd={() => {
                touchStartYRef.current = null
              }}
            >
              <div ref={trackRef} className="tp-studio-track">
                {!tp.text.trim() ? (
                  <p className="tp-studio-empty">
                    Paste or write your script in the left panel to begin reading with Voice Tracking or smooth auto-scroll.
                  </p>
                ) : (
                  <div className={`tp-studio-text-wrap pos-${tp.textPosition || 'center'}`}>
                    <p
                      className={`tp-studio-text ${tp.mirror ? 'mirrored' : ''}`}
                      style={{
                        fontSize: `${tp.fontSize}px`,
                        width: `${clamp(tp.textWidth, 25, 100, 55)}%`,
                      }}
                    >
                      {tokens.map((tok, idx) => {
                        if (tok.type === 'space') {
                          return <span key={idx}>{tok.raw}</span>
                        }
                        let cls = 'tp-studio-word is-dim'
                        if (tok.wordIndex === tp.currentWordIndex) {
                          cls = 'tp-studio-word is-current'
                        } else if (
                          tok.wordIndex > tp.currentWordIndex &&
                          tok.wordIndex <= tp.currentWordIndex + tp.upcomingWords
                        ) {
                          cls = 'tp-studio-word is-upcoming'
                        }
                        return (
                          <span
                            key={idx}
                            data-word-idx={tok.wordIndex}
                            className={cls}
                            onClick={() => setTeleprompterWordIndex(tok.wordIndex, { scrollToWord: true })}
                          >
                            {tok.raw}
                          </span>
                        )
                      })}
                    </p>
                  </div>
                )}
                <div style={{ height: '65vh' }} aria-hidden="true" />
              </div>
            </div>
          )}

          <div className="tp-studio-fade-bottom" aria-hidden="true" />

          {/* Help Popover */}
          {helpOpen && (
            <div className="tp-studio-help-card" role="region" aria-label="Keyboard shortcuts">
              <h4>Shortcuts &amp; Controls</h4>
              <div className="tp-studio-help-list">
                <div className="tp-studio-help-item">
                  <span>Start / Stop Voice Tracking</span>
                  <kbd>V</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Play / Pause Auto-Scroll</span>
                  <kbd>Space</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Reset to Top</span>
                  <kbd>R</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Scroll Up / Down</span>
                  <kbd>↑ / ↓</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Speed Faster / Slower</span>
                  <kbd>+ / -</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Font Size Larger / Smaller</span>
                  <kbd>] / [</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Read Full Script (No Scroll)</span>
                  <kbd>L</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Mirror Text</span>
                  <kbd>M</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Toggle Fullscreen</span>
                  <kbd>F</kbd>
                </div>
                <div className="tp-studio-help-item">
                  <span>Jump to Any Word</span>
                  <kbd>Click Word</kbd>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Metrics + Floating Pill Dock */}
          <div className="tp-studio-bottom-ui">
            <StudioMetricsStrip
              totalWords={totalWords}
              currentWordIndex={tp.currentWordIndex}
              progressPct={progressPct}
              helpOpen={helpOpen}
              onToggleHelp={() => setHelpOpen((prev) => !prev)}
            />

            <div className="tp-studio-dock">
              <button
                type="button"
                className="tp-studio-dock-icon"
                onClick={resetTeleprompterScroll}
                title="Reset to start (R)"
              >
                <RotateCcw size={16} />
              </button>

              <button
                type="button"
                className={`tp-studio-dock-icon ${tp.scrolling ? 'active' : ''}`}
                onClick={() => toggleTeleprompterScroll()}
                title={tp.scrolling ? 'Pause auto-scroll (Space)' : 'Start auto-scroll (Space)'}
              >
                {tp.scrolling ? <Pause size={16} /> : <ArrowDown size={16} />}
              </button>

              <button
                type="button"
                className={`tp-studio-dock-icon ${tp.readAllMode ? 'active' : ''}`}
                onClick={() => toggleReadAllMode()}
                title={
                  tp.readAllMode
                    ? 'Exit Read Full Script mode (L)'
                    : 'Read entire script freely with scrollbar without running the text (L)'
                }
              >
                <BookOpen size={16} />
              </button>

              <button
                type="button"
                className={`tp-studio-dock-icon ${tp.mirror ? 'active' : ''}`}
                onClick={() => updateTeleprompter({ mirror: !tp.mirror })}
                title="Mirror text horizontally (M)"
              >
                <FlipHorizontal size={16} />
              </button>

              <button
                type="button"
                className={`tp-studio-voice-cta ${tp.voiceTracking ? 'listening' : ''}`}
                onClick={() => {
                  if (tp.voiceTracking) {
                    stopVoiceTracking()
                  } else {
                    toggleVoiceTracking()
                  }
                }}
              >
                {tp.voiceTracking ? <MicOff size={16} /> : <Mic size={16} />}
                <span>
                  {tp.voiceTracking ? 'Stop Voice Tracking' : 'Start Voice Tracking'}
                </span>
              </button>

              <select
                className="tp-studio-mic-select"
                value={tp.selectedMicId}
                onChange={(event) => updateTeleprompter({ selectedMicId: event.target.value })}
                aria-label="Select microphone"
              >
                <option value="">System default</option>
                {devices.microphones.map((mic) => (
                  <option key={mic.deviceId} value={mic.deviceId}>
                    {mic.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </main>
      </div>
    </div>,
    document.body
  )
}
