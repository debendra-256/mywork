import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Camera,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  FlipHorizontal,
  Globe,
  GripVertical,
  Monitor,
  Move,
  ShieldCheck,
  Sliders,
  X,
} from 'lucide-react'
import {
  acquireStudioPiPSlot,
  hasBothStudioSlotsOpen,
  releaseStudioPiPSlot,
  supportsStudioDocumentPiP,
} from './studioPiP'

const STORAGE_KEY = 'imgmojo_recorder_camera_v1'
const SYNC_CHANNEL_NAME = 'imgmojo_camera_sync_v1'
const OVERLAY_HOST_ID = 'imgmojo-camera-host'
const OVERLAY_STYLE_ID = 'imgmojo-camera-styles'
const RUNTIME_GLOBAL_KEY = '__IMGMOJO_CAMERA_RUNTIME__'
const ROUTE_CHANGE_EVENT = 'imgmojo:route-change'
const TAB_ID =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `cam_tab_${Date.now()}_${Math.random().toString(36).slice(2)}`

export const CAMERA_SIZE_PRESETS = [
  { id: 'small', label: 'Small', canvasRatio: 0.18, overlayWidth: 210 },
  { id: 'medium', label: 'Medium', canvasRatio: 0.24, overlayWidth: 270 },
  { id: 'large', label: 'Large', canvasRatio: 0.3, overlayWidth: 340 },
]

export const CAMERA_POSITION_PRESETS = [
  { id: 'top-left', label: 'Top Left' },
  { id: 'top-right', label: 'Top Right' },
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'bottom-right', label: 'Bottom Right' },
]

const VALID_SIZES = new Set(CAMERA_SIZE_PRESETS.map((item) => item.id))
const VALID_POSITIONS = new Set(CAMERA_POSITION_PRESETS.map((item) => item.id))

const DEFAULT_PERSISTED = {
  overlayEnabled: false,
  followAllPages: true,
  autoFloatOnRecord: true,
  visibleOnPage: true,
  collapsed: false,
  settingsOpen: false,
  mirror: true,
  size: 'medium',
  position: 'bottom-right',
  posX: null,
  posY: null,
  boxWidth: 270,
}

function isRecorderRoute() {
  if (typeof window === 'undefined') return true
  const path = (window.location.pathname || '').toLowerCase()
  return (
    path === '/recorder' ||
    path === '/screen-recorder' ||
    path.startsWith('/recorder/') ||
    path.startsWith('/screen-recorder/')
  )
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

function getRuntime() {
  if (typeof window === 'undefined') {
    return {
      overlayRoot: null,
      overlayHostEl: null,
      stream: null,
      streamPromise: null,
      streamGeneration: 0,
      pipVideoEl: null,
      floatingWindow: null,
      floatingRoot: null,
      floatingIsStudioPiP: false,
      openingFloating: false,
      externalFloatingTabId: null,
      generation: 0,
    }
  }
  if (!window[RUNTIME_GLOBAL_KEY]) {
    window[RUNTIME_GLOBAL_KEY] = {
      overlayRoot: null,
      overlayHostEl: null,
      stream: null,
      streamPromise: null,
      streamGeneration: 0,
      pipVideoEl: null,
      floatingWindow: null,
      floatingRoot: null,
      floatingIsStudioPiP: false,
      openingFloating: false,
      externalFloatingTabId: null,
      generation: 0,
    }
  }
  if (typeof window[RUNTIME_GLOBAL_KEY].streamGeneration !== 'number') {
    window[RUNTIME_GLOBAL_KEY].streamGeneration = 0
  }
  return window[RUNTIME_GLOBAL_KEY]
}

function isStreamLive(stream) {
  if (!stream) return false
  const tracks = stream.getVideoTracks()
  return tracks.length > 0 && tracks.some((track) => track.readyState === 'live')
}

function hasActiveDocumentPiP() {
  if (typeof window === 'undefined') return false
  try {
    if (window.__IMGMOJO_TELEPROMPTER_RUNTIME__?.openingFloating) return true
    const pipWin = window.documentPictureInPicture?.window || null
    return Boolean(pipWin && !pipWin.closed)
  } catch {
    return false
  }
}

function hasAnyOpenFloatingCamera() {
  const runtime = getRuntime()
  if (runtime.openingFloating) return true
  if (runtime.floatingWindow && !runtime.floatingWindow.closed) return true
  if (
    typeof document !== 'undefined' &&
    document.pictureInPictureElement &&
    document.pictureInPictureElement === runtime.pipVideoEl
  ) {
    return true
  }
  if (runtime.externalFloatingTabId && runtime.externalFloatingTabId !== TAB_ID) return true
  return false
}

function loadPersistedState() {
  if (typeof window === 'undefined') return { ...DEFAULT_PERSISTED }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_PERSISTED }
    const parsed = JSON.parse(raw)
    const size = VALID_SIZES.has(parsed.size) ? parsed.size : DEFAULT_PERSISTED.size
    const position = VALID_POSITIONS.has(parsed.position)
      ? parsed.position
      : DEFAULT_PERSISTED.position
    return {
      ...DEFAULT_PERSISTED,
      overlayEnabled: Boolean(parsed.overlayEnabled),
      followAllPages:
        typeof parsed.followAllPages === 'boolean'
          ? parsed.followAllPages
          : DEFAULT_PERSISTED.followAllPages,
      autoFloatOnRecord:
        typeof parsed.autoFloatOnRecord === 'boolean'
          ? parsed.autoFloatOnRecord
          : DEFAULT_PERSISTED.autoFloatOnRecord,
      visibleOnPage:
        typeof parsed.visibleOnPage === 'boolean'
          ? parsed.visibleOnPage
          : DEFAULT_PERSISTED.visibleOnPage,
      collapsed: Boolean(parsed.collapsed),
      settingsOpen: Boolean(parsed.settingsOpen),
      mirror: typeof parsed.mirror === 'boolean' ? parsed.mirror : DEFAULT_PERSISTED.mirror,
      size,
      position,
      posX: typeof parsed.posX === 'number' && Number.isFinite(parsed.posX) ? parsed.posX : null,
      posY: typeof parsed.posY === 'number' && Number.isFinite(parsed.posY) ? parsed.posY : null,
      boxWidth: clampNumber(parsed.boxWidth, 170, 520, DEFAULT_PERSISTED.boxWidth),
    }
  } catch {
    return { ...DEFAULT_PERSISTED }
  }
}

function extractPersisted(state) {
  return {
    overlayEnabled: state.overlayEnabled,
    followAllPages: state.followAllPages,
    autoFloatOnRecord: state.autoFloatOnRecord,
    visibleOnPage: state.visibleOnPage,
    collapsed: state.collapsed,
    settingsOpen: state.settingsOpen,
    mirror: state.mirror,
    size: state.size,
    position: state.position,
    posX: state.posX,
    posY: state.posY,
    boxWidth: state.boxWidth,
  }
}

const syncChannel =
  typeof window !== 'undefined' && typeof window.BroadcastChannel === 'function'
    ? new window.BroadcastChannel(SYNC_CHANNEL_NAME)
    : null

let persistTimer = 0
let pendingBroadcast = false

let storeState = {
  ...loadPersistedState(),
  floatingMode: 'none', // 'none' | 'pip' | 'popup'
  cameraError: '',
  suppressedForCapture: false,
  recordingActive: false,
  streamReady: false,
}

const listeners = new Set()

function notifyListeners() {
  listeners.forEach((listener) => listener())
}

function flushPersistedState() {
  if (typeof window === 'undefined') return
  if (persistTimer) {
    window.clearTimeout(persistTimer)
    persistTimer = 0
  }
  const payload = extractPersisted(storeState)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage quota / private mode errors
  }
  if (pendingBroadcast && syncChannel) {
    try {
      syncChannel.postMessage({ type: 'sync', payload })
    } catch {
      // Ignore closed channel
    }
  }
  pendingBroadcast = false
}

function schedulePersist(broadcast = true, immediate = false) {
  if (typeof window === 'undefined') return
  if (broadcast) pendingBroadcast = true
  if (immediate) {
    flushPersistedState()
    return
  }
  if (persistTimer) window.clearTimeout(persistTimer)
  persistTimer = window.setTimeout(flushPersistedState, 180)
}

function broadcastFloatingOwner(ownerTabId) {
  if (!syncChannel) return
  try {
    syncChannel.postMessage({ type: 'floating-owner', ownerTabId })
  } catch {
    // Ignore closed channel
  }
}

const IMMEDIATE_PERSIST_KEYS = [
  'overlayEnabled',
  'followAllPages',
  'autoFloatOnRecord',
  'visibleOnPage',
  'collapsed',
  'settingsOpen',
  'mirror',
  'size',
  'position',
]

function setStoreState(updater, { persist = true, broadcast = true, immediate = false } = {}) {
  const nextPartial = typeof updater === 'function' ? updater(storeState) : updater
  if (!nextPartial || typeof nextPartial !== 'object') return
  storeState = { ...storeState, ...nextPartial }
  if (persist) {
    const shouldFlushNow =
      immediate ||
      IMMEDIATE_PERSIST_KEYS.some((key) => Object.prototype.hasOwnProperty.call(nextPartial, key))
    schedulePersist(broadcast, shouldFlushNow)
  }
  syncOverlayHost()
  notifyListeners()
}

if (syncChannel) {
  syncChannel.onmessage = (event) => {
    const msg = event.data
    if (!msg || typeof msg !== 'object') return
    if (msg.type === 'sync' && msg.payload) {
      if (!msg.payload.overlayEnabled) {
        cleanupFloatingCamera({
          disableOverlay: true,
          clearRecording: true,
          persist: false,
          broadcast: false,
        })
      }
      setStoreState(msg.payload, { persist: false, broadcast: false })
    } else if (msg.type === 'floating-owner') {
      const runtime = getRuntime()
      runtime.externalFloatingTabId = msg.ownerTabId || null
      syncOverlayHost()
      notifyListeners()
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue) {
      try {
        const parsed = JSON.parse(event.newValue)
        if (!parsed.overlayEnabled) {
          cleanupFloatingCamera({
            disableOverlay: true,
            clearRecording: true,
            persist: false,
            broadcast: false,
          })
        }
        setStoreState(parsed, { persist: false, broadcast: false })
      } catch {
        // Ignore invalid storage JSON
      }
    }
  })
  window.addEventListener('popstate', () => {
    syncOverlayHost()
  })
  window.addEventListener(ROUTE_CHANGE_EVENT, () => {
    syncOverlayHost()
  })
  window.addEventListener('pagehide', () => {
    if (persistTimer) flushPersistedState()
    const runtime = getRuntime()
    if (runtime.floatingWindow || runtime.pipVideoEl) {
      broadcastFloatingOwner(null)
    }
    stopManagedCameraStream()
  })
}

export function getCameraOverlayState() {
  return storeState
}

export function getCameraCanvasConfig() {
  const sizePreset =
    CAMERA_SIZE_PRESETS.find((item) => item.id === storeState.size) || CAMERA_SIZE_PRESETS[1]
  return {
    sizeRatio: sizePreset.canvasRatio,
    position: storeState.position || 'bottom-right',
    mirror: Boolean(storeState.mirror),
  }
}

export function subscribeCameraOverlay(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useCameraOverlayState() {
  return useSyncExternalStore(
    subscribeCameraOverlay,
    getCameraOverlayState,
    getCameraOverlayState
  )
}

export function updateCameraOverlay(partial, options) {
  setStoreState(partial, options)
}

export function resetCameraOverlayPosition() {
  setStoreState(
    {
      posX: null,
      posY: null,
      boxWidth:
        (CAMERA_SIZE_PRESETS.find((item) => item.id === storeState.size) || CAMERA_SIZE_PRESETS[1])
          .overlayWidth,
    },
    { immediate: true }
  )
}

export function supportsVideoPiP() {
  if (typeof document === 'undefined') return false
  return Boolean(
    document.pictureInPictureEnabled &&
      typeof HTMLVideoElement !== 'undefined' &&
      typeof HTMLVideoElement.prototype.requestPictureInPicture === 'function'
  )
}

export async function ensureOverlayCameraStream() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    setStoreState(
      { cameraError: 'Camera access requires a supported browser and HTTPS.' },
      { persist: false }
    )
    return null
  }
  const runtime = getRuntime()
  if (isStreamLive(runtime.stream)) {
    if (!storeState.streamReady) {
      setStoreState({ streamReady: true, cameraError: '' }, { persist: false })
    }
    return runtime.stream
  }
  if (runtime.streamPromise) {
    return runtime.streamPromise
  }
  const myStreamGen = runtime.streamGeneration
  runtime.streamPromise = navigator.mediaDevices
    .getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 60 } },
      audio: false,
    })
    .then((stream) => {
      runtime.streamPromise = null
      if (myStreamGen !== runtime.streamGeneration || (!storeState.overlayEnabled && !runtime.openingFloating)) {
        stream.getTracks().forEach((track) => track.stop())
        return null
      }
      runtime.stream = stream
      const track = stream.getVideoTracks()[0]
      if (track) {
        track.addEventListener(
          'ended',
          () => {
            if (runtime.stream === stream) {
              runtime.stream = null
              setStoreState({ streamReady: false }, { persist: false })
            }
          },
          { once: true }
        )
      }
      setStoreState({ streamReady: true, cameraError: '' }, { persist: false })
      return stream
    })
    .catch((err) => {
      runtime.streamPromise = null
      setStoreState(
        {
          streamReady: false,
          cameraError:
            err instanceof Error
              ? err.message
              : 'Could not access webcam. Check browser camera permissions.',
        },
        { persist: false }
      )
      return null
    })
  return runtime.streamPromise
}

export function attachExternalCameraStream(stream) {
  if (!isStreamLive(stream)) return
  const runtime = getRuntime()
  if (isStreamLive(runtime.stream)) return
  try {
    const clonedTracks = stream.getVideoTracks().map((track) => track.clone())
    const clonedStream = new MediaStream(clonedTracks)
    runtime.stream = clonedStream
    clonedTracks[0]?.addEventListener(
      'ended',
      () => {
        if (runtime.stream === clonedStream) {
          runtime.stream = null
          setStoreState({ streamReady: false }, { persist: false })
        }
      },
      { once: true }
    )
    setStoreState({ streamReady: true, cameraError: '' }, { persist: false })
  } catch {
    // Ignore clone failures
  }
}

export function getClonedCameraStreamForRecorder() {
  const runtime = getRuntime()
  if (!isStreamLive(runtime.stream)) return null
  try {
    const clonedTracks = runtime.stream.getVideoTracks().map((track) => track.clone())
    return new MediaStream(clonedTracks)
  } catch {
    return null
  }
}

export async function acquireClonedCameraStreamForRecorder() {
  const runtime = getRuntime()
  if (isStreamLive(runtime.stream)) {
    return getClonedCameraStreamForRecorder()
  }
  if (runtime.streamPromise) {
    try {
      await runtime.streamPromise
      if (isStreamLive(runtime.stream)) {
        return getClonedCameraStreamForRecorder()
      }
    } catch {
      // Fall back to direct getUserMedia below
    }
  }
  return null
}

function stopManagedCameraStream() {
  const runtime = getRuntime()
  runtime.streamGeneration += 1
  if (runtime.stream) {
    try {
      runtime.stream.getTracks().forEach((track) => track.stop())
    } catch {
      // Ignore stop error
    }
    runtime.stream = null
  }
  runtime.streamPromise = null
  if (storeState.streamReady) {
    setStoreState({ streamReady: false }, { persist: false })
  }
}

function releaseOverlayStreamIfUnused() {
  const runtime = getRuntime()
  if (storeState.recordingActive || runtime.openingFloating) return
  const needsStream =
    storeState.overlayEnabled &&
    (storeState.floatingMode !== 'none' ||
      (storeState.visibleOnPage &&
        (storeState.followAllPages || isRecorderRoute()) &&
        !storeState.suppressedForCapture &&
        !hasAnyOpenFloatingCamera()))
  if (!needsStream && runtime.stream) {
    stopManagedCameraStream()
  }
}

export function syncRecorderToCameraOverlay(event, payload = {}) {
  if (event === 'capture-ready' || event === 'start') {
    const hasCamera = Boolean(payload.cameraEnabled)
    if (payload.cameraStream) {
      attachExternalCameraStream(payload.cameraStream)
    }
    setStoreState(
      (prev) => ({
        recordingActive: true,
        suppressedForCapture:
          hasCamera && prev.floatingMode === 'none' && !getRuntime().openingFloating,
      }),
      { persist: false }
    )
  } else if (event === 'stop') {
    cleanupFloatingCamera({ disableOverlay: true, clearRecording: true })
  } else if (event === 'idle') {
    if (payload.stopCamera) {
      cleanupFloatingCamera({ disableOverlay: true, clearRecording: true })
    } else {
      setStoreState(
        {
          recordingActive: false,
          suppressedForCapture: false,
        },
        { persist: false }
      )
      releaseOverlayStreamIfUnused()
    }
  }
}

export function syncCameraOverlayForRoute() {
  syncOverlayHost()
  releaseOverlayStreamIfUnused()
}

const CAMERA_OVERLAY_CSS = `
.imgmojo-cam-shell {
  position: fixed;
  z-index: 2147483646;
  border-radius: 14px;
  border: 2px solid rgba(255, 255, 255, 0.85);
  background: #0d101d;
  color: #f8fafc;
  box-shadow: 0 14px 36px rgba(5, 8, 22, 0.45);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  overflow: hidden;
  user-select: none;
  pointer-events: auto;
  box-sizing: border-box;
}

.imgmojo-cam-shell *,
.imgmojo-cam-shell *::before,
.imgmojo-cam-shell *::after {
  box-sizing: border-box;
}

.imgmojo-cam-shell.imgmojo-cam-dragging {
  box-shadow: 0 18px 44px rgba(124, 58, 237, 0.38), 0 0 0 2px rgba(196, 181, 253, 0.85);
}

.imgmojo-cam-shell.imgmojo-cam-window {
  position: relative;
  top: auto !important;
  left: auto !important;
  right: auto !important;
  bottom: auto !important;
  width: 100% !important;
  height: 100% !important;
  border-radius: 0;
  border: 0;
  display: flex;
  flex-direction: column;
  box-shadow: none;
}

.imgmojo-cam-shell.imgmojo-cam-collapsed {
  width: auto !important;
}

.imgmojo-cam-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 8px;
  background: rgba(13, 16, 29, 0.94);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  cursor: grab;
  touch-action: none;
}

.imgmojo-cam-bar:active {
  cursor: grabbing;
}

.imgmojo-cam-pip .imgmojo-cam-bar {
  cursor: default;
}

.imgmojo-cam-popup .imgmojo-cam-bar {
  cursor: grab;
}

.imgmojo-cam-popup .imgmojo-cam-bar:active {
  cursor: grabbing;
}

.imgmojo-cam-collapsed .imgmojo-cam-bar {
  border-bottom: 0;
}

.imgmojo-cam-left {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  flex: 1 1 auto;
  overflow: hidden;
}

.imgmojo-cam-grip {
  display: inline-flex;
  align-items: center;
  color: rgba(245, 166, 35, 0.85);
  flex-shrink: 0;
}

.imgmojo-cam-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: rgba(245, 166, 35, 0.16);
  color: #fde68a;
  border: 1px solid rgba(245, 166, 35, 0.42);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.imgmojo-cam-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
  flex-shrink: 0;
}

.imgmojo-cam-controls {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}

.imgmojo-cam-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 24px;
  padding: 0 6px;
  border-radius: 7px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.08);
  color: #f1f5f9;
  font-size: 10.5px;
  font-weight: 650;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.14s ease, border-color 0.14s ease;
}

.imgmojo-cam-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.32);
}

.imgmojo-cam-btn.active {
  background: rgba(245, 166, 35, 0.24);
  border-color: rgba(245, 166, 35, 0.72);
  color: #fde68a;
}

.imgmojo-cam-btn.primary {
  background: linear-gradient(135deg, #f5a623, #d97706);
  border-color: rgba(253, 224, 71, 0.45);
  color: #09090b;
  font-weight: 750;
}

.imgmojo-cam-btn.danger:hover {
  background: rgba(239, 68, 68, 0.36);
  border-color: rgba(248, 113, 113, 0.6);
}

.imgmojo-cam-drawer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  flex-wrap: wrap;
  padding: 6px 8px;
  background: rgba(8, 11, 22, 0.92);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.imgmojo-cam-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #090c16;
  overflow: hidden;
}

.imgmojo-cam-window .imgmojo-cam-stage {
  flex: 1;
  aspect-ratio: auto;
  min-height: 0;
}

.imgmojo-cam-video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: #090c16;
}

.imgmojo-cam-video.mirrored {
  transform: scaleX(-1);
}

.imgmojo-cam-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px;
  text-align: center;
  color: #cbd5e1;
  font-size: 11.5px;
}

.imgmojo-cam-corner-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 20px;
  height: 20px;
  cursor: nwse-resize;
  touch-action: none;
  z-index: 4;
}

.imgmojo-cam-corner-resize::after {
  content: "";
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 9px;
  height: 9px;
  border-right: 2px solid rgba(255, 255, 255, 0.85);
  border-bottom: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 0 0 2px 0;
}
`

function ensureDocumentStyles(targetDoc) {
  if (!targetDoc || !targetDoc.head) return
  let styleEl = targetDoc.getElementById(OVERLAY_STYLE_ID)
  if (!styleEl) {
    styleEl = targetDoc.createElement('style')
    styleEl.id = OVERLAY_STYLE_ID
    styleEl.textContent = CAMERA_OVERLAY_CSS
    targetDoc.head.appendChild(styleEl)
  } else if (styleEl.textContent !== CAMERA_OVERLAY_CSS) {
    styleEl.textContent = CAMERA_OVERLAY_CSS
  }
}

function getCameraWindowMetrics(size, position) {
  const widthBySize = { small: 260, medium: 340, large: 420 }
  const width = widthBySize[size] || 340
  const height = Math.round((width * 9) / 16) + 42
  const availLeft = window.screen?.availLeft || 0
  const availTop = window.screen?.availTop || 0
  const availWidth = window.screen?.availWidth || 1280
  const availHeight = window.screen?.availHeight || 720
  const marginX = 24
  const marginY = 32
  const isLeft = position === 'top-left' || position === 'bottom-left'
  const isTop = position === 'top-left' || position === 'top-right'
  const left = Math.max(
    availLeft,
    Math.round(isLeft ? availLeft + marginX : availLeft + availWidth - width - marginX)
  )
  const top = Math.max(
    availTop,
    Math.round(isTop ? availTop + marginY : availTop + availHeight - height - marginY)
  )
  return { width, height, left, top }
}

function computeCornerStyle(position, boxWidth, collapsed) {
  const margin = 18
  const base = {
    width: collapsed ? undefined : `min(${boxWidth}px, calc(100vw - 24px))`,
  }
  if (position === 'top-left') {
    return { ...base, left: `${margin}px`, top: `${margin}px` }
  }
  if (position === 'top-right') {
    return { ...base, right: `${margin}px`, top: `${margin}px` }
  }
  if (position === 'bottom-left') {
    return { ...base, left: `${margin}px`, bottom: `${margin}px` }
  }
  return { ...base, right: `${margin}px`, bottom: `${margin}px` }
}

function CameraOverlayDisplay({ mode = 'overlay', hostWindow }) {
  const state = useCameraOverlayState()
  const [dragging, setDragging] = useState(false)
  const [hasLiveFrame, setHasLiveFrame] = useState(false)
  const shellRef = useRef(null)
  const videoRef = useRef(null)
  const popupCanvasRef = useRef(null)
  const mirrorRef = useRef(state.mirror)
  mirrorRef.current = state.mirror
  const activePointerCleanupRef = useRef(null)

  const {
    mirror,
    followAllPages,
    autoFloatOnRecord,
    settingsOpen,
    collapsed,
    size,
    position,
    posX,
    posY,
    boxWidth,
    cameraError,
    streamReady,
  } = state

  const isWindowMode = mode === 'pip' || mode === 'popup'

  // On-page overlay: attach live MediaStream directly to local <video> element
  useEffect(() => {
    if (isWindowMode || collapsed) return
    let active = true
    let boundVideo = null
    const onReady = () => {
      if (!active || !boundVideo) return
      void boundVideo.play().catch(() => undefined)
      if (boundVideo.videoWidth > 0) setHasLiveFrame(true)
    }

    const bind = (stream) => {
      if (!active || !stream || !videoRef.current) return
      boundVideo = videoRef.current
      boundVideo.muted = true
      boundVideo.playsInline = true
      boundVideo.autoplay = true
      if (boundVideo.srcObject !== stream) {
        boundVideo.srcObject = stream
      }
      boundVideo.addEventListener('loadedmetadata', onReady)
      boundVideo.addEventListener('loadeddata', onReady)
      boundVideo.addEventListener('playing', onReady)
      void boundVideo.play().catch(() => undefined)
      if (boundVideo.videoWidth > 0) setHasLiveFrame(true)
    }

    const runtime = getRuntime()
    if (isStreamLive(runtime.stream)) {
      bind(runtime.stream)
    } else {
      void ensureOverlayCameraStream().then((stream) => {
        if (active && stream) bind(stream)
      })
    }

    return () => {
      active = false
      if (boundVideo) {
        boundVideo.removeEventListener('loadedmetadata', onReady)
        boundVideo.removeEventListener('loadeddata', onReady)
        boundVideo.removeEventListener('playing', onReady)
      }
    }
  }, [isWindowMode, collapsed, streamReady])

  // Popup floating window: decode webcam in opener window & draw frames onto popup <canvas>
  // (avoids Chromium's cross-window MediaStream blank-frame bug in about:blank popups)
  useEffect(() => {
    if (!isWindowMode) return
    let active = true
    let timerId = 0
    const sourceVideo = document.createElement('video')
    sourceVideo.muted = true
    sourceVideo.playsInline = true
    sourceVideo.autoplay = true

    const startDrawing = (stream) => {
      if (!active || !stream) return
      sourceVideo.srcObject = stream
      void sourceVideo.play().catch(() => undefined)

      const paintFrame = () => {
        if (!active) return
        const canvas = popupCanvasRef.current
        if (!canvas || !sourceVideo.videoWidth || !sourceVideo.videoHeight) return
        const targetW = Math.max(2, Math.round(canvas.clientWidth || 340))
        const targetH = Math.max(2, Math.round(canvas.clientHeight || 192))
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW
          canvas.height = targetH
        }
        const ctx = canvas.getContext('2d', { alpha: false })
        if (!ctx) return

        const srcW = sourceVideo.videoWidth
        const srcH = sourceVideo.videoHeight
        const srcAspect = srcW / srcH
        const dstAspect = targetW / targetH
        let sx = 0
        let sy = 0
        let sw = srcW
        let sh = srcH
        if (srcAspect > dstAspect) {
          sw = srcH * dstAspect
          sx = (srcW - sw) / 2
        } else {
          sh = srcW / dstAspect
          sy = (srcH - sh) / 2
        }

        ctx.save()
        if (mirrorRef.current) {
          ctx.translate(targetW, 0)
          ctx.scale(-1, 1)
        }
        ctx.drawImage(sourceVideo, sx, sy, sw, sh, 0, 0, targetW, targetH)
        ctx.restore()
        setHasLiveFrame(true)
      }

      timerId = window.setInterval(paintFrame, 33)
      paintFrame()
    }

    const runtime = getRuntime()
    if (isStreamLive(runtime.stream)) {
      startDrawing(runtime.stream)
    } else {
      void ensureOverlayCameraStream().then((stream) => {
        if (active && stream) startDrawing(stream)
      })
    }

    return () => {
      active = false
      if (timerId) window.clearInterval(timerId)
      sourceVideo.pause()
      sourceVideo.srcObject = null
    }
  }, [isWindowMode, streamReady])

  useEffect(() => {
    return () => {
      if (activePointerCleanupRef.current) {
        activePointerCleanupRef.current()
        activePointerCleanupRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (isWindowMode || posX === null || posY === null) return
    const handleViewportResize = () => {
      const shell = shellRef.current
      if (!shell) return
      const rect = shell.getBoundingClientRect()
      const maxX = Math.max(8, window.innerWidth - rect.width - 8)
      const maxY = Math.max(8, window.innerHeight - rect.height - 8)
      const clampedX = clampNumber(posX, 8, maxX, 8)
      const clampedY = clampNumber(posY, 8, maxY, 8)
      if (clampedX !== posX || clampedY !== posY) {
        updateCameraOverlay({ posX: clampedX, posY: clampedY })
      }
    }
    window.addEventListener('resize', handleViewportResize)
    return () => window.removeEventListener('resize', handleViewportResize)
  }, [isWindowMode, posX, posY])

  const handleDragStart = (event) => {
    if (event.button !== 0) return
    if (event.target?.closest?.('button, input, a, label')) return
    if (activePointerCleanupRef.current) {
      activePointerCleanupRef.current()
      activePointerCleanupRef.current = null
    }

    if (isWindowMode) {
      const win = hostWindow
      if (!win || mode === 'pip') return
      event.preventDefault()
      const dragTarget = event.currentTarget
      const pointerId = event.pointerId
      try {
        dragTarget.setPointerCapture?.(pointerId)
      } catch {
        // Ignore synthetic events without active pointerId
      }
      const startScreenX = event.screenX
      const startScreenY = event.screenY
      const startWinX = typeof win.screenX === 'number' ? win.screenX : win.screenLeft || 0
      const startWinY = typeof win.screenY === 'number' ? win.screenY : win.screenTop || 0
      setDragging(true)
      const onMove = (moveEvent) => {
        try {
          win.moveTo(
            Math.round(startWinX + (moveEvent.screenX - startScreenX)),
            Math.round(startWinY + (moveEvent.screenY - startScreenY))
          )
        } catch {
          // Ignore browser move restriction
        }
      }
      const cleanup = () => {
        setDragging(false)
        try {
          dragTarget.releasePointerCapture?.(pointerId)
        } catch {
          // Ignore
        }
        win.removeEventListener('pointermove', onMove)
        win.removeEventListener('pointerup', cleanup)
        win.removeEventListener('pointercancel', cleanup)
        win.removeEventListener('blur', cleanup)
        activePointerCleanupRef.current = null
      }
      activePointerCleanupRef.current = cleanup
      win.addEventListener('pointermove', onMove)
      win.addEventListener('pointerup', cleanup)
      win.addEventListener('pointercancel', cleanup)
      win.addEventListener('blur', cleanup)
      return
    }

    const shell = shellRef.current
    if (!shell) return
    event.preventDefault()

    const dragTarget = event.currentTarget
    const pointerId = event.pointerId
    try {
      dragTarget.setPointerCapture?.(pointerId)
    } catch {
      // Ignore
    }

    const rect = shell.getBoundingClientRect()
    const offsetX = event.clientX - rect.left
    const offsetY = event.clientY - rect.top
    let latestX = rect.left
    let latestY = rect.top

    shell.style.right = 'auto'
    shell.style.bottom = 'auto'
    shell.style.left = `${latestX}px`
    shell.style.top = `${latestY}px`
    setDragging(true)

    const onMove = (moveEvent) => {
      const maxX = Math.max(8, window.innerWidth - shell.offsetWidth - 8)
      const maxY = Math.max(8, window.innerHeight - shell.offsetHeight - 8)
      latestX = clampNumber(moveEvent.clientX - offsetX, 8, maxX, 8)
      latestY = clampNumber(moveEvent.clientY - offsetY, 8, maxY, 8)
      shell.style.left = `${latestX}px`
      shell.style.top = `${latestY}px`
    }

    const cleanup = () => {
      setDragging(false)
      try {
        dragTarget.releasePointerCapture?.(pointerId)
      } catch {
        // Ignore
      }
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', cleanup)
      window.removeEventListener('pointercancel', cleanup)
      window.removeEventListener('blur', cleanup)
      activePointerCleanupRef.current = null
      updateCameraOverlay({ posX: Math.round(latestX), posY: Math.round(latestY) })
    }

    activePointerCleanupRef.current = cleanup
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)
    window.addEventListener('blur', cleanup)
  }

  const handleCornerResizeStart = (event) => {
    if (isWindowMode) return
    event.preventDefault()
    event.stopPropagation()
    const shell = shellRef.current
    if (!shell) return
    if (activePointerCleanupRef.current) activePointerCleanupRef.current()

    const startX = event.clientX
    const startWidth = shell.offsetWidth
    let latestWidth = startWidth

    const onMove = (moveEvent) => {
      const maxWidth = Math.min(520, Math.max(170, window.innerWidth - 24))
      latestWidth = clampNumber(startWidth + (moveEvent.clientX - startX), 170, maxWidth, boxWidth)
      shell.style.width = `${latestWidth}px`
    }

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', cleanup)
      window.removeEventListener('pointercancel', cleanup)
      activePointerCleanupRef.current = null
      updateCameraOverlay({ boxWidth: Math.round(latestWidth) })
    }

    activePointerCleanupRef.current = cleanup
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)
  }

  const shellStyle = isWindowMode
    ? undefined
    : posX !== null && posY !== null
    ? {
        width: collapsed ? undefined : `min(${boxWidth}px, calc(100vw - 24px))`,
        left: `${posX}px`,
        top: `${posY}px`,
      }
    : computeCornerStyle(position, boxWidth, collapsed)

  return (
    <div
      ref={shellRef}
      className={`imgmojo-cam-shell ${isWindowMode ? 'imgmojo-cam-window' : ''} ${
        mode === 'pip' ? 'imgmojo-cam-pip' : mode === 'popup' ? 'imgmojo-cam-popup' : ''
      } ${!isWindowMode && collapsed ? 'imgmojo-cam-collapsed' : ''} ${
        dragging ? 'imgmojo-cam-dragging' : ''
      }`}
      style={shellStyle}
      role="region"
      aria-label="Floating camera preview"
    >
      <div
        className="imgmojo-cam-bar"
        onPointerDown={handleDragStart}
        onDoubleClick={(event) => {
          if (isWindowMode || event.target?.closest?.('button, input, label')) return
          updateCameraOverlay({ collapsed: !collapsed })
        }}
        title={
          mode === 'pip'
            ? 'Drag the top window title bar to move anywhere on your screen'
            : mode === 'popup'
            ? 'Drag this bar or the window title bar to move anywhere on your screen'
            : 'Drag camera anywhere · Double-click to collapse'
        }
      >
        <div className="imgmojo-cam-left">
          <span className="imgmojo-cam-grip" aria-hidden="true">
            <GripVertical size={13} />
          </span>
          <span className="imgmojo-cam-badge">
            <span className="imgmojo-cam-dot" />
            {mode === 'pip' ? 'All Tabs' : mode === 'popup' ? 'Floating' : 'Camera'}
          </span>
        </div>

        <div className="imgmojo-cam-controls">
          <button
            type="button"
            className={`imgmojo-cam-btn ${settingsOpen ? 'active' : ''}`}
            onClick={() => updateCameraOverlay({ settingsOpen: !settingsOpen, collapsed: false })}
            title="Camera settings (size, corner, mirror, follow pages)"
          >
            <Sliders size={12} />
          </button>

          {!isWindowMode ? (
            <>
              {(posX !== null || posY !== null) && (
                <button
                  type="button"
                  className="imgmojo-cam-btn"
                  onClick={resetCameraOverlayPosition}
                  title="Snap back to corner"
                >
                  <Move size={12} />
                </button>
              )}
              <button
                type="button"
                className="imgmojo-cam-btn primary"
                onClick={() => void openFloatingCamera()}
                title="Float rectangular camera Always-on-Top across every browser tab & app"
              >
                <ExternalLink size={12} />
                <span>All Tabs</span>
              </button>
              <button
                type="button"
                className="imgmojo-cam-btn"
                onClick={() => updateCameraOverlay({ collapsed: !collapsed })}
                title={collapsed ? 'Expand camera' : 'Collapse camera'}
              >
                <ChevronDown
                  size={13}
                  style={{
                    transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                    transition: 'transform 0.16s ease',
                  }}
                />
              </button>
              <button
                type="button"
                className="imgmojo-cam-btn danger"
                onClick={() => closeFloatingCamera({ disableOverlay: true })}
                title="Turn off camera overlay"
              >
                <X size={12} />
              </button>
            </>
          ) : (
            <>
              {mode === 'pip' ? (
                <button
                  type="button"
                  className="imgmojo-cam-btn"
                  onClick={() =>
                    void openFloatingCamera({
                      forceSeparateWindow: true,
                      openerWindow: hostWindow,
                    })
                  }
                  title="Pop Camera out into its own separate movable window"
                >
                  <ExternalLink size={12} />
                  <span>Separate</span>
                </button>
              ) : (
                supportsStudioDocumentPiP() && (
                  <button
                    type="button"
                    className="imgmojo-cam-btn primary"
                    onClick={() => void openFloatingCamera({ forceSeparateWindow: false })}
                    title="Snap back into Always-on-Top window visible over all tabs"
                  >
                    <ExternalLink size={12} />
                    <span>All Tabs</span>
                  </button>
                )
              )}
              <button
                type="button"
                className="imgmojo-cam-btn"
                onClick={() => closeFloatingCamera({ disableOverlay: false })}
                title="Dock camera back onto page"
              >
                <Monitor size={12} />
                <span>Dock</span>
              </button>
              <button
                type="button"
                className="imgmojo-cam-btn danger"
                onClick={() => closeFloatingCamera({ disableOverlay: true })}
                title="Close camera"
              >
                <X size={12} />
              </button>
            </>
          )}
        </div>
      </div>

      {(isWindowMode || !collapsed) && settingsOpen && (
        <div className="imgmojo-cam-drawer">
          {CAMERA_SIZE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`imgmojo-cam-btn ${size === preset.id ? 'active' : ''}`}
              onClick={() => {
                updateCameraOverlay({ size: preset.id, boxWidth: preset.overlayWidth })
                if (
                  isWindowMode &&
                  hostWindow &&
                  !hostWindow.closed &&
                  (mode === 'popup' || !hasBothStudioSlotsOpen())
                ) {
                  const { width, height } = getCameraWindowMetrics(preset.id, position)
                  try {
                    hostWindow.resizeTo(width, height + (settingsOpen ? 68 : 0))
                  } catch {
                    // Ignore resize restriction
                  }
                }
              }}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            className={`imgmojo-cam-btn ${mirror ? 'active' : ''}`}
            onClick={() => updateCameraOverlay({ mirror: !mirror })}
            title="Mirror webcam horizontally"
          >
            <FlipHorizontal size={12} />
            <span>Mirror</span>
          </button>
          <button
            type="button"
            className={`imgmojo-cam-btn ${followAllPages ? 'active' : ''}`}
            onClick={() => updateCameraOverlay({ followAllPages: !followAllPages })}
            title="Keep camera following across all pages"
          >
            <Globe size={12} />
            <span>Follow Pages</span>
          </button>
          <button
            type="button"
            className={`imgmojo-cam-btn ${autoFloatOnRecord ? 'active' : ''}`}
            onClick={() => updateCameraOverlay({ autoFloatOnRecord: !autoFloatOnRecord })}
            title="Auto-float camera across all tabs when Screen & Camera recording starts"
          >
            <Camera size={12} />
            <span>Auto-Float</span>
          </button>
        </div>
      )}

      {(isWindowMode || !collapsed) && (
        <div className="imgmojo-cam-stage">
          {isWindowMode ? (
            <canvas ref={popupCanvasRef} className="imgmojo-cam-video" />
          ) : (
            <video
              ref={videoRef}
              className={`imgmojo-cam-video ${mirror ? 'mirrored' : ''}`}
              muted
              playsInline
              autoPlay
            />
          )}
          {!hasLiveFrame && (
            <div className="imgmojo-cam-placeholder">
              <Camera size={20} />
              <span>{cameraError || 'Starting camera…'}</span>
            </div>
          )}
          {!isWindowMode && (
            <div
              className="imgmojo-cam-corner-resize"
              onPointerDown={handleCornerResizeStart}
              title="Drag corner to resize camera rectangle"
            />
          )}
        </div>
      )}
    </div>
  )
}

function unmountOverlayHost() {
  const runtime = getRuntime()
  if (runtime.overlayRoot) {
    try {
      runtime.overlayRoot.unmount()
    } catch {
      // Ignore unmount race
    }
    runtime.overlayRoot = null
  }
  if (typeof document !== 'undefined') {
    document.querySelectorAll('[data-imgmojo-camera="true"]').forEach((node) => {
      if (node.parentNode) node.parentNode.removeChild(node)
    })
  }
  runtime.overlayHostEl = null
}

function syncOverlayHost() {
  if (typeof document === 'undefined') return
  const runtime = getRuntime()

  const allowedOnCurrentPage = storeState.followAllPages || isRecorderRoute()
  const shouldShowOverlay =
    storeState.overlayEnabled &&
    storeState.visibleOnPage &&
    allowedOnCurrentPage &&
    storeState.floatingMode === 'none' &&
    !storeState.suppressedForCapture &&
    !hasAnyOpenFloatingCamera()

  if (shouldShowOverlay) {
    const existingNodes = document.querySelectorAll('[data-imgmojo-camera="true"]')
    if (
      runtime.overlayRoot &&
      runtime.overlayHostEl &&
      document.body.contains(runtime.overlayHostEl) &&
      existingNodes.length === 1 &&
      existingNodes[0] === runtime.overlayHostEl
    ) {
      return
    }
    unmountOverlayHost()
    ensureDocumentStyles(document)
    const hostEl = document.createElement('div')
    hostEl.id = OVERLAY_HOST_ID
    hostEl.setAttribute('data-imgmojo-camera', 'true')
    document.body.appendChild(hostEl)
    runtime.overlayHostEl = hostEl
    runtime.overlayRoot = createRoot(hostEl)
    runtime.overlayRoot.render(<CameraOverlayDisplay mode="overlay" hostWindow={window} />)
  } else if (
    runtime.overlayRoot ||
    runtime.overlayHostEl ||
    document.querySelector('[data-imgmojo-camera="true"]')
  ) {
    unmountOverlayHost()
  }
}

function cleanupFloatingCamera({
  disableOverlay = false,
  clearRecording = false,
  persist = disableOverlay,
  broadcast = disableOverlay,
} = {}) {
  const runtime = getRuntime()
  runtime.generation += 1
  runtime.openingFloating = false

  if (disableOverlay) {
    stopManagedCameraStream()
  }

  if (
    typeof document !== 'undefined' &&
    document.pictureInPictureElement &&
    document.pictureInPictureElement === runtime.pipVideoEl
  ) {
    void document.exitPictureInPicture().catch(() => undefined)
  }
  if (runtime.pipVideoEl) {
    try {
      runtime.pipVideoEl.pause()
      runtime.pipVideoEl.srcObject = null
      runtime.pipVideoEl.remove()
    } catch {
      // Ignore cleanup error
    }
    runtime.pipVideoEl = null
  }

  if (runtime.floatingRoot) {
    try {
      runtime.floatingRoot.unmount()
    } catch {
      // Ignore unmount error
    }
    runtime.floatingRoot = null
  }

  const wasStudioPiP = Boolean(runtime.floatingIsStudioPiP)
  const win = runtime.floatingWindow
  runtime.floatingWindow = null
  runtime.floatingIsStudioPiP = false

  if (wasStudioPiP) {
    releaseStudioPiPSlot('camera')
  } else if (win && !win.closed) {
    try {
      win.close()
    } catch {
      // Ignore close error
    }
  }

  if (broadcast) {
    broadcastFloatingOwner(null)
  }

  const nextRecordingActive = clearRecording ? false : storeState.recordingActive

  setStoreState(
    {
      floatingMode: 'none',
      ...(disableOverlay ? { overlayEnabled: false } : {}),
      ...(clearRecording ? { recordingActive: false } : {}),
      suppressedForCapture: !disableOverlay && nextRecordingActive,
    },
    { persist, broadcast, immediate: persist }
  )

  if (disableOverlay) {
    unmountOverlayHost()
    stopManagedCameraStream()
  } else {
    releaseOverlayStreamIfUnused()
  }
}

export function closeFloatingCamera(options = {}) {
  cleanupFloatingCamera(options)
}

export async function openFloatingCamera({
  silent = false,
  streamOverride = null,
  forceSeparateWindow = false,
  preferFramelessVideoPiP = false,
  openerWindow = null,
} = {}) {
  if (typeof window === 'undefined') return false
  const runtime = getRuntime()
  if (runtime.openingFloating) return false

  if (
    !forceSeparateWindow &&
    !preferFramelessVideoPiP &&
    typeof document !== 'undefined' &&
    document.pictureInPictureElement &&
    document.pictureInPictureElement === runtime.pipVideoEl
  ) {
    unmountOverlayHost()
    if (storeState.floatingMode !== 'pip') {
      setStoreState({ floatingMode: 'pip', suppressedForCapture: false }, { persist: false })
    }
    return true
  }

  const existingWin =
    runtime.floatingWindow && !runtime.floatingWindow.closed ? runtime.floatingWindow : null
  const wantsDetachFromPiP = Boolean(
    forceSeparateWindow && existingWin && runtime.floatingIsStudioPiP
  )
  const wantsJoinPiPFromPopup = Boolean(
    !forceSeparateWindow &&
      !preferFramelessVideoPiP &&
      existingWin &&
      !runtime.floatingIsStudioPiP &&
      supportsStudioDocumentPiP()
  )
  const wantsFramelessSwitch = Boolean(preferFramelessVideoPiP && existingWin)

  if (
    existingWin &&
    runtime.floatingRoot &&
    !wantsDetachFromPiP &&
    !wantsJoinPiPFromPopup &&
    !wantsFramelessSwitch
  ) {
    try {
      existingWin.focus()
    } catch {
      // Ignore focus error
    }
    unmountOverlayHost()
    const targetMode = runtime.floatingIsStudioPiP ? 'pip' : 'popup'
    if (storeState.floatingMode !== targetMode) {
      setStoreState({ floatingMode: targetMode, suppressedForCapture: false }, { persist: false })
    }
    return true
  }

  const metrics = getCameraWindowMetrics(storeState.size, storeState.position)

  const tryOpenPopupSync = () => {
    const { width, height, left, top } = metrics
    const features = `popup=yes,width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=no`
    const openers = openerWindow && openerWindow !== window ? [openerWindow, window] : [window]
    for (const src of openers) {
      try {
        const opened = src.open('', 'imgmojo_camera_floating_rect', features)
        if (opened) return opened
      } catch {
        // Try fallback opener
      }
    }
    return null
  }

  // Detach Camera into its own separate movable window synchronously inside click gesture
  let preOpenedPopup = null
  if (forceSeparateWindow) {
    preOpenedPopup = tryOpenPopupSync()
    if (!preOpenedPopup) {
      if (!silent) {
        setStoreState(
          {
            cameraError:
              'Separate camera window was blocked by the browser pop-up blocker. Allow pop-ups for this site to detach.',
          },
          { persist: false }
        )
      }
      return false
    }
  }

  runtime.generation += 1
  const myGeneration = runtime.generation
  runtime.openingFloating = true

  setStoreState({ overlayEnabled: true, cameraError: '' }, { immediate: true })

  if (streamOverride) {
    attachExternalCameraStream(streamOverride)
  }

  // Kick off webcam acquisition immediately without blocking user-gesture window opening
  if (!isStreamLive(runtime.stream)) {
    void ensureOverlayCameraStream()
  }

  const prevRoot = runtime.floatingRoot
  const prevWin = existingWin
  const prevWasStudioPiP = Boolean(runtime.floatingIsStudioPiP)

  const disposePreviousFloating = () => {
    if (prevRoot) {
      try {
        prevRoot.unmount()
      } catch {
        // Ignore
      }
      if (runtime.floatingRoot === prevRoot) runtime.floatingRoot = null
    }
    if (prevWasStudioPiP) {
      releaseStudioPiPSlot('camera')
    } else if (prevWin && !prevWin.closed) {
      try {
        prevWin.close()
      } catch {
        // Ignore
      }
    }
  }

  if (!wantsJoinPiPFromPopup && !preOpenedPopup) {
    disposePreviousFloating()
    runtime.floatingWindow = null
    runtime.floatingIsStudioPiP = false
  }

  // Primary path (Chrome/Edge/Brave/Opera): Always-on-Top Studio Document PiP.
  // Reuses the active Studio PiP window with ZERO extra user gesture when Teleprompter
  // is already open, so BOTH Teleprompter and Camera stay visible across ALL tabs!
  if (!forceSeparateWindow && !preferFramelessVideoPiP && supportsStudioDocumentPiP()) {
    const handlePiPClose = () => {
      if (runtime.floatingIsStudioPiP) {
        if (runtime.floatingRoot) {
          try {
            runtime.floatingRoot.unmount()
          } catch {
            // Ignore
          }
          runtime.floatingRoot = null
        }
        runtime.floatingWindow = null
        runtime.floatingIsStudioPiP = false
        broadcastFloatingOwner(null)
        setStoreState(
          {
            floatingMode: 'none',
            suppressedForCapture: storeState.recordingActive,
          },
          { persist: false }
        )
        releaseOverlayStreamIfUnused()
      }
    }

    const slot = await acquireStudioPiPSlot('camera', {
      onClose: handlePiPClose,
      preferredWidth: metrics.width,
      preferredHeight: metrics.height,
    })

    if (slot) {
      if (myGeneration !== runtime.generation || !storeState.overlayEnabled) {
        releaseStudioPiPSlot('camera')
        if (myGeneration === runtime.generation) runtime.openingFloating = false
        syncOverlayHost()
        return false
      }

      if (wantsJoinPiPFromPopup) {
        disposePreviousFloating()
      }

      runtime.floatingWindow = slot.win
      runtime.floatingIsStudioPiP = true
      runtime.openingFloating = false
      unmountOverlayHost()

      try {
        ensureDocumentStyles(slot.win.document)
        runtime.floatingRoot = createRoot(slot.container)
        runtime.floatingRoot.render(<CameraOverlayDisplay mode="pip" hostWindow={slot.win} />)
      } catch {
        cleanupFloatingCamera()
        return false
      }

      broadcastFloatingOwner(TAB_ID)
      setStoreState(
        { floatingMode: 'pip', cameraError: '', suppressedForCapture: false },
        { persist: false }
      )
      return true
    }

    if (wantsJoinPiPFromPopup) {
      if (myGeneration === runtime.generation) runtime.openingFloating = false
      if (prevWin && !prevWin.closed) {
        try {
          prevWin.focus()
        } catch {
          // Ignore
        }
      }
      return false
    }
  }

  // Frameless Native Video PiP (ZERO title bar, ZERO about:blank address bar — pure floating video!)
  // Used when user explicitly clicks Frameless Camera PiP, or on Safari/Firefox without Document PiP.
  const canTryVideoPiP =
    !forceSeparateWindow &&
    supportsVideoPiP() &&
    (preferFramelessVideoPiP || (!supportsStudioDocumentPiP() && !hasActiveDocumentPiP()))

  if (canTryVideoPiP) {
    const stream = isStreamLive(runtime.stream) ? runtime.stream : await ensureOverlayCameraStream()
    if (!stream || myGeneration !== runtime.generation) {
      if (myGeneration === runtime.generation) runtime.openingFloating = false
      return false
    }
    try {
      const pipVideo = document.createElement('video')
      pipVideo.muted = true
      pipVideo.playsInline = true
      pipVideo.autoplay = true
      pipVideo.srcObject = stream
      pipVideo.style.cssText =
        'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;bottom:0;right:0;'
      document.body.appendChild(pipVideo)
      await pipVideo.play()
      if (!pipVideo.videoWidth) {
        await new Promise((resolve) => {
          const done = () => resolve()
          pipVideo.addEventListener('loadedmetadata', done, { once: true })
          window.setTimeout(done, 450)
        })
      }
      await pipVideo.requestPictureInPicture()

      if (myGeneration !== runtime.generation || !storeState.overlayEnabled) {
        if (document.pictureInPictureElement === pipVideo) {
          void document.exitPictureInPicture().catch(() => undefined)
        }
        pipVideo.pause()
        pipVideo.srcObject = null
        pipVideo.remove()
        runtime.openingFloating = false
        syncOverlayHost()
        return false
      }

      runtime.pipVideoEl = pipVideo
      runtime.openingFloating = false
      unmountOverlayHost()
      broadcastFloatingOwner(TAB_ID)

      pipVideo.addEventListener(
        'leavepictureinpicture',
        () => {
          if (runtime.pipVideoEl === pipVideo) {
            pipVideo.pause()
            pipVideo.srcObject = null
            pipVideo.remove()
            runtime.pipVideoEl = null
            broadcastFloatingOwner(null)
            setStoreState(
              {
                floatingMode: 'none',
                suppressedForCapture: storeState.recordingActive,
              },
              { persist: false }
            )
            releaseOverlayStreamIfUnused()
          }
        },
        { once: true }
      )

      setStoreState(
        { floatingMode: 'pip', cameraError: '', suppressedForCapture: false },
        { persist: false }
      )
      return true
    } catch {
      const staleVideo = document.body.lastElementChild
      if (staleVideo instanceof HTMLVideoElement && staleVideo.srcObject === stream) {
        staleVideo.pause()
        staleVideo.srcObject = null
        staleVideo.remove()
      }
      // Fall through to independent floating popup window
    }
  }

  // Independent floating popup window (explicit Separate detach, or browsers without PiP)
  const popupWin = preOpenedPopup || tryOpenPopupSync()

  if (preOpenedPopup) {
    disposePreviousFloating()
    runtime.floatingWindow = null
    runtime.floatingIsStudioPiP = false
  }

  runtime.openingFloating = false

  if (!popupWin || myGeneration !== runtime.generation || !storeState.overlayEnabled) {
    if (popupWin && !popupWin.closed) {
      try {
        popupWin.close()
      } catch {
        // Ignore
      }
    }
    if (!silent) {
      setStoreState(
        {
          cameraError:
            'Floating camera window was blocked by the browser. Using the draggable on-page camera instead.',
        },
        { persist: false }
      )
    }
    syncOverlayHost()
    return false
  }

  runtime.floatingWindow = popupWin
  unmountOverlayHost()

  try {
    popupWin.document.title = 'Camera — ImgMojo Recorder'
    popupWin.document.body.innerHTML = ''
    popupWin.document.body.style.margin = '0'
    popupWin.document.body.style.padding = '0'
    popupWin.document.body.style.overflow = 'hidden'
    popupWin.document.body.style.background = '#0d101d'
    ensureDocumentStyles(popupWin.document)

    const container = popupWin.document.createElement('div')
    container.id = 'imgmojo-cam-floating-root'
    container.style.cssText = 'width:100vw;height:100vh;'
    popupWin.document.body.appendChild(container)

    runtime.floatingRoot = createRoot(container)
    runtime.floatingRoot.render(<CameraOverlayDisplay mode="popup" hostWindow={popupWin} />)
    try {
      popupWin.focus?.()
    } catch {
      // Ignore focus error
    }
  } catch {
    cleanupFloatingCamera()
    return false
  }

  broadcastFloatingOwner(TAB_ID)

  const onClose = () => {
    if (runtime.floatingWindow === popupWin) {
      if (runtime.floatingRoot) {
        try {
          runtime.floatingRoot.unmount()
        } catch {
          // Ignore
        }
        runtime.floatingRoot = null
      }
      runtime.floatingWindow = null
      broadcastFloatingOwner(null)
      setStoreState(
        {
          floatingMode: 'none',
          suppressedForCapture: storeState.recordingActive,
        },
        { persist: false }
      )
      releaseOverlayStreamIfUnused()
    }
  }
  popupWin.addEventListener('pagehide', onClose, { once: true })
  popupWin.addEventListener('beforeunload', onClose, { once: true })

  setStoreState(
    { floatingMode: 'popup', cameraError: '', suppressedForCapture: false },
    { persist: false }
  )
  return true
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    syncOverlayHost()
  }, 0)
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    unmountOverlayHost()
  })
}

export function CameraSettingsPanel({ recording }) {
  const cam = useCameraOverlayState()
  const isFloating = cam.floatingMode !== 'none'
  const pipAvailable = supportsStudioDocumentPiP() || supportsVideoPiP()

  return (
    <div className={`sr-tp-card sr-cam-card ${cam.overlayEnabled ? 'is-enabled' : ''}`}>
      <label className="sr-tp-toggle-row">
        <div className="sr-tp-toggle-title">
          <span className="sr-tp-icon">
            <Camera size={15} />
          </span>
          <div>
            <strong>Camera Settings</strong>
            <small>Rectangle · floats over all tabs by default</small>
          </div>
        </div>
        <input
          type="checkbox"
          className="sr-tp-switch"
          checked={cam.overlayEnabled}
          onChange={(event) => {
            const nextEnabled = event.target.checked
            if (nextEnabled) {
              void openFloatingCamera()
            } else {
              closeFloatingCamera({ disableOverlay: true })
            }
          }}
          title="Float rectangular camera over all tabs"
        />
      </label>

      <div className="sr-tp-body">
        <div className="sr-tp-field-head">
          <label>Camera size</label>
        </div>
        <div className="sr-tp-preset-row" aria-label="Camera rectangle size">
          {CAMERA_SIZE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`sr-tp-preset-chip ${cam.size === preset.id ? 'active' : ''}`}
              onClick={() => {
                updateCameraOverlay({ size: preset.id, boxWidth: preset.overlayWidth })
                const runtime = getRuntime()
                const win = runtime.floatingWindow
                if (win && !win.closed && (!runtime.floatingIsStudioPiP || !hasBothStudioSlotsOpen())) {
                  const { width, height } = getCameraWindowMetrics(preset.id, cam.position)
                  try {
                    win.resizeTo(width, height + (cam.settingsOpen ? 68 : 0))
                  } catch {
                    // Ignore resize restriction
                  }
                }
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="sr-tp-field-head">
          <label>Corner position</label>
        </div>
        <div className="sr-tp-preset-row sr-cam-pos-grid" aria-label="Camera rectangle position">
          {CAMERA_POSITION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`sr-tp-preset-chip ${cam.position === preset.id ? 'active' : ''}`}
              onClick={() => {
                updateCameraOverlay({ position: preset.id, posX: null, posY: null })
                const runtime = getRuntime()
                if (
                  runtime.floatingWindow &&
                  !runtime.floatingWindow.closed &&
                  !runtime.floatingIsStudioPiP
                ) {
                  const { left, top } = getCameraWindowMetrics(cam.size, preset.id)
                  try {
                    runtime.floatingWindow.moveTo(left, top)
                  } catch {
                    // Ignore move restriction
                  }
                }
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="sr-tp-mini-checks">
          <label className="sr-tp-check">
            <input
              type="checkbox"
              checked={cam.followAllPages}
              onChange={(event) =>
                updateCameraOverlay({ followAllPages: event.target.checked })
              }
            />
            <span>Follow all pages &amp; tabs</span>
          </label>
          <label className="sr-tp-check">
            <input
              type="checkbox"
              checked={cam.autoFloatOnRecord}
              onChange={(event) =>
                updateCameraOverlay({ autoFloatOnRecord: event.target.checked })
              }
            />
            <span>Auto-float on record</span>
          </label>
          <label className="sr-tp-check">
            <input
              type="checkbox"
              checked={cam.mirror}
              onChange={(event) => updateCameraOverlay({ mirror: event.target.checked })}
            />
            <span>Mirror</span>
          </label>
        </div>

        <div className="sr-tp-actions">
          {!isFloating ? (
            <button
              type="button"
              className="sr-tp-pin-btn"
              onClick={() => void openFloatingCamera()}
            >
              <ExternalLink size={14} />
              <span>
                {pipAvailable
                  ? 'Float Camera Over All Tabs'
                  : 'Pop Out Camera (All Tabs)'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              className="sr-tp-pin-btn active"
              onClick={() => closeFloatingCamera({ disableOverlay: false })}
            >
              <Monitor size={14} />
              <span>
                {cam.floatingMode === 'popup'
                  ? 'Floating Separately ✓ · Dock'
                  : 'Floating Over All Tabs ✓ · Dock'}
              </span>
            </button>
          )}

          {!isFloating && cam.overlayEnabled && (
            <button
              type="button"
              className="sr-tp-visibility-btn"
              onClick={() => updateCameraOverlay({ visibleOnPage: !cam.visibleOnPage })}
              title={cam.visibleOnPage ? 'Temporarily hide camera bar' : 'Show camera bar'}
            >
              {cam.visibleOnPage ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
          )}
        </div>

        {supportsVideoPiP() && (
          <div className="sr-tp-actions" style={{ marginTop: 6 }}>
            <button
              type="button"
              className="sr-tp-pin-btn"
              onClick={() => void openFloatingCamera({ preferFramelessVideoPiP: true })}
              title="Pure borderless camera video with NO title bar and NO about:blank address bar (standalone PiP)"
            >
              <Camera size={14} />
              <span>Frameless Camera Only (No Title Bar)</span>
            </button>
          </div>
        )}

        {cam.cameraError && <p className="sr-tp-warn">{cam.cameraError}</p>}

        <p className="sr-tp-privacy-note">
          <ShieldCheck size={13} />
          <span>
            {isFloating
              ? 'Your rectangular camera stays always-on-top across every browser tab & app while recording.'
              : recording
              ? 'Click Float Camera Over All Tabs above to keep your rectangular camera visible across every tab & app.'
              : 'Toggle on to keep your rectangular camera following across all pages, or float it over all browser tabs & apps.'}
          </span>
        </p>
      </div>
    </div>
  )
}
