import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { hasBloggerAuthorization, isValidAdminSession } from '../api/admin-auth.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')

const validPlacements = new Set(['library', 'utility', 'admin', 'feature'])
const validIcons = new Set([
  'images', 'youtube', 'image-plus', 'video', 'qr-code', 'download', 'scan', 'layers',
  'message', 'network', 'eraser', 'droplets', 'sparkles', 'wand', 'bot', 'monitor-play', 'zap',
  'instagram', 'smile', 'palette', 'panel-left', 'id-card', 'file-archive', 'lock-open', 'award',
])
const idPattern = /^[a-z0-9][a-z0-9-]{1,47}$/

function resolveToolsJsonPath(env = process.env) {
  if (env.TOOLS_JSON_FILE) return path.resolve(env.TOOLS_JSON_FILE)
  return path.join(ROOT_DIR, 'src', 'config', 'tools.json')
}

function parseBody(raw) {
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return {}
    }
  }
  return raw && typeof raw === 'object' ? raw : {}
}

export function normalizeToolsJsonFile(input) {
  const source = input && typeof input === 'object' ? input : {}
  if (!Array.isArray(source.tools)) {
    throw new Error('tools.json payload must include a "tools" array.')
  }

  const tools = []
  const seenToolIds = new Set()
  for (const item of source.tools) {
    const id = String(item?.id ?? '').trim()
    const title = String(item?.title ?? '').trim()
    const placement = String(item?.placement ?? '').trim()
    const icon = String(item?.icon ?? '').trim()

    if (!idPattern.test(id)) throw new Error(`Tool ID "${id}" must use lowercase letters, numbers or dashes.`)
    if (seenToolIds.has(id)) throw new Error(`Duplicate tool ID "${id}".`)
    if (!title || title.length > 80) throw new Error(`Tool "${id}" must have a title between 1 and 80 characters.`)
    if (!validPlacements.has(placement)) throw new Error(`Tool "${id}" has unsupported placement "${placement}".`)
    if (!validIcons.has(icon)) throw new Error(`Tool "${id}" has unsupported icon "${icon}".`)

    const entry = { id, title, placement }
    if (typeof item?.path === 'string' && item.path.trim()) entry.path = item.path.trim()
    if (typeof item?.href === 'string' && item.href.trim()) entry.href = item.href.trim()
    entry.icon = icon
    if (item?.overlay === true) entry.overlay = true
    if (item?.editorFonts === true) entry.editorFonts = true
    if (item?.external === true) entry.external = true
    entry.enabled = item?.enabled !== false

    if (item?.menu && typeof item.menu === 'object') {
      const heading = String(item.menu.heading ?? '').trim()
      const mark = String(item.menu.mark ?? '').trim()
      const label = String(item.menu.label ?? '').trim()
      if (heading && mark && label) {
        entry.menu = { heading, mark, label }
      }
    }

    seenToolIds.add(id)
    tools.push(entry)
  }

  const customTools = []
  const seenCustomIds = new Set()
  if (Array.isArray(source.customTools)) {
    for (const item of source.customTools) {
      const id = String(item?.id ?? '').trim()
      const title = String(item?.title ?? '').trim()
      const href = String(item?.href ?? '').trim()
      const icon = String(item?.icon ?? '').trim()

      if (!idPattern.test(id)) throw new Error('Each custom tool needs a lowercase ID.')
      if (!title || title.length > 60) throw new Error('Custom tool titles must be 1–60 characters.')
      if (!/^https?:\/\/\S+$/i.test(href) && !/^\/[^/]/.test(href)) {
        throw new Error('Custom tool links must be an http(s) URL or an app path starting with "/".')
      }
      if (!validIcons.has(icon)) throw new Error('Choose a supported icon for each custom tool.')
      if (seenCustomIds.has(id) || seenToolIds.has(id)) {
        throw new Error(`Two tools share the ID "${id}".`)
      }

      seenCustomIds.add(id)
      customTools.push({ id, title, href, icon, enabled: item?.enabled !== false })
    }
  }
  if (customTools.length > 40) throw new Error('Manage up to 40 custom tools.')

  return { version: 1, tools, customTools }
}

export async function readToolsJsonFile(env = process.env) {
  const target = resolveToolsJsonPath(env)
  const raw = await readFile(target, 'utf8')
  return normalizeToolsJsonFile(JSON.parse(raw))
}

export async function writeToolsJsonFile(data, env = process.env) {
  const target = resolveToolsJsonPath(env)
  const normalized = normalizeToolsJsonFile(data)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, `${JSON.stringify(normalized, null, 2)}\n`, 'utf8')
  return normalized
}

export default async function toolsJsonWriterHandler(request, response, env = process.env) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method === 'GET') {
    try {
      const current = await readToolsJsonFile(env)
      return response.status(200).json(current)
    } catch (error) {
      return response.status(500).json({
        error: error instanceof Error ? error.message : 'Could not read src/config/tools.json.',
      })
    }
  }

  if (request.method === 'PUT') {
    if (!isValidAdminSession(request, env) && !(await hasBloggerAuthorization(request))) {
      return response.status(401).json({ error: 'Admin sign-in is required to update tools.json.' })
    }
    try {
      const body = parseBody(request.body)
      let payload = body
      if (typeof body.toolId === 'string' && typeof body.enabled === 'boolean' && !Array.isArray(body.tools)) {
        const current = await readToolsJsonFile(env)
        payload = {
          ...current,
          tools: current.tools.map((tool) => (tool.id === body.toolId ? { ...tool, enabled: body.enabled } : tool)),
        }
      }
      const saved = await writeToolsJsonFile(payload, env)
      return response.status(200).json(saved)
    } catch (error) {
      return response.status(400).json({
        error: error instanceof Error ? error.message : 'Could not write src/config/tools.json.',
      })
    }
  }

  response.setHeader('Allow', 'GET, PUT')
  return response.status(405).json({ error: 'Method not allowed.' })
}
