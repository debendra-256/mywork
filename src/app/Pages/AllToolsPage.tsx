import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronRight,
  Crop,
  FileText,
  Image,
  Layers,
  LayoutGrid,
  MessageCircle,
  Search,
  Sparkles,
  Video,
  X,
  Youtube,
} from 'lucide-react'
import { SeoHead } from '../../seo/SeoHead'
import { ToolGlyph } from '../../config/toolIcons'
import type { ToolDefinition } from '../../config/ToolsConfig'
import { useTools } from '../../config/toolSettings'
import './AllToolsPage.css'

interface AllToolsPageProps {
  header: ReactNode
  footer: ReactNode
}

type ToolCategoryId = 'all' | 'image' | 'video' | 'pdf' | 'creative' | 'other'
type IconTone =
  | 'blue'
  | 'amber'
  | 'rose'
  | 'green'
  | 'sky'
  | 'purple'
  | 'violet'
  | 'orange'
  | 'pink'
  | 'cyan'
  | 'red'
  | 'indigo'

interface ToolDisplayMeta {
  shortTitle?: string
  description: string
  categories: Exclude<ToolCategoryId, 'all'>[]
  tone: IconTone
  badge?: { label: string; kind: 'premium' | 'new' }
  overrideIcon?: 'crop' | 'youtube' | 'message' | 'image'
}

const TOOL_META: Record<string, ToolDisplayMeta> = {
  'resume-builder': {
    description: 'Create professional resume',
    categories: ['pdf', 'creative'],
    tone: 'blue',
  },
  'certificate-generator': {
    description: 'Create custom certificates',
    categories: ['creative', 'image'],
    tone: 'amber',
  },
  'cricket-scorecard': {
    shortTitle: 'Cricket Clash – Scorecard',
    description: 'Live & custom scorecard',
    categories: ['creative', 'image'],
    tone: 'rose',
    badge: { label: 'Premium', kind: 'premium' },
  },
  'unlock-pdf': {
    description: 'Remove PDF restrictions',
    categories: ['pdf'],
    tone: 'green',
  },
  'screen-recorder': {
    description: 'Record your screen easily',
    categories: ['video'],
    tone: 'sky',
  },
  'qr-code': {
    description: 'Create QR codes instantly',
    categories: ['other', 'creative'],
    tone: 'purple',
  },
  collage: {
    description: 'Edit photos and videos online',
    categories: ['image', 'video', 'creative'],
    tone: 'violet',
  },
  'compress-image': {
    description: 'Reduce image size for web',
    categories: ['image'],
    tone: 'orange',
    overrideIcon: 'image',
  },
  'image-resizer': {
    description: 'Resize images in any size',
    categories: ['image'],
    tone: 'pink',
    overrideIcon: 'crop',
  },
  'image-converter': {
    description: 'Convert images to other formats',
    categories: ['image'],
    tone: 'green',
  },
  'image-cropper': {
    description: 'Crop images to any ratio',
    categories: ['image'],
    tone: 'cyan',
    overrideIcon: 'crop',
  },
  shorts: {
    description: 'Convert long videos to shorts',
    categories: ['video'],
    tone: 'red',
    badge: { label: 'New', kind: 'new' },
    overrideIcon: 'youtube',
  },
  'blur-video': {
    description: 'Blur faces, plates & areas in video',
    categories: ['video'],
    tone: 'green',
    badge: { label: 'New', kind: 'new' },
  },
  poster: {
    description: 'Design posters with AI',
    categories: ['creative', 'image'],
    tone: 'indigo',
    overrideIcon: 'image',
  },
  fakechat: {
    description: 'Create realistic chat screenshots',
    categories: ['creative', 'other'],
    tone: 'sky',
    overrideIcon: 'message',
  },
  'get-emoji': {
    shortTitle: 'GetEmoji – Copy & Paste',
    description: 'Find and copy emojis easily',
    categories: ['other'],
    tone: 'pink',
  },
  'emoji-text': {
    description: 'Create stylish emoji text',
    categories: ['creative', 'other'],
    tone: 'green',
  },
  'remove-object': {
    description: 'Erase unwanted objects',
    categories: ['image'],
    tone: 'sky',
  },
  'watermark-remover': {
    description: 'Remove watermarks from images',
    categories: ['image', 'video'],
    tone: 'purple',
  },
  mindcloud: {
    description: 'Create mind maps easily',
    categories: ['creative', 'other'],
    tone: 'cyan',
  },
  'prompt-generator': {
    description: 'Generate creative AI prompts',
    categories: ['creative', 'other'],
    tone: 'amber',
  },
  'passport-photo': {
    description: 'Create passport size photos',
    categories: ['image'],
    tone: 'rose',
  },
  'video-downloader': {
    description: 'Save online videos fast',
    categories: ['video'],
    tone: 'sky',
  },
}

const CATEGORY_TABS: { id: ToolCategoryId; label: string }[] = [
  { id: 'all', label: 'All Tools' },
  { id: 'image', label: 'Image Tools' },
  { id: 'video', label: 'Video Tools' },
  { id: 'pdf', label: 'PDF Tools' },
  { id: 'creative', label: 'Creative Tools' },
  { id: 'other', label: 'Other Tools' },
]

function normalizeCategoryParam(value: string | null): ToolCategoryId {
  if (!value) return 'all'
  const clean = value.trim().toLowerCase()
  if (clean === 'image' || clean === 'images' || clean === 'editing') return 'image'
  if (clean === 'video' || clean === 'videos') return 'video'
  if (clean === 'pdf') return 'pdf'
  if (clean === 'creative' || clean === 'generators') return 'creative'
  if (clean === 'other' || clean === 'utilities') return 'other'
  return 'all'
}

function getMeta(tool: ToolDefinition): ToolDisplayMeta {
  return (
    TOOL_META[tool.id] ?? {
      description: tool.menu?.label || 'Fast online creative tool',
      categories: ['other'],
      tone: 'indigo',
    }
  )
}

export default function AllToolsPage({ header, footer }: AllToolsPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { utility, libraryMenu, feature } = useTools()
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [activeCategory, setActiveCategory] = useState<ToolCategoryId>(() =>
    normalizeCategoryParam(new URLSearchParams(window.location.search).get('category'))
  )

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const q = params.get('q')
    const cat = params.get('category')
    if (q !== null) setSearch(q)
    if (cat !== null) setActiveCategory(normalizeCategoryParam(cat))
  }, [location.search])

  const allTools = useMemo(() => {
    const seen = new Set<string>()
    const list: ToolDefinition[] = []
    for (const tool of [...utility, ...libraryMenu, ...feature]) {
      if (!tool || tool.enabled === false || seen.has(tool.id)) continue
      seen.add(tool.id)
      list.push(tool)
    }
    return list
  }, [utility, libraryMenu, feature])

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allTools.filter((tool) => {
      const meta = getMeta(tool)
      if (activeCategory !== 'all' && !meta.categories.includes(activeCategory)) {
        return false
      }
      if (!q) return true
      const haystack = `${tool.title} ${meta.shortTitle ?? ''} ${meta.description} ${tool.id} ${meta.categories.join(' ')}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [allTools, activeCategory, search])

  const openTool = (tool: ToolDefinition) => {
    if (tool.placement === 'utility') {
      try {
        window.sessionStorage.setItem('imgmojo:open-utility', tool.id)
      } catch {
        // Fallback when sessionStorage is unavailable
      }
      navigate('/')
      return
    }
    if (tool.href && /^https?:/i.test(tool.href)) {
      window.open(tool.href, '_blank', 'noopener,noreferrer')
      return
    }
    if (tool.href) {
      navigate(tool.href)
    }
  }

  return (
    <div className="detail-shell alltools-shell">
      <SeoHead pageKey="all-tools" />
      {header}

      <main className="alltools-main">
        <section className="alltools-panel" aria-label="All Creative Tools">
          {/* Header: Icon + Title + Search Input */}
          <div className="alltools-header">
            <div className="alltools-title-wrap">
              <span className="alltools-logo-box" aria-hidden="true">
                <LayoutGrid size={25} strokeWidth={2.2} />
              </span>
              <div className="alltools-title-copy">
                <h1>All Creative Tools</h1>
                <p>
                  A complete collection of useful tools for images, videos, PDF, creativity and
                  more.
                </p>
              </div>
            </div>

            <div className="alltools-search-box" role="search">
              <Search size={17} className="alltools-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tools (e.g. Compress, QR, Poster...)"
                aria-label="Search creative tools"
              />
              {search && (
                <button
                  type="button"
                  className="alltools-search-clear"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="alltools-tabs" role="tablist" aria-label="Filter tools by category">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`alltools-tab alltools-tab-${tab.id} ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory(tab.id)}
                >
                  <span className="alltools-tab-icon" aria-hidden="true">
                    {tab.id === 'all' && <LayoutGrid size={15} />}
                    {tab.id === 'image' && <Image size={15} />}
                    {tab.id === 'video' && <Video size={15} />}
                    {tab.id === 'pdf' && <FileText size={15} />}
                    {tab.id === 'creative' && <Sparkles size={15} />}
                    {tab.id === 'other' && <Layers size={15} />}
                  </span>
                  <span>
                    {tab.id === 'all' ? `${tab.label} (${allTools.length})` : tab.label}
                  </span>
                </button>
              )
            })}
          </div>

          {/* 5-Column Tool Cards Grid */}
          {filteredTools.length > 0 ? (
            <div className="alltools-grid">
              {filteredTools.map((tool) => {
                const meta = getMeta(tool)
                const title = meta.shortTitle || tool.title
                return (
                  <button
                    key={tool.id}
                    type="button"
                    className="alltools-card"
                    onClick={() => openTool(tool)}
                    title={tool.title}
                  >
                    {meta.badge && (
                      <span
                        className={`alltools-card-badge is-${meta.badge.kind}`}
                        aria-label={meta.badge.label}
                      >
                        {meta.badge.label}
                      </span>
                    )}

                    <span className={`alltools-card-icon tone-${meta.tone}`} aria-hidden="true">
                      {meta.overrideIcon === 'crop' ? (
                        <Crop size={19} />
                      ) : meta.overrideIcon === 'youtube' ? (
                        <Youtube size={19} />
                      ) : meta.overrideIcon === 'message' ? (
                        <MessageCircle size={19} />
                      ) : meta.overrideIcon === 'image' ? (
                        <Image size={19} />
                      ) : (
                        <ToolGlyph icon={tool.icon} size={19} />
                      )}
                    </span>

                    <span className="alltools-card-copy">
                      <strong>{title}</strong>
                      <small>{meta.description}</small>
                    </span>

                    <ChevronRight size={15} className="alltools-card-arrow" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="alltools-empty">
              <Sparkles size={24} />
              <h2>No matching tools found</h2>
              <p>Try searching another keyword like Compress, QR, PDF, or Poster.</p>
              <button
                type="button"
                className="alltools-reset-btn"
                onClick={() => {
                  setSearch('')
                  setActiveCategory('all')
                }}
              >
                Show all tools
              </button>
            </div>
          )}
        </section>
      </main>

      {footer}
    </div>
  )
}
