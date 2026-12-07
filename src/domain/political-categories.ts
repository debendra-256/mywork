import { promptTags, type Prompt } from './prompt'
import { defaultSideMenus, type SideMenuSection } from '../data/side-menus'

export interface PoliticalCategorySummary {
  key: string
  label: string
  count: number
}

interface PoliticalCategoryRule {
  key: string
  label: string
  /** Always shown in the sidebar expandable menu even if count is 0 while loading. */
  pinned?: boolean
  pattern: RegExp
}

/**
 * Ordered classification rules for Political Posters.
 * More specific occasions (Birthday, Tulsi Pujan, named festivals) are checked
 * before broad Events and Leadership fallbacks so each poster maps cleanly.
 */
const POLITICAL_CATEGORY_RULES: PoliticalCategoryRule[] = [
  {
    key: 'birthday',
    label: 'Birthday',
    pinned: true,
    pattern:
      /\b(birthday|birth\s*anniversary|happy\s*birthday|janmadin|janmdin|bday)\b|birthdaycelebration|birthdayspecial|birthdaywishes|politicalbirthday/i,
  },
  {
    key: 'tulsi-pujan',
    label: 'Tulsi Pujan',
    pinned: true,
    pattern: /\btulsi\s*pujan\b|tulsipujan|\btulsi\s*diwas\b|tulsidiwas/i,
  },
  {
    key: 'christmas-new-year',
    label: 'Christmas & New Year',
    pattern: /\b(christmas|xmas|merry\s*christmas|new\s*year)\b|happynewyear|\bnewyear\b/i,
  },
  {
    key: 'chhath-puja',
    label: 'Chhath Puja',
    pattern: /\bchhath\b|chhathpuja|chhathimaiya|chhathmahaparv|chhathghat/i,
  },
  {
    key: 'kartik-purnima',
    label: 'Kartik Purnima',
    pattern: /\bkartik\s*purnima\b|kartikpurnima|\bboita\b/i,
  },
  {
    key: 'diwali',
    label: 'Diwali',
    pattern: /\b(diwali|deepawali|deepavali)\b/i,
  },
  {
    key: 'holi',
    label: 'Holi',
    pattern: /\bholi\b|happyholi/i,
  },
  {
    key: 'navratri-durga-puja',
    label: 'Navratri & Durga Puja',
    pattern: /\b(navratri|durga\s*puja|durgapuja|garba|dandiya)\b/i,
  },
  {
    key: 'dussehra',
    label: 'Dussehra',
    pattern: /\b(dussehra|vijayadashami|dasara)\b/i,
  },
  {
    key: 'ganesh-chaturthi',
    label: 'Ganesh Chaturthi',
    pattern: /\b(ganesh\s*chaturthi|ganeshchaturthi|ganesh\s*puja|ganeshpuja)\b/i,
  },
  {
    key: 'janmashtami',
    label: 'Janmashtami',
    pattern: /\bjanmashtami\b/i,
  },
  {
    key: 'raksha-bandhan',
    label: 'Raksha Bandhan',
    pattern: /\b(raksha\s*bandhan|rakshabandhan|rakhi)\b/i,
  },
  {
    key: 'maha-shivaratri',
    label: 'Maha Shivaratri',
    pattern: /\b(maha\s*shivaratri|mahashivaratri|shivaratri|shivratri)\b/i,
  },
  {
    key: 'makar-sankranti',
    label: 'Makar Sankranti',
    pattern: /\b(makar\s*sankranti|makarsankranti|pongal|lohri)\b/i,
  },
  {
    key: 'ram-navami',
    label: 'Ram Navami',
    pattern: /\b(ram\s*navami|ramnavami)\b/i,
  },
  {
    key: 'rath-yatra',
    label: 'Rath Yatra',
    pattern: /\b(rath\s*yatra|rathyatra)\b/i,
  },
  {
    key: 'eid',
    label: 'Eid',
    pattern: /\b(eid|ramadan|ramzan)\b/i,
  },
  {
    key: 'baisakhi',
    label: 'Baisakhi',
    pattern: /\b(baisakhi|vaisakhi)\b/i,
  },
  {
    key: 'bhai-dooj',
    label: 'Bhai Dooj',
    pattern: /\b(bhai\s*dooj|bhaidooj)\b/i,
  },
  {
    key: 'karwa-chauth',
    label: 'Karwa Chauth',
    pattern: /\b(karwa\s*chauth|karwachauth)\b/i,
  },
  {
    key: 'events',
    label: 'Events',
    pinned: true,
    pattern:
      /\b(independence\s*day|independenceday|15th\s*august|15thaugust|15\s*august|republic\s*day|republicday|26th\s*january|26thjanuary|26\s*january|utkal\s*dibasa|utkaldibasa|utkal\s*divas|gandhi\s*jayanti|gandhijayanti|youth\s*day|girl\s*child\s*day|science\s*day|women'?s\s*day|water\s*day|health\s*day|earth\s*day|labour\s*day|environment\s*day|yoga\s*day|population\s*day|sports\s*day|teachers'?\s*day|mental\s*health\s*day|children'?s\s*day|aids\s*day|human\s*rights\s*day|jayanti|dibasa|divas|diwas|event|events)\b/i,
  },
  {
    key: 'festivals',
    label: 'Festivals',
    pattern: /\b(festival|festivals|festivalgreeting|festivalgreetings|festive)\b/i,
  },
]

const DEFAULT_FALLBACK_CATEGORY: { key: string; label: string } = {
  key: 'leadership',
  label: 'Leadership & Campaign',
}

/** Pinned sidebar display order for the user's primary Political Poster categories. */
const PINNED_ORDER = ['birthday', 'events', 'tulsi-pujan']

function normalizeText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeCompact(value: string): string {
  return normalizeText(value).replace(/\s+/g, '')
}

function matchesCustomEventSection(haystack: string, compactHaystack: string, menuSections: SideMenuSection[]): boolean {
  const eventSection = menuSections.find((section) => section.id === 'events')
  if (!eventSection) return false
  for (const item of eventSection.items) {
    const norm = normalizeText(item.name)
    const compact = normalizeCompact(item.name)
    if (norm.length >= 4 && haystack.includes(norm)) return true
    if (compact.length >= 4 && compactHaystack.includes(compact)) return true
  }
  return false
}

/**
 * Resolves the single primary category for a political poster prompt.
 * Both the sidebar counts and the filter results use this function so counts always match.
 */
export function classifyPoliticalPoster(
  prompt: Prompt,
  menuSections: SideMenuSection[] = defaultSideMenus
): { key: string; label: string } {
  const tags = promptTags(prompt)
  const rawHaystack = [
    prompt.title || '',
    prompt.category || '',
    ...(prompt.labels ?? []),
    ...(prompt.hashtags ?? []),
    ...tags,
  ].join(' ')
  const normalized = normalizeText(rawHaystack)
  const compact = normalizeCompact(rawHaystack)

  for (const rule of POLITICAL_CATEGORY_RULES) {
    if (rule.pattern.test(rawHaystack) || rule.pattern.test(normalized)) {
      return { key: rule.key, label: rule.label }
    }
    if (rule.key === 'events' && matchesCustomEventSection(normalized, compact, menuSections)) {
      return { key: rule.key, label: rule.label }
    }
  }

  return DEFAULT_FALLBACK_CATEGORY
}

/**
 * Aggregates all categories inside Political Posters with live counts.
 * Pinned categories (Birthday, Events, Tulsi Pujan) are always listed first in order,
 * followed by all other active political categories sorted by count descending.
 */
export function collectPoliticalCategories(
  politicalPrompts: Prompt[],
  menuSections: SideMenuSection[] = defaultSideMenus
): PoliticalCategorySummary[] {
  const counts = new Map<string, PoliticalCategorySummary>()

  // Always seed the pinned categories so they remain visible in the expandable menu
  for (const key of PINNED_ORDER) {
    const rule = POLITICAL_CATEGORY_RULES.find((r) => r.key === key)
    if (rule) {
      counts.set(rule.key, { key: rule.key, label: rule.label, count: 0 })
    }
  }

  for (const prompt of politicalPrompts) {
    const cat = classifyPoliticalPoster(prompt, menuSections)
    const existing = counts.get(cat.key)
    if (existing) {
      existing.count += 1
    } else {
      counts.set(cat.key, { key: cat.key, label: cat.label, count: 1 })
    }
  }

  const pinnedRank = new Map(PINNED_ORDER.map((key, index) => [key, index]))

  return [...counts.values()]
    .filter((entry) => pinnedRank.has(entry.key) || entry.count > 0)
    .sort((a, b) => {
      const aPinned = pinnedRank.get(a.key)
      const bPinned = pinnedRank.get(b.key)
      if (aPinned !== undefined && bPinned !== undefined) return aPinned - bPinned
      if (aPinned !== undefined) return -1
      if (bPinned !== undefined) return 1
      return b.count - a.count || a.label.localeCompare(b.label)
    })
}

export const POLITICAL_FILTER_PREFIX = 'political:'
export const POLITICAL_ALL_FILTER = 'political:all'
export const DAILY_VIRAL_FILTER = 'daily-viral'

export function politicalCategoryFilterKey(categoryKey: string): string {
  return `${POLITICAL_FILTER_PREFIX}${categoryKey}`
}

export function parsePoliticalCategoryFilter(active: string): string | null {
  const norm = active.trim().toLowerCase()
  if (!norm.startsWith(POLITICAL_FILTER_PREFIX)) return null
  return norm.slice(POLITICAL_FILTER_PREFIX.length) || null
}

export function getPoliticalCategoryLabel(
  categoryKey: string,
  categories?: PoliticalCategorySummary[]
): string {
  if (categoryKey === 'all') return 'Political Posters'
  const fromList = categories?.find((item) => item.key === categoryKey)
  if (fromList) return fromList.label
  const fromRule = POLITICAL_CATEGORY_RULES.find((item) => item.key === categoryKey)
  if (fromRule) return fromRule.label
  if (categoryKey === DEFAULT_FALLBACK_CATEGORY.key) return DEFAULT_FALLBACK_CATEGORY.label
  return categoryKey
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ')
}
