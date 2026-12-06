import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { hasBloggerAuthorization, isValidAdminSession } from '../api/admin-auth.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')

function resolveTrendingTodayJsonPath(env = process.env) {
  if (env.TRENDING_TODAY_JSON_FILE) return path.resolve(env.TRENDING_TODAY_JSON_FILE)
  return path.join(ROOT_DIR, 'src', 'config', 'trending-today.json')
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

export function normalizeTrendingTodayJson(input) {
  const source = input && typeof input === 'object' ? input : {}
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

export async function readTrendingTodayJsonFile(env = process.env) {
  const target = resolveTrendingTodayJsonPath(env)
  const raw = await readFile(target, 'utf8')
  return normalizeTrendingTodayJson(JSON.parse(raw))
}

export async function writeTrendingTodayJsonFile(data, env = process.env) {
  const target = resolveTrendingTodayJsonPath(env)
  const normalized = normalizeTrendingTodayJson(data)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, `${JSON.stringify(normalized, null, 2)}\n`, 'utf8')
  return normalized
}

export default async function trendingTodayJsonWriterHandler(request, response, env = process.env) {
  response.setHeader('Cache-Control', 'no-store')

  if (request.method === 'GET') {
    try {
      const current = await readTrendingTodayJsonFile(env)
      return response.status(200).json(current)
    } catch (error) {
      return response.status(500).json({
        error: error instanceof Error ? error.message : 'Could not read src/config/trending-today.json.',
      })
    }
  }

  if (request.method === 'PUT') {
    if (!isValidAdminSession(request, env) && !(await hasBloggerAuthorization(request))) {
      return response.status(401).json({ error: 'Admin sign-in is required to update trending-today.json.' })
    }
    try {
      const body = parseBody(request.body)
      const saved = await writeTrendingTodayJsonFile(body, env)
      return response.status(200).json(saved)
    } catch (error) {
      return response.status(400).json({
        error: error instanceof Error ? error.message : 'Could not write src/config/trending-today.json.',
      })
    }
  }

  response.setHeader('Allow', 'GET, PUT')
  return response.status(405).json({ error: 'Method not allowed.' })
}
