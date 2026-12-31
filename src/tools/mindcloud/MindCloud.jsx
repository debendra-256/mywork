import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlignLeft,
  ArrowRight,
  Bold,
  Download,
  Edit3,
  Italic,
  Layers,
  LayoutGrid,
  Maximize2,
  Network,
  Plus,
  Redo2,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Type,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import {
  ARROW_DIRECTIONS,
  ARROW_ROUTES,
  ARROW_STYLES,
  DEFAULT_COMPARISON_TABLE,
  DEFAULT_THEME,
  DIAGRAM_TYPES,
  FONT_FAMILIES,
  NODE_COLORS,
  NODE_SHAPES,
  STORAGE_KEY,
  TEMPLATES,
  TEXT_COLOR_SWATCHES,
  THEMES,
  cloneTable,
  createBlankDoc,
  freshTemplateDoc,
  getTheme,
} from './mindcloudData'
import {
  FONT_STACK,
  boundsOf,
  boundsOfComparison,
  buildComparisonLayout,
  buildExportSvg,
  buildLayout,
  clamp,
  computeEdgeGeometry,
  nodeShapeSvgPath,
  resolveNodeStyle,
  wrapText,
} from './mindcloudLayout'
import './MindCloud.css'

let idSeed = 0
function createId(prefix = 'm') {
  idSeed += 1
  return `${prefix}${Date.now().toString(36)}${idSeed.toString(36)}`
}

function slugify(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 44)
}

function collectSubtree(nodes, id) {
  const ids = new Set([id])
  let changed = true
  while (changed) {
    changed = false
    nodes.forEach((node) => {
      if (node.parentId && ids.has(node.parentId) && !ids.has(node.id)) {
        ids.add(node.id)
        changed = true
      }
    })
  }
  return ids
}

const VALID_LAYOUTS = new Set(DIAGRAM_TYPES.map((t) => t.id))
const VALID_SHAPES = new Set(NODE_SHAPES.map((s) => s.id))
const VALID_COLORS = new Set(NODE_COLORS.map((c) => c.id))
const VALID_FONTS = new Set(FONT_FAMILIES.map((f) => f.id))
const VALID_ARROW_DIRS = new Set(ARROW_DIRECTIONS.map((d) => d.id))
const VALID_ARROW_STYLES = new Set(ARROW_STYLES.map((s) => s.id))
const VALID_ARROW_ROUTES = new Set(ARROW_ROUTES.map((r) => r.id))
const HEX_RE = /^#[0-9a-fA-F]{3,8}$/

function safeHex(value) {
  return typeof value === 'string' && HEX_RE.test(value.trim()) ? value.trim() : ''
}

function sanitizeNodes(input) {
  if (!Array.isArray(input)) return null
  const raw = []
  const ids = new Set()
  for (const item of input) {
    if (!item || typeof item.id !== 'string' || typeof item.text !== 'string') continue
    const id = item.id.slice(0, 40)
    if (ids.has(id)) continue
    ids.add(id)
    const node = {
      id,
      parentId: typeof item.parentId === 'string' ? item.parentId : null,
      text: item.text.trim().slice(0, 140) || 'Untitled',
    }
    if (item.free) node.free = true
    if (typeof item.subtitle === 'string' && item.subtitle.trim()) node.subtitle = item.subtitle.trim().slice(0, 180)
    if (typeof item.edgeLabel === 'string' && item.edgeLabel.trim()) node.edgeLabel = item.edgeLabel.trim().slice(0, 60)
    if (typeof item.edgeDirection === 'string' && VALID_ARROW_DIRS.has(item.edgeDirection)) node.edgeDirection = item.edgeDirection
    if (typeof item.edgeStyle === 'string' && VALID_ARROW_STYLES.has(item.edgeStyle)) node.edgeStyle = item.edgeStyle
    if (typeof item.edgeRoute === 'string' && VALID_ARROW_ROUTES.has(item.edgeRoute)) node.edgeRoute = item.edgeRoute
    if (safeHex(item.edgeColor)) node.edgeColor = safeHex(item.edgeColor)
    if (typeof item.shape === 'string' && VALID_SHAPES.has(item.shape) && item.shape !== 'auto') node.shape = item.shape
    if (typeof item.color === 'string' && VALID_COLORS.has(item.color) && item.color) node.color = item.color
    if (safeHex(item.boxColor)) node.boxColor = safeHex(item.boxColor)
    if (safeHex(item.borderColor)) node.borderColor = safeHex(item.borderColor)
    if (safeHex(item.textColor)) node.textColor = safeHex(item.textColor)
    if (safeHex(item.subtitleColor)) node.subtitleColor = safeHex(item.subtitleColor)
    if (typeof item.fontFamily === 'string' && VALID_FONTS.has(item.fontFamily) && item.fontFamily !== 'sans') node.fontFamily = item.fontFamily
    const fs = Number(item.fontSize)
    if (Number.isFinite(fs) && fs >= 10 && fs <= 32) node.fontSize = Math.round(fs)
    if (item.fontWeight === 'bold' || item.fontWeight === 'normal') node.fontWeight = item.fontWeight
    if (item.fontStyle === 'italic') node.fontStyle = 'italic'
    if (item.cardFill === 'solid') node.cardFill = 'solid'
    const offsetX = Number(item.offsetX)
    const offsetY = Number(item.offsetY)
    if (Number.isFinite(offsetX) && offsetX) node.offsetX = clamp(offsetX, -20000, 20000)
    if (Number.isFinite(offsetY) && offsetY) node.offsetY = clamp(offsetY, -20000, 20000)
    raw.push(node)
  }
  if (!raw.length) return null
  const primaryRoot = raw.find((n) => (!n.parentId || !ids.has(n.parentId) || n.parentId === n.id) && !n.free) ?? raw[0]
  primaryRoot.parentId = null
  delete primaryRoot.free

  const ordered = []
  const visited = new Set()
  const walk = (startNode) => {
    const queue = [startNode]
    while (queue.length) {
      const curr = queue.shift()
      if (visited.has(curr.id)) continue
      visited.add(curr.id)
      ordered.push(curr)
      raw.forEach((child) => {
        if (child.parentId === curr.id && !visited.has(child.id)) queue.push(child)
      })
    }
  }
  walk(primaryRoot)
  // Preserve standalone / free boxes and their children
  raw.forEach((node) => {
    if (!visited.has(node.id)) {
      if (!node.parentId || !ids.has(node.parentId) || node.parentId === node.id) {
        node.parentId = null
        node.free = true
      }
      walk(node)
    }
  })
  return ordered
}

function sanitizeLinks(input, validNodeIds) {
  if (!Array.isArray(input)) return []
  const seen = new Set()
  const out = []
  for (const item of input) {
    if (!item || typeof item.from !== 'string' || typeof item.to !== 'string') continue
    if (item.from === item.to || !validNodeIds.has(item.from) || !validNodeIds.has(item.to)) continue
    const id = typeof item.id === 'string' && item.id ? item.id.slice(0, 40) : createId('lk')
    if (seen.has(id)) continue
    seen.add(id)
    out.push({
      id,
      from: item.from,
      to: item.to,
      label: typeof item.label === 'string' ? item.label.trim().slice(0, 60) : '',
      direction: VALID_ARROW_DIRS.has(item.direction) ? item.direction : 'end',
      style: VALID_ARROW_STYLES.has(item.style) ? item.style : 'solid',
      route: VALID_ARROW_ROUTES.has(item.route) ? item.route : 'auto',
      color: safeHex(item.color),
    })
  }
  return out
}

function sanitizeTable(input) {
  if (!input || !Array.isArray(input.headers) || !Array.isArray(input.rows)) {
    return cloneTable(DEFAULT_COMPARISON_TABLE)
  }
  const colCount = clamp(input.headers.length, 2, 8)
  const headers = input.headers.slice(0, colCount).map((h, i) => String(h ?? '').slice(0, 60) || `Column ${i + 1}`)
  const rows = input.rows.slice(0, 20).map((row) => {
    const arr = Array.isArray(row) ? row.slice(0, colCount).map((cell) => String(cell ?? '').slice(0, 260)) : []
    while (arr.length < colCount) arr.push('')
    return arr
  })
  if (!rows.length) {
    rows.push(headers.map((_, i) => (i === 0 ? 'Feature' : '')))
  }
  const out = {
    caption: typeof input.caption === 'string' ? input.caption.slice(0, 80) : '',
    headers,
    rows,
  }
  if (typeof input.fontFamily === 'string' && VALID_FONTS.has(input.fontFamily)) out.fontFamily = input.fontFamily
  const fs = Number(input.fontSize)
  if (Number.isFinite(fs) && fs >= 11 && fs <= 20) out.fontSize = Math.round(fs)
  if (safeHex(input.headerBg)) out.headerBg = safeHex(input.headerBg)
  if (safeHex(input.headerText)) out.headerText = safeHex(input.headerText)
  if (safeHex(input.cellText)) out.cellText = safeHex(input.cellText)
  return out
}

function loadSavedMap() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const nodes = sanitizeNodes(parsed?.nodes)
    const layoutType = VALID_LAYOUTS.has(parsed?.layoutType) ? parsed.layoutType : 'mindmap'
    if (!nodes && layoutType !== 'comparison') return null
    const safeNodes = nodes ?? freshTemplateDoc(TEMPLATES[0]).nodes
    const validIds = new Set(safeNodes.map((n) => n.id))
    const links = sanitizeLinks(parsed?.links, validIds)
    const table = sanitizeTable(parsed?.table)
    return {
      doc: { layoutType, nodes: safeNodes, links, table },
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim().slice(0, 60) : TEMPLATES[0].title,
      themeId: THEMES.some((theme) => theme.id === parsed.themeId) ? parsed.themeId : DEFAULT_THEME,
      background: parsed.background === 'plain' || parsed.background === 'grid' ? parsed.background : 'dots',
    }
  } catch {
    return null
  }
}

export default function MindCloud() {
  const [start] = useState(() => loadSavedMap() ?? {
    doc: freshTemplateDoc(TEMPLATES[0]),
    title: TEMPLATES[0].title,
    themeId: TEMPLATES[0].themeId || DEFAULT_THEME,
    background: TEMPLATES[0].background || 'plain',
  })

  const [history, setHistory] = useState(() => ({ current: start.doc, past: [], future: [] }))
  const [title, setTitle] = useState(start.title)
  const [themeId, setThemeId] = useState(start.themeId)
  const [background, setBackground] = useState(start.background)

  // Selection state (supports multi-select boxes + arrow selection + table cell selection)
  const [selectedId, setSelectedId] = useState(() => start.doc.nodes[0]?.id ?? null)
  const [selectedIds, setSelectedIds] = useState(() => (start.doc.nodes[0]?.id ? [start.doc.nodes[0].id] : []))
  const [selectedEdgeId, setSelectedEdgeId] = useState(null)
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0, isHeader: false })

  // Inline box / cell editing overlay state
  const [inlineEdit, setInlineEdit] = useState(null)

  // Connect / Draw Arrow mode
  const [connectMode, setConnectMode] = useState(false)
  const [connectFromId, setConnectFromId] = useState(null)

  // Inspector forms
  const [templateFilter, setTemplateFilter] = useState('all')
  const [linkTargetId, setLinkTargetId] = useState('')
  const [linkLabel, setLinkLabel] = useState('')
  const [linkDirection, setLinkDirection] = useState('end')
  const [linkStyle, setLinkStyle] = useState('solid')

  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 })
  const [panning, setPanning] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [notice, setNotice] = useState('')
  const [drag, setDrag] = useState(null)

  const svgRef = useRef(null)
  const editorRef = useRef(null)
  const cellEditorRef = useRef(null)
  const inlineTitleRef = useRef(null)
  const importRef = useRef(null)
  const panRef = useRef(null)
  const dragRef = useRef(null)
  const docRef = useRef(history.current)
  docRef.current = history.current

  const doc = history.current
  const { layoutType, nodes, links, table } = doc
  const isComparison = layoutType === 'comparison'
  const theme = getTheme(themeId)

  const layout = useMemo(
    () => (isComparison ? { positions: new Map(), edges: [], crossLinks: [], rootId: null } : buildLayout(nodes, layoutType, links)),
    [nodes, layoutType, links, isComparison],
  )

  const comparisonLayout = useMemo(
    () => (isComparison ? buildComparisonLayout(table) : null),
    [table, isComparison],
  )

  const positions = useMemo(() => {
    if (!drag || isComparison) return layout.positions
    const next = new Map(layout.positions)
    drag.ids.forEach((id) => {
      const position = next.get(id)
      if (position) next.set(id, { ...position, x: position.x + drag.dx, y: position.y + drag.dy })
    })
    return next
  }, [layout, drag, isComparison])

  const hasOffsets = useMemo(
    () => !isComparison && nodes.some((node) => Number(node.offsetX) || Number(node.offsetY)),
    [nodes, isComparison],
  )

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds])
  const selected = !isComparison ? (nodes.find((node) => node.id === selectedId) ?? null) : null
  const selectedPosition = !isComparison && selectedId ? positions.get(selectedId) ?? null : null

  const allEdges = useMemo(
    () => (isComparison ? [] : [...layout.edges, ...layout.crossLinks]),
    [layout, isComparison],
  )

  const selectedEdge = useMemo(
    () => (selectedEdgeId ? allEdges.find((e) => e.id === selectedEdgeId) ?? null : null),
    [allEdges, selectedEdgeId],
  )

  const trail = useMemo(() => {
    if (selectedIds.length > 1) return `${selectedIds.length} boxes selected (styling applies to all)`
    if (!selected) return 'No box selected'
    if (selected.free) return `Free Box / ${selected.text || 'Untitled'}`
    const byId = new Map(nodes.map((node) => [node.id, node]))
    const parts = []
    let current = selected
    let guard = 0
    while (current && guard < 20) {
      parts.unshift(current.text || 'Untitled')
      current = current.parentId ? byId.get(current.parentId) : null
      guard += 1
    }
    return parts.join(' / ')
  }, [selected, selectedIds.length, nodes])

  const depth = useMemo(() => {
    const byId = new Map(nodes.map((node) => [node.id, node]))
    let max = 1
    nodes.forEach((node) => {
      let level = 1
      let current = node
      const seen = new Set([node.id])
      while (current.parentId && byId.has(current.parentId) && !seen.has(current.parentId)) {
        seen.add(current.parentId)
        current = byId.get(current.parentId)
        level += 1
      }
      max = Math.max(max, level)
    })
    return max
  }, [nodes])

  const filteredTemplates = useMemo(() => {
    if (templateFilter === 'all') return TEMPLATES
    return TEMPLATES.filter((t) => t.category === templateFilter)
  }, [templateFilter])

  const selectedLinks = useMemo(() => {
    if (!selectedId) return []
    return links.filter((lk) => lk.from === selectedId || lk.to === selectedId)
  }, [links, selectedId])

  const commit = useCallback((nextDoc) => {
    docRef.current = nextDoc
    setHistory((prev) => ({
      current: nextDoc,
      past: [...prev.past.slice(-59), prev.current],
      future: [],
    }))
  }, [])

  const updateCurrentDoc = useCallback((updater) => {
    const curr = docRef.current
    const next = typeof updater === 'function' ? updater(curr) : updater
    commit(next)
  }, [commit])

  const selectSingleNode = useCallback((id) => {
    setSelectedId(id)
    setSelectedIds(id ? [id] : [])
    setSelectedEdgeId(null)
  }, [])

  const fitView = useCallback((targetDoc) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    if (rect.width < 60 || rect.height < 60) return
    const curr = targetDoc && typeof targetDoc === 'object' && 'layoutType' in targetDoc ? targetDoc : docRef.current
    const bounds = curr.layoutType === 'comparison'
      ? boundsOfComparison(buildComparisonLayout(curr.table))
      : boundsOf(buildLayout(curr.nodes, curr.layoutType, curr.links).positions)
    const zoom = clamp(Math.min((rect.width - 110) / bounds.width, (rect.height - 105) / bounds.height), 0.22, 1.18)
    setView({
      zoom,
      x: rect.width / 2 - ((bounds.minX + bounds.maxX) / 2) * zoom,
      y: rect.height / 2 - ((bounds.minY + bounds.maxY) / 2) * zoom,
    })
  }, [])

  const requestFit = useCallback((targetDoc) => {
    requestAnimationFrame(() => fitView(targetDoc))
  }, [fitView])

  useEffect(() => {
    fitView()
    const svg = svgRef.current
    if (!svg) return
    const observer = new ResizeObserver(() => requestFit())
    observer.observe(svg)
    return () => observer.disconnect()
  }, [fitView, requestFit])

  useEffect(() => {
    if (!isComparison && selectedId && !nodes.some((node) => node.id === selectedId)) {
      selectSingleNode(nodes[0]?.id ?? null)
    }
  }, [nodes, selectedId, isComparison, selectSingleNode])

  useEffect(() => {
    if (isComparison && table) {
      setSelectedCell((prev) => ({
        isHeader: prev.isHeader,
        row: clamp(prev.row, 0, Math.max(0, table.rows.length - 1)),
        col: clamp(prev.col, 0, Math.max(0, table.headers.length - 1)),
      }))
    }
  }, [table, isComparison])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
          version: 3,
          title,
          themeId,
          background,
          layoutType: doc.layoutType,
          nodes: doc.nodes,
          links: doc.links,
          table: doc.table,
        }))
      } catch {
        /* Works cleanly without localStorage. */
      }
    }, 260)
    return () => window.clearTimeout(timer)
  }, [title, themeId, background, doc])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4200)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (event) => {
      event.preventDefault()
      const rect = svg.getBoundingClientRect()
      const pointerX = event.clientX - rect.left
      const pointerY = event.clientY - rect.top
      setView((current) => {
        const zoom = clamp(current.zoom * Math.exp(-event.deltaY * 0.0015), 0.2, 2.4)
        const scale = zoom / current.zoom
        return {
          zoom,
          x: pointerX - (pointerX - current.x) * scale,
          y: pointerY - (pointerY - current.y) * scale,
        }
      })
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => svg.removeEventListener('wheel', onWheel)
  }, [])

  // Focus inline box editor when opened
  useEffect(() => {
    if (inlineEdit) {
      requestAnimationFrame(() => {
        inlineTitleRef.current?.focus()
        inlineTitleRef.current?.select?.()
      })
    }
  }, [inlineEdit?.type, inlineEdit?.nodeId, inlineEdit?.row, inlineEdit?.col, inlineEdit?.isHeader])

  const openInlineNodeEdit = useCallback((node) => {
    if (!node) return
    selectSingleNode(node.id)
    setInlineEdit({
      type: 'node',
      nodeId: node.id,
      text: node.text || '',
      subtitle: node.subtitle || '',
    })
  }, [selectSingleNode])

  const openInlineCellEdit = useCallback((cell) => {
    if (!cell) return
    setSelectedCell({ row: cell.isHeader ? 0 : cell.row, col: cell.col, isHeader: cell.isHeader })
    setInlineEdit({
      type: 'cell',
      row: cell.isHeader ? 0 : cell.row,
      col: cell.col,
      isHeader: cell.isHeader,
      text: cell.text || '',
    })
  }, [])

  const commitInlineEdit = useCallback(() => {
    if (!inlineEdit) return
    if (inlineEdit.type === 'node') {
      const cleanTitle = inlineEdit.text.replace(/[\r\n]+/g, ' ').trim().slice(0, 140) || 'Untitled'
      const cleanSub = inlineEdit.subtitle.replace(/[\r\n]+/g, ' ').trim().slice(0, 180)
      updateCurrentDoc((curr) => ({
        ...curr,
        nodes: curr.nodes.map((n) => {
          if (n.id !== inlineEdit.nodeId) return n
          const next = { ...n, text: cleanTitle }
          if (cleanSub) next.subtitle = cleanSub
          else delete next.subtitle
          return next
        }),
      }))
    } else if (inlineEdit.type === 'cell') {
      updateCurrentDoc((curr) => {
        const next = cloneTable(curr.table)
        if (inlineEdit.isHeader) {
          if (inlineEdit.col < next.headers.length) {
            next.headers[inlineEdit.col] = inlineEdit.text.replace(/[\r\n]+/g, ' ').slice(0, 60)
          }
        } else if (inlineEdit.row < next.rows.length && inlineEdit.col < next.headers.length) {
          next.rows[inlineEdit.row][inlineEdit.col] = inlineEdit.text.slice(0, 260)
        }
        return { ...curr, table: next }
      })
    }
    setInlineEdit(null)
  }, [inlineEdit, updateCurrentDoc])

  const switchLayoutType = useCallback((nextType) => {
    if (!VALID_LAYOUTS.has(nextType) || nextType === docRef.current.layoutType) return
    setInlineEdit(null)
    setConnectMode(false)
    setConnectFromId(null)
    setSelectedEdgeId(null)
    const curr = docRef.current
    const cleanedNodes = curr.nodes.map((node) => {
      if (node.free || (!Number(node.offsetX) && !Number(node.offsetY))) return node
      const { offsetX, offsetY, ...rest } = node
      return rest
    })
    commit({ ...curr, layoutType: nextType, nodes: cleanedNodes })
    const meta = DIAGRAM_TYPES.find((t) => t.id === nextType)
    setNotice(`Switched structure to ${meta?.label || nextType}.`)
    requestFit()
  }, [commit, requestFit])

  // Start From Scratch (Blank canvas)
  const startFromScratch = useCallback((targetLayoutType = docRef.current.layoutType) => {
    setInlineEdit(null)
    setConnectMode(false)
    setConnectFromId(null)
    setSelectedEdgeId(null)
    const blank = createBlankDoc(targetLayoutType)
    commit(blank)
    setTitle('Untitled Diagram')
    selectSingleNode(blank.nodes[0]?.id ?? null)
    setSelectedCell({ row: 0, col: 0, isHeader: false })
    requestFit(blank)
    const meta = DIAGRAM_TYPES.find((t) => t.id === blank.layoutType)
    setNotice(`Started blank ${meta?.label || 'diagram'} from scratch. Double-click any box to edit!`)
  }, [commit, selectSingleNode, requestFit])

  // Node mutations
  const addChild = useCallback((parentId = selectedId) => {
    const curr = docRef.current
    if (curr.layoutType === 'comparison') return
    const target = parentId ?? curr.nodes.find((node) => !node.parentId && !node.free)?.id ?? curr.nodes[0]?.id
    if (!target) return
    const defaultText = curr.layoutType === 'flowchart'
      ? 'Next Step'
      : curr.layoutType === 'process'
        ? 'New Stage'
        : curr.layoutType === 'cycle'
          ? 'New Phase'
          : 'New Box'
    const node = { id: createId(), parentId: target, text: defaultText }
    if (curr.layoutType === 'hierarchy') {
      node.subtitle = 'Double-click to edit'
      node.shape = 'card'
    }
    const nextDoc = { ...curr, nodes: [...curr.nodes, node] }
    commit(nextDoc)
    selectSingleNode(node.id)
    requestFit(nextDoc)
  }, [selectedId, commit, selectSingleNode, requestFit])

  const addSibling = useCallback(() => {
    const curr = docRef.current
    if (curr.layoutType === 'comparison') return
    const current = curr.nodes.find((node) => node.id === selectedId)
    if (!current || !current.parentId) {
      addChild()
      return
    }
    const node = { id: createId(), parentId: current.parentId, text: 'New Box' }
    if (curr.layoutType === 'hierarchy') {
      node.subtitle = 'Double-click to edit'
      node.shape = 'card'
    }
    const index = curr.nodes.findIndex((entry) => entry.id === current.id)
    const nextNodes = [...curr.nodes.slice(0, index + 1), node, ...curr.nodes.slice(index + 1)]
    const nextDoc = { ...curr, nodes: nextNodes }
    commit(nextDoc)
    selectSingleNode(node.id)
    requestFit(nextDoc)
  }, [selectedId, addChild, commit, selectSingleNode, requestFit])

  // Add a standalone / free text box anywhere on canvas
  const addFreeBox = useCallback(() => {
    const curr = docRef.current
    if (curr.layoutType === 'comparison') return
    const currentLayout = buildLayout(curr.nodes, curr.layoutType, curr.links)
    const bounds = boundsOf(currentLayout.positions)
    const freeCount = curr.nodes.filter((n) => n.free).length
    const offsetX = Math.round(bounds.maxX + 120)
    const offsetY = Math.round((bounds.minY + bounds.maxY) / 2 + (freeCount % 4) * 74 - 74)
    const node = {
      id: createId('box'),
      parentId: null,
      free: true,
      text: 'Text Box',
      shape: curr.layoutType === 'flowchart' ? 'box' : 'rounded',
      offsetX,
      offsetY,
    }
    const nextDoc = { ...curr, nodes: [...curr.nodes, node] }
    commit(nextDoc)
    selectSingleNode(node.id)
    requestFit(nextDoc)
    setNotice('Added a free text box. Double-click to edit or use Connect to draw arrows.')
  }, [commit, selectSingleNode, requestFit])

  const deleteSelected = useCallback(() => {
    const curr = docRef.current
    if (curr.layoutType === 'comparison') return

    // If an arrow is selected, delete custom arrow
    if (selectedEdgeId) {
      const targetLink = curr.links.find((lk) => lk.id === selectedEdgeId)
      if (targetLink) {
        commit({ ...curr, links: curr.links.filter((lk) => lk.id !== selectedEdgeId) })
        setSelectedEdgeId(null)
        setNotice('Arrow removed.')
        return
      }
    }

    const targets = selectedIds.length ? selectedIds : (selectedId ? [selectedId] : [])
    if (!targets.length) return
    const rootId = layout.rootId
    const remove = new Set()
    targets.forEach((id) => {
      if (id === rootId && curr.nodes.length <= 1) return
      if (id === rootId) return
      collectSubtree(curr.nodes, id).forEach((subId) => remove.add(subId))
    })
    if (!remove.size) {
      setNotice('Root box cannot be deleted. Double-click it to edit its text.')
      return
    }
    const nextNodes = curr.nodes.filter((node) => !remove.has(node.id))
    const nextLinks = curr.links.filter((lk) => !remove.has(lk.from) && !remove.has(lk.to))
    commit({ ...curr, nodes: nextNodes, links: nextLinks })
    selectSingleNode(nextNodes[0]?.id ?? null)
    requestFit()
  }, [selectedId, selectedIds, selectedEdgeId, layout.rootId, commit, selectSingleNode, requestFit])

  // Apply style/text patch to selected node (or ALL multi-selected nodes for styling!)
  const updateSelectedNodes = useCallback((patch, applyToAllSelected = false) => {
    const targetIds = applyToAllSelected && selectedIds.length > 1
      ? new Set(selectedIds)
      : (selectedId ? new Set([selectedId]) : new Set())
    if (!targetIds.size) return
    updateCurrentDoc((curr) => ({
      ...curr,
      nodes: curr.nodes.map((node) => {
        if (!targetIds.has(node.id)) return node
        const next = { ...node, ...patch }
        if (next.shape === 'auto') delete next.shape
        if (!next.color) delete next.color
        if (!next.boxColor) delete next.boxColor
        if (!next.borderColor) delete next.borderColor
        if (!next.textColor) delete next.textColor
        if (!next.subtitleColor) delete next.subtitleColor
        if (!next.fontFamily || next.fontFamily === 'sans') delete next.fontFamily
        if (!next.fontSize) delete next.fontSize
        if (!next.fontWeight) delete next.fontWeight
        if (next.fontStyle !== 'italic') delete next.fontStyle
        if (!next.subtitle) delete next.subtitle
        if (!next.edgeLabel) delete next.edgeLabel
        if (next.edgeDirection === 'auto') delete next.edgeDirection
        if (!next.edgeStyle || next.edgeStyle === 'solid') delete next.edgeStyle
        if (!next.edgeRoute || next.edgeRoute === 'auto') delete next.edgeRoute
        if (!next.edgeColor) delete next.edgeColor
        if (next.cardFill !== 'solid') delete next.cardFill
        return next
      }),
    }))
  }, [selectedId, selectedIds, updateCurrentDoc])

  // Update selected arrow (either custom link OR parent-child edge)
  const updateSelectedEdge = useCallback((patch) => {
    if (!selectedEdge) return
    if (selectedEdge.isCustomLink) {
      updateCurrentDoc((curr) => ({
        ...curr,
        links: curr.links.map((lk) => {
          if (lk.id !== selectedEdge.id) return lk
          const next = { ...lk, ...patch }
          if (!next.color) delete next.color
          return next
        }),
      }))
    } else if (selectedEdge.nodeId) {
      const nodePatch = {}
      if ('label' in patch) nodePatch.edgeLabel = patch.label
      if ('direction' in patch) nodePatch.edgeDirection = patch.direction
      if ('style' in patch) nodePatch.edgeStyle = patch.style
      if ('route' in patch) nodePatch.edgeRoute = patch.route
      if ('color' in patch) nodePatch.edgeColor = patch.color
      updateCurrentDoc((curr) => ({
        ...curr,
        nodes: curr.nodes.map((node) => {
          if (node.id !== selectedEdge.nodeId) return node
          const next = { ...node, ...nodePatch }
          if (!next.edgeLabel) delete next.edgeLabel
          if (!next.edgeColor) delete next.edgeColor
          return next
        }),
      }))
    }
  }, [selectedEdge, updateCurrentDoc])

  // Add arrow (supports multiple arrows from/to any box!)
  const createArrowBetween = useCallback((fromId, toId, opts = {}) => {
    if (!fromId || !toId || fromId === toId) return
    const newLink = {
      id: createId('lk'),
      from: fromId,
      to: toId,
      label: (opts.label || '').trim().slice(0, 60),
      direction: opts.direction || 'end',
      style: opts.style || 'solid',
      route: opts.route || 'auto',
      color: opts.color || '',
    }
    updateCurrentDoc((curr) => ({
      ...curr,
      links: [...curr.links, newLink],
    }))
    setSelectedEdgeId(newLink.id)
    setNotice('Arrow added! Click any arrow to customize its style or label.')
  }, [updateCurrentDoc])

  const addCrossLinkFromForm = useCallback(() => {
    if (!selectedId || !linkTargetId || selectedId === linkTargetId) return
    createArrowBetween(selectedId, linkTargetId, {
      label: linkLabel,
      direction: linkDirection,
      style: linkStyle,
    })
    setLinkTargetId('')
    setLinkLabel('')
  }, [selectedId, linkTargetId, linkLabel, linkDirection, linkStyle, createArrowBetween])

  const removeCrossLink = useCallback((linkId) => {
    updateCurrentDoc((curr) => ({
      ...curr,
      links: curr.links.filter((lk) => lk.id !== linkId),
    }))
    if (selectedEdgeId === linkId) setSelectedEdgeId(null)
  }, [updateCurrentDoc, selectedEdgeId])

  // Alignment & Distribution engine!
  const getAlignmentTargetIds = useCallback(() => {
    const curr = docRef.current
    if (selectedIds.length >= 2) return selectedIds.filter((id) => layout.positions.has(id))
    if (selectedId) {
      const selNode = curr.nodes.find((n) => n.id === selectedId)
      if (selNode?.parentId) {
        const siblings = curr.nodes.filter((n) => n.parentId === selNode.parentId).map((n) => n.id)
        if (siblings.length >= 2) return siblings
        return [selNode.parentId, selNode.id]
      }
    }
    return curr.nodes.map((n) => n.id)
  }, [selectedIds, selectedId, layout.positions])

  const alignBoxes = useCallback((mode) => {
    const curr = docRef.current
    if (curr.layoutType === 'comparison') return
    const targetIds = getAlignmentTargetIds()
    if (targetIds.length < 2) {
      setNotice('Add or Shift+Click at least 2 boxes to align.')
      return
    }
    const items = targetIds
      .map((id) => ({ id, pos: layout.positions.get(id) }))
      .filter((item) => Boolean(item.pos))
    if (items.length < 2) return

    const deltas = new Map()
    if (mode === 'left') {
      const minLeft = Math.min(...items.map((i) => i.pos.x - i.pos.w / 2))
      items.forEach((i) => deltas.set(i.id, { dx: minLeft - (i.pos.x - i.pos.w / 2), dy: 0 }))
    } else if (mode === 'centerX') {
      const avgX = items.reduce((s, i) => s + i.pos.x, 0) / items.length
      items.forEach((i) => deltas.set(i.id, { dx: avgX - i.pos.x, dy: 0 }))
    } else if (mode === 'right') {
      const maxRight = Math.max(...items.map((i) => i.pos.x + i.pos.w / 2))
      items.forEach((i) => deltas.set(i.id, { dx: maxRight - (i.pos.x + i.pos.w / 2), dy: 0 }))
    } else if (mode === 'top') {
      const minTop = Math.min(...items.map((i) => i.pos.y - i.pos.h / 2))
      items.forEach((i) => deltas.set(i.id, { dx: 0, dy: minTop - (i.pos.y - i.pos.h / 2) }))
    } else if (mode === 'centerY') {
      const avgY = items.reduce((s, i) => s + i.pos.y, 0) / items.length
      items.forEach((i) => deltas.set(i.id, { dx: 0, dy: avgY - i.pos.y }))
    } else if (mode === 'bottom') {
      const maxBottom = Math.max(...items.map((i) => i.pos.y + i.pos.h / 2))
      items.forEach((i) => deltas.set(i.id, { dx: 0, dy: maxBottom - (i.pos.y + i.pos.h / 2) }))
    } else if (mode === 'distributeH') {
      if (items.length < 3) {
        setNotice('Select at least 3 boxes to distribute spacing evenly.')
        return
      }
      const sorted = [...items].sort((a, b) => a.pos.x - b.pos.x)
      const firstLeft = sorted[0].pos.x - sorted[0].pos.w / 2
      const lastRight = sorted[sorted.length - 1].pos.x + sorted[sorted.length - 1].pos.w / 2
      const totalWidths = sorted.reduce((s, i) => s + i.pos.w, 0)
      const gap = Math.max(24, (lastRight - firstLeft - totalWidths) / (sorted.length - 1))
      let cursor = firstLeft
      sorted.forEach((i) => {
        const targetCx = cursor + i.pos.w / 2
        deltas.set(i.id, { dx: targetCx - i.pos.x, dy: 0 })
        cursor += i.pos.w + gap
      })
    } else if (mode === 'distributeV') {
      if (items.length < 3) {
        setNotice('Select at least 3 boxes to distribute spacing evenly.')
        return
      }
      const sorted = [...items].sort((a, b) => a.pos.y - b.pos.y)
      const firstTop = sorted[0].pos.y - sorted[0].pos.h / 2
      const lastBottom = sorted[sorted.length - 1].pos.y + sorted[sorted.length - 1].pos.h / 2
      const totalHeights = sorted.reduce((s, i) => s + i.pos.h, 0)
      const gap = Math.max(20, (lastBottom - firstTop - totalHeights) / (sorted.length - 1))
      let cursor = firstTop
      sorted.forEach((i) => {
        const targetCy = cursor + i.pos.h / 2
        deltas.set(i.id, { dx: 0, dy: targetCy - i.pos.y })
        cursor += i.pos.h + gap
      })
    }

    const nextNodes = curr.nodes.map((node) => {
      const d = deltas.get(node.id)
      if (!d || (!d.dx && !d.dy)) return node
      return {
        ...node,
        offsetX: Math.round(((Number(node.offsetX) || 0) + d.dx) * 10) / 10,
        offsetY: Math.round(((Number(node.offsetY) || 0) + d.dy) * 10) / 10,
      }
    })
    commit({ ...curr, nodes: nextNodes })
    const labelMap = {
      left: 'Aligned left edges',
      centerX: 'Aligned horizontal centers',
      right: 'Aligned right edges',
      top: 'Aligned top edges',
      centerY: 'Aligned vertical middles',
      bottom: 'Aligned bottom edges',
      distributeH: 'Distributed horizontally',
      distributeV: 'Distributed vertically',
    }
    setNotice(`${labelMap[mode]} (${items.length} boxes).`)
  }, [getAlignmentTargetIds, layout.positions, commit])

  const autoArrange = useCallback(() => {
    const curr = docRef.current
    if (curr.layoutType === 'comparison') return
    const nextNodes = curr.nodes.map((node, idx) => {
      if (node.free) {
        return { ...node, offsetX: 360 + (idx % 3) * 210, offsetY: Math.floor(idx / 3) * 90 }
      }
      if (!Number(node.offsetX) && !Number(node.offsetY)) return node
      const { offsetX, offsetY, ...rest } = node
      return rest
    })
    const nextDoc = { ...curr, nodes: nextNodes }
    commit(nextDoc)
    requestFit(nextDoc)
    setNotice('Diagram neatly auto-aligned!')
  }, [commit, requestFit])

  const selectAllBoxes = useCallback(() => {
    const ids = docRef.current.nodes.map((n) => n.id)
    setSelectedIds(ids)
    setSelectedId(ids[0] ?? null)
    setSelectedEdgeId(null)
    setNotice(`Selected all ${ids.length} boxes.`)
  }, [])

  // Comparison table mutations
  const updateTableCell = useCallback((value) => {
    updateCurrentDoc((curr) => {
      const next = cloneTable(curr.table)
      if (selectedCell.isHeader) {
        if (selectedCell.col < next.headers.length) {
          next.headers[selectedCell.col] = value.replace(/[\r\n]+/g, ' ').slice(0, 60)
        }
      } else if (selectedCell.row < next.rows.length && selectedCell.col < next.headers.length) {
        next.rows[selectedCell.row][selectedCell.col] = value.slice(0, 260)
      }
      return { ...curr, table: { ...curr.table, ...next } }
    })
  }, [selectedCell, updateCurrentDoc])

  const updateTableProps = useCallback((patch) => {
    updateCurrentDoc((curr) => {
      const next = { ...curr.table, ...patch }
      if (!next.headerBg) delete next.headerBg
      if (!next.headerText) delete next.headerText
      if (!next.cellText) delete next.cellText
      if (!next.fontFamily || next.fontFamily === 'sans') delete next.fontFamily
      return { ...curr, table: next }
    })
  }, [updateCurrentDoc])

  const addTableRow = useCallback(() => {
    const curr = docRef.current
    const next = { ...curr.table, ...cloneTable(curr.table) }
    const newRow = next.headers.map((_, idx) => (idx === 0 ? `Attribute ${next.rows.length + 1}` : 'Double-click to edit'))
    next.rows.push(newRow)
    const nextDoc = { ...curr, table: next }
    commit(nextDoc)
    setSelectedCell({ row: next.rows.length - 1, col: 0, isHeader: false })
    requestFit(nextDoc)
  }, [commit, requestFit])

  const addTableColumn = useCallback(() => {
    const curr = docRef.current
    const next = { ...curr.table, ...cloneTable(curr.table) }
    if (next.headers.length >= 7) {
      setNotice('Maximum 7 columns supported for readability.')
      return
    }
    next.headers.push(`Topic ${next.headers.length}`)
    next.rows.forEach((row) => row.push('Double-click to edit'))
    const nextDoc = { ...curr, table: next }
    commit(nextDoc)
    setSelectedCell({ row: 0, col: next.headers.length - 1, isHeader: true })
    requestFit(nextDoc)
  }, [commit, requestFit])

  const deleteTableRow = useCallback(() => {
    const curr = docRef.current
    const next = { ...curr.table, ...cloneTable(curr.table) }
    if (next.rows.length <= 1 || selectedCell.isHeader) return
    next.rows.splice(selectedCell.row, 1)
    const nextDoc = { ...curr, table: next }
    commit(nextDoc)
    setSelectedCell((prev) => ({ ...prev, row: Math.max(0, prev.row - 1) }))
    requestFit(nextDoc)
  }, [selectedCell, commit, requestFit])

  const deleteTableColumn = useCallback(() => {
    const curr = docRef.current
    const next = { ...curr.table, ...cloneTable(curr.table) }
    if (next.headers.length <= 2 || selectedCell.col === 0) return
    next.headers.splice(selectedCell.col, 1)
    next.rows.forEach((row) => row.splice(selectedCell.col, 1))
    const nextDoc = { ...curr, table: next }
    commit(nextDoc)
    setSelectedCell((prev) => ({ ...prev, col: Math.max(0, prev.col - 1) }))
    requestFit(nextDoc)
  }, [selectedCell, commit, requestFit])

  const undo = useCallback(() => {
    setInlineEdit(null)
    setHistory((prev) => {
      if (!prev.past.length) return prev
      const nextCurrent = prev.past[prev.past.length - 1]
      docRef.current = nextCurrent
      return {
        current: nextCurrent,
        past: prev.past.slice(0, -1),
        future: [prev.current, ...prev.future].slice(0, 60),
      }
    })
  }, [])

  const redo = useCallback(() => {
    setInlineEdit(null)
    setHistory((prev) => {
      if (!prev.future.length) return prev
      const nextCurrent = prev.future[0]
      docRef.current = nextCurrent
      return {
        current: nextCurrent,
        past: [...prev.past, prev.current].slice(-60),
        future: prev.future.slice(1),
      }
    })
  }, [])

  const zoomBy = useCallback((factor) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    setView((current) => {
      const zoom = clamp(current.zoom * factor, 0.2, 2.4)
      const scale = zoom / current.zoom
      return {
        zoom,
        x: rect.width / 2 - (rect.width / 2 - current.x) * scale,
        y: rect.height / 2 - (rect.height / 2 - current.y) * scale,
      }
    })
  }, [])

  const exportPng = useCallback(async () => {
    if (exporting) return
    setExporting(true)
    setNotice('')
    try {
      const { svg, width, height } = buildExportSvg(docRef.current, theme)
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
      try {
        const image = await new Promise((resolve, reject) => {
          const element = new Image()
          element.onload = () => resolve(element)
          element.onerror = () => reject(new Error('Could not render the diagram as an image.'))
          element.src = url
        })
        const scale = Math.min(2, 4096 / Math.max(width, height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(width * scale)
        canvas.height = Math.round(height * scale)
        const context = canvas.getContext('2d')
        context.fillStyle = theme.canvas
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
        if (!blob) throw new Error('PNG export failed.')
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = `${slugify(title) || 'diagram'}-mindcloud.png`
        link.click()
        window.setTimeout(() => URL.revokeObjectURL(link.href), 4000)
        setNotice(`PNG exported · ${canvas.width} × ${canvas.height}px`)
      } finally {
        URL.revokeObjectURL(url)
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Export failed.')
    } finally {
      setExporting(false)
    }
  }, [exporting, theme, title])

  const exportSvg = useCallback(() => {
    try {
      const { svg } = buildExportSvg(docRef.current, theme)
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `${slugify(title) || 'diagram'}-mindcloud.svg`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 4000)
      setNotice('Vector SVG exported.')
    } catch {
      setNotice('SVG export failed.')
    }
  }, [theme, title])

  const downloadJson = useCallback(() => {
    const curr = docRef.current
    const blob = new Blob([JSON.stringify({
      app: 'imgmojo-mindcloud',
      version: 3,
      title,
      themeId,
      background,
      layoutType: curr.layoutType,
      nodes: curr.nodes,
      links: curr.links,
      table: curr.table,
    }, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${slugify(title) || 'diagram'}-mindcloud.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 4000)
    setNotice('Diagram JSON file saved.')
  }, [title, themeId, background])

  const importMap = useCallback(async (file) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const nextLayout = VALID_LAYOUTS.has(parsed?.layoutType) ? parsed.layoutType : 'mindmap'
      const nextNodes = sanitizeNodes(parsed?.nodes) ?? freshTemplateDoc(TEMPLATES[0]).nodes
      if (!parsed?.nodes && nextLayout !== 'comparison') {
        throw new Error('That JSON file has no diagram nodes.')
      }
      const validIds = new Set(nextNodes.map((n) => n.id))
      const nextLinks = sanitizeLinks(parsed?.links, validIds)
      const nextTable = sanitizeTable(parsed?.table)
      const nextDoc = { layoutType: nextLayout, nodes: nextNodes, links: nextLinks, table: nextTable }
      commit(nextDoc)
      if (typeof parsed.title === 'string' && parsed.title.trim()) setTitle(parsed.title.trim().slice(0, 60))
      if (THEMES.some((entry) => entry.id === parsed.themeId)) setThemeId(parsed.themeId)
      if (parsed.background === 'plain' || parsed.background === 'dots' || parsed.background === 'grid') {
        setBackground(parsed.background)
      }
      selectSingleNode(nextNodes[0]?.id ?? null)
      setSelectedCell({ row: 0, col: 0, isHeader: false })
      requestFit(nextDoc)
      setNotice(`Imported “${parsed.title || 'diagram'}”.`)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not read that file.')
    }
  }, [commit, selectSingleNode, requestFit])

  const applyTemplate = useCallback((template) => {
    setInlineEdit(null)
    setConnectMode(false)
    setConnectFromId(null)
    setSelectedEdgeId(null)
    const nextDoc = freshTemplateDoc(template)
    commit(nextDoc)
    setTitle(template.title)
    if (template.themeId) setThemeId(template.themeId)
    if (template.background) setBackground(template.background)
    selectSingleNode(nextDoc.nodes[0]?.id ?? null)
    setSelectedCell({ row: 0, col: 0, isHeader: false })
    requestFit(nextDoc)
    setNotice(`Loaded “${template.title}” (${DIAGRAM_TYPES.find((t) => t.id === nextDoc.layoutType)?.label || nextDoc.layoutType}).`)
  }, [commit, selectSingleNode, requestFit])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (inlineEdit) {
          setInlineEdit(null)
          return
        }
        if (connectMode) {
          setConnectMode(false)
          setConnectFromId(null)
          return
        }
      }
      const element = event.target
      const tag = element?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || element?.isContentEditable) return
      const mod = event.ctrlKey || event.metaKey
      if (mod && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
        return
      }
      if (mod && event.key.toLowerCase() === 'y') {
        event.preventDefault()
        redo()
        return
      }
      if (mod && event.key.toLowerCase() === 's') {
        event.preventDefault()
        void exportPng()
        return
      }
      if (docRef.current.layoutType === 'comparison') return
      if (event.key === 'F2' && selected) {
        event.preventDefault()
        openInlineNodeEdit(selected)
        return
      }
      if (event.key === 'Tab') {
        event.preventDefault()
        addChild()
        return
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        addSibling()
        return
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        deleteSelected()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [addChild, addSibling, deleteSelected, undo, redo, exportPng, inlineEdit, connectMode, selected, openInlineNodeEdit])

  const handleNodeClick = (event, node) => {
    event.stopPropagation()
    if (inlineEdit) commitInlineEdit()

    // Connect / Draw Multiple Arrows workflow
    if (connectMode) {
      if (!connectFromId) {
        setConnectFromId(node.id)
        selectSingleNode(node.id)
        setNotice(`Source: “${node.text.slice(0, 24)}”. Now click any target box to draw an arrow.`)
      } else if (connectFromId === node.id) {
        setConnectFromId(null)
        setNotice('Cleared arrow source. Click a source box.')
      } else {
        createArrowBetween(connectFromId, node.id, { direction: linkDirection, style: linkStyle })
        setConnectFromId(null)
      }
      return
    }

    // Shift+Click for multi-selection (for Alignment & batch color/font edits!)
    if (event.shiftKey) {
      setSelectedEdgeId(null)
      setSelectedIds((prev) => {
        const exists = prev.includes(node.id)
        const next = exists ? prev.filter((id) => id !== node.id) : [...prev, node.id]
        setSelectedId(next[next.length - 1] ?? null)
        return next
      })
      return
    }

    selectSingleNode(node.id)
  }

  const startNodeDrag = (event, node) => {
    event.stopPropagation()
    if (event.button !== 0 || connectMode || event.shiftKey) return
    if (inlineEdit) return
    const movingIds = selectedIdSet.has(node.id) && selectedIds.length > 1
      ? [...selectedIds]
      : [...collectSubtree(docRef.current.nodes, node.id)]
    if (!selectedIdSet.has(node.id)) selectSingleNode(node.id)
    dragRef.current = { ids: movingIds, startX: event.clientX, startY: event.clientY, dx: 0, dy: 0, moved: false }
    setDrag({ ids: movingIds, dx: 0, dy: 0 })
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* Safe fallback. */
    }
  }

  const startPan = (event) => {
    if (event.button !== 0) return
    if (event.target.closest('[data-mindnode]') || event.target.closest('[data-tablecell]') || event.target.closest('[data-mindedge]')) return
    if (inlineEdit) commitInlineEdit()
    panRef.current = { x: event.clientX, y: event.clientY, viewX: view.x, viewY: view.y }
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      /* Safe fallback. */
    }
    setPanning(true)
    if (!isComparison && !connectMode) {
      setSelectedId(null)
      setSelectedIds([])
      setSelectedEdgeId(null)
    }
  }

  const movePan = (event) => {
    const active = dragRef.current
    if (active) {
      const deltaX = event.clientX - active.startX
      const deltaY = event.clientY - active.startY
      if (!active.moved && Math.hypot(deltaX, deltaY) > 2) active.moved = true
      if (!active.moved) return
      active.dx = deltaX / view.zoom
      active.dy = deltaY / view.zoom
      setDrag({ ids: active.ids, dx: active.dx, dy: active.dy })
      return
    }
    const pan = panRef.current
    if (!pan) return
    setView((current) => ({ zoom: current.zoom, x: pan.viewX + event.clientX - pan.x, y: pan.viewY + event.clientY - pan.y }))
  }

  const endPan = (event) => {
    const active = dragRef.current
    if (active) {
      dragRef.current = null
      setDrag(null)
      try {
        event.currentTarget.releasePointerCapture(event.pointerId)
      } catch {
        /* Already released. */
      }
      if (!active.moved) return
      const ids = new Set(active.ids)
      updateCurrentDoc((curr) => ({
        ...curr,
        nodes: curr.nodes.map((node) => (ids.has(node.id) ? {
          ...node,
          offsetX: Math.round(((Number(node.offsetX) || 0) + active.dx) * 10) / 10,
          offsetY: Math.round(((Number(node.offsetY) || 0) + active.dy) * 10) / 10,
        } : node)),
      }))
      return
    }
    if (!panRef.current) return
    panRef.current = null
    setPanning(false)
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      /* Already released. */
    }
  }

  const selectedCellValue = useMemo(() => {
    if (!isComparison || !table) return ''
    if (selectedCell.isHeader) return table.headers[selectedCell.col] ?? ''
    return table.rows[selectedCell.row]?.[selectedCell.col] ?? ''
  }, [isComparison, table, selectedCell])

  const selectedCellTitle = useMemo(() => {
    if (!isComparison || !table) return ''
    if (selectedCell.isHeader) return `Header · Column ${selectedCell.col + 1}`
    const colName = table.headers[selectedCell.col] || `Col ${selectedCell.col + 1}`
    return `Row ${selectedCell.row + 1} · ${colName}`
  }, [isComparison, table, selectedCell])

  const addBubblePosition = useMemo(() => {
    if (!selectedPosition || isComparison || connectMode || selectedIds.length > 1) return null
    if (layoutType === 'hierarchy' || layoutType === 'flowchart' || layoutType === 'concept') {
      return { x: selectedPosition.x, y: selectedPosition.y + selectedPosition.h / 2 + 19 }
    }
    if (layoutType === 'process') {
      return selectedPosition.level === 0
        ? { x: selectedPosition.x + selectedPosition.w / 2 + 19, y: selectedPosition.y }
        : { x: selectedPosition.x, y: selectedPosition.y + selectedPosition.h / 2 + 19 }
    }
    return {
      x: selectedPosition.x + (selectedPosition.side === 'left' ? -(selectedPosition.w / 2 + 20) : selectedPosition.w / 2 + 20),
      y: selectedPosition.y,
    }
  }, [selectedPosition, isComparison, layoutType, connectMode, selectedIds.length])

  // Inline overlay screen coordinates (directly on top of box or table cell!)
  const inlineOverlayBox = useMemo(() => {
    if (!inlineEdit) return null
    if (inlineEdit.type === 'node') {
      const pos = positions.get(inlineEdit.nodeId)
      if (!pos) return null
      const screenW = Math.max(200, pos.w * view.zoom + 16)
      const screenH = Math.max(82, pos.h * view.zoom + 26)
      return {
        left: view.x + pos.x * view.zoom - screenW / 2,
        top: view.y + pos.y * view.zoom - screenH / 2,
        width: screenW,
        minHeight: screenH,
      }
    }
    if (inlineEdit.type === 'cell' && comparisonLayout) {
      const cell = comparisonLayout.cells.find(
        (c) => c.isHeader === inlineEdit.isHeader && c.col === inlineEdit.col && (c.isHeader || c.row === inlineEdit.row),
      )
      if (!cell) return null
      return {
        left: view.x + cell.x * view.zoom,
        top: view.y + cell.y * view.zoom,
        width: Math.max(160, cell.w * view.zoom),
        minHeight: Math.max(54, cell.h * view.zoom),
      }
    }
    return null
  }, [inlineEdit, positions, comparisonLayout, view])

  const activeNodeColorValue = selected?.boxColor || '#3c78d8'
  const activeBorderColorValue = selected?.borderColor || '#111827'
  const activeTextColorValue = selected?.textColor || '#0b1f7a'
  const activeSubColorValue = selected?.subtitleColor || '#c81e1e'
  const activeFontSize = Number(selected?.fontSize) || (selectedPosition?.font ? Math.round(selectedPosition.font) : 14)

  return <section className="mindcloud-tool" aria-label="Mind Cloud educational diagram maker">
    <div className="mindcloud-toolbar">
      <div className="mindcloud-brand">
        <span className="mindcloud-brand-mark"><Network size={16} /></span>
        <input className="mindcloud-title" value={title} title={title} onChange={(event) => setTitle(event.target.value.slice(0, 60))} aria-label="Diagram title" maxLength={60} />
      </div>

      <div className="mindcloud-layout-bar" role="tablist" aria-label="Diagram structure">
        {DIAGRAM_TYPES.map((type) => (
          <button
            key={type.id}
            type="button"
            role="tab"
            aria-selected={layoutType === type.id}
            className={`mindcloud-layout-pill ${layoutType === type.id ? 'is-active' : ''}`}
            onClick={() => switchLayoutType(type.id)}
            title={type.description}
          >
            {type.shortLabel}
          </button>
        ))}
      </div>

      <div className="mindcloud-tools">
        <button className="mindcloud-btn accent" type="button" onClick={() => startFromScratch(layoutType)} title="Create a new blank diagram from scratch">
          <Sparkles size={13} /> Blank
        </button>
        <span className="mindcloud-divider" aria-hidden="true" />
        <button className="mindcloud-icon-btn" type="button" onClick={undo} disabled={!history.past.length} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 size={15} /></button>
        <button className="mindcloud-icon-btn" type="button" onClick={redo} disabled={!history.future.length} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 size={15} /></button>
        <span className="mindcloud-divider" aria-hidden="true" />
        {isComparison ? (
          <>
            <button className="mindcloud-btn" type="button" onClick={addTableRow}><Plus size={14} /> Row</button>
            <button className="mindcloud-btn" type="button" onClick={addTableColumn}><Plus size={14} /> Column</button>
          </>
        ) : (
          <>
            <button className="mindcloud-btn" type="button" onClick={() => addChild()} disabled={!selectedId} title="Add connected child box (Tab)"><Plus size={14} /> Child</button>
            <button className="mindcloud-btn" type="button" onClick={addFreeBox} title="Add an independent text box anywhere"><Square size={13} /> Box</button>
            <button
              className={`mindcloud-btn ${connectMode ? 'is-active' : ''}`}
              type="button"
              onClick={() => {
                setConnectMode((prev) => !prev)
                setConnectFromId(null)
              }}
              aria-pressed={connectMode}
              title="Draw multiple arrows between any two boxes"
            >
              <ArrowRight size={14} /> {connectMode ? 'Drawing…' : 'Arrow'}
            </button>
            <button
              className="mindcloud-icon-btn danger"
              type="button"
              onClick={deleteSelected}
              disabled={!selectedEdgeId && (!selected || (!selected.parentId && !selected.free && selectedIds.length <= 1))}
              aria-label="Delete selected"
              title="Delete selected box or arrow"
            >
              <Trash2 size={15} />
            </button>
            <button className="mindcloud-btn" type="button" onClick={autoArrange} title="Auto-align entire diagram cleanly">
              <LayoutGrid size={13} /> Align
            </button>
          </>
        )}
      </div>

      <div className="mindcloud-tools mindcloud-tools-end">
        <button className="mindcloud-icon-btn" type="button" onClick={() => zoomBy(0.85)} aria-label="Zoom out"><ZoomOut size={15} /></button>
        <span className="mindcloud-zoom-value">{Math.round(view.zoom * 100)}%</span>
        <button className="mindcloud-icon-btn" type="button" onClick={() => zoomBy(1.18)} aria-label="Zoom in"><ZoomIn size={15} /></button>
        <button className="mindcloud-icon-btn" type="button" onClick={() => fitView()} aria-label="Fit diagram" title="Fit diagram"><Maximize2 size={15} /></button>
        <button className="mindcloud-download" type="button" onClick={exportPng} disabled={exporting}><Download size={15} />{exporting ? 'Rendering…' : 'PNG'}</button>
      </div>
    </div>

    <div className="mindcloud-body">
      <div className="mindcloud-stage">
        {connectMode && !isComparison && (
          <div className="mindcloud-connect-banner" role="status">
            <ArrowRight size={14} />
            <span>
              {connectFromId
                ? `Arrow start selected — now click any target box to connect`
                : `Arrow mode: Click a source box, then click a target box (repeat for multiple arrows)`}
            </span>
            <button type="button" onClick={() => { setConnectMode(false); setConnectFromId(null) }}>Done</button>
          </div>
        )}

        <svg
          ref={svgRef}
          className={`mindcloud-canvas ${panning ? 'is-panning' : ''} ${connectMode ? 'is-connecting' : ''}`}
          onPointerDown={startPan}
          onPointerMove={movePan}
          onPointerUp={endPan}
          onPointerCancel={endPan}
          role="application"
          aria-label="Diagram canvas"
        >
          <defs>
            <pattern id="mindcloud-dots" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.15" fill={theme.dots} />
            </pattern>
            <pattern id="mindcloud-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke={theme.dots} strokeWidth="0.9" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={theme.canvas} />
          <g transform={`translate(${view.x} ${view.y}) scale(${view.zoom})`}>
            {background === 'dots' && <rect x="-30000" y="-30000" width="60000" height="60000" fill="url(#mindcloud-dots)" />}
            {background === 'grid' && <rect x="-30000" y="-30000" width="60000" height="60000" fill="url(#mindcloud-grid)" />}

            {isComparison && comparisonLayout && (
              <g>
                {comparisonLayout.caption && (
                  <text
                    x={comparisonLayout.startX + comparisonLayout.totalW / 2}
                    y={comparisonLayout.captionY}
                    textAnchor="middle"
                    fontFamily={comparisonLayout.fontStack}
                    fontSize="18"
                    fontWeight="750"
                    fill={theme.root === '#cdeeff' ? '#0b1f7a' : theme.root}
                  >
                    {comparisonLayout.caption}
                  </text>
                )}

                <defs>
                  <clipPath id="mindcloud-live-table-clip">
                    <rect
                      x={comparisonLayout.startX}
                      y={comparisonLayout.tableTopY}
                      width={comparisonLayout.totalW}
                      height={comparisonLayout.tableH}
                      rx={14}
                    />
                  </clipPath>
                </defs>

                <g clipPath="url(#mindcloud-live-table-clip)">
                  <rect
                    x={comparisonLayout.startX}
                    y={comparisonLayout.tableTopY}
                    width={comparisonLayout.totalW}
                    height={comparisonLayout.tableH}
                    fill="#ffffff"
                  />
                  <rect
                    x={comparisonLayout.startX}
                    y={comparisonLayout.tableTopY}
                    width={comparisonLayout.totalW}
                    height={comparisonLayout.headerH}
                    fill={comparisonLayout.headerBg || theme.tableHeader || theme.palette[0]}
                  />

                  {(() => {
                    let y = comparisonLayout.tableTopY + comparisonLayout.headerH
                    return comparisonLayout.rowLayouts.map((rowLayout, idx) => {
                      const currY = y
                      y += rowLayout.h
                      return <g key={`row-bg-${idx}`}>
                        {idx % 2 === 1 && (
                          <rect
                            x={comparisonLayout.startX}
                            y={currY}
                            width={comparisonLayout.totalW}
                            height={rowLayout.h}
                            fill={theme.tableStripe || '#f6f9fc'}
                          />
                        )}
                        <line
                          x1={comparisonLayout.startX}
                          y1={currY}
                          x2={comparisonLayout.startX + comparisonLayout.totalW}
                          y2={currY}
                          stroke={theme.tableBorder || '#e2e8f0'}
                          strokeWidth="1"
                        />
                      </g>
                    })
                  })()}

                  {(() => {
                    let x = comparisonLayout.startX
                    return comparisonLayout.colWidths.map((cw, idx) => {
                      const lineX = x
                      x += cw
                      if (idx === 0) return null
                      return (
                        <line
                          key={`col-div-${idx}`}
                          x1={lineX}
                          y1={comparisonLayout.tableTopY + comparisonLayout.headerH}
                          x2={lineX}
                          y2={comparisonLayout.tableTopY + comparisonLayout.tableH}
                          stroke={theme.tableBorder || '#e2e8f0'}
                          strokeWidth="1"
                        />
                      )
                    })
                  })()}

                  {comparisonLayout.cells.map((cell) => {
                    const isCellSelected = selectedCell.isHeader === cell.isHeader
                      && selectedCell.col === cell.col
                      && (cell.isHeader || selectedCell.row === cell.row)
                    const headerTextFill = comparisonLayout.headerText || '#ffffff'
                    const bodyTextFill = comparisonLayout.cellText || (cell.col === 0 ? '#1e293b' : '#334155')
                    return (
                      <g
                        key={cell.id}
                        className="mindcloud-table-cell"
                        data-tablecell="true"
                        onClick={(event) => {
                          event.stopPropagation()
                          if (inlineEdit) commitInlineEdit()
                          setSelectedCell({ row: cell.isHeader ? 0 : cell.row, col: cell.col, isHeader: cell.isHeader })
                        }}
                        onDoubleClick={(event) => {
                          event.stopPropagation()
                          openInlineCellEdit(cell)
                        }}
                      >
                        <rect
                          x={cell.x}
                          y={cell.y}
                          width={cell.w}
                          height={cell.h}
                          fill={isCellSelected ? (cell.isHeader ? '#ffffff22' : '#0a9f6214') : 'transparent'}
                        />
                        {isCellSelected && (
                          <rect
                            x={cell.x + 2}
                            y={cell.y + 2}
                            width={cell.w - 4}
                            height={cell.h - 4}
                            rx={6}
                            fill="none"
                            stroke={cell.isHeader ? '#ffffff' : '#0a9f62'}
                            strokeWidth="2"
                            strokeDasharray="4 3"
                          />
                        )}
                        {cell.isHeader ? (
                          <text
                            textAnchor={cell.col === 0 ? 'start' : 'middle'}
                            fontFamily={comparisonLayout.fontStack}
                            fontSize={comparisonLayout.headerFontSize}
                            fontWeight="700"
                            fill={headerTextFill}
                            pointerEvents="none"
                          >
                            {cell.lines.map((line, idx) => (
                              <tspan
                                key={`${cell.id}-${idx}`}
                                x={cell.col === 0 ? cell.x + 18 : cell.x + cell.w / 2}
                                y={cell.y + cell.h / 2 + (idx - (cell.lines.length - 1) / 2) * (comparisonLayout.headerFontSize + 5) + comparisonLayout.headerFontSize * 0.35}
                              >
                                {line}
                              </tspan>
                            ))}
                          </text>
                        ) : (
                          <text
                            textAnchor="start"
                            fontFamily={comparisonLayout.fontStack}
                            fontSize={cell.col === 0 ? comparisonLayout.fontSize + 0.5 : comparisonLayout.fontSize}
                            fontWeight={cell.col === 0 ? '650' : '450'}
                            fill={bodyTextFill}
                            pointerEvents="none"
                          >
                            {cell.lines.map((line, idx) => (
                              <tspan key={`${cell.id}-${idx}`} x={cell.x + 16} y={cell.y + 24 + idx * comparisonLayout.lineH}>
                                {line}
                              </tspan>
                            ))}
                          </text>
                        )}
                      </g>
                    )
                  })}
                </g>

                <rect
                  x={comparisonLayout.startX}
                  y={comparisonLayout.tableTopY}
                  width={comparisonLayout.totalW}
                  height={comparisonLayout.tableH}
                  rx={14}
                  fill="none"
                  stroke={theme.tableBorder || '#cbd5e1'}
                  strokeWidth="1.5"
                  pointerEvents="none"
                />
              </g>
            )}

            {!isComparison && allEdges.map((edge) => {
              const geom = computeEdgeGeometry(edge, positions, theme)
              if (!geom) return null
              const isEdgeSelected = edge.id === selectedEdgeId
              const labelLines = edge.label && geom.labelPos ? wrapText(edge.label, 24, 2) : []
              const labelLongest = labelLines.length ? Math.max(...labelLines.map((l) => l.length)) : 0
              const bw = Math.max(46, labelLongest * 6.8 + 14)
              const bh = labelLines.length * 14 + 8
              const strokeColor = isEdgeSelected ? '#0a9f62' : geom.stroke

              return <g
                key={edge.id}
                className="mindcloud-edge"
                data-mindedge="true"
                onClick={(event) => {
                  event.stopPropagation()
                  if (inlineEdit) commitInlineEdit()
                  setSelectedEdgeId(edge.id)
                  setSelectedId(null)
                  setSelectedIds([])
                }}
              >
                {/* Wide invisible hit target for easy arrow clicking */}
                <path d={geom.d} fill="none" stroke="transparent" strokeWidth="14" strokeLinecap="round" />
                {isEdgeSelected && (
                  <path d={geom.d} fill="none" stroke="#0a9f6244" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                )}
                <path
                  d={geom.d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isEdgeSelected ? geom.strokeWidth + 0.8 : geom.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={geom.dashArray}
                  opacity={isEdgeSelected ? 1 : geom.opacity}
                />
                {geom.arrow && <polygon points={geom.arrow} fill={strokeColor} />}
                {geom.startArrow && <polygon points={geom.startArrow} fill={strokeColor} />}
                {labelLines.length > 0 && geom.labelPos && (
                  <g>
                    <rect
                      x={geom.labelPos.x - bw / 2}
                      y={geom.labelPos.y - bh / 2}
                      width={bw}
                      height={bh}
                      rx={6}
                      fill={theme.canvas}
                      fillOpacity="0.93"
                      stroke={isEdgeSelected ? '#0a9f62' : 'none'}
                      strokeWidth={isEdgeSelected ? 1.2 : 0}
                    />
                    <text
                      textAnchor="middle"
                      fontFamily={FONT_STACK}
                      fontSize="11.5"
                      fontWeight="650"
                      fill="#1e293b"
                    >
                      {labelLines.map((line, idx) => (
                        <tspan
                          key={`${edge.id}-lbl-${idx}`}
                          x={geom.labelPos.x}
                          y={geom.labelPos.y + (idx - (labelLines.length - 1) / 2) * 14 + 4}
                        >
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                )}
              </g>
            })}

            {!isComparison && nodes.map((node) => {
              const position = positions.get(node.id)
              if (!position) return null
              const style = resolveNodeStyle(node, position, layoutType, theme)
              const isSelected = selectedIdSet.has(node.id)
              const isConnectSource = connectMode && connectFromId === node.id
              const { w, h, shape, lines, subLines, font, subFont, titleLineH, subLineH, headerH } = position
              const clipId = `mc-card-${node.id.replace(/[^a-zA-Z0-9_-]/g, '')}`
              const alignCenter = layoutType !== 'mindmap' || shape === 'diamond' || shape === 'circle' || shape === 'pill'
              const totalTextH = lines.length * titleLineH + (subLines.length ? subLines.length * subLineH + 4 : 0)
              const startTextY = -totalTextH / 2 + titleLineH * 0.72

              return <g
                key={node.id}
                className={`mindcloud-node ${drag && drag.ids.includes(node.id) ? 'is-dragging' : ''} ${isConnectSource ? 'is-connect-source' : ''}`}
                data-mindnode="true"
                transform={`translate(${position.x} ${position.y})`}
                onPointerDown={(event) => startNodeDrag(event, node)}
                onClick={(event) => handleNodeClick(event, node)}
                onDoubleClick={(event) => {
                  event.stopPropagation()
                  if (!connectMode) openInlineNodeEdit(node)
                }}
                role="button"
                tabIndex={-1}
                aria-label={`Box: ${node.text}`}
              >
                {shape === 'card' && position.hasSubtitle ? (
                  <>
                    <defs>
                      <clipPath id={clipId}>
                        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={style.cornerRadius} />
                      </clipPath>
                    </defs>
                    <g clipPath={`url(#${clipId})`}>
                      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={style.bodyFill} />
                      {style.isSplitCard && (
                        <>
                          <rect x={-w / 2} y={-h / 2} width={w} height={headerH} fill={style.headerFill} />
                          <line x1={-w / 2} y1={-h / 2 + headerH} x2={w / 2} y2={-h / 2 + headerH} stroke={style.dividerColor} strokeWidth="1.4" />
                        </>
                      )}
                    </g>
                    <rect
                      x={-w / 2}
                      y={-h / 2}
                      width={w}
                      height={h}
                      rx={style.cornerRadius}
                      fill="none"
                      stroke={style.stroke}
                      strokeWidth={style.strokeWidth}
                    />
                    <text
                      textAnchor="middle"
                      fontFamily={style.fontStack}
                      fontSize={font}
                      fontWeight={style.fontWeight}
                      fontStyle={style.fontStyle}
                      fill={style.titleColor}
                      pointerEvents="none"
                    >
                      {lines.map((line, idx) => (
                        <tspan key={`${node.id}-t-${idx}`} x={0} y={-h / 2 + headerH / 2 + (idx - (lines.length - 1) / 2) * titleLineH + font * 0.35}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                    <text
                      textAnchor="middle"
                      fontFamily={style.fontStack}
                      fontSize={subFont}
                      fontWeight={650}
                      fontStyle={style.fontStyle}
                      fill={style.subtitleColor}
                      pointerEvents="none"
                    >
                      {subLines.map((line, idx) => (
                        <tspan key={`${node.id}-s-${idx}`} x={0} y={-h / 2 + headerH + (h - headerH) / 2 + (idx - (subLines.length - 1) / 2) * subLineH + subFont * 0.35}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </>
                ) : (
                  <>
                    {shape === 'circle' ? (
                      <ellipse
                        cx={0}
                        cy={0}
                        rx={w / 2}
                        ry={h / 2}
                        fill={style.fill}
                        stroke={style.stroke === 'none' ? undefined : style.stroke}
                        strokeWidth={style.stroke === 'none' ? 0 : style.strokeWidth}
                      />
                    ) : (
                      <path
                        d={nodeShapeSvgPath(shape, w, h, style.cornerRadius)}
                        fill={style.fill}
                        stroke={style.stroke === 'none' ? undefined : style.stroke}
                        strokeWidth={style.stroke === 'none' ? 0 : style.strokeWidth}
                      />
                    )}
                    <text
                      textAnchor={alignCenter ? 'middle' : 'start'}
                      fontFamily={style.fontStack}
                      fontSize={font}
                      fontWeight={style.fontWeight}
                      fontStyle={style.fontStyle}
                      fill={style.titleColor}
                      pointerEvents="none"
                    >
                      {lines.map((line, idx) => (
                        <tspan key={`${node.id}-t-${idx}`} x={alignCenter ? 0 : -w / 2 + 14} y={startTextY + idx * titleLineH}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                    {subLines.length > 0 && (
                      <text
                        textAnchor={alignCenter ? 'middle' : 'start'}
                        fontFamily={style.fontStack}
                        fontSize={subFont}
                        fontWeight={500}
                        fontStyle={style.fontStyle}
                        fill={style.subtitleColor}
                        pointerEvents="none"
                      >
                        {subLines.map((line, idx) => (
                          <tspan key={`${node.id}-s-${idx}`} x={alignCenter ? 0 : -w / 2 + 14} y={startTextY + lines.length * titleLineH + 2 + idx * subLineH}>
                            {line}
                          </tspan>
                        ))}
                      </text>
                    )}
                  </>
                )}

                {(isSelected || isConnectSource) && (
                  shape === 'circle' ? (
                    <ellipse cx={0} cy={0} rx={w / 2 + 5} ry={h / 2 + 5} fill="none" stroke={isConnectSource ? '#2563eb' : '#0a9f62'} strokeWidth="2.2" strokeDasharray="5 3" pointerEvents="none" />
                  ) : shape === 'diamond' ? (
                    <path d={nodeShapeSvgPath('diamond', w + 10, h + 10, 0)} fill="none" stroke={isConnectSource ? '#2563eb' : '#0a9f62'} strokeWidth="2.2" strokeDasharray="5 3" pointerEvents="none" />
                  ) : (
                    <rect x={-w / 2 - 4} y={-h / 2 - 4} width={w + 8} height={h + 8} rx={Math.max(6, style.cornerRadius + 3)} fill="none" stroke={isConnectSource ? '#2563eb' : '#0a9f62'} strokeWidth="2.2" strokeDasharray="5 3" pointerEvents="none" />
                  )
                )}
              </g>
            })}

            {!isComparison && addBubblePosition && (
              <g
                className="mindcloud-add-bubble"
                transform={`translate(${addBubblePosition.x} ${addBubblePosition.y})`}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => { event.stopPropagation(); addChild(selectedId) }}
                role="button"
                aria-label="Add a child box"
              >
                <circle r="11" fill="#0a9f62" />
                <path d="M-4.5 0h9M0-4.5v9" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}
          </g>
        </svg>

        {/* Inline Box / Table Cell Direct Text Editor Overlay */}
        {inlineEdit && inlineOverlayBox && (
          <div
            className="mindcloud-inline-editor"
            style={{
              left: `${inlineOverlayBox.left}px`,
              top: `${inlineOverlayBox.top}px`,
              width: `${inlineOverlayBox.width}px`,
              minHeight: `${inlineOverlayBox.minHeight}px`,
            }}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
          >
            {inlineEdit.type === 'node' ? (
              <>
                <input
                  ref={inlineTitleRef}
                  type="text"
                  className="mindcloud-inline-title"
                  value={inlineEdit.text}
                  maxLength={140}
                  placeholder="Box title…"
                  onChange={(event) => setInlineEdit((prev) => ({ ...prev, text: event.target.value }))}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      commitInlineEdit()
                    } else if (event.key === 'Escape') {
                      event.preventDefault()
                      setInlineEdit(null)
                    }
                  }}
                />
                <input
                  type="text"
                  className="mindcloud-inline-sub"
                  value={inlineEdit.subtitle}
                  maxLength={180}
                  placeholder="Optional description / subtitle…"
                  onChange={(event) => setInlineEdit((prev) => ({ ...prev, subtitle: event.target.value }))}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      commitInlineEdit()
                    } else if (event.key === 'Escape') {
                      event.preventDefault()
                      setInlineEdit(null)
                    }
                  }}
                />
                <div className="mindcloud-inline-bar">
                  <small>Enter to save · Esc to cancel</small>
                  <button type="button" onClick={commitInlineEdit}>Done</button>
                </div>
              </>
            ) : (
              <>
                <textarea
                  ref={inlineTitleRef}
                  className="mindcloud-inline-cell"
                  rows={3}
                  maxLength={inlineEdit.isHeader ? 60 : 260}
                  value={inlineEdit.text}
                  placeholder="Type cell text…"
                  onChange={(event) => setInlineEdit((prev) => ({ ...prev, text: event.target.value }))}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      commitInlineEdit()
                    } else if (event.key === 'Escape') {
                      event.preventDefault()
                      setInlineEdit(null)
                    }
                  }}
                />
                <div className="mindcloud-inline-bar">
                  <small>Enter saves · Shift+Enter new line</small>
                  <button type="button" onClick={commitInlineEdit}>Done</button>
                </div>
              </>
            )}
          </div>
        )}

        <p className="mindcloud-hint">
          {isComparison
            ? 'Double-click any cell to edit directly · Drag empty canvas to pan · Scroll to zoom'
            : 'Double-click any box to type directly · Shift+Click to multi-select & align · Click any arrow to customize · Use Arrow tool for multiple arrows'}
        </p>
        {notice && <p className="mindcloud-notice" role="status">{notice}</p>}
      </div>

      <aside className="mindcloud-inspector">
        {isComparison ? (
          <section className="mindcloud-panel">
            <div className="mindcloud-panel-head">
              <h2>Comparison Table</h2>
              <span>{table.rows.length} rows · {table.headers.length} cols</span>
            </div>
            <p className="mindcloud-path" title={selectedCellTitle}>{selectedCellTitle}</p>

            <label className="mindcloud-field">
              Cell content
              <textarea
                ref={cellEditorRef}
                rows={3}
                maxLength={selectedCell.isHeader ? 60 : 260}
                value={selectedCellValue}
                onChange={(event) => updateTableCell(event.target.value)}
                placeholder="Type cell text…"
              />
            </label>

            <label className="mindcloud-field">
              Table heading (optional)
              <input
                type="text"
                maxLength={80}
                value={table.caption || ''}
                onChange={(event) => updateTableProps({ caption: event.target.value.slice(0, 80) })}
                placeholder="e.g. AI vs ML vs DL"
              />
            </label>

            <div className="mindcloud-field">
              <span>Table Font & Colours</span>
              <div className="mindcloud-font-row">
                <select
                  value={table.fontFamily || 'sans'}
                  onChange={(event) => updateTableProps({ fontFamily: event.target.value })}
                  aria-label="Table font family"
                >
                  {FONT_FAMILIES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                </select>
                <input
                  type="number"
                  min={11}
                  max={20}
                  value={table.fontSize || 13}
                  onChange={(event) => updateTableProps({ fontSize: clamp(Number(event.target.value) || 13, 11, 20) })}
                  aria-label="Table font size"
                />
              </div>
              <div className="mindcloud-color-pickers">
                <label className="mindcloud-color-pill">
                  <input type="color" value={table.headerBg || theme.tableHeader || '#0077d4'} onChange={(event) => updateTableProps({ headerBg: event.target.value })} />
                  <span>Header Box</span>
                </label>
                <label className="mindcloud-color-pill">
                  <input type="color" value={table.headerText || '#ffffff'} onChange={(event) => updateTableProps({ headerText: event.target.value })} />
                  <span>Header Text</span>
                </label>
                <label className="mindcloud-color-pill">
                  <input type="color" value={table.cellText || '#1e293b'} onChange={(event) => updateTableProps({ cellText: event.target.value })} />
                  <span>Cell Text</span>
                </label>
              </div>
            </div>

            <div className="mindcloud-node-actions">
              <button type="button" onClick={addTableRow}><Plus size={13} /> Add row</button>
              <button type="button" onClick={addTableColumn}><Plus size={13} /> Add column</button>
              <button type="button" className="danger-half" onClick={deleteTableRow} disabled={selectedCell.isHeader || table.rows.length <= 1}>
                <Trash2 size={13} /> Del row
              </button>
              <button type="button" className="danger-half" onClick={deleteTableColumn} disabled={selectedCell.col === 0 || table.headers.length <= 2}>
                <Trash2 size={13} /> Del col
              </button>
            </div>
          </section>
        ) : selectedEdge ? (
          <section className="mindcloud-panel">
            <div className="mindcloud-panel-head">
              <h2><ArrowRight size={13} /> Arrow Style</h2>
              <span>{selectedEdge.isCustomLink ? 'Custom arrow' : 'Branch arrow'}</span>
            </div>

            <label className="mindcloud-field">
              Arrow Label
              <input
                type="text"
                maxLength={60}
                value={selectedEdge.label || ''}
                onChange={(event) => updateSelectedEdge({ label: event.target.value.slice(0, 60) })}
                placeholder="e.g. Yes, No, produces, leads to…"
              />
            </label>

            <div className="mindcloud-field">
              <span>Arrowhead Direction</span>
              <div className="mindcloud-shape-grid cols-3">
                {ARROW_DIRECTIONS.map((dir) => (
                  <button
                    key={dir.id}
                    type="button"
                    className={`mindcloud-chip ${(selectedEdge.direction || 'end') === dir.id ? 'is-active' : ''}`}
                    onClick={() => updateSelectedEdge({ direction: dir.id })}
                  >
                    {dir.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mindcloud-field">
              <span>Line Style</span>
              <div className="mindcloud-shape-grid cols-3">
                {ARROW_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`mindcloud-chip ${(selectedEdge.style || 'solid') === st.id ? 'is-active' : ''}`}
                    onClick={() => updateSelectedEdge({ style: st.id })}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mindcloud-field">
              <span>Path Shape</span>
              <div className="mindcloud-shape-grid">
                {ARROW_ROUTES.map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    className={`mindcloud-chip ${(selectedEdge.route || 'auto') === rt.id ? 'is-active' : ''}`}
                    onClick={() => updateSelectedEdge({ route: rt.id })}
                  >
                    {rt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mindcloud-color-pickers">
              <label className="mindcloud-color-pill">
                <input
                  type="color"
                  value={selectedEdge.color || theme.edge || '#1e293b'}
                  onChange={(event) => updateSelectedEdge({ color: event.target.value })}
                />
                <span>Arrow Colour</span>
              </label>
              {selectedEdge.color && (
                <button type="button" className="mindcloud-clear-btn" onClick={() => updateSelectedEdge({ color: '' })}>Reset</button>
              )}
            </div>

            <div className="mindcloud-node-actions">
              <button type="button" onClick={() => { setSelectedEdgeId(null); selectSingleNode(selectedEdge.to) }}>Select Target</button>
              {selectedEdge.isCustomLink ? (
                <button type="button" className="danger-half" onClick={() => removeCrossLink(selectedEdge.id)}>
                  <Trash2 size={13} /> Delete Arrow
                </button>
              ) : (
                <button type="button" onClick={() => { setSelectedEdgeId(null); selectSingleNode(selectedEdge.from) }}>Select Source</button>
              )}
            </div>
          </section>
        ) : (
          <section className="mindcloud-panel">
            <div className="mindcloud-panel-head">
              <h2>Box & Text</h2>
              <span>{nodes.length} boxes · depth {depth}</span>
            </div>
            <p className="mindcloud-path" title={trail}>{trail}</p>

            {selected && (
              <button type="button" className="mindcloud-inline-trigger" onClick={() => openInlineNodeEdit(selected)}>
                <Edit3 size={12} /> Edit text directly inside box (Double-click)
              </button>
            )}

            <label className="mindcloud-field">
              Title
              <textarea
                ref={editorRef}
                rows={2}
                maxLength={140}
                value={selected ? selected.text : ''}
                onChange={(event) => updateSelectedNodes({ text: event.target.value.replace(/[\r\n]+/g, ' ').slice(0, 140) })}
                placeholder={selected ? 'Type box title…' : 'Click a box on the canvas'}
                disabled={!selected}
              />
            </label>

            <label className="mindcloud-field">
              Subtitle / Body Text
              <input
                type="text"
                maxLength={180}
                value={selected?.subtitle || ''}
                onChange={(event) => updateSelectedNodes({ subtitle: event.target.value.slice(0, 180) })}
                placeholder="Optional note or split-card body…"
                disabled={!selected}
              />
            </label>

            {selected && selected.parentId && (
              <label className="mindcloud-field">
                Branch Arrow Label
                <input
                  type="text"
                  maxLength={60}
                  value={selected.edgeLabel || ''}
                  onChange={(event) => updateSelectedNodes({ edgeLabel: event.target.value.slice(0, 60) })}
                  placeholder="e.g. Yes, No, produces, Invalid…"
                />
              </label>
            )}

            {selected && (
              <>
                <div className="mindcloud-field">
                  <span><Type size={11} /> Font, Size & Font Colour</span>
                  <div className="mindcloud-font-row">
                    <select
                      value={selected.fontFamily || 'sans'}
                      onChange={(event) => updateSelectedNodes({ fontFamily: event.target.value }, true)}
                      aria-label="Font family"
                    >
                      {FONT_FAMILIES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                    </select>
                    <input
                      type="number"
                      min={10}
                      max={32}
                      value={activeFontSize}
                      onChange={(event) => updateSelectedNodes({ fontSize: clamp(Number(event.target.value) || 14, 10, 32) }, true)}
                      aria-label="Font size"
                      title="Font size (px)"
                    />
                    <button
                      type="button"
                      className={`mindcloud-mini-toggle ${selected.fontWeight === 'bold' ? 'is-active' : ''}`}
                      onClick={() => updateSelectedNodes({ fontWeight: selected.fontWeight === 'bold' ? 'normal' : 'bold' }, true)}
                      title="Toggle bold"
                      aria-label="Toggle bold"
                    >
                      <Bold size={12} />
                    </button>
                    <button
                      type="button"
                      className={`mindcloud-mini-toggle ${selected.fontStyle === 'italic' ? 'is-active' : ''}`}
                      onClick={() => updateSelectedNodes({ fontStyle: selected.fontStyle === 'italic' ? '' : 'italic' }, true)}
                      title="Toggle italic"
                      aria-label="Toggle italic"
                    >
                      <Italic size={12} />
                    </button>
                  </div>

                  <div className="mindcloud-color-pickers">
                    <label className="mindcloud-color-pill">
                      <input
                        type="color"
                        value={activeTextColorValue}
                        onChange={(event) => updateSelectedNodes({ textColor: event.target.value }, true)}
                      />
                      <span>Font Colour</span>
                    </label>
                    {selected.subtitle && (
                      <label className="mindcloud-color-pill">
                        <input
                          type="color"
                          value={activeSubColorValue}
                          onChange={(event) => updateSelectedNodes({ subtitleColor: event.target.value }, true)}
                        />
                        <span>Body Text</span>
                      </label>
                    )}
                    {(selected.textColor || selected.subtitleColor) && (
                      <button
                        type="button"
                        className="mindcloud-clear-btn"
                        onClick={() => updateSelectedNodes({ textColor: '', subtitleColor: '' }, true)}
                      >
                        Auto
                      </button>
                    )}
                  </div>

                  <div className="mindcloud-swatches">
                    {TEXT_COLOR_SWATCHES.map((sw) => {
                      const active = (selected.textColor || '') === sw.id
                      return (
                        <button
                          key={`txt-${sw.id || 'auto'}`}
                          type="button"
                          className={`mindcloud-swatch ${active ? 'is-active' : ''}`}
                          onClick={() => updateSelectedNodes({ textColor: sw.id }, true)}
                          title={`Font: ${sw.name}`}
                          style={sw.id ? { background: sw.id } : undefined}
                        >
                          {!sw.id && 'A'}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="mindcloud-field">
                  <span>Box Shape & Box Colour</span>
                  <div className="mindcloud-shape-grid">
                    {NODE_SHAPES.map((shapeOpt) => {
                      const active = (selected.shape || 'auto') === shapeOpt.id
                      return (
                        <button
                          key={shapeOpt.id}
                          type="button"
                          className={`mindcloud-chip ${active ? 'is-active' : ''}`}
                          onClick={() => updateSelectedNodes({ shape: shapeOpt.id }, true)}
                        >
                          {shapeOpt.label}
                        </button>
                      )
                    })}
                  </div>

                  <div className="mindcloud-color-pickers">
                    <label className="mindcloud-color-pill">
                      <input
                        type="color"
                        value={activeNodeColorValue}
                        onChange={(event) => updateSelectedNodes({ boxColor: event.target.value, color: '' }, true)}
                      />
                      <span>Box Colour</span>
                    </label>
                    <label className="mindcloud-color-pill">
                      <input
                        type="color"
                        value={activeBorderColorValue}
                        onChange={(event) => updateSelectedNodes({ borderColor: event.target.value }, true)}
                      />
                      <span>Border</span>
                    </label>
                    {(selected.boxColor || selected.borderColor || selected.color) && (
                      <button
                        type="button"
                        className="mindcloud-clear-btn"
                        onClick={() => updateSelectedNodes({ boxColor: '', borderColor: '', color: '' }, true)}
                      >
                        Auto
                      </button>
                    )}
                  </div>

                  <div className="mindcloud-swatches">
                    {NODE_COLORS.map((swatch) => {
                      const active = !selected.boxColor && (selected.color || '') === swatch.id
                      return (
                        <button
                          key={swatch.id || 'auto'}
                          type="button"
                          className={`mindcloud-swatch ${active ? 'is-active' : ''}`}
                          onClick={() => updateSelectedNodes({ color: swatch.id, boxColor: '' }, true)}
                          title={`Box: ${swatch.name}`}
                          aria-label={`Box color: ${swatch.name}`}
                          style={swatch.fill ? { background: swatch.fill } : undefined}
                        >
                          {!swatch.fill && 'A'}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {Boolean(selected.subtitle) && (selected.shape === 'card' || (!selected.shape && layoutType === 'hierarchy')) && (
                  <div className="mindcloud-row">
                    <span>Card body</span>
                    <div className="mindcloud-segmented">
                      <button
                        type="button"
                        className={selected.cardFill !== 'solid' ? 'is-active' : ''}
                        onClick={() => updateSelectedNodes({ cardFill: undefined }, true)}
                      >
                        Split white
                      </button>
                      <button
                        type="button"
                        className={selected.cardFill === 'solid' ? 'is-active' : ''}
                        onClick={() => updateSelectedNodes({ cardFill: 'solid' }, true)}
                      >
                        Solid tint
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="mindcloud-node-actions">
              <button type="button" onClick={() => addChild()} disabled={!selected}><Plus size={13} /> Child</button>
              <button type="button" onClick={addSibling} disabled={!selected || !selected.parentId}><Plus size={13} /> Sibling</button>
              <button type="button" onClick={addFreeBox}><Square size={12} /> Free Box</button>
              <button type="button" className="danger-half" onClick={deleteSelected} disabled={!selected || (!selected.parentId && !selected.free && selectedIds.length <= 1)}>
                <Trash2 size={13} /> Delete
              </button>
            </div>

            {selected && nodes.length > 1 && (
              <div className="mindcloud-crosslinks">
                <div className="mindcloud-subhead">
                  <span><Share2 size={12} /> Multiple Arrows</span>
                  <button
                    type="button"
                    className={`mindcloud-mini-pill ${connectMode ? 'is-active' : ''}`}
                    onClick={() => {
                      setConnectMode((prev) => !prev)
                      setConnectFromId(connectMode ? null : selected.id)
                    }}
                  >
                    {connectMode ? 'Stop Drawing' : 'Draw on Canvas'}
                  </button>
                </div>
                <div className="mindcloud-crosslink-form">
                  <select
                    value={linkTargetId}
                    onChange={(event) => setLinkTargetId(event.target.value)}
                    aria-label="Connect arrow to box"
                  >
                    <option value="">Add arrow to box…</option>
                    {nodes.filter((n) => n.id !== selected.id).map((n) => (
                      <option key={n.id} value={n.id}>{n.text.slice(0, 34)}</option>
                    ))}
                  </select>
                  <div className="mindcloud-arrow-opts">
                    <select value={linkDirection} onChange={(event) => setLinkDirection(event.target.value)} aria-label="Arrow direction">
                      {ARROW_DIRECTIONS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                    </select>
                    <select value={linkStyle} onChange={(event) => setLinkStyle(event.target.value)} aria-label="Arrow line style">
                      {ARROW_STYLES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                    </select>
                  </div>
                  <input
                    type="text"
                    maxLength={60}
                    value={linkLabel}
                    onChange={(event) => setLinkLabel(event.target.value)}
                    placeholder="Arrow label (optional)"
                  />
                  <button type="button" onClick={addCrossLinkFromForm} disabled={!linkTargetId}>
                    <Plus size={12} /> Add Arrow
                  </button>
                </div>
                {selectedLinks.length > 0 && (
                  <ul className="mindcloud-crosslink-list">
                    {selectedLinks.map((lk) => {
                      const fromNode = nodes.find((n) => n.id === lk.from)
                      const toNode = nodes.find((n) => n.id === lk.to)
                      const arrowGlyph = lk.direction === 'both' ? '↔' : lk.direction === 'none' ? '—' : '→'
                      return (
                        <li key={lk.id}>
                          <button
                            type="button"
                            className="mindcloud-link-select"
                            onClick={() => { setSelectedEdgeId(lk.id); setSelectedId(null); setSelectedIds([]) }}
                            title="Click to customize arrow"
                          >
                            {fromNode?.text.slice(0, 12)} {arrowGlyph} {toNode?.text.slice(0, 12)}
                            {lk.label ? ` (${lk.label})` : ''}
                          </button>
                          <button type="button" className="mindcloud-link-del" onClick={() => removeCrossLink(lk.id)} aria-label="Remove arrow"><X size={12} /></button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )}
          </section>
        )}

        {!isComparison && (
          <section className="mindcloud-panel">
            <div className="mindcloud-panel-head">
              <h2><AlignLeft size={12} /> Alignment</h2>
              <span>{selectedIds.length > 1 ? `${selectedIds.length} selected` : 'Tidy up'}</span>
            </div>
            <p className="mindcloud-align-tip">
              {selectedIds.length > 1
                ? `Aligning ${selectedIds.length} selected boxes.`
                : 'Shift+Click boxes to pick exact ones, or align siblings/all directly.'}
            </p>
            <div className="mindcloud-align-grid">
              <button type="button" onClick={() => alignBoxes('left')} title="Align left edges">Left</button>
              <button type="button" onClick={() => alignBoxes('centerX')} title="Align horizontal centers">Center H</button>
              <button type="button" onClick={() => alignBoxes('right')} title="Align right edges">Right</button>
              <button type="button" onClick={() => alignBoxes('top')} title="Align top edges">Top</button>
              <button type="button" onClick={() => alignBoxes('centerY')} title="Align vertical middles">Middle V</button>
              <button type="button" onClick={() => alignBoxes('bottom')} title="Align bottom edges">Bottom</button>
            </div>
            <div className="mindcloud-align-row">
              <button type="button" onClick={() => alignBoxes('distributeH')} title="Even horizontal spacing (3+ boxes)">Space H</button>
              <button type="button" onClick={() => alignBoxes('distributeV')} title="Even vertical spacing (3+ boxes)">Space V</button>
              <button type="button" onClick={selectAllBoxes} title="Select all boxes on canvas">Select All</button>
            </div>
            <button type="button" className="mindcloud-auto-align" onClick={autoArrange}>
              <LayoutGrid size={13} /> Auto-Align Whole Diagram {hasOffsets ? '(Reset Drags)' : ''}
            </button>
          </section>
        )}

        <section className="mindcloud-panel">
          <div className="mindcloud-panel-head">
            <h2><Layers size={12} /> Templates & Scratch</h2>
            <span>{filteredTemplates.length} ready</span>
          </div>
          <button type="button" className="mindcloud-scratch-card" onClick={() => startFromScratch(layoutType)}>
            <Sparkles size={14} />
            <div>
              <strong>Create From Scratch (Blank)</strong>
              <small>Start empty in {DIAGRAM_TYPES.find((t) => t.id === layoutType)?.label || 'current'} mode</small>
            </div>
          </button>
          <div className="mindcloud-filter-pills">
            <button type="button" className={templateFilter === 'all' ? 'is-active' : ''} onClick={() => setTemplateFilter('all')}>All</button>
            {DIAGRAM_TYPES.map((type) => (
              <button
                key={type.id}
                type="button"
                className={templateFilter === type.id ? 'is-active' : ''}
                onClick={() => setTemplateFilter(type.id)}
              >
                {type.shortLabel}
              </button>
            ))}
          </div>
          <div className="mindcloud-templates">
            {filteredTemplates.map((template) => {
              const typeLabel = DIAGRAM_TYPES.find((t) => t.id === template.layoutType)?.shortLabel || template.layoutType
              return (
                <button key={template.id} type="button" onClick={() => applyTemplate(template)}>
                  <span className="mindcloud-tpl-badge">{typeLabel}</span>
                  <strong>{template.title}</strong>
                  <small>{template.summary}</small>
                </button>
              )
            })}
          </div>
        </section>

        <section className="mindcloud-panel">
          <div className="mindcloud-panel-head"><h2>Theme & Canvas</h2><span>{theme.name}</span></div>
          <div className="mindcloud-themes">
            {THEMES.map((entry) => <button key={entry.id} type="button" className={`mindcloud-theme ${entry.id === theme.id ? 'is-active' : ''}`} onClick={() => setThemeId(entry.id)} aria-pressed={entry.id === theme.id} aria-label={`${entry.name} theme`}>
              <span className="mindcloud-theme-chip" style={{ background: entry.canvas, borderColor: entry.border || entry.palette[0] }}>
                <i style={{ background: entry.root }} /><i style={{ background: entry.palette[0] }} /><i style={{ background: entry.palette[1] }} />
              </span>
              <small>{entry.name}</small>
            </button>)}
          </div>
          <div className="mindcloud-row">
            <span>Background</span>
            <div className="mindcloud-segmented">
              <button type="button" className={background === 'dots' ? 'is-active' : ''} onClick={() => setBackground('dots')}>Dots</button>
              <button type="button" className={background === 'grid' ? 'is-active' : ''} onClick={() => setBackground('grid')}>Grid</button>
              <button type="button" className={background === 'plain' ? 'is-active' : ''} onClick={() => setBackground('plain')}>Plain</button>
            </div>
          </div>
        </section>

        <section className="mindcloud-panel">
          <div className="mindcloud-panel-head"><h2>Export</h2><span>2× PNG & SVG</span></div>
          <div className="mindcloud-export">
            <button type="button" className="mindcloud-download wide" onClick={exportPng} disabled={exporting}><Download size={15} /> Download PNG</button>
            <div className="mindcloud-export-row">
              <button type="button" onClick={exportSvg}>Export SVG</button>
              <button type="button" onClick={downloadJson}>Save .json</button>
            </div>
            <div className="mindcloud-export-row">
              <button type="button" onClick={() => importRef.current?.click()}>Load .json</button>
              <button type="button" className="mindcloud-reset-inline" onClick={() => applyTemplate(TEMPLATES[0])}><RotateCcw size={13} /> Sample</button>
              <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={(event) => { void importMap(event.currentTarget.files?.[0] ?? null); event.currentTarget.value = '' }} />
            </div>
            <p>Everything stays in your browser. Nothing is uploaded.</p>
          </div>
        </section>
      </aside>
    </div>
  </section>
}
