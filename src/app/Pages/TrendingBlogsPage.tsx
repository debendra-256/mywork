import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  FileText,
  Flame,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { SeoHead } from '../../seo/SeoHead'
import { BRAND_SEO_TITLE } from '../../seo/seoConfig'
import { imageAtWidth } from '../../data/prompt-image'
import {
  extractBlogsHashtags,
  extractExplicitHashtags,
  hasBlogsHashtag,
  isBlogsHashtagName,
  isPosterPrompt,
  promptHref,
  promptLabels,
  promptTags,
  type Prompt,
} from '../../domain/prompt'
import { ImgMojoLoadingScreen, useTimedLoadingOverlay } from '../ImgMojoLoadingScreen'
import './TrendingBlogsPage.css'

interface TrendingBlogsPageProps {
  prompts: Prompt[]
  blogStatus?: 'idle' | 'loading' | 'connected' | 'error'
  header: ReactNode
  footer: ReactNode
}

interface TopicEmblem {
  lines: string[]
  bg: string
  color: string
}

const PAGE_SIZE = 12
const SIDEBAR_AVATAR_COLORS = ['#0369a1', '#9a3412', '#4f46e5', '#0f766e', '#7c3aed', '#b45309']

function estimateReadMinutes(prompt: Prompt): number {
  const source = [prompt.blogText, prompt.commonText, prompt.introText, prompt.description, prompt.promptText]
    .filter(Boolean)
    .join(' ')
  const words = source.trim().split(/\s+/).filter(Boolean).length
  if (!words) return 2
  return Math.max(1, Math.round(words / 200))
}

function formatRelativeOrDate(iso?: string): string {
  if (!iso) return 'Recently'
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return 'Recently'
  const diffMs = Date.now() - parsed.getTime()
  if (diffMs >= 0) {
    const mins = Math.floor(diffMs / 60000)
    if (mins < 60) return `${Math.max(1, mins)}m`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h`
    const days = Math.floor(hrs / 24)
    if (days <= 14) return `${days}d ago`
  }
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function resolveTopicEmblem(post: Prompt): TopicEmblem {
  const hay = `${post.title || ''} ${post.category || ''} ${extractExplicitHashtags(post).join(' ')}`.toLowerCase()
  if (/asp\.?\s*net\s*core|dotnet|\.net\s*core/.test(hay)) {
    return { lines: ['ASP.NET', 'Core'], bg: '#6d28d9', color: '#ffffff' }
  }
  if (/asp\.?\s*net|web\s*forms/.test(hay)) {
    return { lines: ['ASP.NET'], bg: '#7c3aed', color: '#ffffff' }
  }
  if (/\bc#|csharp|dependency\s*injection/.test(hay)) {
    return { lines: ['C#'], bg: '#5b21b6', color: '#ffffff' }
  }
  if (/python|django|fastapi/.test(hay)) {
    return { lines: ['PY'], bg: '#0284c7', color: '#ffffff' }
  }
  if (/sql|database|postgres|mongo|migration/.test(hay)) {
    return { lines: ['DB'], bg: '#65a30d', color: '#ffffff' }
  }
  if (/react|typescript|javascript|node|frontend|css/.test(hay)) {
    return { lines: ['JS'], bg: '#0ea5e9', color: '#ffffff' }
  }
  if (/architect|design\s*pattern|clean\s*arch|solid|micro/.test(hay)) {
    return { lines: ['ARCH'], bg: '#0d9488', color: '#ffffff' }
  }
  if (/\bai\b|aiblog|prompt|llm|gpt|gemini|machine/.test(hay)) {
    return { lines: ['AI'], bg: '#4f46e5', color: '#ffffff' }
  }
  const tag = extractExplicitHashtags(post).find((t) => !isBlogsHashtagName(t)) || post.category || 'BLOG'
  const clean = tag.replace(/[^a-zA-Z0-9.#+]/g, '').slice(0, 4).toUpperCase() || 'BLOG'
  return { lines: [clean], bg: '#2563eb', color: '#ffffff' }
}

function getTitleInitials(title?: string): string {
  const words = (title || 'Blog')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase()
  return (words[0] || 'BG').slice(0, 2).toUpperCase()
}

export default function TrendingBlogsPage({
  prompts,
  blogStatus = 'idle',
  header,
  footer,
}: TrendingBlogsPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [activeTag, setActiveTag] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('tag') ?? params.get('filter') ?? ''
  })
  const [autocompleteOpen, setAutocompleteOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [page, setPage] = useState(1)
  const searchWrapRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setSearch(params.get('q') ?? '')
    setActiveTag(params.get('tag') ?? params.get('filter') ?? '')
  }, [location.search])

  useEffect(() => {
    if (!autocompleteOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(event.target as Node)) {
        setAutocompleteOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [autocompleteOpen])

  // Strictly scope to posts tagged with any *Blogs* hashtag (#Blogs, #TechnicalBlogs, #AIBlogs, ...).
  const blogPosts = useMemo(() => {
    const seen = new Set<string>()
    const list: Prompt[] = []
    for (const item of prompts) {
      if (!item || isPosterPrompt(item) || !hasBlogsHashtag(item)) continue
      const key = item.slug || item.id
      if (seen.has(key)) continue
      seen.add(key)
      list.push(item)
    }
    return list.sort(
      (a, b) => Number(b.featured) - Number(a.featured) || (b.createdAt || '').localeCompare(a.createdAt || '')
    )
  }, [prompts])

  // Collect all *Blogs* hashtags and secondary hashtags present on these blog posts.
  const { blogTagChips, allTagFacets } = useMemo(() => {
    const blogsMap = new Map<string, { key: string; label: string; count: number; isBlogsTag: boolean }>()
    const allMap = new Map<string, { key: string; label: string; count: number; isBlogsTag: boolean }>()

    for (const post of blogPosts) {
      const explicitTags = extractExplicitHashtags(post)
      const seenOnPost = new Set<string>()
      for (const rawTag of explicitTags) {
        const key = rawTag.toLowerCase()
        if (seenOnPost.has(key)) continue
        seenOnPost.add(key)
        const isBlogsTag = isBlogsHashtagName(rawTag)

        const allExisting = allMap.get(key)
        if (allExisting) allExisting.count += 1
        else allMap.set(key, { key, label: `#${rawTag}`, count: 1, isBlogsTag })

        if (isBlogsTag) {
          const blogsExisting = blogsMap.get(key)
          if (blogsExisting) blogsExisting.count += 1
          else blogsMap.set(key, { key, label: `#${rawTag}`, count: 1, isBlogsTag: true })
        }
      }
    }

    const sortFacets = (
      a: { key: string; label: string; count: number; isBlogsTag: boolean },
      b: { key: string; label: string; count: number; isBlogsTag: boolean }
    ) => Number(b.isBlogsTag) - Number(a.isBlogsTag) || b.count - a.count || a.label.localeCompare(b.label)

    return {
      blogTagChips: [...blogsMap.values()].sort(sortFacets),
      allTagFacets: [...allMap.values()].sort(sortFacets),
    }
  }, [blogPosts])

  const trimmed = search.trim()
  const cleanQuery = trimmed.toLowerCase().replace(/^#+/, '')
  const cleanTag = activeTag.trim().toLowerCase().replace(/^#+/, '')

  const matchingTags = useMemo(() => {
    if (!cleanQuery) return allTagFacets.slice(0, 10)
    return allTagFacets
      .filter((item) => item.key.includes(cleanQuery) || item.label.toLowerCase().includes(cleanQuery))
      .sort((a, b) => {
        const aStarts = a.key.startsWith(cleanQuery) ? 1 : 0
        const bStarts = b.key.startsWith(cleanQuery) ? 1 : 0
        return (
          bStarts - aStarts ||
          Number(b.isBlogsTag) - Number(a.isBlogsTag) ||
          b.count - a.count
        )
      })
      .slice(0, 8)
  }, [allTagFacets, cleanQuery])

  const filteredPosts = useMemo(() => {
    let items = blogPosts

    if (cleanTag && cleanTag !== 'all') {
      items = items.filter((post) => {
        const postExplicit = extractExplicitHashtags(post).map((t) => t.toLowerCase())
        const postAllTags = promptTags(post).map((t) => t.replace(/^#+/, ''))
        return postExplicit.includes(cleanTag) || postAllTags.includes(cleanTag)
      })
    }

    if (!cleanQuery) return items

    const scored: { prompt: Prompt; score: number }[] = []
    for (const p of items) {
      const titleLower = (p.title || '').toLowerCase()
      const catLower = (p.category || '').toLowerCase()
      const tagsLower = promptTags(p)
      const blogTagsLower = extractBlogsHashtags(p).map((t) => t.toLowerCase())
      const descLower = (p.description || '').toLowerCase()
      const bodyLower = `${p.blogText || ''} ${p.commonText || ''} ${p.introText || ''}`.toLowerCase()

      let score = 0
      if (titleLower === cleanQuery) score += 100
      else if (titleLower.startsWith(cleanQuery)) score += 75
      else if (titleLower.includes(cleanQuery)) score += 50

      if (blogTagsLower.some((t) => t === cleanQuery || t.startsWith(cleanQuery))) score += 48
      else if (blogTagsLower.some((t) => t.includes(cleanQuery))) score += 34

      if (catLower === cleanQuery || catLower.includes(cleanQuery)) score += 40
      if (tagsLower.some((t) => t === cleanQuery || t.startsWith(cleanQuery))) score += 36
      else if (tagsLower.some((t) => t.includes(cleanQuery))) score += 24

      if (descLower.includes(cleanQuery) || bodyLower.includes(cleanQuery)) score += 14

      if (score > 0) {
        scored.push({ prompt: p, score: score + (p.featured ? 3 : 0) })
      }
    }

    scored.sort(
      (a, b) => b.score - a.score || (b.prompt.createdAt || '').localeCompare(a.prompt.createdAt || '')
    )
    return scored.map((entry) => entry.prompt)
  }, [blogPosts, cleanTag, cleanQuery])

  useEffect(() => {
    setPage(1)
  }, [search, activeTag])

  const autocompleteItems = useMemo(() => filteredPosts.slice(0, 7), [filteredPosts])
  const sidebarPopularPosts = useMemo(() => blogPosts.slice(0, 6), [blogPosts])

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pagePosts = filteredPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (activeIndex >= 0 && activeIndex < autocompleteItems.length) {
      const chosen = autocompleteItems[activeIndex]
      setAutocompleteOpen(false)
      setActiveIndex(-1)
      navigate(promptHref(chosen))
      return
    }
    setAutocompleteOpen(false)
    setActiveIndex(-1)
  }

  const goToPage = (next: number) => {
    setPage(Math.min(Math.max(next, 1), totalPages))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const isFiltered = Boolean(trimmed) || Boolean(cleanTag && cleanTag !== 'all')
  const seoHeading = trimmed
    ? `${trimmed} – Trending Blogs`
    : activeTag
      ? `${activeTag.startsWith('#') ? activeTag : `#${activeTag}`} – Trending Blogs`
      : 'Trending Blogs'
  const seoTitle = `${seoHeading} | ${BRAND_SEO_TITLE}`

  const blogsLoader = useTimedLoadingOverlay('trending-blogs', blogStatus === 'loading', 2000)

  return (
    <div className="detail-shell globalsearch-shell trending-blogs-shell">
      {blogsLoader.visible && (
        <ImgMojoLoadingScreen
          message="Loading trending blogs..."
          subtitle="Fetching the latest articles, guides, and stories from ImgMojo."
          variant="overlay"
          progress={blogsLoader.progress}
          exiting={blogsLoader.exiting}
        />
      )}
      <SeoHead
        pageKey="trending-blogs"
        title={seoTitle}
        ogTitle={seoTitle}
        twitterTitle={seoTitle}
      />
      {header}

      <main className="globalsearch-main trending-blogs-main">
        {/* Global-Search-style Wide Pill Search Bar scoped strictly to *Blogs* hashtags */}
        <form
          ref={searchWrapRef}
          className={`globalsearch-pill-bar ${autocompleteOpen ? 'is-open' : ''}`}
          onSubmit={handleSubmit}
          role="search"
          aria-label="Search Trending Blogs"
        >
          <span className="globalsearch-pill-icon" aria-hidden="true">
            <Search size={19} />
          </span>
          <input
            ref={inputRef}
            value={search}
            onFocus={() => setAutocompleteOpen(true)}
            onChange={(event) => {
              setSearch(event.target.value)
              setAutocompleteOpen(true)
              setActiveIndex(-1)
            }}
            onKeyDown={(event) => {
              const count = autocompleteItems.length
              if (event.key === 'ArrowDown' && count > 0) {
                event.preventDefault()
                setAutocompleteOpen(true)
                setActiveIndex((prev) => (prev + 1) % count)
              } else if (event.key === 'ArrowUp' && count > 0) {
                event.preventDefault()
                setAutocompleteOpen(true)
                setActiveIndex((prev) => (prev <= 0 ? count - 1 : prev - 1))
              } else if (event.key === 'Escape') {
                setAutocompleteOpen(false)
                setActiveIndex(-1)
              }
            }}
            placeholder="Search Trending Blogs (#Blogs, #TechnicalBlogs, #AIBlogs, *Blogs*)..."
            aria-label="Search Trending Blogs"
            aria-autocomplete="list"
            aria-expanded={autocompleteOpen}
            autoComplete="off"
          />
          {activeTag && (
            <button
              type="button"
              className="globalsearch-active-filter-pill"
              onClick={() => setActiveTag('')}
              title="Clear hashtag filter"
            >
              <span>{activeTag.startsWith('#') ? activeTag : `#${activeTag}`}</span>
              <X size={13} />
            </button>
          )}
          {search && (
            <button
              type="button"
              className="top-search-clear"
              aria-label="Clear search"
              onClick={() => {
                setSearch('')
                setActiveIndex(-1)
                inputRef.current?.focus()
              }}
            >
              <X size={15} />
            </button>
          )}

          {autocompleteOpen && (
            <div
              className="top-search-autocomplete globalsearch-autocomplete"
              role="listbox"
              aria-label="Trending blog suggestions"
            >
              {matchingTags.length > 0 && (
                <div className="autocomplete-section">
                  <div className="autocomplete-section-title">
                    <Sparkles size={12} />
                    <span>{cleanQuery ? 'Matching Blog Hashtags' : 'Blog Hashtags (*Blogs*)'}</span>
                  </div>
                  <div className="autocomplete-tags-row">
                    {matchingTags.map((tag) => (
                      <button
                        type="button"
                        key={tag.key}
                        className={`autocomplete-tag-chip is-hash ${
                          cleanTag === tag.key ? 'is-selected' : ''
                        }`}
                        onClick={() => {
                          setActiveTag(tag.label)
                          setAutocompleteOpen(false)
                        }}
                      >
                        <span>{tag.label}</span>
                        {tag.count > 0 && <small>{tag.count}</small>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="autocomplete-section">
                <div className="autocomplete-section-title">
                  <Flame size={12} />
                  <span>
                    {cleanQuery
                      ? `Matching Blogs (${filteredPosts.length})`
                      : `Trending Blogs (${filteredPosts.length})`}
                  </span>
                </div>
                {autocompleteItems.length > 0 ? (
                  <div className="autocomplete-prompt-list">
                    {autocompleteItems.map((item, idx) => {
                      const blogTags = extractBlogsHashtags(item)
                      const otherTags = promptLabels(item).filter(
                        (label) => !blogTags.some((b) => b.toLowerCase() === label.toLowerCase())
                      )
                      const displayTags = [...blogTags, ...otherTags].slice(0, 3)
                      return (
                        <button
                          type="button"
                          role="option"
                          aria-selected={idx === activeIndex}
                          key={item.id}
                          className={`autocomplete-prompt-item ${idx === activeIndex ? 'is-active' : ''}`}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            setAutocompleteOpen(false)
                            navigate(promptHref(item))
                          }}
                        >
                          <div className="autocomplete-prompt-thumb">
                            {item.image ? (
                              <img src={imageAtWidth(item.image, 120)} alt="" loading="lazy" />
                            ) : (
                              <FileText size={16} />
                            )}
                          </div>
                          <div className="autocomplete-prompt-meta">
                            <strong className="autocomplete-prompt-title">
                              {item.title || item.category || 'Blog Article'}
                            </strong>
                            <div className="autocomplete-prompt-sub">
                              {displayTags.map((t) => (
                                <span key={t} className="autocomplete-prompt-hash">
                                  #{t.replace(/^#+/, '')}
                                </span>
                              ))}
                            </div>
                          </div>
                          <ArrowUpRight size={15} className="autocomplete-prompt-arrow" />
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="autocomplete-empty">
                    {blogPosts.length === 0
                      ? 'No blogs with *Blogs* hashtags (#Blogs, #TechnicalBlogs, #AIBlogs) found yet.'
                      : `No matching blogs found for “${trimmed}”.`}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>

        {/* Two-Column Editorial Feed Layout matching reference */}
        <div className="tb-feed-layout">
          {/* Left Main Column: Latest Articles */}
          <section className="tb-feed-main" aria-label="Latest Articles">
            <div className="tb-feed-section-head">
              <div className="tb-feed-head-left">
                <button
                  type="button"
                  className="tb-feed-back-btn"
                  onClick={() => navigate('/')}
                  aria-label="Back to home"
                  title="Back to home"
                >
                  <ArrowLeft size={16} />
                </button>
                <h1>{isFiltered ? seoHeading : 'Latest Articles'}</h1>
              </div>
              <span className="tb-feed-count" aria-live="polite">
                {filteredPosts.length} {filteredPosts.length === 1 ? 'Article' : 'Articles'}
              </span>
            </div>

            {blogStatus === 'loading' && blogPosts.length === 0 && !blogsLoader.visible ? (
              <ImgMojoLoadingScreen
                message="Loading trending blogs..."
                subtitle="Fetching the latest articles, guides, and stories from ImgMojo."
                variant="embedded"
              />
            ) : filteredPosts.length === 0 ? (
              <div className="trending-blogs-state-card">
                <div className="trending-blogs-state-icon">
                  <FileText size={24} />
                </div>
                <h2>
                  {blogPosts.length === 0
                    ? 'No Trending Blogs published yet'
                    : 'No matching articles found'}
                </h2>
                <p>
                  {blogPosts.length === 0 ? (
                    <>
                      Publish a post with any <code>*Blogs*</code> hashtag such as{' '}
                      <code>#Blogs</code>, <code>#TechnicalBlogs</code>, or <code>#AIBlogs</code>{' '}
                      and it will appear here automatically.
                    </>
                  ) : (
                    'Try another keyword or clear your hashtag filter to browse all articles.'
                  )}
                </p>
                <div className="trending-blogs-state-actions">
                  {isFiltered ? (
                    <button
                      type="button"
                      className="trending-blogs-primary-btn"
                      onClick={() => {
                        setSearch('')
                        setActiveTag('')
                      }}
                    >
                      Reset filters
                    </button>
                  ) : (
                    <Link to="/" className="trending-blogs-primary-btn">
                      Back to Home <ArrowRight size={15} />
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <>
                <div className="tb-article-list">
                  {pagePosts.map((post) => {
                    const emblem = resolveTopicEmblem(post)
                    const readMins = estimateReadMinutes(post)
                    const timeLabel = formatRelativeOrDate(post.createdAt)
                    const primaryTag =
                      extractExplicitHashtags(post).find((t) => !isBlogsHashtagName(t)) ||
                      extractBlogsHashtags(post)[0] ||
                      'Blogs'

                    return (
                      <Link key={post.id} to={promptHref(post)} className="tb-article-row">
                        <div
                          className={`tb-article-emblem ${emblem.lines.length > 1 ? 'is-stacked' : ''}`}
                          style={{ background: emblem.bg, color: emblem.color }}
                          aria-hidden="true"
                        >
                          {emblem.lines.map((line, i) => (
                            <span key={i}>{line}</span>
                          ))}
                        </div>

                        <div className="tb-article-content">
                          <h3>{post.title}</h3>
                          <div className="tb-article-meta">
                            <span className="tb-article-author">
                              {post.image ? (
                                <img
                                  src={imageAtWidth(post.image, 64)}
                                  alt=""
                                  className="tb-article-avatar-img"
                                  loading="lazy"
                                />
                              ) : (
                                <span className="tb-article-avatar-dot" aria-hidden="true">
                                  IM
                                </span>
                              )}
                              <span>ImgMojo Editorial</span>
                            </span>

                            <span className="tb-article-time">
                              <Clock3 size={13} />
                              <span>{timeLabel}</span>
                            </span>

                            <span className="tb-article-read-badge">
                              <span className="tb-article-coin" aria-hidden="true">
                                {readMins}m
                              </span>
                              <span>#{primaryTag}</span>
                            </span>
                          </div>
                        </div>

                        <span className="tb-article-pill">Article</span>
                      </Link>
                    )
                  })}
                </div>

                {totalPages > 1 && (
                  <nav className="trending-blogs-pagination" aria-label="Trending Blogs pages">
                    <button
                      type="button"
                      className="trending-blogs-page-btn"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ArrowLeft size={14} /> Prev
                    </button>
                    <span className="trending-blogs-page-indicator">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      className="trending-blogs-page-btn"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next <ArrowRight size={14} />
                    </button>
                  </nav>
                )}
              </>
            )}
          </section>

          {/* Right Sidebar Column: Topics + Popular Blogs (matching reference widgets) */}
          <aside className="tb-feed-sidebar" aria-label="Blog topics and highlights">
            {/* Widget 1: Blog Topics / Hashtags */}
            <div className="tb-side-card">
              <div className="tb-side-card-head">
                <h2>Explore Topics</h2>
                {isFiltered ? (
                  <button
                    type="button"
                    className="tb-side-viewall"
                    onClick={() => {
                      setSearch('')
                      setActiveTag('')
                    }}
                  >
                    View all
                  </button>
                ) : (
                  <span className="tb-side-viewall is-muted">
                    {allTagFacets.length} tags
                  </span>
                )}
              </div>

              {allTagFacets.length > 0 ? (
                <div className="tb-side-topics" role="tablist" aria-label="Filter by blog topic">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!cleanTag || cleanTag === 'all'}
                    className={`tb-side-topic-chip ${!cleanTag || cleanTag === 'all' ? 'is-active' : ''}`}
                    onClick={() => setActiveTag('')}
                  >
                    <span>All Blogs</span>
                    <small>{blogPosts.length}</small>
                  </button>
                  {(blogTagChips.length > 0 ? allTagFacets : blogTagChips).slice(0, 10).map((chip) => (
                    <button
                      type="button"
                      role="tab"
                      key={chip.key}
                      aria-selected={cleanTag === chip.key}
                      className={`tb-side-topic-chip ${cleanTag === chip.key ? 'is-active' : ''}`}
                      onClick={() => setActiveTag(chip.label)}
                    >
                      <span>{chip.label}</span>
                      <small>{chip.count}</small>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="tb-side-empty">Topics appear automatically as blogs are published.</p>
              )}
            </div>

            {/* Widget 2: Trending & Recent Reads (matches right sidebar feed in reference) */}
            <div className="tb-side-card">
              <div className="tb-side-card-head">
                <h2>Trending Reads</h2>
                <button
                  type="button"
                  className="tb-side-viewall"
                  onClick={() => {
                    setSearch('')
                    setActiveTag('')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  View all
                </button>
              </div>

              {sidebarPopularPosts.length > 0 ? (
                <div className="tb-side-feed">
                  {sidebarPopularPosts.map((post, idx) => {
                    const avatarBg = SIDEBAR_AVATAR_COLORS[idx % SIDEBAR_AVATAR_COLORS.length]
                    const readMins = estimateReadMinutes(post)
                    const timeLabel = formatRelativeOrDate(post.createdAt)
                    return (
                      <Link key={post.id} to={promptHref(post)} className="tb-side-item">
                        {post.image ? (
                          <img
                            src={imageAtWidth(post.image, 96)}
                            alt=""
                            className="tb-side-avatar-img"
                            loading="lazy"
                          />
                        ) : (
                          <span
                            className="tb-side-avatar-initials"
                            style={{ background: avatarBg }}
                            aria-hidden="true"
                          >
                            {getTitleInitials(post.title)}
                          </span>
                        )}

                        <div className="tb-side-item-body">
                          <h4>{post.title}</h4>
                          <div className="tb-side-item-foot">
                            <span className="tb-side-item-meta">
                              ImgMojo · {timeLabel}
                            </span>
                            <span className="tb-side-read-pill">
                              <Clock3 size={11} />
                              <span>{readMins}m</span>
                            </span>
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              ) : (
                <p className="tb-side-empty">No trending blogs yet.</p>
              )}
            </div>
          </aside>
        </div>
      </main>

      {footer}
    </div>
  )
}
