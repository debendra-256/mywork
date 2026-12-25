import { promptTags, type Prompt, type PromptQuery, type PromptRepository, type PromptSection } from '../domain/prompt'
import { extractBlogHtmlSection, sanitizeBlogHtml } from './blog-html'
import { posterPhotoUrl } from './blogger-poster-split'
import { getBloggerAccessTokenIfAvailable } from './blogger-auth'
import { demoPrompts } from './demo-prompts'

interface WordPressPost {
  id: number
  slug: string
  date: string
  title: { rendered: string }
  excerpt: { rendered: string }
  content: { rendered: string }
  categories?: number[]
  _embedded?: { 'wp:term'?: Array<Array<{ name: string }>>; 'wp:featuredmedia'?: Array<{ source_url?: string; alt_text?: string }> }
}

interface BloggerPost {
  id: string
  url: string
  title: string
  content: string
  published: string
  labels?: string[]
  images?: Array<{ url: string }>
  video?: string
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'").replace(/\s+/g, ' ').trim()
}

const COMMON_TEXT_OPEN_RE = /(?:&lt;\s*text\s*&gt;|<\s*text(?:\s[^>]*)?>)/i
const COMMON_TEXT_CLOSE_RE = /(?:&lt;\s*\/\s*text\s*&gt;|<\s*\/\s*text\s*>)/i
const LEADING_DANGLING_CLOSERS_RE = /^(?:\s|&nbsp;|<\/(?:span|p|div|b|strong|em|i|font|u|h[1-6])\s*>|<br\s*\/?>)+/i
const TRAILING_DANGLING_OPENERS_RE = /(?:\s|&nbsp;|<(?:span|p|div|b|strong|em|i|font|u|h[1-6])(?:\s[^>]*)?>|<br\s*\/?>)+$/i

const ALLOWED_COMMON_TAGS = new Set([
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'P', 'STRONG', 'B', 'EM', 'I', 'U',
  'UL', 'OL', 'LI', 'BR', 'CODE', 'HR', 'A', 'BLOCKQUOTE',
])
const DROP_COMMON_TAGS = new Set([
  'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'META', 'LINK', 'NOSCRIPT',
])

function isSafeLinkHref(href: string): boolean {
  const clean = href.trim()
  return /^https?:\/\//i.test(clean) || /^mailto:/i.test(clean) || clean.startsWith('/') || clean.startsWith('#')
}

function sanitizeCommonTextHtml(rawHtml: string): { html?: string; text?: string } {
  const trimmed = rawHtml.trim()
  if (!trimmed) return {}
  if (typeof DOMParser === 'undefined') {
    const plain = stripHtml(trimmed)
    return plain ? { html: `<p>${plain}</p>`, text: plain } : {}
  }

  const sourceDoc = new DOMParser().parseFromString(trimmed, 'text/html')
  const outDoc = new DOMParser().parseFromString('', 'text/html')

  // Blogger Compose often wraps pasted sections inside a single outer <blockquote>
  const meaningfulTopNodes = Array.from(sourceDoc.body.childNodes).filter((node) => {
    if (node.nodeType === 3) return Boolean((node.textContent || '').replace(/\u00a0/g, ' ').trim())
    if (node.nodeType === 1) {
      const el = node as Element
      return Boolean((el.textContent || '').replace(/\u00a0/g, ' ').trim() || el.querySelector('hr'))
    }
    return false
  })
  const rootContainer: Element =
    meaningfulTopNodes.length === 1 &&
    meaningfulTopNodes[0].nodeType === 1 &&
    (meaningfulTopNodes[0] as Element).tagName === 'BLOCKQUOTE'
      ? (meaningfulTopNodes[0] as Element)
      : sourceDoc.body

  const cloneNodeSafe = (node: Node): Node | DocumentFragment | null => {
    if (node.nodeType === 3) {
      const normalized = (node.textContent || '').replace(/\u00a0/g, ' ')
      if (!normalized.trim()) return normalized.includes(' ') ? outDoc.createTextNode(' ') : null
      return outDoc.createTextNode(normalized)
    }
    if (node.nodeType !== 1) return null

    const el = node as Element
    const tag = el.tagName
    if (DROP_COMMON_TAGS.has(tag)) return null

    if (tag === 'BR' || tag === 'HR') {
      return outDoc.createElement(tag.toLowerCase())
    }

    if (!ALLOWED_COMMON_TAGS.has(tag)) {
      const frag = outDoc.createDocumentFragment()
      for (const child of Array.from(el.childNodes)) {
        const cleanChild = cloneNodeSafe(child)
        if (cleanChild) frag.appendChild(cleanChild)
      }
      return frag.childNodes.length ? frag : null
    }

    // Keep clean heading hierarchy inside the card (demote H1 -> H2 so page keeps a single primary H1)
    const targetTag = tag === 'H1' ? 'h2' : tag.toLowerCase()
    const cleanEl = outDoc.createElement(targetTag)

    if (tag === 'A') {
      const href = el.getAttribute('href') || ''
      if (isSafeLinkHref(href)) {
        cleanEl.setAttribute('href', href.trim())
        if (/^https?:\/\//i.test(href.trim())) {
          cleanEl.setAttribute('target', '_blank')
          cleanEl.setAttribute('rel', 'noopener noreferrer')
        }
      }
    } else if (tag === 'OL') {
      const start = el.getAttribute('start')
      if (start && /^\d+$/.test(start)) cleanEl.setAttribute('start', start)
    }

    for (const child of Array.from(el.childNodes)) {
      const cleanChild = cloneNodeSafe(child)
      if (cleanChild) cleanEl.appendChild(cleanChild)
    }

    // Remove empty block elements (e.g. <p></p>, <p><br></p>, <h2></h2>)
    const hasText = Boolean((cleanEl.textContent || '').replace(/\s+/g, ' ').trim())
    if (!hasText && !cleanEl.querySelector('hr')) return null

    return cleanEl
  }

  for (const child of Array.from(rootContainer.childNodes)) {
    const cleanChild = cloneNodeSafe(child)
    if (cleanChild) outDoc.body.appendChild(cleanChild)
  }

  // Wrap stray top-level text/inline nodes into paragraphs so spacing stays consistent
  const finalized = outDoc.createElement('div')
  let inlineBuffer: Node[] = []
  const flushInline = () => {
    if (!inlineBuffer.length) return
    const p = outDoc.createElement('p')
    for (const n of inlineBuffer) p.appendChild(n)
    if ((p.textContent || '').trim()) finalized.appendChild(p)
    inlineBuffer = []
  }

  const blockTags = new Set(['H2', 'H3', 'H4', 'H5', 'H6', 'P', 'UL', 'OL', 'BLOCKQUOTE', 'HR'])
  for (const node of Array.from(outDoc.body.childNodes)) {
    if (node.nodeType === 1 && blockTags.has((node as Element).tagName)) {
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
 * Extracts a leading `<text>...</text>` (or HTML-escaped `&lt;text&gt;...&lt;/text&gt;`) block
 * from the beginning of a Blogger post as common introductory text for the page.
 * Empty wrapper tags and whitespace before `<text>` are ignored.
 */
export function extractLeadingCommonText(html: string): {
  commonTextHtml?: string
  commonText?: string
  remainingHtml: string
} {
  if (!html) return { remainingHtml: '' }

  const openMatch = COMMON_TEXT_OPEN_RE.exec(html)
  if (!openMatch) return { remainingHtml: html }

  const beforeOpen = html.slice(0, openMatch.index)
  // Only treat as leading common text when nothing meaningful precedes <text>
  if (stripHtml(beforeOpen).length > 0) {
    return { remainingHtml: html }
  }

  const afterOpenIdx = openMatch.index + openMatch[0].length
  const restAfterOpen = html.slice(afterOpenIdx)
  const closeMatch = COMMON_TEXT_CLOSE_RE.exec(restAfterOpen)
  if (!closeMatch) {
    return { remainingHtml: html }
  }

  const rawInner = restAfterOpen
    .slice(0, closeMatch.index)
    .replace(LEADING_DANGLING_CLOSERS_RE, '')
    .replace(TRAILING_DANGLING_OPENERS_RE, '')
    .trim()

  const remainingHtml = restAfterOpen
    .slice(closeMatch.index + closeMatch[0].length)
    .replace(LEADING_DANGLING_CLOSERS_RE, '')
    .trim()

  const sanitized = sanitizeCommonTextHtml(rawInner)
  return {
    commonTextHtml: sanitized.html,
    commonText: sanitized.text,
    remainingHtml,
  }
}

function upgradeBloggerImageUrl(url: string): string {
  const clean = url.trim()
  if (!clean) return ''
  if (/blogger\.googleusercontent\.com|bp\.blogspot\.com/i.test(clean)) {
    return clean.replace(/\/s\d+(-[a-z0-9-]+)?\//i, '/s1600/').replace(/=s\d+(-[a-z0-9-]+)?$/i, '=s1600')
  }
  return clean
}

function extractBlockImage(el: Element): { src: string; alt?: string } | null {
  const img = el.tagName === 'IMG' ? el : el.querySelector('img')
  if (!img) return null
  const imgSrc = (img.getAttribute('src') || img.getAttribute('data-src') || '').trim()
  const parentLink = img.closest('a')?.getAttribute('href')?.trim() || ''
  const looksLikeImageHref =
    Boolean(parentLink) &&
    (/\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(parentLink) ||
      /blogger\.googleusercontent\.com|bp\.blogspot\.com/i.test(parentLink))
  const chosen = looksLikeImageHref ? parentLink : imgSrc
  if (!chosen) return null
  const alt = (img.getAttribute('alt') || '').trim() || undefined
  return { src: upgradeBloggerImageUrl(chosen), alt }
}

function extractCleanBlockText(el: Element): string {
  const tag = el.tagName
  if (tag === 'UL' || tag === 'OL') {
    const items = Array.from(el.querySelectorAll(':scope > li'))
      .map((li) => (li.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
    return items.map((line) => `- ${line}`).join('\n')
  }
  if (tag === 'PRE') {
    return (el.textContent || '').replace(/\u00a0/g, ' ').trim()
  }
  const clone = el.cloneNode(true) as Element
  clone.querySelectorAll('br').forEach((br) => br.replaceWith('\n'))
  const raw = (clone.textContent || '').replace(/\u00a0/g, ' ')
  return raw
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter(Boolean)
    .join('\n')
}

function isHeadingCandidate(el: Element, text: string): boolean {
  if (!text || text.length > 120) return false
  if (/^H[1-4]$/.test(el.tagName)) return true
  if (/^#{1,4}\s+\S/.test(text)) return true
  // Explicit numbered prompt header like "Prompt 1:" or "1. Ganesh Puja Sunset Look"
  if (/^(?:prompt\s*#?\d+[\s:.-]*|(?:\d{1,2})\.\s+[A-Z0-9])/i.test(text) && text.length <= 95 && !text.includes('{{')) {
    // Avoid treating long sentences starting with "1." inside a prompt as section breaks
    if (!/[.!?]\s+\S/.test(text.replace(/^\d{1,2}\.\s*/, ''))) return true
  }
  return false
}

function cleanHeadingLabel(text: string): string {
  return text
    .replace(/^#{1,4}\s+/, '')
    .replace(/^\*\*(.+)\*\*$/, '$1')
    .trim()
}

function collectAtomicBlocks(root: Element): Element[] {
  const blocks: Element[] = []
  const visit = (parent: Element) => {
    for (const node of Array.from(parent.childNodes)) {
      if (node.nodeType === 3) {
        const txt = (node.textContent || '').replace(/\u00a0/g, ' ').trim()
        if (txt) {
          const p = parent.ownerDocument.createElement('p')
          p.textContent = txt
          blocks.push(p)
        }
        continue
      }
      if (node.nodeType !== 1) continue
      const el = node as Element
      const tag = el.tagName
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'BR') continue
      if (tag === 'HR' || tag === 'PRE' || tag === 'BLOCKQUOTE' || tag === 'UL' || tag === 'OL' || /^H[1-6]$/.test(tag) || tag === 'IMG') {
        blocks.push(el)
        continue
      }
      const imgs = el.querySelectorAll('img')
      if (imgs.length === 1) {
        // Check if this container holds only the image (like Blogger's <div class="separator"><a><img/></a></div>)
        const clone = el.cloneNode(true) as Element
        clone.querySelectorAll('img').forEach((i) => i.remove())
        const remainingText = (clone.textContent || '').replace(/\u00a0/g, ' ').trim()
        if (remainingText.length <= 80 && !clone.querySelector('p, div, h1, h2, h3, h4, pre, blockquote, ul, ol')) {
          blocks.push(el)
          continue
        }
      }
      if (tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE' || tag === 'FIGURE' || (tag === 'P' && Boolean(el.querySelector('h1, img')))) {
        const hasChildBlocks = Boolean(el.querySelector('p, div, h1, h2, h3, h4, pre, blockquote, ul, ol, hr, img'))
        if (hasChildBlocks) {
          visit(el)
          continue
        }
      }
      blocks.push(el)
    }
  }
  visit(root)
  return blocks
}

export function parseBloggerContent(html: string): {
  promptText: string
  introText?: string
  commonTextHtml?: string
  commonText?: string
  blogHtml?: string
  blogText?: string
  promptSourceHtml: string
  sections?: PromptSection[]
} {
  const { blogHtml, blogText, remainingHtml: htmlWithoutBlog } = extractBlogHtmlSection(html || '')
  const { commonTextHtml, commonText, remainingHtml } = extractLeadingCommonText(htmlWithoutBlog)

  if (!remainingHtml || typeof DOMParser === 'undefined') {
    return {
      promptText: stripHtml(remainingHtml || ''),
      commonTextHtml,
      commonText,
      blogHtml,
      blogText,
      promptSourceHtml: htmlWithoutBlog,
    }
  }
  const doc = new DOMParser().parseFromString(remainingHtml, 'text/html')
  const blocks = collectAtomicBlocks(doc.body)

  // Pre-scan blocks so we can tell when an H1/H2/heading directly precedes an image
  const isImageBlock = (el: Element | undefined) => Boolean(el && extractBlockImage(el))
  const nextNonEmptyBlock = (startIdx: number): Element | undefined => {
    for (let i = startIdx; i < blocks.length; i += 1) {
      const b = blocks[i]
      if (isImageBlock(b) || b.tagName === 'HR') return b
      if (extractCleanBlockText(b)) return b
    }
    return undefined
  }

  const introParts: string[] = []
  const rawSections: Array<{ title?: string; image?: string; imageAlt?: string; lines: string[] }> = []
  let pendingHeading: string | undefined
  let current: { title?: string; image?: string; imageAlt?: string; lines: string[] } | null = null

  const flushCurrent = () => {
    if (!current) return
    if (current.image) {
      rawSections.push(current)
    }
    current = null
  }

  for (let i = 0; i < blocks.length; i += 1) {
    const el = blocks[i]
    if (el.tagName === 'HR') {
      flushCurrent()
      pendingHeading = undefined
      continue
    }

    const imgInfo = extractBlockImage(el)
    if (imgInfo) {
      // Each separate post starts from an image paired with its heading (H1/H2 before or after)
      flushCurrent()
      current = {
        title: pendingHeading,
        image: imgInfo.src,
        imageAlt: imgInfo.alt,
        lines: [],
      }
      pendingHeading = undefined
      const caption = el.querySelector('figcaption')?.textContent?.trim()
      if (caption && !current.title) current.title = caption
      continue
    }

    const text = extractCleanBlockText(el)
    if (!text) continue

    if (/^[-=_*]{3,}$/.test(text)) {
      flushCurrent()
      pendingHeading = undefined
      continue
    }

    const nextBlock = nextNonEmptyBlock(i + 1)
    const precedesImage = isImageBlock(nextBlock)

    // H1 tag is always a separate post title; H2 or heading directly before an image is also that image's post title
    const isPostTitleTag =
      el.tagName === 'H1' ||
      (precedesImage && (/^H[1-4]$/.test(el.tagName) || isHeadingCandidate(el, text)))

    if (isPostTitleTag) {
      const heading = cleanHeadingLabel(text)
      if (current && current.image && !current.title && current.lines.length === 0) {
        current.title = heading
      } else if (current) {
        flushCurrent()
        pendingHeading = heading
      } else {
        pendingHeading = heading
      }
      continue
    }

    // A heading placed immediately after an image (before prompt text) becomes that post's title
    if (current && current.image && !current.title && current.lines.length === 0 && isHeadingCandidate(el, text)) {
      current.title = cleanHeadingLabel(text)
      continue
    }

    // Internal subheadings (H2/H3/H4 inside a prompt body) stay inside the active post's prompt!
    if (/^H[2-6]$/.test(el.tagName)) {
      if (current) {
        current.lines.push(`**${cleanHeadingLabel(text)}**`)
      } else if (rawSections.length === 0) {
        introParts.push(cleanHeadingLabel(text))
      }
      continue
    }

    if (el.tagName === 'PRE' || el.tagName === 'BLOCKQUOTE') {
      if (current) {
        current.lines.push(text)
      }
      continue
    }

    // Only attach prompt text to an image-backed post; text before the first image stays as intro
    if (!current) {
      if (rawSections.length === 0) {
        introParts.push(text)
      }
    } else {
      current.lines.push(text)
    }
  }
  flushCurrent()

  // Strictly keep only posts that have an image and prompt text (never create blank / image-less posts)
  const validSections: PromptSection[] = rawSections
    .filter((sec) => Boolean(sec.image))
    .map((sec) => ({
      title: sec.title,
      image: sec.image,
      imageAlt: sec.imageAlt,
      promptText: sec.lines.join('\n\n').trim(),
    }))
    .filter((sec) => Boolean(sec.image && sec.promptText))
    .map((sec, idx) => ({
      id: `prompt-item-${idx + 1}`,
      index: idx + 1,
      ...sec,
    }))

  if (validSections.length >= 2) {
    const introText = introParts.join('\n\n').trim() || undefined
    const primaryPrompt = validSections[0].promptText || stripHtml(remainingHtml)
    return {
      promptText: primaryPrompt,
      introText,
      commonTextHtml,
      commonText,
      blogHtml,
      blogText,
      promptSourceHtml: htmlWithoutBlog,
      sections: validSections,
    }
  }

  // Single-prompt post: preserve clean paragraph formatting
  const enteredPre = doc.querySelector('pre')?.textContent?.trim()
  if (enteredPre) {
    return {
      promptText: enteredPre,
      commonTextHtml,
      commonText,
      blogHtml,
      blogText,
      promptSourceHtml: htmlWithoutBlog,
    }
  }
  const singleLines = [
    ...introParts,
    ...(validSections[0]?.title ? [`## ${validSections[0].title}`] : []),
    ...(validSections[0]?.promptText ? [validSections[0].promptText] : []),
  ]
  const formattedSingle = singleLines.join('\n\n').trim()
  return {
    promptText: formattedSingle || stripHtml(remainingHtml),
    commonTextHtml,
    commonText,
    blogHtml,
    blogText,
    promptSourceHtml: htmlWithoutBlog,
  }
}

function extractFullPostHtml(rawHtml: string): string | undefined {
  if (!rawHtml) return undefined
  const unwrapped = rawHtml
    .replace(/(?:&lt;|<)\s*\/?\s*(?:blog|text)(?:\s[^>&]*)?(?:&gt;|>)/gi, '')
    .trim()
  return sanitizeBlogHtml(unwrapped).html
}

function mapBloggerPost(post: BloggerPost): Prompt {
  const parsed = parseBloggerContent(post.content)
  const rawContentHtml = extractFullPostHtml(post.content)
  const content = stripHtml(parsed.promptSourceHtml)
  const pathParts = new URL(post.url).pathname.split('/').filter(Boolean)
  const video = post.video || extractVideoUrl(parsed.promptSourceHtml)
  const image =
    parsed.sections?.[0]?.image ||
    posterPhotoUrl(parsed.promptSourceHtml, post.images?.[0]?.url ?? '') ||
    extractVideoThumbnail(video)
  const rawTitle = stripHtml(post.title).trim()
  const derivedTitle = rawTitle || post.labels?.find((l) => !l.startsWith('#')) || post.labels?.[0]?.replace(/^#/, '') || (video ? 'AI Video' : 'Creative Photo')
  const summarySource = parsed.commonText || parsed.introText || parsed.blogText || content
  return {
    id: post.id,
    slug: pathParts.at(-1) || post.id,
    title: derivedTitle,
    description: summarySource.length > 180 ? `${summarySource.slice(0, 177)}…` : (summarySource || derivedTitle),
    promptText: parsed.promptText,
    introText: parsed.introText,
    commonTextHtml: parsed.commonTextHtml,
    commonText: parsed.commonText,
    blogHtml: parsed.blogHtml,
    blogText: parsed.blogText,
    rawContentHtml,
    sections: parsed.sections,
    category: post.labels?.find((l) => !l.startsWith('#')) ?? post.labels?.[0]?.replace(/^#/, '') ?? (video ? 'AI Video' : 'Articles'),
    tool: video ? 'Video AI' : 'Blogger',
    style: video ? 'Video' : 'Article',
    featured: post.labels?.some((label) => label.toLowerCase() === 'featured') ?? false,
    hashtags: post.labels?.filter((label) => label.startsWith('#')).map((label) => label.slice(1)),
    labels: post.labels,
    createdAt: post.published,
    image,
    video,
    sourceUrl: post.url,
  }
}

function mapPost(post: WordPressPost): Prompt {
  const terms = post._embedded?.['wp:term']?.flat() ?? []
  const media = post._embedded?.['wp:featuredmedia']?.[0]
  const content = stripHtml(post.content.rendered)
  return {
    id: String(post.id), slug: post.slug, title: stripHtml(post.title.rendered),
    description: stripHtml(post.excerpt.rendered), promptText: content,
    rawContentHtml: extractFullPostHtml(post.content.rendered),
    category: terms[0]?.name ?? 'Articles', tool: 'AI tool', style: 'Creative',
    featured: false, createdAt: post.date, image: media?.source_url, imageAlt: media?.alt_text,
    labels: terms.map((term) => term.name),
  }
}

function normalizeVideoUrl(rawUrl: string): string {
  let url = rawUrl.trim()
  if (url.startsWith('//')) {
    url = 'https:' + url
  }
  // YouTube watch, embed, shorts, youtu.be
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/i)
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`
  }
  // Google Drive preview
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i)
  if (driveMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`
  }
  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)
  if (vimeoMatch?.[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`
  }
  // Blogger video tokens
  const bloggerTokenMatch = url.match(/blogger\.com\/(?:video\.g|video-play\.mp4)\?token=([a-zA-Z0-9_-]+)/i)
  if (bloggerTokenMatch?.[1]) {
    return `https://www.blogger.com/video.g?token=${bloggerTokenMatch[1]}`
  }
  return url
}

function extractVideoUrl(html: string): string | undefined {
  if (!html) return undefined
  if (typeof DOMParser !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html')

      // 1. Check iframes (Blogger player, YouTube, Drive, Vimeo)
      const iframes = Array.from(doc.querySelectorAll('iframe'))
      for (const iframe of iframes) {
        const src = iframe.getAttribute('src') || iframe.getAttribute('data-src')
        if (src) return normalizeVideoUrl(src)
      }

      // 2. Check video elements & nested sources
      const videos = Array.from(doc.querySelectorAll('video'))
      for (const video of videos) {
        const src = video.getAttribute('src') || video.getAttribute('data-src')
        if (src) return normalizeVideoUrl(src)
        const sources = Array.from(video.querySelectorAll('source'))
        for (const s of sources) {
          const sSrc = s.getAttribute('src') || s.getAttribute('data-src')
          if (sSrc) return normalizeVideoUrl(sSrc)
        }
      }

      // 3. Standalone source tags
      const standaloneSources = Array.from(doc.querySelectorAll('source'))
      for (const s of standaloneSources) {
        const src = s.getAttribute('src') || s.getAttribute('data-src')
        if (src) return normalizeVideoUrl(src)
      }

      // 4. Anchor tags pointing directly to videos or video hosts
      const links = Array.from(doc.querySelectorAll('a'))
      for (const a of links) {
        const href = a.getAttribute('href') || ''
        if (
          /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(href) ||
          href.includes('blogger.com/video.g') ||
          href.includes('blogger.com/video-play.mp4') ||
          href.includes('youtube.com/') ||
          href.includes('youtu.be/') ||
          href.includes('drive.google.com/file/d/') ||
          href.includes('vimeo.com/')
        ) {
          return normalizeVideoUrl(href)
        }
      }
    } catch {}
  }

  // Regex fallbacks
  const bloggerMatch = html.match(/https?:\/\/(?:www\.)?blogger\.com\/(?:video\.g|video-play\.mp4)\?token=([a-zA-Z0-9_-]+)/i)
  if (bloggerMatch?.[1]) return `https://www.blogger.com/video.g?token=${bloggerMatch[1]}`

  const iframeMatch = html.match(/<iframe[^>]+(?:src|data-src)=["']([^"']+)["']/i)
  if (iframeMatch?.[1]) return normalizeVideoUrl(iframeMatch[1])

  const videoMatch = html.match(/<video[^>]+(?:src|data-src)=["']([^"']+)["']/i)
  if (videoMatch?.[1]) return normalizeVideoUrl(videoMatch[1])

  const sourceMatch = html.match(/<source[^>]+(?:src|data-src)=["']([^"']+)["']/i)
  if (sourceMatch?.[1]) return normalizeVideoUrl(sourceMatch[1])

  const ytMatch = html.match(/https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/i)
  if (ytMatch?.[1]) return `https://www.youtube.com/embed/${ytMatch[1]}`

  const driveMatch = html.match(/https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i)
  if (driveMatch?.[1]) return `https://drive.google.com/file/d/${driveMatch[1]}/preview`

  const directVideoMatch = html.match(/https?:\/\/[^\s"'<>]+\.(?:mp4|webm|mov|m4v|ogg)(?:\?[^\s"'<>]*)?/i)
  if (directVideoMatch?.[0]) return normalizeVideoUrl(directVideoMatch[0])

  return undefined
}

function extractVideoThumbnail(videoUrl: string | undefined): string | undefined {
  if (!videoUrl) return undefined
  const ytMatch = videoUrl.match(/(?:youtube\.com\/(?:embed\/|watch\?v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i)
  if (ytMatch?.[1]) return `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`
  return undefined
}

class DemoPromptRepository implements PromptRepository {
  async list(query: PromptQuery = {}) {
    const needle = query.search?.trim().toLowerCase()
    return demoPrompts.filter((prompt) => (!query.category || prompt.category === query.category)
      && (!needle || `${prompt.title} ${prompt.description} ${prompt.category} ${prompt.style}`.toLowerCase().includes(needle)))
  }
  async getBySlug(slug: string) { return demoPrompts.find((prompt) => prompt.slug === slug) ?? null }
  async categories() { return [...new Set(demoPrompts.map((prompt) => prompt.category))] }
}

class WordPressPromptRepository implements PromptRepository {
  constructor(private readonly config: PromptDataConfig) {}
  private endpoint(path = '') {
    if (!this.config.wordpressApiUrl) throw new Error('Set the WordPress REST API URL in the application configuration.')
    return `${this.config.wordpressApiUrl}${path}`
  }
  async list(query: PromptQuery = {}) {
    const params = new URLSearchParams({ per_page: String(this.config.pageSize), _embed: '1', _fields: 'id,slug,date,title,excerpt,content,categories,_embedded' })
    if (query.search) params.set('search', query.search)
    const response = await fetch(`${this.endpoint()}?${params}`)
    if (!response.ok) throw new Error(`WordPress returned ${response.status}. Check the API URL and public REST API access.`)
    const prompts = (await response.json() as WordPressPost[]).map(mapPost)
    return query.category ? prompts.filter((prompt) => prompt.category === query.category) : prompts
  }
  async getBySlug(slug: string) {
    const params = new URLSearchParams({ slug, _embed: '1', _fields: 'id,slug,date,title,excerpt,content,categories,_embedded' })
    const response = await fetch(`${this.endpoint()}?${params}`)
    if (!response.ok) throw new Error(`WordPress returned ${response.status}.`)
    const posts = await response.json() as WordPressPost[]
    return posts[0] ? mapPost(posts[0]) : null
  }
  async categories() {
    const response = await fetch(`${this.endpoint('/categories')}?per_page=${this.config.pageSize}`)
    if (!response.ok) throw new Error(`WordPress returned ${response.status}.`)
    return (await response.json() as Array<{ name: string }>).map((category) => category.name)
  }
}

function loadBloggerFeedJsonp(blogId: string, limit = 500, query?: string): Promise<{ feed?: { entry?: any[] } } | null> {
  if (typeof document === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    const callbackName = '__blogger_feed_' + Math.random().toString(36).slice(2)
    const script = document.createElement('script')
    let resolved = false

    const cleanup = () => {
      try { delete (window as any)[callbackName] } catch {}
      script.remove()
    }

    const timer = window.setTimeout(() => {
      if (!resolved) {
        resolved = true
        cleanup()
        resolve(null)
      }
    }, 8000)

    ;(window as any)[callbackName] = (data: any) => {
      if (!resolved) {
        resolved = true
        window.clearTimeout(timer)
        cleanup()
        resolve(data)
      }
    }

    script.onerror = () => {
      if (!resolved) {
        resolved = true
        window.clearTimeout(timer)
        cleanup()
        resolve(null)
      }
    }

    const params = new URLSearchParams({
      alt: 'json-in-script',
      'max-results': String(limit),
      callback: callbackName,
    })
    if (query?.trim()) params.set('q', query.trim())

    script.src = `https://www.blogger.com/feeds/${encodeURIComponent(blogId)}/posts/default?${params.toString()}`
    document.head.appendChild(script)
  })
}

function mapFeedEntryToBloggerPost(entry: any, blogId: string): BloggerPost {
  const rawId = String(entry.id?.$t || '')
  const postId = rawId.includes('.post-') ? rawId.split('.post-')[1] : rawId
  const alternateLink = entry.link?.find((l: any) => l.rel === 'alternate')?.href || ''
  const content = String(entry.content?.$t || entry.summary?.$t || '')
  const labels = Array.isArray(entry.category) ? entry.category.map((c: any) => String(c.term || '')).filter(Boolean) : []

  const images: Array<{ url: string }> = []
  if (entry.media$thumbnail?.url) {
    images.push({ url: entry.media$thumbnail.url.replace(/\/s\d+(-c)?\//, '/s1600/') })
  }
  const imgMatches = content.matchAll(/<img[^>]+src=["']([^"']+)["']/gi)
  for (const m of imgMatches) {
    if (m[1] && !images.some((img) => img.url === m[1])) {
      images.push({ url: m[1] })
    }
  }

  // Extract video from feed enclosure or media content if present
  let feedVideo: string | undefined = undefined
  const enclosure = entry.link?.find(
    (l: any) => l.rel === 'enclosure' && (l.type?.startsWith('video/') || l.href?.includes('video') || /\.(mp4|webm|mov|m4v)/i.test(l.href || ''))
  )
  if (enclosure?.href) {
    feedVideo = normalizeVideoUrl(enclosure.href)
  }

  const mediaContent = entry.media$content || entry['media$group']?.['media$content']
  if (!feedVideo) {
    if (Array.isArray(mediaContent)) {
      const videoMedia = mediaContent.find(
        (m: any) => m.medium === 'video' || m.type?.startsWith('video/') || m.url?.includes('video')
      )
      if (videoMedia?.url) feedVideo = normalizeVideoUrl(videoMedia.url)
    } else if (mediaContent?.medium === 'video' && mediaContent?.url) {
      feedVideo = normalizeVideoUrl(mediaContent.url)
    }
  }

  const mediaPlayer = entry.media$player || entry['media$group']?.['media$player']
  if (!feedVideo && mediaPlayer?.url) {
    feedVideo = normalizeVideoUrl(mediaPlayer.url)
  }

  return {
    id: postId,
    url: alternateLink || `https://www.blogger.com/blog/post/edit/${blogId}/${postId}`,
    title: String(entry.title?.$t || ''),
    content,
    published: String(entry.published?.$t || ''),
    labels,
    images: images.length ? images : undefined,
    video: feedVideo,
  }
}

class BloggerPromptRepository implements PromptRepository {
  constructor(private readonly config: PromptDataConfig) {}

  private endpoint(resource = 'posts') {
    const { blogId } = this.config.blogger
    if (!blogId) throw new Error('Set VITE_BLOGGER_BLOG_ID in .env.local.')
    return `${this.config.blogger.apiUrl}/blogs/${encodeURIComponent(blogId)}/${resource}`
  }

  private async fetchFromFeed(query: PromptQuery = {}, limit = 500): Promise<Prompt[]> {
    const { blogId } = this.config.blogger
    if (!blogId) return []
    const data = await loadBloggerFeedJsonp(blogId, limit || 500, query.search)
    const entries = data?.feed?.entry ?? []
    const posts: Prompt[] = entries.map((entry: any) => mapBloggerPost(mapFeedEntryToBloggerPost(entry, blogId)))
    return query.category ? posts.filter((post) => promptTags(post).includes(query.category!.toLowerCase())) : posts
  }

  private async fetchPosts(query: PromptQuery = {}, limit = 0): Promise<Prompt[]> {
    const hasKey = Boolean(this.config.blogger.apiKey)
    const accessToken = getBloggerAccessTokenIfAvailable()

    if (hasKey || accessToken) {
      try {
        const resource = query.search ? 'posts/search' : 'posts'
        let pageToken = ''
        const allItems: BloggerPost[] = []

        do {
          const params = new URLSearchParams({
            maxResults: '500',
            fetchBodies: 'true',
            fetchImages: 'true',
            orderBy: 'published',
          })
          if (resource === 'posts') params.set('status', 'live')
          if (hasKey) params.set('key', this.config.blogger.apiKey)
          if (query.search) params.set('q', query.search)
          if (pageToken) params.set('pageToken', pageToken)
          const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined
          const response = await fetch(`${this.endpoint(resource)}?${params}`, headers ? { headers } : undefined)
          if (!response.ok) break
          const result = await response.json() as { items?: BloggerPost[]; nextPageToken?: string }
          if (result.items?.length) {
            allItems.push(...result.items)
          }
          if (limit > 0 && allItems.length >= limit) break
          pageToken = result.nextPageToken || ''
        } while (pageToken && allItems.length < 2000)

        if (allItems.length > 0) {
          const rawList = limit > 0 ? allItems.slice(0, limit) : allItems
          const posts = rawList.map((post) => mapBloggerPost(post))
          return query.category ? posts.filter((post) => promptTags(post).includes(query.category!.toLowerCase())) : posts
        }
      } catch {
        // Fall back to public feed below
      }
    }

    return this.fetchFromFeed(query, limit || 500)
  }

  list(query: PromptQuery = {}) { return this.fetchPosts(query, 0) }

  async getBySlug(slug: string) {
    const posts = await this.fetchPosts({}, 0)
    const norm = (s: string) => (s || '').replace(/\.html$/i, '').toLowerCase()
    return posts.find((post) => post.slug === slug || post.id === slug || norm(post.slug) === norm(slug)) ?? null
  }

  async categories() {
    const posts = await this.fetchPosts({}, 0)
    return [...new Set(posts.map((post) => post.category).filter(Boolean))]
  }
}

export interface PromptDataConfig {
  contentProvider: 'demo' | 'wordpress' | 'blogger'
  wordpressApiUrl: string
  blogger: { apiUrl: string; blogId: string; clientId: string; apiKey: string }
  pageSize: number
}

/** Platform-neutral data boundary: web and a future Expo app can provide their own config. */
export function createPromptRepository(config: PromptDataConfig): PromptRepository {
  if (config.contentProvider === 'wordpress') return new WordPressPromptRepository(config)
  if (config.contentProvider === 'blogger') return new BloggerPromptRepository(config)
  return new DemoPromptRepository()
}
