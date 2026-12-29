import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bookmark, Clock3, FileText, Search, Sparkles, X } from 'lucide-react'
import { SeoHead } from '../../seo/SeoHead'
import { responsiveImage } from '../../data/prompt-image'
import {
  AI_BLOGS_HASHTAG,
  hasAiBlogsHashtag,
  isPosterPrompt,
  promptHref,
  promptLabels,
  type Prompt,
} from '../../domain/prompt'
import { ImgMojoLoadingScreen, useTimedLoadingOverlay } from '../ImgMojoLoadingScreen'
import './AiBlogsPage.css'

interface AiBlogsPageProps {
  prompts: Prompt[]
  blogStatus?: 'idle' | 'loading' | 'connected' | 'error'
  header: ReactNode
  footer: ReactNode
}

const EXCLUDED_TOPIC_KEYS = new Set(['aiblogs', 'aiblog', 'ai-blogs', 'ai-blog', 'featured', 'general'])
const PAGE_SIZE = 12

function estimateReadMinutes(prompt: Prompt): number {
  const source = [prompt.blogText, prompt.commonText, prompt.introText, prompt.description, prompt.promptText]
    .filter(Boolean)
    .join(' ')
  const words = source.trim().split(/\s+/).filter(Boolean).length
  if (!words) return 2
  return Math.max(1, Math.round(words / 200))
}

function getExcerpt(prompt: Prompt, maxLen = 175): string {
  const raw = (prompt.blogText || prompt.commonText || prompt.introText || prompt.description || '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!raw) return 'Read the complete AI guide, examples, and ready-to-use tips on ImgMojo.'
  if (raw.length <= maxLen) return raw
  return `${raw.slice(0, maxLen - 1).trimEnd()}…`
}

function formatDate(iso?: string): string {
  if (!iso) return ''
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function topicTagsForPost(prompt: Prompt): string[] {
  return promptLabels(prompt).filter((label) => !EXCLUDED_TOPIC_KEYS.has(label.toLowerCase()))
}

export default function AiBlogsPage({
  prompts,
  blogStatus = 'idle',
  header,
  footer,
}: AiBlogsPageProps) {
  const [search, setSearch] = useState('')
  const [activeTopic, setActiveTopic] = useState('All')
  const [page, setPage] = useState(1)

  const blogPosts = useMemo(() => {
    const seen = new Set<string>()
    const list: Prompt[] = []
    for (const item of prompts) {
      if (!item || isPosterPrompt(item) || !hasAiBlogsHashtag(item)) continue
      const key = item.slug || item.id
      if (seen.has(key)) continue
      seen.add(key)
      list.push(item)
    }
    return list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
  }, [prompts])

  const topics = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>()
    for (const post of blogPosts) {
      for (const label of topicTagsForPost(post)) {
        const key = label.toLowerCase()
        const prev = counts.get(key)
        if (prev) prev.count += 1
        else counts.set(key, { label, count: 1 })
      }
    }
    return [...counts.values()]
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
      .slice(0, 10)
  }, [blogPosts])

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase()
    const topicKey = activeTopic.toLowerCase()
    return blogPosts.filter((post) => {
      if (activeTopic !== 'All') {
        const postTopicKeys = topicTagsForPost(post).map((t) => t.toLowerCase())
        if (!postTopicKeys.includes(topicKey)) return false
      }
      if (!q) return true
      const haystack = [
        post.title,
        post.description,
        post.blogText,
        post.commonText,
        post.category,
        ...promptLabels(post),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [blogPosts, search, activeTopic])

  useEffect(() => {
    setPage(1)
  }, [search, activeTopic])

  const isFiltered = Boolean(search.trim()) || activeTopic !== 'All'
  const showFeatured = !isFiltered && page === 1 && filteredPosts.length > 0
  const featuredPost = showFeatured ? filteredPosts[0] : null
  const remainingPosts = showFeatured ? filteredPosts.slice(1) : filteredPosts

  const totalPages = Math.max(1, Math.ceil(remainingPosts.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pagePosts = remainingPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const goToPage = (next: number) => {
    setPage(Math.min(Math.max(next, 1), totalPages))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const aiBlogsLoader = useTimedLoadingOverlay('ai-blogs', blogStatus === 'loading', 2000)

  return (
    <div className="detail-shell aiblogs-shell">
      {aiBlogsLoader.visible && (
        <ImgMojoLoadingScreen
          message="Loading AI blogs..."
          subtitle="Fetching the latest AI articles and guides from ImgMojo."
          variant="overlay"
          progress={aiBlogsLoader.progress}
          exiting={aiBlogsLoader.exiting}
        />
      )}
      <SeoHead pageKey="ai-blogs" />
      {header}

      <main className="aiblogs-main">
        <section className="aiblogs-hero">
          <div className="aiblogs-hero-copy">
            <span className="aiblogs-kicker">
              <FileText size={14} />
              <span>IMGMOJO · AI BLOGS</span>
            </span>
            <h1>AI Blogs &amp; Creative Guides</h1>
            <p>
              Deep-dive articles, practical AI workflows, prompt engineering guides, and step-by-step
              tutorials for ChatGPT, Google Gemini, Midjourney, and visual design.
            </p>
          </div>

          <div className="aiblogs-controls">
            <div className="aiblogs-search-box">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search AI blogs, tutorials, tools, or topics…"
                aria-label="Search AI blogs"
              />
              {search && (
                <button
                  type="button"
                  className="aiblogs-search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="aiblogs-stats-pill" aria-live="polite">
              <Sparkles size={14} />
              <span>
                {filteredPosts.length} {filteredPosts.length === 1 ? 'Article' : 'Articles'}
              </span>
            </div>
          </div>

          {topics.length > 0 && (
            <div className="aiblogs-topics" role="tablist" aria-label="Filter AI Blogs by topic">
              <button
                type="button"
                role="tab"
                aria-selected={activeTopic === 'All'}
                className={`aiblogs-topic-pill ${activeTopic === 'All' ? 'is-active' : ''}`}
                onClick={() => setActiveTopic('All')}
              >
                All Topics
                <span>{blogPosts.length}</span>
              </button>
              {topics.map((topic) => (
                <button
                  type="button"
                  role="tab"
                  key={topic.label}
                  aria-selected={activeTopic === topic.label}
                  className={`aiblogs-topic-pill ${activeTopic === topic.label ? 'is-active' : ''}`}
                  onClick={() => setActiveTopic(topic.label)}
                >
                  #{topic.label}
                  <span>{topic.count}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {blogStatus === 'loading' && blogPosts.length === 0 && !aiBlogsLoader.visible ? (
          <ImgMojoLoadingScreen
            message="Loading AI blogs..."
            subtitle="Fetching the latest AI articles and guides from ImgMojo."
            variant="embedded"
          />
        ) : filteredPosts.length === 0 ? (
          <section className="aiblogs-state-card">
            <div className="aiblogs-state-icon">
              <FileText size={24} />
            </div>
            <h2>{blogPosts.length === 0 ? 'No AI Blogs published yet' : 'No matching AI blogs found'}</h2>
            <p>
              {blogPosts.length === 0 ? (
                <>
                  Publish a Blogger post with the <code>{AI_BLOGS_HASHTAG}</code> or{' '}
                  <code>#AIBlog</code> hashtag and it will automatically appear here.
                </>
              ) : (
                'Try clearing your search or selecting another topic filter.'
              )}
            </p>
            <div className="aiblogs-state-actions">
              {isFiltered ? (
                <button
                  type="button"
                  className="aiblogs-primary-btn"
                  onClick={() => {
                    setSearch('')
                    setActiveTopic('All')
                  }}
                >
                  Reset filters
                </button>
              ) : (
                <Link to="/Globalsearch" className="aiblogs-primary-btn">
                  Explore Prompt Library <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </section>
        ) : (
          <>
            {featuredPost && (
              <section className="aiblogs-featured-wrap" aria-label="Featured AI blog article">
                <Link to={promptHref(featuredPost)} className="aiblogs-featured-card">
                  <div className="aiblogs-featured-media">
                    {featuredPost.image ? (
                      <img
                        {...responsiveImage(featuredPost.image, '(max-width: 900px) 100vw, 52vw')}
                        alt={featuredPost.imageAlt || featuredPost.title}
                        loading="eager"
                      />
                    ) : (
                      <div className="aiblogs-media-fallback">
                        <FileText size={36} />
                      </div>
                    )}
                    <span className="aiblogs-featured-badge">Latest Article</span>
                  </div>

                  <div className="aiblogs-featured-body">
                    <div className="aiblogs-meta-row">
                      {formatDate(featuredPost.createdAt) && (
                        <span>
                          <Bookmark size={13} />
                          {formatDate(featuredPost.createdAt)}
                        </span>
                      )}
                      <span>
                        <Clock3 size={13} />
                        {estimateReadMinutes(featuredPost)} min read
                      </span>
                    </div>

                    <h2>{featuredPost.title}</h2>
                    <p>{getExcerpt(featuredPost, 240)}</p>

                    {topicTagsForPost(featuredPost).length > 0 && (
                      <div className="aiblogs-card-tags">
                        {topicTagsForPost(featuredPost)
                          .slice(0, 4)
                          .map((tag) => (
                            <span className="aiblogs-tag" key={tag}>
                              #{tag}
                            </span>
                          ))}
                      </div>
                    )}

                    <span className="aiblogs-read-cta">
                      Read full article <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              </section>
            )}

            {pagePosts.length > 0 && (
              <section className="aiblogs-grid-section" aria-label="AI blog articles">
                <div className="aiblogs-grid">
                  {pagePosts.map((post) => {
                    const postTags = topicTagsForPost(post).slice(0, 3)
                    const dateText = formatDate(post.createdAt)
                    return (
                      <Link key={post.id} to={promptHref(post)} className="aiblogs-card">
                        <div className="aiblogs-card-media">
                          {post.image ? (
                            <img
                              {...responsiveImage(post.image, '(max-width: 680px) 100vw, (max-width: 1080px) 50vw, 33vw')}
                              alt={post.imageAlt || post.title}
                              loading="lazy"
                            />
                          ) : (
                            <div className="aiblogs-media-fallback">
                              <FileText size={28} />
                            </div>
                          )}
                        </div>

                        <div className="aiblogs-card-body">
                          <div className="aiblogs-meta-row">
                            {dateText && (
                              <span>
                                <Bookmark size={12} />
                                {dateText}
                              </span>
                            )}
                            <span>
                              <Clock3 size={12} />
                              {estimateReadMinutes(post)} min read
                            </span>
                          </div>

                          <h3>{post.title}</h3>
                          <p>{getExcerpt(post, 150)}</p>

                          {postTags.length > 0 && (
                            <div className="aiblogs-card-tags">
                              {postTags.map((tag) => (
                                <span className="aiblogs-tag" key={tag}>
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <span className="aiblogs-read-cta">
                            Read article <ArrowRight size={14} />
                          </span>
                        </div>
                      </Link>
                    )
                  })}
                </div>

                {totalPages > 1 && (
                  <nav className="aiblogs-pagination" aria-label="AI Blogs pages">
                    <button
                      type="button"
                      className="aiblogs-page-btn"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ArrowLeft size={14} /> Prev
                    </button>
                    <span className="aiblogs-page-indicator">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      className="aiblogs-page-btn"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next <ArrowRight size={14} />
                    </button>
                  </nav>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {footer}
    </div>
  )
}
