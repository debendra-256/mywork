import { useMemo, useSyncExternalStore } from 'react'
import { getBloggerAccessTokenIfAvailable } from '../data/blogger-auth'
import {
  attachToolLoaders,
  initialToolsJson,
  toolLoaders,
  type CustomToolJsonEntry,
  type ToolDefinition,
  type ToolIcon,
  type ToolJsonEntry,
  type ToolPlacement,
  type ToolsJsonFile,
} from './ToolsConfig'

export type CustomTool = CustomToolJsonEntry
export type ToolSettings = ToolsJsonFile

export interface EffectiveTools {
  all: ToolDefinition[]
  enabled: ToolDefinition[]
  utility: ToolDefinition[]
  admin: ToolDefinition[]
  pages: ToolDefinition[]
  libraryMenu: ToolDefinition[]
  feature: ToolDefinition[]
}

const toolIcons: readonly ToolIcon[] = [
  'images', 'youtube', 'image-plus', 'video', 'qr-code', 'download', 'scan', 'layers',
  'message', 'network', 'eraser', 'droplets', 'sparkles', 'wand', 'bot', 'monitor-play', 'zap',
  'instagram', 'smile', 'palette', 'panel-left', 'id-card', 'file-archive', 'lock-open', 'award',
]
const validPlacements: readonly ToolPlacement[] = ['library', 'utility', 'admin', 'feature']
const idPattern = /^[a-z0-9][a-z0-9-]{1,47}$/

function isToolIcon(value: unknown): value is ToolIcon {
  return typeof value === 'string' && (toolIcons as readonly string[]).includes(value)
}

function isToolPlacement(value: unknown): value is ToolPlacement {
  return typeof value === 'string' && (validPlacements as readonly string[]).includes(value)
}

export function normalizeToolSettings(input: unknown): ToolSettings {
  const source = input && typeof input === 'object' ? (input as Partial<ToolsJsonFile>) : {}
  const rawTools = Array.isArray(source.tools) ? source.tools : initialToolsJson.tools
  const tools: ToolJsonEntry[] = []
  const seenToolIds = new Set<string>()

  for (const item of rawTools) {
    const id = typeof item?.id === 'string' ? item.id.trim() : ''
    const title = typeof item?.title === 'string' ? item.title.trim() : ''
    if (!idPattern.test(id) || seenToolIds.has(id) || !title) continue
    const placement: ToolPlacement = isToolPlacement(item?.placement) ? item.placement : 'library'
    const icon: ToolIcon = isToolIcon(item?.icon) ? item.icon : 'images'

    const entry: ToolJsonEntry = {
      id,
      title: title.slice(0, 80),
      placement,
      icon,
      enabled: item?.enabled !== false,
    }
    if (typeof item?.path === 'string' && item.path.trim()) entry.path = item.path.trim()
    if (typeof item?.href === 'string' && item.href.trim()) entry.href = item.href.trim()
    if (item?.overlay === true) entry.overlay = true
    if (item?.editorFonts === true) entry.editorFonts = true
    if (item?.external === true) entry.external = true
    if (item?.menu && typeof item.menu === 'object') {
      const heading = typeof item.menu.heading === 'string' ? item.menu.heading.trim() : ''
      const mark = typeof item.menu.mark === 'string' ? item.menu.mark.trim() : ''
      const label = typeof item.menu.label === 'string' ? item.menu.label.trim() : ''
      if (heading && mark && label) entry.menu = { heading, mark, label }
    }

    seenToolIds.add(id)
    tools.push(entry)
  }

  const customTools: CustomTool[] = []
  const seenCustomIds = new Set<string>()
  if (Array.isArray(source.customTools)) {
    for (const item of source.customTools) {
      const id = typeof item?.id === 'string' ? item.id.trim() : ''
      const title = typeof item?.title === 'string' ? item.title.trim() : ''
      const href = typeof item?.href === 'string' ? item.href.trim() : ''
      if (!idPattern.test(id) || !title || title.length > 60) continue
      if (!/^https?:\/\/\S+$/i.test(href) && !/^\/[^/]/.test(href)) continue
      if (seenCustomIds.has(id) || seenToolIds.has(id)) continue
      seenCustomIds.add(id)
      customTools.push({
        id,
        title: title.slice(0, 60),
        href,
        icon: isToolIcon(item?.icon) ? item.icon : 'images',
        enabled: item?.enabled !== false,
      })
    }
  }

  return {
    version: 1,
    tools: tools.length ? tools : initialToolsJson.tools,
    customTools: customTools.slice(0, 40),
  }
}

let settings: ToolSettings = normalizeToolSettings(initialToolsJson)
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

function commit(next: ToolSettings) {
  settings = next
  notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSettings = () => settings
const getStatus = () => 'ready' as const

// Sync in-memory state immediately if src/config/tools.json is updated on disk during Vite dev.
if (import.meta.hot) {
  import.meta.hot.accept('./tools.json', (updated) => {
    if (updated?.default) {
      commit(normalizeToolSettings(updated.default))
    }
  })
}

export function ensureToolSettings() {
  return Promise.resolve()
}

export function useToolSettings(): ToolSettings {
  return useSyncExternalStore(subscribe, getSettings, getSettings)
}

export function useToolSettingsStatus(): 'idle' | 'loading' | 'ready' | 'error' {
  return useSyncExternalStore(subscribe, getStatus, getStatus)
}

export function mergeToolSettings(current: ToolSettings): EffectiveTools {
  const bundled: ToolDefinition[] = attachToolLoaders(current.tools)
  const custom: ToolDefinition[] = current.customTools.map((tool) => ({
    id: tool.id,
    title: tool.title,
    placement: 'library',
    icon: tool.icon,
    href: tool.href,
    external: true,
    enabled: tool.enabled,
  }))
  const all = [...bundled, ...custom]
  const enabled = all.filter((tool) => tool.enabled !== false && (typeof tool.load === 'function' || Boolean(tool.href)))
  return {
    all,
    enabled,
    utility: enabled.filter((tool) => tool.placement === 'utility'),
    admin: enabled.filter((tool) => tool.placement === 'admin'),
    pages: enabled.filter(
      (tool) => (tool.placement === 'library' || tool.placement === 'feature') && Boolean(tool.path) && typeof tool.load === 'function',
    ),
    libraryMenu: all.filter((tool) => tool.placement === 'library' && tool.enabled !== false),
    feature: enabled.filter((tool) => tool.placement === 'feature'),
  }
}

export function useTools(): EffectiveTools {
  const current = useToolSettings()
  return useMemo(() => mergeToolSettings(current), [current])
}

/** Default enabled state for bundled tools when resetting toggles. */
export function defaultEnabledForTool(id: string): boolean {
  return Boolean(toolLoaders[id])
}

/** Optimistic in-memory apply; saveToolSettings() writes directly to src/config/tools.json. */
export function applyToolSettings(next: ToolSettings) {
  commit(normalizeToolSettings(next))
}

/** Writes the full tools configuration directly to src/config/tools.json via Vite's local JSON writer. */
export async function saveToolSettings(next: ToolSettings): Promise<ToolSettings> {
  const token = getBloggerAccessTokenIfAvailable()
  const payload = normalizeToolSettings(next)
  const response = await fetch('/__tools-json-writer', {
    method: 'PUT',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  })
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    throw new Error('JSON file writer is only available during local development (npm run dev). Toggle locally to update src/config/tools.json, then deploy.')
  }
  const result = (await response.json().catch(() => ({}))) as ToolSettings & { error?: string }
  if (!response.ok) {
    throw new Error(result.error || `Could not write src/config/tools.json (${response.status}).`)
  }
  const saved = normalizeToolSettings(result)
  commit(saved)
  return saved
}

export const bundledToolIds = new Set(initialToolsJson.tools.map((tool) => tool.id))
