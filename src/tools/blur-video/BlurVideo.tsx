import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Copy,
  Download,
  Droplets,
  Eye,
  EyeOff,
  Film,
  Grid2x2,
  LoaderCircle,
  Maximize2,
  Move,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Video,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react'
import type {
  BlurRegion,
  BlurShape,
  BlurStyle,
  EditorStage,
  ExportResult,
  ResizeHandle,
  VideoMeta,
} from './types'
import {
  ACCEPTED_VIDEO_EXTENSIONS,
  MAX_VIDEO_BYTES,
  createDefaultRegion,
  detectVideoHasAudio,
  exportBlurredVideo,
  formatFileSize,
  formatPlaybackTime,
  formatTimecode,
  generateDemoVideoFile,
  generateFilmstripThumbnails,
  parseTimecode,
  renderBlurredFrame,
} from './blurVideoEngine'
import './BlurVideo.css'

const RESIZE_HANDLES: ResizeHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

const BLUR_VIDEO_FAQS = [
  {
    q: 'How does ImgMojo Blur Video protect my privacy?',
    a: 'All video decoding, frame blurring, thumbnail generation, and video exporting happen 100% locally inside your browser using HTML5 Canvas and MediaRecorder. Your video files are never uploaded to any external server.',
  },
  {
    q: 'Can I blur only a specific part of a video for a certain time range?',
    a: 'Yes. Drag the green left and right bracket handles on the bottom filmstrip timeline — or type exact start and end timestamps (MM:SS.cc) in the Blur duration panel — so the blur effect appears only during the exact seconds you choose.',
  },
  {
    q: 'What blur shapes and styles are supported?',
    a: 'You can switch between Rectangle (sharp corners), Rounded Rectangle, and Circle / Ellipse masks, and choose from Smooth Gaussian Blur, Pixelate / Mosaic, or Solid Privacy Redaction. You can also adjust Blur strength from 1% to 100%.',
  },
  {
    q: 'Can I blur multiple faces, license plates, or areas at once?',
    a: 'Yes. Click "+ Add Area" in the Blur Video sidebar to create multiple independent blur regions. Each region has its own position, size, shape, blur strength, and start/end time range.',
  },
  {
    q: 'How do I blur the entire video frame?',
    a: 'Click the "Full Frame" button below the player (or drag the 8 resize handles to the video edges) to cover 100% of the video frame, then adjust the Blur strength slider to your preferred intensity.',
  },
  {
    q: 'Does ImgMojo add a watermark to blurred videos?',
    a: 'No. Unlike many online editors that stamp a watermark on free exports, ImgMojo Blur Video exports clean, watermark-free videos completely free with no account required.',
  },
]

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export default function BlurVideoTool() {
  // Core stage & file state
  const [stage, setStage] = useState<EditorStage>('upload')
  const [videoUrl, setVideoUrl] = useState('')
  const [videoMeta, setVideoMeta] = useState<VideoMeta | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [loadingDemo, setLoadingDemo] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Playback state
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [previewBlur, setPreviewBlur] = useState(true)

  // Filmstrip thumbnails
  const [thumbnails, setThumbnails] = useState<string[]>([])
  const [loadingThumbs, setLoadingThumbs] = useState(false)

  // Blur regions
  const [regions, setRegions] = useState<BlurRegion[]>([])
  const [activeRegionId, setActiveRegionId] = useState<string>('')

  // Synchronized timecode input text for the active region
  const [startInput, setStartInput] = useState('00:00.00')
  const [endInput, setEndInput] = useState('00:00.00')

  // Export state
  const [keepAudio, setKeepAudio] = useState(true)
  const [preferMp4, setPreferMp4] = useState(true)
  const [exportProgress, setExportProgress] = useState(0)
  const [exportResult, setExportResult] = useState<ExportResult | null>(null)

  // Result player state
  const [resultPlaying, setResultPlaying] = useState(false)
  const [resultMuted, setResultMuted] = useState(false)
  const [resultTime, setResultTime] = useState(0)
  const [resultDuration, setResultDuration] = useState(0)

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const playerFrameRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)
  const resultVideoRef = useRef<HTMLVideoElement>(null)
  const exportCancelRef = useRef<(() => void) | null>(null)
  const rafRef = useRef<number>(0)

  // Keep latest regions & previewBlur accessible inside animation loops
  const regionsRef = useRef<BlurRegion[]>(regions)
  regionsRef.current = regions
  const previewBlurRef = useRef<boolean>(previewBlur)
  previewBlurRef.current = previewBlur

  const activeRegion = useMemo(
    () => regions.find((r) => r.id === activeRegionId) ?? regions[0] ?? null,
    [regions, activeRegionId],
  )

  const duration = videoMeta?.duration || 0

  // Sync sidebar timecode fields when active region changes
  useEffect(() => {
    if (!activeRegion) return
    setStartInput(formatTimecode(activeRegion.startTime))
    setEndInput(formatTimecode(activeRegion.endTime))
  }, [activeRegion?.id, activeRegion?.startTime, activeRegion?.endTime])

  // Auto-dismiss transient notice
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4000)
    return () => window.clearTimeout(timer)
  }, [notice])

  // Clean up Object URLs on unmount
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl)
    }
  }, [videoUrl])

  useEffect(() => {
    return () => {
      if (exportResult?.url) URL.revokeObjectURL(exportResult.url)
    }
  }, [exportResult])

  // Draw current video frame onto canvas
  const drawCurrentFrame = useCallback(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || video.readyState < 2) return
    renderBlurredFrame(video, canvas, regionsRef.current, video.currentTime, previewBlurRef.current)
  }, [])

  // Redraw whenever regions, preview toggle, or stage returns to editor
  useEffect(() => {
    if (stage === 'editor') {
      drawCurrentFrame()
    }
  }, [stage, regions, previewBlur, drawCurrentFrame])

  // Playback animation loop
  useEffect(() => {
    if (!playing || stage !== 'editor') {
      drawCurrentFrame()
      return
    }
    let active = true
    const tick = () => {
      if (!active) return
      const video = videoRef.current
      if (video) {
        drawCurrentFrame()
        setCurrentTime(video.currentTime)
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      active = false
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [playing, stage, drawCurrentFrame])

  // Load a video File into the editor
  const loadVideoFile = useCallback(
    (file: File) => {
      setError('')
      setNotice('')

      const isVideoMime = file.type.startsWith('video/')
      const isVideoExt = ACCEPTED_VIDEO_EXTENSIONS.test(file.name)
      if (!isVideoMime && !isVideoExt) {
        setError('Please choose a valid video file (MP4, WebM, MOV, MKV, or AVI).')
        return
      }
      if (file.size > MAX_VIDEO_BYTES) {
        setError('Video file exceeds 500 MB. Please choose a smaller clip for smooth in-browser editing.')
        return
      }

      if (videoUrl) URL.revokeObjectURL(videoUrl)
      if (exportResult?.url) URL.revokeObjectURL(exportResult.url)
      setExportResult(null)

      const url = URL.createObjectURL(file)
      setVideoUrl(url)
      setVideoMeta({
        name: file.name,
        size: file.size,
        type: file.type || 'video/mp4',
        width: 0,
        height: 0,
        duration: 0,
        hasAudio: true,
      })
      setThumbnails([])
      setPlaying(false)
      setCurrentTime(0)
      setPreviewBlur(true)
      setStage('editor')
    },
    [videoUrl, exportResult],
  )

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0]
    e.currentTarget.value = ''
    if (file) loadVideoFile(file)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) loadVideoFile(file)
  }

  const handleLoadSample = async () => {
    if (loadingDemo) return
    setError('')
    setLoadingDemo(true)
    try {
      const sampleFile = await generateDemoVideoFile()
      loadVideoFile(sampleFile)
      setNotice('Sample video loaded! Drag the green blur box or adjust strength & timeline.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate sample video.')
    } finally {
      setLoadingDemo(false)
    }
  }

  // Video element metadata loaded
  const handleLoadedMetadata = () => {
    const video = videoRef.current
    if (!video) return
    const dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 10
    const hasAudio = detectVideoHasAudio(video)
    setVideoMeta((prev) =>
      prev
        ? {
            ...prev,
            width: video.videoWidth || 1280,
            height: video.videoHeight || 720,
            duration: dur,
            hasAudio,
          }
        : null,
    )
    if (!hasAudio) {
      setMuted(true)
      setKeepAudio(false)
    } else {
      setMuted(false)
      setKeepAudio(true)
    }

    // Initialize default centered blur region covering full duration
    setRegions((prev) => {
      if (prev.length > 0 && prev[0].endTime <= dur + 0.2) return prev
      const initial = createDefaultRegion(dur, 1)
      setActiveRegionId(initial.id)
      return [initial]
    })

    // Generate 10 filmstrip frames in the background
    if (videoUrl) {
      setLoadingThumbs(true)
      void generateFilmstripThumbnails(videoUrl, dur, 10)
        .then((frames) => setThumbnails(frames))
        .catch(() => {})
        .finally(() => setLoadingThumbs(false))
    }
  }

  // Playback controls
  const togglePlay = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (video.paused || video.ended) {
      if (video.ended) video.currentTime = 0
      void video
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false))
    } else {
      video.pause()
      setPlaying(false)
      drawCurrentFrame()
    }
  }, [drawCurrentFrame])

  const seekTo = useCallback(
    (time: number) => {
      const video = videoRef.current
      if (!video || !duration) return
      const clamped = clamp(time, 0, duration)
      video.currentTime = clamped
      setCurrentTime(clamped)
      drawCurrentFrame()
    },
    [duration, drawCurrentFrame],
  )

  const toggleMute = () => {
    const video = videoRef.current
    if (!video || !videoMeta?.hasAudio) return
    const next = !muted
    video.muted = next
    setMuted(next)
  }

  // Keyboard shortcut: Space to play/pause while in editor
  useEffect(() => {
    if (stage !== 'editor') return
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.code === 'Space') {
        e.preventDefault()
        togglePlay()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [stage, togglePlay])

  // Update active region helper
  const updateRegion = useCallback((id: string, patch: Partial<BlurRegion>) => {
    setRegions((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }, [])

  const updateActiveRegion = useCallback(
    (patch: Partial<BlurRegion>) => {
      if (!activeRegion) return
      updateRegion(activeRegion.id, patch)
    },
    [activeRegion, updateRegion],
  )

  // Add, duplicate, delete, full-frame region actions
  const addBlurRegion = () => {
    const next = createDefaultRegion(duration || 10, regions.length + 1)
    setRegions((prev) => [...prev, next])
    setActiveRegionId(next.id)
    setNotice(`Added ${next.label}. Drag or resize it on the preview.`)
  }

  const duplicateActiveRegion = () => {
    if (!activeRegion) return
    const copy: BlurRegion = {
      ...activeRegion,
      id: `blur-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: `Blur Area ${regions.length + 1}`,
      x: clamp(activeRegion.x + 0.04, 0, Math.max(0, 1 - activeRegion.w)),
      y: clamp(activeRegion.y + 0.04, 0, Math.max(0, 1 - activeRegion.h)),
    }
    setRegions((prev) => [...prev, copy])
    setActiveRegionId(copy.id)
  }

  const deleteRegion = (id: string) => {
    if (regions.length <= 1) return
    setRegions((prev) => {
      const next = prev.filter((r) => r.id !== id)
      if (activeRegionId === id && next.length > 0) {
        setActiveRegionId(next[0].id)
      }
      return next
    })
  }

  const setFullFrameBlur = () => {
    if (!activeRegion) return
    updateRegion(activeRegion.id, { x: 0, y: 0, w: 1, h: 1, shape: 'rectangle' })
    setNotice('Blur region expanded to full video frame.')
  }

  const resetRegionBox = () => {
    if (!activeRegion) return
    updateRegion(activeRegion.id, { x: 0.28, y: 0.24, w: 0.44, h: 0.44 })
  }

  const setFullClipDuration = () => {
    if (!activeRegion || !duration) return
    updateRegion(activeRegion.id, { startTime: 0, endTime: duration })
  }

  // Commit timecode inputs
  const commitStartInput = () => {
    if (!activeRegion || !duration) return
    const parsed = parseTimecode(startInput)
    if (parsed === null) {
      setStartInput(formatTimecode(activeRegion.startTime))
      return
    }
    const nextStart = clamp(parsed, 0, Math.max(0, activeRegion.endTime - 0.1))
    updateRegion(activeRegion.id, { startTime: nextStart })
    setStartInput(formatTimecode(nextStart))
    seekTo(nextStart)
  }

  const commitEndInput = () => {
    if (!activeRegion || !duration) return
    const parsed = parseTimecode(endInput)
    if (parsed === null) {
      setEndInput(formatTimecode(activeRegion.endTime))
      return
    }
    const nextEnd = clamp(parsed, Math.min(duration, activeRegion.startTime + 0.1), duration)
    updateRegion(activeRegion.id, { endTime: nextEnd })
    setEndInput(formatTimecode(nextEnd))
    seekTo(nextEnd)
  }

  const handleTimeInputKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>, commit: () => void) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur()
      commit()
    }
  }

  // Interactive Canvas Overlay Drag (Move or 8-point Resize)
  const startRegionPointer = (
    e: ReactPointerEvent<HTMLElement>,
    region: BlurRegion,
    handle: ResizeHandle | 'move',
  ) => {
    e.stopPropagation()
    e.preventDefault()
    const frame = playerFrameRef.current
    if (!frame) return

    setActiveRegionId(region.id)
    const rect = frame.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const startClientX = e.clientX
    const startClientY = e.clientY
    const orig = { x: region.x, y: region.y, w: region.w, h: region.h }
    const MIN_SIZE = 0.04

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / rect.width
      const dy = (ev.clientY - startClientY) / rect.height

      if (handle === 'move') {
        const nextX = clamp(orig.x + dx, 0, 1 - orig.w)
        const nextY = clamp(orig.y + dy, 0, 1 - orig.h)
        updateRegion(region.id, { x: nextX, y: nextY })
        return
      }

      let left = orig.x
      let top = orig.y
      let right = orig.x + orig.w
      let bottom = orig.y + orig.h

      if (handle.includes('w')) {
        left = clamp(orig.x + dx, 0, right - MIN_SIZE)
      }
      if (handle.includes('e')) {
        right = clamp(orig.x + orig.w + dx, left + MIN_SIZE, 1)
      }
      if (handle.includes('n')) {
        top = clamp(orig.y + dy, 0, bottom - MIN_SIZE)
      }
      if (handle.includes('s')) {
        bottom = clamp(orig.y + orig.h + dy, top + MIN_SIZE, 1)
      }

      updateRegion(region.id, {
        x: left,
        y: top,
        w: right - left,
        h: bottom - top,
      })
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      drawCurrentFrame()
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  // Filmstrip Timeline Scrubbing & Dual-Handle Bracket Dragging
  const startTimelineDrag = (
    e: ReactPointerEvent<HTMLElement>,
    mode: 'scrub' | 'from' | 'to' | 'window',
  ) => {
    e.stopPropagation()
    e.preventDefault()
    const track = timelineRef.current
    if (!track || !duration) return

    const rect = track.getBoundingClientRect()
    if (!rect.width) return

    const regionSnapshot = activeRegion ? { ...activeRegion } : null
    const startClientX = e.clientX
    const MIN_SPAN = Math.min(0.25, duration * 0.05)

    const computeTimeAtClientX = (clientX: number) => {
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
      return ratio * duration
    }

    if (mode === 'scrub') {
      seekTo(computeTimeAtClientX(e.clientX))
    }

    const onMove = (ev: PointerEvent) => {
      if (mode === 'scrub') {
        seekTo(computeTimeAtClientX(ev.clientX))
        return
      }
      if (!regionSnapshot) return

      if (mode === 'from') {
        const t = computeTimeAtClientX(ev.clientX)
        const nextStart = clamp(t, 0, Math.max(0, regionSnapshot.endTime - MIN_SPAN))
        updateRegion(regionSnapshot.id, { startTime: nextStart })
        seekTo(nextStart)
      } else if (mode === 'to') {
        const t = computeTimeAtClientX(ev.clientX)
        const nextEnd = clamp(t, Math.min(duration, regionSnapshot.startTime + MIN_SPAN), duration)
        updateRegion(regionSnapshot.id, { endTime: nextEnd })
        seekTo(nextEnd)
      } else if (mode === 'window') {
        const deltaSec = ((ev.clientX - startClientX) / rect.width) * duration
        const span = regionSnapshot.endTime - regionSnapshot.startTime
        const nextStart = clamp(regionSnapshot.startTime + deltaSec, 0, Math.max(0, duration - span))
        const nextEnd = nextStart + span
        updateRegion(regionSnapshot.id, { startTime: nextStart, endTime: nextEnd })
        seekTo(nextStart)
      }
    }

    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  // Export Blurred Video
  const handleExport = async () => {
    if (!videoUrl || !videoMeta || stage === 'exporting') return
    if (regions.every((r) => !r.enabled)) {
      setError('Enable at least one blur area before exporting.')
      return
    }

    setError('')
    setNotice('')
    if (videoRef.current) {
      videoRef.current.pause()
      setPlaying(false)
    }

    setStage('exporting')
    setExportProgress(0)

    const job = exportBlurredVideo({
      sourceUrl: videoUrl,
      originalName: videoMeta.name,
      regions,
      duration: videoMeta.duration,
      preferMp4,
      keepAudio: keepAudio && videoMeta.hasAudio,
      onProgress: (ratio) => setExportProgress(ratio),
    })
    exportCancelRef.current = job.cancel

    try {
      const result = await job.promise
      if (exportResult?.url) URL.revokeObjectURL(exportResult.url)
      setExportResult(result)
      setResultPlaying(false)
      setResultTime(0)
      setResultDuration(result.duration || videoMeta.duration)
      setStage('result')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Export failed.'
      if (!/cancelled/i.test(msg)) {
        setError(msg)
      } else {
        setNotice('Export cancelled.')
      }
      setStage('editor')
    } finally {
      exportCancelRef.current = null
    }
  }

  const handleCancelExport = () => {
    exportCancelRef.current?.()
    exportCancelRef.current = null
    setStage('editor')
  }

  const handleDownloadResult = () => {
    if (!exportResult) return
    const a = document.createElement('a')
    a.href = exportResult.url
    a.download = exportResult.fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setNotice(`Downloading ${exportResult.fileName}`)
  }

  const handleBackToEditing = () => {
    if (resultVideoRef.current) {
      resultVideoRef.current.pause()
      setResultPlaying(false)
    }
    setStage('editor')
  }

  const handleStartOver = () => {
    exportCancelRef.current?.()
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    if (exportResult?.url) URL.revokeObjectURL(exportResult.url)
    setVideoUrl('')
    setVideoMeta(null)
    setExportResult(null)
    setRegions([])
    setActiveRegionId('')
    setThumbnails([])
    setPlaying(false)
    setCurrentTime(0)
    setError('')
    setNotice('')
    setStage('upload')
  }

  // Result player controls
  const toggleResultPlay = () => {
    const v = resultVideoRef.current
    if (!v) return
    if (v.paused || v.ended) {
      if (v.ended) v.currentTime = 0
      void v
        .play()
        .then(() => setResultPlaying(true))
        .catch(() => setResultPlaying(false))
    } else {
      v.pause()
      setResultPlaying(false)
    }
  }

  const toggleResultMute = () => {
    const v = resultVideoRef.current
    if (!v) return
    const next = !resultMuted
    v.muted = next
    setResultMuted(next)
  }

  // Timeline percentage helpers for active region
  const startPct = duration > 0 && activeRegion ? clamp((activeRegion.startTime / duration) * 100, 0, 100) : 0
  const endPct = duration > 0 && activeRegion ? clamp((activeRegion.endTime / duration) * 100, 0, 100) : 100
  const playheadPct = duration > 0 ? clamp((currentTime / duration) * 100, 0, 100) : 0

  return (
    <div className="bv-page">
      {/* Hidden shared file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,.mp4,.webm,.mov,.mkv,.avi,.m4v,.ogv"
        onChange={handleFileChange}
        hidden
      />

      {/* ================================================================
          STAGE 1: UPLOAD LANDING HERO
          ================================================================ */}
      {stage === 'upload' && (
        <section className="bv-hero-wrap" aria-label="Blur Video Upload">
          <div className="bv-hero-inner">
            <h1 className="bv-hero-title">Blur Video</h1>
            <p className="bv-hero-subtitle">
              Blur a video using intuitive controls. Select square, rounded, or circular areas,
              customize blur strength, and set exact timestamps directly in your browser.
            </p>

            <div
              className={`bv-dropzone ${isDragOver ? 'is-dragover' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragOver(true)
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
            >
              <div className="bv-drop-icon" aria-hidden="true">
                <Film size={32} />
              </div>

              <button
                type="button"
                className="bv-select-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Plus size={19} strokeWidth={2.6} />
                <span>SELECT VIDEO FILE</span>
              </button>

              <p className="bv-drop-hint">or drag and drop your video clip here</p>

              <div className="bv-drop-formats">
                <span>MP4</span>
                <span>WebM</span>
                <span>MOV</span>
                <span>MKV</span>
                <span>AVI</span>
                <span>Up to 500 MB</span>
              </div>

              <div className="bv-sample-row">
                <button
                  type="button"
                  className="bv-sample-btn"
                  onClick={handleLoadSample}
                  disabled={loadingDemo}
                >
                  {loadingDemo ? (
                    <>
                      <LoaderCircle size={14} className="bv-spin" />
                      <span>Preparing sample clip…</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Try with a Sample Video</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="bv-alert is-error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="bv-trust-row">
              <span>
                <ShieldCheck size={15} /> Private — videos never leave your device
              </span>
              <span>
                <SlidersHorizontal size={15} /> Exact time range &amp; blur intensity
              </span>
              <span>
                <CheckCircle2 size={15} /> Export clean video with zero watermarks
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          STAGE 2 & 3: VIDEO BLUR EDITOR WORKSPACE (VideoCandy-inspired)
          ================================================================ */}
      {(stage === 'editor' || stage === 'exporting') && (
        <section className="bv-editor-shell" aria-label="Blur Video Editor">
          {/* Hidden video source feeding the live canvas */}
          <video
            ref={videoRef}
            src={videoUrl}
            onLoadedMetadata={handleLoadedMetadata}
            onLoadedData={drawCurrentFrame}
            onSeeked={drawCurrentFrame}
            onEnded={() => setPlaying(false)}
            playsInline
            muted={muted}
            style={{ display: 'none' }}
          />

          <div className="bv-editor-layout">
            {/* LEFT / MAIN STUDIO WORKSPACE */}
            <div className="bv-main-col">
              {/* Compact Editor Subheader */}
              <div className="bv-editor-topbar">
                <button
                  type="button"
                  className="bv-back-btn"
                  onClick={handleStartOver}
                  disabled={stage === 'exporting'}
                >
                  <ChevronLeft size={16} />
                  <span>Change Video</span>
                </button>

                {videoMeta && (
                  <div className="bv-file-meta">
                    <strong title={videoMeta.name}>{videoMeta.name}</strong>
                    <span>
                      {videoMeta.width > 0 ? `${videoMeta.width}×${videoMeta.height} · ` : ''}
                      {formatFileSize(videoMeta.size)}
                    </span>
                  </div>
                )}

                <div className="bv-topbar-actions">
                  <button
                    type="button"
                    className={`bv-toggle-pill ${previewBlur ? 'is-active' : ''}`}
                    onClick={() => setPreviewBlur((v) => !v)}
                    disabled={stage === 'exporting'}
                  >
                    {previewBlur ? <Eye size={14} /> : <EyeOff size={14} />}
                    <span>{previewBlur ? 'Preview Blur' : 'Original'}</span>
                  </button>
                </div>
              </div>

              {/* VIDEO PREVIEW CANVAS & INTERACTIVE BLUR OVERLAYS */}
              <div className="bv-stage-wrap">
                <div className="bv-player-frame" ref={playerFrameRef}>
                  <canvas
                    ref={canvasRef}
                    className="bv-preview-canvas"
                    onClick={togglePlay}
                    aria-label="Live blurred video preview"
                  />

                  {/* Interactive Blur Region Boxes */}
                  {regions.map((region) => {
                    if (!region.enabled) return null
                    const isActive = region.id === activeRegion?.id
                    const inTimeRange =
                      currentTime >= region.startTime - 0.03 && currentTime <= region.endTime + 0.03
                    const radiusStyle =
                      region.shape === 'circle'
                        ? '50%'
                        : region.shape === 'rounded'
                          ? '18px'
                          : '0px'

                    return (
                      <div
                        key={region.id}
                        className={`bv-region-box ${isActive ? 'is-active' : ''} ${!inTimeRange ? 'is-outside-time' : ''}`}
                        style={{
                          left: `${region.x * 100}%`,
                          top: `${region.y * 100}%`,
                          width: `${region.w * 100}%`,
                          height: `${region.h * 100}%`,
                          borderRadius: radiusStyle,
                        }}
                        onPointerDown={(e) => startRegionPointer(e, region, 'move')}
                      >
                        {/* Label tag when multiple regions or outside time range */}
                        {(regions.length > 1 || !inTimeRange) && (
                          <span className="bv-region-tag">
                            {region.label}
                            {!inTimeRange ? ' (inactive at current time)' : ''}
                          </span>
                        )}

                        {/* Center circular 4-way drag handle (VideoCandy style) */}
                        {isActive && stage === 'editor' && (
                          <button
                            type="button"
                            className="bv-center-move-handle"
                            aria-label="Move blur region"
                            onPointerDown={(e) => startRegionPointer(e, region, 'move')}
                          >
                            <Move size={14} />
                          </button>
                        )}

                        {/* 8 circular white-with-green-border resize handles */}
                        {isActive &&
                          stage === 'editor' &&
                          RESIZE_HANDLES.map((handle) => (
                            <span
                              key={handle}
                              className={`bv-resize-dot handle-${handle}`}
                              onPointerDown={(e) => startRegionPointer(e, region, handle)}
                              aria-label={`Resize ${handle}`}
                            />
                          ))}
                      </div>
                    )
                  })}

                  {/* EXPORTING PROGRESS OVERLAY */}
                  {stage === 'exporting' && (
                    <div className="bv-export-overlay" role="status" aria-live="polite">
                      <LoaderCircle size={34} className="bv-spin" />
                      <strong>Exporting Blurred Video ({Math.round(exportProgress * 100)}%)</strong>
                      <div className="bv-export-bar">
                        <div
                          className="bv-export-bar-fill"
                          style={{ width: `${Math.round(exportProgress * 100)}%` }}
                        />
                      </div>
                      <small>
                        Rendering frames locally in your browser — keep this tab open.
                      </small>
                      <button
                        type="button"
                        className="bv-cancel-export-btn"
                        onClick={handleCancelExport}
                      >
                        <X size={14} /> Cancel Export
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* PLAYBACK CONTROLS BAR (Below Preview) */}
              <div className="bv-playback-bar">
                <div className="bv-playback-left">
                  <button
                    type="button"
                    className="bv-play-btn"
                    onClick={togglePlay}
                    disabled={stage === 'exporting'}
                    aria-label={playing ? 'Pause video' : 'Play video'}
                    title={playing ? 'Pause (Space)' : 'Play (Space)'}
                  >
                    {playing ? <Pause size={16} /> : <Play size={16} />}
                  </button>

                  <span className="bv-time-readout">
                    <strong>{formatPlaybackTime(currentTime)}</strong>
                    <span> / {formatPlaybackTime(duration)}</span>
                  </span>

                  <button
                    type="button"
                    className={`bv-audio-btn ${!videoMeta?.hasAudio ? 'is-disabled' : ''}`}
                    onClick={toggleMute}
                    disabled={!videoMeta?.hasAudio || stage === 'exporting'}
                    title={
                      !videoMeta?.hasAudio
                        ? 'This video has no audio track'
                        : muted
                          ? 'Unmute audio'
                          : 'Mute audio'
                    }
                    aria-label={muted ? 'Unmute' : 'Mute'}
                  >
                    {muted || !videoMeta?.hasAudio ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                </div>

                <div className="bv-playback-right">
                  <button
                    type="button"
                    className="bv-quick-btn"
                    onClick={setFullFrameBlur}
                    disabled={stage === 'exporting'}
                    title="Expand blur area to cover the entire video"
                  >
                    <Maximize2 size={13} />
                    <span>Full Frame</span>
                  </button>
                  <button
                    type="button"
                    className="bv-quick-btn"
                    onClick={resetRegionBox}
                    disabled={stage === 'exporting'}
                    title="Reset blur box to center"
                  >
                    <RotateCcw size={13} />
                    <span>Center Box</span>
                  </button>
                </div>
              </div>

              {/* FILMSTRIP TIMELINE WITH DUAL-HANDLE GREEN BRACKET & RED PLAYHEAD */}
              <div className="bv-timeline-wrap">
                <div className="bv-timeline-header">
                  <span>Timeline &amp; Blur Range</span>
                  <small>Drag green handles to set blur timing · click anywhere to scrub</small>
                </div>

                <div
                  className="bv-timeline-track"
                  ref={timelineRef}
                  onPointerDown={(e) => startTimelineDrag(e, 'scrub')}
                >
                  {/* 10-Frame Filmstrip Thumbnails */}
                  <div className="bv-filmstrip" aria-hidden="true">
                    {thumbnails.length > 0 ? (
                      thumbnails.map((src, idx) => (
                        <img key={idx} src={src} alt="" className="bv-film-thumb" draggable={false} />
                      ))
                    ) : (
                      <div className={`bv-film-placeholder ${loadingThumbs ? 'is-loading' : ''}`}>
                        {loadingThumbs ? 'Extracting video frames…' : 'Video timeline'}
                      </div>
                    )}
                  </div>

                  {/* Dimmed Outside-Range Masks */}
                  {activeRegion && (
                    <>
                      <div className="bv-tl-mask is-left" style={{ width: `${startPct}%` }} />
                      <div
                        className="bv-tl-mask is-right"
                        style={{ left: `${endPct}%`, width: `${Math.max(0, 100 - endPct)}%` }}
                      />

                      {/* Green Active Blur Interval Bracket */}
                      <div
                        className="bv-tl-range"
                        style={{
                          left: `${startPct}%`,
                          width: `${Math.max(1.5, endPct - startPct)}%`,
                        }}
                      >
                        <div
                          className="bv-tl-range-dragbar"
                          onPointerDown={(e) => startTimelineDrag(e, 'window')}
                          title="Drag to shift blur time window"
                        />

                        {/* Left Green Trim Handle */}
                        <button
                          type="button"
                          className="bv-tl-handle is-left"
                          aria-label="Blur start time handle"
                          onPointerDown={(e) => startTimelineDrag(e, 'from')}
                        >
                          <ChevronLeft size={14} strokeWidth={2.8} />
                        </button>

                        {/* Right Green Trim Handle */}
                        <button
                          type="button"
                          className="bv-tl-handle is-right"
                          aria-label="Blur end time handle"
                          onPointerDown={(e) => startTimelineDrag(e, 'to')}
                        >
                          <ChevronRight size={14} strokeWidth={2.8} />
                        </button>
                      </div>
                    </>
                  )}

                  {/* Red Vertical Playhead with Top Triangle */}
                  <div
                    className="bv-playhead"
                    style={{ left: `${playheadPct}%` }}
                    onPointerDown={(e) => startTimelineDrag(e, 'scrub')}
                  >
                    <span className="bv-playhead-cap" />
                  </div>
                </div>
              </div>

              {notice && (
                <div className="bv-alert is-notice" role="status">
                  <CheckCircle2 size={15} />
                  <span>{notice}</span>
                </div>
              )}
              {error && (
                <div className="bv-alert is-error" role="alert">
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* RIGHT CONTROL SIDEBAR (VideoCandy-inspired) */}
            <aside className="bv-sidebar" aria-label="Blur Video Controls">
              <div className="bv-sidebar-head">
                <div className="bv-sidebar-title">
                  <Droplets size={18} />
                  <h2>Blur Video</h2>
                </div>
                <button
                  type="button"
                  className="bv-add-area-btn"
                  onClick={addBlurRegion}
                  disabled={stage === 'exporting'}
                  title="Add another blur area"
                >
                  <Plus size={14} />
                  <span>Add Area</span>
                </button>
              </div>

              <div className="bv-sidebar-body">
                {/* Multi-Region Switcher (compact & clean) */}
                {regions.length > 0 && (
                  <div className="bv-control-group">
                    <div className="bv-control-label-row">
                      <span className="bv-control-label">
                        Blur Areas ({regions.length})
                      </span>
                      {activeRegion && (
                        <div className="bv-region-mini-actions">
                          <button
                            type="button"
                            className="bv-icon-mini"
                            onClick={duplicateActiveRegion}
                            disabled={stage === 'exporting'}
                            title="Duplicate selected blur area"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            type="button"
                            className="bv-icon-mini"
                            onClick={() =>
                              updateActiveRegion({ enabled: !activeRegion.enabled })
                            }
                            disabled={stage === 'exporting'}
                            title={activeRegion.enabled ? 'Hide this area' : 'Show this area'}
                          >
                            {activeRegion.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                          </button>
                          {regions.length > 1 && (
                            <button
                              type="button"
                              className="bv-icon-mini is-danger"
                              onClick={() => deleteRegion(activeRegion.id)}
                              disabled={stage === 'exporting'}
                              title="Delete selected blur area"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="bv-region-chips">
                      {regions.map((reg, idx) => (
                        <button
                          key={reg.id}
                          type="button"
                          className={`bv-region-chip ${reg.id === activeRegion?.id ? 'is-active' : ''} ${!reg.enabled ? 'is-hidden' : ''}`}
                          onClick={() => setActiveRegionId(reg.id)}
                          disabled={stage === 'exporting'}
                        >
                          <span>Area {idx + 1}</span>
                          <small>{reg.strength}%</small>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeRegion && (
                  <>
                    {/* BLUR DURATION */}
                    <div className="bv-control-group">
                      <div className="bv-control-label-row">
                        <label className="bv-control-label">Blur duration</label>
                        <button
                          type="button"
                          className="bv-text-action"
                          onClick={setFullClipDuration}
                          disabled={stage === 'exporting'}
                        >
                          Full Clip
                        </button>
                      </div>

                      <div className="bv-duration-row">
                        <input
                          type="text"
                          inputMode="decimal"
                          className="bv-time-input"
                          value={startInput}
                          onChange={(e) => setStartInput(e.target.value)}
                          onBlur={commitStartInput}
                          onKeyDown={(e) => handleTimeInputKeyDown(e, commitStartInput)}
                          disabled={stage === 'exporting'}
                          aria-label="Blur start time"
                        />
                        <ArrowRight size={16} className="bv-duration-arrow" aria-hidden="true" />
                        <input
                          type="text"
                          inputMode="decimal"
                          className="bv-time-input"
                          value={endInput}
                          onChange={(e) => setEndInput(e.target.value)}
                          onBlur={commitEndInput}
                          onKeyDown={(e) => handleTimeInputKeyDown(e, commitEndInput)}
                          disabled={stage === 'exporting'}
                          aria-label="Blur end time"
                        />
                      </div>
                    </div>

                    {/* BLUR SHAPE (3 VideoCandy shape buttons: Square, Rounded, Circle) */}
                    <div className="bv-control-group">
                      <span className="bv-control-label">Blur shape</span>
                      <div className="bv-shape-grid" role="radiogroup" aria-label="Blur shape">
                        {(
                          [
                            { id: 'rectangle', label: 'Square' },
                            { id: 'rounded', label: 'Rounded' },
                            { id: 'circle', label: 'Circle' },
                          ] as { id: BlurShape; label: string }[]
                        ).map((opt) => {
                          const selected = activeRegion.shape === opt.id
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              className={`bv-shape-btn ${selected ? 'is-active' : ''}`}
                              onClick={() => updateActiveRegion({ shape: opt.id })}
                              disabled={stage === 'exporting'}
                              title={opt.label}
                            >
                              {opt.id === 'rectangle' && (
                                <span className="bv-shape-glyph is-square" aria-hidden="true" />
                              )}
                              {opt.id === 'rounded' && (
                                <span className="bv-shape-glyph is-rounded" aria-hidden="true" />
                              )}
                              {opt.id === 'circle' && (
                                <span className="bv-shape-glyph is-circle" aria-hidden="true" />
                              )}
                              <small>{opt.label}</small>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* BLUR STYLE */}
                    <div className="bv-control-group">
                      <span className="bv-control-label">Blur effect</span>
                      <div className="bv-style-tabs" role="radiogroup" aria-label="Blur effect style">
                        {(
                          [
                            { id: 'gaussian', label: 'Smooth', icon: Droplets },
                            { id: 'pixelate', label: 'Pixelate', icon: Grid2x2 },
                            { id: 'solid', label: 'Solid', icon: Square },
                          ] as { id: BlurStyle; label: string; icon: typeof Droplets }[]
                        ).map((opt) => {
                          const Icon = opt.icon
                          const selected = activeRegion.style === opt.id
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              className={`bv-style-tab ${selected ? 'is-active' : ''}`}
                              onClick={() => updateActiveRegion({ style: opt.id })}
                              disabled={stage === 'exporting'}
                            >
                              <Icon size={13} />
                              <span>{opt.label}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* BLUR STRENGTH (1% to 100%) */}
                    <div className="bv-control-group">
                      <div className="bv-control-label-row">
                        <label htmlFor="bv-strength-slider" className="bv-control-label">
                          Blur strength
                        </label>
                        <strong className="bv-strength-val">{activeRegion.strength}%</strong>
                      </div>

                      <input
                        id="bv-strength-slider"
                        type="range"
                        className="bv-range-slider"
                        min={1}
                        max={100}
                        step={1}
                        value={activeRegion.strength}
                        onChange={(e) =>
                          updateActiveRegion({ strength: Number(e.target.value) })
                        }
                        disabled={stage === 'exporting'}
                      />
                      <div className="bv-slider-ticks">
                        <span>Light</span>
                        <span>Medium</span>
                        <span>Heavy</span>
                      </div>
                    </div>

                    {/* EXPORT SETTINGS */}
                    <div className="bv-control-group bv-export-options">
                      <div className="bv-control-label-row">
                        <span className="bv-control-label">Output Format</span>
                        <div className="bv-format-toggle">
                          <button
                            type="button"
                            className={preferMp4 ? 'is-active' : ''}
                            onClick={() => setPreferMp4(true)}
                            disabled={stage === 'exporting'}
                          >
                            MP4
                          </button>
                          <button
                            type="button"
                            className={!preferMp4 ? 'is-active' : ''}
                            onClick={() => setPreferMp4(false)}
                            disabled={stage === 'exporting'}
                          >
                            WebM
                          </button>
                        </div>
                      </div>

                      <label className={`bv-checkbox-row ${!videoMeta?.hasAudio ? 'is-disabled' : ''}`}>
                        <input
                          type="checkbox"
                          checked={keepAudio && Boolean(videoMeta?.hasAudio)}
                          onChange={(e) => setKeepAudio(e.target.checked)}
                          disabled={!videoMeta?.hasAudio || stage === 'exporting'}
                        />
                        <span>Keep original audio track</span>
                      </label>
                    </div>
                  </>
                )}
              </div>

              {/* BOTTOM-PINNED EXPORT CTA */}
              <div className="bv-sidebar-footer">
                <button
                  type="button"
                  className="bv-export-btn"
                  onClick={handleExport}
                  disabled={stage === 'exporting'}
                >
                  {stage === 'exporting' ? (
                    <>
                      <LoaderCircle size={17} className="bv-spin" />
                      <span>EXPORTING {Math.round(exportProgress * 100)}%</span>
                    </>
                  ) : (
                    <>
                      <Download size={17} />
                      <span>EXPORT</span>
                    </>
                  )}
                </button>
                <p className="bv-privacy-foot">
                  <ShieldCheck size={13} /> Zero watermark · Processed privately on your device
                </p>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* ================================================================
          STAGE 4: EXPORT RESULT & DOWNLOAD SCREEN (VideoCandy-inspired)
          ================================================================ */}
      {stage === 'result' && exportResult && (
        <section className="bv-result-shell" aria-label="Blurred Video Ready">
          <div className="bv-result-card">
            {/* Left: Exported Video Preview */}
            <div className="bv-result-preview-col">
              <div className="bv-result-video-box">
                <video
                  ref={resultVideoRef}
                  src={exportResult.url}
                  onLoadedMetadata={() => {
                    if (resultVideoRef.current && Number.isFinite(resultVideoRef.current.duration)) {
                      setResultDuration(resultVideoRef.current.duration)
                    }
                  }}
                  onTimeUpdate={() => {
                    if (resultVideoRef.current) setResultTime(resultVideoRef.current.currentTime)
                  }}
                  onEnded={() => setResultPlaying(false)}
                  onClick={toggleResultPlay}
                  playsInline
                  muted={resultMuted}
                />
              </div>

              <div className="bv-result-controls">
                <button
                  type="button"
                  className="bv-play-btn"
                  onClick={toggleResultPlay}
                  aria-label={resultPlaying ? 'Pause preview' : 'Play preview'}
                >
                  {resultPlaying ? <Pause size={15} /> : <Play size={15} />}
                </button>

                <span className="bv-time-readout">
                  <strong>{formatPlaybackTime(resultTime)}</strong>
                  <span> / {formatPlaybackTime(resultDuration)}</span>
                </span>

                <input
                  type="range"
                  className="bv-result-scrubber"
                  min={0}
                  max={resultDuration || 1}
                  step={0.05}
                  value={resultTime}
                  onChange={(e) => {
                    const t = Number(e.target.value)
                    setResultTime(t)
                    if (resultVideoRef.current) resultVideoRef.current.currentTime = t
                  }}
                  aria-label="Seek exported video"
                />

                <button
                  type="button"
                  className="bv-audio-btn"
                  onClick={toggleResultMute}
                  aria-label={resultMuted ? 'Unmute preview' : 'Mute preview'}
                >
                  {resultMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
              </div>
            </div>

            {/* Right: Done Summary & Download CTA */}
            <div className="bv-result-info-col">
              <div className="bv-done-badge">
                <CheckCircle2 size={28} />
                <span>Done!</span>
              </div>

              <p className="bv-done-desc">
                The video <strong>&ldquo;{videoMeta?.name || 'video'}&rdquo;</strong> was
                successfully blurred with zero watermarks.
              </p>

              <div className="bv-result-stats">
                <div>
                  <small>Output File</small>
                  <strong>{exportResult.extension.toUpperCase()}</strong>
                </div>
                <div>
                  <small>File Size</small>
                  <strong>{formatFileSize(exportResult.size)}</strong>
                </div>
                <div>
                  <small>Blur Areas</small>
                  <strong>{regions.filter((r) => r.enabled).length}</strong>
                </div>
              </div>

              <button
                type="button"
                className="bv-download-btn"
                onClick={handleDownloadResult}
              >
                <Download size={18} />
                <span>DOWNLOAD FILE · {formatFileSize(exportResult.size)}</span>
              </button>

              <div className="bv-result-secondary-actions">
                <button
                  type="button"
                  className="bv-secondary-btn"
                  onClick={handleBackToEditing}
                >
                  <ArrowLeft size={15} />
                  <span>Back to editing</span>
                </button>

                <button
                  type="button"
                  className="bv-secondary-btn"
                  onClick={handleStartOver}
                >
                  <RotateCcw size={15} />
                  <span>Start Over</span>
                </button>
              </div>

              <div className="bv-watermark-free-note">
                <ShieldCheck size={15} />
                <span>100% watermark-free · rendered directly on your device</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          BELOW-THE-FOLD: FEATURES, HOW-TO, FAQ & RELATED TOOLS
          ================================================================ */}
      <div className="bv-content-sections">
        {/* Key Features */}
        <section className="bv-info-section" aria-labelledby="bv-features-heading">
          <div className="bv-section-head">
            <span className="bv-kicker">PRECISION VIDEO PRIVACY</span>
            <h2 id="bv-features-heading">Everything You Need to Blur Any Video</h2>
            <p>
              Hide faces, license plates, screens, watermarks, or sensitive details in seconds
              without installing heavy desktop software.
            </p>
          </div>

          <div className="bv-features-grid">
            <article className="bv-feature-card">
              <div className="bv-feature-icon">
                <Circle size={20} />
              </div>
              <h3>Square, Rounded &amp; Circle Masks</h3>
              <p>
                Pick crisp square, soft rounded-rectangle, or circular/elliptical blur regions and
                resize smoothly with 8-point handles.
              </p>
            </article>

            <article className="bv-feature-card">
              <div className="bv-feature-icon">
                <SlidersHorizontal size={20} />
              </div>
              <h3>Exact Timeline Control</h3>
              <p>
                Drag the green dual-handle filmstrip bracket or type exact MM:SS.cc timestamps so
                blur appears only when needed.
              </p>
            </article>

            <article className="bv-feature-card">
              <div className="bv-feature-icon">
                <Droplets size={20} />
              </div>
              <h3>Gaussian, Pixelate &amp; Solid</h3>
              <p>
                Dial smooth blur intensity from 1% to 100%, switch to mosaic pixelation, or apply
                opaque redaction across multiple areas.
              </p>
            </article>

            <article className="bv-feature-card">
              <div className="bv-feature-icon">
                <ShieldCheck size={20} />
              </div>
              <h3>100% Private &amp; Zero Watermarks</h3>
              <p>
                Every frame processes inside your browser tab — no cloud upload waits, no file
                retention, and no forced watermarks.
              </p>
            </article>
          </div>
        </section>

        {/* How It Works */}
        <section className="bv-info-section" aria-labelledby="bv-steps-heading">
          <div className="bv-section-head">
            <span className="bv-kicker">3 SIMPLE STEPS</span>
            <h2 id="bv-steps-heading">How to Blur a Video Online Free</h2>
          </div>

          <div className="bv-steps-grid">
            <div className="bv-step-card">
              <span className="bv-step-num">1</span>
              <h3>Upload Your Video</h3>
              <p>
                Select or drag an MP4, WebM, MOV, MKV, or AVI clip from your device — it opens
                instantly in the editor.
              </p>
            </div>
            <div className="bv-step-card">
              <span className="bv-step-num">2</span>
              <h3>Position &amp; Customize Blur</h3>
              <p>
                Drag and resize the blur box over faces or objects, pick your shape and strength,
                and set start/end timestamps on the timeline.
              </p>
            </div>
            <div className="bv-step-card">
              <span className="bv-step-num">3</span>
              <h3>Export &amp; Download</h3>
              <p>
                Click Export to render your blurred video locally in HD with zero watermarks and
                download immediately.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="bv-info-section" aria-labelledby="bv-faq-heading">
          <div className="bv-section-head">
            <span className="bv-kicker">COMMON QUESTIONS</span>
            <h2 id="bv-faq-heading">Blur Video — Frequently Asked Questions</h2>
          </div>

          <div className="bv-faq-list">
            {BLUR_VIDEO_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={idx} className={`bv-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="bv-faq-q"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} />
                  </button>
                  {isOpen && <div className="bv-faq-a">{item.a}</div>}
                </div>
              )
            })}
          </div>
        </section>

        {/* Related Tools */}
        <section className="bv-info-section" aria-labelledby="bv-related-heading">
          <div className="bv-section-head">
            <span className="bv-kicker">MORE VIDEO &amp; CREATIVE TOOLS</span>
            <h2 id="bv-related-heading">Explore Related ImgMojo Tools</h2>
          </div>

          <div className="bv-related-grid">
            <Link to="/watermark-remover" className="bv-related-card">
              <span className="bv-related-icon">
                <Droplets size={18} />
              </span>
              <strong>Watermark Remover</strong>
              <span>Erase logos, timestamps, and overlays from photos and videos.</span>
            </Link>

            <Link to="/Recorder" className="bv-related-card">
              <span className="bv-related-icon">
                <Video size={18} />
              </span>
              <strong>Screen Recorder</strong>
              <span>Record desktop screens, tabs, webcam, and teleprompter in HD.</span>
            </Link>

            <Link to="/shorts" className="bv-related-card">
              <span className="bv-related-icon">
                <Film size={18} />
              </span>
              <strong>YouTube to Shorts</strong>
              <span>Convert landscape clips into 9:16 vertical social shorts.</span>
            </Link>

            <Link to="/collage" className="bv-related-card">
              <span className="bv-related-icon">
                <Wand2 size={18} />
              </span>
              <strong>Photo &amp; Video Editor</strong>
              <span>Create multi-clip video collages, frames, and graphic edits.</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
