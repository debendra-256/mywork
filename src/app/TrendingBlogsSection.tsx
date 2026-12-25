import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock3, FileText } from 'lucide-react'
import { responsiveImage } from '../data/prompt-image'
import {
  extractBlogsHashtags,
  extractExplicitHashtags,
  hasBlogsHashtag,
  isPosterPrompt,
  promptHref,
  type Prompt,
} from '../domain/prompt'
import './TrendingBlogsSection.css'

interface TrendingBlogsSectionProps {
  prompts: Prompt[]
}

const GENERIC_CATEGORIES = new Set(['articles', 'general', 'featured', 'all', 'blogs', 'blog'])

function estimateReadMinutes(prompt: Prompt): number {
  const source = [prompt.blogText, prompt.commonText, prompt.introText, prompt.description, prompt.promptText]
    .filter(Boolean)
    .join(' ')
  const words = source.trim().split(/\s+/).filter(Boolean).length
  if (!words) return 3
  return Math.max(1, Math.round(words / 200))
}

function formatBlogDate(iso?: string): string {
  if (!iso) return ''
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function resolveBadgeLabel(prompt: Prompt): string {
  const cleanCat = (prompt.category || '').replace(/^#+/, '').trim()
  if (cleanCat && !GENERIC_CATEGORIES.has(cleanCat.toLowerCase())) {
    return cleanCat
  }
  const otherTag = extractExplicitHashtags(prompt).find(
    (tag) => !tag.toLowerCase().includes('blogs') && !GENERIC_CATEGORIES.has(tag.toLowerCase())
  )
  if (otherTag) return otherTag
  const blogTag = extractBlogsHashtags(prompt)[0]
  if (blogTag) return `#${blogTag}`
  return '#Blogs'
}

export function TrendingBlogsSection({ prompts }: TrendingBlogsSectionProps) {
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

  if (blogPosts.length === 0) return null

  const featuredPost = blogPosts[0]
  const sidePosts = blogPosts.slice(1, 6)
  const featuredDate = formatBlogDate(featuredPost.createdAt)
  const featuredReadMins = estimateReadMinutes(featuredPost)
  const featuredLabel = resolveBadgeLabel(featuredPost)

  return (
    <section
      className="curated-home-section trending-blogs-home-section"
      id="trending-blogs"
      aria-label="Trending Blogs"
    >
      <div className="tb-home-header">
        <div className="tb-home-title-group">
          <span className="tb-home-book-icon" aria-hidden="true">
            <svg viewBox="0 0 36 36" width="38" height="38" fill="none">
              <path
                d="M18 9.2C14.8 7 10.6 6.2 6.8 6.8C5.8 7 5 7.8 5 8.8V26.4C5 27.6 6.1 28.5 7.3 28.3C10.9 27.7 14.9 28.4 18 30.6M18 9.2C21.2 7 25.4 6.2 29.2 6.8C30.2 7 31 7.8 31 8.8V26.4C31 27.6 29.9 28.5 28.7 28.3C25.1 27.7 21.1 28.4 18 30.6M18 9.2V30.6"
                stroke="url(#tbBookGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient id="tbBookGrad" x1="5" y1="6" x2="31" y2="30" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#9333EA" />
                  <stop offset="100%" stopColor="#6366F1" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <div className="tb-home-title-copy">
            <h2>Trending Blogs</h2>
            <p>Latest tutorials, tips and creative ideas for AI, design and more.</p>
          </div>
        </div>

        <Link to="/trending-blogs" className="tb-home-viewall">
          <span>View All Blogs</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className={`tb-home-layout ${sidePosts.length === 0 ? 'is-single' : ''}`}>
        {/* Left Featured Blog Card */}
        <Link to={promptHref(featuredPost)} className="tb-home-featured">
          <div className="tb-home-featured-media">
            {featuredPost.image ? (
              <img
                {...responsiveImage(featuredPost.image, '(max-width: 900px) 100vw, 48vw')}
                alt={featuredPost.imageAlt || featuredPost.title}
                loading="lazy"
              />
            ) : (
              <div className="tb-home-media-fallback">
                <FileText size={38} />
              </div>
            )}
            <span className="tb-home-featured-pill">
              <span className="tb-home-star" aria-hidden="true">★</span>
              <span>Featured</span>
            </span>
          </div>

          <div className="tb-home-featured-body">
            <span className="tb-home-cat-pill tone-lavender">{featuredLabel}</span>
            <h3>{featuredPost.title}</h3>
            <div className="tb-home-featured-foot">
              <div className="tb-home-meta-row">
                {featuredDate && (
                  <span>
                    <svg viewBox="0 0 18 18" width="14" height="14" fill="none" aria-hidden="true">
                      <rect x="2.2" y="3.5" width="13.6" height="12.2" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M5.5 1.8V4.6M12.5 1.8V4.6M2.4 7.4H15.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    {featuredDate}
                  </span>
                )}
                <span>
                  <Clock3 size={14} />
                  {featuredReadMins} min read
                </span>
              </div>

              <span className="tb-home-circle-arrow" aria-hidden="true">
                <ArrowRight size={16} />
              </span>
            </div>
          </div>
        </Link>

        {/* Right Column: Up to 5 Compact Blog Rows */}
        {sidePosts.length > 0 && (
          <div className="tb-home-list">
            {sidePosts.map((post, idx) => {
              const toneClasses = ['tone-peach', 'tone-mint', 'tone-lavender', 'tone-sky', 'tone-rose']
              const toneClass = toneClasses[idx % toneClasses.length]
              const readMins = estimateReadMinutes(post)
              const label = resolveBadgeLabel(post)
              return (
                <Link key={post.id} to={promptHref(post)} className="tb-home-row">
                  <div className={`tb-home-row-thumb ${toneClass}`}>
                    {post.image ? (
                      <img
                        {...responsiveImage(post.image, '160px')}
                        alt={post.imageAlt || post.title}
                        loading="lazy"
                      />
                    ) : (
                      <span className="tb-home-row-fallback">
                        <FileText size={22} />
                      </span>
                    )}
                  </div>

                  <div className="tb-home-row-body">
                    <span className={`tb-home-cat-pill ${toneClass}`}>{label}</span>
                    <h4>{post.title}</h4>
                    <span className="tb-home-row-meta">
                      <Clock3 size={13} />
                      {readMins} min read
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
