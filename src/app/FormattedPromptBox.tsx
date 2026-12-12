import { Fragment, useMemo, useState, type ReactNode } from 'react'
import { AlignLeft, Check, Code2, Copy, Sparkles } from 'lucide-react'
import './FormattedPromptBox.css'

/**
 * Renders inline formatting tokens cleanly while keeping the underlying raw text untouched for clipboard copy.
 * Supports: **bold**, *italic*, `code`, {{PLACEHOLDERS}}, [BRACKET_VARS], --ai-flags, and short "quoted" display text.
 */
function renderInlineTokens(text: string, keyPrefix: string): ReactNode[] {
  const tokenRegex =
    /(\*\*[^*\n]+?\*\*|`[^`\n]+?`|\{\{[^}\n]+?\}\}|\[[A-Z0-9][A-Z0-9 _/\-–—]{1,42}\]|(?:^|\s)(--[a-zA-Z]{1,16}(?:\s+[^\s,;]+)?)|\*[^*\n]+?\*|"[^"\n]{2,64}")/g

  const parts: ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  let tokenIdx = 0

  while ((match = tokenRegex.exec(text)) !== null) {
    const fullMatch = match[0]
    let matchStart = match.index

    // Preserve leading whitespace captured by the --flag branch
    if (match[2] && fullMatch.startsWith(' ')) {
      const leadingSpaces = fullMatch.length - fullMatch.trimStart().length
      matchStart += leadingSpaces
    }

    if (matchStart > lastIndex) {
      parts.push(
        <Fragment key={`${keyPrefix}-t-${tokenIdx++}`}>
          {text.slice(lastIndex, matchStart)}
        </Fragment>,
      )
    }

    const token = match[2] ? match[2] : fullMatch
    const k = `${keyPrefix}-m-${tokenIdx++}`

    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      const inner = token.slice(2, -2)
      parts.push(
        <strong key={k} className="pbox-inline-bold">
          {renderInlineTokens(inner, `${k}-b`)}
        </strong>,
      )
    } else if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      parts.push(
        <code key={k} className="pbox-inline-code">
          {token.slice(1, -1)}
        </code>,
      )
    } else if (
      (token.startsWith('{{') && token.endsWith('}}')) ||
      (token.startsWith('[') && token.endsWith(']'))
    ) {
      parts.push(
        <span key={k} className="pbox-inline-var">
          {token}
        </span>,
      )
    } else if (token.startsWith('--')) {
      parts.push(
        <span key={k} className="pbox-inline-flag">
          {token}
        </span>,
      )
    } else if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      parts.push(
        <em key={k} className="pbox-inline-italic">
          {token.slice(1, -1)}
        </em>,
      )
    } else if (token.startsWith('"') && token.endsWith('"') && token.length > 2) {
      parts.push(
        <span key={k} className="pbox-inline-quote">
          {token}
        </span>,
      )
    } else {
      parts.push(<Fragment key={k}>{token}</Fragment>)
    }

    lastIndex = match.index + fullMatch.length
  }

  if (lastIndex < text.length) {
    parts.push(
      <Fragment key={`${keyPrefix}-end`}>{text.slice(lastIndex)}</Fragment>,
    )
  }

  return parts.length > 0 ? parts : [text]
}

const KNOWN_KV_KEYS =
  /^(?:style|lighting|camera|lens|composition|layout|aspect\s*ratio|ratio|size|format|color\s*palette|colour\s*palette|palette|colors?|colours?|typography|font|text|headline|slogan|greeting|subject|background|setting|scene|mood|atmosphere|tone|resolution|quality|wardrobe|outfit|dress|pose|expression|framing|angle|depth\s*of\s*field|details?|elements?|decorations?|illustrations?|emblem|logo|flag|negative\s*prompt|avoid|do\s*not|rules?|strict\s*rules?|output|theme|vibe|era|finish|texture|shadows?|highlights?|focus|name|designation|title|subtitle|footer|header|placement|position)$/i

function splitKeyValue(line: string): { label: string; value: string } | null {
  // **Key:** Value or **Key**: Value
  const boldKv = line.match(/^\*\*([^*:\n]{2,48}?)(?::\*\*|\*\*:)\s+(.+)$/)
  if (boldKv) {
    return { label: boldKv[1].trim(), value: boldKv[2].trim() }
  }

  // Known plain Key: Value (e.g. "Aspect Ratio: 4:5 vertical")
  const plainKv = line.match(/^([A-Za-z][A-Za-z0-9\s/&()\-–—]{1,32}):\s+(.+)$/)
  if (plainKv) {
    const candidateKey = plainKv[1].trim()
    const wordCount = candidateKey.split(/\s+/).length
    if (KNOWN_KV_KEYS.test(candidateKey) || (wordCount <= 3 && /^[A-Z]/.test(candidateKey) && plainKv[2].length >= 4)) {
      return { label: candidateKey, value: plainKv[2].trim() }
    }
  }

  return null
}

function stripHeadingDecorations(raw: string): string {
  return raw
    .replace(/^#+\s*/, '')
    .replace(/\s*#+$/, '')
    .replace(/^\*\*(.+)\*\*$/, '$1')
    .replace(/:$/, '')
    .trim()
}

type ParsedBlock =
  | { type: 'title'; text: string }
  | { type: 'section'; text: string; num?: string }
  | { type: 'divider' }
  | { type: 'callout'; label?: string; text: string }
  | { type: 'bullet'; text: string; checked?: boolean; nested?: boolean }
  | { type: 'numbered'; num: string; text: string; nested?: boolean }
  | { type: 'kv'; label: string; value: string }
  | { type: 'paragraph'; text: string }
  | { type: 'spacer' }

function parseSectionHeading(raw: string): { num?: string; text: string } {
  const cleaned = stripHeadingDecorations(raw)
  const numbered = cleaned.match(/^(\d{1,2})[.)]\s+(.+)$/)
  if (numbered) {
    return { num: numbered[1], text: numbered[2].trim() }
  }
  return { text: cleaned }
}

function parsePromptBlocks(rawText: string): ParsedBlock[] {
  const lines = rawText.replace(/\r\n?/g, '\n').split('\n')
  const blocks: ParsedBlock[] = []
  let hasTitle = false

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed) {
      if (blocks.length > 0 && blocks[blocks.length - 1].type !== 'spacer') {
        blocks.push({ type: 'spacer' })
      }
      continue
    }

    // Horizontal rule
    if (/^(?:[-*_═─]{3,})$/.test(trimmed)) {
      blocks.push({ type: 'divider' })
      continue
    }

    // Markdown H1 / H2 -> First unnumbered heading is Prominent Prompt Title Banner;
    // subsequent or numbered headings become crisp Section Subheadings
    const h12 = trimmed.match(/^#{1,2}\s+(.+)$/)
    if (h12) {
      const parsed = parseSectionHeading(h12[1])
      if (!hasTitle && !parsed.num) {
        hasTitle = true
        blocks.push({ type: 'title', text: parsed.text })
      } else {
        blocks.push({ type: 'section', text: parsed.text, num: parsed.num })
      }
      continue
    }

    // Markdown H3 - H6 -> Section Subheading
    const h36 = trimmed.match(/^#{3,6}\s+(.+)$/)
    if (h36) {
      const parsed = parseSectionHeading(h36[1])
      blocks.push({ type: 'section', text: parsed.text, num: parsed.num })
      continue
    }

    // Standalone **BOLD HEADER** or **BOLD HEADER:**
    const boldHeading = trimmed.match(/^\*\*([^*]+?)\*\*:?$/)
    if (boldHeading && boldHeading[1].trim().length <= 90) {
      const parsed = parseSectionHeading(boldHeading[1])
      blocks.push({ type: 'section', text: parsed.text, num: parsed.num })
      continue
    }

    // Standalone ALL CAPS SECTION HEADER: (no lowercase chars)
    if (
      /^[A-Z0-9][A-Z0-9\s&/()–—\-'.]{2,64}:?$/.test(trimmed) &&
      /[A-Z]{3,}/.test(trimmed) &&
      (trimmed.endsWith(':') || (i > 0 && lines[i - 1].trim() === '' && i + 1 < lines.length && lines[i + 1].trim() !== ''))
    ) {
      const parsed = parseSectionHeading(trimmed)
      blocks.push({ type: 'section', text: parsed.text, num: parsed.num })
      continue
    }

    // Blockquote
    const quoteMatch = trimmed.match(/^>\s*(.+)$/)
    if (quoteMatch) {
      blocks.push({ type: 'callout', text: quoteMatch[1].trim() })
      continue
    }

    // Important / Note / Strict Rule callouts
    const calloutMatch = trimmed.match(
      /^(?:⚠️|⚡|📌|✨|❗)?\s*(?:\*\*)?(NOTE|IMPORTANT|CRITICAL|STRICT RULE|STRICT RULES|WARNING|TIP|PRO TIP)(?:\*\*)?\s*[:\-–—]\s*(.+)$/i,
    )
    if (calloutMatch) {
      blocks.push({
        type: 'callout',
        label: calloutMatch[1].toUpperCase(),
        text: calloutMatch[2].trim(),
      })
      continue
    }

    // Bullet item (-, *, •, ▪, ✓, ✅)
    const bulletMatch = rawLine.match(/^(\s*)([-*•▪▸►◦✓✅✔])\s+(.+)$/)
    if (bulletMatch) {
      const indent = bulletMatch[1].length
      const marker = bulletMatch[2]
      const checked = marker === '✓' || marker === '✅' || marker === '✔'
      blocks.push({
        type: 'bullet',
        text: bulletMatch[3].trim(),
        checked,
        nested: indent >= 2,
      })
      continue
    }

    // Numbered list item (1. or 1))
    const numMatch = rawLine.match(/^(\s*)(\d{1,2})[.)]\s+(.+)$/)
    if (numMatch) {
      blocks.push({
        type: 'numbered',
        num: numMatch[2],
        text: numMatch[3].trim(),
        nested: numMatch[1].length >= 2,
      })
      continue
    }

    // Key: Value line
    const kv = splitKeyValue(trimmed)
    if (kv) {
      blocks.push({ type: 'kv', label: kv.label, value: kv.value })
      continue
    }

    // Regular paragraph
    blocks.push({ type: 'paragraph', text: trimmed })
  }

  // Drop trailing spacer
  while (blocks.length > 0 && blocks[blocks.length - 1].type === 'spacer') {
    blocks.pop()
  }

  return blocks
}

/** Renders prompt text with rich, readable editorial formatting while leaving clipboard copy 100% raw. */
export function FormattedPromptText({ text }: { text: string }) {
  const blocks = useMemo(() => parsePromptBlocks(text), [text])

  if (!text.trim()) return null

  return (
    <div className="pbox-formatted">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'spacer':
            return <div key={idx} className="pbox-spacer" aria-hidden="true" />

          case 'divider':
            return <hr key={idx} className="pbox-divider" />

          case 'title':
            return (
              <div key={idx} className="pbox-title-banner">
                <span className="pbox-title-bar" aria-hidden="true" />
                <span className="pbox-title-text">
                  {renderInlineTokens(block.text, `h-${idx}`)}
                </span>
              </div>
            )

          case 'section':
            return (
              <div key={idx} className="pbox-section-heading">
                {block.num ? (
                  <span className="pbox-section-num" aria-hidden="true">
                    {block.num}
                  </span>
                ) : (
                  <span className="pbox-section-accent" aria-hidden="true" />
                )}
                <span>{renderInlineTokens(block.text, `s-${idx}`)}</span>
              </div>
            )

          case 'callout':
            return (
              <div key={idx} className="pbox-callout">
                {block.label && <span className="pbox-callout-badge">{block.label}</span>}
                <span className="pbox-callout-body">
                  {renderInlineTokens(block.text, `c-${idx}`)}
                </span>
              </div>
            )

          case 'bullet': {
            const kv = splitKeyValue(block.text)
            return (
              <div
                key={idx}
                className={`pbox-list-item ${block.nested ? 'is-nested' : ''} ${block.checked ? 'is-checked' : ''}`}
              >
                <span className="pbox-bullet-marker" aria-hidden="true">
                  {block.checked ? <Check size={10} strokeWidth={3} /> : null}
                </span>
                <div className="pbox-list-body">
                  {kv ? (
                    <>
                      <span className="pbox-kv-key">{kv.label}:</span>{' '}
                      <span className="pbox-kv-val">
                        {renderInlineTokens(kv.value, `blv-${idx}`)}
                      </span>
                    </>
                  ) : (
                    renderInlineTokens(block.text, `bl-${idx}`)
                  )}
                </div>
              </div>
            )
          }

          case 'numbered': {
            const kv = splitKeyValue(block.text)
            return (
              <div key={idx} className={`pbox-num-item ${block.nested ? 'is-nested' : ''}`}>
                <span className="pbox-num-badge" aria-hidden="true">
                  {block.num}
                </span>
                <div className="pbox-list-body">
                  {kv ? (
                    <>
                      <span className="pbox-kv-key">{kv.label}:</span>{' '}
                      <span className="pbox-kv-val">
                        {renderInlineTokens(kv.value, `nlv-${idx}`)}
                      </span>
                    </>
                  ) : (
                    renderInlineTokens(block.text, `nl-${idx}`)
                  )}
                </div>
              </div>
            )
          }

          case 'kv':
            return (
              <div key={idx} className="pbox-kv-row">
                <span className="pbox-kv-chip">{block.label}</span>
                <span className="pbox-kv-val">
                  {renderInlineTokens(block.value, `kv-${idx}`)}
                </span>
              </div>
            )

          case 'paragraph':
            return (
              <p key={idx} className="pbox-para">
                {renderInlineTokens(block.text, `p-${idx}`)}
              </p>
            )
        }
      })}
    </div>
  )
}

export interface FormattedPromptBoxProps {
  text: string
  label?: string
  tag?: string
  copied: boolean
  onCopy: () => void
  footer?: ReactNode
  className?: string
  showMetaFooter?: boolean
}

export function FormattedPromptBox({
  text,
  label = 'THE PROMPT',
  tag = 'READY TO COPY',
  copied,
  onCopy,
  footer,
  className = '',
  showMetaFooter = true,
}: FormattedPromptBoxProps) {
  const [viewMode, setViewMode] = useState<'formatted' | 'raw'>('formatted')

  const stats = useMemo(() => {
    const trimmed = text.trim()
    const words = trimmed ? trimmed.split(/\s+/).length : 0
    const blocks = parsePromptBlocks(trimmed)
    const sectionCount = blocks.filter((b) => b.type === 'section' || b.type === 'title').length
    return { words, sectionCount }
  }, [text])

  return (
    <section
      className={`pbox-card ${className}`.trim()}
      aria-label={label}
    >
      <div className="pbox-accent-strip" aria-hidden="true" />

      <header className="pbox-header">
        <div className="pbox-header-left">
          <span className="pbox-icon-badge" aria-hidden="true">
            <Sparkles size={13} strokeWidth={2.4} />
          </span>
          <span className="pbox-label-text">{label}</span>
          {tag && (
            <span className="pbox-status-pill">
              <span className="pbox-status-dot" aria-hidden="true" />
              {tag}
            </span>
          )}
        </div>

        <div className="pbox-header-right">
          <div className="pbox-mode-toggle" role="group" aria-label="Prompt view mode">
            <button
              type="button"
              className={`pbox-mode-btn ${viewMode === 'formatted' ? 'is-active' : ''}`}
              onClick={() => setViewMode('formatted')}
              title="Formatted view"
            >
              <AlignLeft size={12} />
              <span>Formatted</span>
            </button>
            <button
              type="button"
              className={`pbox-mode-btn ${viewMode === 'raw' ? 'is-active' : ''}`}
              onClick={() => setViewMode('raw')}
              title="Raw plain text"
            >
              <Code2 size={12} />
              <span>Raw</span>
            </button>
          </div>

          <button
            type="button"
            className={`pbox-copy-btn ${copied ? 'is-copied' : ''}`}
            onClick={onCopy}
          >
            {copied ? <Check size={14} strokeWidth={2.6} /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Prompt'}</span>
          </button>
        </div>
      </header>

      <div className="pbox-body">
        {viewMode === 'formatted' ? (
          <FormattedPromptText text={text} />
        ) : (
          <pre className="pbox-raw-text">{text}</pre>
        )}
      </div>

      {footer ? (
        <div className="pbox-custom-footer">{footer}</div>
      ) : (
        showMetaFooter && (
          <footer className="pbox-meta-footer">
            <span className="pbox-meta-note">
              <Sparkles size={12} aria-hidden="true" />
              {stats.words > 0 ? (
                <>
                  {stats.sectionCount > 1 ? `${stats.sectionCount} sections · ` : ''}
                  {stats.words} words · Exact prompt copied
                </>
              ) : (
                'Exact prompt text is copied to clipboard'
              )}
            </span>
            <span className="pbox-meta-compat">Gemini · ChatGPT · Midjourney</span>
          </footer>
        )
      )}
    </section>
  )
}
