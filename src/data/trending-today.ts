import { useSyncExternalStore } from 'react'
import trendingTodayJson from '../config/trending-today.json'

export const TRENDING_TODAY_CONFIG_PATH = 'src/config/trending-today.json'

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
  toolIds: string[]
}

export const DEFAULT_TRENDING_TOOL_IDS = [
  'screen-recorder',
  'fakechat',
  'collage',
] as const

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
  const toolIds = Array.isArray(source.toolIds)
    ? source.toolIds.map((id) => String(id ?? '').trim()).filter(Boolean).slice(0, 12)
    : [...DEFAULT_TRENDING_TOOL_IDS]
  return { version: 1, postIds, customItems, hashtag, toolIds }
}

let currentSettings: TrendingTodaySettings = normalizeTrendingTodaySettings(trendingTodayJson)
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSettings = () => currentSettings

if (import.meta.hot) {
  import.meta.hot.accept('../config/trending-today.json', (updated) => {
    if (updated?.default) {
      currentSettings = normalizeTrendingTodaySettings(updated.default)
      listeners.forEach((listener) => listener())
    }
  })
}

export function useTrendingTodaySettings(): TrendingTodaySettings {
  return useSyncExternalStore(subscribe, getSettings, getSettings)
}
