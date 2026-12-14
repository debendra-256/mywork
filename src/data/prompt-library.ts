import { useEffect, useSyncExternalStore } from 'react'
import { getBloggerAccessTokenIfAvailable } from './blogger-auth'
import { isPosterPrompt, type Prompt } from '../domain/prompt'

export const PROMPT_LIBRARY_CONFIG_PATH = 'data/prompt-library-settings.json'
export const PROMPT_LIBRARY_HASHTAG = '#PromptLibrary'

const storageKey = 'imgmojo:prompt-library-visible'

export type PromptLibrarySettingsStatus = 'idle' | 'loading' | 'ready' | 'error'

function readCachedVisibility(): boolean {
  try {
    return typeof window === 'undefined' ? true : window.localStorage.getItem(storageKey) !== 'off'
  } catch {
    return true
  }
}

let visible = readCachedVisibility()
let status: PromptLibrarySettingsStatus = 'idle'
let request: Promise<void> | null = null
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

function commit(next: boolean, nextStatus: PromptLibrarySettingsStatus = 'ready') {
  visible = next
  status = nextStatus
  try {
    window.localStorage.setItem(storageKey, next ? 'on' : 'off')
  } catch {
    /* Keep the in-memory setting usable if browser storage is unavailable. */
  }
  notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getVisibility = () => visible
const getStatus = () => status

/** Fetches the persisted Prompt Library visibility flag once per page visit. */
export function ensurePromptLibrarySettings() {
  if (request) return request
  status = 'loading'
  notify()
  request = fetch('/api/prompt-library-settings', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })
    .then(async (response) => {
      if (!response.ok) throw new Error(`Could not load Prompt Library setting (${response.status}).`)
      const result = (await response.json()) as { visible?: unknown }
      return result.visible !== false
    })
    .then((value) => commit(value))
    .catch(() => {
      status = 'error'
      request = null
      notify()
    })
  return request
}

export function usePromptLibraryVisible(): boolean {
  useEffect(() => {
    void ensurePromptLibrarySettings()
  }, [])
  return useSyncExternalStore(subscribe, getVisibility, getVisibility)
}

export function usePromptLibrarySettingsStatus(): PromptLibrarySettingsStatus {
  useEffect(() => {
    void ensurePromptLibrarySettings()
  }, [])
  return useSyncExternalStore(subscribe, getStatus, getStatus)
}

/**
 * Persists Prompt Library visibility on the server (`data/prompt-library-settings.json`)
 * and updates the current browser tab immediately. Reverts on failure.
 */
export async function savePromptLibraryVisible(next: boolean): Promise<boolean> {
  const previous = visible
  commit(next)
  try {
    const token = getBloggerAccessTokenIfAvailable()
    const response = await fetch('/api/prompt-library-settings', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ visible: next }),
    })
    const result = (await response.json().catch(() => ({}))) as { visible?: unknown; error?: string }
    if (!response.ok) {
      throw new Error(result.error || `Could not save Prompt Library setting (${response.status}).`)
    }
    const saved = result.visible !== false
    commit(saved)
    return saved
  } catch (reason) {
    commit(previous, 'error')
    throw reason instanceof Error ? reason : new Error('Could not save Prompt Library setting.')
  }
}

/**
 * Matches posts carrying the `#PromptLibrary` hashtag (case-insensitive).
 * Requires an explicit `#`-tagged label/hashtag rather than matching prose or titles.
 */
export function hasPromptLibraryHashtag(prompt: Prompt): boolean {
  for (const raw of prompt.hashtags ?? []) {
    const clean = raw.replace(/^#+/, '').trim().toLowerCase()
    if (clean === 'promptlibrary') return true
  }
  for (const raw of prompt.labels ?? []) {
    const parts = /[,\s]#/.test(raw) ? raw.split(/[\s,]+/) : [raw]
    for (const part of parts) {
      const trimmed = part.trim()
      if (trimmed.startsWith('#') && trimmed.slice(1).trim().toLowerCase() === 'promptlibrary') {
        return true
      }
    }
  }
  return false
}

export interface PromptLibraryMenuItem {
  id: string
  slug: string
  label: string
  href: string
  image?: string
}

export type PromptLibraryCategoryId = 'general' | 'cricket' | 'political' | 'passport'

export interface PromptLibraryCategory {
  id: PromptLibraryCategoryId
  title: string
  viewAllHref: string
  viewAllLabel: string
  items: PromptLibraryMenuItem[]
}

const PROMPT_LIBRARY_MENU_LABELS: Record<string, string> = {
  'world-tour-dynamic-travel-photography': 'Travel Photo',
  'dynamic-saree-photoshoot': 'Saree Photo',
  'dynamic-whatsapp-sticker-generator': 'WhatsApp Sticker',
  'political-leader-portrait': 'Political Leader Portrait',
  '1980s-retro-photo-prompts-for-gemini': '1980s Retro Photo',
  'passport-style-photo-prompt-for-gemini': 'Passport-Style Photo Prompt',
  'national-youth-day': 'Festival & Event Poster',
  'cinematic-4k-uhd-cricket-tribute-poster': 'Cricket Tribute Poster (4K UHD)',
  'aditya-bal-birthday-cricket-poster': 'Birthday Cricket Poster',
  'born-to-play-built-to-win': 'Born to Play Cricket Poster',
  'political-birthday-posters': 'Political Birthday Posters',
  'political-birthday-greeting-poster': 'Political Birthday Greeting Poster',
  'political-birthday-wishes': 'Political Birthday Wishes',
  'man-of-masses-presence-that-speaks': 'Man of Masses Leader Poster',
  'independence-day-greeting-poster': 'Independence Day Political Poster',
  '26th-january-republic-day-political': 'Republic Day Political Poster',
  'tulsi-pujan-diwas-poster': 'Tulsi Pujan Diwas Poster',
  'armed-forces-flag-day-premium-gender': 'Armed Forces Flag Day Poster',
  'chhath-puja-political-greeting-poster': 'Chhath Puja Political Poster',
}

const PROMPT_LIBRARY_FALLBACK_ITEMS: PromptLibraryMenuItem[] = [
  {
    id: 'fallback-saree-photo',
    slug: 'dynamic-saree-photoshoot.html',
    label: 'Saree Photo',
    href: '/prompt/dynamic-saree-photoshoot.html',
  },
  {
    id: 'fallback-travel-photo',
    slug: 'world-tour-dynamic-travel-photography.html',
    label: 'Travel Photo',
    href: '/prompt/world-tour-dynamic-travel-photography.html',
  },
  {
    id: 'fallback-whatsapp-sticker',
    slug: 'dynamic-whatsapp-sticker-generator.html',
    label: 'WhatsApp Sticker',
    href: '/prompt/dynamic-whatsapp-sticker-generator.html',
  },
  {
    id: 'fallback-political-leader',
    slug: 'political-leader-portrait.html',
    label: 'Political Leader Portrait',
    href: '/prompt/political-leader-portrait.html',
  },
  {
    id: 'fallback-retro-photo',
    slug: '1980s-retro-photo-prompts-for-gemini.html',
    label: '1980s Retro Photo',
    href: '/prompt/1980s-retro-photo-prompts-for-gemini.html',
  },
  {
    id: 'fallback-passport-photo',
    slug: 'passport-style-photo-prompt-for-gemini.html',
    label: 'Passport-Style Photo Prompt',
    href: '/prompt/passport-style-photo-prompt-for-gemini.html',
  },
  {
    id: 'fallback-festival-poster',
    slug: 'national-youth-day.html',
    label: 'Festival & Event Poster',
    href: '/prompt/national-youth-day.html',
  },
]

const CRICKET_PINNED_ITEMS: PromptLibraryMenuItem[] = [
  {
    id: 'cricket-clash-scorecard',
    slug: 'cricket-scorecard',
    label: 'Cricket Clash – Premium Scorecard',
    href: '/cricket-scorecard',
  },
]

const CRICKET_FALLBACK_ITEMS: PromptLibraryMenuItem[] = [
  {
    id: 'fallback-cricket-tribute',
    slug: 'cinematic-4k-uhd-cricket-tribute-poster.html',
    label: 'Cricket Tribute Poster (4K UHD)',
    href: '/prompt/cinematic-4k-uhd-cricket-tribute-poster.html',
  },
  {
    id: 'fallback-cricket-birthday',
    slug: 'aditya-bal-birthday-cricket-poster.html',
    label: 'Birthday Cricket Poster',
    href: '/prompt/aditya-bal-birthday-cricket-poster.html',
  },
  {
    id: 'fallback-cricket-born',
    slug: 'born-to-play-built-to-win.html',
    label: 'Born to Play Cricket Poster',
    href: '/prompt/born-to-play-built-to-win.html',
  },
]

const POLITICAL_MENU_ITEMS: PromptLibraryMenuItem[] = [
  {
    id: 'political-create-poster-template',
    slug: 'create-poster-from-template',
    label: 'Create Poster from Template',
    href: '/Globalsearch?filter=political,birthday',
  },
  {
    id: 'political-birthday-wishes-template',
    slug: 'political-birthday-wishes-template',
    label: 'Political Birthday Wishes Template',
    href: '/Globalsearch?filter=political:birthday',
  },
  {
    id: 'political-leader-portrait',
    slug: 'political-leader-portrait.html',
    label: 'Political Leader Portrait',
    href: '/prompt/political-leader-portrait.html',
  },
]

const PASSPORT_FALLBACK_ITEMS: PromptLibraryMenuItem[] = [
  {
    id: 'fallback-passport-prompt-cat',
    slug: 'passport-style-photo-prompt-for-gemini.html',
    label: 'Passport-Style Photo Prompt',
    href: '/prompt/passport-style-photo-prompt-for-gemini.html',
  },
  {
    id: 'fallback-passport-maker-tool',
    slug: 'passport-photo-maker-tool',
    label: 'Passport Photo Maker Tool',
    href: '/passport-photo',
  },
]

function normalizePromptLibrarySlug(slug: string): string {
  return slug.trim().toLowerCase().replace(/\.html$/i, '')
}

function toDisplayTitleCase(text: string): string {
  const letters = text.replace(/[^a-zA-Z]/g, '')
  const isAllUpper = letters.length > 0 && letters === letters.toUpperCase()
  if (!isAllUpper) return text
  return text
    .toLowerCase()
    .replace(/\b([a-z])/g, (match) => match.toUpperCase())
    .replace(/\bAi\b/g, 'AI')
    .replace(/\bHd\b/g, 'HD')
    .replace(/\b4k\b/g, '4K')
    .replace(/\bUhd\b/g, 'UHD')
}

export function formatPromptLibraryMenuLabel(prompt: Pick<Prompt, 'slug' | 'title'>): string {
  const slugKey = normalizePromptLibrarySlug(prompt.slug || '')
  if (PROMPT_LIBRARY_MENU_LABELS[slugKey]) return PROMPT_LIBRARY_MENU_LABELS[slugKey]

  const raw = (prompt.title || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!raw) return 'Prompt Library'

  const cleaned = raw
    .replace(/\s+for\s+gemini\s*(?:&|and)?\s*chatgpt\b/gi, '')
    .replace(/^world\s+tour\s*[–—-]\s*/i, '')
    .replace(/^(?:dynamic|all-in-one|premium,?\s+ultra-realistic|premium)\s+/i, '')
    .replace(/\s+(?:prompts?|generator|design)\s*$/i, '')
    .trim()

  const titled = toDisplayTitleCase(cleaned || raw)
  return titled.length > 48 ? `${titled.slice(0, 45).trim()}…` : titled
}

function promptSearchHaystack(prompt: Prompt): string {
  return [
    prompt.slug,
    prompt.title,
    prompt.category,
    ...(prompt.labels ?? []),
    ...(prompt.hashtags ?? []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function isCricketMenuPrompt(prompt: Prompt): boolean {
  const hay = promptSearchHaystack(prompt)
  return /\b(cricket|cricketprompt|cricketposter|cricketplayer|cricketfever|indiancricket|gullycricket|batsman|dhoni|dhooni|csk|ipl)\b/i.test(
    hay,
  )
}

function isPassportMenuPrompt(prompt: Prompt): boolean {
  const hay = promptSearchHaystack(prompt)
  return /\b(passport|passportphoto|passportprompt|visa\s*photo|id\s*photo)\b/i.test(hay)
}

function collectCategoryMenuItems(
  prompts: Prompt[],
  matcher: (prompt: Prompt) => boolean,
  fallback: PromptLibraryMenuItem[],
  maxItems = 6,
): PromptLibraryMenuItem[] {
  const items: PromptLibraryMenuItem[] = []
  const seen = new Set<string>()
  const seenLabels = new Set<string>()

  // Prioritize #PromptLibrary tagged matches first, then other matching Blogger posts
  const ordered = [
    ...prompts.filter((p) => hasPromptLibraryHashtag(p)),
    ...prompts.filter((p) => !hasPromptLibraryHashtag(p)),
  ]

  for (const prompt of ordered) {
    if (isPosterPrompt(prompt) || !matcher(prompt)) continue
    const slugKey = normalizePromptLibrarySlug(prompt.slug || prompt.parentId || prompt.id)
    if (!slugKey || seen.has(slugKey)) continue
    const label = formatPromptLibraryMenuLabel(prompt)
    const labelKey = label.toLowerCase()
    if (seenLabels.has(labelKey)) continue
    seen.add(slugKey)
    seenLabels.add(labelKey)
    items.push({
      id: prompt.parentId ?? prompt.id,
      slug: prompt.slug,
      label,
      href: `/prompt/${prompt.slug}`,
      image: prompt.image,
    })
    if (items.length >= maxItems) break
  }

  return items.length > 0 ? items : fallback
}

/**
 * Builds the deduplicated PromptLibrary submenu list from live `#PromptLibrary` posts,
 * falling back to known library entries while posts are still loading.
 */
export function buildPromptLibraryMenuItems(prompts: Prompt[]): PromptLibraryMenuItem[] {
  const items: PromptLibraryMenuItem[] = []
  const seen = new Set<string>()
  for (const prompt of prompts) {
    if (!hasPromptLibraryHashtag(prompt) || isPosterPrompt(prompt)) continue
    const slugKey = normalizePromptLibrarySlug(prompt.slug || prompt.parentId || prompt.id)
    if (!slugKey || seen.has(slugKey)) continue
    seen.add(slugKey)
    items.push({
      id: prompt.parentId ?? prompt.id,
      slug: prompt.slug,
      label: formatPromptLibraryMenuLabel(prompt),
      href: `/prompt/${prompt.slug}`,
      image: prompt.image,
    })
  }
  return items.length > 0 ? items : PROMPT_LIBRARY_FALLBACK_ITEMS
}

/**
 * Builds the 4-column category mega-menu for the top PromptLibrary dropdown:
 * 1) General Prompts (all existing PromptLibrary items)
 * 2) Cricket Prompts
 * 3) Political Prompts
 * 4) Passport Photo Prompts
 */
export function buildPromptLibraryCategories(prompts: Prompt[]): PromptLibraryCategory[] {
  const generalItems = buildPromptLibraryMenuItems(prompts)
  const cricketItems = [
    ...CRICKET_PINNED_ITEMS,
    ...collectCategoryMenuItems(prompts, isCricketMenuPrompt, CRICKET_FALLBACK_ITEMS, 5),
  ]
  const politicalItems = POLITICAL_MENU_ITEMS

  const livePassportItems = collectCategoryMenuItems(prompts, isPassportMenuPrompt, [], 6)
  const passportItems: PromptLibraryMenuItem[] =
    livePassportItems.length >= 2
      ? livePassportItems
      : livePassportItems.length === 1
        ? [
            ...livePassportItems,
            {
              id: 'tool-passport-photo-maker',
              slug: 'passport-photo-maker-tool',
              label: 'Passport Photo Maker Tool',
              href: '/passport-photo',
            },
          ]
        : PASSPORT_FALLBACK_ITEMS

  return [
    {
      id: 'general',
      title: 'General Prompts',
      viewAllHref: '/Globalsearch?filter=PromptLibrary',
      viewAllLabel: 'View all',
      items: generalItems,
    },
    {
      id: 'cricket',
      title: 'Cricket Prompts',
      viewAllHref: '/Globalsearch?q=cricket',
      viewAllLabel: 'View all',
      items: cricketItems,
    },
    {
      id: 'political',
      title: 'Political Prompts',
      viewAllHref: '/political-templates',
      viewAllLabel: 'View all',
      items: politicalItems,
    },
    {
      id: 'passport',
      title: 'Passport Photo Prompts',
      viewAllHref: '/Globalsearch?q=passport',
      viewAllLabel: 'View all',
      items: passportItems,
    },
  ]
}
