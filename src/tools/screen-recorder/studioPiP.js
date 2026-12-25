const STUDIO_PIP_GLOBAL_KEY = '__IMGMOJO_STUDIO_PIP_V2__'
const STUDIO_PIP_STYLE_ID = 'imgmojo-studio-pip-layout-styles'
const STUDIO_LAYOUT_STORAGE_KEY = 'imgmojo_studio_pip_layout_v1'

const DEFAULT_LAYOUT = {
  orientation: 'row', // 'row' (side-by-side) | 'column' (top/bottom)
  swapped: false, // false: Teleprompter first, Camera second | true: Camera first, Teleprompter second
  splitRatio: 0.64, // share of stage given to the first panel (0.25 - 0.78)
}

function clamp(val, min, max, fallback) {
  const n = Number(val)
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

function loadStudioLayout() {
  if (typeof window === 'undefined') return { ...DEFAULT_LAYOUT }
  try {
    const raw = window.localStorage.getItem(STUDIO_LAYOUT_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_LAYOUT }
    const parsed = JSON.parse(raw)
    return {
      orientation: parsed.orientation === 'column' ? 'column' : 'row',
      swapped: Boolean(parsed.swapped),
      splitRatio: clamp(parsed.splitRatio, 0.25, 0.78, DEFAULT_LAYOUT.splitRatio),
    }
  } catch {
    return { ...DEFAULT_LAYOUT }
  }
}

function saveStudioLayout(layout) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STUDIO_LAYOUT_STORAGE_KEY, JSON.stringify(layout))
  } catch {
    // Ignore storage errors
  }
}

const STUDIO_PIP_LAYOUT_CSS = `
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #090c17;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

#imgmojo-studio-pip-root {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #090c17;
  box-sizing: border-box;
}

#imgmojo-studio-pip-toolbar {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  height: 28px;
  padding: 0 10px;
  background: linear-gradient(90deg, rgba(245, 166, 35, 0.16), rgba(14, 14, 18, 0.98));
  border-bottom: 1px solid rgba(245, 166, 35, 0.28);
  color: #e4e4e7;
  font-size: 11px;
  font-weight: 600;
  user-select: none;
  flex-shrink: 0;
  box-sizing: border-box;
}

#imgmojo-studio-pip-root.has-tp.has-cam #imgmojo-studio-pip-toolbar {
  display: flex;
}

.imgmojo-studio-tb-left {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.imgmojo-studio-tb-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(245, 166, 35, 0.2);
  border: 1px solid rgba(245, 166, 35, 0.48);
  color: #fde68a;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.imgmojo-studio-tb-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
}

.imgmojo-studio-tb-hint {
  color: #94a3b8;
  font-size: 10.5px;
  font-weight: 500;
}

.imgmojo-studio-tb-actions {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}

.imgmojo-studio-tb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 20px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  font-size: 10.5px;
  font-weight: 650;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.imgmojo-studio-tb-btn:hover {
  background: rgba(167, 139, 250, 0.34);
  border-color: rgba(196, 181, 253, 0.65);
}

#imgmojo-studio-pip-stage {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: #090c17;
}

#imgmojo-studio-pip-root.is-column #imgmojo-studio-pip-stage {
  flex-direction: column;
}

#imgmojo-studio-pip-root.has-tp.has-cam #imgmojo-studio-pip-stage {
  padding: 5px;
}

#imgmojo-studio-pip-tp,
#imgmojo-studio-pip-cam {
  display: none;
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  position: relative;
  background: #0d101d;
}

#imgmojo-studio-pip-root.has-tp #imgmojo-studio-pip-tp {
  display: block;
}

#imgmojo-studio-pip-root.has-cam #imgmojo-studio-pip-cam {
  display: block;
}

#imgmojo-studio-pip-root.has-tp.has-cam #imgmojo-studio-pip-tp,
#imgmojo-studio-pip-root.has-tp.has-cam #imgmojo-studio-pip-cam {
  border-radius: 10px;
  border: 1px solid rgba(167, 139, 250, 0.32);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.32);
}

#imgmojo-studio-pip-tp {
  order: 1;
}

#imgmojo-studio-pip-divider {
  display: none;
  order: 2;
  position: relative;
  flex: 0 0 10px;
  align-items: center;
  justify-content: center;
  cursor: col-resize;
  touch-action: none;
  user-select: none;
}

#imgmojo-studio-pip-cam {
  order: 3;
}

#imgmojo-studio-pip-root.is-swapped #imgmojo-studio-pip-tp {
  order: 3;
}

#imgmojo-studio-pip-root.is-swapped #imgmojo-studio-pip-cam {
  order: 1;
}

#imgmojo-studio-pip-root.has-tp.has-cam #imgmojo-studio-pip-divider {
  display: flex;
}

#imgmojo-studio-pip-root.is-column #imgmojo-studio-pip-divider {
  cursor: row-resize;
}

#imgmojo-studio-pip-divider::after {
  content: "";
  width: 4px;
  height: 34px;
  border-radius: 999px;
  background: rgba(245, 166, 35, 0.55);
  transition: background 0.14s ease, transform 0.14s ease;
}

#imgmojo-studio-pip-root.is-column #imgmojo-studio-pip-divider::after {
  width: 42px;
  height: 4px;
}

#imgmojo-studio-pip-divider:hover::after,
#imgmojo-studio-pip-divider.dragging::after {
  background: #f5a623;
  transform: scale(1.12);
}

#imgmojo-studio-pip-root.has-tp.has-cam:not(.is-swapped) #imgmojo-studio-pip-tp {
  flex: 0 0 calc(var(--studio-split, 64%) - 5px);
}

#imgmojo-studio-pip-root.has-tp.has-cam:not(.is-swapped) #imgmojo-studio-pip-cam {
  flex: 1 1 0;
}

#imgmojo-studio-pip-root.has-tp.has-cam.is-swapped #imgmojo-studio-pip-cam {
  flex: 0 0 calc(var(--studio-split, 36%) - 5px);
}

#imgmojo-studio-pip-root.has-tp.has-cam.is-swapped #imgmojo-studio-pip-tp {
  flex: 1 1 0;
}
`

function getStudioRuntime() {
  if (typeof window === 'undefined') {
    return {
      win: null,
      openingPromise: null,
      slots: { teleprompter: null, camera: null },
      layout: { ...DEFAULT_LAYOUT },
    }
  }
  if (!window[STUDIO_PIP_GLOBAL_KEY]) {
    window[STUDIO_PIP_GLOBAL_KEY] = {
      win: null,
      openingPromise: null,
      slots: { teleprompter: null, camera: null },
      layout: loadStudioLayout(),
    }
  }
  return window[STUDIO_PIP_GLOBAL_KEY]
}

export function supportsStudioDocumentPiP() {
  return (
    typeof window !== 'undefined' &&
    'documentPictureInPicture' in window &&
    typeof window.documentPictureInPicture?.requestWindow === 'function'
  )
}

export function getActiveStudioPiPWindow() {
  if (typeof window === 'undefined') return null
  const runtime = getStudioRuntime()
  if (runtime.win && !runtime.win.closed) return runtime.win
  try {
    const pipWin = window.documentPictureInPicture?.window || null
    if (pipWin && !pipWin.closed) {
      runtime.win = pipWin
      return pipWin
    }
  } catch {
    // Ignore PiP access error
  }
  runtime.win = null
  return null
}

export function isStudioPiPOpen() {
  return Boolean(getActiveStudioPiPWindow())
}

export function hasBothStudioSlotsOpen() {
  const runtime = getStudioRuntime()
  return Boolean(runtime.slots.teleprompter && runtime.slots.camera)
}

function applyStudioLayoutStyles(win, { resizeWindow = false } = {}) {
  if (!win || win.closed) return
  const runtime = getStudioRuntime()
  const { root, stage, layoutBtn, swapBtn } = ensureLayoutInWindow(win)
  const hasTp = Boolean(runtime.slots.teleprompter)
  const hasCam = Boolean(runtime.slots.camera)
  const { orientation, swapped, splitRatio } = runtime.layout

  root.classList.toggle('has-tp', hasTp)
  root.classList.toggle('has-cam', hasCam)
  root.classList.toggle('is-column', orientation === 'column')
  root.classList.toggle('is-swapped', swapped)

  const effectivePct = (clamp(splitRatio, 0.25, 0.78, 0.64) * 100).toFixed(2)
  stage.style.setProperty('--studio-split', `${effectivePct}%`)

  if (layoutBtn) {
    layoutBtn.textContent = orientation === 'row' ? '⬓ Stack Top/Bottom' : '◫ Side by Side'
    layoutBtn.title =
      orientation === 'row'
        ? 'Stack Teleprompter and Camera vertically'
        : 'Place Teleprompter and Camera side by side'
  }
  if (swapBtn) {
    swapBtn.textContent = orientation === 'row' ? '⇄ Swap Left/Right' : '⇅ Swap Top/Bottom'
  }

  if (hasTp && hasCam) {
    win.document.title = 'Teleprompter & Camera (All Tabs) — ImgMojo'
    if (resizeWindow) {
      try {
        const availW = window.screen?.availWidth || 1280
        const availH = window.screen?.availHeight || 720
        if (orientation === 'column') {
          const targetW = Math.min(720, Math.max(460, Math.round(availW * 0.48)))
          const targetH = Math.min(500, Math.max(400, Math.round(availH * 0.56)))
          win.resizeTo(targetW, targetH)
        } else {
          const targetW = Math.min(980, Math.max(760, Math.round(availW * 0.72)))
          win.resizeTo(targetW, 276)
        }
      } catch {
        // Ignore browser resize restriction
      }
    }
  } else if (hasTp) {
    win.document.title = 'Teleprompter — ImgMojo'
    if (resizeWindow) {
      try {
        const availW = window.screen?.availWidth || 1280
        const targetW = Math.min(760, Math.max(520, Math.round(availW * 0.56)))
        win.resizeTo(targetW, 240)
      } catch {
        // Ignore
      }
    }
  } else if (hasCam) {
    win.document.title = 'Camera — ImgMojo'
    if (resizeWindow) {
      try {
        win.resizeTo(340, 232)
      } catch {
        // Ignore
      }
    }
  }
}

function ensureLayoutInWindow(win) {
  const doc = win.document
  let styleEl = doc.getElementById(STUDIO_PIP_STYLE_ID)
  if (!styleEl) {
    styleEl = doc.createElement('style')
    styleEl.id = STUDIO_PIP_STYLE_ID
    styleEl.textContent = STUDIO_PIP_LAYOUT_CSS
    doc.head.appendChild(styleEl)
  } else if (styleEl.textContent !== STUDIO_PIP_LAYOUT_CSS) {
    styleEl.textContent = STUDIO_PIP_LAYOUT_CSS
  }

  let root = doc.getElementById('imgmojo-studio-pip-root')
  if (!root) {
    doc.body.innerHTML = ''
    root = doc.createElement('div')
    root.id = 'imgmojo-studio-pip-root'

    const toolbar = doc.createElement('div')
    toolbar.id = 'imgmojo-studio-pip-toolbar'

    const tbLeft = doc.createElement('div')
    tbLeft.className = 'imgmojo-studio-tb-left'
    const pill = doc.createElement('span')
    pill.className = 'imgmojo-studio-tb-pill'
    const dot = doc.createElement('span')
    dot.className = 'imgmojo-studio-tb-dot'
    pill.appendChild(dot)
    pill.appendChild(doc.createTextNode('All Tabs · Both Visible'))
    const hint = doc.createElement('span')
    hint.className = 'imgmojo-studio-tb-hint'
    hint.textContent = 'Drag divider to resize · Separate to pop out'
    tbLeft.appendChild(pill)
    tbLeft.appendChild(hint)

    const tbActions = doc.createElement('div')
    tbActions.className = 'imgmojo-studio-tb-actions'

    const swapBtn = doc.createElement('button')
    swapBtn.id = 'imgmojo-studio-swap-btn'
    swapBtn.type = 'button'
    swapBtn.className = 'imgmojo-studio-tb-btn'
    swapBtn.textContent = '⇄ Swap Left/Right'
    swapBtn.addEventListener('click', () => {
      const runtime = getStudioRuntime()
      runtime.layout.swapped = !runtime.layout.swapped
      runtime.layout.splitRatio = clamp(1 - runtime.layout.splitRatio, 0.25, 0.78, 0.5)
      saveStudioLayout(runtime.layout)
      applyStudioLayoutStyles(win, { resizeWindow: false })
    })

    const layoutBtn = doc.createElement('button')
    layoutBtn.id = 'imgmojo-studio-orient-btn'
    layoutBtn.type = 'button'
    layoutBtn.className = 'imgmojo-studio-tb-btn'
    layoutBtn.textContent = '⬓ Stack Top/Bottom'
    layoutBtn.addEventListener('click', () => {
      const runtime = getStudioRuntime()
      runtime.layout.orientation = runtime.layout.orientation === 'row' ? 'column' : 'row'
      if (runtime.layout.orientation === 'column') {
        runtime.layout.splitRatio = 0.52
      } else {
        runtime.layout.splitRatio = runtime.layout.swapped ? 0.36 : 0.64
      }
      saveStudioLayout(runtime.layout)
      applyStudioLayoutStyles(win, { resizeWindow: true })
    })

    tbActions.appendChild(swapBtn)
    tbActions.appendChild(layoutBtn)
    toolbar.appendChild(tbLeft)
    toolbar.appendChild(tbActions)

    const stage = doc.createElement('div')
    stage.id = 'imgmojo-studio-pip-stage'

    const tpSlot = doc.createElement('div')
    tpSlot.id = 'imgmojo-studio-pip-tp'

    const divider = doc.createElement('div')
    divider.id = 'imgmojo-studio-pip-divider'
    divider.title = 'Drag to resize Teleprompter & Camera · Double-click to reset'

    divider.addEventListener('dblclick', () => {
      const runtime = getStudioRuntime()
      runtime.layout.splitRatio =
        runtime.layout.orientation === 'column'
          ? 0.52
          : runtime.layout.swapped
          ? 0.36
          : 0.64
      saveStudioLayout(runtime.layout)
      applyStudioLayoutStyles(win, { resizeWindow: false })
    })

    divider.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      event.preventDefault()
      const runtime = getStudioRuntime()
      const rect = stage.getBoundingClientRect()
      const isCol = runtime.layout.orientation === 'column'
      const total = isCol ? rect.height : rect.width
      if (total <= 20) return

      const pointerId = event.pointerId
      try {
        divider.setPointerCapture?.(pointerId)
      } catch {
        // Ignore
      }
      divider.classList.add('dragging')

      const onMove = (moveEvent) => {
        const offset = isCol ? moveEvent.clientY - rect.top : moveEvent.clientX - rect.left
        const ratio = clamp(offset / total, 0.25, 0.78, runtime.layout.splitRatio)
        runtime.layout.splitRatio = ratio
        stage.style.setProperty('--studio-split', `${(ratio * 100).toFixed(2)}%`)
      }

      const cleanup = () => {
        divider.classList.remove('dragging')
        try {
          divider.releasePointerCapture?.(pointerId)
        } catch {
          // Ignore
        }
        win.removeEventListener('pointermove', onMove)
        win.removeEventListener('pointerup', cleanup)
        win.removeEventListener('pointercancel', cleanup)
        win.removeEventListener('blur', cleanup)
        saveStudioLayout(runtime.layout)
      }

      win.addEventListener('pointermove', onMove)
      win.addEventListener('pointerup', cleanup)
      win.addEventListener('pointercancel', cleanup)
      win.addEventListener('blur', cleanup)
    })

    const camSlot = doc.createElement('div')
    camSlot.id = 'imgmojo-studio-pip-cam'

    stage.appendChild(tpSlot)
    stage.appendChild(divider)
    stage.appendChild(camSlot)

    root.appendChild(toolbar)
    root.appendChild(stage)
    doc.body.appendChild(root)
  }

  return {
    root,
    stage: doc.getElementById('imgmojo-studio-pip-stage'),
    teleprompter: doc.getElementById('imgmojo-studio-pip-tp'),
    camera: doc.getElementById('imgmojo-studio-pip-cam'),
    layoutBtn: doc.getElementById('imgmojo-studio-orient-btn'),
    swapBtn: doc.getElementById('imgmojo-studio-swap-btn'),
  }
}

function requestPiPWindowWithTimeout(options, timeoutMs = 900) {
  return new Promise((resolve) => {
    let settled = false
    const timer = window.setTimeout(() => {
      if (!settled) {
        settled = true
        resolve(null)
      }
    }, timeoutMs)

    window.documentPictureInPicture
      .requestWindow(options)
      .then((win) => {
        window.clearTimeout(timer)
        if (!settled) {
          settled = true
          resolve(win || null)
        } else if (win && !win.closed) {
          try {
            win.close()
          } catch {
            // Ignore
          }
        }
      })
      .catch(() => {
        window.clearTimeout(timer)
        if (!settled) {
          settled = true
          resolve(null)
        }
      })
  })
}

function attachWindowCloseListeners(win) {
  if (win.__imgmojoStudioBound) return
  win.__imgmojoStudioBound = true

  const handleClose = () => {
    const runtime = getStudioRuntime()
    if (runtime.win !== win) return
    runtime.win = null
    const tpCleanup = runtime.slots.teleprompter
    const camCleanup = runtime.slots.camera
    runtime.slots.teleprompter = null
    runtime.slots.camera = null
    try {
      tpCleanup?.()
    } catch {
      // Ignore
    }
    try {
      camCleanup?.()
    } catch {
      // Ignore
    }
  }

  win.addEventListener('pagehide', handleClose, { once: true })
  win.addEventListener('beforeunload', handleClose, { once: true })
}

/**
 * Acquire a slot ('teleprompter' | 'camera') in the Always-on-Top Studio Document PiP window.
 * If the window is already open for the other slot, reuses it immediately with ZERO user gesture,
 * so BOTH Teleprompter and Camera stay visible together over ALL browser tabs & apps!
 */
export async function acquireStudioPiPSlot(
  slotName,
  { onClose, preferredWidth, preferredHeight } = {}
) {
  if (typeof window === 'undefined' || !supportsStudioDocumentPiP()) return null
  const runtime = getStudioRuntime()

  let win = getActiveStudioPiPWindow()

  if (!win) {
    if (runtime.openingPromise) {
      win = await runtime.openingPromise
    } else {
      const availW = window.screen?.availWidth || 1280
      const width =
        preferredWidth ||
        (slotName === 'camera'
          ? 340
          : Math.min(760, Math.max(520, Math.round(availW * 0.56))))
      const height = preferredHeight || (slotName === 'camera' ? 232 : 240)

      runtime.openingPromise = requestPiPWindowWithTimeout({ width, height }, 900)
      try {
        win = await runtime.openingPromise
      } finally {
        runtime.openingPromise = null
      }
      if (win && !win.closed) {
        runtime.win = win
        attachWindowCloseListeners(win)
      }
    }
  }

  if (!win || win.closed) return null

  attachWindowCloseListeners(win)
  runtime.slots[slotName] = typeof onClose === 'function' ? onClose : () => {}
  const containers = ensureLayoutInWindow(win)
  applyStudioLayoutStyles(win, { resizeWindow: true })

  return {
    win,
    container: containers[slotName],
  }
}

/**
 * Release a slot ('teleprompter' | 'camera'). Closes the Document PiP window only if no slots remain.
 */
export function releaseStudioPiPSlot(slotName) {
  const runtime = getStudioRuntime()
  runtime.slots[slotName] = null

  const win = getActiveStudioPiPWindow()
  if (!win) return

  const hasAny = Boolean(runtime.slots.teleprompter || runtime.slots.camera)
  if (!hasAny) {
    runtime.win = null
    try {
      win.close()
    } catch {
      // Ignore close error
    }
  } else {
    applyStudioLayoutStyles(win, { resizeWindow: true })
  }
}
