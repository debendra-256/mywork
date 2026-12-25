import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Check,
  Clock3,
  FileText,
  Share2,
  Sparkles,
} from 'lucide-react'
import { imageAtWidth, responsiveImage } from '../data/prompt-image'
import {
  extractBlogsHashtags,
  extractExplicitHashtags,
  hasBlogsHashtag,
  isPosterPrompt,
  promptHref,
  type Prompt,
} from '../domain/prompt'
import './BlogPostView.css'

interface BlogPostViewProps {
  prompt: Prompt
  allPrompts: Prompt[]
  pageHeading: string
  pageUrl: string
}

function formatDate(iso?: string): string {
  if (!iso) return ''
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function estimateReadMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  if (!words) return 2
  return Math.max(1, Math.round(words / 200))
}

const CALLOUT_PREFIX_RE =
  /^(learning\s+objectives?|teaching\s+goals?|note|important|key\s+takeaways?|tip|pro\s+tip|remember|summary|example|warning|big\s+picture|tl;dr|quick\s+tip)\b\s*[:\-–—]?\s*/i

function escapeCodeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function detectCodeLanguage(code: string, classHint = ''): string {
  const hint = classHint.toLowerCase()
  if (/csharp|c#|cs\b/.test(hint)) return 'C#'
  if (/typescript|\bts\b|tsx/.test(hint)) return 'TypeScript'
  if (/javascript|\bjs\b|jsx/.test(hint)) return 'JavaScript'
  if (/python|\bpy\b/.test(hint)) return 'Python'
  if (/json/.test(hint)) return 'JSON'
  if (/html|xml/.test(hint)) return 'HTML'
  if (/css|scss/.test(hint)) return 'CSS'
  if (/sql/.test(hint)) return 'SQL'
  if (/bash|sh\b|shell|powershell|ps1/.test(hint)) return 'Shell'

  if (
    /\b(using\s+System|namespace\s+\w+|public\s+(?:class|interface|record|struct|enum|async|void|static)|private\s+readonly|WebApplication\.CreateBuilder|builder\.Services|services\.Add\w+|AddScoped|AddTransient|AddSingleton|app\.(?:Run|Map\w*|Use\w*)\s*\(|Console\.WriteLine|IActionResult|Task<)\b/.test(
      code
    )
  ) {
    return 'C#'
  }
  if (/^\s*\{[\s\S]*"[^"]+"\s*:/m.test(code) && !/\b(class|function|var|const|public)\b/.test(code)) {
    return 'JSON'
  }
  if (/\b(interface\s+\w+|type\s+\w+\s*=|:\s*(?:string|number|boolean)\b)/.test(code)) return 'TypeScript'
  if (/\b(const|let|function|export\s+default|import\s+.*\s+from|console\.log)\b/.test(code)) return 'JavaScript'
  if (/\b(def\s+\w+\(|import\s+\w+|elif\b|print\()/.test(code)) return 'Python'
  if (/\b(SELECT|INSERT\s+INTO|UPDATE\s+\w+\s+SET|CREATE\s+TABLE)\b/i.test(code)) return 'SQL'
  if (/^\s*<\/?[a-z][a-z0-9-]*(?:\s|>)/im.test(code)) return 'HTML'
  if (/^\s*(?:dotnet|npm|npx|yarn|pnpm|pip|git|docker|kubectl|curl)\s+/m.test(code)) return 'Shell'
  return 'Code'
}

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^[ \t]*#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(public|private|protected|internal|static|readonly|sealed|abstract|override|virtual|async|await|class|interface|struct|record|enum|namespace|using|return|new|var|const|let|function|export|import|from|default|if|else|switch|case|for|foreach|while|try|catch|finally|throw|true|false|null|void|this|base|in|out|ref|get|set|def|elif|pass|SELECT|FROM|WHERE|JOIN|INSERT|INTO|UPDATE|DELETE|CREATE|TABLE)\b|\b(string|int|long|double|float|decimal|bool|boolean|number|object|dynamic|Task|List|IEnumerable|Dictionary|Console|DateTime|Guid|IServiceCollection|WebApplication|HttpClient|CancellationToken|StringBuilder|ActionResult|ControllerBase|I[A-Z]\w+)\b|\b([A-Za-z_]\w*)(?=\s*(?:&lt;|\())|\b(\d+(?:\.\d+)?)\b/gm

function highlightCodeHtml(rawCode: string): string {
  const escaped = escapeCodeHtml(rawCode)
  return escaped.replace(TOKEN_RE, (match, comment, str, kw, typeWord, funcWord, num) => {
    if (comment) return `<span class="bpv-tok-comment">${comment}</span>`
    if (str) return `<span class="bpv-tok-string">${str}</span>`
    if (kw) return `<span class="bpv-tok-keyword">${kw}</span>`
    if (typeWord) return `<span class="bpv-tok-type">${typeWord}</span>`
    if (funcWord) return `<span class="bpv-tok-func">${funcWord}</span>`
    if (num) return `<span class="bpv-tok-number">${num}</span>`
    return match
  })
}

function buildCodeWindowElement(doc: Document, rawCode: string, langHint = ''): HTMLElement {
  const cleanCode = rawCode.replace(/^\n+|\n+$/g, '')
  const lang = detectCodeLanguage(cleanCode, langHint)

  const wrap = doc.createElement('div')
  wrap.className = 'bpv-code-window'

  const header = doc.createElement('div')
  header.className = 'bpv-code-header'

  const left = doc.createElement('div')
  left.className = 'bpv-code-header-left'
  left.innerHTML =
    '<span class="bpv-code-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
    `<span class="bpv-code-lang">${escapeCodeHtml(lang)}</span>`

  const copyBtn = doc.createElement('button')
  copyBtn.type = 'button'
  copyBtn.className = 'bpv-code-copy-btn'
  copyBtn.setAttribute('data-copy-code', 'true')
  copyBtn.textContent = 'Copy code'

  header.appendChild(left)
  header.appendChild(copyBtn)

  const pre = doc.createElement('pre')
  pre.className = 'bpv-code-pre'
  const codeEl = doc.createElement('code')
  codeEl.className = 'bpv-code-content'
  codeEl.innerHTML = highlightCodeHtml(cleanCode)
  pre.appendChild(codeEl)

  wrap.appendChild(header)
  wrap.appendChild(pre)
  return wrap
}

const BLOCK_CHILD_TAGS = new Set([
  'P',
  'DIV',
  'LI',
  'TR',
  'PRE',
  'BLOCKQUOTE',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
])

function extractElementLines(el: Element): string[] {
  const lines: string[] = []
  let current = ''

  const flush = () => {
    if (current.length > 0) {
      lines.push(current)
      current = ''
    }
  }

  // If this element contains block children or <br>, HTML source newlines inside text nodes
  // (like Blogger wrapping long lines at column 80) are whitespace, not real code line breaks.
  const hasExplicitLineBreaks = Boolean(el.querySelector('br, p, div, tr, li, pre'))

  const walk = (node: Node, inPre = false) => {
    if (node.nodeType === 3) {
      const text = (node.textContent || '').replace(/\u00a0/g, ' ').replace(/\r\n?/g, '\n')
      // Ignore pure HTML indentation whitespace between block tags
      if (!inPre && text.includes('\n') && !/\S/.test(text)) {
        return
      }
      if (text.includes('\n')) {
        if (!inPre && hasExplicitLineBreaks) {
          // Collapse HTML source line wrap inside <p>/<div> into a single space
          current += text.replace(/[ \t]*\n[ \t]*/g, ' ')
        } else {
          const parts = text.split('\n')
          current += parts[0]
          for (let idx = 1; idx < parts.length; idx += 1) {
            lines.push(current)
            current = parts[idx]
          }
        }
      } else {
        current += text
      }
      return
    }
    if (node.nodeType !== 1) return
    const child = node as Element
    const tag = child.tagName
    if (tag === 'BR') {
      lines.push(current)
      current = ''
      return
    }
    const childInPre = inPre || tag === 'PRE'
    if (BLOCK_CHILD_TAGS.has(tag)) {
      flush()
      for (const grand of Array.from(child.childNodes)) {
        walk(grand, childInPre)
      }
      flush()
      return
    }
    for (const grand of Array.from(child.childNodes)) {
      walk(grand, childInPre)
    }
  }

  const rootInPre = el.tagName === 'PRE'
  for (const child of Array.from(el.childNodes)) {
    walk(child, rootInPre)
  }
  flush()

  const normalized: string[] = []
  for (const raw of lines) {
    const cleaned = raw.replace(/\s+$/, '')
    if (!cleaned.trim()) {
      if (normalized.length > 0 && normalized[normalized.length - 1] !== '') {
        normalized.push('')
      }
    } else {
      normalized.push(cleaned)
    }
  }
  while (normalized.length > 0 && normalized[normalized.length - 1] === '') {
    normalized.pop()
  }

  // Collapse universal double-spacing (e.g., Word/Blogger pasting every code line with a blank line after it)
  const nonEmptyCount = normalized.filter(Boolean).length
  if (nonEmptyCount >= 3) {
    let hasAdjacentNonEmpty = false
    for (let idx = 1; idx < normalized.length; idx += 1) {
      if (normalized[idx - 1] !== '' && normalized[idx] !== '') {
        hasAdjacentNonEmpty = true
        break
      }
    }
    if (!hasAdjacentNonEmpty) {
      return normalized.filter(Boolean)
    }
  }

  return normalized
}

function isStrongCodeLine(text: string): boolean {
  const line = text.trim()
  if (!line || line.length > 220) return false
  if (
    /^(?:using\s+[A-Z][\w.]*;|namespace\s+[\w.]+|public\b|private\b|protected\b|internal\b|static\b|async\b|class\s+\w+|interface\s+I?\w+|record\s+\w+|struct\s+\w+|enum\s+\w+|const\s+\w+|let\s+\w+|var\s+\w+\s*=|function\s+\w+|def\s+\w+\(|import\s+[\w{*]|export\s+(?:default|const|function|class|interface|type)\b|return(?:\s+.+)?;?$|throw\s+new\b|await\s+|try\s*\{?$|catch\s*\(|finally\s*\{?$|if\s*\(|else\s*(?:if\s*\(|\{)?$|for\s*\(|foreach\s*\(|while\s*\(|switch\s*\(|builder\.Services\.|services\.Add\w*|app\.(?:Run|Map\w*|Use\w*)\s*\(|Console\.Write\w*\(|console\.log\(|\[[A-Z]\w+(?:\(.*\))?\]$|@[A-Z]\w+\()/.test(
      line
    )
  ) {
    return true
  }
  if (/^(?:dotnet|npm|npx|yarn|pnpm|pip|python|git|docker|kubectl|curl)\s+\S+/.test(line)) {
    return true
  }
  if (/[;{}]$/.test(line) && /[=()<>._]/.test(line)) return true
  if (/\w+\s*=>\s*/.test(line)) return true
  if (/^[\w.]+\.\w+(?:<[^>]+>)?\([^)]*\);?$/.test(line)) return true
  if (/^_?[a-zA-Z]\w*(?:\.\w+)*\s*=\s*.+;$/.test(line)) return true
  if (/^"[^"]+"\s*:\s*(?:\{|\[|"|-?\d|true|false|null)/.test(line)) return true
  if (/^<\/?[a-zA-Z][\w:-]*(?:\s+[^>]*)?\/?>$/.test(line)) return true
  return false
}

function looksLikeCodeLine(text: string): boolean {
  const line = text.trim()
  if (!line || line.length > 220) return false
  if (isStrongCodeLine(line)) return true
  // Pure braces / brackets
  if (/^[{}()[\];,]+$/.test(line)) return true
  // Single-line / block comments
  if (/^\/\/\s*/.test(line) || /^\/\*/.test(line) || /^\*\/$/.test(line)) return true
  // Python / Shell comments
  if (/^#\s+\S+/.test(line)) return true
  // C# auto-property accessors
  if (/^(?:get|set)\s*;?$/.test(line)) return true
  return false
}

function isCodeBlockLines(lines: string[], allowSingleLine = false): boolean {
  const nonEmpty = lines.map((l) => l.trim()).filter(Boolean)
  if (nonEmpty.length === 0) return false
  if (nonEmpty.length === 1) {
    return allowSingleLine && isStrongCodeLine(nonEmpty[0])
  }
  const strongCount = nonEmpty.filter(isStrongCodeLine).length
  if (strongCount < 1) return false
  const codeCount = nonEmpty.filter(looksLikeCodeLine).length
  return codeCount >= 2 && codeCount / nonEmpty.length >= 0.6
}

function tryConvertSingleCellCodeTable(doc: Document, el: Element): boolean {
  const table =
    el.tagName === 'TABLE'
      ? el
      : el.classList.contains('bas-table-wrap')
        ? el.querySelector(':scope > table')
        : null
  if (!table) return false
  if (table.querySelector('img, iframe, video, ul, ol, h1, h2, h3, h4, .bpv-code-window')) return false

  const rows = Array.from(table.querySelectorAll('tr'))
  if (rows.length === 0) return false
  // Only convert 1-column tables without header cells (typical Google Docs / Word shaded code boxes)
  const hasHeader = Boolean(table.querySelector('th'))
  if (rows.length > 1 && hasHeader) return false
  const allSingleCol = rows.every((r) => r.querySelectorAll(':scope > td, :scope > th').length === 1)
  if (!allSingleCol) return false

  const lines = extractElementLines(table)
  const trimmedJoined = lines.join('\n').trim()
  const inlineFence = /^```([a-z0-9#+-]*)\s*\n([\s\S]*?)\n?```$/i.exec(trimmedJoined)
  if (inlineFence) {
    el.replaceWith(buildCodeWindowElement(doc, inlineFence[2], inlineFence[1]))
    return true
  }
  if (isCodeBlockLines(lines, true)) {
    el.replaceWith(buildCodeWindowElement(doc, lines.join('\n')))
    return true
  }
  return false
}

function processCodeInContainer(doc: Document, container: Element): void {
  const children = Array.from(container.children)
  let i = 0
  while (i < children.length) {
    const el = children[i]
    if (!el || el.classList.contains('bpv-code-window')) {
      i += 1
      continue
    }

    // Check 1-cell / 1-column shaded code tables (Word / Google Docs paste)
    if (el.tagName === 'TABLE' || el.classList.contains('bas-table-wrap')) {
      tryConvertSingleCellCodeTable(doc, el)
      i += 1
      continue
    }

    const isWrapperTag =
      el.tagName === 'DIV' ||
      el.tagName === 'SECTION' ||
      el.tagName === 'ARTICLE' ||
      el.tagName === 'BLOCKQUOTE'

    if (isWrapperTag) {
      const hasComplexContent = Boolean(
        el.querySelector('img, table, iframe, video, ul, ol, h1, h2, h3, h4, .bpv-code-window')
      )
      if (!hasComplexContent) {
        const lines = extractElementLines(el)
        const joined = lines.join('\n')
        const trimmed = joined.trim()

        const inlineFence = /^```([a-z0-9#+-]*)\s*\n([\s\S]*?)\n?```$/i.exec(trimmed)
        if (inlineFence) {
          el.replaceWith(buildCodeWindowElement(doc, inlineFence[2], inlineFence[1]))
          i += 1
          continue
        }

        const hasBoxStyle = /background-color/i.test(el.getAttribute('style') || '')
        if (isCodeBlockLines(lines, hasBoxStyle)) {
          el.replaceWith(buildCodeWindowElement(doc, joined))
          i += 1
          continue
        }
      }

      // Otherwise check if consecutive single-line DIVs form a code block, or recurse inside wrapper
      if (el.tagName === 'DIV' && !hasComplexContent) {
        const singleLines = extractElementLines(el)
        if (singleLines.length === 1 && looksLikeCodeLine(singleLines[0])) {
          // Fall through to consecutive sibling grouping below
        } else {
          processCodeInContainer(doc, el)
          i += 1
          continue
        }
      } else {
        processCodeInContainer(doc, el)
        i += 1
        continue
      }
    }

    if (
      (el.tagName !== 'P' && el.tagName !== 'DIV') ||
      el.querySelector('img, table, iframe, video, ul, ol, h1, h2, h3, h4, .bpv-code-window')
    ) {
      i += 1
      continue
    }

    const lines = extractElementLines(el)
    const rawBlock = lines.join('\n')
    const trimmedBlock = rawBlock.trim()

    // 2a. Single-element Markdown fenced code block: ```csharp\n...\n```
    const inlineFence = /^```([a-z0-9#+-]*)\s*\n([\s\S]*?)\n?```$/i.exec(trimmedBlock)
    if (inlineFence) {
      el.replaceWith(buildCodeWindowElement(doc, inlineFence[2], inlineFence[1]))
      i += 1
      continue
    }

    // 2b. Multi-element Markdown fenced block starting with ```lang and ending with ```
    const openFence = /^```([a-z0-9#+-]*)$/i.exec(trimmedBlock)
    if (openFence) {
      const fenceLines: string[] = []
      let j = i + 1
      let closed = false
      while (j < children.length) {
        const nextText = extractElementLines(children[j]).join('\n')
        if (/^```$/.test(nextText.trim())) {
          closed = true
          break
        }
        fenceLines.push(nextText)
        j += 1
      }
      if (closed && fenceLines.length > 0) {
        el.replaceWith(buildCodeWindowElement(doc, fenceLines.join('\n'), openFence[1]))
        for (let k = i + 1; k <= j; k += 1) {
          children[k].remove()
        }
        i = j + 1
        continue
      }
    }

    // 2c. Single <p>/<div> containing multiple code lines separated by <br> / \n
    if (lines.length >= 2 && isCodeBlockLines(lines)) {
      el.replaceWith(buildCodeWindowElement(doc, rawBlock))
      i += 1
      continue
    }

    // 2d. Consecutive <p>/<div> elements that form a code block (2+ consecutive code lines)
    if (lines.length >= 1 && looksLikeCodeLine(trimmedBlock)) {
      const groupEls: Element[] = [el]
      const groupLines: string[] = [...lines]
      let j = i + 1
      while (j < children.length) {
        const cand = children[j]
        if (
          (cand.tagName !== 'P' && cand.tagName !== 'DIV') ||
          cand.querySelector('img, table, iframe, video, ul, ol, h1, h2, h3, h4, .bpv-code-window')
        ) {
          break
        }
        const candLines = extractElementLines(cand)
        if (candLines.length === 0) {
          // Allow an empty spacer only if the next sibling continues the code block
          const next = children[j + 1]
          if (
            next &&
            (next.tagName === 'P' || next.tagName === 'DIV') &&
            !next.querySelector('img, table, iframe, video, ul, ol, h1, h2, h3, h4, .bpv-code-window')
          ) {
            const nextLines = extractElementLines(next)
            if (nextLines.length > 0 && nextLines.every(looksLikeCodeLine)) {
              groupEls.push(cand)
              groupLines.push('')
              j += 1
              continue
            }
          }
          break
        }
        if (!candLines.every(looksLikeCodeLine)) break
        groupEls.push(cand)
        groupLines.push(...candLines)
        j += 1
      }
      if (groupEls.length >= 2 && isCodeBlockLines(groupLines)) {
        // Collapse universal double-spacing if every non-empty code line had a blank spacer between them
        const nonEmptyCount = groupLines.filter(Boolean).length
        let finalLines = groupLines
        if (nonEmptyCount >= 3) {
          let hasAdjacentNonEmpty = false
          for (let idx = 1; idx < groupLines.length; idx += 1) {
            if (groupLines[idx - 1] !== '' && groupLines[idx] !== '') {
              hasAdjacentNonEmpty = true
              break
            }
          }
          if (!hasAdjacentNonEmpty) {
            finalLines = groupLines.filter(Boolean)
          }
        }
        el.replaceWith(buildCodeWindowElement(doc, finalLines.join('\n')))
        for (let k = 1; k < groupEls.length; k += 1) {
          groupEls[k].remove()
        }
        i = j
        continue
      }
    }

    i += 1
  }
}

const UNICODE_BULLET_RE = /^[•▪▸►◦●○■□◆◇➢➤→✔✓✅👉]\s+\S/
const ASCII_BULLET_RE = /^[-–—*]\s+\S/
const NUMBERED_POINT_RE = /^(\d{1,2})[.)]\s+\S/

function stripLeadingMarkerFromFragment(root: Node, markerRe: RegExp): void {
  const walker = root.ownerDocument?.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  if (!walker) return
  let node = walker.nextNode()
  while (node) {
    const val = node.textContent || ''
    if (val.trim()) {
      const m = markerRe.exec(val.trimStart())
      if (m) {
        const leadingWs = val.length - val.trimStart().length
        node.textContent = val.slice(leadingWs + m[0].length)
      }
      return
    }
    node = walker.nextNode()
  }
}

function splitParagraphOnBrIfList(doc: Document, el: Element): boolean {
  if (!el.querySelector('br')) return false
  const segments: Node[][] = [[]]
  for (const child of Array.from(el.childNodes)) {
    if (child.nodeType === 1 && (child as Element).tagName === 'BR') {
      segments.push([])
    } else {
      segments[segments.length - 1].push(child)
    }
  }
  const nonEmptySegments = segments.filter((nodes) =>
    nodes.some((n) => (n.textContent || '').trim().length > 0)
  )
  if (nonEmptySegments.length < 2) return false

  const texts = nonEmptySegments.map((nodes) =>
    nodes.map((n) => n.textContent || '').join('').replace(/\u00a0/g, ' ').trim()
  )
  const allBullets = texts.every((t) => UNICODE_BULLET_RE.test(t) || ASCII_BULLET_RE.test(t))
  const allNumbers = texts.every((t) => NUMBERED_POINT_RE.test(t))
  if (!allBullets && !allNumbers) return false

  const listEl = doc.createElement(allNumbers ? 'ol' : 'ul')
  listEl.className = 'bpv-auto-list'
  if (allNumbers) {
    const firstNum = Number(NUMBERED_POINT_RE.exec(texts[0])?.[1] || '1')
    if (firstNum > 1) listEl.setAttribute('start', String(firstNum))
  }
  const stripRe = allNumbers ? /^\d{1,2}[.)]\s+/ : /^[•▪▸►◦●○■□◆◇➢➤→✔✓✅👉\-–—*]\s+/
  for (const seg of nonEmptySegments) {
    const li = doc.createElement('li')
    for (const n of seg) li.appendChild(n.cloneNode(true))
    stripLeadingMarkerFromFragment(li, stripRe)
    listEl.appendChild(li)
  }
  el.replaceWith(listEl)
  return true
}

function normalizePastedLists(doc: Document, container: Element): void {
  const children = Array.from(container.children)
  let i = 0
  while (i < children.length) {
    const el = children[i]
    if (
      !el ||
      el.classList.contains('bpv-code-window') ||
      el.classList.contains('bpv-callout') ||
      el.classList.contains('bas-table-wrap') ||
      el.tagName === 'UL' ||
      el.tagName === 'OL' ||
      el.tagName === 'PRE' ||
      el.tagName === 'TABLE' ||
      el.tagName === 'BLOCKQUOTE'
    ) {
      i += 1
      continue
    }

    if (
      (el.tagName === 'DIV' || el.tagName === 'SECTION' || el.tagName === 'ARTICLE') &&
      el.querySelector('p, div, h1, h2, h3, h4, ul, ol, table, img, .bpv-code-window')
    ) {
      normalizePastedLists(doc, el)
      i += 1
      continue
    }

    if (
      (el.tagName !== 'P' && el.tagName !== 'DIV') ||
      el.querySelector('img, table, iframe, video, ul, ol, h1, h2, h3, h4, .bpv-code-window')
    ) {
      i += 1
      continue
    }

    if (splitParagraphOnBrIfList(doc, el)) {
      i += 1
      continue
    }

    const txt = (el.textContent || '').replace(/\u00a0/g, ' ').trim()
    const isUnicodeBullet = UNICODE_BULLET_RE.test(txt)
    const isAsciiBullet = ASCII_BULLET_RE.test(txt)
    const numMatch = NUMBERED_POINT_RE.exec(txt)

    if (isUnicodeBullet || isAsciiBullet) {
      const group: Element[] = [el]
      let j = i + 1
      while (j < children.length) {
        const cand = children[j]
        if (
          (cand.tagName !== 'P' && cand.tagName !== 'DIV') ||
          cand.classList.contains('bpv-callout') ||
          cand.querySelector('img, table, iframe, video, ul, ol, h1, h2, h3, h4, .bpv-code-window')
        ) {
          break
        }
        const candTxt = (cand.textContent || '').replace(/\u00a0/g, ' ').trim()
        if (!UNICODE_BULLET_RE.test(candTxt) && !ASCII_BULLET_RE.test(candTxt)) break
        group.push(cand)
        j += 1
      }
      if (group.length >= 2 || isUnicodeBullet) {
        const ul = doc.createElement('ul')
        ul.className = 'bpv-auto-list'
        for (const item of group) {
          const li = doc.createElement('li')
          for (const child of Array.from(item.childNodes)) {
            li.appendChild(child.cloneNode(true))
          }
          stripLeadingMarkerFromFragment(li, /^[•▪▸►◦●○■□◆◇➢➤→✔✓✅👉\-–—*]\s+/)
          ul.appendChild(li)
        }
        el.replaceWith(ul)
        for (let k = 1; k < group.length; k += 1) group[k].remove()
        i = j
        continue
      }
    } else if (numMatch) {
      const startNum = Number(numMatch[1])
      const group: Element[] = [el]
      let expected = startNum + 1
      let j = i + 1
      while (j < children.length) {
        const cand = children[j]
        if (
          (cand.tagName !== 'P' && cand.tagName !== 'DIV') ||
          cand.classList.contains('bpv-callout') ||
          cand.querySelector('img, table, iframe, video, ul, ol, h1, h2, h3, h4, .bpv-code-window')
        ) {
          break
        }
        const candTxt = (cand.textContent || '').replace(/\u00a0/g, ' ').trim()
        const candMatch = NUMBERED_POINT_RE.exec(candTxt)
        if (!candMatch || Number(candMatch[1]) !== expected) break
        group.push(cand)
        expected += 1
        j += 1
      }
      if (group.length >= 2) {
        const ol = doc.createElement('ol')
        ol.className = 'bpv-auto-list'
        if (startNum > 1) ol.setAttribute('start', String(startNum))
        for (const item of group) {
          const li = doc.createElement('li')
          for (const child of Array.from(item.childNodes)) {
            li.appendChild(child.cloneNode(true))
          }
          stripLeadingMarkerFromFragment(li, /^\d{1,2}[.)]\s+/)
          ol.appendChild(li)
        }
        el.replaceWith(ol)
        for (let k = 1; k < group.length; k += 1) group[k].remove()
        i = j
        continue
      }
    }

    i += 1
  }
}

/**
 * Enhances sanitized blog HTML:
 * 1. Converts `<pre>`, Markdown ```fenced``` blocks, shaded code boxes/tables, and pasted code lines
 *    into syntax-highlighted IDE-style code windows with a Copy button.
 * 2. Turns paragraphs starting with Note / Learning objective / Teaching goal / Tip
 *    into light-tinted editorial callout bands.
 */
function enhanceBlogHtml(html: string): string {
  if (!html || typeof DOMParser === 'undefined') return html
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html')

    // 1. Upgrade existing <pre> elements into styled IDE code windows
    for (const pre of Array.from(doc.body.querySelectorAll('pre'))) {
      if (pre.closest('.bpv-code-window')) continue
      const innerCode = pre.querySelector('code')
      const hint = `${pre.getAttribute('class') || ''} ${innerCode?.getAttribute('class') || ''}`
      const text = extractElementLines(innerCode || pre).join('\n')
      if (!text.trim()) continue
      pre.replaceWith(buildCodeWindowElement(doc, text, hint))
    }

    // 2. Recursively detect Markdown fenced code blocks, shaded code containers/tables, and code lines
    processCodeInContainer(doc, doc.body)

    // 3. Highlight Note / Learning objective / Teaching goal / Tip callout paragraphs
    const paragraphs = Array.from(doc.body.querySelectorAll('p'))
    for (const p of paragraphs) {
      if (p.closest('blockquote, table, li, pre, .bpv-code-window')) continue
      const fullText = (p.textContent || '').trim()
      const match = CALLOUT_PREFIX_RE.exec(fullText)
      if (!match) continue

      const keyword = match[1].toLowerCase()
      const variant =
        keyword.includes('warning') || keyword.includes('important')
          ? 'is-amber'
          : keyword.includes('tip') || keyword.includes('takeaway') || keyword.includes('summary')
            ? 'is-lavender'
            : 'is-teal'

      p.classList.add('bpv-callout', variant)

      const firstNode = p.firstChild
      if (firstNode && firstNode.nodeType === 3) {
        const textVal = firstNode.textContent || ''
        const leadMatch = CALLOUT_PREFIX_RE.exec(textVal.trimStart())
        if (leadMatch) {
          const leadingSpaces = textVal.length - textVal.trimStart().length
          const labelLen = leadingSpaces + leadMatch[0].length
          const labelText = textVal.slice(0, labelLen).trim()
          const restText = textVal.slice(labelLen)
          const labelSpan = doc.createElement('strong')
          labelSpan.className = 'bpv-callout-label'
          labelSpan.textContent = `${labelText} `
          p.insertBefore(labelSpan, firstNode)
          firstNode.textContent = restText
        }
      } else if (
        firstNode &&
        firstNode.nodeType === 1 &&
        ((firstNode as Element).tagName === 'STRONG' || (firstNode as Element).tagName === 'B')
      ) {
        ;(firstNode as Element).classList.add('bpv-callout-label')
      }
    }

    // 4. Convert pasted plain-text bulleted / numbered paragraphs into properly aligned semantic lists
    normalizePastedLists(doc, doc.body)

    return doc.body.innerHTML
  } catch {
    return html
  }
}

export function BlogPostView({ prompt, allPrompts, pageHeading, pageUrl }: BlogPostViewProps) {
  const navigate = useNavigate()
  const [readProgress, setReadProgress] = useState(0)
  const [copiedLink, setCopiedLink] = useState(false)

  const rawBlogHtml = prompt.rawContentHtml || prompt.blogHtml || ''
  const blogHtmlToRender = useMemo(() => enhanceBlogHtml(rawBlogHtml), [rawBlogHtml])
  const explicitTags = useMemo(() => extractExplicitHashtags(prompt), [prompt])
  const blogsTags = useMemo(() => extractBlogsHashtags(prompt), [prompt])
  const primaryBadge = blogsTags[0] ? `#${blogsTags[0]}` : '#Blogs'
  const publishedDate = formatDate(prompt.createdAt)

  const plainBody = useMemo(
    () =>
      (
        prompt.blogText ||
        prompt.commonText ||
        prompt.description ||
        prompt.promptText ||
        blogHtmlToRender.replace(/<[^>]+>/g, ' ')
      ).trim(),
    [prompt, blogHtmlToRender]
  )
  const readMinutes = useMemo(() => estimateReadMinutes(plainBody), [plainBody])

  const relatedBlogs = useMemo(() => {
    const seen = new Set<string>([prompt.slug || prompt.id])
    const list: Prompt[] = []
    for (const item of allPrompts) {
      if (!item || item.id === prompt.id || isPosterPrompt(item) || !hasBlogsHashtag(item)) continue
      const key = item.slug || item.id
      if (seen.has(key)) continue
      seen.add(key)
      list.push(item)
    }
    return list
      .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 3)
  }, [allPrompts, prompt.id, prompt.slug])

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement
      const scrollable = doc.scrollHeight - window.innerHeight
      if (scrollable <= 0) {
        setReadProgress(0)
        return
      }
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: pageHeading, text: pageHeading, url: pageUrl })
        return
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(pageUrl)
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 2000)
    } catch {
      // Ignore clipboard failure
    }
  }

  const handleBodyClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-copy-code]')
    if (!target) return
    const codeEl = target.closest('.bpv-code-window')?.querySelector('code')
    const codeText = codeEl?.textContent || ''
    if (!codeText) return
    void navigator.clipboard?.writeText(codeText).then(() => {
      target.textContent = 'Copied ✓'
      target.classList.add('is-copied')
      window.setTimeout(() => {
        target.textContent = 'Copy code'
        target.classList.remove('is-copied')
      }, 1800)
    })
  }

  return (
    <>
      <div className="bpv-progress-track" aria-hidden="true">
        <div className="bpv-progress-bar" style={{ width: `${readProgress}%` }} />
      </div>

      {/* Full-Width Editorial Header + SubHeader */}
      <header className="bpv-hero">
        <div className="bpv-hero-inner">
          <div className="bpv-hero-top">
            <button type="button" className="bpv-back-btn" onClick={() => navigate(-1)}>
              <ArrowLeft size={15} />
              <span>Back to Blogs</span>
            </button>

            <div className="bpv-hero-badges">
              <Link
                to={`/trending-blogs?tag=${encodeURIComponent(primaryBadge)}`}
                className="bpv-primary-pill"
              >
                <Sparkles size={13} />
                <span>{primaryBadge}</span>
              </Link>
              <span className="bpv-read-pill">
                <Clock3 size={13} />
                <span>{readMinutes} min read</span>
              </span>
            </div>
          </div>

          <div className="bpv-hero-titles">
            <h1 className="bpv-title">{pageHeading}</h1>
          </div>

          <div className="bpv-meta-bar">
            <div className="bpv-author-group">
              <span className="bpv-author-avatar" aria-hidden="true">
                <FileText size={16} />
              </span>
              <div className="bpv-author-copy">
                <strong>ImgMojo Editorial</strong>
                <span>
                  {publishedDate ? (
                    <>
                      <Bookmark size={11} /> {publishedDate} · {readMinutes} min read
                    </>
                  ) : (
                    `${readMinutes} min read`
                  )}
                </span>
              </div>
            </div>

            <div className="bpv-meta-actions">
              {explicitTags.length > 0 && (
                <div className="bpv-tags-row">
                  {explicitTags.slice(0, 4).map((tag) => (
                    <Link
                      key={tag}
                      to={`/trending-blogs?tag=${encodeURIComponent(`#${tag}`)}`}
                      className="bpv-tag-chip"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}

              <button type="button" className="bpv-share-btn" onClick={handleShare}>
                {copiedLink ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="bpv-main">
        {/* Pure HTML Reading Canvas (Images & Text rendered as-is) */}
        <article className="bpv-article-card" aria-label={pageHeading}>
          {blogHtmlToRender ? (
            <div
              className="bas-body bpv-body"
              onClick={handleBodyClick}
              dangerouslySetInnerHTML={{ __html: blogHtmlToRender }}
            />
          ) : (
            <div className="bas-body bpv-body">
              {prompt.image && (
                <img
                  src={imageAtWidth(prompt.image, 1600) || prompt.image}
                  alt={prompt.imageAlt || prompt.title}
                />
              )}
              {(prompt.blogText || prompt.commonText || prompt.promptText || prompt.description)
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
            </div>
          )}

          <aside className="bpv-ai-disclaimer" role="note" aria-label="AI Image Disclaimer">
            <span className="bpv-ai-disclaimer-icon" aria-hidden="true">
              <Sparkles size={15} />
            </span>
            <p className="bpv-ai-disclaimer-text">
              <strong>Disclaimer:</strong> Images used in this blog are generated using AI tools for
              illustrative and educational purposes.
            </p>
          </aside>

          <footer className="bpv-article-footer">
            <div className="bpv-footer-left">
              <strong>Enjoyed this blog?</strong>
              <span>Explore more guides and articles across ImgMojo Trending Blogs.</span>
            </div>
            <div className="bpv-footer-actions">
              <button
                type="button"
                className="bpv-top-btn"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                <ArrowUp size={14} />
                <span>Back to Top</span>
              </button>
              <Link to="/trending-blogs" className="bpv-all-btn">
                <span>All Trending Blogs</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </footer>
        </article>

        {/* More Trending Blogs */}
        {relatedBlogs.length > 0 && (
          <section className="bpv-related" aria-label="More Trending Blogs">
            <div className="bpv-related-head">
              <div>
                <span className="bpv-related-kicker">KEEP READING</span>
                <h2>More Trending Blogs</h2>
              </div>
              <Link to="/trending-blogs" className="bpv-related-all">
                <span>View All Blogs</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="bpv-related-grid">
              {relatedBlogs.map((item) => {
                const itemDate = formatDate(item.createdAt)
                const itemRead = estimateReadMinutes(
                  item.blogText || item.commonText || item.description || item.promptText || ''
                )
                const itemTag = extractBlogsHashtags(item)[0]
                return (
                  <Link key={item.id} to={promptHref(item)} className="bpv-related-card">
                    <div className="bpv-related-media">
                      {item.image ? (
                        <img
                          {...responsiveImage(item.image, '(max-width: 720px) 100vw, 33vw')}
                          alt={item.imageAlt || item.title}
                          loading="lazy"
                        />
                      ) : (
                        <div className="bpv-related-fallback">
                          <FileText size={26} />
                        </div>
                      )}
                      {itemTag && <span className="bpv-related-badge">#{itemTag}</span>}
                    </div>
                    <div className="bpv-related-body">
                      <h3>{item.title}</h3>
                      <div className="bpv-related-meta">
                        {itemDate && <span>{itemDate}</span>}
                        <span>
                          <Clock3 size={12} /> {itemRead} min read
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}
      </main>
    </>
  )
}
