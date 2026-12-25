export interface PromptSection {
  id: string
  index: number
  title?: string
  image?: string
  imageAlt?: string
  promptText: string
}

export interface Prompt {
  id: string
  slug: string
  title: string
  description: string
  promptText: string
  /** Optional introductory copy before the first image/prompt in a multi-prompt blog post. */
  introText?: string
  /** Sanitized HTML from a leading <text>...</text> block in Blogger posts, displayed at the start of the page. */
  commonTextHtml?: string
  /** Plain-text version of the leading <text>...</text> block for summaries and SEO descriptions. */
  commonText?: string
  /** Sanitized rich HTML extracted from <blog>...</blog> blocks in Blogger posts, rendered below the prompt section. */
  blogHtml?: string
  /** Plain-text version of the extracted <blog>...</blog> article for reading time and SEO metadata. */
  blogText?: string
  /** Sanitized full HTML of the original post (preserving all images and text in original order for #Blogs posts). */
  rawContentHtml?: string
  /** Structured image + prompt cards when a single blog post contains multiple prompts. */
  sections?: PromptSection[]
  /** When expanded into an individual card from a multi-prompt post, points back to the parent post ID. */
  parentId?: string
  /** Anchor ID (e.g. "prompt-item-2") to jump straight to that specific prompt card on the blog page. */
  sectionAnchor?: string
  category: string
  tool: string
  style: string
  featured: boolean
  createdAt: string
  image?: string
  imageAlt?: string
  video?: string
  hashtags?: string[]
  /** All labels the source gives this prompt, so a filter can match any of them instead of only the first. */
  labels?: string[]
  sourceUrl?: string
}

/** The labels a prompt carries, `#` stripped, in source order with duplicates removed. */
export function promptLabels(prompt: Prompt): string[] {
  const labels = new Set<string>()
  for (const raw of [prompt.category, ...(prompt.labels ?? []), ...(prompt.hashtags ?? [])]) {
    // A Blogger label is often typed as one field holding several hashtags.
    const parts = /[,\s]#/.test(raw) ? raw.split(/[\s,]+/) : [raw]
    for (const part of parts) {
      const clean = part.replace(/^#+/, '').trim()
      if (clean) labels.add(clean)
    }
  }
  return [...labels]
}

/** The same labels lowercased, so category filters and hashtags match regardless of spelling. */
export function promptTags(prompt: Prompt): string[] {
  return [...new Set(promptLabels(prompt).map((label) => label.toLowerCase()))]
}

/** Tags worth printing under a cover: every label except the one already shown as the category badge. */
export function promptHashtags(prompt: Prompt, limit = 4): string[] {
  const category = prompt.category.replace(/^#+/, '').trim().toLowerCase()
  return [...new Set(promptLabels(prompt))]
    .filter((label) => { const key = label.toLowerCase(); return key !== category && key !== 'featured' })
    .slice(0, limit)
}

/** Blogger label that marks a photo post made by the poster splitter. */
export const posterLabel = 'CreativePoster'

/** Photo posts carry a picture and a poster-editor link, never prompt copy. */
export function isPosterPrompt(prompt: Prompt): boolean {
  return promptTags(prompt).includes(posterLabel.toLowerCase())
}

/**
 * Returns true if a post/prompt carries at least one `#` tag (either in `hashtags`
 * or as a `#...` label in Blogger). Posts without any `#` tag are excluded from the
 * Home page and matched directly to Event cards by name on `/events`.
 */
export function hasHashTag(prompt: Prompt): boolean {
  if ((prompt.hashtags ?? []).some((tag) => tag.trim().length > 0)) return true
  if ((prompt.labels ?? []).some((label) => label.includes('#'))) return true
  return false
}

/** Blogger hashtag used to publish articles into the AI Blogs section (`/ai-blogs`). */
export const AI_BLOGS_HASHTAG = '#AIBlogs'

const AI_BLOGS_TAG_KEYS = new Set(['aiblogs', 'aiblog', 'ai-blogs', 'ai-blog'])

/**
 * Matches Blogger posts tagged with `#AIBlogs` or `#AIBlog` (case-insensitive)
 * via either Blogger labels or hashtags.
 */
export function hasAiBlogsHashtag(prompt: Prompt): boolean {
  for (const raw of prompt.hashtags ?? []) {
    const parts = /[,\s]#/.test(raw) ? raw.split(/[\s,]+/) : [raw]
    for (const part of parts) {
      const clean = part.replace(/^#+/, '').trim().toLowerCase()
      if (AI_BLOGS_TAG_KEYS.has(clean)) return true
    }
  }
  for (const raw of prompt.labels ?? []) {
    const parts = /[,\s]#/.test(raw) ? raw.split(/[\s,]+/) : [raw]
    for (const part of parts) {
      const clean = part.replace(/^#+/, '').trim().toLowerCase()
      if (AI_BLOGS_TAG_KEYS.has(clean)) return true
    }
  }
  return false
}

/**
 * Extracts all explicit `#` hashtags carried by a prompt (with `#` stripped),
 * handling Blogger labels that pack multiple `#tags` into a single string.
 */
export function extractExplicitHashtags(prompt: Prompt): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  const pushTag = (rawTag: string) => {
    const clean = rawTag.replace(/^#+/, '').trim()
    if (!clean) return
    const key = clean.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    result.push(clean)
  }

  for (const raw of prompt.hashtags ?? []) {
    const parts = /[,\s]#/.test(raw) ? raw.split(/[\s,]+/) : [raw]
    for (const part of parts) {
      pushTag(part)
    }
  }
  for (const raw of prompt.labels ?? []) {
    const parts = /[,\s]#/.test(raw) ? raw.split(/[\s,]+/) : [raw]
    for (const part of parts) {
      const trimmed = part.trim()
      if (trimmed.startsWith('#')) {
        pushTag(trimmed)
      }
    }
  }
  return result
}

/**
 * Returns true if a hashtag name matches the `*Blogs*` wildcard pattern (case-insensitive),
 * e.g. `#Blogs`, `#TechnicalBlogs`, `#AIBlogs`, `#TrendingBlogs`, `#CodingBlogs`, etc.
 */
export function isBlogsHashtagName(tag: string): boolean {
  const clean = tag.replace(/^#+/, '').trim().toLowerCase()
  return clean.includes('blogs')
}

/**
 * Extracts all `*Blogs*` hashtags (case-insensitive, `#` stripped) carried by a post.
 */
export function extractBlogsHashtags(prompt: Prompt): string[] {
  return extractExplicitHashtags(prompt).filter(isBlogsHashtagName)
}

/**
 * Matches posts carrying any `*Blogs*` hashtag (case-insensitive),
 * such as `#Blogs`, `#TechnicalBlogs`, `#AIBlogs`, `#TrendingBlogs`, etc.
 */
export function hasBlogsHashtag(prompt: Prompt): boolean {
  return extractBlogsHashtags(prompt).length > 0
}

export function promptHref(prompt: { slug: string; sectionAnchor?: string }): string {
  return prompt.sectionAnchor
    ? `/prompt/${prompt.slug}#${prompt.sectionAnchor}`
    : `/prompt/${prompt.slug}`
}

/**
 * Expands multi-section Blogger posts into individual standalone prompt cards
 * so each image + prompt appears separately in galleries, Political Posters, and search.
 */
export function expandPromptSections(items: Prompt[]): Prompt[] {
  const expanded: Prompt[] = []
  for (const item of items) {
    if (item.sections && item.sections.length >= 2) {
      for (const sec of item.sections) {
        expanded.push({
          ...item,
          id: `${item.id}::${sec.id}`,
          parentId: item.id,
          sectionAnchor: sec.id,
          title: sec.title || `${item.title} (#${sec.index})`,
          description:
            sec.promptText.length > 180
              ? `${sec.promptText.slice(0, 177)}…`
              : sec.promptText || item.description,
          promptText: sec.promptText || item.promptText,
          image: sec.image || item.image,
          imageAlt: sec.imageAlt || sec.title || item.title,
          sections: undefined,
        })
      }
    } else {
      expanded.push(item)
    }
  }
  return expanded
}

export interface PromptQuery {
  search?: string
  category?: string
  sort?: 'latest' | 'popular'
}

export interface PromptRepository {
  list(query?: PromptQuery): Promise<Prompt[]>
  getBySlug(slug: string): Promise<Prompt | null>
  categories(): Promise<string[]>
}
