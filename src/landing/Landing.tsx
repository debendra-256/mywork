import { useMemo, useState } from 'react'
import {
  ArrowRight,
  FileText,
  Gift,
  Image,
  Layers,
  Sparkles,
  Video,
} from 'lucide-react'
import { appConfig } from '../config/app.config'
import { useTools } from '../config/toolSettings'
import { ToolGlyph } from '../config/toolIcons'
import { promptCatalog } from '../data/prompt-catalog'
import { imageAtWidth, responsiveImage } from '../data/prompt-image'
import { defaultSideMenus, type MenuItem, type SideMenuSection } from '../data/side-menus'
import { useTrendingTodaySettings } from '../data/trending-today'
import { hasPromptLibraryHashtag, usePromptLibraryVisible } from '../data/prompt-library'
import { hasAiBlogsHashtag, isPosterPrompt, promptHref, promptTags, type Prompt } from '../domain/prompt'

interface CategoryCardItem {
  id: string
  title: string
  text: string
  tint: 'image' | 'video' | 'pdf' | 'generators' | 'utilities'
  toolId?: string
  toolIds?: string[]
  href?: string
  toggleAll?: boolean
}

const categories: CategoryCardItem[] = [
  {
    id: 'image',
    title: 'Image Tools',
    text: 'Edit, enhance, convert & more',
    tint: 'image',
    toolId: 'collage',
    toolIds: ['collage', 'poster', 'compress-image', 'image-resizer', 'image-converter', 'image-cropper', 'remove-object', 'watermark-remover', 'passport-photo', 'certificate-generator'],
  },
  {
    id: 'video',
    title: 'Video Tools',
    text: 'Record, edit, compress & more',
    tint: 'video',
    toolId: 'shorts',
    toolIds: ['shorts', 'screen-recorder'],
  },
  {
    id: 'pdf',
    title: 'PDF Tools',
    text: 'Resumes, unlock, convert & more',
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
    id: 'utilities',
    title: 'Utilities',
    text: 'Everyday useful tools',
    tint: 'utilities',
    toggleAll: true,
  },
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
  onOpenTool: (toolId: string) => void
  onNavigate: (href: string) => void
  allPrompts?: Prompt[]
  politicalPrompts?: Prompt[]
  onSelectCategory?: (category: string) => void
}) {
  const [showAll, setShowAll] = useState(false)
  const { utility, libraryMenu, feature } = useTools()
  const trendingSettings = useTrendingTodaySettings()
  const promptLibraryVisible = usePromptLibraryVisible()

  const { dailyPromptsCount, freeTemplatesCount } = useMemo(() => {
    const politicalIds = new Set(politicalPrompts.map((p) => p.id))
    const visibleAll = allPrompts.filter((p) => Boolean(p.image) && !isPosterPrompt(p))
    const visiblePolitical = politicalPrompts.filter((p) => Boolean(p.image) && !isPosterPrompt(p))
    const visibleNonPolitical = visibleAll.filter(
      (p) => !politicalIds.has(p.id) && !hasPromptLibraryHashtag(p) && !hasAiBlogsHashtag(p)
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
      (p) => !hasPromptLibraryHashtag(p) && !hasAiBlogsHashtag(p)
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
      trendingPoliticalPosts: result.slice(0, 6),
      trendingEventLabel: eventNames.join(', '),
    }
  }, [allPrompts, politicalPrompts, trendingSettings])

  // Prompt Library attaches strictly to Blogger/library posts carrying the #PromptLibrary hashtag
  const promptLibraryPosts = useMemo(() => {
    if (!promptLibraryVisible) return []
    const result: Prompt[] = []
    const seen = new Set<string>()
    for (const p of allPrompts) {
      if (!hasPromptLibraryHashtag(p) || isPosterPrompt(p)) continue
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

  const handleCategoryClick = (category: CategoryCardItem) => {
    if (category.toggleAll) {
      setShowAll((prev) => !prev)
      return
    }
    const targetToolId = category.toolIds?.find((id) => enabledToolIds.has(id)) ?? category.toolId
    if (targetToolId && enabledToolIds.has(targetToolId)) {
      onOpenTool(targetToolId)
    } else if (!category.toolId && category.href) {
      onNavigate(category.href)
    }
  }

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
      {/* 2 MAIN CATEGORY HERO PANEL */}
      <section className="landing-hero" aria-label="ImgMojo Main Categories">
        <div className="landing-hero-panel landing-dual-hero">
          {/* LEFT CARD: DAILY VIRAL PROMPTS */}
          <article
            className="hero-cat-card hero-card-prompts"
            onClick={() => onNavigate('/Globalsearch?filter=daily-viral')}
          >
            <div className="hero-cat-copy">
              <h2 className="hero-cat-title">
                <span className="hero-cat-icon hero-icon-flame" aria-hidden="true">
                  <svg viewBox="0 0 32 32" width="24" height="24" fill="none">
                    <defs>
                      <linearGradient id="flameOuter" x1="16" y1="2" x2="16" y2="30" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FF9800" />
                        <stop offset="55%" stopColor="#FF5722" />
                        <stop offset="100%" stopColor="#D81B60" />
                      </linearGradient>
                      <linearGradient id="flameInner" x1="16" y1="11" x2="16" y2="29" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FFF59D" />
                        <stop offset="65%" stopColor="#FFC107" />
                        <stop offset="100%" stopColor="#FF7043" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M17.5 2.5C17.5 2.5 25.5 9.2 25.5 17.8C25.5 23.6 21.1 28.5 15.8 28.5C10.1 28.5 6.2 23.6 6.2 17.6C6.2 13.4 8.7 9.6 10.6 7.7C10.6 7.7 10.2 11.2 12.4 12.2C11.5 8.2 14.3 4.3 17.5 2.5Z"
                      fill="url(#flameOuter)"
                    />
                    <path
                      d="M16.2 12.2C16.2 12.2 21.2 16.2 21.2 21.2C21.2 24.8 18.8 27.6 15.8 27.6C12.8 27.6 10.6 24.9 10.6 21.5C10.6 18.9 12.2 16.7 13.7 15.5C13.7 15.5 13.6 17.6 15.1 18.2C14.6 15.8 15.1 13.6 16.2 12.2Z"
                      fill="url(#flameInner)"
                    />
                  </svg>
                </span>
                <span>Daily Viral Prompts</span>
              </h2>

              <div className="hero-cat-meta-row">
                <span className="hero-cat-count hero-count-prompts">
                  {dailyPromptsCount.toLocaleString()} {dailyPromptsCount === 1 ? 'Prompt' : 'Prompts'}
                </span>
              </div>

              <p className="hero-cat-desc">
                Explore trending prompts for stunning AI posters, portraits, videos and more.
              </p>

              <button
                type="button"
                className="hero-cat-btn"
                onClick={(e) => {
                  e.stopPropagation()
                  onNavigate('/Globalsearch?filter=daily-viral')
                }}
              >
                <span>Explore Prompts</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* OVERLAPPING DUO GIRL PORTRAITS */}
            <div className="hero-prompts-duo" aria-hidden="true">
              <svg className="hero-prompts-rays" viewBox="0 0 36 42" width="24" height="28" fill="none">
                <path d="M26 7L12 2" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M22 20L4 17" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
                <path d="M25 32L10 36" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
              </svg>

              <div className="prompt-duo-card duo-card-left">
                <img
                  src="/images/hero-daily-prompts-girl-2.jpg"
                  alt="Trending AI Portrait"
                  decoding="async"
                />
              </div>

              <div className="prompt-duo-card duo-card-right">
                <img
                  src="/images/hero-daily-prompts-girl.jpg"
                  alt="Daily Viral Prompts"
                  decoding="async"
                />
              </div>
            </div>
          </article>

          {/* RIGHT CARD: FREE TEMPLATES */}
          <article
            className="hero-cat-card hero-card-templates"
            onClick={() => onNavigate('/Globalsearch?filter=political')}
          >
            <div className="hero-cat-copy">
              <h2 className="hero-cat-title">
                <span className="hero-cat-icon hero-icon-gift" aria-hidden="true">
                  <Gift size={23} strokeWidth={2.2} />
                </span>
                <span>Free Templates</span>
              </h2>

              <div className="hero-cat-meta-row">
                <span className="hero-cat-count hero-count-templates">
                  {freeTemplatesCount.toLocaleString()} {freeTemplatesCount === 1 ? 'Template' : 'Templates'}
                </span>
              </div>

              <p className="hero-cat-desc">
                Create posters from <strong>{freeTemplatesCount.toLocaleString()} ready templates</strong> for social media, festivals, invites and more.
              </p>

              <button
                type="button"
                className="hero-cat-btn"
                onClick={(e) => {
                  e.stopPropagation()
                  onNavigate('/Globalsearch?filter=political')
                }}
              >
                <span>Browse Templates</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* 3 OVERLAPPING FANNED HD POSTER TEMPLATE PREVIEWS */}
            <div className="hero-templates-deck" aria-hidden="true">
              <svg
                className="hero-templates-rays"
                viewBox="0 0 42 36"
                width="26"
                height="22"
                fill="none"
              >
                <path d="M8 22L10 4" stroke="#0d7285" strokeWidth="3.4" strokeLinecap="round" />
                <path d="M18 25L27 7" stroke="#0d7285" strokeWidth="3.4" strokeLinecap="round" />
                <path d="M26 31L40 21" stroke="#0d7285" strokeWidth="3.4" strokeLinecap="round" />
              </svg>
              <div className="deck-poster-card poster-card-1">
                <img
                  src="/images/hero-template-poster-1.jpg"
                  alt="Poster Template 1"
                  decoding="async"
                />
              </div>
              <div className="deck-poster-card poster-card-2">
                <img
                  src="/images/hero-template-poster-2.jpg"
                  alt="Poster Template 2"
                  decoding="async"
                />
              </div>
              <div className="deck-poster-card poster-card-3">
                <img
                  src="/images/hero-template-poster-3.jpg"
                  alt="Poster Template 3"
                  decoding="async"
                />
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* EXPLORE TOOLS BY CATEGORY — only rendered when tools are enabled */}
      {visibleCategories.length > 0 && (
        <section
          className="landing-categories"
          id="landing-categories"
          aria-label="Explore tools by category"
        >
          <div className="landing-centered-head">
            <span className="landing-head-line" aria-hidden="true" />
            <h2>Explore Tools by Category</h2>
            <span className="landing-head-line" aria-hidden="true" />
          </div>

          <div className="landing-category-grid landing-category-grid-5">
            {visibleCategories.map((category) => (
              <button
                type="button"
                className={`landing-category-card cat-tint-${category.tint}`}
                key={category.id}
                onClick={() => handleCategoryClick(category)}
              >
                <span className={`landing-category-icon icon-tint-${category.tint}`}>
                  {category.tint === 'image' && <Image size={21} />}
                  {category.tint === 'video' && <Video size={21} />}
                  {category.tint === 'pdf' && (
                    <span className="pdf-badge-icon">
                      <FileText size={20} />
                      <small>PDF</small>
                    </span>
                  )}
                  {category.tint === 'generators' && <Sparkles size={21} />}
                  {category.tint === 'utilities' && <Layers size={21} />}
                </span>
                <span className="landing-category-copy">
                  <strong>{category.title}</strong>
                  <small>{category.text}</small>
                </span>
              </button>
            ))}
          </div>

          {showAll && (
            <div className="landing-tool-index">
              {allTools.map((tool, position) => (
                <button
                  type="button"
                  className={`landing-tool-chip tint-${(position % 6) + 1}`}
                  key={tool.id}
                  onClick={() =>
                    tool.href && !tool.load ? onNavigate(tool.href) : onOpenTool(tool.id)
                  }
                >
                  <span className="landing-tool-glyph">
                    <ToolGlyph icon={tool.icon} size={15} />
                  </span>
                  {tool.title}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TRENDING TODAY STRIP — Political Hashtag Posts */}
      <section className="landing-trending-today" aria-label="Trending Today">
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
                  '(max-width: 700px) 45vw, 18vw'
                )}
                alt={item.imageAlt || item.title}
                loading="lazy"
              />
            </button>
          ))}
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
            <button
              type="button"
              className="landing-trending-viewall"
              onClick={() => onNavigate('/Globalsearch?filter=PromptLibrary')}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {promptLibraryPosts.length > 0 ? (
            <div className="landing-prompt-library-marquee">
              <div
                className="landing-prompt-library-track"
                style={{
                  animationDuration: `${Math.max(42, promptLibraryMarqueeItems.length * 10)}s`,
                }}
              >
                {[0, 1].map((copyIdx) => (
                  <div
                    key={copyIdx}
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
