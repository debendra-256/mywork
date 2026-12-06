import { useSyncExternalStore } from 'react'
import trendingTodayJson from '../config/trending-today.json'
import { getBloggerAccessTokenIfAvailable } from './blogger-auth'

export interface TrendingTodayItemSnapshot {
  id: string
  title: string
  image: string
  slug: string
}

export interface TrendingTodaySettings {
  version: 1
  postIds: string[]
  customItems: TrendingTodayItemSnapshot[]
  hashtag: string
}

export function normalizeTrendingTodaySettings(input: unknown): TrendingTodaySettings {
  const source = input && typeof input === 'object' ? (input as Partial<TrendingTodaySettings>) : {}
  const postIds = Array.isArray(source.postIds)
    ? source.postIds.map((id) => String(id ?? '').trim()).filter(Boolean).slice(0, 24)
    : []
  const customItems = Array.isArray(source.customItems)
    ? source.customItems
        .map((item) => ({
          id: String(item?.id ?? '').trim(),
          title: String(item?.title ?? '').trim().slice(0, 140),
          image: String(item?.image ?? '').trim(),
          slug: String(item?.slug ?? '').trim(),
        }))
        .filter((item) => Boolean(item.id && item.image))
        .slice(0, 24)
    : []
  const hashtag = String(source.hashtag ?? 'Political').trim().slice(0, 60) || 'Political'
  return { version: 1, postIds, customItems, hashtag }
}

let currentSettings: TrendingTodaySettings = normalizeTrendingTodaySettings(trendingTodayJson)
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

function commit(next: TrendingTodaySettings) {
  currentSettings = next
  notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSettings = () => currentSettings

// Sync in-memory state immediately if src/config/trending-today.json is updated on disk during Vite dev.
if (import.meta.hot) {
  import.meta.hot.accept('../config/trending-today.json', (updated) => {
    if (updated?.default) {
      commit(normalizeTrendingTodaySettings(updated.default))
    }
  })
}

export function ensureTrendingTodaySettings() {
  return Promise.resolve()
}

export function useTrendingTodaySettings(): TrendingTodaySettings {
  return useSyncExternalStore(subscribe, getSettings, getSettings)
}

/** Writes Trending Today settings directly to src/config/trending-today.json via Vite's local JSON writer. */
export async function saveTrendingTodaySettings(next: TrendingTodaySettings): Promise<TrendingTodaySettings> {
  const previous = currentSettings
  const normalized = normalizeTrendingTodaySettings(next)
  commit(normalized)
  try {
    const token = getBloggerAccessTokenIfAvailable()
    const response = await fetch('/__trending-today-json-writer', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(normalized),
    })
    const contentType = response.headers.get('content-type') ?? ''
    if (!contentType.includes('application/json')) {
      throw new Error(
        'JSON file writer is only available during local development (npm run dev). Update Trending Today locally to write src/config/trending-today.json, then deploy.',
      )
    }
    const result = (await response.json().catch(() => ({}))) as TrendingTodaySettings & { error?: string }
    if (!response.ok) {
      throw new Error(result.error || `Could not write src/config/trending-today.json (${response.status}).`)
    }
    const saved = normalizeTrendingTodaySettings(result)
    commit(saved)
    return saved
  } catch (error) {
    commit(previous)
    throw error
  }
}
