const BLOG_OPEN_RE = /(?:&lt;\s*blog(?:\s[^&]*?)?\s*&gt;|<\s*blog(?:\s[^>]*)?>)/i
const BLOG_CLOSE_RE = /(?:&lt;\s*\/\s*blog\s*&gt;|<\s*\/\s*blog\s*>)/i
const LEADING_DANGLING_CLOSERS_RE = /^(?:\s|&nbsp;|<\/(?:span|p|div|b|strong|em|i|font|u|h[1-6]|li|ul|ol|blockquote)\s*>|<br\s*\/?>)+/i
const TRAILING_DANGLING_OPENERS_RE = /(?:\s|&nbsp;|<(?:span|p|div|b|strong|em|i|font|u|h[1-6])(?:\s[^>]*)?>|<br\s*\/?>)+$/i

// Removes stray copy-pasted HTML comment lines right before <blog> (e.g. from Blogger Compose view)
const TRAILING_ESCAPED_COMMENT_BLOCK_RE =
  /(?:<div\b[^>]*class=["'][^"']*code-line[^"']*["'][^>]*>(?:\s|<div[^>]*>|<span[^>]*>|<\/span>|<\/div>|<br\s*\/?>|&nbsp;|&lt;!--[\s\S]*?--&gt;)*<\/div>\s*|<p[^>]*>(?:\s|&nbsp;|<span[^>]*>|<\/span>|<br\s*\/?>|&lt;!--[\s\S]*?--&gt;)*<\/p>\s*|&lt;!--[\s\S]*?--&gt;\s*)+$/i

const ALLOWED_BLOG_TAGS = new Set([
  // Headings
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  // Text & inline formatting
  'P', 'BR', 'HR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'STRIKE', 'DEL', 'INS',
  'MARK', 'SMALL', 'SUB', 'SUP', 'ABBR', 'CITE', 'Q', 'TIME', 'SPAN', 'WBR',
  // Structural containers
  'DIV', 'SECTION', 'ARTICLE', 'ASIDE', 'HEADER', 'FOOTER', 'MAIN', 'ADDRESS',
  // Lists
  'UL', 'OL', 'LI', 'DL', 'DT', 'DD',
  // Tables
  'TABLE', 'CAPTION', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD', 'COLGROUP', 'COL',
  // Quotes & code
  'BLOCKQUOTE', 'PRE', 'CODE', 'KBD', 'SAMP', 'VAR',
  // Interactive disclosure
  'DETAILS', 'SUMMARY',
  // Links & media
  'A', 'IMG', 'FIGURE', 'FIGCAPTION', 'PICTURE', 'SOURCE', 'VIDEO', 'AUDIO', 'IFRAME',
])

const DROP_BLOG_TAGS = new Set([
  'SCRIPT', 'STYLE', 'OBJECT', 'EMBED', 'APPLET', 'FORM', 'INPUT', 'BUTTON',
  'TEXTAREA', 'SELECT', 'OPTION', 'OPTGROUP', 'META', 'LINK', 'BASE',
  'NOSCRIPT', 'TEMPLATE', 'SVG', 'MATH', 'CANVAS',
])

const VOID_OR_MEDIA_TAGS = new Set(['BR', 'HR', 'WBR', 'IMG', 'SOURCE', 'COL', 'VIDEO', 'AUDIO', 'IFRAME'])
const BLOCK_LEVEL_TAGS = new Set([
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'P', 'DIV', 'SECTION', 'ARTICLE', 'ASIDE', 'HEADER', 'FOOTER', 'MAIN', 'ADDRESS',
  'UL', 'OL', 'DL', 'TABLE', 'BLOCKQUOTE', 'PRE', 'FIGURE', 'DETAILS', 'HR',
])

const SAFE_STYLE_PROPS = new Set(['text-align', 'color', 'background-color', 'background'])

const PURE_WHITE_BG_RE = /^(?:#fff(?:fff)?|white|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\)|rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*1(?:\.0+)?\s*\)|transparent)$/i

function stripPlainHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
}

function isSafeHref(href: string): boolean {
  const clean = href.trim()
  return (
    /^https?:\/\//i.test(clean) ||
    /^mailto:/i.test(clean) ||
    clean.startsWith('/') ||
    clean.startsWith('#')
  )
}

function isSafeMediaSrc(src: string): boolean {
  const clean = src.trim()
  if (!clean) return false
  return /^https?:\/\//i.test(clean) || clean.startsWith('/')
}

function isAllowedIframeSrc(src: string): boolean {
  const clean = src.trim()
  return /^https?:\/\/(?:www\.)?(?:youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/|drive\.google\.com\/file\/d\/[^/]+\/preview|blogger\.com\/video\.g)/i.test(
    clean,
  )
}

function upgradeBloggerBlogImageUrl(url: string): string {
  const clean = url.trim()
  if (!clean) return ''
  if (/blogger\.googleusercontent\.com|bp\.blogspot\.com/i.test(clean)) {
    return clean
      .replace(/\/s\d+(-[a-z0-9-]+)?\//i, '/s1600/')
      .replace(/=s\d+(-[a-z0-9-]+)?$/i, '=s1600')
  }
  return clean
}

function sanitizeInlineStyle(styleAttr: string | null): string {
  if (!styleAttr) return ''
  const kept: string[] = []
  for (const decl of styleAttr.split(';')) {
    const idx = decl.indexOf(':')
    if (idx <= 0) continue
    const prop = decl.slice(0, idx).trim().toLowerCase()
    const val = decl.slice(idx + 1).trim()
    if (!SAFE_STYLE_PROPS.has(prop) || !val) continue
    if (/url\s*\(|expression\s*\(|javascript:|behavior:/i.test(val)) continue
    if (prop === 'text-align' && !/^(left|right|center|justify)$/i.test(val)) continue
    if (prop === 'color' || prop === 'background-color' || prop === 'background') {
      if (!/^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.,%\s]+\)|hsla?\(\s*[\d.,%\s]+\)|[a-z]{3,20})$/i.test(val)) {
        continue
      }
      if ((prop === 'background-color' || prop === 'background') && PURE_WHITE_BG_RE.test(val)) {
        continue
      }
      kept.push(`${prop === 'background' ? 'background-color' : prop}: ${val}`)
      continue
    }
    kept.push(`${prop}: ${val}`)
  }
  return kept.join('; ')
}

function slugifyHeading(text: string, usedIds: Set<string>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 64) || 'section'
  let candidate = `blog-${base}`
  let n = 2
  while (usedIds.has(candidate)) {
    candidate = `blog-${base}-${n}`
    n += 1
  }
  usedIds.add(candidate)
  return candidate
}

function maybeDecodeEscapedBlogHtml(raw: string): string {
  // If someone pasted raw HTML tags into Blogger Compose view, Blogger escapes them (&lt;h2&gt;...).
  // Only decode when there are no real semantic HTML block elements already present.
  const hasRealSemanticBlocks = /<(?:h[1-6]|p|ul|ol|li|table|blockquote|pre|section|article|figure|details)\b/i.test(
    raw,
  )
  const hasEscapedSemanticBlocks = /&lt;(?:h[1-6]|p|ul|ol|li|table|blockquote|pre|section|article|figure|details)\b/i.test(
    raw,
  )
  if (!hasRealSemanticBlocks && hasEscapedSemanticBlocks) {
    return decodeHtmlEntities(raw.replace(/<br\s*\/?>/gi, '\n').replace(/<\/?(?:div|span)\b[^>]*>/gi, '\n'))
  }
  return raw
}

/**
 * Sanitizes rich HTML extracted from Blogger `<blog>...</blog>` blocks so all standard
 * editorial HTML tags (headings, paragraphs, lists, tables, figures/images, blockquotes,
 * code blocks, details/summary FAQs, links, and safe video iframes) render cleanly and safely.
 */
export function sanitizeBlogHtml(rawHtml: string): { html?: string; text?: string } {
  const normalizedInput = maybeDecodeEscapedBlogHtml(rawHtml || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/&lt;!--[\s\S]*?--&gt;/g, '')
    .trim()

  if (!normalizedInput) return {}

  if (typeof DOMParser === 'undefined') {
    const plain = stripPlainHtml(normalizedInput)
    return plain ? { html: `<p>${plain}</p>`, text: plain } : {}
  }

  const sourceDoc = new DOMParser().parseFromString(normalizedInput, 'text/html')
  const outDoc = new DOMParser().parseFromString('', 'text/html')
  const usedIds = new Set<string>()
  let sawFirstMainHeading = false

  const isPastedWrapperDiv = (el: Element): boolean => {
    if (el.tagName !== 'DIV') return false
    const cls = (el.getAttribute('class') || '').toLowerCase()
    return (
      cls.includes('code-line') ||
      cls.includes('line-content') ||
      cls.includes('separator')
    )
  }

  const cloneNodeSafe = (node: Node, inPre = false): Node | DocumentFragment | null => {
    if (node.nodeType === 3) {
      const normalized = (node.textContent || '').replace(/\u00a0/g, ' ')
      if (inPre) {
        return normalized ? outDoc.createTextNode(normalized) : null
      }
      if (!normalized.trim()) {
        return normalized.includes(' ') || normalized.includes('\n') ? outDoc.createTextNode(' ') : null
      }
      return outDoc.createTextNode(normalized)
    }
    if (node.nodeType !== 1) return null

    const el = node as Element
    const tag = el.tagName
    if (DROP_BLOG_TAGS.has(tag)) return null

    // Convert legacy <font color="..."> tags emitted by Blogger Compose into styled <span>
    if (tag === 'FONT') {
      const span = outDoc.createElement('span')
      const fontColor = (el.getAttribute('color') || '').trim()
      const mergedStyle = sanitizeInlineStyle(
        [fontColor ? `color: ${fontColor}` : '', el.getAttribute('style') || ''].filter(Boolean).join('; ')
      )
      if (mergedStyle) span.setAttribute('style', mergedStyle)
      for (const child of Array.from(el.childNodes)) {
        const cleanChild = cloneNodeSafe(child, inPre)
        if (cleanChild) span.appendChild(cleanChild)
      }
      return (span.textContent || '').trim() ? span : null
    }

    // Unwrap Blogger paste wrapper divs (.code-line, .line-content, .separator)
    if (isPastedWrapperDiv(el) || !ALLOWED_BLOG_TAGS.has(tag)) {
      const frag = outDoc.createDocumentFragment()
      for (const child of Array.from(el.childNodes)) {
        const cleanChild = cloneNodeSafe(child, inPre)
        if (cleanChild) frag.appendChild(cleanChild)
      }
      return frag.childNodes.length ? frag : null
    }

    if (tag === 'BR' || tag === 'HR' || tag === 'WBR') {
      return outDoc.createElement(tag.toLowerCase())
    }

    if (tag === 'IMG') {
      const rawSrc = (el.getAttribute('src') || el.getAttribute('data-src') || '').trim()
      const parentHref = el.closest('a')?.getAttribute('href')?.trim() || ''
      const useParentHref =
        Boolean(parentHref) &&
        (/\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(parentHref) ||
          /blogger\.googleusercontent\.com|bp\.blogspot\.com/i.test(parentHref))
      const chosen = useParentHref ? parentHref : rawSrc
      if (!isSafeMediaSrc(chosen)) return null

      const img = outDoc.createElement('img')
      img.setAttribute('src', upgradeBloggerBlogImageUrl(chosen))
      const alt = (el.getAttribute('alt') || '').trim()
      img.setAttribute('alt', alt)
      const title = (el.getAttribute('title') || '').trim()
      if (title) img.setAttribute('title', title)
      img.setAttribute('loading', 'lazy')
      img.setAttribute('decoding', 'async')
      return img
    }

    if (tag === 'IFRAME') {
      const src = (el.getAttribute('src') || el.getAttribute('data-src') || '').trim()
      if (!isAllowedIframeSrc(src)) return null
      const wrap = outDoc.createElement('div')
      wrap.setAttribute('class', 'bas-embed-wrap')
      const iframe = outDoc.createElement('iframe')
      iframe.setAttribute('src', src)
      iframe.setAttribute('title', (el.getAttribute('title') || 'Embedded media').trim())
      iframe.setAttribute('loading', 'lazy')
      iframe.setAttribute('allowfullscreen', '')
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin')
      wrap.appendChild(iframe)
      return wrap
    }

    // Demote H1 -> H2 (styled with .bas-lead-heading) so the page preserves a single primary SEO H1
    const isH1 = tag === 'H1'
    const targetTag = isH1 ? 'h2' : tag.toLowerCase()
    const cleanEl = outDoc.createElement(targetTag)

    if (isH1) {
      cleanEl.setAttribute('class', sawFirstMainHeading ? 'bas-h1-sub' : 'bas-lead-heading')
      sawFirstMainHeading = true
    }

    if (tag === 'A') {
      const href = (el.getAttribute('href') || '').trim()
      if (isSafeHref(href)) {
        cleanEl.setAttribute('href', href)
        if (/^https?:\/\//i.test(href)) {
          cleanEl.setAttribute('target', '_blank')
          cleanEl.setAttribute('rel', 'noopener noreferrer')
        }
      }
      const title = (el.getAttribute('title') || '').trim()
      if (title) cleanEl.setAttribute('title', title)
    } else if (tag === 'OL') {
      const start = el.getAttribute('start')
      if (start && /^\d+$/.test(start)) cleanEl.setAttribute('start', start)
      const type = el.getAttribute('type')
      if (type && /^[1aAiI]$/.test(type)) cleanEl.setAttribute('type', type)
      if (el.hasAttribute('reversed')) cleanEl.setAttribute('reversed', '')
    } else if (tag === 'TH' || tag === 'TD') {
      const colspan = el.getAttribute('colspan')
      if (colspan && /^\d+$/.test(colspan)) cleanEl.setAttribute('colspan', colspan)
      const rowspan = el.getAttribute('rowspan')
      if (rowspan && /^\d+$/.test(rowspan)) cleanEl.setAttribute('rowspan', rowspan)
      const scope = el.getAttribute('scope')
      if (scope && /^(row|col|rowgroup|colgroup)$/i.test(scope)) cleanEl.setAttribute('scope', scope)
    } else if (tag === 'DETAILS') {
      if (el.hasAttribute('open')) cleanEl.setAttribute('open', '')
    } else if (tag === 'ABBR' || tag === 'TIME') {
      const title = (el.getAttribute('title') || '').trim()
      if (title) cleanEl.setAttribute('title', title)
      const datetime = (el.getAttribute('datetime') || '').trim()
      if (tag === 'TIME' && datetime) cleanEl.setAttribute('datetime', datetime)
    } else if (tag === 'VIDEO' || tag === 'AUDIO') {
      cleanEl.setAttribute('controls', '')
      if (tag === 'VIDEO') cleanEl.setAttribute('playsinline', '')
      const src = (el.getAttribute('src') || '').trim()
      if (isSafeMediaSrc(src)) cleanEl.setAttribute('src', src)
      const poster = (el.getAttribute('poster') || '').trim()
      if (tag === 'VIDEO' && isSafeMediaSrc(poster)) cleanEl.setAttribute('poster', poster)
    } else if (tag === 'SOURCE') {
      const src = (el.getAttribute('src') || '').trim()
      if (!isSafeMediaSrc(src)) return null
      cleanEl.setAttribute('src', src)
      const type = (el.getAttribute('type') || '').trim()
      if (type) cleanEl.setAttribute('type', type)
      return cleanEl
    }

    const safeStyle = sanitizeInlineStyle(el.getAttribute('style'))
    if (safeStyle) {
      cleanEl.setAttribute('style', safeStyle)
    }

    if (tag === 'CODE' || tag === 'PRE') {
      const rawClass = (el.getAttribute('class') || '').trim()
      const langClass = rawClass
        .split(/\s+/)
        .find((c) => /^(?:language|lang)-[a-z0-9#+-]+$/i.test(c))
      if (langClass) cleanEl.setAttribute('class', langClass.toLowerCase())
    }

    const childInPre = inPre || tag === 'PRE'
    for (const child of Array.from(el.childNodes)) {
      const cleanChild = cloneNodeSafe(child, childInPre)
      if (cleanChild) cleanEl.appendChild(cleanChild)
    }

    // Assign stable anchor IDs to H2 & H3 headings for Table of Contents navigation
    if (tag === 'H1' || tag === 'H2' || tag === 'H3') {
      const headingText = (cleanEl.textContent || '').replace(/\s+/g, ' ').trim()
      if (headingText) {
        cleanEl.setAttribute('id', slugifyHeading(headingText, usedIds))
      }
    }

    // Drop empty non-void elements (e.g., <p></p>, <p><br></p>, <h2></h2>)
    if (!VOID_OR_MEDIA_TAGS.has(tag)) {
      const hasText = Boolean((cleanEl.textContent || '').replace(/\s+/g, ' ').trim())
      const hasMedia = Boolean(cleanEl.querySelector('img, video, audio, iframe, hr, table'))
      if (!hasText && !hasMedia) return null
    }

    // Wrap tables in a responsive horizontal-scroll wrapper
    if (tag === 'TABLE') {
      const tableWrap = outDoc.createElement('div')
      tableWrap.setAttribute('class', 'bas-table-wrap')
      tableWrap.appendChild(cleanEl)
      return tableWrap
    }

    return cleanEl
  }

  for (const child of Array.from(sourceDoc.body.childNodes)) {
    const cleanChild = cloneNodeSafe(child)
    if (cleanChild) outDoc.body.appendChild(cleanChild)
  }

  // Wrap any stray top-level text/inline nodes into paragraphs so rhythm stays consistent
  const finalized = outDoc.createElement('div')
  let inlineBuffer: Node[] = []
  const flushInline = () => {
    if (!inlineBuffer.length) return
    const p = outDoc.createElement('p')
    for (const n of inlineBuffer) p.appendChild(n)
    const hasText = Boolean((p.textContent || '').trim())
    const hasMedia = Boolean(p.querySelector('img, video, audio, iframe'))
    if (hasText || hasMedia) finalized.appendChild(p)
    inlineBuffer = []
  }

  for (const node of Array.from(outDoc.body.childNodes)) {
    if (
      node.nodeType === 1 &&
      (BLOCK_LEVEL_TAGS.has((node as Element).tagName) ||
        (node as Element).classList.contains('bas-table-wrap') ||
        (node as Element).classList.contains('bas-embed-wrap'))
    ) {
      flushInline()
      finalized.appendChild(node)
    } else {
      inlineBuffer.push(node)
    }
  }
  flushInline()

  const htmlOut = finalized.innerHTML.trim()
  const textOut = (finalized.textContent || '').replace(/\s+/g, ' ').trim()
  if (!htmlOut || !textOut) return {}
  return { html: htmlOut, text: textOut }
}

/**
 * Extracts all `<blog>...</blog>` (or HTML-escaped `&lt;blog&gt;...&lt;/blog&gt;`) blocks
 * found anywhere in a Blogger post so they can be rendered separately as rich HTML
 * below the prompt section without leaking into prompt text or multi-prompt splitting.
 */
export function extractBlogHtmlSection(html: string): {
  blogHtml?: string
  blogText?: string
  remainingHtml: string
} {
  if (!html) return { remainingHtml: '' }

  let cursor = html
  const extractedParts: string[] = []
  const remainingParts: string[] = []

  while (cursor.length > 0) {
    const openMatch = BLOG_OPEN_RE.exec(cursor)
    if (!openMatch) {
      remainingParts.push(cursor)
      break
    }

    const beforeRaw = cursor
      .slice(0, openMatch.index)
      .replace(TRAILING_DANGLING_OPENERS_RE, '')
      .replace(TRAILING_ESCAPED_COMMENT_BLOCK_RE, '')
    if (beforeRaw) remainingParts.push(beforeRaw)

    const afterOpen = cursor.slice(openMatch.index + openMatch[0].length)
    const closeMatch = BLOG_CLOSE_RE.exec(afterOpen)

    if (!closeMatch) {
      // Unclosed <blog> at the end of a post: treat the remainder as blog content
      const rawInner = afterOpen.replace(LEADING_DANGLING_CLOSERS_RE, '').trim()
      if (rawInner) extractedParts.push(rawInner)
      cursor = ''
      break
    }

    const rawInner = afterOpen
      .slice(0, closeMatch.index)
      .replace(LEADING_DANGLING_CLOSERS_RE, '')
      .replace(TRAILING_DANGLING_OPENERS_RE, '')
      .trim()
    if (rawInner) extractedParts.push(rawInner)

    cursor = afterOpen
      .slice(closeMatch.index + closeMatch[0].length)
      .replace(LEADING_DANGLING_CLOSERS_RE, '')
  }

  if (extractedParts.length === 0) {
    return { remainingHtml: html }
  }

  const sanitized = sanitizeBlogHtml(extractedParts.join('\n'))
  const remainingHtml = remainingParts
    .join('\n')
    .replace(TRAILING_ESCAPED_COMMENT_BLOCK_RE, '')
    .trim()

  return {
    blogHtml: sanitized.html,
    blogText: sanitized.text,
    remainingHtml,
  }
}
