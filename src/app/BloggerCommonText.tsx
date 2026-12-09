import { useState } from 'react'
import { ArrowDown, ChevronDown, FileText } from 'lucide-react'
import './BloggerCommonText.css'

export function BloggerCommonText({
  html,
  jumpTargetId = 'prompt-sections-start',
  promptCount,
}: {
  html?: string
  jumpTargetId?: string
  promptCount?: number
}) {
  const [collapsed, setCollapsed] = useState(false)

  if (!html || !html.trim()) return null

  const handleJump = () => {
    const el = document.getElementById(jumpTargetId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <section className="bct-card" aria-label="Page overview and guide">
      <div className="bct-toolbar">
        <span className="bct-badge">
          <FileText size={14} />
          <span>OVERVIEW &amp; GUIDE</span>
        </span>
        <div className="bct-actions">
          <button
            type="button"
            className="bct-jump-btn"
            onClick={handleJump}
          >
            <span>{promptCount && promptCount >= 2 ? `Jump to ${promptCount} Prompts` : 'Jump to Prompt'}</span>
            <ArrowDown size={13} />
          </button>
          <button
            type="button"
            className="bct-toggle-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
          >
            <span>{collapsed ? 'Show' : 'Hide'}</span>
            <ChevronDown
              size={14}
              style={{
                transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                transition: 'transform 0.18s ease',
              }}
            />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div
          className="bct-body"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </section>
  )
}
