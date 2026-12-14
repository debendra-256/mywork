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

const PROMPT_LIBRARY_MENU_LABELS: Record<string, string> = {
  'world-tour-dynamic-travel-photography': 'Travel Photo',
  'dynamic-saree-photoshoot': 'Saree Photo',
  'dynamic-whatsapp-sticker-generator': 'WhatsApp Sticker',
  'political-leader-portrait': 'Political Leader',
  '1980s-retro-photo-prompts-for-gemini': '1980s Retro Photo',
  'passport-style-photo-prompt-for-gemini': 'Passport Photo',
  'national-youth-day': 'Festival & Event Poster',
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
    label: 'Political Leader',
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
    label: 'Passport Photo',
    href: '/prompt/passport-style-photo-prompt-for-gemini.html',
  },
  {
    id: 'fallback-festival-poster',
    slug: 'national-youth-day.html',
    label: 'Festival & Event Poster',
    href: '/prompt/national-youth-day.html',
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
}

export function formatPromptLibraryMenuLabel(prompt: Pick<Prompt, 'slug' | 'title'>): string {
  const slugKey = normalizePromptLibrarySlug(prompt.slug || '')
  if (PROMPT_LIBRARY_MENU_LABELS[slugKey]) return PROMPT_LIBRARY_MENU_LABELS[slugKey]

  const raw = (prompt.title || '').replace(/\s+/g, ' ').trim()
  if (!raw) return 'Prompt Library'

  const cleaned = raw
    .replace(/\s+for\s+gemini\s*(?:&|and)?\s*chatgpt\b/gi, '')
    .replace(/^world\s+tour\s*[–—-]\s*/i, '')
    .replace(/^(?:dynamic|all-in-one)\s+/i, '')
    .replace(/\s+(?:prompts?|generator|design)\s*$/i, '')
    .trim()

  return toDisplayTitleCase(cleaned || raw)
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
