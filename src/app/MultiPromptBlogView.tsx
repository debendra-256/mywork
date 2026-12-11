import { useMemo, useRef, useState, type ChangeEvent, type DragEvent, type PointerEvent } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Layers,
  Maximize2,
  Move,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { appConfig } from '../config/app.config'
import { downloadImageFile, imageAtWidth } from '../data/prompt-image'
import type { Prompt, PromptSection } from '../domain/prompt'
import { BloggerCommonText } from './BloggerCommonText'
import './MultiPromptBlogView.css'

export interface MultiPromptPlaceholder {
  raw: string
  key: string
  canonicalKey: string
  label: string
  defaultValue: string
}

export interface MultiPromptPosterSize {
  id: string
  label: string
  instruction: string
}

export interface MultiPromptPartyLogo {
  id: string
  name: string
  partyName: string
  src: string
  visualSpec: string
  colorTheme?: string
  hindiName?: string
  symbolName?: string
  keywords?: string
  aliases?: string[]
}

export interface MultiPromptPlacedEmblem {
  id: string
  partyId: string
  name: string
  src: string
  x: number
  y: number
  size: number
}

export interface MultiPromptCustomizerHelpers {
  posterSizes: MultiPromptPosterSize[]
  partyLogos: MultiPromptPartyLogo[]
  parsePlaceholders: (promptText: string) => MultiPromptPlaceholder[]
  applyCustomizations: (promptText: string, values: Record<string, string>) => string
  getPositionDescription: (x: number, y: number) => string
  getEmblemSizeDescription: (sizePx: number) => string
  downloadCompositePoster: (
    imageUrl: string,
    emblems: MultiPromptPlacedEmblem[],
    fileName: string,
  ) => Promise<boolean>
}

/** Renders prompt text cleanly with styled bold headings and bullets while keeping clipboard copy exact. */
function DecoratedPromptText({ text }: { text: string }) {
  const paragraphs = text.split(/\n{2,}/).filter(Boolean)
  return (
    <div className="mpb-prompt-lines">
      {paragraphs.map((para, pIdx) => {
        const lines = para.split('\n').filter(Boolean)
        return (
          <div key={pIdx} className="mpb-prompt-para">
            {lines.map((line, lIdx) => {
              const boldHeader = line.match(/^\*\*(.+?)\*\*:?$/)
              if (boldHeader) {
                return (
                  <div key={lIdx} className="mpb-prompt-subhead">
                    {boldHeader[1]}
                  </div>
                )
              }
              if (/^[-•]\s+/.test(line)) {
                return (
                  <div key={lIdx} className="mpb-prompt-bullet">
                    <span className="mpb-bullet-dot" aria-hidden="true" />
                    <span>{line.replace(/^[-•]\s+/, '')}</span>
                  </div>
                )
              }
              return (
                <p key={lIdx} className="mpb-prompt-line">
                  {line}
                </p>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

function PromptSectionCard({
  section,
  pageUrl,
  postTitle,
  postSlug,
  isBlogPolitical,
  isTarget = false,
  eagerLoad = false,
  helpers,
  onRecord,
  onOpenLightbox,
}: {
  section: PromptSection
  pageUrl: string
  postTitle: string
  postSlug: string
  isBlogPolitical: boolean
  isTarget?: boolean
  eagerLoad?: boolean
  helpers: MultiPromptCustomizerHelpers
  onRecord: (action: 'copy' | 'share') => void
  onOpenLightbox: (src: string, alt: string) => void
}) {
  const isSectionPolitical = useMemo(
    () =>
      isBlogPolitical ||
      /\b(political|politics|election|bjp|congress|party|candidate|mla|mp|rally|vote|neta|vidhan|lok sabha|sarpanch|mukhiya)\b/i.test(
        `${section.title ?? ''} ${section.promptText}`,
      ),
    [isBlogPolitical, section.title, section.promptText],
  )

  const placeholders = useMemo(
    () => helpers.parsePlaceholders(section.promptText),
    [helpers, section.promptText],
  )

  const [selectedPosterSize, setSelectedPosterSize] = useState('')
  const [customValues, setCustomValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const p of placeholders) initial[p.canonicalKey] = p.defaultValue
    return initial
  })

  // Political party logos & interactive placement state per prompt card
  const [placedEmblems, setPlacedEmblems] = useState<MultiPromptPlacedEmblem[]>([])
  const [selectedEmblemId, setSelectedEmblemId] = useState<string | null>(null)
  const [draggingEmblemId, setDraggingEmblemId] = useState<string | null>(null)
  const [isResizing, setIsResizing] = useState(false)
  const [resizingEmblemId, setResizingEmblemId] = useState<string | null>(null)
  const [resizeStart, setResizeStart] = useState<{ startX: number; startY: number; initialSize: number } | null>(null)
  const [isPosterDragOver, setIsPosterDragOver] = useState(false)
  const [customUploadedLogos, setCustomUploadedLogos] = useState<MultiPromptPartyLogo[]>([])
  const [partySearchQuery, setPartySearchQuery] = useState('')
  const [partyPage, setPartyPage] = useState(1)
  const [selectedParty, setSelectedParty] = useState('')

  const [copied, setCopied] = useState(false)
  const [copiedCustom, setCopiedCustom] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const posterRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)
  const LOGOS_PER_PAGE = 8

  const allPartyLogos = useMemo(
    () => [...helpers.partyLogos, ...customUploadedLogos],
    [helpers.partyLogos, customUploadedLogos],
  )

  const filteredPartyLogos = useMemo(() => {
    const q = partySearchQuery.trim().toLowerCase()
    if (!q) return allPartyLogos
    return allPartyLogos.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.partyName.toLowerCase().includes(q) ||
        (item.hindiName && item.hindiName.toLowerCase().includes(q)) ||
        (item.symbolName && item.symbolName.toLowerCase().includes(q)) ||
        (item.keywords && item.keywords.toLowerCase().includes(q)) ||
        (item.aliases && item.aliases.some((a) => a.toLowerCase().includes(q))),
    )
  }, [allPartyLogos, partySearchQuery])

  const totalPartyPages = Math.max(1, Math.ceil(filteredPartyLogos.length / LOGOS_PER_PAGE))
  const currentPageLogos = useMemo(() => {
    const start = (partyPage - 1) * LOGOS_PER_PAGE
    return filteredPartyLogos.slice(start, start + LOGOS_PER_PAGE)
  }, [filteredPartyLogos, partyPage])

  const selectedEmblem = useMemo(
    () => placedEmblems.find((e) => e.id === selectedEmblemId) || placedEmblems[placedEmblems.length - 1],
    [placedEmblems, selectedEmblemId],
  )

  const handleValueChange = (canonicalKey: string, val: string) => {
    setCustomValues((prev) => ({ ...prev, [canonicalKey]: val }))
  }

  const syncSymbolToVariables = (symbolLabel: string, visualDescription?: string) => {
    for (const p of placeholders) {
      const k = p.canonicalKey
      if (
        k === 'LOGO' ||
        k.includes('LOGO') ||
        k.includes('EMBLEM') ||
        k.includes('SYMBOL') ||
        k.includes('PARTY_FLAG') ||
        k === 'FLAG'
      ) {
        setCustomValues((prev) => ({
          ...prev,
          [k]: visualDescription ? `${symbolLabel} (${visualDescription})` : `${symbolLabel} party symbol`,
        }))
      }
    }
  }

  const addOrPlaceEmblem = (partyId: string, xPercent?: number, yPercent?: number, emblemSize = 58) => {
    const partyObj = allPartyLogos.find(
      (p) => p.id === partyId || (p.aliases && p.aliases.includes(partyId)),
    )
    if (!partyObj) return
    const defaultX = xPercent !== undefined ? xPercent : placedEmblems.length % 2 === 0 ? 14 : 84
    const defaultY = yPercent !== undefined ? yPercent : placedEmblems.length < 2 ? 14 : 76
    const newEmblem: MultiPromptPlacedEmblem = {
      id: `emb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      partyId: partyObj.id,
      name: partyObj.partyName,
      src: partyObj.src,
      x: Math.max(6, Math.min(94, Math.round(defaultX))),
      y: Math.max(6, Math.min(94, Math.round(defaultY))),
      size: emblemSize,
    }
    setPlacedEmblems((prev) => [...prev, newEmblem])
    setSelectedEmblemId(newEmblem.id)
    setSelectedParty(partyObj.id)
    syncSymbolToVariables(partyObj.partyName, partyObj.visualSpec)
  }

  const handleUploadPngLogo = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.type !== 'image/png' && !file.name.toLowerCase().endsWith('.png')) {
      flashStatus('Please upload a PNG image (.png) for the party logo.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      if (!dataUrl) return
      const cleanName = file.name.replace(/\.png$/i, '').replace(/[_-]+/g, ' ').trim() || 'Custom Logo'
      const newLogo: MultiPromptPartyLogo = {
        id: `uploaded_${Date.now()}`,
        name: cleanName.slice(0, 18),
        partyName: cleanName,
        src: dataUrl,
        symbolName: 'Uploaded PNG',
        visualSpec: `the uploaded custom emblem "${cleanName}" inside a clean circular white badge`,
      }
      setCustomUploadedLogos((prev) => [...prev, newLogo])
      const defaultX = placedEmblems.length % 2 === 0 ? 14 : 84
      const defaultY = placedEmblems.length < 2 ? 14 : 76
      const newEmblem: MultiPromptPlacedEmblem = {
        id: `emb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        partyId: newLogo.id,
        name: newLogo.partyName,
        src: dataUrl,
        x: defaultX,
        y: defaultY,
        size: 58,
      }
      setPlacedEmblems((prev) => [...prev, newEmblem])
      setSelectedEmblemId(newEmblem.id)
      setSelectedParty(newLogo.id)
      syncSymbolToVariables(newLogo.partyName, newLogo.visualSpec)
    }
    reader.readAsDataURL(file)
  }

  const handlePosterDragOver = (e: DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handlePosterDrop = (e: DragEvent) => {
    e.preventDefault()
    setIsPosterDragOver(false)
    const partyId = e.dataTransfer.getData('text/party-id')
    if (partyId && posterRef.current) {
      const rect = posterRef.current.getBoundingClientRect()
      const xPercent = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100))
      const yPercent = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100))
      addOrPlaceEmblem(partyId, xPercent, yPercent)
    }
  }

  const handleEmblemPointerDown = (e: PointerEvent, id: string) => {
    if (
      (e.target as HTMLElement).closest('.poster-resize-handle') ||
      (e.target as HTMLElement).closest('.emblem-delete-btn')
    ) {
      return
    }
    e.preventDefault()
    e.stopPropagation()
    setSelectedEmblemId(id)
    setDraggingEmblemId(id)
    try {
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }

  const handleEmblemPointerMove = (e: PointerEvent, id: string) => {
    if (draggingEmblemId !== id || !posterRef.current) return
    const rect = posterRef.current.getBoundingClientRect()
    const xPercent = Math.max(6, Math.min(94, Math.round(((e.clientX - rect.left) / rect.width) * 100)))
    const yPercent = Math.max(6, Math.min(94, Math.round(((e.clientY - rect.top) / rect.height) * 100)))
    setPlacedEmblems((prev) => prev.map((emb) => (emb.id === id ? { ...emb, x: xPercent, y: yPercent } : emb)))
  }

  const handleEmblemPointerUp = (e: PointerEvent, id: string) => {
    if (draggingEmblemId === id) {
      setDraggingEmblemId(null)
      try {
        ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
    }
  }

  const handleResizePointerDown = (e: PointerEvent, emblem: MultiPromptPlacedEmblem) => {
    e.preventDefault()
    e.stopPropagation()
    setIsResizing(true)
    setResizingEmblemId(emblem.id)
    setSelectedEmblemId(emblem.id)
    setResizeStart({
      startX: e.clientX,
      startY: e.clientY,
      initialSize: emblem.size,
    })
    try {
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }

  const handleResizePointerMove = (e: PointerEvent) => {
    if (!isResizing || !resizingEmblemId || !resizeStart) return
    const dx = e.clientX - resizeStart.startX
    const dy = e.clientY - resizeStart.startY
    const delta = (dx + dy) / 2
    const newSize = Math.max(28, Math.min(240, Math.round(resizeStart.initialSize + delta * 1.6)))
    setPlacedEmblems((prev) =>
      prev.map((emb) => (emb.id === resizingEmblemId ? { ...emb, size: newSize } : emb)),
    )
  }

  const handleResizePointerUp = (e: PointerEvent) => {
    if (isResizing) {
      setIsResizing(false)
      setResizingEmblemId(null)
      setResizeStart(null)
      try {
        ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
    }
  }

  const removeEmblem = (id: string) => {
    setPlacedEmblems((prev) => prev.filter((e) => e.id !== id))
    if (selectedEmblemId === id) setSelectedEmblemId(null)
  }

  const updateSelectedEmblemSize = (nextSize: number) => {
    if (!selectedEmblem) return
    const clamped = Math.max(28, Math.min(240, nextSize))
    setPlacedEmblems((prev) =>
      prev.map((emb) => (emb.id === selectedEmblem.id ? { ...emb, size: clamped } : emb)),
    )
  }

  const effectiveText = useMemo(() => {
    const valuesForCustomization: Record<string, string> = { ...customValues }

    const resolveMeta = (partyId: string, fallbackName: string) => {
      const obj = allPartyLogos.find((l) => l.id === partyId)
      const isUp = partyId.startsWith('uploaded_')
      const displayName = obj?.partyName || fallbackName
      const visualSpec =
        obj?.visualSpec ||
        `a circular white party emblem badge featuring the "${displayName}" symbol with high-contrast artwork`
      return { displayName, visualSpec, isUp }
    }

    for (const p of placeholders) {
      const k = p.canonicalKey
      if (
        k === 'LOGO' ||
        k.includes('LOGO') ||
        k.includes('EMBLEM') ||
        k.includes('SYMBOL') ||
        k.includes('PARTY_FLAG') ||
        k === 'FLAG'
      ) {
        if (placedEmblems.length > 0) {
          valuesForCustomization[k] = placedEmblems
            .map((e) => {
              const meta = resolveMeta(e.partyId, e.name)
              return `${meta.displayName} (${meta.visualSpec})`
            })
            .join(' and ')
        } else if (selectedParty) {
          const meta = resolveMeta(selectedParty, selectedParty)
          valuesForCustomization[k] = `${meta.displayName} (${meta.visualSpec})`
        }
      }
    }

    const base = helpers.applyCustomizations(section.promptText, valuesForCustomization)
    const instructions: string[] = []

    if (selectedPosterSize) {
      const sizeOpt = helpers.posterSizes.find((s) => s.id === selectedPosterSize)
      if (sizeOpt?.instruction) {
        instructions.push(`- Poster Size / Aspect Ratio: ${sizeOpt.instruction}`)
      }
    }

    if (placedEmblems.length > 0) {
      const symbolLines = placedEmblems.map((emb, idx) => {
        const pos = helpers.getPositionDescription(emb.x, emb.y)
        const sizeDesc = helpers.getEmblemSizeDescription(emb.size)
        const meta = resolveMeta(emb.partyId, emb.name)
        const prefix = placedEmblems.length > 1 ? `Symbol #${idx + 1}` : 'Party Symbol / Emblem'
        if (meta.isUp) {
          return `- ${prefix} (Uploaded Custom Symbol "${meta.displayName}" — ${pos} [x: ${emb.x}%, y: ${emb.y}%], ${sizeDesc}): Render ${meta.visualSpec}. Place this uploaded symbol badge at the ${pos} of the poster (${sizeDesc}), reproducing the exact symbol silhouette, line art, and color palette from the uploaded reference PNG image with crisp high-contrast edges.`
        }
        return `- ${prefix} (${meta.displayName} — ${pos} [x: ${emb.x}%, y: ${emb.y}%], ${sizeDesc}): Render ${meta.visualSpec}. Place this circular emblem badge cleanly at the ${pos} of the poster (${sizeDesc}) with sharp, high-contrast edges and clear visibility against the background.`
      })
      instructions.push(...symbolLines)
    }

    if (instructions.length > 0) {
      return `${base}\n\nExact Image Generation Instructions:\n${instructions.join('\n')}`
    }
    return base
  }, [
    customValues,
    allPartyLogos,
    placeholders,
    placedEmblems,
    selectedParty,
    helpers,
    section.promptText,
    selectedPosterSize,
  ])

  const isCustomized = useMemo(() => {
    const hasVarChange = placeholders.some(
      (p) => (customValues[p.canonicalKey] ?? p.defaultValue) !== p.defaultValue,
    )
    return Boolean(hasVarChange || selectedPosterSize || placedEmblems.length > 0 || selectedParty)
  }, [placeholders, customValues, selectedPosterSize, placedEmblems.length, selectedParty])

  const handleResetDefaults = () => {
    const resetVars: Record<string, string> = {}
    for (const p of placeholders) resetVars[p.canonicalKey] = p.defaultValue
    setCustomValues(resetVars)
    setSelectedPosterSize('')
    setPlacedEmblems([])
    setSelectedEmblemId(null)
    setSelectedParty('')
    setPartySearchQuery('')
    setPartyPage(1)
  }

  const badgeNum = String(section.index).padStart(2, '0')
  const heading = section.title || `${postTitle} — Style #${section.index}`
  const anchorUrl = `${pageUrl}#${section.id}`
  const imgUrl = section.image ? (imageAtWidth(section.image, 1200) || section.image) : undefined

  const flashStatus = (msg: string) => {
    setStatusMsg(msg)
    window.setTimeout(() => setStatusMsg((cur) => (cur === msg ? '' : cur)), 3200)
  }

  const handleCopy = async (isCustomBtn = false) => {
    if (!effectiveText) return
    try {
      await navigator.clipboard.writeText(effectiveText)
      onRecord('copy')
      if (isCustomBtn) {
        setCopiedCustom(true)
        window.setTimeout(() => setCopiedCustom(false), 1800)
      } else {
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
      }
    } catch {
      flashStatus('Clipboard blocked. Select and copy the prompt manually.')
    }
  }

  const handleDownload = async () => {
    if (!section.image || downloading) return
    setDownloading(true)
    try {
      const targetUrl = imageAtWidth(section.image, 1600) || section.image
      const fileName = `${postSlug.replace(/\.html$/i, '')}-prompt-${section.index}.jpg`
      if (placedEmblems.length > 0) {
        const ok = await helpers.downloadCompositePoster(targetUrl, placedEmblems, fileName)
        if (!ok) await downloadImageFile(targetUrl, fileName)
      } else {
        await downloadImageFile(targetUrl, fileName)
      }
      setDownloadSuccess(true)
      window.setTimeout(() => setDownloadSuccess(false), 2000)
    } catch {
      flashStatus('Could not download image directly. Try right-clicking the preview image.')
    } finally {
      setDownloading(false)
    }
  }

  const handleOpenAi = (label: string, url: string) => {
    if (effectiveText && navigator.clipboard?.writeText) {
      void navigator.clipboard
        .writeText(effectiveText)
        .then(() => {
          onRecord('copy')
          flashStatus(`Prompt ${badgeNum} copied! Paste it into ${label}.`)
        })
        .catch(() => {
          flashStatus(`Opened ${label}. Copy Prompt ${badgeNum} above to paste.`)
        })
    }
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleShareSection = async () => {
    const shareTitle = `${heading} | ${appConfig.appName}`
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${heading}\n\n${effectiveText}`,
          url: anchorUrl,
        })
        onRecord('share')
        return
      } catch (err: any) {
        if (err?.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(anchorUrl)
      onRecord('share')
      flashStatus(`ImgMojo link for Prompt ${badgeNum} copied!`)
    } catch {
      flashStatus('Could not copy link.')
    }
  }

  const quickAiTargets = appConfig.promptSharing.aiTools.filter(
    (t) => t.id === 'chatgpt' || t.id === 'gemini',
  )

  return (
    <article className={`mpb-card${isTarget ? ' is-target-section' : ''}`} id={section.id}>
      <header className="mpb-card-header">
        <div className="mpb-card-title-group">
          <span className="mpb-index-pill">
            <Sparkles size={12} /> Prompt {badgeNum}
          </span>
          <h2 className="mpb-card-title">{heading}</h2>
        </div>
        <button
          type="button"
          className="mpb-share-mini"
          onClick={handleShareSection}
          title="Share ImgMojo link to this prompt"
        >
          <Share2 size={14} />
          <span>Share</span>
        </button>
      </header>

      <div className={`mpb-card-grid ${imgUrl ? 'has-media' : 'no-media'}`}>
        {/* LEFT COLUMN: INTERACTIVE POSTER PREVIEW */}
        {imgUrl && (
          <div className="mpb-left-col">
            <div
              ref={posterRef}
              className={`mpb-media-frame ${isSectionPolitical ? 'is-drop-enabled' : ''} ${isPosterDragOver ? 'is-drag-over' : ''}`}
              onDragOver={isSectionPolitical ? handlePosterDragOver : undefined}
              onDragEnter={isSectionPolitical ? () => setIsPosterDragOver(true) : undefined}
              onDragLeave={isSectionPolitical ? () => setIsPosterDragOver(false) : undefined}
              onDrop={isSectionPolitical ? handlePosterDrop : undefined}
            >
              <img
                src={imgUrl}
                alt={section.imageAlt || heading}
                loading={eagerLoad || section.index <= 2 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
              />

              {isSectionPolitical && placedEmblems.map((emblem) => {
                const isSelected = selectedEmblemId === emblem.id
                return (
                  <div
                    key={emblem.id}
                    className={`poster-symbol-overlay ${isSelected ? 'is-selected' : ''} ${draggingEmblemId === emblem.id ? 'is-dragging' : ''}`}
                    style={{
                      left: `${emblem.x}%`,
                      top: `${emblem.y}%`,
                      width: `${emblem.size}px`,
                      height: `${emblem.size}px`,
                    }}
                    onPointerDown={(e) => handleEmblemPointerDown(e, emblem.id)}
                    onPointerMove={(e) => handleEmblemPointerMove(e, emblem.id)}
                    onPointerUp={(e) => handleEmblemPointerUp(e, emblem.id)}
                    onPointerCancel={(e) => handleEmblemPointerUp(e, emblem.id)}
                    title={`Drag to move "${emblem.name}". Drag bottom-right corner handle to resize.`}
                  >
                    <div className="poster-symbol-badge">
                      <img src={emblem.src} alt={emblem.name} draggable={false} />
                    </div>

                    {/* Interactive Corner Resize Handle */}
                    <div
                      className="poster-resize-handle"
                      onPointerDown={(e) => handleResizePointerDown(e, emblem)}
                      onPointerMove={handleResizePointerMove}
                      onPointerUp={handleResizePointerUp}
                      onPointerCancel={handleResizePointerUp}
                      title="Drag corner handle to resize logo"
                    >
                      <span className="resize-handle-dot" />
                    </div>

                    <button
                      type="button"
                      className="emblem-delete-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        removeEmblem(emblem.id)
                      }}
                      title="Remove emblem"
                      aria-label={`Remove ${emblem.name}`}
                    >
                      <X size={11} />
                    </button>

                    <span className="poster-symbol-drag-hint">
                      <Move size={9} /> {emblem.size}px
                    </span>
                  </div>
                )
              })}

              <button
                type="button"
                className="mpb-zoom-btn"
                onClick={() =>
                  onOpenLightbox(imageAtWidth(section.image!, 1600) || imgUrl, section.imageAlt || heading)
                }
                aria-label={`View full size image for ${heading}`}
              >
                <Maximize2 size={13} />
                <span>Full Preview</span>
              </button>
            </div>

            {isSectionPolitical && placedEmblems.length > 0 && selectedEmblem && (
              <div className="mpb-emblem-controls">
                <label className="mpb-emblem-size-label">
                  <span>Logo Size ({selectedEmblem.size}px)</span>
                  <input
                    type="range"
                    min={28}
                    max={240}
                    value={selectedEmblem.size}
                    onChange={(e) => updateSelectedEmblemSize(Number(e.target.value))}
                  />
                </label>
                <button
                  type="button"
                  className="mpb-emblem-clear-btn"
                  onClick={() => {
                    setPlacedEmblems([])
                    setSelectedEmblemId(null)
                  }}
                >
                  <Trash2 size={12} /> Clear All
                </button>
              </div>
            )}

            <div className="mpb-media-actions">
              <button
                type="button"
                className="detail-cover-btn detail-cover-btn-download"
                onClick={handleDownload}
                disabled={downloading}
              >
                {downloadSuccess ? <Check size={14} /> : <Download size={14} />}
                <span>{downloading ? 'Downloading…' : downloadSuccess ? 'Downloaded!' : 'Download image'}</span>
              </button>
              <button
                type="button"
                className="detail-cover-btn detail-cover-btn-customize"
                onClick={() => {
                  void handleCopy(true)
                  firstInputRef.current?.focus()
                }}
              >
                {copiedCustom ? <Check size={14} /> : <Sparkles size={14} />}
                <span>{copiedCustom ? 'Copied Prompt!' : 'Customize & Copy'}</span>
              </button>
            </div>
          </div>
        )}

        {/* RIGHT COLUMN: FULL DYNAMIC CUSTOMIZER SCREEN + DECORATED PROMPT BOX */}
        <div className="mpb-right-col">
          {/* DYNAMIC CUSTOMIZE PROMPT & POSTER SETTINGS SCREEN */}
          <div className="prompt-customizer-card mpb-customizer-card">
            <div className="prompt-customizer-header">
              <div className="prompt-customizer-title-group">
                <span className="prompt-customizer-badge-icon">
                  <Sparkles size={16} />
                </span>
                <div>
                  <h3 className="prompt-customizer-title">Customize Prompt &amp; Poster Settings</h3>
                  <p className="prompt-customizer-subtitle">
                    {isSectionPolitical
                      ? 'Select poster size, party flag & customize variables in real-time'
                      : 'Select poster size & customize variables in real-time'}
                  </p>
                </div>
              </div>
              {isCustomized && (
                <button
                  type="button"
                  className="prompt-customizer-reset"
                  onClick={handleResetDefaults}
                  title="Reset customized settings for this prompt"
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="prompt-customizer-sections">
              {/* 1. Poster Size / Format Dropdown (For Every Prompt) */}
              <div className="prompt-customizer-field prompt-size-field">
                <label htmlFor={`poster-size-${section.id}`} className="prompt-customizer-label">
                  <span className="field-name">
                    <Layers size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                    Poster Size / Format
                  </span>
                  <span className="field-required-tag">For Every Post</span>
                </label>
                <div className="prompt-customizer-select-wrapper">
                  <select
                    id={`poster-size-${section.id}`}
                    className="prompt-customizer-select"
                    value={selectedPosterSize}
                    onChange={(e) => setSelectedPosterSize(e.target.value)}
                  >
                    {helpers.posterSizes.map((size) => (
                      <option key={size.id} value={size.id}>
                        {size.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="prompt-select-arrow" />
                </div>
              </div>

              {/* 2. Template Variables (when {{PLACEHOLDER}} exists in this prompt) */}
              {placeholders.length > 0 && (
                <div className="prompt-customizer-variables-block">
                  <div className="prompt-customizer-section-subhead">
                    <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                    Template Variables
                  </div>
                  <div className="prompt-customizer-inputs">
                    {placeholders.map((p, idx) => (
                      <div key={p.canonicalKey} className="prompt-customizer-field">
                        <label
                          htmlFor={`field-${section.id}-${p.canonicalKey}`}
                          className="prompt-customizer-label"
                        >
                          <span className="field-name">{p.label}</span>
                          {p.defaultValue && (
                            <span className="field-default-tag" title={`Default: ${p.defaultValue}`}>
                              Default: {p.defaultValue}
                            </span>
                          )}
                        </label>
                        <div className="prompt-customizer-input-wrapper">
                          <input
                            id={`field-${section.id}-${p.canonicalKey}`}
                            ref={idx === 0 ? firstInputRef : undefined}
                            type="text"
                            className="prompt-customizer-text-input"
                            value={customValues[p.canonicalKey] ?? p.defaultValue}
                            placeholder={p.defaultValue || `Enter ${p.label}...`}
                            onChange={(e) => handleValueChange(p.canonicalKey, e.target.value)}
                          />
                          {customValues[p.canonicalKey] && (
                            <button
                              type="button"
                              className="prompt-customizer-clear-btn"
                              onClick={() => handleValueChange(p.canonicalKey, '')}
                              title="Clear"
                              aria-label={`Clear ${p.label}`}
                            >
                              <X size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Party Logos & Emblems (For Political Blogs / Political Prompts) */}
              {isSectionPolitical && (
                <div className="prompt-party-section">
                  <div className="prompt-party-header">
                    <div className="prompt-party-title-row">
                      <span className="prompt-party-title">PARTY LOGOS &amp; EMBLEMS</span>
                      <span className="prompt-party-count">{allPartyLogos.length}</span>
                      <span className="prompt-political-badge">Political Blog</span>
                      <button
                        type="button"
                        className="prompt-party-upload-btn"
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload custom party logo or emblem (PNG format)"
                      >
                        <Upload size={12} />
                        <span>Upload PNG</span>
                      </button>
                    </div>
                    <span className="prompt-party-hint">
                      Search by party name, Hindi name, or election symbol (e.g. कमल, साइकिल, तीर, झाड़ू). Drag logo onto poster or click to place it:
                    </span>
                  </div>

                  <div className="prompt-party-search-bar">
                    <Search size={14} className="prompt-party-search-icon" />
                    <input
                      type="text"
                      value={partySearchQuery}
                      onChange={(e) => {
                        setPartySearchQuery(e.target.value)
                        setPartyPage(1)
                      }}
                      placeholder="Search party or symbol (e.g. BJP, Kamal, Cycle, AAP, तीर...)"
                      className="prompt-party-search-input"
                    />
                    {partySearchQuery && (
                      <button
                        type="button"
                        className="prompt-party-search-clear"
                        onClick={() => {
                          setPartySearchQuery('')
                          setPartyPage(1)
                        }}
                        title="Clear search"
                      >
                        <X size={12} />
                      </button>
                    )}
                    {partySearchQuery && (
                      <span className="prompt-party-search-matches">
                        {filteredPartyLogos.length} found
                      </span>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,.png"
                    onChange={handleUploadPngLogo}
                    style={{ display: 'none' }}
                  />

                  {currentPageLogos.length > 0 ? (
                    <div className="prompt-party-logo-grid">
                      {currentPageLogos.map((item) => {
                        const countOnPoster = placedEmblems.filter(
                          (e) =>
                            e.partyId === item.id || (item.aliases && item.aliases.includes(e.partyId)),
                        ).length
                        const isUploaded = item.id.startsWith('uploaded_')
                        return (
                          <button
                            key={item.id}
                            type="button"
                            draggable={true}
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/party-id', item.id)
                              e.dataTransfer.effectAllowed = 'copy'
                            }}
                            className={`prompt-party-chip ${countOnPoster > 0 ? 'is-selected' : ''} ${isUploaded ? 'is-custom-uploaded' : ''}`}
                            onClick={() => addOrPlaceEmblem(item.id)}
                            title={`Drag onto poster or click to add ${item.partyName}`}
                          >
                            <span className="prompt-party-thumb">
                              <img src={item.src} alt={item.name} loading="lazy" />
                              {countOnPoster > 0 && (
                                <span className="prompt-party-check">
                                  {countOnPoster > 1 ? countOnPoster : <Check size={10} />}
                                </span>
                              )}
                            </span>
                            <span className="prompt-party-name">
                              {item.name}
                              {isUploaded && <span className="uploaded-png-badge">PNG</span>}
                            </span>
                            {item.symbolName && (
                              <span className="prompt-party-subtag" title={item.symbolName}>
                                {item.symbolName.split('(')[0].trim()}
                              </span>
                            )}
                          </button>
                        )
                      })}

                      <button
                        type="button"
                        className="prompt-party-chip prompt-party-other-chip"
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload another party emblem or logo (PNG format)"
                      >
                        <span className="prompt-party-thumb prompt-party-other-thumb">
                          <Upload size={18} />
                        </span>
                        <span className="prompt-party-name">OTHER...</span>
                        <span className="prompt-party-subtag">PNG Upload</span>
                      </button>
                    </div>
                  ) : (
                    <div className="prompt-party-empty-search">
                      <span>No party symbol matching &ldquo;{partySearchQuery}&rdquo;</span>
                      <button
                        type="button"
                        className="prompt-party-reset-search"
                        onClick={() => {
                          setPartySearchQuery('')
                          setPartyPage(1)
                        }}
                      >
                        Show all symbols ({allPartyLogos.length})
                      </button>
                    </div>
                  )}

                  {totalPartyPages > 1 && (
                    <div className="prompt-party-pagination">
                      <button
                        type="button"
                        className="prompt-party-page-nav-btn"
                        disabled={partyPage <= 1}
                        onClick={() => setPartyPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft size={14} />
                        <span>Prev</span>
                      </button>
                      <div className="prompt-party-page-pills">
                        {Array.from({ length: totalPartyPages }, (_, i) => i + 1).map((pg) => (
                          <button
                            key={pg}
                            type="button"
                            className={`prompt-party-page-pill ${pg === partyPage ? 'is-active' : ''}`}
                            onClick={() => setPartyPage(pg)}
                          >
                            {pg}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="prompt-party-page-nav-btn"
                        disabled={partyPage >= totalPartyPages}
                        onClick={() => setPartyPage((p) => Math.min(totalPartyPages, p + 1))}
                      >
                        <span>Next</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="prompt-customizer-action-row">
              <button
                type="button"
                className="prompt-customizer-btn-primary"
                onClick={() => void handleCopy(true)}
              >
                {copiedCustom ? <Check size={16} /> : <Sparkles size={16} />}
                <span>{copiedCustom ? 'Copied Customized Prompt!' : 'Customize & Copy Prompt'}</span>
                <ArrowRight size={15} />
              </button>
              <span className="prompt-customizer-hint">
                ✨ Customizations are applied automatically when you copy
              </span>
            </div>
          </div>

          {/* DECORATED LIVE PROMPT BOX */}
          {section.promptText && (
            <div className="mpb-prompt-shell">
              <div className="mpb-prompt-box">
                <div className="mpb-prompt-topbar">
                  <div className="mpb-prompt-label">
                    <span className="mpb-prompt-dot" aria-hidden="true" />
                    <span>AI PROMPT {badgeNum}</span>
                    <span className="mpb-prompt-tag">READY TO COPY</span>
                  </div>
                  <button
                    type="button"
                    className={`mpb-copy-top-btn ${copied ? 'is-copied' : ''}`}
                    onClick={() => void handleCopy(false)}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? 'Copied!' : 'Copy Prompt'}</span>
                  </button>
                </div>

                <div className="mpb-prompt-content">
                  <DecoratedPromptText text={effectiveText} />
                </div>

                <div className="mpb-prompt-footer">
                  <button
                    type="button"
                    className={`mpb-btn-primary ${copied ? 'is-copied' : ''}`}
                    onClick={() => void handleCopy(false)}
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    <span>{copied ? 'Copied to Clipboard' : 'Copy Prompt'}</span>
                  </button>

                  <div className="mpb-ai-launchers">
                    {quickAiTargets.map((target) => (
                      <button
                        key={target.id}
                        type="button"
                        className="mpb-ai-btn"
                        onClick={() => handleOpenAi(target.label, target.url)}
                      >
                        <span>Try in {target.label}</span>
                        <ArrowUpRight size={13} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {statusMsg && (
                <p className="mpb-status-msg" role="status">
                  {statusMsg}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export function MultiPromptBlogView({
  prompt,
  sections,
  activeSectionId,
  pageUrl,
  isPolitical,
  helpers,
  onSelectSection,
  onRecord,
}: {
  prompt: Prompt
  sections: PromptSection[]
  activeSectionId?: string
  hashtags?: string[]
  pageUrl: string
  isPolitical: boolean
  helpers: MultiPromptCustomizerHelpers
  onSelectSection?: (sectionId: string | null) => void
  onRecord: (action: 'copy' | 'share') => void
}) {
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null)
  const activeSection = useMemo(() => {
    if (!activeSectionId) return null
    return sections.find((s) => s.id === activeSectionId) ?? null
  }, [activeSectionId, sections])

  const activeIdx = activeSection ? sections.findIndex((s) => s.id === activeSection.id) : -1
  const prevSection = activeIdx > 0 ? sections[activeIdx - 1] : null
  const nextSection = activeIdx >= 0 && activeIdx < sections.length - 1 ? sections[activeIdx + 1] : null
  const siblingSections = useMemo(
    () => (activeSection ? sections.filter((s) => s.id !== activeSection.id) : []),
    [activeSection, sections],
  )

  const handleSelectSection = (sectionId: string | null) => {
    if (onSelectSection) {
      onSelectSection(sectionId)
      return
    }
    if (sectionId) {
      window.location.hash = `#${sectionId}`
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }

  return (
    <div className="mpb-article">
      {activeSection ? (
        <>
          {/* FOCUSED SINGLE-PROMPT NAVIGATION BAR */}
          <div className="mpb-focus-bar" role="region" aria-label="Selected prompt navigation">
            <div className="mpb-focus-meta">
              <span className="mpb-focus-pill">
                <Sparkles size={12} />
                <span>
                  Prompt {String(activeSection.index).padStart(2, '0')} of {String(sections.length).padStart(2, '0')}
                </span>
              </span>
              <span className="mpb-focus-post-title" title={prompt.title}>
                {prompt.title}
              </span>
            </div>
            <div className="mpb-focus-actions">
              {prevSection && (
                <button
                  type="button"
                  className="mpb-focus-btn"
                  onClick={() => handleSelectSection(prevSection.id)}
                  title={`Previous: ${prevSection.title || `Prompt ${prevSection.index}`}`}
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>
              )}
              {nextSection && (
                <button
                  type="button"
                  className="mpb-focus-btn"
                  onClick={() => handleSelectSection(nextSection.id)}
                  title={`Next: ${nextSection.title || `Prompt ${nextSection.index}`}`}
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              )}
              <button
                type="button"
                className="mpb-focus-btn mpb-focus-btn-all"
                onClick={() => handleSelectSection(null)}
              >
                <Layers size={13} />
                <span>View all {sections.length} prompts</span>
              </button>
            </div>
          </div>

          {/* EXACT CLICKED PROMPT CARD */}
          <div className="mpb-list mpb-list-focused" id="prompt-sections-start">
            <div key={`${prompt.id}-${activeSection.id}`} className="mpb-post-unit">
              <PromptSectionCard
                key={`${prompt.id}-${activeSection.id}`}
                section={activeSection}
                pageUrl={pageUrl}
                postTitle={prompt.title}
                postSlug={prompt.slug}
                isBlogPolitical={isPolitical}
                isTarget={true}
                eagerLoad={true}
                helpers={helpers}
                onRecord={onRecord}
                onOpenLightbox={(src, alt) => setLightbox({ src, alt })}
              />
            </div>
          </div>

          {/* MORE PROMPTS IN THIS SAME POST */}
          {siblingSections.length > 0 && (
            <section className="mpb-siblings" aria-label="More prompts from this post">
              <div className="mpb-siblings-head">
                <div>
                  <h3>More prompts in this post</h3>
                  <p>Click any image below to jump straight to that exact prompt.</p>
                </div>
                <button
                  type="button"
                  className="mpb-focus-btn mpb-focus-btn-all"
                  onClick={() => handleSelectSection(null)}
                >
                  <Layers size={13} />
                  <span>Show all {sections.length}</span>
                </button>
              </div>
              <div className="mpb-siblings-grid">
                {siblingSections.map((sec) => {
                  const thumbUrl = sec.image ? (imageAtWidth(sec.image, 480) || sec.image) : undefined
                  const label = sec.title || `${prompt.title} — Style #${sec.index}`
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      className="mpb-sibling-card"
                      onClick={() => handleSelectSection(sec.id)}
                      title={label}
                    >
                      <div className="mpb-sibling-thumb">
                        {thumbUrl ? (
                          <img src={thumbUrl} alt={sec.imageAlt || label} loading="lazy" decoding="async" />
                        ) : (
                          <Sparkles size={20} />
                        )}
                        <span className="mpb-sibling-num">#{String(sec.index).padStart(2, '0')}</span>
                      </div>
                      <span className="mpb-sibling-title">{label}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          )}

          {/* COMMON OVERVIEW TEXT BELOW SO THE CLICKED PROMPT STAYS FIRST */}
          {prompt.commonTextHtml && (
            <BloggerCommonText
              html={prompt.commonTextHtml}
              jumpTargetId="prompt-sections-start"
              promptCount={sections.length}
            />
          )}
        </>
      ) : (
        <>
          {/* COMMON INTRODUCTORY TEXT FROM LEADING <text>...</text> BLOCK */}
          {prompt.commonTextHtml && (
            <BloggerCommonText
              html={prompt.commonTextHtml}
              jumpTargetId="prompt-sections-start"
              promptCount={sections.length}
            />
          )}

          {/* MULTI-PROMPT CARDS LIST */}
          <div className="mpb-list" id="prompt-sections-start">
            {sections.map((section, idx) => (
              <div key={`${prompt.id}-${section.id}`} className="mpb-post-unit">
                {idx > 0 && (
                  <div className="mpb-post-divider" role="separator" aria-label={`Post ${section.index} of ${sections.length}`}>
                    <span className="mpb-divider-line" aria-hidden="true" />
                    <span className="mpb-divider-pill">
                      Post {String(section.index).padStart(2, '0')} of {String(sections.length).padStart(2, '0')}
                    </span>
                    <span className="mpb-divider-line" aria-hidden="true" />
                  </div>
                )}
                <PromptSectionCard
                  key={`${prompt.id}-${section.id}`}
                  section={section}
                  pageUrl={pageUrl}
                  postTitle={prompt.title}
                  postSlug={prompt.slug}
                  isBlogPolitical={isPolitical}
                  isTarget={false}
                  eagerLoad={section.index <= 2}
                  helpers={helpers}
                  onRecord={onRecord}
                  onOpenLightbox={(src, alt) => setLightbox({ src, alt })}
                />
              </div>
            ))}
          </div>
        </>
      )}

      {/* COMPACT 3-STEP HOW-TO STRIP */}
      <section className="mpb-howto" aria-label="How to use these prompts">
        <h3>How to use these prompts with your own photo</h3>
        <div className="mpb-howto-grid">
          <div className="mpb-howto-step">
            <strong>1. Customize the settings</strong>
            <p>Pick your poster size, fill in any name/text fields, or place a party logo on the preview.</p>
          </div>
          <div className="mpb-howto-step">
            <strong>2. Copy the prompt</strong>
            <p>Click Customize &amp; Copy Prompt or Try in ChatGPT / Gemini right inside the card.</p>
          </div>
          <div className="mpb-howto-step">
            <strong>3. Upload a clear photo</strong>
            <p>Attach a front-facing photo in good lighting to generate your personalized poster.</p>
          </div>
        </div>
      </section>

      {/* LIGHTBOX PREVIEW MODAL */}
      {lightbox && (
        <div
          className="mpb-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.alt}
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="mpb-lightbox-close"
            onClick={() => setLightbox(null)}
            aria-label="Close image preview"
          >
            <X size={20} />
          </button>
          <img src={lightbox.src} alt={lightbox.alt} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  )
}
