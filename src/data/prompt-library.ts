import { useEffect, useSyncExternalStore } from 'react'
import { getBloggerAccessTokenIfAvailable } from './blogger-auth'
import { type Prompt } from '../domain/prompt'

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
