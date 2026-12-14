import { useMemo } from 'react'
import { AlignLeft, ArrowUp, Clock3, FileText } from 'lucide-react'
import './BloggerArticleSection.css'

interface TocItem {
  id: string
  text: string
}

function extractTocHeadings(html: string): TocItem[] {
  if (!html || typeof DOMParser === 'undefined') return []
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const headings = Array.from(doc.body.querySelectorAll('h2[id]'))
    return headings
      .filter((h) => !h.classList.contains('bas-lead-heading'))
      .map((h) => ({
        id: h.getAttribute('id') || '',
        text: (h.textContent || '').replace(/\s+/g, ' ').trim(),
      }))
      .filter((item) => Boolean(item.id && item.text))
  } catch {
    return []
  }
}

function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  if (!words) return 1
  return Math.max(1, Math.round(words / 210))
}

export function BloggerArticleSection({
  html,
  plainText,
  jumpTargetId = 'prompt-sections-start',
}: {
  html?: string
  plainText?: string
  jumpTargetId?: string
}) {
  const toc = useMemo(() => extractTocHeadings(html || ''), [html])
  const readMinutes = useMemo(
    () => estimateReadingMinutes(plainText || (html || '').replace(/<[^>]+>/g, ' ')),
    [plainText, html],
  )

  if (!html || !html.trim()) return null

  const scrollToId = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <article className="bas-article" aria-label="Blog guide and article">
      <div className="bas-topbar">
        <div className="bas-meta-group">
          <span className="bas-badge">
            <FileText size={14} />
            <span>BLOG &amp; COMPLETE GUIDE</span>
          </span>
          <span className="bas-read-time">
            <Clock3 size={13} />
            <span>{readMinutes} min read</span>
          </span>
        </div>

        <button
          type="button"
          className="bas-jump-top-btn"
          onClick={() => scrollToId(jumpTargetId)}
        >
          <ArrowUp size={13} />
          <span>Back to Prompt</span>
        </button>
      </div>

      {toc.length >= 2 && (
        <nav className="bas-toc" aria-label="In this article">
          <div className="bas-toc-label">
            <AlignLeft size={14} />
            <span>In this guide</span>
          </div>
          <div className="bas-toc-links">
            {toc.map((item) => (
              <button
                key={item.id}
                type="button"
                className="bas-toc-chip"
                onClick={() => scrollToId(item.id)}
              >
                {item.text}
              </button>
            ))}
          </div>
        </nav>
      )}

      <div
        className="bas-body"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </article>
  )
}
