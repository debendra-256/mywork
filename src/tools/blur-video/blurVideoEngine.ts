import type { BlurRegion, ExportResult } from './types'

export const MAX_VIDEO_BYTES = 500 * 1024 * 1024 // 500 MB soft browser limit
export const ACCEPTED_VIDEO_EXTENSIONS = /\.(mp4|webm|mov|mkv|avi|m4v|ogv|ogg|mpg|mpeg|3gp|wmv|flv)$/i

/** Format seconds to MM:SS for playback bar */
export function formatPlaybackTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const totalSec = Math.floor(seconds)
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** Format seconds to MM:SS.cc (VideoCandy-style centisecond precision) */
export function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00.00'
  const clamped = Math.max(0, seconds)
  const mins = Math.floor(clamped / 60)
  const secs = Math.floor(clamped % 60)
  const centis = Math.min(99, Math.round((clamped - Math.floor(clamped)) * 100))
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`
}

/** Parse MM:SS.cc or SS.cc into seconds, returning null if invalid */
export function parseTimecode(input: string): number | null {
  const clean = input.trim()
  if (!clean) return null

  // Match MM:SS.cc or MM:SS
  const colonMatch = clean.match(/^(\d{1,3}):(\d{1,2})(?:\.(\d{1,3}))?$/)
  if (colonMatch) {
    const mins = parseInt(colonMatch[1], 10)
    const secs = parseInt(colonMatch[2], 10)
    if (secs >= 60) return null
    const fracStr = colonMatch[3] || '0'
    const frac = parseInt(fracStr.padEnd(2, '0').slice(0, 2), 10) / 100
    return mins * 60 + secs + frac
  }

  // Fallback: plain seconds (e.g. "4.5")
  const num = Number(clean)
  if (Number.isFinite(num) && num >= 0) return num
  return null
}

/** Format byte size into human-readable string */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/** Build clean output filename */
export function buildBlurredFileName(originalName: string, extension: string): string {
  const base = String(originalName || 'video')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9_-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 52)
  return `${base || 'video'}_blurred.${extension}`
}

/** Create a sensible default blur region matching VideoCandy's centered start */
export function createDefaultRegion(duration: number, index = 1): BlurRegion {
  const safeDur = Math.max(0.1, duration || 10)
  // For first region, default to full duration so users immediately see blur throughout,
  // or offset slightly if adding additional regions
  const offset = ((index - 1) * 0.04) % 0.2
  return {
    id: `blur-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: `Blur Area ${index}`,
    x: Math.min(0.65, 0.28 + offset),
    y: Math.min(0.62, 0.24 + offset),
    w: 0.44,
    h: 0.44,
    shape: 'rectangle',
    style: 'gaussian',
    strength: 35,
    startTime: 0,
    endTime: safeDur,
    enabled: true,
  }
}

/** Detect if a video element has an audio track */
export function detectVideoHasAudio(video: HTMLVideoElement): boolean {
  const v = video as HTMLVideoElement & {
    mozHasAudio?: boolean
    webkitAudioDecodedByteCount?: number
    audioTracks?: { length: number }
  }
  if (typeof v.mozHasAudio === 'boolean') return v.mozHasAudio
  if (v.audioTracks && typeof v.audioTracks.length === 'number') {
    return v.audioTracks.length > 0
  }
  if (typeof v.webkitAudioDecodedByteCount === 'number') {
    return v.webkitAudioDecodedByteCount > 0
  }
  // Default to true if browser cannot statically detect before playback
  return true
}

/** Helper to draw a rounded rectangle path compatible with all browsers */
function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Clip canvas context to a region's shape */
function clipRegionShape(
  ctx: CanvasRenderingContext2D,
  region: BlurRegion,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
) {
  if (region.shape === 'circle') {
    ctx.beginPath()
    ctx.ellipse(rx + rw / 2, ry + rh / 2, rw / 2, rh / 2, 0, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()
  } else if (region.shape === 'rounded') {
    const cornerRadius = Math.min(rw, rh) * 0.22
    traceRoundedRect(ctx, rx, ry, rw, rh, cornerRadius)
    ctx.clip()
  } else {
    ctx.beginPath()
    ctx.rect(rx, ry, rw, rh)
    ctx.closePath()
    ctx.clip()
  }
}

/** Reusable scratch canvases to avoid per-frame allocations during 30/60fps playback */
interface RenderScratch {
  blurCanvas: HTMLCanvasElement
  blurCtx: CanvasRenderingContext2D
  pixelCanvas: HTMLCanvasElement
  pixelCtx: CanvasRenderingContext2D
}

let cachedScratch: RenderScratch | null = null

function getScratchCanvases(): RenderScratch | null {
  if (typeof document === 'undefined') return null
  if (cachedScratch) return cachedScratch
  const blurCanvas = document.createElement('canvas')
  const pixelCanvas = document.createElement('canvas')
  const blurCtx = blurCanvas.getContext('2d')
  const pixelCtx = pixelCanvas.getContext('2d')
  if (!blurCtx || !pixelCtx) return null
  cachedScratch = { blurCanvas, blurCtx, pixelCanvas, pixelCtx }
  return cachedScratch
}

/**
 * Renders a single video frame onto `canvas` with all active blur regions applied
 * at the given `currentTime`.
 */
export function renderBlurredFrame(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  regions: BlurRegion[],
  currentTime: number,
  applyBlur: boolean,
): void {
  if (!video || !canvas || video.readyState < 2) return
  const vw = video.videoWidth
  const vh = video.videoHeight
  if (!vw || !vh) return

  if (canvas.width !== vw || canvas.height !== vh) {
    canvas.width = vw
    canvas.height = vh
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  // 1. Draw raw source video frame
  ctx.filter = 'none'
  ctx.drawImage(video, 0, 0, vw, vh)

  if (!applyBlur || regions.length === 0) return

  const scratch = getScratchCanvases()

  // 2. Render every enabled blur region whose time window covers currentTime
  for (const region of regions) {
    if (!region.enabled) continue
    if (currentTime < region.startTime - 0.02 || currentTime > region.endTime + 0.02) continue

    const rx = Math.max(0, Math.round(region.x * vw))
    const ry = Math.max(0, Math.round(region.y * vh))
    const rw = Math.min(vw - rx, Math.round(region.w * vw))
    const rh = Math.min(vh - ry, Math.round(region.h * vh))
    if (rw < 2 || rh < 2) continue

    const strengthRatio = Math.max(0.01, Math.min(1, region.strength / 100))

    ctx.save()
    clipRegionShape(ctx, region, rx, ry, rw, rh)

    if (region.style === 'solid') {
      // Opaque matte privacy redaction
      ctx.fillStyle = `rgba(15, 23, 42, ${0.45 + strengthRatio * 0.55})`
      ctx.fillRect(rx, ry, rw, rh)
    } else if (region.style === 'pixelate' && scratch) {
      // Crisp mosaic pixelation scaled to video resolution & strength
      const baseDim = Math.max(vw, vh)
      const blockSize = Math.max(4, Math.round((baseDim / 95) * (0.35 + strengthRatio * 2.4)))
      const pw = Math.max(1, Math.floor(rw / blockSize))
      const ph = Math.max(1, Math.floor(rh / blockSize))

      scratch.pixelCanvas.width = pw
      scratch.pixelCanvas.height = ph
      scratch.pixelCtx.imageSmoothingEnabled = true
      scratch.pixelCtx.drawImage(video, rx, ry, rw, rh, 0, 0, pw, ph)

      ctx.imageSmoothingEnabled = false
      ctx.drawImage(scratch.pixelCanvas, 0, 0, pw, ph, rx, ry, rw, rh)
      ctx.imageSmoothingEnabled = true
    } else {
      // Smooth Gaussian Blur:
      // Pad crop around region so edge pixels blur naturally without dark halo bleed
      const scaleFactor = Math.max(0.6, Math.min(2.2, Math.max(vw, vh) / 960))
      const blurPx = Math.max(2, Math.round((2 + strengthRatio * 42) * scaleFactor))
      const pad = Math.min(Math.max(blurPx * 2, 16), 96)

      if (scratch) {
        const sx = Math.max(0, rx - pad)
        const sy = Math.max(0, ry - pad)
        const sx2 = Math.min(vw, rx + rw + pad)
        const sy2 = Math.min(vh, ry + rh + pad)
        const sw = Math.max(2, sx2 - sx)
        const sh = Math.max(2, sy2 - sy)

        // Downscale slightly on very strong blur for buttery smooth real-time speed
        const downsample = blurPx > 20 ? 0.5 : 1
        const bw = Math.max(2, Math.round(sw * downsample))
        const bh = Math.max(2, Math.round(sh * downsample))

        scratch.blurCanvas.width = bw
        scratch.blurCanvas.height = bh
        scratch.blurCtx.save()
        scratch.blurCtx.filter = `blur(${Math.max(1, blurPx * downsample)}px)`
        // Stretch-draw slightly to avoid transparent border artifacts
        scratch.blurCtx.drawImage(video, sx, sy, sw, sh, 0, 0, bw, bh)
        scratch.blurCtx.restore()

        ctx.imageSmoothingEnabled = true
        ctx.drawImage(scratch.blurCanvas, 0, 0, bw, bh, sx, sy, sw, sh)
      } else {
        ctx.filter = `blur(${blurPx}px)`
        ctx.drawImage(video, 0, 0, vw, vh)
      }
    }

    ctx.restore()
  }
}

/**
 * Extracts `count` evenly spaced thumbnail frames across the video duration
 * for the VideoCandy-style bottom filmstrip timeline.
 */
export async function generateFilmstripThumbnails(
  videoUrl: string,
  duration: number,
  count = 10,
): Promise<string[]> {
  if (!videoUrl || !Number.isFinite(duration) || duration <= 0) return []

  const probe = document.createElement('video')
  probe.src = videoUrl
  probe.muted = true
  probe.playsInline = true
  probe.preload = 'auto'

  await new Promise<void>((resolve, reject) => {
    const onLoaded = () => {
      cleanup()
      resolve()
    }
    const onErr = () => {
      cleanup()
      reject(new Error('Failed to load video for filmstrip thumbnails.'))
    }
    const cleanup = () => {
      probe.removeEventListener('loadeddata', onLoaded)
      probe.removeEventListener('error', onErr)
    }
    probe.addEventListener('loadeddata', onLoaded)
    probe.addEventListener('error', onErr)
  })

  const thumbH = 64
  const aspect = probe.videoWidth && probe.videoHeight ? probe.videoWidth / probe.videoHeight : 16 / 9
  const thumbW = Math.max(48, Math.round(thumbH * aspect))
  const canvas = document.createElement('canvas')
  canvas.width = thumbW
  canvas.height = thumbH
  const ctx = canvas.getContext('2d')
  if (!ctx) return []

  const frames: string[] = []
  const safeMax = Math.max(0.01, duration - 0.05)

  for (let i = 0; i < count; i++) {
    const targetTime = count === 1 ? 0 : (safeMax * i) / (count - 1)
    await new Promise<void>((resolve) => {
      let settled = false
      const done = () => {
        if (settled) return
        settled = true
        probe.removeEventListener('seeked', done)
        resolve()
      }
      probe.addEventListener('seeked', done)
      setTimeout(done, 450)
      try {
        probe.currentTime = Math.min(safeMax, Math.max(0, targetTime))
      } catch {
        done()
      }
    })
    try {
      ctx.drawImage(probe, 0, 0, thumbW, thumbH)
      frames.push(canvas.toDataURL('image/jpeg', 0.65))
    } catch {
      // Skip unreadable frame
    }
  }

  probe.src = ''
  probe.load()
  return frames
}

/** Pick best supported MediaRecorder MIME type */
export function pickExportMimeType(preferMp4 = true): { mimeType: string; extension: string } {
  const candidates = preferMp4
    ? [
        { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
        { mimeType: 'video/mp4', extension: 'mp4' },
        { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
        { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
        { mimeType: 'video/webm', extension: 'webm' },
      ]
    : [
        { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
        { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
        { mimeType: 'video/webm', extension: 'webm' },
        { mimeType: 'video/mp4', extension: 'mp4' },
      ]

  if (typeof MediaRecorder !== 'undefined') {
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported(c.mimeType)) return c
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' }
}

/**
 * Exports the blurred video 100% locally in-browser using a dedicated hidden
 * playback video + Canvas + MediaRecorder (preserving audio when present).
 */
export function exportBlurredVideo(options: {
  sourceUrl: string
  originalName: string
  regions: BlurRegion[]
  duration: number
  preferMp4: boolean
  keepAudio: boolean
  onProgress: (ratio: number) => void
  onFramePreview?: (canvas: HTMLCanvasElement) => void
}): { promise: Promise<ExportResult>; cancel: () => void } {
  let cancelled = false
  let recorder: MediaRecorder | null = null
  let rafId = 0
  let exportVideo: HTMLVideoElement | null = null
  let audioCtx: AudioContext | null = null

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId)
    if (exportVideo) {
      exportVideo.pause()
      exportVideo.src = ''
      exportVideo.load()
      exportVideo = null
    }
    if (audioCtx) {
      void audioCtx.close().catch(() => {})
      audioCtx = null
    }
  }

  const cancel = () => {
    cancelled = true
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop()
      } catch {
        // Ignore stop errors
      }
    }
    cleanup()
  }

  const promise = new Promise<ExportResult>((resolve, reject) => {
    const run = async () => {
      if (typeof MediaRecorder === 'undefined') {
        throw new Error('Your browser does not support in-browser video recording (MediaRecorder). Please use Chrome, Edge, or Firefox.')
      }

      const video = document.createElement('video')
      exportVideo = video
      video.src = options.sourceUrl
      video.playsInline = true
      video.crossOrigin = 'anonymous'
      video.preload = 'auto'

      await new Promise<void>((res, rej) => {
        const onReady = () => {
          video.removeEventListener('loadeddata', onReady)
          video.removeEventListener('error', onErr)
          res()
        }
        const onErr = () => {
          video.removeEventListener('loadeddata', onReady)
          video.removeEventListener('error', onErr)
          rej(new Error('Could not decode video for export.'))
        }
        video.addEventListener('loadeddata', onReady)
        video.addEventListener('error', onErr)
      })

      if (cancelled) {
        reject(new Error('Export cancelled.'))
        return
      }

      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth || 1280
      canvas.height = video.videoHeight || 720

      // Paint first frame before starting captureStream
      video.currentTime = 0
      await new Promise<void>((res) => {
        const onSeeked = () => {
          video.removeEventListener('seeked', onSeeked)
          res()
        }
        video.addEventListener('seeked', onSeeked)
        setTimeout(res, 250)
      })
      renderBlurredFrame(video, canvas, options.regions, 0, true)

      const canvasStream = canvas.captureStream(30)

      // Preserve audio track silently via Web Audio API destination (avoids audible playback during export)
      if (options.keepAudio) {
        try {
          const AudioContextCtor =
            window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
          if (AudioContextCtor) {
            audioCtx = new AudioContextCtor()
            const source = audioCtx.createMediaElementSource(video)
            const dest = audioCtx.createMediaStreamDestination()
            source.connect(dest)
            dest.stream.getAudioTracks().forEach((track) => canvasStream.addTrack(track))
            video.muted = false
            video.volume = 1
          } else {
            video.muted = true
          }
        } catch {
          // Fallback: captureStream audio or mute
          video.muted = true
        }
      } else {
        video.muted = true
      }

      const { mimeType, extension } = pickExportMimeType(options.preferMp4)
      const videoBitsPerSecond = Math.min(12_000_000, Math.max(3_500_000, canvas.width * canvas.height * 4))

      recorder = new MediaRecorder(canvasStream, {
        mimeType,
        videoBitsPerSecond,
      })

      const chunks: Blob[] = []
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data)
      }

      recorder.onerror = () => {
        cleanup()
        reject(new Error('Video encoding encountered an error.'))
      }

      recorder.onstop = () => {
        cleanup()
        if (cancelled) {
          reject(new Error('Export cancelled.'))
          return
        }
        const blob = new Blob(chunks, { type: mimeType })
        const url = URL.createObjectURL(blob)
        const fileName = buildBlurredFileName(options.originalName, extension)
        options.onProgress(1)
        resolve({
          blob,
          url,
          fileName,
          size: blob.size,
          mimeType,
          extension,
          duration: video.duration || options.duration,
        })
      }

      recorder.start(150)

      try {
        await video.play()
      } catch {
        // Retry muted if autoplay policy blocked unmuted playback
        video.muted = true
        await video.play()
      }

      const totalDuration = video.duration || options.duration || 1

      const pump = () => {
        if (cancelled) return
        renderBlurredFrame(video, canvas, options.regions, video.currentTime, true)
        options.onFramePreview?.(canvas)
        options.onProgress(Math.min(0.99, video.currentTime / totalDuration))

        if (video.ended || video.currentTime >= totalDuration - 0.04) {
          video.pause()
          if (recorder && recorder.state !== 'inactive') {
            recorder.stop()
          }
          return
        }
        rafId = requestAnimationFrame(pump)
      }

      rafId = requestAnimationFrame(pump)
    }

    run().catch((err) => {
      cleanup()
      reject(err)
    })
  })

  return { promise, cancel }
}

/**
 * Generates a short animated demo WebM video locally in the browser
 * so visitors can test the Blur Video editor with 1 click!
 */
export async function generateDemoVideoFile(): Promise<File> {
  const width = 640
  const height = 360
  const fps = 24
  const durationSec = 5
  const totalFrames = fps * durationSec

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx || typeof MediaRecorder === 'undefined') {
    throw new Error('Demo video generator requires Canvas & MediaRecorder support.')
  }

  const stream = canvas.captureStream(fps)
  const { mimeType, extension } = pickExportMimeType(false)
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_500_000 })
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data)
  }

  const done = new Promise<File>((resolve) => {
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType })
      resolve(new File([blob], `sample-street-clip.${extension}`, { type: mimeType }))
    }
  })

  recorder.start(100)

  for (let i = 0; i < totalFrames; i++) {
    const t = i / totalFrames
    // Sky & road gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, width, height)
    bg.addColorStop(0, '#0f172a')
    bg.addColorStop(0.55, '#1e3a5f')
    bg.addColorStop(1, '#0b3b2c')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)

    // Subtle moving grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'
    ctx.lineWidth = 1
    for (let x = ((i * 6) % 48) - 48; x < width; x += 48) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
    }

    // Simulated privacy card / license plate / face subject to blur
    const cardX = 165 + Math.sin(t * Math.PI * 2) * 28
    const cardY = 82
    ctx.fillStyle = '#ffffff'
    traceRoundedRect(ctx, cardX, cardY, 310, 175, 16)
    ctx.fill()

    // Avatar badge
    ctx.fillStyle = '#0a9f62'
    ctx.beginPath()
    ctx.arc(cardX + 58, cardY + 62, 28, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 20px sans-serif'
    ctx.fillText('ID', cardX + 47, cardY + 69)

    // Sensitive demo text (great for visually testing blur!)
    ctx.fillStyle = '#0f172a'
    ctx.font = 'bold 18px sans-serif'
    ctx.fillText('ALEX MORGAN', cardX + 102, cardY + 55)
    ctx.fillStyle = '#475569'
    ctx.font = '13px monospace'
    ctx.fillText('PLATE: CA-7X9-402', cardX + 102, cardY + 80)
    ctx.fillStyle = '#ef4444'
    ctx.font = 'bold 14px monospace'
    ctx.fillText('CONFIDENTIAL #4829', cardX + 30, cardY + 132)
    ctx.fillStyle = '#64748b'
    ctx.font = '12px sans-serif'
    ctx.fillText('Drag the blur box over this card', cardX + 30, cardY + 156)

    // Timestamp watermark in bottom-right
    ctx.fillStyle = 'rgba(0,0,0,0.5)'
    ctx.fillRect(width - 130, height - 34, 118, 22)
    ctx.fillStyle = '#b8f25b'
    ctx.font = 'bold 12px monospace'
    ctx.fillText(`00:0${Math.floor(i / fps)}.${String(Math.floor(((i % fps) / fps) * 100)).padStart(2, '0')}`, width - 118, height - 19)

    await new Promise((r) => setTimeout(r, Math.round(1000 / fps)))
  }

  recorder.stop()
  return done
}
