import JSZip from 'jszip'
import { createEmptyResume, createId, DEFAULT_SECTION_ORDER } from './resumeData'
import type {
  ResumeCustomSection,
  ResumeData,
  ResumeEducationItem,
  ResumeExperienceItem,
  ResumeProjectItem,
  ResumeSectionConfig,
} from './types'

type BucketKey =
  | 'header'
  | 'summary'
  | 'experience'
  | 'projects'
  | 'education'
  | 'skills'
  | `custom:${string}`

const HEADING_PATTERNS: Array<{ key: BucketKey; re: RegExp }> = [
  { key: 'summary', re: /^(?:professional\s+)?(?:summary|profile|objective|career\s+objective|about\s+me)$/i },
  { key: 'experience', re: /^(?:work\s+|professional\s+)?(?:experience|employment|work\s+history|internships?)$/i },
  { key: 'projects', re: /^(?:academic\s+|personal\s+|key\s+)?projects?$/i },
  { key: 'education', re: /^(?:education|academic\s+background|qualifications?)$/i },
  { key: 'skills', re: /^(?:technical\s+|core\s+|key\s+)?skills?(?:\s*&\s*tools)?$/i },
]

const CUSTOM_HEADING_RE =
  /^(certifications?|certificates?|awards?|honours?|honors?|achievements?|languages?|volunteering|volunteer\s+experience|publications?|extracurriculars?|activities|interests|courses?)$/i

const DATE_RANGE_RE =
  /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\b(?:19|20)\d{2}\b)\s*(?:[-–—]|to)\s*(present|current|now|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{4}|\b(?:19|20)\d{2}\b)/i

function cleanBullet(line: string): string {
  return line.replace(/^[\s•●▪◦‣*-]+/, '').trim()
}

function isBulletLine(line: string): boolean {
  return /^[\s]*([•●▪◦‣*-]|\d+[.)])\s+/.test(line)
}

function detectHeading(rawLine: string): BucketKey | null {
  const clean = rawLine.replace(/[:\-–—|]+$/g, '').trim()
  if (!clean || clean.length > 42 || clean.split(/\s+/).length > 5) return null
  for (const { key, re } of HEADING_PATTERNS) {
    if (re.test(clean)) return key
  }
  if (CUSTOM_HEADING_RE.test(clean)) {
    const title = clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase()
    return `custom:${title}`
  }
  return null
}

function parseExperienceLines(lines: string[]): ResumeExperienceItem[] {
  const items: ResumeExperienceItem[] = []
  let current: ResumeExperienceItem | null = null

  const flush = () => {
    if (current && (current.jobTitle || current.company || current.bullets.some(Boolean))) {
      if (current.bullets.length === 0) current.bullets = ['']
      items.push(current)
    }
    current = null
  }

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue

    const dateMatch = line.match(DATE_RANGE_RE)
    if (isBulletLine(line)) {
      if (!current) {
        current = {
          id: createId('exp'),
          jobTitle: '',
          company: '',
          city: '',
          startDate: '',
          endDate: '',
          bullets: [],
        }
      }
      current.bullets.push(cleanBullet(line))
      continue
    }

    if (dateMatch) {
      const startDate = dateMatch[1].trim()
      const endDate = dateMatch[2].trim()
      const beforeDate = line
        .slice(0, dateMatch.index)
        .replace(/[\s|–—-]+$/g, '')
        .trim()
      const parts = beforeDate.split(/\s*[|·@]\s*|\s+at\s+/i).filter(Boolean)

      // If current exists with title/company and no date yet and beforeDate is empty, attach date
      if (current && !current.startDate && !beforeDate) {
        current.startDate = startDate
        current.endDate = endDate
        continue
      }
      flush()
      current = {
        id: createId('exp'),
        jobTitle: parts[0] || beforeDate || '',
        company: parts[1] || '',
        city: parts[2] || '',
        startDate,
        endDate,
        bullets: [],
      }
      continue
    }

    if (!current) {
      const parts = line.split(/\s*[|·,]\s*/).filter(Boolean)
      current = {
        id: createId('exp'),
        jobTitle: parts[0] || line,
        company: parts[1] || '',
        city: parts[2] || '',
        startDate: '',
        endDate: '',
        bullets: [],
      }
    } else if (!current.company && current.bullets.length === 0 && line.length <= 90) {
      const parts = line.split(/\s*[,|·]\s*/).filter(Boolean)
      current.company = parts[0] || line
      if (parts[1]) current.city = parts.slice(1).join(', ')
    } else if (current.bullets.length > 0 && line.length <= 75 && !/[.!?]$/.test(line)) {
      flush()
      const parts = line.split(/\s*[|·,]\s*/).filter(Boolean)
      current = {
        id: createId('exp'),
        jobTitle: parts[0] || line,
        company: parts[1] || '',
        city: parts[2] || '',
        startDate: '',
        endDate: '',
        bullets: [],
      }
    } else {
      current.bullets.push(cleanBullet(line))
    }
  }
  flush()
  return items
}

function parseProjectLines(lines: string[]): ResumeProjectItem[] {
  const items: ResumeProjectItem[] = []
  let current: ResumeProjectItem | null = null

  const flush = () => {
    if (current && (current.name || current.bullets.some(Boolean))) {
      if (current.bullets.length === 0) current.bullets = ['']
      items.push(current)
    }
    current = null
  }

  const urlRe = /(https?:\/\/\S+|(?:github\.com|gitlab\.com|vercel\.app|netlify\.app|www\.)\S+)/i

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue

    if (isBulletLine(line)) {
      if (!current) {
        current = { id: createId('proj'), name: '', link: '', bullets: [] }
      }
      current.bullets.push(cleanBullet(line))
      continue
    }

    const linkMatch = line.match(urlRe)
    if (!current || (current.bullets.length > 0 && line.length <= 85 && !/[.!?]$/.test(line))) {
      flush()
      const link = linkMatch ? linkMatch[1].replace(/^https?:\/\//i, '').replace(/[,;)]+$/, '') : ''
      const name = linkMatch
        ? line.replace(linkMatch[0], '').replace(/[\s|–—-]+$/g, '').trim()
        : line
      current = { id: createId('proj'), name: name || line, link, bullets: [] }
    } else if (!current.link && linkMatch && line.length <= 90) {
      current.link = linkMatch[1].replace(/^https?:\/\//i, '').replace(/[,;)]+$/, '')
    } else {
      current.bullets.push(cleanBullet(line))
    }
  }
  flush()
  return items
}

function parseEducationLines(lines: string[]): ResumeEducationItem[] {
  const items: ResumeEducationItem[] = []
  let current: ResumeEducationItem | null = null

  const flush = () => {
    if (current && (current.degree || current.school)) items.push(current)
    current = null
  }

  const scoreRe = /\b(?:cgpa|gpa|percentage|grade|marks|score)\s*[:\-]?\s*[\d.]+(?:\s*\/\s*[\d.]+|%?)?|\b\d{2,3}(?:\.\d+)?%/i
  const yearRe = /\b(?:19|20)\d{2}\s*(?:[-–—]\s*(?:present|(?:19|20)\d{2}|\d{2}))?/i

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue

    const scoreMatch = line.match(scoreRe)
    const yearMatch = line.match(yearRe)

    if (!current) {
      let clean = line
      const year = yearMatch ? yearMatch[0].trim() : ''
      const score = scoreMatch ? scoreMatch[0].trim() : ''
      if (yearMatch) clean = clean.replace(yearMatch[0], '')
      if (scoreMatch) clean = clean.replace(scoreMatch[0], '')
      const parts = clean.split(/\s*[|·–—]\s*/).map((p) => p.trim()).filter(Boolean)
      current = {
        id: createId('edu'),
        degree: parts[0] || clean.trim(),
        school: parts[1] || '',
        year,
        score,
      }
      continue
    }

    if (!current.school) {
      let clean = line
      if (!current.year && yearMatch) {
        current.year = yearMatch[0].trim()
        clean = clean.replace(yearMatch[0], '')
      }
      if (!current.score && scoreMatch) {
        current.score = scoreMatch[0].trim()
        clean = clean.replace(scoreMatch[0], '')
      }
      current.school = clean.replace(/^[\s|·,–—-]+|[\s|·,–—-]+$/g, '').trim()
      continue
    }

    if ((!current.score && scoreMatch) || (!current.year && yearMatch && line.length <= 40)) {
      if (!current.score && scoreMatch) current.score = scoreMatch[0].trim()
      if (!current.year && yearMatch) current.year = yearMatch[0].trim()
      continue
    }

    flush()
    let clean = line
    const year = yearMatch ? yearMatch[0].trim() : ''
    const score = scoreMatch ? scoreMatch[0].trim() : ''
    if (yearMatch) clean = clean.replace(yearMatch[0], '')
    if (scoreMatch) clean = clean.replace(scoreMatch[0], '')
    const parts = clean.split(/\s*[|·–—]\s*/).map((p) => p.trim()).filter(Boolean)
    current = {
      id: createId('edu'),
      degree: parts[0] || clean.trim(),
      school: parts[1] || '',
      year,
      score,
    }
  }
  flush()
  return items
}

export function parseResumeFromText(rawText: string): ResumeData {
  const result = createEmptyResume()
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.replace(/\u00a0/g, ' ').trim())
    .filter((l, idx, arr) => l.length > 0 || (idx > 0 && arr[idx - 1].length > 0))

  const buckets = new Map<BucketKey, string[]>()
  let activeBucket: BucketKey = 'header'
  buckets.set('header', [])

  for (const line of lines) {
    if (!line) continue
    const detected = detectHeading(line)
    if (detected) {
      activeBucket = detected
      if (!buckets.has(detected)) buckets.set(detected, [])
      continue
    }
    const list = buckets.get(activeBucket) ?? []
    list.push(line)
    buckets.set(activeBucket, list)
  }

  // Extract contact details from header (and fall back to full text for email/phone/links)
  const headerLines = buckets.get('header') ?? []
  const headerJoined = headerLines.join(' | ')
  const fullText = rawText

  const emailMatch = fullText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)
  if (emailMatch) result.personal.email = emailMatch[0]

  const phoneMatch = fullText.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4,5}/)
  if (phoneMatch && phoneMatch[0].replace(/\D/g, '').length >= 8) {
    result.personal.phone = phoneMatch[0].trim()
  }

  const linkedinMatch = fullText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i)
  if (linkedinMatch) {
    result.personal.linkedin = linkedinMatch[0].replace(/^https?:\/\/(?:www\.)?/i, '')
  }

  const websiteMatch = fullText.match(
    /(?:https?:\/\/)?(?:www\.)?(?:github\.com\/[a-zA-Z0-9_.-]+|gitlab\.com\/[a-zA-Z0-9_.-]+|[a-zA-Z0-9-]+\.(?:dev|io|me|portfolio|vercel\.app|netlify\.app)(?:\/\S*)?)/i,
  )
  if (websiteMatch) {
    result.personal.website = websiteMatch[0].replace(/^https?:\/\/(?:www\.)?/i, '')
  }

  // First non-contact line in header is usually Full Name; second is Job Title or City
  const nonContactHeader = headerLines.filter(
    (line) =>
      !line.includes('@') &&
      !/linkedin\.com|github\.com/i.test(line) &&
      line.replace(/\D/g, '').length < 8,
  )
  if (nonContactHeader[0]) {
    const cleanName = nonContactHeader[0].split(/[|•]/)[0].trim()
    result.personal.fullName = cleanName.slice(0, 80)
  }
  if (nonContactHeader[1] && nonContactHeader[1].length <= 90) {
    result.personal.jobTitle = nonContactHeader[1].split(/[|•]/)[0].trim().slice(0, 100)
  }

  // Try to detect city from pipe-separated contact line
  for (const token of headerJoined.split(/[|•·]/).map((t) => t.trim())) {
    if (
      token &&
      token !== result.personal.fullName &&
      token !== result.personal.jobTitle &&
      !token.includes('@') &&
      !/linkedin|github|http|www\./i.test(token) &&
      token.replace(/\D/g, '').length < 6 &&
      token.length <= 45
    ) {
      result.personal.city = token
      break
    }
  }

  // Summary
  const summaryLines = buckets.get('summary') ?? []
  if (summaryLines.length) {
    result.summary = summaryLines.join(' ').trim().slice(0, 1200)
  }

  // Experience
  const expLines = buckets.get('experience') ?? []
  const parsedExp = parseExperienceLines(expLines)
  if (parsedExp.length) result.experience = parsedExp

  // Projects
  const projLines = buckets.get('projects') ?? []
  const parsedProj = parseProjectLines(projLines)
  if (parsedProj.length) result.projects = parsedProj

  // Education
  const eduLines = buckets.get('education') ?? []
  const parsedEdu = parseEducationLines(eduLines)
  if (parsedEdu.length) result.education = parsedEdu

  // Skills
  const skillLines = buckets.get('skills') ?? []
  if (skillLines.length) {
    result.skills = skillLines.map((s) => cleanBullet(s)).filter(Boolean)
  }

  // Custom / extra sections
  const customSections: ResumeCustomSection[] = []
  const sectionConfigs: ResumeSectionConfig[] = DEFAULT_SECTION_ORDER
    .filter((s) => !s.isCustom)
    .map((s) => ({ ...s }))

  for (const [key, contentLines] of buckets.entries()) {
    if (!key.startsWith('custom:')) continue
    const heading = key.slice('custom:'.length)
    const id =
      heading.toLowerCase().startsWith('cert')
        ? 'extra-certifications'
        : createId('extra')
    const items = contentLines.map((l) => cleanBullet(l)).filter(Boolean)
    customSections.push({ id, heading, items: items.length ? items : [''] })
    sectionConfigs.push({ id, label: heading, visible: true, isCustom: true })
  }

  if (customSections.length === 0) {
    customSections.push({
      id: 'extra-certifications',
      heading: 'Certifications',
      items: [''],
    })
    sectionConfigs.push({
      id: 'extra-certifications',
      label: 'Certifications',
      visible: true,
      isCustom: true,
    })
  }

  result.customSections = customSections
  result.sections = sectionConfigs
  return result
}

async function extractDocxText(file: File): Promise<string> {
  const zip = await JSZip.loadAsync(file)
  const docXml = await zip.file('word/document.xml')?.async('string')
  if (!docXml) throw new Error('Could not find document content inside this .docx file.')

  const parser = new DOMParser()
  const xmlDoc = parser.parseFromString(docXml, 'application/xml')
  const paragraphs = Array.from(xmlDoc.getElementsByTagName('w:p'))
  const lines: string[] = []
  for (const p of paragraphs) {
    const runs = Array.from(p.getElementsByTagName('w:t'))
      .map((node) => node.textContent ?? '')
      .join('')
    const trimmed = runs.replace(/\s+/g, ' ').trim()
    if (trimmed) lines.push(trimmed)
  }
  return lines.join('\n')
}

async function extractPdfTextClientSide(file: File): Promise<string> {
  const buf = await file.arrayBuffer()
  const bytes = new Uint8Array(buf)
  const latin1 = new TextDecoder('latin1').decode(bytes)

  const collected: string[] = []
  const decodePdfString = (raw: string) =>
    raw
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '')
      .replace(/\\t/g, ' ')
      .replace(/\\\(/g, '(')
      .replace(/\\\)/g, ')')
      .replace(/\\\\/g, '\\')

  // Extract uncompressed text blocks BT ... ET
  const btBlocks = latin1.match(/BT[\s\S]*?ET/g) ?? []
  for (const block of btBlocks) {
    const lineParts: string[] = []
    const tjMatches = block.matchAll(/\(([^()]*|\\[()])*\)\s*Tj|\[([\s\S]*?)\]\s*TJ/g)
    for (const m of tjMatches) {
      if (m[1] !== undefined) {
        lineParts.push(decodePdfString(m[0].replace(/\)\s*Tj$/, '').replace(/^\(/, '')))
      } else if (m[2] !== undefined) {
        const inner = m[2].match(/\((?:\\.|[^\\()])*\)/g) ?? []
        lineParts.push(inner.map((s) => decodePdfString(s.slice(1, -1))).join(''))
      }
    }
    const text = lineParts.join(' ').replace(/\s+/g, ' ').trim()
    if (text) collected.push(text)
  }

  return collected.join('\n')
}

export async function importResumeFile(
  file: File,
): Promise<{ data?: ResumeData; warning?: string }> {
  const name = file.name.toLowerCase()
  if (name.endsWith('.docx')) {
    const text = await extractDocxText(file)
    if (!text.trim()) {
      return { warning: 'This Word file appears empty. Try copying your text and using "Paste text instead".' }
    }
    return { data: parseResumeFromText(text) }
  }

  if (name.endsWith('.txt')) {
    const text = await file.text()
    if (!text.trim()) {
      return { warning: 'This text file is empty.' }
    }
    return { data: parseResumeFromText(text) }
  }

  if (name.endsWith('.pdf')) {
    const text = await extractPdfTextClientSide(file)
    const readableChars = text.replace(/[^a-zA-Z0-9\s@]/g, '').trim()
    if (readableChars.length < 40) {
      return {
        warning:
          'This PDF uses compressed or scanned streams that cannot be read directly without uploading to a server. Open your PDF, press Ctrl+A → Ctrl+C, and click "Paste text instead" below — it stays 100% on your device.',
      }
    }
    return { data: parseResumeFromText(text) }
  }

  return { warning: 'Please upload a .pdf, .docx, or .txt file, or use "Paste text instead".' }
}
