import { useEffect, useRef, useState } from 'react'
import './ImgMojoLoadingScreen.css'

/**
 * Displays the ImgMojo loading overlay immediately when `triggerKey` changes
 * (e.g. opening a blog/prompt or Global Search), animating smoothly from 0% to 100%
 * over at least `minDurationMs` (default 2000ms), and waiting if `isLoading` is still true.
 */
export function useTimedLoadingOverlay(
  triggerKey: string,
  isLoading: boolean,
  minDurationMs = 2000,
): { visible: boolean; exiting: boolean; progress: number } {
  const [visible, setVisible] = useState(true)
  const [exiting, setExiting] = useState(false)
  const [progress, setProgress] = useState(0)
  const isLoadingRef = useRef(isLoading)
  isLoadingRef.current = isLoading

  useEffect(() => {
    setVisible(true)
    setExiting(false)
    setProgress(0)

    const start = performance.now()
    let rafId = 0
    let exitTimer = 0
    let hideTimer = 0
    let finishing = false

    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / minDurationMs)
      // Smooth ease-out curve from 0% -> 100%
      const eased = 1 - Math.pow(1 - t, 2.2)

      if (t < 1) {
        const nextPct = Math.round(eased * (isLoadingRef.current ? 94 : 99))
        setProgress(nextPct)
        rafId = window.requestAnimationFrame(tick)
        return
      }

      if (isLoadingRef.current) {
        // Still waiting on network after minDurationMs: gently hold at 96%
        setProgress(96)
        rafId = window.requestAnimationFrame(tick)
        return
      }

      if (!finishing) {
        finishing = true
        setProgress(100)
        exitTimer = window.setTimeout(() => {
          setExiting(true)
          hideTimer = window.setTimeout(() => {
            setVisible(false)
            setExiting(false)
          }, 240)
        }, 120)
      }
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(exitTimer)
      window.clearTimeout(hideTimer)
    }
  }, [triggerKey, minDurationMs])

  return { visible, exiting, progress }
}

export type LoaderVariant = 'fullscreen' | 'overlay' | 'embedded'

export interface ImgMojoLoadingScreenProps {
  /** Main heading below the ImgMojo logo, e.g. "Loading your prompt..." */
  message?: string
  /** Optional subtle secondary helper line */
  subtitle?: string
  /** Layout mode: fullscreen page, fixed overlay, or embedded card inside page chrome */
  variant?: LoaderVariant
  /** Optional controlled progress percentage (0-100). If omitted, animates smoothly over 2s. */
  progress?: number
  /** Smooth fade-out state right before unmounting */
  exiting?: boolean
}

function FourPointStar({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z" />
    </svg>
  )
}

export function ImgMojoLoadingScreen({
  message = 'Loading your prompt...',
  subtitle,
  variant = 'fullscreen',
  progress: controlledProgress,
  exiting = false,
}: ImgMojoLoadingScreenProps) {
  const [autoProgress, setAutoProgress] = useState(0)

  useEffect(() => {
    if (typeof controlledProgress === 'number') return
    setAutoProgress(0)
    const start = performance.now()
    let rafId = 0
    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / 2000)
      const eased = 1 - Math.pow(1 - t, 2.2)
      const next = Math.min(96, Math.round(eased * 96))
      setAutoProgress(next)
      if (next < 96) {
        rafId = window.requestAnimationFrame(tick)
      }
    }
    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [controlledProgress, message])

  const pct =
    typeof controlledProgress === 'number'
      ? Math.max(0, Math.min(100, Math.round(controlledProgress)))
      : autoProgress

  // Lock page scrolling and block background keyboard interactions while fullscreen/overlay loader is open
  useEffect(() => {
    if (variant === 'embedded' || exiting) return
    const prevBodyOverflow = document.body.style.overflow
    const prevHtmlOverflow = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    // Blur any currently focused element behind the overlay
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }

    const blockKeyboard = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopPropagation()
    }
    window.addEventListener('keydown', blockKeyboard, true)
    window.addEventListener('keypress', blockKeyboard, true)

    return () => {
      document.body.style.overflow = prevBodyOverflow
      document.documentElement.style.overflow = prevHtmlOverflow
      window.removeEventListener('keydown', blockKeyboard, true)
      window.removeEventListener('keypress', blockKeyboard, true)
    }
  }, [variant, exiting])

  return (
    <div
      className={`im-loader is-${variant}${exiting ? ' is-exiting' : ''}`}
      role={variant === 'overlay' ? 'alertdialog' : 'status'}
      aria-modal={variant === 'overlay' ? true : undefined}
      aria-live="polite"
      aria-busy="true"
      aria-label={`${message} ${pct}%`}
      onClick={variant === 'overlay' ? (e) => e.stopPropagation() : undefined}
      onMouseDown={variant === 'overlay' ? (e) => e.stopPropagation() : undefined}
      onPointerDown={variant === 'overlay' ? (e) => e.stopPropagation() : undefined}
    >
      {/* Ambient top-left wave */}
      <svg className="im-loader-wave im-loader-wave-tl" viewBox="0 0 420 190" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="imWaveTL1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#c084fc" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="imWaveTL2" x1="0" y1="0" x2="1" y2="0.8">
            <stop offset="0%" stopColor="#818cf8" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#e879f9" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path d="M0 0H390C315 24 275 94 176 92C90 90 52 142 0 175V0Z" fill="url(#imWaveTL1)" />
        <path d="M0 0H280C225 46 168 62 104 64C48 66 26 98 0 124V0Z" fill="url(#imWaveTL2)" />
      </svg>

      {/* Ambient bottom-left wave */}
      <svg className="im-loader-wave im-loader-wave-bl" viewBox="0 0 520 160" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="imWaveBL" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ec4899" stopOpacity="0.6" />
            <stop offset="52%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path d="M0 58C76 18 148 86 244 96C346 106 410 132 520 160H0V58Z" fill="url(#imWaveBL)" />
      </svg>

      {/* Ambient bottom-right wave */}
      <svg className="im-loader-wave im-loader-wave-br" viewBox="0 0 540 170" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="imWaveBR" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.22" />
            <stop offset="48%" stopColor="#c084fc" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.62" />
          </linearGradient>
        </defs>
        <path d="M540 24C446 38 394 114 276 124C166 134 94 148 0 170H540V24Z" fill="url(#imWaveBR)" />
      </svg>

      <div className="im-loader-dots" aria-hidden="true" />
      <div className="im-loader-halo" aria-hidden="true" />

      <div className="im-loader-stage">
        {/* 4 Floating Real Preview Polaroid Cards */}
        <div className="im-loader-card im-loader-card-1" aria-hidden="true">
          <img src="/images/loader/card-1.webp" alt="" loading="eager" decoding="async" />
        </div>
        <div className="im-loader-card im-loader-card-2" aria-hidden="true">
          <img src="/images/loader/card-2.webp" alt="" loading="eager" decoding="async" />
        </div>
        <div className="im-loader-card im-loader-card-3" aria-hidden="true">
          <img src="/images/loader/card-3.webp" alt="" loading="eager" decoding="async" />
        </div>
        <div className="im-loader-card im-loader-card-4" aria-hidden="true">
          <img src="/images/loader/card-4.webp" alt="" loading="eager" decoding="async" />
        </div>

        {/* Real ImgMojo Monkey + Wordmark Logo */}
        <div className="im-loader-logo-wrap">
          <FourPointStar size={18} className="im-loader-star im-loader-star-1" />
          <FourPointStar size={16} className="im-loader-star im-loader-star-2" />
          <FourPointStar size={15} className="im-loader-star im-loader-star-3" />
          <img
            className="im-loader-logo"
            src="/images/imgmojo-logo.png"
            alt="ImgMojo"
            loading="eager"
            decoding="sync"
          />
        </div>

        {/* Loading Message */}
        <div className="im-loader-title-row">
          <FourPointStar size={20} className="im-loader-sparkle" />
          <h2 className="im-loader-title">{message}</h2>
          <FourPointStar size={20} className="im-loader-sparkle" />
        </div>
        {subtitle && <p className="im-loader-sub">{subtitle}</p>}

        {/* Animated Gradient Pill Progress Bar */}
        <div className="im-loader-bar-wrap">
          <div
            className="im-loader-track"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="im-loader-track-inner">
              <div className="im-loader-fill" style={{ width: `${pct}%` }}>
                <span className="im-loader-pct">{pct}%</span>
              </div>
            </div>
          </div>
          <div className="im-loader-reflection" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
