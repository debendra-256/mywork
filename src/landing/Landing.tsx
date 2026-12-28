import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crop,
  FileText,
  Image,
  Layers,
  LayoutGrid,
  Sparkles,
  Video,
  Wand2,
  Zap,
} from 'lucide-react'
import { appConfig } from '../config/app.config'
import { ToolGlyph } from '../config/toolIcons'
import type { ToolDefinition } from '../config/ToolsConfig'
import { useTools } from '../config/toolSettings'
import { promptCatalog } from '../data/prompt-catalog'
import { imageAtWidth, responsiveImage } from '../data/prompt-image'
import { defaultSideMenus, type MenuItem, type SideMenuSection } from '../data/side-menus'
import { DEFAULT_TRENDING_TOOL_IDS, useTrendingTodaySettings } from '../data/trending-today'
import { hasPromptLibraryHashtag, usePromptLibraryVisible } from '../data/prompt-library'
import { hasAiBlogsHashtag, hasBlogsHashtag, isPosterPrompt, promptHref, promptTags, type Prompt } from '../domain/prompt'

interface CategoryCardItem {
  id: string
  title: string
  text: string
  tint: 'image' | 'video' | 'pdf' | 'generators' | 'editing' | 'utilities'
  toolId?: string
  toolIds?: string[]
  href?: string
  toggleAll?: boolean
}

const categories: CategoryCardItem[] = [
  {
    id: 'image',
    title: 'Image Tools',
    text: 'Edit, enhance & convert',
    tint: 'image',
    toolId: 'collage',
    toolIds: ['collage', 'poster', 'image-converter', 'passport-photo', 'certificate-generator'],
  },
  {
    id: 'video',
    title: 'Video Tools',
    text: 'Record, edit & compress',
    tint: 'video',
    toolId: 'shorts',
    toolIds: ['shorts', 'blur-video', 'screen-recorder', 'video-downloader'],
  },
  {
    id: 'pdf',
    title: 'PDF Tools',
    text: 'View, convert & manage',
    tint: 'pdf',
    toolId: 'resume-builder',
    toolIds: ['resume-builder', 'unlock-pdf'],
    href: '/resume-builder',
  },
  {
    id: 'generators',
    title: 'Generators',
    text: 'QR, text, images & more',
    tint: 'generators',
    toolId: 'qr-code',
    toolIds: ['qr-code', 'prompt-generator', 'emoji-text', 'fakechat', 'certificate-generator'],
  },
  {
    id: 'editing',
    title: 'Editing Tools',
    text: 'Crop, resize & modify',
    tint: 'editing',
    toolId: 'image-cropper',
    toolIds: ['image-cropper', 'image-resizer', 'compress-image', 'remove-object', 'watermark-remover'],
  },
  {
    id: 'utilities',
    title: 'Utilities',
    text: 'Everyday useful tools',
    tint: 'utilities',
    toggleAll: true,
  },
]

interface TrendingToolCardMeta {
  shortTitle?: string
  subtitle: string
  badge: string
  tone: 'indigo' | 'amber' | 'rose' | 'emerald' | 'sky' | 'violet' | 'orange' | 'cyan'
  image?: string
}

const TRENDING_TOOL_META: Record<string, TrendingToolCardMeta> = {
  'screen-recorder': {
    shortTitle: 'Screenshare + Teleprompter',
    subtitle: 'Screen & teleprompter',
    badge: 'Live',
    tone: 'sky',
    image: '/images/trending-tool-screenshare.webp',
  },
  fakechat: {
    shortTitle: 'Fake Chat',
    subtitle: 'WhatsApp, X, Messenger & Instagram',
    badge: 'Fun',
    tone: 'emerald',
    image: '/images/trending-tool-fakechat.webp?v=2',
  },
  collage: {
    shortTitle: 'Photo Video Editor',
    subtitle: 'Photo & video collage',
    badge: 'Studio',
    tone: 'violet',
    image: '/images/trending-tool-collage.webp',
  },
  'resume-builder': {
    shortTitle: 'Resume Builder',
    subtitle: 'Pro PDF resume',
    badge: 'Popular',
    tone: 'indigo',
  },
  'certificate-generator': {
    shortTitle: 'Certificate Maker',
    subtitle: 'Custom awards',
    badge: 'Free',
    tone: 'amber',
  },
  'cricket-scorecard': {
    shortTitle: 'Cricket Scorecard',
    subtitle: 'Live match card',
    badge: 'Pro',
    tone: 'rose',
  },
  'unlock-pdf': {
    shortTitle: 'Unlock PDF',
    subtitle: 'Remove PDF passwords',
    badge: 'Fast',
    tone: 'emerald',
  },
  'qr-code': {
    shortTitle: 'QR Generator',
    subtitle: 'Custom branded QR',
    badge: 'Free',
    tone: 'violet',
  },
  poster: {
    shortTitle: 'Create Poster',
    subtitle: 'AI banner designer',
    badge: 'Hot',
    tone: 'indigo',
  },
  shorts: {
    shortTitle: 'Shorts Maker',
    subtitle: 'Long video to shorts',
    badge: 'New',
    tone: 'rose',
  },
  'blur-video': {
    shortTitle: 'Blur Video',
    subtitle: 'Blur faces & objects free',
    badge: 'New',
    tone: 'emerald',
  },
  'compress-image': {
    shortTitle: 'Compress Image',
    subtitle: 'Shrink size fast',
    badge: 'Fast',
    tone: 'orange',
  },
  'image-resizer': {
    shortTitle: 'Image Resizer',
    subtitle: 'Exact pixel sizing',
    badge: 'Free',
    tone: 'rose',
  },
  'image-converter': {
    shortTitle: 'Image Converter',
    subtitle: 'PNG, JPG & WebP',
    badge: 'Free',
    tone: 'emerald',
  },
  'image-cropper': {
    shortTitle: 'Image Cropper',
    subtitle: 'Custom aspect ratios',
    badge: 'Free',
    tone: 'cyan',
  },
  'remove-object': {
    shortTitle: 'Object Remover',
    subtitle: 'Clean up photos',
    badge: 'AI',
    tone: 'sky',
  },
  'watermark-remover': {
    shortTitle: 'Watermark Fix',
    subtitle: 'Erase logos cleanly',
    badge: 'AI',
    tone: 'violet',
  },
  'prompt-generator': {
    shortTitle: 'Prompt Studio',
    subtitle: 'Craft viral prompts',
    badge: 'AI',
    tone: 'amber',
  },
  'passport-photo': {
    shortTitle: 'Passport Photo',
    subtitle: 'Print-ready ID sheet',
    badge: 'Free',
    tone: 'rose',
  },
}

const FALLBACK_TRENDING_TOOL_ORDER = [
  ...DEFAULT_TRENDING_TOOL_IDS,
  'poster',
  'screen-recorder',
  'qr-code',
  'collage',
  'unlock-pdf',
  'shorts',
]

const POLITICAL_FALLBACK_PROMPTS = promptCatalog.filter(
  (p) =>
    p.category.toLowerCase().includes('politic') ||
    (p.hashtags ?? []).some((h) => h.toLowerCase().includes('politic'))
)

const TRENDING_EVENT_LEAD_DAYS = 5
const MS_PER_DAY = 24 * 60 * 60 * 1000

const MONTH_INDEX: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
}

function loadMenuSections(): SideMenuSection[] {
  try {
    const stored =
      typeof window === 'undefined' ? null : window.localStorage.getItem(appConfig.storage.sideMenusKey)
    if (!stored) return defaultSideMenus
    const parsed = JSON.parse(stored) as SideMenuSection[]
    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every((section) => section.id && section.title && Array.isArray(section.items))
    ) {
      return parsed
    }
  } catch {
    /* Fall back to shipped menus if storage is unavailable or invalid. */
  }
  return defaultSideMenus
}

function parseEventTiming(timing?: string): { year?: number; month: number; day: number } | null {
  const clean = (timing ?? '').trim()
  if (!clean) return null

  // ISO format: YYYY-MM-DD or YYYY/MM/DD
  const iso = clean.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/)
  if (iso) {
    return { year: Number(iso[1]), month: Number(iso[2]) - 1, day: Number(iso[3]) }
  }

  // Day Month [Year]: e.g. "26 January", "8 March", "23rd April 2026"
  const dayFirst = clean.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([a-zA-Z]+)(?:[,\s]+(\d{4}))?$/i)
  if (dayFirst) {
    const month = MONTH_INDEX[dayFirst[2].toLowerCase()]
    if (month !== undefined) {
      return {
        year: dayFirst[3] ? Number(dayFirst[3]) : undefined,
        month,
        day: Number(dayFirst[1]),
      }
    }
  }

  // Month Day [Year]: e.g. "April 23", "December 25, 2026"
  const monthFirst = clean.match(/^([a-zA-Z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:[,\s]+(\d{4}))?$/i)
  if (monthFirst) {
    const month = MONTH_INDEX[monthFirst[1].toLowerCase()]
    if (month !== undefined) {
      return {
        year: monthFirst[3] ? Number(monthFirst[3]) : undefined,
        month,
        day: Number(monthFirst[2]),
      }
    }
  }

  // Numeric DD/MM[/YYYY] or DD-MM[-YYYY]
  const numeric = clean.match(/^(\d{1,2})[-/](\d{1,2})(?:[-/](\d{4}))?$/)
  if (numeric) {
    let day = Number(numeric[1])
    let month = Number(numeric[2])
    if (day <= 12 && month > 12) {
      ;[day, month] = [month, day]
    }
    return {
      year: numeric[3] ? Number(numeric[3]) : undefined,
      month: month - 1,
      day,
    }
  }

  return null
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (month < 0 || month > 11 || day < 1 || day > 31) return false
  const d = new Date(Date.UTC(year, month, day))
  return d.getUTCFullYear() === year && d.getUTCMonth() === month && d.getUTCDate() === day
}

function getDaysUntilEventTiming(timing: string | undefined, now: Date): number | null {
  const parsed = parseEventTiming(timing)
  if (!parsed) return null

  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const candidateYears =
    parsed.year !== undefined ? [parsed.year] : [now.getFullYear(), now.getFullYear() + 1]

  let bestDiff: number | null = null
  for (const year of candidateYears) {
    if (!isValidCalendarDate(year, parsed.month, parsed.day)) continue
    const targetUtc = Date.UTC(year, parsed.month, parsed.day)
    const diffDays = Math.round((targetUtc - todayUtc) / MS_PER_DAY)
    if (diffDays >= 0 && diffDays <= TRENDING_EVENT_LEAD_DAYS) {
      if (bestDiff === null || diffDays < bestDiff) {
        bestDiff = diffDays
      }
    }
  }
  return bestDiff
}

function normalizeHashtagKey(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

function getEventHashtagKeys(item: MenuItem): string[] {
  const keys = new Set<string>()
  const add = (raw: string) => {
    const key = normalizeHashtagKey(raw)
    if (key.length >= 3) keys.add(key)
  }

  add(item.name)
  for (const part of item.name.split(/[/&,|]+/)) {
    const trimmed = part.trim()
    if (!trimmed) continue
    add(trimmed)
    const stripped = trimmed.replace(/^(?:international|national|world)\s+/i, '').trim()
    if (stripped && stripped !== trimmed) add(stripped)
  }

  return [...keys]
}

function tagMatchesEventKeys(rawTag: string, eventKeys: string[]): boolean {
  const norm = normalizeHashtagKey(rawTag)
  if (!norm) return false
  if (eventKeys.includes(norm)) return true

  // Also match festive variants like #HappyDiwali, #RepublicDay2026, #MerryChristmasPoster
  let core = norm.replace(/^(?:happy|shubh|merry|jai)/, '')
  let prev = ''
  while (core !== prev) {
    prev = core
    core = core.replace(
      /(?:20\d{2}|posters?|wishes|greetings?|special|status|banners?|prompts?|celebrations?|festival)$/,
      ''
    )
  }
  return Boolean(core) && eventKeys.includes(core)
}

function getUpcomingEventPosts(
  prompts: Prompt[],
  menuSections: SideMenuSection[],
  now: Date = new Date()
): { posts: Prompt[]; eventNames: string[] } {
  const upcomingItems = menuSections
    .flatMap((section) => section.items)
    .map((item) => ({ item, daysUntil: getDaysUntilEventTiming(item.timing, now) }))
    .filter((entry): entry is { item: MenuItem; daysUntil: number } => entry.daysUntil !== null)
    .sort((a, b) => a.daysUntil - b.daysUntil)

  if (upcomingItems.length === 0) return { posts: [], eventNames: [] }

  const posts: Prompt[] = []
  const eventNames: string[] = []
  const seen = new Set<string>()
  for (const { item } of upcomingItems) {
    if (posts.length >= 6) break
    const eventKeys = getEventHashtagKeys(item)
    if (eventKeys.length === 0) continue
    let matchedForEvent = false
    for (const p of prompts) {
      if (posts.length >= 6) break
      if (!p.image || seen.has(p.id)) continue
      if (promptTags(p).some((tag) => tagMatchesEventKeys(tag, eventKeys))) {
        seen.add(p.id)
        posts.push(p)
        matchedForEvent = true
      }
    }
    if (matchedForEvent && !eventNames.includes(item.name)) {
      eventNames.push(item.name)
    }
  }
  return { posts, eventNames }
}

export function HomeLanding({
  onOpenTool,
  onNavigate,
  allPrompts = [],
  politicalPrompts = [],
}: {
  onJump?: (id: string) => void
  onOpenTool?: (toolId: string) => void
  onNavigate: (href: string) => void
  allPrompts?: Prompt[]
  politicalPrompts?: Prompt[]
  onSelectCategory?: (category: string) => void
}) {
  const { utility, libraryMenu, feature } = useTools()
  const trendingSettings = useTrendingTodaySettings()
  const promptLibraryVisible = usePromptLibraryVisible()

  const { dailyPromptsCount, freeTemplatesCount } = useMemo(() => {
    const politicalIds = new Set(politicalPrompts.map((p) => p.id))
    const visibleAll = allPrompts.filter((p) => Boolean(p.image) && !isPosterPrompt(p))
    const visiblePolitical = politicalPrompts.filter((p) => Boolean(p.image) && !isPosterPrompt(p))
    const visibleNonPolitical = visibleAll.filter(
      (p) => !politicalIds.has(p.id) && !hasPromptLibraryHashtag(p) && !hasAiBlogsHashtag(p) && !hasBlogsHashtag(p)
    )
    return {
      dailyPromptsCount: visibleNonPolitical.length,
      freeTemplatesCount: visiblePolitical.length,
    }
  }, [allPrompts, politicalPrompts])
  const allTools = useMemo(
    () => [
      ...utility,
      ...libraryMenu.filter((tool) => tool.load || tool.href),
      ...feature,
    ],
    [utility, libraryMenu, feature]
  )

  // Trending Today prioritizes upcoming Event/Festival posters (within 5 days before date, matched by hashtag),
  // then displays Admin-selected posts and fills with Political hashtag posts in the same 6-slot strip area
  const { trendingPoliticalPosts, trendingEventLabel } = useMemo(() => {
    const result: Array<{ id: string; title: string; image?: string; imageAlt?: string; slug: string; sectionAnchor?: string }> = []
    const seen = new Set<string>()

    const normalizeImageKey = (url?: string): string =>
      (url ?? '')
        .trim()
        .replace(/\/s\d+(?:-[a-z0-9-]+)?\//i, '/s0/')
        .replace(/=s\d+(?:-[a-z0-9-]+)?$/i, '=s0')
        .toLowerCase()

    const findMatchingPrompt = (
      idOrSlug: string,
      preferredImage?: string,
      preferredSlug?: string
    ) => {
      const pools = [allPrompts, politicalPrompts, promptCatalog]
      const imageKey = normalizeImageKey(preferredImage)
      const matchesPost = (p: Prompt) =>
        p.id === idOrSlug ||
        p.parentId === idOrSlug ||
        p.slug === idOrSlug ||
        (Boolean(preferredSlug) && p.slug === preferredSlug)

      // Prefer exact ID match first (e.g. already pinned to a specific section ID)
      for (const pool of pools) {
        const exactId = pool.find((p) => p.id === idOrSlug)
        if (exactId) return exactId
      }

      // If we have a snapshot image, match the exact expanded section carrying that image
      if (imageKey) {
        for (const pool of pools) {
          const byImage = pool.find((p) => matchesPost(p) && normalizeImageKey(p.image) === imageKey)
          if (byImage) return byImage
        }
      }

      // Fall back to the first matching prompt for that post ID or slug
      for (const pool of pools) {
        const fallback = pool.find(matchesPost)
        if (fallback) return fallback
      }
      return undefined
    }

    // 0. Upcoming Events / Festivals (within 5 days before event date) matched by hashtag
    const promptPool = (allPrompts.length > 0 ? allPrompts : politicalPrompts).filter(
      (p) => !hasPromptLibraryHashtag(p) && !hasAiBlogsHashtag(p) && !hasBlogsHashtag(p)
    )
    const { posts: upcomingEventPosts, eventNames } = getUpcomingEventPosts(
      promptPool,
      loadMenuSections()
    )
    for (const p of upcomingEventPosts) {
      if (result.length >= 6) break
      if (p.image && !seen.has(p.id)) {
        seen.add(p.id)
        result.push(p)
      }
    }

    // 1. Admin-pinned post IDs (in exact admin order)
    for (const pinnedId of trendingSettings.postIds) {
      const snapshot = trendingSettings.customItems.find((c) => c.id === pinnedId || c.slug === pinnedId)
      const found = findMatchingPrompt(pinnedId, snapshot?.image, snapshot?.slug)
      if (found && found.image && !seen.has(found.id)) {
        seen.add(found.id)
        result.push(found)
      } else if (snapshot && snapshot.image && !seen.has(snapshot.id)) {
        seen.add(snapshot.id)
        result.push(snapshot)
      }
    }

    // 2. Any extra custom items saved by Admin
    for (const custom of trendingSettings.customItems) {
      const resolved = findMatchingPrompt(custom.id, custom.image, custom.slug)
      const candidate = resolved && resolved.image ? resolved : custom
      if (candidate.image && !seen.has(candidate.id)) {
        seen.add(candidate.id)
        result.push(candidate)
      }
    }

    // 3. Fill remaining slots up to 6 with Political hashtag posts
    for (const p of politicalPrompts) {
      if (result.length >= 6) break
      if (p.image && !seen.has(p.id)) {
        seen.add(p.id)
        result.push(p)
      }
    }

    // 4. Fallback political catalog items if fewer than 6
    for (const p of POLITICAL_FALLBACK_PROMPTS) {
      if (result.length >= 6) break
      if (p.image && !seen.has(p.id)) {
        seen.add(p.id)
        result.push(p)
      }
    }

    return {
      trendingPoliticalPosts: result.slice(0, 3),
      trendingEventLabel: eventNames.join(', '),
    }
  }, [allPrompts, politicalPrompts, trendingSettings])

  const trendingTools = useMemo(() => {
    const byId = new Map<string, ToolDefinition>()
    for (const tool of allTools) {
      if (tool.enabled === false || byId.has(tool.id)) continue
      byId.set(tool.id, tool)
    }

    const picked: ToolDefinition[] = []
    const seen = new Set<string>()
    const addById = (id: string) => {
      if (picked.length >= 3 || seen.has(id)) return
      const match = byId.get(id)
      if (!match) return
      seen.add(id)
      picked.push(match)
    }

    for (const id of trendingSettings.toolIds) addById(id)
    for (const id of FALLBACK_TRENDING_TOOL_ORDER) addById(id)
    for (const tool of byId.values()) {
      if (picked.length >= 3) break
      if (!seen.has(tool.id)) {
        seen.add(tool.id)
        picked.push(tool)
      }
    }
    return picked
  }, [allTools, trendingSettings.toolIds])

  const openTrendingTool = useCallback(
    (tool: ToolDefinition) => {
      if (tool.placement === 'utility' && onOpenTool) {
        onOpenTool(tool.id)
        return
      }
      if (tool.href && /^https?:/i.test(tool.href)) {
        window.open(tool.href, '_blank', 'noopener,noreferrer')
        return
      }
      if (tool.href) {
        onNavigate(tool.href)
      }
    },
    [onNavigate, onOpenTool]
  )

  // Prompt Library attaches strictly to Blogger/library posts carrying the #PromptLibrary hashtag
  const promptLibraryPosts = useMemo(() => {
    if (!promptLibraryVisible) return []
    const result: Prompt[] = []
    const seen = new Set<string>()
    for (const p of allPrompts) {
      if (!hasPromptLibraryHashtag(p) || isPosterPrompt(p) || hasBlogsHashtag(p)) continue
      if (seen.has(p.id)) continue
      seen.add(p.id)
      result.push(p)
    }
    return result
  }, [allPrompts, promptLibraryVisible])

  const promptLibraryMarqueeItems = useMemo(() => {
    if (promptLibraryPosts.length === 0) return []
    if (promptLibraryPosts.length >= 4) return promptLibraryPosts
    const filled: Prompt[] = []
    while (filled.length < 4) {
      filled.push(...promptLibraryPosts)
    }
    return filled
  }, [promptLibraryPosts])

  const promptLibraryScrollerRef = useRef<HTMLDivElement>(null)
  const promptLibraryGroupRef = useRef<HTMLDivElement>(null)
  const libraryPausedRef = useRef(false)
  const libraryScrollPosRef = useRef(0)
  const libraryAnimCancelRef = useRef<(() => void) | null>(null)
  const libraryManualAnimatingRef = useRef(false)

  useEffect(() => {
    const scroller = promptLibraryScrollerRef.current
    if (!scroller || promptLibraryMarqueeItems.length === 0) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    let rafId = 0
    let lastTs = 0
    const SPEED_PX_PER_SEC = 42

    const tick = (ts: number) => {
      const el = promptLibraryScrollerRef.current
      const groupEl = promptLibraryGroupRef.current
      if (!el || !groupEl) return

      if (lastTs === 0) lastTs = ts
      const dt = Math.min(50, Math.max(0, ts - lastTs)) / 1000
      lastTs = ts

      const loopWidth = groupEl.offsetWidth
      if (!libraryPausedRef.current && !libraryManualAnimatingRef.current && loopWidth > 0) {
        if (Math.abs(el.scrollLeft - libraryScrollPosRef.current) > 2) {
          libraryScrollPosRef.current = el.scrollLeft
        }
        let nextPos = libraryScrollPosRef.current + SPEED_PX_PER_SEC * dt
        if (nextPos >= loopWidth) {
          nextPos -= loopWidth
        }
        libraryScrollPosRef.current = nextPos
        el.scrollLeft = nextPos
      } else {
        libraryScrollPosRef.current = el.scrollLeft
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
      libraryAnimCancelRef.current?.()
    }
  }, [promptLibraryMarqueeItems.length])

  const scrollPromptLibrary = useCallback((direction: 'prev' | 'next') => {
    const el = promptLibraryScrollerRef.current
    const groupEl = promptLibraryGroupRef.current
    if (!el || !groupEl) return

    const loopWidth = groupEl.offsetWidth
    if (loopWidth <= 0) return

    libraryAnimCancelRef.current?.()

    const card = groupEl.querySelector<HTMLElement>('.landing-prompt-library-thumb')
    const gap = parseFloat(window.getComputedStyle(groupEl).columnGap || '10') || 10
    const step = card ? card.offsetWidth + gap : Math.max(260, Math.round(el.clientWidth * 0.7))
    const delta = direction === 'next' ? step : -step

    let startPos = el.scrollLeft
    if (direction === 'prev' && startPos < step) {
      startPos += loopWidth
      el.scrollLeft = startPos
      libraryScrollPosRef.current = startPos
    }

    const duration = 380
    const startTime = performance.now()
    let cancelled = false
    let animId = 0

    libraryManualAnimatingRef.current = true
    libraryAnimCancelRef.current = () => {
      cancelled = true
      window.cancelAnimationFrame(animId)
      libraryManualAnimatingRef.current = false
    }

    const animate = (now: number) => {
      if (cancelled) return
      const progress = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      let current = startPos + delta * eased
      current = ((current % loopWidth) + loopWidth) % loopWidth
      libraryScrollPosRef.current = current
      el.scrollLeft = current

      if (progress < 1) {
        animId = window.requestAnimationFrame(animate)
      } else {
        libraryManualAnimatingRef.current = false
        libraryAnimCancelRef.current = null
      }
    }

    animId = window.requestAnimationFrame(animate)
  }, [])

  const enabledToolIds = useMemo(() => new Set(allTools.map((tool) => tool.id)), [allTools])

  const visibleCategories = useMemo(
    () =>
      categories.filter((category) => {
        if (category.toggleAll) return allTools.length > 0
        if (category.toolIds?.length) return category.toolIds.some((id) => enabledToolIds.has(id))
        if (category.toolId) return enabledToolIds.has(category.toolId)
        return true
      }),
    [allTools.length, enabledToolIds]
  )

  return (
    <div className="landing">
      <h1
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        ImgMojo – Free AI Prompts, Dynamic Prompts &amp; Political Poster Templates
      </h1>
      {/* 2 MAIN HERO CARDS: AI CREATIVE HUB + EXPLORE OUR FREE TOOLS */}
      <section className="landing-hero" aria-label="ImgMojo AI Creative Hub and Free Tools">
        <div className="landing-hero-panel landing-dual-hero">
          {/* LEFT COMBINED CARD: DAILY VIRAL PROMPTS & FREE TEMPLATES */}
          <article className="hero-showcase-card hero-card-hub">
            <span className="hero-hub-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none">
                <path
                  d="M3.5 17.5L5.2 7.5L9.6 11.4L12 5.5L14.4 11.4L18.8 7.5L20.5 17.5H3.5Z"
                  fill="#FDE047"
                  stroke="#F59E0B"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <rect x="4" y="18.2" width="16" height="2" rx="1" fill="#F59E0B" />
              </svg>
              <span>AI Creative Hub</span>
            </span>

            <div className="hero-hub-body">
              <div className="hero-hub-copy">
                <div className="hero-hub-heading-wrap">
                  <svg className="hero-hub-sparkles" viewBox="0 0 28 32" width="22" height="26" fill="none" aria-hidden="true">
                    <path
                      d="M11 5L12.8 11.2L19 13L12.8 14.8L11 21L9.2 14.8L3 13L9.2 11.2L11 5Z"
                      fill="#FB923C"
                    />
                    <circle cx="20" cy="7" r="1.8" fill="#FBBF24" />
                    <circle cx="19" cy="21" r="1.4" fill="#F472B6" />
                  </svg>

                  <h2 className="hero-hub-title">
                    <span className="hero-hub-title-line">
                      <span>Daily Viral Prompts</span>
                      <span className="hero-hub-count hero-hub-count-prompts">
                        ({dailyPromptsCount.toLocaleString()})
                      </span>
                      <span className="hero-hub-amp">&amp;</span>
                    </span>
                    <span className="hero-hub-title-line">
                      <span className="hero-hub-templates-word">
                        Free Templates
                        <svg className="hero-hub-underline" viewBox="0 0 180 10" preserveAspectRatio="none" aria-hidden="true">
                          <path
                            d="M2 7.5C45 2.2 125 2.2 178 6.8"
                            stroke="url(#hubUnderlineGrad)"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            fill="none"
                          />
                          <defs>
                            <linearGradient id="hubUnderlineGrad" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
                              <stop offset="0%" stopColor="#A855F7" />
                              <stop offset="100%" stopColor="#EC4899" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </span>
                      <span className="hero-hub-count hero-hub-count-templates">
                        ({freeTemplatesCount.toLocaleString()})
                      </span>
                    </span>
                  </h2>
                </div>

                <p className="hero-hub-desc">
                  Discover trending AI prompts and ready-made templates to create stunning posters,
                  portraits, and more.
                </p>

                <div className="hero-hub-actions">
                  <button
                    type="button"
                    className="hero-hub-btn hero-hub-btn-prompts"
                    onClick={() => onNavigate('/Globalsearch?filter=daily-viral')}
                  >
                    <Wand2 size={14} />
                    <span>Daily Viral Prompts ({dailyPromptsCount.toLocaleString()})</span>
                    <ArrowRight size={14} className="hero-hub-btn-arrow" />
                  </button>

                  <button
                    type="button"
                    className="hero-hub-btn hero-hub-btn-templates"
                    onClick={() => onNavigate('/Globalsearch?filter=political')}
                  >
                    <Layers size={14} />
                    <span>Free Templates ({freeTemplatesCount.toLocaleString()})</span>
                    <ArrowRight size={14} className="hero-hub-btn-arrow" />
                  </button>
                </div>
              </div>

              {/* RIGHT 6-CARD HD COLLAGE: 3 VIRAL PORTRAITS + 3 POSTER TEMPLATES */}
              <div className="hero-hub-collage" aria-hidden="true">
                <svg className="hero-hub-rays" viewBox="0 0 36 32" width="24" height="22" fill="none">
                  <path d="M6 16L10 3" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                  <path d="M16 19L25 7" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                  <path d="M22 25L33 18" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                </svg>

                <div className="hero-hub-collage-top">
                  <div className="hub-photo-card hub-photo-top-1">
                    <img
                      src="/images/hero-hub-1.webp"
                      alt=""
                      decoding="async"
                    />
                  </div>
                  <div className="hub-photo-card hub-photo-top-2">
                    <img
                      src="/images/hero-hub-2.webp"
                      alt=""
                      decoding="async"
                    />
                  </div>
                  <div className="hub-photo-card hub-photo-top-3">
                    <img
                      src="/images/hero-hub-3.webp"
                      alt=""
                      decoding="async"
                    />
                  </div>
                </div>

                <div className="hero-hub-collage-bottom">
                  <div className="hub-photo-card hub-photo-bot-1">
                    <img
                      src="/images/hero-hub-4.webp"
                      alt=""
                      decoding="async"
                    />
                  </div>
                  <div className="hub-photo-card hub-photo-bot-2">
                    <img
                      src="/images/hero-hub-5.webp"
                      alt=""
                      decoding="async"
                    />
                  </div>
                  <div className="hub-photo-card hub-photo-bot-3">
                    <img
                      src="/images/hero-hub-6.webp"
                      alt=""
                      decoding="async"
                    />
                  </div>
                </div>
              </div>
            </div>
          </article>

          {/* RIGHT CARD: EXPLORE OUR FREE TOOLS */}
          <article className="hero-showcase-card hero-card-tools" id="landing-categories">
            <span className="hero-tools-popular-badge" aria-hidden="true">
              <span>🔥</span>
              <span>Popular Tools</span>
            </span>

            {/* Decorative Top-Right 3D Laptop + Image/PDF Illustration */}
            <svg
              className="hero-tools-illustration"
              viewBox="0 0 132 92"
              width="86"
              height="60"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="toolLapScreen" x1="20" y1="10" x2="108" y2="66" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="55%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#2563EB" />
                </linearGradient>
                <linearGradient id="toolImgTile" x1="24" y1="14" x2="78" y2="56" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#F0ABFC" />
                  <stop offset="100%" stopColor="#C084FC" />
                </linearGradient>
                <linearGradient id="toolLapBase" x1="6" y1="68" x2="112" y2="86" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#60A5FA" />
                  <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>
              </defs>
              <path d="M114 4L112 12" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M123 9L117 15" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M127 19L119 20" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="26" y="14" width="76" height="52" rx="7" transform="skewX(-8)" fill="url(#toolLapScreen)" />
              <rect x="31" y="18" width="54" height="38" rx="6" transform="skewX(-8)" fill="url(#toolImgTile)" />
              <circle cx="43" cy="29" r="4.5" fill="#FFFFFF" fillOpacity="0.92" />
              <path d="M30 50L44 37L54 46L63 39L76 50H30Z" fill="#FFFFFF" fillOpacity="0.92" />
              <rect x="82" y="22" width="38" height="44" rx="7" transform="rotate(6 82 22)" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
              <rect x="87" y="42" width="28" height="14" rx="4" transform="rotate(6 87 42)" fill="#EF4444" />
              <text x="100" y="53" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="800" fontFamily="Inter, sans-serif">
                PDF
              </text>
              <line x1="90" y1="30" x2="112" y2="32" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="89" y1="35" x2="107" y2="37" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M14 66H96L108 77C109 78.5 108 80 106 80H10C8 80 7 78.5 8 77L14 66Z" fill="url(#toolLapBase)" />
              <rect x="44" y="70" width="24" height="3.5" rx="1.75" fill="#DBEAFE" fillOpacity="0.8" />
            </svg>

            <div className="hero-tools-head">
              <span className="hero-tools-logo-badge" aria-hidden="true">
                <LayoutGrid size={18} strokeWidth={2.2} />
              </span>
              <div className="hero-tools-head-copy">
                <h2 className="hero-tools-title">
                  <span>Explore Our </span>
                  <span className="hero-tools-accent">
                    Free Tools
                    <svg className="hero-tools-underline" viewBox="0 0 130 10" preserveAspectRatio="none" aria-hidden="true">
                      <path
                        d="M2 7.5C38 2.5 92 2.5 128 6.5"
                        stroke="#0284C7"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        fill="none"
                      />
                    </svg>
                  </span>
                </h2>
                <p className="hero-tools-desc">
                  A collection of useful and easy-to-use online tools for images, videos, PDFs and
                  more.
                </p>
              </div>
            </div>

            <div className="hero-tools-grid" aria-label="Tool categories">
              {(visibleCategories.length > 0 ? visibleCategories : categories).map((category) => (
                <div className="hero-tool-mini-card" key={category.id}>
                  <span className={`hero-tool-mini-icon icon-tint-${category.tint}`}>
                    {category.tint === 'image' && <Image size={15} />}
                    {category.tint === 'video' && <Video size={15} />}
                    {category.tint === 'pdf' && (
                      <span className="pdf-badge-icon">
                        <FileText size={13} />
                        <small>PDF</small>
                      </span>
                    )}
                    {category.tint === 'generators' && <Sparkles size={15} />}
                    {category.tint === 'editing' && <Crop size={15} />}
                    {category.tint === 'utilities' && <Layers size={15} />}
                  </span>
                  <span className="hero-tool-mini-copy">
                    <strong>{category.title}</strong>
                    <small>{category.text}</small>
                  </span>
                </div>
              ))}
            </div>

            <div className="hero-tools-footer">
              <button
                type="button"
                className="hero-tools-cta"
                onClick={() => onNavigate('/all-tools')}
              >
                <span>View All Tools</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* TRENDING TODAY (3 PROMPTS) + TRENDING TOOL (3 TOOLS) */}
      <section
        className="landing-trending-today landing-trending-split"
        aria-label="Trending Today and Trending Tools"
      >
        {/* LEFT GROUP: 3 PROMPT BOXES */}
        <div className="landing-trending-col">
          <div className="landing-trending-head">
            <h3 className="landing-trending-title">
              <span className="trending-flame-icon" aria-hidden="true">
                🔥
              </span>
              <span>
                {trendingEventLabel ? `Trending Today (${trendingEventLabel})` : 'Trending Today'}
              </span>
            </h3>
            <button
              type="button"
              className="landing-trending-viewall"
              onClick={() => onNavigate('/Globalsearch')}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="landing-trending-box landing-trending-box-prompts">
            <div className="landing-trending-strip">
              {trendingPoliticalPosts.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className="landing-trending-thumb"
                  onClick={() => onNavigate(promptHref(item))}
                  title={item.title}
                >
                  <img
                    {...responsiveImage(
                      item.image || '/templates/lotus-parliament.png',
                      '(max-width: 700px) 32vw, 16vw'
                    )}
                    alt={item.imageAlt || item.title}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT GROUP: 3 TOOL BOXES */}
        <div className="landing-trending-col">
          <div className="landing-trending-head">
            <h3 className="landing-trending-title">
              <span className="trending-tool-head-icon" aria-hidden="true">
                <Zap size={17} strokeWidth={2.3} />
              </span>
              <span>Trending Tool</span>
            </h3>
            <button
              type="button"
              className="landing-trending-viewall"
              onClick={() => onNavigate('/all-tools')}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="landing-trending-box landing-trending-box-tools">
            <div className="landing-trending-strip">
              {trendingTools.map((tool) => {
                const meta = TRENDING_TOOL_META[tool.id] ?? {
                  shortTitle: tool.title,
                  subtitle: tool.menu?.label || 'Free online tool',
                  badge: 'Free',
                  tone: 'indigo' as const,
                }
                const displayTitle = meta.shortTitle || tool.title
                if (meta.image) {
                  return (
                    <button
                      type="button"
                      key={tool.id}
                      className={`landing-trending-tool-card has-artwork tone-${meta.tone}`}
                      onClick={() => openTrendingTool(tool)}
                      title={`${displayTitle} — ${meta.subtitle}`}
                    >
                      <img
                        src={meta.image}
                        alt={`${displayTitle} — ${meta.subtitle}`}
                        className="trending-tool-art"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="trending-tool-art-caption">
                        <strong className="trending-tool-art-title">{displayTitle}</strong>
                        <span className="trending-tool-art-arrow" aria-hidden="true">
                          <ArrowRight size={12} />
                        </span>
                      </span>
                    </button>
                  )
                }
                return (
                  <button
                    type="button"
                    key={tool.id}
                    className={`landing-trending-tool-card tone-${meta.tone}`}
                    onClick={() => openTrendingTool(tool)}
                    title={tool.title}
                  >
                    <span className="trending-tool-top">
                      <span className="trending-tool-glyph" aria-hidden="true">
                        <ToolGlyph icon={tool.icon} size={18} />
                      </span>
                      <span className="trending-tool-pill">{meta.badge}</span>
                    </span>
                    <span className="trending-tool-body">
                      <strong className="trending-tool-name">{displayTitle}</strong>
                      <small className="trending-tool-sub">{meta.subtitle}</small>
                    </span>
                    <span className="trending-tool-arrow" aria-hidden="true">
                      <ArrowRight size={13} />
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* PROMPT LIBRARY STRIP — Blogger Posts with #PromptLibrary hashtag */}
      {promptLibraryVisible && (
        <section className="landing-prompt-library" aria-label="Prompt Library">
          <div className="landing-trending-head">
            <h3 className="landing-trending-title">
              <span className="prompt-library-head-icon" aria-hidden="true">
                <Sparkles size={18} />
              </span>
              <span>Prompt Library</span>
            </h3>
            <div className="landing-prompt-library-actions">
              {promptLibraryPosts.length > 1 && (
                <div className="landing-prompt-library-nav" aria-label="Prompt Library navigation">
                  <button
                    type="button"
                    className="prompt-library-nav-btn"
                    onClick={() => scrollPromptLibrary('prev')}
                    aria-label="Previous prompts"
                    title="Previous"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="prompt-library-nav-btn"
                    onClick={() => scrollPromptLibrary('next')}
                    aria-label="Next prompts"
                    title="Next"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
              <button
                type="button"
                className="landing-trending-viewall"
                onClick={() => onNavigate('/Globalsearch?filter=PromptLibrary')}
              >
                <span>View All</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {promptLibraryPosts.length > 0 ? (
            <div
              className="landing-prompt-library-frame"
              onMouseEnter={() => {
                libraryPausedRef.current = true
              }}
              onMouseLeave={() => {
                libraryPausedRef.current = false
              }}
              onFocus={() => {
                libraryPausedRef.current = true
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  libraryPausedRef.current = false
                }
              }}
            >
              {promptLibraryPosts.length > 1 && (
                <button
                  type="button"
                  className="prompt-library-edge-btn is-prev"
                  onClick={() => scrollPromptLibrary('prev')}
                  aria-label="Previous prompts"
                  title="Previous"
                >
                  <ChevronLeft size={19} />
                </button>
              )}

              <div
                ref={promptLibraryScrollerRef}
                className="landing-prompt-library-scroller"
              >
                <div className="landing-prompt-library-track">
                  {[0, 1].map((copyIdx) => (
                    <div
                      key={copyIdx}
                      ref={copyIdx === 0 ? promptLibraryGroupRef : undefined}
                      className="landing-prompt-library-group"
                      aria-hidden={copyIdx === 1 || undefined}
                    >
                      {promptLibraryMarqueeItems.map((item, idx) => (
                        <button
                          type="button"
                          key={`${copyIdx}-${item.id}-${idx}`}
                          className="landing-prompt-library-thumb"
                          onClick={() => onNavigate(promptHref(item))}
                          title={item.title}
                          tabIndex={copyIdx === 1 ? -1 : undefined}
                        >
                          {item.image ? (
                            <img
                              src={imageAtWidth(item.image, 1600) || item.image}
                              alt={copyIdx === 1 ? '' : item.imageAlt || item.title}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <span className="landing-prompt-library-fallback">
                              <Sparkles size={18} />
                              <strong>{item.title}</strong>
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              {promptLibraryPosts.length > 1 && (
                <button
                  type="button"
                  className="prompt-library-edge-btn is-next"
                  onClick={() => scrollPromptLibrary('next')}
                  aria-label="Next prompts"
                  title="Next"
                >
                  <ChevronRight size={19} />
                </button>
              )}
            </div>
          ) : (
            <div className="landing-prompt-library-strip">
              <div className="landing-prompt-library-empty">
                <Sparkles size={18} aria-hidden="true" />
                <span>Publish a Blogger post with <code>#PromptLibrary</code> to display it here.</span>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
