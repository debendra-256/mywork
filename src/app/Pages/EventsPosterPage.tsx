import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock3, Search, Sparkles } from 'lucide-react'
import { SeoHead } from '../../seo/SeoHead'
import { responsiveImage } from '../../data/prompt-image'
import { defaultSideMenus, type MenuItem, type SideMenuSection } from '../../data/side-menus'
import {
  expandPromptSections,
  hasHashTag,
  isPosterPrompt,
  promptHref,
  promptTags,
  type Prompt,
} from '../../domain/prompt'
import './EventsPosterPage.css'

interface EventsPosterPageProps {
  menuSections?: SideMenuSection[]
  prompts?: Prompt[]
  header: ReactNode
  footer: ReactNode
}

const CARD_PALETTES = [
  { from: '#eef2ff', mid: '#f5f3ff', to: '#fce7f3' },
  { from: '#ecfdf5', mid: '#f0fdfa', to: '#e0f2fe' },
  { from: '#fff7ed', mid: '#fef3c7', to: '#fce7f3' },
  { from: '#f0f9ff', mid: '#e0e7ff', to: '#ede9fe' },
  { from: '#fdf2f8', mid: '#fce7f3', to: '#fef3c7' },
  { from: '#f5f3ff', mid: '#ede9fe', to: '#dbeafe' },
]

function normalizeKey(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
}

function normalizeSlugKey(slug: string): string {
  return normalizeKey(slug.replace(/\.html$/i, ''))
}

function buildEventTokens(item: MenuItem): string[] {
  const keys = new Set<string>()
  const add = (raw: string) => {
    const norm = normalizeKey(raw)
    if (norm.length >= 3) keys.add(norm)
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

/**
 * Matches Blogger pages WITHOUT `#` tags to an Event card on the basis of name.
 * Prefers exact normalized title/slug match, then part/substring match.
 */
function findUntaggedEventPage(item: MenuItem, untaggedPages: Prompt[]): Prompt | undefined {
  if (untaggedPages.length === 0) return undefined
  const fullNameKey = normalizeKey(item.name)
  const nameParts = item.name
    .split(/[/&,|]+/)
    .map((p) => normalizeKey(p))
    .filter((k) => k.length >= 3)

  // 1. Exact title or slug match (e.g. "NATIONAL YOUTH DAY" === "National Youth Day")
  const exact = untaggedPages.find(
    (p) => normalizeKey(p.title) === fullNameKey || normalizeSlugKey(p.slug) === fullNameKey
  )
  if (exact) return exact

  // 2. Exact match against any slash/comma separated part (e.g. "Navratri / Durga Puja")
  const partExact = untaggedPages.find((p) => {
    const tKey = normalizeKey(p.title)
    const sKey = normalizeSlugKey(p.slug)
    return nameParts.some((part) => tKey === part || sKey === part)
  })
  if (partExact) return partExact

  // 3. Substring match on title or slug
  return untaggedPages.find((p) => {
    const tKey = normalizeKey(p.title)
    const sKey = normalizeSlugKey(p.slug)
    if (!tKey && !sKey) return false
    return (
      (fullNameKey.length >= 4 && (tKey.includes(fullNameKey) || fullNameKey.includes(tKey) || sKey.includes(fullNameKey))) ||
      nameParts.some((part) => part.length >= 4 && (tKey.includes(part) || sKey.includes(part)))
    )
  })
}

function findMatchingPromptsForEvent(item: MenuItem, visiblePrompts: Prompt[]): Prompt[] {
  const tokens = buildEventTokens(item)
  if (tokens.length === 0) return []
  return visiblePrompts.filter((p) => {
    const hay = normalizeKey(`${p.title} ${p.category} ${promptTags(p).join(' ')}`)
    return tokens.some((tok) => hay.includes(tok))
  })
}

export default function EventsPosterPage({
  menuSections = defaultSideMenus,
  prompts = [],
  header,
  footer,
}: EventsPosterPageProps) {
  const [activeTab, setActiveTab] = useState<'events' | 'festivals' | 'all'>('events')
  const [search, setSearch] = useState('')

  // Blogger pages WITHOUT any `#` tag — mapped directly to Event cards by name
  const untaggedEventPages = useMemo(() => {
    const seen = new Set<string>()
    const out: Prompt[] = []
    for (const p of prompts) {
      if (hasHashTag(p) || isPosterPrompt(p)) continue
      const key = p.slug || p.id
      if (seen.has(key)) continue
      seen.add(key)
      out.push(p)
    }
    return out
  }, [prompts])

  // Hashtagged prompts as fallback previews/templates when no dedicated untagged Blogger page exists yet
  const visibleTaggedPrompts = useMemo(() => {
    const expanded = expandPromptSections(prompts.filter(hasHashTag))
    const seen = new Set<string>()
    const out: Prompt[] = []
    for (const p of expanded) {
      if (!p.image || isPosterPrompt(p) || seen.has(p.id)) continue
      seen.add(p.id)
      out.push(p)
    }
    return out
  }, [prompts])

  const eventsSection = useMemo(
    () => menuSections.find((s) => s.id === 'events') ?? defaultSideMenus[0],
    [menuSections]
  )
  const festivalsSection = useMemo(
    () => menuSections.find((s) => s.id === 'festivals') ?? defaultSideMenus[1],
    [menuSections]
  )

  const eventItems = useMemo(
    () => (eventsSection?.items ?? []).map((item) => ({ ...item, section: 'events' as const })),
    [eventsSection]
  )
  const festivalItems = useMemo(
    () => (festivalsSection?.items ?? []).map((item) => ({ ...item, section: 'festivals' as const })),
    [festivalsSection]
  )

  const activeItems = useMemo(() => {
    const source =
      activeTab === 'events'
        ? eventItems
        : activeTab === 'festivals'
          ? festivalItems
          : [...eventItems, ...festivalItems]
    const q = search.trim().toLowerCase()
    if (!q) return source
    return source.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.timing ?? '').toLowerCase().includes(q)
    )
  }, [activeTab, eventItems, festivalItems, search])

  return (
    <div className="detail-shell">
      <SeoHead pageKey="events" />
      {header}
      <main className="events-page-main">
        <header className="events-page-head">
          <div>
            <span className="events-kicker">
              <Sparkles size={13} /> GENERATE POSTER FOR EVENTS
            </span>
            <h1>Generate Poster for Events</h1>
            <p className="events-page-sub">
              Pick any event below to open its dedicated poster templates or build a customized
              dynamic poster prompt instantly. Every event added in the Admin panel appears here
              automatically.
            </p>
          </div>
          <div className="events-head-stats">
            <span className="events-count-pill">
              <Clock3 size={15} />
              <span>
                {eventItems.length} {eventItems.length === 1 ? 'Event' : 'Events'} in Admin Panel
              </span>
            </span>
          </div>
        </header>

        <div className="events-toolbar">
          <div className="events-tabs" role="tablist" aria-label="Event collections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'events'}
              className={`events-tab-btn ${activeTab === 'events' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('events')}
            >
              <span>Events</span>
              <span className="events-tab-count">{eventItems.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'festivals'}
              className={`events-tab-btn ${activeTab === 'festivals' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('festivals')}
            >
              <span>Festivals</span>
              <span className="events-tab-count">{festivalItems.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              className={`events-tab-btn ${activeTab === 'all' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              <span>All</span>
              <span className="events-tab-count">{eventItems.length + festivalItems.length}</span>
            </button>
          </div>

          <label className="events-search-box">
            <Search size={16} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event by name or date..."
              aria-label="Search events by name or date"
            />
          </label>
        </div>

        {activeItems.length > 0 ? (
          <section className="pcard-grid" aria-label="Event poster cards">
            {activeItems.map((item, idx) => {
              const matchedUntaggedPage = findUntaggedEventPage(item, untaggedEventPages)
              const taggedMatches = matchedUntaggedPage
                ? []
                : findMatchingPromptsForEvent(item, visibleTaggedPrompts)
              const previewImage =
                matchedUntaggedPage?.image ||
                matchedUntaggedPage?.sections?.find((s) => s.image)?.image ||
                taggedMatches[0]?.image
              const untaggedPromptCount = matchedUntaggedPage
                ? Math.max(1, matchedUntaggedPage.sections?.length ?? 1)
                : 0
              const dateLabel = item.timing?.trim() || 'Date not set'
              const palette = CARD_PALETTES[idx % CARD_PALETTES.length]
              const destination = matchedUntaggedPage
                ? promptHref(matchedUntaggedPage)
                : taggedMatches.length > 0
                  ? `/Globalsearch?q=${encodeURIComponent(item.name)}`
                  : `/dynamic-prompts?event=${encodeURIComponent(item.name)}${
                      item.timing ? `&date=${encodeURIComponent(item.timing)}` : ''
                    }`

              return (
                <Link
                  key={`${item.section}-${item.id}`}
                  to={destination}
                  className="pcard pcard-video"
                >
                  <span className="pcard-img">
                    {previewImage ? (
                      <img
                        {...responsiveImage(
                          previewImage,
                          '(max-width: 640px) 92vw, 380px'
                        )}
                        alt={`${item.name} (${dateLabel}) poster template`}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span
                        className="pcard-snip"
                        style={
                          {
                            '--ev-from': palette.from,
                            '--ev-mid': palette.mid,
                            '--ev-to': palette.to,
                          } as CSSProperties
                        }
                      >
                        <span className="pcard-snip-name">{item.name}</span>
                        <span className="pcard-snip-date">
                          <Clock3 size={13} />
                          <span>{dateLabel}</span>
                        </span>
                      </span>
                    )}
                    <span className="pcard-trend">
                      <Clock3 size={11} />
                      <span>{dateLabel}</span>
                    </span>
                  </span>

                  <span className="pcard-body">
                    <span className="pcard-meta">
                      <span
                        className={`tag ${item.section === 'festivals' ? 'tag-festival' : 'tag-video'}`}
                      >
                        {item.section === 'festivals' ? 'Festival' : 'Event'}
                      </span>
                      <span className="pcard-blanks">
                        {matchedUntaggedPage
                          ? `${untaggedPromptCount} ${untaggedPromptCount === 1 ? 'poster prompt' : 'poster prompts'}`
                          : taggedMatches.length > 0
                            ? `${taggedMatches.length} ${taggedMatches.length === 1 ? 'template' : 'templates'}`
                            : 'Dynamic Prompt Ready'}
                      </span>
                    </span>
                    <span className="pcard-title">{item.name}</span>
                    <span className="pcard-tools">
                      <span>{dateLabel}</span>
                      <span className="pcard-cta">
                        Generate Poster <ArrowRight size={13} />
                      </span>
                    </span>
                  </span>
                </Link>
              )
            })}
          </section>
        ) : (
          <div className="events-empty">
            No events match “{search}”. Try another event name or date.
          </div>
        )}
      </main>
      {footer}
    </div>
  )
}
