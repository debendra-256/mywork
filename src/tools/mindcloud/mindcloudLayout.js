import { cloneTable, getFontFamily, getNodeColorPreset } from './mindcloudData'

export const FONT_STACK = 'Inter, "Segoe UI", system-ui, sans-serif'
export const EXPORT_FONT_STACK = 'Inter, Segoe UI, system-ui, sans-serif'

const NODE_GAP_X = 62
const NODE_GAP_Y = 14

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]))
}

export function wrapText(text, maxChars, maxLines = 4) {
  const raw = String(text ?? '').replace(/\r/g, '').trim()
  if (!raw) return ['']
  const paragraphs = raw.split('\n')
  const lines = []

  for (const para of paragraphs) {
    const words = para.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
    if (!words.length) continue
    let current = ''
    for (let i = 0; i < words.length; i += 1) {
      let word = words[i]
      if (word.length > maxChars && !current) {
        while (word.length > maxChars && lines.length < maxLines - 1) {
          lines.push(word.slice(0, maxChars))
          word = word.slice(maxChars)
        }
        current = word
        continue
      }
      const candidate = current ? `${current} ${word}` : word
      if (!current || candidate.length <= maxChars) {
        current = candidate
      } else {
        lines.push(current)
        if (lines.length >= maxLines - 1) {
          const rest = [word, ...words.slice(i + 1)].join(' ')
          lines.push(rest.length > maxChars ? `${rest.slice(0, maxChars - 1).trimEnd()}…` : rest)
          return lines
        }
        current = word
      }
    }
    if (current) {
      lines.push(current)
      if (lines.length >= maxLines) return lines.slice(0, maxLines)
    }
  }

  return lines.length ? lines : ['']
}

export function resolveShape(node, layoutType, isRoot, hasSubtitle) {
  if (node.shape && node.shape !== 'auto') return node.shape
  if (layoutType === 'hierarchy') {
    if (isRoot) return 'box'
    return hasSubtitle ? 'card' : 'box'
  }
  if (layoutType === 'flowchart') return 'box'
  if (layoutType === 'process') {
    if (isRoot) return 'pill'
    return hasSubtitle ? 'card' : 'rounded'
  }
  if (layoutType === 'concept') {
    if (isRoot) return 'pill'
    return hasSubtitle ? 'card' : 'rounded'
  }
  if (layoutType === 'cycle') {
    if (isRoot) return 'circle'
    return hasSubtitle ? 'card' : 'rounded'
  }
  return hasSubtitle ? 'card' : 'rounded'
}

export function measureNode(node, isRoot, layoutType, level = 0) {
  const subtitle = String(node.subtitle || '').trim()
  const hasSubtitle = Boolean(subtitle)
  const shape = resolveShape(node, layoutType, isRoot, hasSubtitle)

  const defaultFont = layoutType === 'hierarchy' && isRoot
    ? 20
    : isRoot
      ? 15.5
      : 13.5
  const titleFont = Number.isFinite(Number(node.fontSize)) && Number(node.fontSize) >= 10
    ? clamp(Number(node.fontSize), 10, 32)
    : defaultFont
  const subFont = clamp(Math.round(titleFont * 0.82 * 10) / 10, 10, 20)
  const titleLineH = Math.round(titleFont * 1.28)
  const subLineH = Math.round(subFont * 1.32)

  const fontScale = titleFont / 14
  const baseMaxChars = shape === 'diamond'
    ? 18
    : layoutType === 'hierarchy' && isRoot
      ? 38
      : layoutType === 'hierarchy' && level >= 2
        ? 26
        : layoutType === 'flowchart'
          ? 24
          : 24
  const titleMaxChars = Math.max(10, Math.round(baseMaxChars / Math.max(0.85, Math.min(1.45, fontScale))))

  const titleLines = wrapText(node.text || 'Untitled', titleMaxChars, 4)
  const subLines = hasSubtitle ? wrapText(subtitle, layoutType === 'hierarchy' && level >= 2 ? 32 : 24, 4) : []

  const longestTitle = Math.max(...titleLines.map((l) => l.length), 4)
  const longestSub = subLines.length ? Math.max(...subLines.map((l) => l.length)) : 0

  const charFactor = node.fontFamily === 'mono' || node.fontFamily === 'wide' ? 0.64 : 0.59
  const titleW = longestTitle * titleFont * charFactor + 32
  const subW = subLines.length ? longestSub * subFont * 0.56 + 28 : 0

  const maxW = layoutType === 'hierarchy' && isRoot ? 520 : Math.max(264, Math.round(252 * Math.max(1, fontScale)))
  let w = Math.round(clamp(Math.max(titleW, subW), isRoot ? 148 : 124, maxW))
  let headerH = Math.round(titleLines.length * titleLineH + (layoutType === 'hierarchy' && isRoot ? 24 : 18))
  let bodyH = subLines.length ? Math.round(subLines.length * subLineH + 16) : 0
  let h = headerH + bodyH

  if (shape === 'card' && hasSubtitle) {
    if (node.cardFill === 'solid') {
      headerH = Math.round(titleLines.length * titleLineH + 10)
      bodyH = Math.round(subLines.length * subLineH + 10)
      h = headerH + bodyH + 6
    } else {
      headerH = Math.round(titleLines.length * titleLineH + 18)
      bodyH = Math.round(subLines.length * subLineH + 18)
      h = headerH + bodyH
    }
    w = Math.round(clamp(Math.max(titleW, subW), level === 1 ? 168 : 176, Math.max(260, maxW)))
  } else if (shape === 'diamond') {
    const textW = Math.max(longestTitle * titleFont * charFactor, longestSub * subFont * 0.55)
    const textH = titleLines.length * titleLineH + (subLines.length ? subLines.length * subLineH + 4 : 0)
    w = Math.round(clamp(textW * 1.65 + 48, 178, 340))
    h = Math.round(clamp(textH * 1.75 + 44, 102, 196))
  } else if (shape === 'parallelogram') {
    w = Math.round(clamp(Math.max(titleW, subW) + 34, 148, Math.max(280, maxW)))
    h = Math.max(h, 48)
  } else if (shape === 'circle') {
    const textW = Math.max(titleW, subW)
    w = Math.round(clamp(textW + 24, isRoot ? 156 : 132, Math.max(250, maxW)))
    h = Math.round(clamp(Math.max(h + 18, isRoot ? 92 : 66), 62, 176))
  } else if (shape === 'pill') {
    w = Math.round(clamp(Math.max(titleW, subW) + 20, isRoot ? 148 : 120, Math.max(340, maxW)))
    h = Math.max(h, isRoot ? 50 : 44)
  } else if (layoutType === 'flowchart') {
    w = Math.round(clamp(Math.max(titleW, subW) + 12, 176, Math.max(290, maxW)))
    h = Math.max(h, 54)
  } else {
    h = Math.max(h, isRoot ? 50 : 44)
  }

  return {
    lines: titleLines,
    subLines,
    w,
    h,
    headerH,
    bodyH,
    font: titleFont,
    subFont,
    titleLineH,
    subLineH,
    shape,
    hasSubtitle,
  }
}

export function resolveNodeStyle(node, position, layoutType, theme) {
  const isRoot = position.level === 0
  const isBranch = position.level === 1
  const preset = getNodeColorPreset(node.color)
  const paletteColor = position.colorIndex >= 0
    ? theme.palette[position.colorIndex % theme.palette.length]
    : theme.root
  const isTextbook = theme.cardMode === 'textbook'
  const shape = position.shape
  const fontPreset = getFontFamily(node.fontFamily)

  let fill = '#ffffff'
  let headerFill = paletteColor
  let bodyFill = '#ffffff'
  let stroke = theme.border || paletteColor
  let strokeWidth = 1.6
  let titleColor = '#1f2937'
  let subtitleColor = theme.subtitleText || '#4b5563'
  const cornerRadius = shape === 'box' ? 3 : shape === 'card' ? (isTextbook ? 3 : 10) : isRoot ? 15 : 12
  let isSplitCard = false
  let isSolidCard = false
  let dividerColor = 'none'

  if (shape === 'card' && position.hasSubtitle) {
    if (node.boxColor) {
      headerFill = node.boxColor
      bodyFill = node.cardFill === 'solid' ? node.boxColor : '#ffffff'
      titleColor = isTextbook ? '#0b1f7a' : '#1f2937'
      stroke = isTextbook ? '#111827' : node.boxColor
      strokeWidth = isTextbook ? 2 : 1.6
    } else if (preset) {
      headerFill = preset.header
      titleColor = preset.text
      bodyFill = node.cardFill === 'solid' ? preset.header : '#ffffff'
      stroke = isTextbook ? '#111827' : (preset.fill === preset.header ? preset.fill : '#64748b')
      strokeWidth = isTextbook ? 2 : 1.5
    } else if (isTextbook) {
      headerFill = isRoot ? theme.root : paletteColor
      bodyFill = node.cardFill === 'solid' ? headerFill : '#ffffff'
      titleColor = '#0b1f7a'
      stroke = '#111827'
      strokeWidth = 2
    } else {
      headerFill = isRoot ? theme.root : paletteColor
      bodyFill = node.cardFill === 'solid' ? `${headerFill}1a` : '#ffffff'
      titleColor = node.cardFill === 'solid' ? '#1e293b' : '#ffffff'
      stroke = headerFill
      strokeWidth = 1.6
    }
    fill = bodyFill
    isSplitCard = node.cardFill !== 'solid'
    isSolidCard = node.cardFill === 'solid'
    dividerColor = isTextbook ? '#111827' : `${stroke}55`
  } else if (node.boxColor) {
    fill = node.boxColor
    headerFill = node.boxColor
    bodyFill = node.boxColor
    titleColor = '#111827'
    subtitleColor = theme.subtitleText || '#374151'
    stroke = isTextbook ? '#111827' : '#33415566'
    strokeWidth = isTextbook ? 2 : 1.5
  } else if (preset) {
    fill = preset.fill
    headerFill = preset.fill
    bodyFill = preset.fill
    titleColor = preset.text
    subtitleColor = preset.text === '#ffffff' ? '#e2e8f0' : (theme.subtitleText || '#374151')
    stroke = isTextbook ? '#111827' : (preset.text === '#ffffff' ? '#1e40af44' : '#33415555')
    strokeWidth = isTextbook ? 2.1 : 1.5
  } else if (isTextbook) {
    fill = isRoot ? theme.root : isBranch ? paletteColor : '#ffffff'
    titleColor = isRoot ? (theme.rootText || '#0b1f7a') : '#0b1f7a'
    stroke = '#111827'
    strokeWidth = isRoot ? 2.2 : 1.8
  } else if (layoutType === 'flowchart') {
    fill = isRoot || isBranch || shape === 'diamond' ? paletteColor : theme.palette[0]
    titleColor = '#ffffff'
    subtitleColor = '#e2e8f0'
    stroke = theme.border || paletteColor
    strokeWidth = 1.5
  } else if (layoutType === 'process' || layoutType === 'cycle') {
    if (isRoot) {
      fill = theme.root
      titleColor = theme.rootText || '#ffffff'
      subtitleColor = '#dbeafe'
      stroke = theme.root
    } else if (isBranch) {
      fill = paletteColor
      titleColor = '#ffffff'
      subtitleColor = '#f1f5f9'
      stroke = paletteColor
    } else {
      fill = '#ffffff'
      titleColor = '#1f2937'
      stroke = paletteColor
    }
  } else {
    fill = isRoot || isBranch ? (isRoot ? theme.root : paletteColor) : '#ffffff'
    titleColor = isRoot || isBranch ? (isRoot ? (theme.rootText || '#ffffff') : '#ffffff') : '#28313a'
    subtitleColor = isRoot || isBranch ? '#e5eef5' : (theme.subtitleText || '#52606d')
    stroke = isBranch ? 'none' : paletteColor
    strokeWidth = isBranch ? 0 : 1.5
  }

  if (node.borderColor) {
    stroke = node.borderColor
    strokeWidth = Math.max(strokeWidth, 1.8)
    if (isSplitCard) dividerColor = node.borderColor
  }
  if (node.textColor) titleColor = node.textColor
  if (node.subtitleColor) subtitleColor = node.subtitleColor

  const defaultWeight = isSplitCard || isSolidCard ? 750 : isRoot ? 750 : isBranch ? 650 : 600
  const fontWeight = node.fontWeight === 'normal' ? 450 : node.fontWeight === 'bold' ? 800 : defaultWeight
  const fontStyle = node.fontStyle === 'italic' ? 'italic' : 'normal'

  return {
    fill,
    headerFill,
    bodyFill,
    stroke,
    strokeWidth,
    titleColor,
    subtitleColor,
    cornerRadius,
    isSplitCard,
    isSolidCard,
    dividerColor,
    fontStack: fontPreset.stack,
    exportFontStack: fontPreset.exportStack,
    fontWeight,
    fontStyle,
  }
}

function buildTreeMaps(nodes) {
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const children = new Map(nodes.map((node) => [node.id, []]))
  nodes.forEach((node) => {
    if (node.parentId && byId.has(node.parentId) && node.parentId !== node.id) {
      children.get(node.parentId).push(node)
    }
  })
  const root = nodes.find((node) => (!node.parentId || !byId.has(node.parentId)) && !node.free) ?? nodes[0]
  const freeRoots = nodes.filter((node) => node.id !== root.id && (!node.parentId || !byId.has(node.parentId)))

  const levels = new Map()
  const walkLevel = (startId, startLevel) => {
    const queue = [{ id: startId, level: startLevel }]
    while (queue.length) {
      const { id, level } = queue.shift()
      if (levels.has(id)) continue
      levels.set(id, level)
      ;(children.get(id) ?? []).forEach((kid) => queue.push({ id: kid.id, level: level + 1 }))
    }
  }
  walkLevel(root.id, 0)
  freeRoots.forEach((fr) => walkLevel(fr.id, 1))
  nodes.forEach((node) => {
    if (!levels.has(node.id)) levels.set(node.id, 1)
  })
  return { byId, children, root, freeRoots, levels }
}

function placeFreeTrees(freeRoots, children, levels, layoutType, positions, edges) {
  freeRoots.forEach((fr, idx) => {
    const sz = measureNode(fr, false, layoutType, 1)
    positions.set(fr.id, { ...sz, x: 0, y: 0, side: 'right', colorIndex: idx, level: 1 })
    const kids = children.get(fr.id) ?? []
    let cursorY = sz.h / 2 + 54
    const placeKids = (parentId, cx, startY, level) => {
      const list = children.get(parentId) ?? []
      let y = startY
      list.forEach((kid) => {
        const ksz = measureNode(kid, false, layoutType, level)
        const cy = y + ksz.h / 2
        positions.set(kid.id, { ...ksz, x: cx, y: cy, side: 'bottom', colorIndex: idx, level })
        edges.push({
          id: `${parentId}-${kid.id}`,
          from: parentId,
          to: kid.id,
          kind: layoutType === 'mindmap' ? 'curve' : 'flow',
          label: kid.edgeLabel || '',
          direction: kid.edgeDirection || 'end',
          style: kid.edgeStyle || 'solid',
          route: kid.edgeRoute || 'auto',
          color: kid.edgeColor || '',
          nodeId: kid.id,
        })
        y += ksz.h + 44
        if ((children.get(kid.id) ?? []).length) {
          y = placeKids(kid.id, cx, y, level + 1)
        }
      })
      return y
    }
    if (kids.length) placeKids(fr.id, 0, cursorY, 2)
  })
}

function applyOffsets(nodes, positions) {
  nodes.forEach((node) => {
    const pos = positions.get(node.id)
    if (!pos) return
    pos.x += Number(node.offsetX) || 0
    pos.y += Number(node.offsetY) || 0
  })
}

function edgePropsFromNode(node, defaultDir = 'end') {
  return {
    label: node.edgeLabel || '',
    direction: node.edgeDirection || defaultDir,
    style: node.edgeStyle || 'solid',
    route: node.edgeRoute || 'auto',
    color: node.edgeColor || '',
    nodeId: node.id,
  }
}

function buildMindMapLayout(nodes, root, children, levels) {
  const sizes = new Map(nodes.map((n) => [n.id, measureNode(n, n.id === root.id, 'mindmap', levels.get(n.id) ?? 1)]))
  const positions = new Map()

  const span = (id) => {
    const kids = children.get(id) ?? []
    if (!kids.length) return sizes.get(id).h
    let height = 0
    kids.forEach((kid, idx) => { height += span(kid.id) + (idx ? NODE_GAP_Y : 0) })
    return Math.max(sizes.get(id).h, height)
  }

  const place = (id, x, y, side, colorIndex, level) => {
    const size = sizes.get(id)
    positions.set(id, { ...size, x, y, side, colorIndex, level })
    const kids = children.get(id) ?? []
    if (!kids.length) return
    const heights = kids.map((kid) => span(kid.id))
    const total = heights.reduce((sum, h) => sum + h, 0) + NODE_GAP_Y * (kids.length - 1)
    const dir = side === 'left' ? -1 : 1
    let cursor = y - total / 2
    kids.forEach((kid, idx) => {
      const kidSize = sizes.get(kid.id)
      const childX = x + dir * (size.w / 2 + NODE_GAP_X + kidSize.w / 2)
      place(kid.id, childX, cursor + heights[idx] / 2, side, colorIndex, level + 1)
      cursor += heights[idx] + NODE_GAP_Y
    })
  }

  const rootSize = sizes.get(root.id)
  positions.set(root.id, { ...rootSize, x: 0, y: 0, side: 'root', colorIndex: -1, level: 0 })

  const sides = { right: [], left: [] }
  ;(children.get(root.id) ?? []).forEach((kid, index) => {
    sides[index % 2 ? 'left' : 'right'].push({ kid, colorIndex: index })
  })

  ;['right', 'left'].forEach((side) => {
    const list = sides[side]
    if (!list.length) return
    const total = list.reduce((sum, item, index) => sum + span(item.kid.id) + (index ? NODE_GAP_Y : 0), 0)
    const dir = side === 'left' ? -1 : 1
    let cursor = -total / 2
    list.forEach(({ kid, colorIndex }) => {
      const kidSize = sizes.get(kid.id)
      const kidSpan = span(kid.id)
      const x = dir * (rootSize.w / 2 + NODE_GAP_X + kidSize.w / 2)
      place(kid.id, x, cursor + kidSpan / 2, side, colorIndex, 1)
      cursor += kidSpan + NODE_GAP_Y
    })
  })

  const edges = nodes
    .filter((n) => n.parentId && positions.has(n.parentId) && positions.has(n.id))
    .map((n) => ({ id: `${n.parentId}-${n.id}`, from: n.parentId, to: n.id, kind: 'curve', ...edgePropsFromNode(n, 'none') }))

  return { positions, edges }
}

function buildHierarchyLayout(nodes, root, children, levels) {
  const sizes = new Map(nodes.map((n) => [n.id, measureNode(n, n.id === root.id, 'hierarchy', levels.get(n.id) ?? 1)]))
  const positions = new Map()
  const edges = []

  const rootSize = sizes.get(root.id)
  positions.set(root.id, { ...rootSize, x: 0, y: 0, side: 'bottom', colorIndex: -1, level: 0 })

  const level1 = children.get(root.id) ?? []
  if (!level1.length) return { positions, edges }

  const SPINE_INDENT = 34
  const SUB_GAP_Y = 14
  const COL_GAP = 26

  const measureVerticalBranchWidth = (id, depthOffset = 0) => {
    const ownW = sizes.get(id).w + depthOffset
    const kids = children.get(id) ?? []
    let maxW = ownW
    kids.forEach((kid) => {
      maxW = Math.max(maxW, measureVerticalBranchWidth(kid.id, depthOffset + SPINE_INDENT))
    })
    return maxW
  }

  const colWidths = level1.map((l1) => {
    const kids = children.get(l1.id) ?? []
    let descW = 0
    kids.forEach((kid) => {
      descW = Math.max(descW, measureVerticalBranchWidth(kid.id, SPINE_INDENT))
    })
    return Math.max(sizes.get(l1.id).w, descW)
  })

  const totalWidth = colWidths.reduce((s, w) => s + w, 0) + COL_GAP * (level1.length - 1)
  const level1TopY = rootSize.h / 2 + 54
  let cursorX = -totalWidth / 2

  const placeVerticalStack = (parentId, leftEdgeX, startY, colorIndex, level) => {
    const kids = children.get(parentId) ?? []
    let yCursor = startY
    const spineX = leftEdgeX - 20
    kids.forEach((kid) => {
      const sz = sizes.get(kid.id)
      const cx = leftEdgeX + sz.w / 2
      const cy = yCursor + sz.h / 2
      positions.set(kid.id, { ...sz, x: cx, y: cy, side: 'bottom', colorIndex, level })
      edges.push({
        id: `${parentId}-${kid.id}`,
        from: parentId,
        to: kid.id,
        kind: 'ortho-spine',
        spineX,
        ...edgePropsFromNode(kid, 'end'),
      })
      yCursor += sz.h + SUB_GAP_Y
      const grandKids = children.get(kid.id) ?? []
      if (grandKids.length) {
        yCursor = placeVerticalStack(kid.id, leftEdgeX + SPINE_INDENT, yCursor + 6, colorIndex, level + 1)
      }
    })
    return yCursor
  }

  level1.forEach((l1, idx) => {
    const sz = sizes.get(l1.id)
    const colW = colWidths[idx]
    const l1X = cursorX + sz.w / 2 + Math.max(0, (colW - sz.w) * 0.15)
    const l1Y = level1TopY + sz.h / 2
    positions.set(l1.id, { ...sz, x: l1X, y: l1Y, side: 'bottom', colorIndex: idx, level: 1 })
    edges.push({
      id: `${root.id}-${l1.id}`,
      from: root.id,
      to: l1.id,
      kind: 'ortho-top-down',
      busY: rootSize.h / 2 + 24,
      ...edgePropsFromNode(l1, 'end'),
    })

    const kids = children.get(l1.id) ?? []
    if (kids.length) {
      const stackLeft = l1X - sz.w / 2 + SPINE_INDENT
      placeVerticalStack(l1.id, stackLeft, l1Y + sz.h / 2 + 28, idx, 2)
    }

    cursorX += colW + COL_GAP
  })

  return { positions, edges }
}

function buildTopDownFlowLayout(nodes, root, children, levels, layoutType) {
  const sizes = new Map(nodes.map((n) => [n.id, measureNode(n, n.id === root.id, layoutType, levels.get(n.id) ?? 1)]))
  const positions = new Map()
  const edges = []

  const GAP_X = layoutType === 'concept' ? 54 : 46
  const GAP_Y = layoutType === 'concept' ? 88 : 74

  const subWidth = (id) => {
    const kids = children.get(id) ?? []
    if (!kids.length) return sizes.get(id).w
    const total = kids.reduce((s, kid, i) => s + subWidth(kid.id) + (i ? GAP_X : 0), 0)
    return Math.max(sizes.get(id).w, total)
  }

  const place = (id, cx, topY, colorIndex, level) => {
    const sz = sizes.get(id)
    const cy = topY + sz.h / 2
    positions.set(id, { ...sz, x: cx, y: cy, side: 'bottom', colorIndex, level })
    const kids = children.get(id) ?? []
    if (!kids.length) return

    const widths = kids.map((k) => subWidth(k.id))
    const total = widths.reduce((s, w) => s + w, 0) + GAP_X * (kids.length - 1)
    let cursor = cx - total / 2
    const nextTopY = topY + sz.h + GAP_Y

    kids.forEach((kid, idx) => {
      const kidCx = cursor + widths[idx] / 2
      const nextColor = level === 0 ? idx : colorIndex
      place(kid.id, kidCx, nextTopY, nextColor, level + 1)
      edges.push({
        id: `${id}-${kid.id}`,
        from: id,
        to: kid.id,
        kind: layoutType === 'concept' ? 'concept-arrow' : 'flow',
        ...edgePropsFromNode(kid, 'end'),
      })
      cursor += widths[idx] + GAP_X
    })
  }

  place(root.id, 0, -sizes.get(root.id).h / 2, -1, 0)
  return { positions, edges }
}

function buildProcessLayout(nodes, root, children, levels) {
  const sizes = new Map(nodes.map((n) => [n.id, measureNode(n, n.id === root.id, 'process', levels.get(n.id) ?? 1)]))
  const positions = new Map()
  const edges = []

  const stages = children.get(root.id) ?? []
  const rootSize = sizes.get(root.id)
  if (!stages.length) {
    positions.set(root.id, { ...rootSize, x: 0, y: 0, side: 'right', colorIndex: -1, level: 0 })
    return { positions, edges }
  }

  const STAGE_GAP_X = 68
  const SUB_GAP_Y = 20

  const stageWidths = stages.map((stage) => {
    const kids = children.get(stage.id) ?? []
    const maxKidW = kids.reduce((m, k) => Math.max(m, sizes.get(k.id).w), 0)
    return Math.max(sizes.get(stage.id).w, maxKidW)
  })
  const maxStageH = Math.max(...stages.map((s) => sizes.get(s.id).h))
  const totalW = stageWidths.reduce((s, w) => s + w, 0) + STAGE_GAP_X * (stages.length - 1)

  positions.set(root.id, {
    ...rootSize,
    x: 0,
    y: -(maxStageH / 2 + rootSize.h / 2 + 44),
    side: 'bottom',
    colorIndex: -1,
    level: 0,
  })

  let cursorX = -totalW / 2
  stages.forEach((stage, idx) => {
    const sz = sizes.get(stage.id)
    const colW = stageWidths[idx]
    const cx = cursorX + colW / 2
    const cy = 0
    positions.set(stage.id, { ...sz, x: cx, y: cy, side: 'right', colorIndex: idx, level: 1 })

    if (idx > 0) {
      edges.push({
        id: `proc-${stages[idx - 1].id}-${stage.id}`,
        from: stages[idx - 1].id,
        to: stage.id,
        kind: 'horizontal-arrow',
        ...edgePropsFromNode(stage, 'end'),
      })
    }

    const placeVerticalDetails = (parentId, parentBottomY, level) => {
      const kids = children.get(parentId) ?? []
      let y = parentBottomY + 34
      kids.forEach((kid) => {
        const ksz = sizes.get(kid.id)
        const kcy = y + ksz.h / 2
        positions.set(kid.id, { ...ksz, x: cx, y: kcy, side: 'bottom', colorIndex: idx, level })
        edges.push({
          id: `${parentId}-${kid.id}`,
          from: parentId,
          to: kid.id,
          kind: 'vertical-arrow',
          ...edgePropsFromNode(kid, 'end'),
        })
        y += ksz.h + SUB_GAP_Y
        if ((children.get(kid.id) ?? []).length) {
          y = placeVerticalDetails(kid.id, kcy + ksz.h / 2, level + 1)
        }
      })
      return y
    }

    placeVerticalDetails(stage.id, cy + sz.h / 2, 2)
    cursorX += colW + STAGE_GAP_X
  })

  return { positions, edges }
}

function buildCycleLayout(nodes, root, children, levels) {
  const sizes = new Map(nodes.map((n) => [n.id, measureNode(n, n.id === root.id, 'cycle', levels.get(n.id) ?? 1)]))
  const positions = new Map()
  const edges = []

  const rootSize = sizes.get(root.id)
  positions.set(root.id, { ...rootSize, x: 0, y: 0, side: 'root', colorIndex: -1, level: 0 })

  const stages = children.get(root.id) ?? []
  if (!stages.length) return { positions, edges }

  const count = stages.length
  const maxStageDim = Math.max(...stages.map((s) => Math.max(sizes.get(s.id).w, sizes.get(s.id).h)))
  const radius = Math.max(210, Math.round((count * (maxStageDim * 0.68)) / (2 * Math.PI)) + 105)

  stages.forEach((stage, idx) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count
    const sz = sizes.get(stage.id)
    const x = Math.round(Math.cos(angle) * radius)
    const y = Math.round(Math.sin(angle) * radius)
    positions.set(stage.id, { ...sz, x, y, side: x < 0 ? 'left' : 'right', colorIndex: idx, level: 1, angle })

    const kids = children.get(stage.id) ?? []
    kids.forEach((kid, kIdx) => {
      const spread = (kIdx - (kids.length - 1) / 2) * 0.36
      const kAngle = angle + spread
      const ksz = sizes.get(kid.id)
      const outerR = radius + Math.max(sz.w, sz.h) * 0.55 + Math.max(ksz.w, ksz.h) * 0.55 + 48
      positions.set(kid.id, {
        ...ksz,
        x: Math.round(Math.cos(kAngle) * outerR),
        y: Math.round(Math.sin(kAngle) * outerR),
        side: Math.cos(kAngle) < 0 ? 'left' : 'right',
        colorIndex: idx,
        level: 2,
      })
      edges.push({
        id: `${stage.id}-${kid.id}`,
        from: stage.id,
        to: kid.id,
        kind: 'concept-arrow',
        ...edgePropsFromNode(kid, 'end'),
      })
    })
  })

  if (count >= 2) {
    stages.forEach((stage, idx) => {
      const next = stages[(idx + 1) % count]
      edges.push({
        id: `cycle-${stage.id}-${next.id}`,
        from: stage.id,
        to: next.id,
        kind: 'cycle-arc',
        ...edgePropsFromNode(stage, 'end'),
      })
    })
  } else if (count === 1) {
    edges.push({ id: `${root.id}-${stages[0].id}`, from: root.id, to: stages[0].id, kind: 'concept-arrow', ...edgePropsFromNode(stages[0], 'end') })
  }

  return { positions, edges }
}

export function buildLayout(nodes, layoutType = 'mindmap', links = []) {
  if (!nodes || !nodes.length) {
    return { positions: new Map(), edges: [], crossLinks: [], rootId: null }
  }
  const { children, root, freeRoots, levels } = buildTreeMaps(nodes)

  let result
  if (layoutType === 'hierarchy') {
    result = buildHierarchyLayout(nodes, root, children, levels)
  } else if (layoutType === 'flowchart' || layoutType === 'concept') {
    result = buildTopDownFlowLayout(nodes, root, children, levels, layoutType)
  } else if (layoutType === 'process') {
    result = buildProcessLayout(nodes, root, children, levels)
  } else if (layoutType === 'cycle') {
    result = buildCycleLayout(nodes, root, children, levels)
  } else {
    result = buildMindMapLayout(nodes, root, children, levels)
  }

  if (freeRoots.length) {
    placeFreeTrees(freeRoots, children, levels, layoutType, result.positions, result.edges)
  }

  applyOffsets(nodes, result.positions)

  // Assign distinct curve slots whenever multiple links connect the same unordered pair of boxes
  const pairCounts = new Map()
  const validLinks = (links || []).filter(
    (lk) => lk && result.positions.has(lk.from) && result.positions.has(lk.to) && lk.from !== lk.to,
  )
  const pairSeen = new Map()
  validLinks.forEach((lk) => {
    const key = lk.from < lk.to ? `${lk.from}::${lk.to}` : `${lk.to}::${lk.from}`
    pairCounts.set(key, (pairCounts.get(key) || 0) + 1)
  })

  const crossLinks = validLinks.map((lk) => {
    const key = lk.from < lk.to ? `${lk.from}::${lk.to}` : `${lk.to}::${lk.from}`
    const total = pairCounts.get(key) || 1
    const idx = pairSeen.get(key) || 0
    pairSeen.set(key, idx + 1)
    const dirSign = lk.from < lk.to ? 1 : -1
    const slotOffset = total === 1
      ? 1
      : ((idx % 2 === 0 ? 1 : -1) * (Math.floor(idx / 2) + 1)) * dirSign
    return {
      id: lk.id,
      from: lk.from,
      to: lk.to,
      label: lk.label || '',
      direction: lk.direction || 'end',
      style: lk.style || 'solid',
      route: lk.route || 'auto',
      color: lk.color || '',
      slotOffset,
      isCustomLink: true,
      kind: 'cross-link',
    }
  })

  return { positions: result.positions, edges: result.edges, crossLinks, rootId: root.id }
}

export function buildComparisonLayout(rawTable) {
  const table = cloneTable(rawTable)
  const fontPreset = getFontFamily(rawTable?.fontFamily)
  const fontSize = Number.isFinite(Number(rawTable?.fontSize)) ? clamp(Number(rawTable.fontSize), 11, 20) : 13
  const headerFontSize = Math.round(fontSize + 3)
  const lineH = Math.round(fontSize * 1.42)

  const colCount = Math.max(2, table.headers.length)
  const headers = table.headers.slice(0, colCount)
  const rows = table.rows.map((row) => {
    const padded = row.slice(0, colCount)
    while (padded.length < colCount) padded.push('')
    return padded
  })

  const firstColW = 196
  const otherColW = colCount <= 3 ? 286 : colCount === 4 ? 236 : 204
  const colWidths = headers.map((_, idx) => (idx === 0 ? firstColW : otherColW))
  const totalW = colWidths.reduce((s, w) => s + w, 0)

  const headerWrapped = headers.map((text, idx) => wrapText(text || `Column ${idx + 1}`, Math.max(8, Math.floor((colWidths[idx] - 32) / (headerFontSize * 0.56))), 2))
  const headerMaxLines = Math.max(...headerWrapped.map((l) => l.length), 1)
  const headerH = Math.max(54, headerMaxLines * (headerFontSize + 5) + 24)

  const rowLayouts = rows.map((row) => {
    const wrappedCells = row.map((text, idx) => {
      const maxChars = Math.max(10, Math.floor((colWidths[idx] - 32) / (fontSize * (idx === 0 ? 0.6 : 0.56))))
      return wrapText(text, maxChars, 7)
    })
    const maxLines = Math.max(...wrappedCells.map((l) => l.length), 1)
    const h = Math.max(60, maxLines * lineH + 28)
    return { wrappedCells, h }
  })

  const captionH = table.caption?.trim() ? 42 : 0
  const bodyH = rowLayouts.reduce((s, r) => s + r.h, 0)
  const totalH = captionH + headerH + bodyH

  const startX = -totalW / 2
  const startY = -totalH / 2
  const tableTopY = startY + captionH

  const cells = []
  let colX = startX
  headers.forEach((rawText, col) => {
    cells.push({
      id: `h-${col}`,
      isHeader: true,
      row: -1,
      col,
      x: colX,
      y: tableTopY,
      w: colWidths[col],
      h: headerH,
      lines: headerWrapped[col],
      text: rawText,
    })
    colX += colWidths[col]
  })

  let rowY = tableTopY + headerH
  rowLayouts.forEach((rowLayout, rIdx) => {
    let cx = startX
    rowLayout.wrappedCells.forEach((lines, col) => {
      cells.push({
        id: `c-${rIdx}-${col}`,
        isHeader: false,
        row: rIdx,
        col,
        x: cx,
        y: rowY,
        w: colWidths[col],
        h: rowLayout.h,
        lines,
        text: rows[rIdx][col],
      })
      cx += colWidths[col]
    })
    rowY += rowLayout.h
  })

  return {
    table,
    caption: table.caption?.trim() || '',
    captionY: startY + 22,
    startX,
    startY,
    tableTopY,
    totalW,
    tableH: headerH + bodyH,
    totalH,
    headerH,
    colWidths,
    rowLayouts,
    cells,
    fontStack: fontPreset.stack,
    exportFontStack: fontPreset.exportStack,
    fontSize,
    headerFontSize,
    lineH,
    headerBg: rawTable?.headerBg || '',
    headerText: rawTable?.headerText || '#ffffff',
    cellText: rawTable?.cellText || '',
  }
}

export function boundsOf(positions) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  positions.forEach((node) => {
    minX = Math.min(minX, node.x - node.w / 2)
    maxX = Math.max(maxX, node.x + node.w / 2)
    minY = Math.min(minY, node.y - node.h / 2)
    maxY = Math.max(maxY, node.y + node.h / 2)
  })
  if (!Number.isFinite(minX)) return { minX: -140, minY: -90, maxX: 140, maxY: 90, width: 280, height: 180 }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY }
}

export function boundsOfComparison(compLayout) {
  return {
    minX: compLayout.startX - 24,
    minY: compLayout.startY - 24,
    maxX: compLayout.startX + compLayout.totalW + 24,
    maxY: compLayout.startY + compLayout.totalH + 24,
    width: compLayout.totalW + 48,
    height: compLayout.totalH + 48,
  }
}

export function arrowPolygon(tipX, tipY, angleRad, size = 9) {
  const spread = 0.45
  const x1 = tipX - size * Math.cos(angleRad - spread)
  const y1 = tipY - size * Math.sin(angleRad - spread)
  const x2 = tipX - size * Math.cos(angleRad + spread)
  const y2 = tipY - size * Math.sin(angleRad + spread)
  return `${tipX.toFixed(1)},${tipY.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`
}

function rectEdgePoint(cx, cy, w, h, tx, ty) {
  const dx = tx - cx
  const dy = ty - cy
  if (dx === 0 && dy === 0) return { x: cx, y: cy }
  const halfW = w / 2
  const halfH = h / 2
  const sx = dx !== 0 ? halfW / Math.abs(dx) : Infinity
  const sy = dy !== 0 ? halfH / Math.abs(dy) : Infinity
  const t = Math.min(sx, sy)
  return { x: cx + dx * t, y: cy + dy * t }
}

function dashForStyle(style) {
  if (style === 'dashed') return '6 4'
  if (style === 'dotted') return '2.2 4.2'
  return undefined
}

export function computeEdgeGeometry(edge, positions, theme) {
  const from = positions.get(edge.from)
  const to = positions.get(edge.to)
  if (!from || !to) return null

  const colorIndex = from.colorIndex >= 0 ? from.colorIndex : to.colorIndex
  const branchColor = colorIndex >= 0 ? theme.palette[colorIndex % theme.palette.length] : (theme.edge || theme.root)
  const darkEdgeColor = theme.edge || '#1e293b'
  const stroke = edge.color || (edge.kind === 'curve' || edge.kind === 'vertical-arrow' || edge.kind === 'cycle-arc'
    ? (theme.cardMode === 'textbook' ? darkEdgeColor : branchColor)
    : darkEdgeColor)
  const dashArray = dashForStyle(edge.style)
  const direction = edge.direction ?? (edge.kind === 'curve' ? 'none' : 'end')

  const applyDirection = (base) => ({
    ...base,
    stroke,
    dashArray: dashArray ?? (base.defaultDash ? '6 4' : undefined),
    arrow: direction === 'none' ? null : base.endArrow,
    startArrow: direction === 'both' ? base.startArrow : null,
  })

  // Custom routing override (straight / curved / ortho) or custom multi-arrow links
  if (edge.kind === 'cross-link' || (edge.route && edge.route !== 'auto')) {
    const route = edge.route && edge.route !== 'auto'
      ? edge.route
      : (Math.abs(edge.slotOffset || 1) > 1 ? 'curved' : 'curved')

    const start = rectEdgePoint(from.x, from.y, from.w + 4, from.h + 4, to.x, to.y)
    const end = rectEdgePoint(to.x, to.y, to.w + 4, to.h + 4, from.x, from.y)
    const dx = end.x - start.x
    const dy = end.y - start.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const slot = edge.slotOffset || 1

    if (route === 'straight') {
      const shift = Math.abs(slot) > 1 ? (slot * 12) : 0
      const sx = start.x + nx * shift
      const sy = start.y + ny * shift
      const ex = end.x + nx * shift
      const ey = end.y + ny * shift
      const angle = Math.atan2(ey - sy, ex - sx)
      return applyDirection({
        d: `M${sx.toFixed(1)} ${sy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)}`,
        strokeWidth: 2.1,
        opacity: 0.9,
        endArrow: arrowPolygon(ex, ey, angle, 9),
        startArrow: arrowPolygon(sx, sy, angle + Math.PI, 9),
        labelPos: edge.label ? { x: (sx + ex) / 2, y: (sy + ey) / 2 - 10 } : null,
      })
    }

    if (route === 'ortho') {
      const midX = (start.x + end.x) / 2 + (slot > 1 ? (slot - 1) * 18 : 0)
      const endAngle = end.x >= midX ? 0 : Math.PI
      const startAngle = midX >= start.x ? Math.PI : 0
      return applyDirection({
        d: `M${start.x.toFixed(1)} ${start.y.toFixed(1)} H${midX.toFixed(1)} V${end.y.toFixed(1)} H${end.x.toFixed(1)}`,
        strokeWidth: 2.1,
        opacity: 0.9,
        endArrow: arrowPolygon(end.x, end.y, endAngle, 9),
        startArrow: arrowPolygon(start.x, start.y, startAngle, 9),
        labelPos: edge.label ? { x: midX, y: (start.y + end.y) / 2 } : null,
      })
    }

    // curved
    const bowMag = Math.min(96, Math.max(34, len * 0.2)) * Math.abs(slot) * 0.95
    const bow = bowMag * (slot >= 0 ? 1 : -1)
    const cx = (start.x + end.x) / 2 + nx * bow
    const cy = (start.y + end.y) / 2 + ny * bow
    const endAngle = Math.atan2(end.y - cy, end.x - cx)
    const startAngle = Math.atan2(start.y - cy, start.x - cx)
    const lx = 0.25 * start.x + 0.5 * cx + 0.25 * end.x
    const ly = 0.25 * start.y + 0.5 * cy + 0.25 * end.y
    return applyDirection({
      d: `M${start.x.toFixed(1)} ${start.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      strokeWidth: 2.1,
      opacity: 0.88,
      defaultDash: edge.isCustomLink && !edge.style,
      endArrow: arrowPolygon(end.x, end.y, endAngle, 9),
      startArrow: arrowPolygon(start.x, start.y, startAngle, 9),
      labelPos: edge.label ? { x: lx, y: ly } : null,
    })
  }

  if (edge.kind === 'curve') {
    const dir = to.x >= from.x ? 1 : -1
    const x1 = from.x + (dir * from.w) / 2
    const y1 = from.y
    const x2 = to.x - (dir * to.w) / 2
    const y2 = to.y
    const midX = (x1 + x2) / 2
    return applyDirection({
      d: `M${x1} ${y1} C${midX} ${y1} ${midX} ${y2} ${x2} ${y2}`,
      strokeWidth: 2.3,
      opacity: 0.82,
      endArrow: arrowPolygon(x2, y2, dir > 0 ? 0 : Math.PI, 8.5),
      startArrow: arrowPolygon(x1, y1, dir > 0 ? Math.PI : 0, 8.5),
      labelPos: edge.label ? { x: midX, y: (y1 + y2) / 2 - 8 } : null,
    })
  }

  if (edge.kind === 'ortho-top-down') {
    const x1 = from.x
    const y1 = from.y + from.h / 2
    const x2 = to.x
    const y2 = to.y - to.h / 2
    const busY = typeof edge.busY === 'number' ? Math.min(edge.busY, y2 - 14) : (y1 + y2) / 2
    return applyDirection({
      d: `M${x1} ${y1} V${busY} H${x2} V${y2 - 2}`,
      strokeWidth: 2.2,
      opacity: 0.92,
      endArrow: arrowPolygon(x2, y2, Math.PI / 2, 9),
      startArrow: arrowPolygon(x1, y1, -Math.PI / 2, 9),
      labelPos: edge.label ? { x: x2, y: (busY + y2) / 2 } : null,
    })
  }

  if (edge.kind === 'ortho-spine') {
    const x1 = from.x
    const y1 = from.y + from.h / 2
    const x2 = to.x - to.w / 2
    const y2 = to.y
    const spineX = Math.min(edge.spineX ?? (x2 - 20), x2 - 14)
    const dropY = y1 + 12
    return applyDirection({
      d: `M${x1} ${y1} V${dropY} H${spineX} V${y2} H${x2 - 2}`,
      strokeWidth: 2.1,
      opacity: 0.92,
      endArrow: arrowPolygon(x2, y2, 0, 8.5),
      startArrow: arrowPolygon(x1, y1, -Math.PI / 2, 8.5),
      labelPos: edge.label ? { x: spineX - 10, y: y2 - 10 } : null,
    })
  }

  if (edge.kind === 'flow') {
    if (from.shape === 'diamond') {
      const dx = to.x - from.x
      if (dx < -22) {
        const x1 = from.x - from.w / 2
        const y1 = from.y
        const x2 = to.x
        const y2 = to.y - to.h / 2
        return applyDirection({
          d: `M${x1} ${y1} H${x2} V${y2 - 2}`,
          strokeWidth: 2.2,
          opacity: 0.94,
          endArrow: arrowPolygon(x2, y2, Math.PI / 2, 9),
          startArrow: arrowPolygon(x1, y1, 0, 9),
          labelPos: edge.label ? { x: (x1 + x2) / 2, y: y1 - 14 } : null,
        })
      }
      if (dx > 22) {
        const x1 = from.x + from.w / 2
        const y1 = from.y
        const x2 = to.x
        const y2 = to.y - to.h / 2
        return applyDirection({
          d: `M${x1} ${y1} H${x2} V${y2 - 2}`,
          strokeWidth: 2.2,
          opacity: 0.94,
          endArrow: arrowPolygon(x2, y2, Math.PI / 2, 9),
          startArrow: arrowPolygon(x1, y1, Math.PI, 9),
          labelPos: edge.label ? { x: (x1 + x2) / 2, y: y1 - 14 } : null,
        })
      }
      const x1 = from.x
      const y1 = from.y + from.h / 2
      const y2 = to.y - to.h / 2
      return applyDirection({
        d: `M${x1} ${y1} V${y2 - 2}`,
        strokeWidth: 2.2,
        opacity: 0.94,
        endArrow: arrowPolygon(x1, y2, Math.PI / 2, 9),
        startArrow: arrowPolygon(x1, y1, -Math.PI / 2, 9),
        labelPos: edge.label ? { x: x1 + 4, y: (y1 + y2) / 2 } : null,
      })
    }

    const x1 = from.x
    const y1 = from.y + from.h / 2
    const x2 = to.x
    const y2 = to.y - to.h / 2
    if (Math.abs(x1 - x2) <= 4) {
      return applyDirection({
        d: `M${x1} ${y1} V${y2 - 2}`,
        strokeWidth: 2.2,
        opacity: 0.94,
        endArrow: arrowPolygon(x1, y2, Math.PI / 2, 9),
        startArrow: arrowPolygon(x1, y1, -Math.PI / 2, 9),
        labelPos: edge.label ? { x: x1, y: (y1 + y2) / 2 } : null,
      })
    }
    const midY = (y1 + y2) / 2
    return applyDirection({
      d: `M${x1} ${y1} V${midY} H${x2} V${y2 - 2}`,
      strokeWidth: 2.2,
      opacity: 0.94,
      endArrow: arrowPolygon(x2, y2, Math.PI / 2, 9),
      startArrow: arrowPolygon(x1, y1, -Math.PI / 2, 9),
      labelPos: edge.label ? { x: x2, y: (midY + y2) / 2 } : null,
    })
  }

  if (edge.kind === 'horizontal-arrow') {
    const x1 = from.x + from.w / 2
    const y1 = from.y
    const x2 = to.x - to.w / 2
    const y2 = to.y
    const angle = Math.atan2(y2 - y1, x2 - x1)
    return applyDirection({
      d: `M${x1} ${y1} L${x2 - 3 * Math.cos(angle)} ${y2 - 3 * Math.sin(angle)}`,
      strokeWidth: 2.3,
      opacity: 0.88,
      endArrow: arrowPolygon(x2, y2, angle, 9.5),
      startArrow: arrowPolygon(x1, y1, angle + Math.PI, 9.5),
      labelPos: edge.label ? { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 14 } : null,
    })
  }

  if (edge.kind === 'vertical-arrow') {
    const x1 = from.x
    const y1 = from.y + from.h / 2
    const x2 = to.x
    const y2 = to.y - to.h / 2
    return applyDirection({
      d: `M${x1} ${y1} L${x2} ${y2 - 2}`,
      strokeWidth: 2,
      opacity: 0.82,
      endArrow: arrowPolygon(x2, y2, Math.PI / 2, 8),
      startArrow: arrowPolygon(x1, y1, -Math.PI / 2, 8),
      labelPos: edge.label ? { x: (x1 + x2) / 2, y: (y1 + y2) / 2 } : null,
    })
  }

  if (edge.kind === 'cycle-arc') {
    const start = rectEdgePoint(from.x, from.y, from.w + 8, from.h + 8, to.x, to.y)
    const end = rectEdgePoint(to.x, to.y, to.w + 8, to.h + 8, from.x, from.y)
    const mx = (start.x + end.x) / 2
    const my = (start.y + end.y) / 2
    const dist = Math.hypot(mx, my) || 1
    const push = 42
    const cx = mx + (mx / dist) * push
    const cy = my + (my / dist) * push
    const endAngle = Math.atan2(end.y - cy, end.x - cx)
    const startAngle = Math.atan2(start.y - cy, start.x - cx)
    const lx = 0.25 * start.x + 0.5 * cx + 0.25 * end.x
    const ly = 0.25 * start.y + 0.5 * cy + 0.25 * end.y
    return applyDirection({
      d: `M${start.x.toFixed(1)} ${start.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      strokeWidth: 2.5,
      opacity: 0.88,
      endArrow: arrowPolygon(end.x, end.y, endAngle, 9.5),
      startArrow: arrowPolygon(start.x, start.y, startAngle, 9.5),
      labelPos: edge.label ? { x: lx, y: ly } : null,
    })
  }

  // concept-arrow
  const start = rectEdgePoint(from.x, from.y, from.w + 2, from.h + 2, to.x, to.y)
  const end = rectEdgePoint(to.x, to.y, to.w + 4, to.h + 4, from.x, from.y)
  const angle = Math.atan2(end.y - start.y, end.x - start.x)
  return applyDirection({
    d: `M${start.x.toFixed(1)} ${start.y.toFixed(1)} L${(end.x - 2 * Math.cos(angle)).toFixed(1)} ${(end.y - 2 * Math.sin(angle)).toFixed(1)}`,
    strokeWidth: 2,
    opacity: 0.86,
    endArrow: arrowPolygon(end.x, end.y, angle, 8.5),
    startArrow: arrowPolygon(start.x, start.y, angle + Math.PI, 8.5),
    labelPos: edge.label ? { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 } : null,
  })
}

export function nodeShapeSvgPath(shape, w, h, rx) {
  if (shape === 'diamond') {
    return `M0 ${-h / 2} L${w / 2} 0 L0 ${h / 2} L${-w / 2} 0 Z`
  }
  if (shape === 'parallelogram') {
    const s = 16
    return `M${-w / 2 + s} ${-h / 2} L${w / 2} ${-h / 2} L${w / 2 - s} ${h / 2} L${-w / 2} ${h / 2} Z`
  }
  const r = shape === 'pill' ? h / 2 : shape === 'box' ? 2 : rx
  const x = -w / 2
  const y = -h / 2
  return `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`
}

function renderNodeToExportSvg(node, position, layoutType, theme, offsetX, offsetY) {
  const style = resolveNodeStyle(node, position, layoutType, theme)
  const cx = position.x + offsetX
  const cy = position.y + offsetY
  const { w, h, shape, lines, subLines, font, subFont, titleLineH, subLineH, headerH } = position
  const parts = [`<g transform="translate(${cx} ${cy})">`]
  const strokeAttr = style.stroke && style.stroke !== 'none'
    ? ` stroke="${style.stroke}" stroke-width="${style.strokeWidth}"`
    : ''
  const italicAttr = style.fontStyle === 'italic' ? ' font-style="italic"' : ''

  if (shape === 'card' && position.hasSubtitle) {
    const r = style.cornerRadius
    const clipId = `clip-${escapeText(node.id).replace(/[^a-zA-Z0-9_-]/g, '')}`
    parts.push(`<defs><clipPath id="${clipId}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}"/></clipPath></defs>`)
    parts.push(`<g clip-path="url(#${clipId})">`)
    parts.push(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${style.bodyFill}"/>`)
    if (style.isSplitCard) {
      parts.push(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${headerH}" fill="${style.headerFill}"/>`)
      parts.push(`<line x1="${-w / 2}" y1="${-h / 2 + headerH}" x2="${w / 2}" y2="${-h / 2 + headerH}" stroke="${style.dividerColor}" stroke-width="1.4"/>`)
    }
    parts.push('</g>')
    parts.push(`<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="none"${strokeAttr}/>`)

    const titleCenterY = -h / 2 + headerH / 2
    parts.push(`<text text-anchor="middle" font-family="${style.exportFontStack}" font-size="${font}" font-weight="${style.fontWeight}"${italicAttr} fill="${style.titleColor}">`)
    lines.forEach((line, idx) => {
      const y = titleCenterY + (idx - (lines.length - 1) / 2) * titleLineH + font * 0.35
      parts.push(`<tspan x="0" y="${y.toFixed(1)}">${escapeText(line)}</tspan>`)
    })
    parts.push('</text>')

    const bodyCenterY = -h / 2 + headerH + (h - headerH) / 2
    parts.push(`<text text-anchor="middle" font-family="${style.exportFontStack}" font-size="${subFont}" font-weight="650"${italicAttr} fill="${style.subtitleColor}">`)
    subLines.forEach((line, idx) => {
      const y = bodyCenterY + (idx - (subLines.length - 1) / 2) * subLineH + subFont * 0.35
      parts.push(`<tspan x="0" y="${y.toFixed(1)}">${escapeText(line)}</tspan>`)
    })
    parts.push('</text>')
    parts.push('</g>')
    return parts.join('')
  }

  if (shape === 'circle') {
    parts.push(`<ellipse cx="0" cy="0" rx="${w / 2}" ry="${h / 2}" fill="${style.fill}"${strokeAttr}/>`)
  } else {
    parts.push(`<path d="${nodeShapeSvgPath(shape, w, h, style.cornerRadius)}" fill="${style.fill}"${strokeAttr}/>`)
  }

  const totalTextH = lines.length * titleLineH + (subLines.length ? subLines.length * subLineH + 4 : 0)
  const startTextY = -totalTextH / 2 + titleLineH * 0.72
  const alignCenter = layoutType !== 'mindmap' || shape === 'diamond' || shape === 'circle' || shape === 'pill'

  parts.push(`<text text-anchor="${alignCenter ? 'middle' : 'start'}" font-family="${style.exportFontStack}" font-size="${font}" font-weight="${style.fontWeight}"${italicAttr} fill="${style.titleColor}">`)
  lines.forEach((line, idx) => {
    const x = alignCenter ? 0 : -w / 2 + 14
    const y = startTextY + idx * titleLineH
    parts.push(`<tspan x="${x}" y="${y.toFixed(1)}">${escapeText(line)}</tspan>`)
  })
  parts.push('</text>')

  if (subLines.length) {
    const subStartY = startTextY + lines.length * titleLineH + 2
    parts.push(`<text text-anchor="${alignCenter ? 'middle' : 'start'}" font-family="${style.exportFontStack}" font-size="${subFont}" font-weight="500"${italicAttr} fill="${style.subtitleColor}">`)
    subLines.forEach((line, idx) => {
      const x = alignCenter ? 0 : -w / 2 + 14
      const y = subStartY + idx * subLineH
      parts.push(`<tspan x="${x}" y="${y.toFixed(1)}">${escapeText(line)}</tspan>`)
    })
    parts.push('</text>')
  }

  parts.push('</g>')
  return parts.join('')
}

function renderComparisonExportSvg(table, theme) {
  const layout = buildComparisonLayout(table)
  const bounds = boundsOfComparison(layout)
  const padding = 56
  const width = Math.ceil(bounds.width + padding * 2)
  const height = Math.ceil(bounds.height + padding * 2)
  const offsetX = -bounds.minX + padding
  const offsetY = -bounds.minY + padding

  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`]
  parts.push(`<rect width="100%" height="100%" fill="${theme.canvas}"/>`)

  const tx = layout.startX + offsetX
  const ty = layout.tableTopY + offsetY
  const tw = layout.totalW
  const th = layout.tableH
  const r = 14
  const headerFill = layout.headerBg || theme.tableHeader || theme.palette[0]
  const headerText = layout.headerText || '#ffffff'
  const attrText = layout.cellText || '#1e293b'
  const bodyText = layout.cellText || '#334155'

  if (layout.caption) {
    parts.push(`<text x="${tx + tw / 2}" y="${layout.captionY + offsetY}" text-anchor="middle" font-family="${layout.exportFontStack}" font-size="18" font-weight="750" fill="${theme.root === '#cdeeff' ? '#0b1f7a' : theme.root}">${escapeText(layout.caption)}</text>`)
  }

  parts.push(`<defs><clipPath id="mc-table-clip"><rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="${r}"/></clipPath></defs>`)
  parts.push(`<g clip-path="url(#mc-table-clip)">`)
  parts.push(`<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="#ffffff"/>`)
  parts.push(`<rect x="${tx}" y="${ty}" width="${tw}" height="${layout.headerH}" fill="${headerFill}"/>`)

  let rowY = ty + layout.headerH
  layout.rowLayouts.forEach((rowLayout, idx) => {
    if (idx % 2 === 1) {
      parts.push(`<rect x="${tx}" y="${rowY}" width="${tw}" height="${rowLayout.h}" fill="${theme.tableStripe || '#f6f9fc'}"/>`)
    }
    parts.push(`<line x1="${tx}" y1="${rowY}" x2="${tx + tw}" y2="${rowY}" stroke="${theme.tableBorder || '#e2e8f0'}" stroke-width="1"/>`)
    rowY += rowLayout.h
  })

  let colX = tx
  layout.colWidths.forEach((cw, idx) => {
    if (idx > 0) {
      parts.push(`<line x1="${colX}" y1="${ty + layout.headerH}" x2="${colX}" y2="${ty + th}" stroke="${theme.tableBorder || '#e2e8f0'}" stroke-width="1"/>`)
    }
    colX += cw
  })

  layout.cells.forEach((cell) => {
    const cx = cell.x + offsetX
    const cy = cell.y + offsetY
    if (cell.isHeader) {
      parts.push(`<text text-anchor="${cell.col === 0 ? 'start' : 'middle'}" font-family="${layout.exportFontStack}" font-size="${layout.headerFontSize}" font-weight="700" fill="${headerText}">`)
      cell.lines.forEach((line, idx) => {
        const y = cy + cell.h / 2 + (idx - (cell.lines.length - 1) / 2) * (layout.headerFontSize + 5) + layout.headerFontSize * 0.35
        const x = cell.col === 0 ? cx + 18 : cx + cell.w / 2
        parts.push(`<tspan x="${x}" y="${y.toFixed(1)}">${escapeText(line)}</tspan>`)
      })
      parts.push('</text>')
    } else {
      const weight = cell.col === 0 ? 650 : 450
      const fill = cell.col === 0 ? attrText : bodyText
      const fs = cell.col === 0 ? layout.fontSize + 0.5 : layout.fontSize
      parts.push(`<text text-anchor="start" font-family="${layout.exportFontStack}" font-size="${fs}" font-weight="${weight}" fill="${fill}">`)
      cell.lines.forEach((line, idx) => {
        const y = cy + 24 + idx * layout.lineH
        parts.push(`<tspan x="${cx + 16}" y="${y.toFixed(1)}">${escapeText(line)}</tspan>`)
      })
      parts.push('</text>')
    }
  })

  parts.push('</g>')
  parts.push(`<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="${r}" fill="none" stroke="${theme.tableBorder || '#cbd5e1'}" stroke-width="1.4"/>`)
  parts.push(`<text x="${padding}" y="${height - 20}" fill="#95a39c" font-family="${EXPORT_FONT_STACK}" font-size="11" font-weight="600">Made with ImgMojo Mind Cloud</text>`)
  parts.push('</svg>')
  return { svg: parts.join(''), width, height }
}

export function buildExportSvg(doc, theme) {
  if (doc.layoutType === 'comparison') {
    return renderComparisonExportSvg(doc.table, theme)
  }

  const layout = buildLayout(doc.nodes, doc.layoutType, doc.links)
  const bounds = boundsOf(layout.positions)
  const padding = 78
  const width = Math.ceil(bounds.width + padding * 2)
  const height = Math.ceil(bounds.height + padding * 2)
  const offsetX = -bounds.minX + padding
  const offsetY = -bounds.minY + padding

  const parts = [`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`]
  parts.push(`<rect width="100%" height="100%" fill="${theme.canvas}"/>`)

  const allEdges = [...layout.edges, ...layout.crossLinks]
  allEdges.forEach((edge) => {
    const geom = computeEdgeGeometry(edge, layout.positions, theme)
    if (!geom) return
    const dash = geom.dashArray ? ` stroke-dasharray="${geom.dashArray}"` : ''
    parts.push(`<g transform="translate(${offsetX} ${offsetY})">`)
    parts.push(`<path d="${geom.d}" fill="none" stroke="${geom.stroke}" stroke-width="${geom.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" opacity="${geom.opacity}"${dash}/>`)
    if (geom.arrow) parts.push(`<polygon points="${geom.arrow}" fill="${geom.stroke}"/>`)
    if (geom.startArrow) parts.push(`<polygon points="${geom.startArrow}" fill="${geom.stroke}"/>`)
    if (edge.label && geom.labelPos) {
      const labelLines = wrapText(edge.label, 24, 2)
      const longest = Math.max(...labelLines.map((l) => l.length))
      const bw = Math.max(46, longest * 6.8 + 14)
      const bh = labelLines.length * 14 + 8
      parts.push(`<rect x="${geom.labelPos.x - bw / 2}" y="${geom.labelPos.y - bh / 2}" width="${bw}" height="${bh}" rx="6" fill="${theme.canvas}" fill-opacity="0.92"/>`)
      parts.push(`<text text-anchor="middle" font-family="${EXPORT_FONT_STACK}" font-size="11.5" font-weight="650" fill="#1e293b">`)
      labelLines.forEach((line, idx) => {
        const y = geom.labelPos.y + (idx - (labelLines.length - 1) / 2) * 14 + 4
        parts.push(`<tspan x="${geom.labelPos.x}" y="${y.toFixed(1)}">${escapeText(line)}</tspan>`)
      })
      parts.push('</text>')
    }
    parts.push('</g>')
  })

  doc.nodes.forEach((node) => {
    const pos = layout.positions.get(node.id)
    if (!pos) return
    parts.push(renderNodeToExportSvg(node, pos, doc.layoutType, theme, offsetX, offsetY))
  })

  parts.push(`<text x="${padding}" y="${height - 24}" fill="#95a39c" font-family="${EXPORT_FONT_STACK}" font-size="11" font-weight="600">Made with ImgMojo Mind Cloud</text>`)
  parts.push('</svg>')
  return { svg: parts.join(''), width, height }
}
