import { memo, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FlipHorizontal,
  GripVertical,
  Monitor,
  Move,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Trash2,
  X,
} from 'lucide-react'

const STORAGE_KEY = 'imgmojo_recorder_teleprompter_v2'
const SYNC_CHANNEL_NAME = 'imgmojo_teleprompter_sync_v1'
const OVERLAY_HOST_ID = 'imgmojo-teleprompter-host'
const OVERLAY_STYLE_ID = 'imgmojo-teleprompter-styles'
const RUNTIME_GLOBAL_KEY = '__IMGMOJO_TELEPROMPTER_RUNTIME__'
const TAB_ID =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `tab_${Date.now()}_${Math.random().toString(36).slice(2)}`

function getRuntime() {
  if (typeof window === 'undefined') {
    return {
      overlayRoot: null,
      overlayHostEl: null,
      floatingWindow: null,
      floatingRoot: null,
      openingFloating: false,
      externalFloatingTabId: null,
      generation: 0,
    }
  }
  if (!window[RUNTIME_GLOBAL_KEY]) {
    window[RUNTIME_GLOBAL_KEY] = {
      overlayRoot: null,
      overlayHostEl: null,
      floatingWindow: null,
      floatingRoot: null,
      openingFloating: false,
      externalFloatingTabId: null,
      generation: 0,
    }
  }
  if (typeof window[RUNTIME_GLOBAL_KEY].generation !== 'number') {
    window[RUNTIME_GLOBAL_KEY].generation = 0
  }
  return window[RUNTIME_GLOBAL_KEY]
}

function getActivePiPWindow() {
  if (typeof window === 'undefined') return null
  try {
    const pipWin = window.documentPictureInPicture?.window || null
    return pipWin && !pipWin.closed ? pipWin : null
  } catch {
    return null
  }
}

function hasAnyOpenFloatingWindow() {
  const runtime = getRuntime()
  if (runtime.openingFloating) return true
  if (runtime.floatingWindow && !runtime.floatingWindow.closed) return true
  if (getActivePiPWindow()) return true
  if (runtime.externalFloatingTabId && runtime.externalFloatingTabId !== TAB_ID) return true
  return false
}

const SPEED_PRESETS = [
  { label: 'Slow', value: 15 },
  { label: 'Normal', value: 30 },
  { label: 'Medium', value: 45 },
  { label: 'Fast', value: 65 },
  { label: 'Turbo', value: 85 },
]

const DEFAULT_PERSISTED = {
  enabled: false,
  text: '',
  fontSize: 24,
  speed: 28,
  opacity: 0.94,
  mirror: false,
  autoScrollOnRecord: true,
  visibleOnPage: true,
  collapsed: false,
  posX: null,
  posY: null,
  boxWidth: 740,
  stageHeight: 172,
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

function loadPersistedState() {
  if (typeof window === 'undefined') return { ...DEFAULT_PERSISTED }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('imgmojo_recorder_teleprompter_v1')
    if (!raw) return { ...DEFAULT_PERSISTED }
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_PERSISTED,
      enabled: Boolean(parsed.enabled),
      text: typeof parsed.text === 'string' ? parsed.text : '',
      fontSize: clampNumber(parsed.fontSize, 16, 44, DEFAULT_PERSISTED.fontSize),
      speed: clampNumber(parsed.speed, 0, 100, DEFAULT_PERSISTED.speed),
      opacity: clampNumber(parsed.opacity, 0.45, 1, DEFAULT_PERSISTED.opacity),
      mirror: Boolean(parsed.mirror),
      autoScrollOnRecord:
        typeof parsed.autoScrollOnRecord === 'boolean'
          ? parsed.autoScrollOnRecord
          : DEFAULT_PERSISTED.autoScrollOnRecord,
      visibleOnPage:
        typeof parsed.visibleOnPage === 'boolean'
          ? parsed.visibleOnPage
          : DEFAULT_PERSISTED.visibleOnPage,
      collapsed: Boolean(parsed.collapsed),
      posX: typeof parsed.posX === 'number' && Number.isFinite(parsed.posX) ? parsed.posX : null,
      posY: typeof parsed.posY === 'number' && Number.isFinite(parsed.posY) ? parsed.posY : null,
      boxWidth: clampNumber(parsed.boxWidth, 340, 1140, DEFAULT_PERSISTED.boxWidth),
      stageHeight: clampNumber(parsed.stageHeight, 96, 480, DEFAULT_PERSISTED.stageHeight),
    }
  } catch {
    return { ...DEFAULT_PERSISTED }
  }
}

function extractPersisted(state) {
  return {
    enabled: state.enabled,
    text: state.text,
    fontSize: state.fontSize,
    speed: state.speed,
    opacity: state.opacity,
    mirror: state.mirror,
    autoScrollOnRecord: state.autoScrollOnRecord,
    visibleOnPage: state.visibleOnPage,
    collapsed: state.collapsed,
    posX: state.posX,
    posY: state.posY,
    boxWidth: state.boxWidth,
    stageHeight: state.stageHeight,
  }
}

const syncChannel =
  typeof window !== 'undefined' && typeof window.BroadcastChannel === 'function'
    ? new window.BroadcastChannel(SYNC_CHANNEL_NAME)
    : null

// Debounced persistence avoids synchronous localStorage disk I/O & JSON.stringify on every keystroke/slider tick
let persistTimer = 0
let pendingBroadcast = false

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

function schedulePersist(broadcast = true) {
  if (typeof window === 'undefined') return
  if (broadcast) pendingBroadcast = true
  if (persistTimer) window.clearTimeout(persistTimer)
  persistTimer = window.setTimeout(flushPersistedState, 220)
}

// Preserved outside storeState so 60fps scroll tracking never triggers React re-renders
let sharedScrollRatio = 0

let storeState = {
  ...loadPersistedState(),
  scrolling: false,
  resetToken: 0,
  floatingMode: 'none', // 'none' | 'pip' | 'popup'
  floatingError: '',
  suppressedForCapture: false,
  recorderStatus: {
    recording: false,
    paused: false,
    countdown: null,
    timeLabel: '00:00',
    cameraOnly: false,
    displaySurface: null, // 'browser' | 'window' | 'monitor' | null
  },
}

const listeners = new Set()

function notifyListeners() {
  listeners.forEach((listener) => listener())
}

function broadcastFloatingOwner(ownerTabId) {
  if (!syncChannel) return
  try {
    syncChannel.postMessage({ type: 'floating-owner', ownerTabId })
  } catch {
    // Ignore closed channel
  }
}

function setStoreState(updater, { persist = true, broadcast = true } = {}) {
  const nextPartial = typeof updater === 'function' ? updater(storeState) : updater
  if (!nextPartial || typeof nextPartial !== 'object') return
  storeState = { ...storeState, ...nextPartial }
  if (persist) {
    schedulePersist(broadcast)
  }
  syncOverlayHost()
  notifyListeners()
}

if (syncChannel) {
  syncChannel.onmessage = (event) => {
    if (event.data?.type === 'sync' && event.data.payload) {
      setStoreState(event.data.payload, { persist: false, broadcast: false })
    } else if (event.data?.type === 'floating-owner') {
      const runtime = getRuntime()
      runtime.externalFloatingTabId = event.data.ownerTabId || null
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
        setStoreState(parsed, { persist: false, broadcast: false })
      } catch {
        // Ignore invalid storage JSON
      }
    }
  })
  window.addEventListener('pagehide', () => {
    if (persistTimer) flushPersistedState()
    const runtime = getRuntime()
    if (runtime.floatingWindow) broadcastFloatingOwner(null)
  })
}

export function getTeleprompterState() {
  return storeState
}

export function subscribeTeleprompter(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useTeleprompterState() {
  return useSyncExternalStore(
    subscribeTeleprompter,
    getTeleprompterState,
    getTeleprompterState
  )
}

export function updateTeleprompter(partial, options) {
  setStoreState(partial, options)
}

export function resetTeleprompterScroll() {
  sharedScrollRatio = 0
  setStoreState(
    (prev) => ({
      resetToken: prev.resetToken + 1,
    }),
    { persist: false }
  )
}

export function resetTeleprompterPosition() {
  setStoreState({
    posX: null,
    posY: null,
    boxWidth: DEFAULT_PERSISTED.boxWidth,
    stageHeight: DEFAULT_PERSISTED.stageHeight,
  })
}

export function toggleTeleprompterScroll() {
  setStoreState(
    (prev) => {
      const nextScrolling = !prev.scrolling
      return {
        scrolling: nextScrolling,
        speed: nextScrolling && prev.speed <= 0 ? DEFAULT_PERSISTED.speed : prev.speed,
        collapsed: nextScrolling ? false : prev.collapsed,
      }
    },
    { persist: true }
  )
}

export function supportsDocumentPiP() {
  return (
    typeof window !== 'undefined' &&
    'documentPictureInPicture' in window &&
    typeof window.documentPictureInPicture?.requestWindow === 'function'
  )
}

export function syncRecorderToTeleprompter(event, payload = {}) {
  if (event === 'capture-ready') {
    const cameraOnly = Boolean(payload.cameraOnly)
    const displaySurface = payload.displaySurface || null
    setStoreState(
      (prev) => ({
        suppressedForCapture: !cameraOnly && prev.floatingMode === 'none',
        recorderStatus: {
          ...prev.recorderStatus,
          cameraOnly,
          displaySurface,
        },
      }),
      { persist: false }
    )
  } else if (event === 'countdown') {
    const cameraOnly =
      typeof payload.cameraOnly === 'boolean'
        ? payload.cameraOnly
        : storeState.recorderStatus.cameraOnly
    const shouldResetAtEnd = payload.count === 5 && sharedScrollRatio >= 0.98
    if (shouldResetAtEnd) sharedScrollRatio = 0
    setStoreState(
      (prev) => ({
        scrolling: false,
        suppressedForCapture: !cameraOnly && prev.floatingMode === 'none',
        resetToken: shouldResetAtEnd ? prev.resetToken + 1 : prev.resetToken,
        recorderStatus: {
          ...prev.recorderStatus,
          recording: false,
          paused: false,
          countdown: payload.count ?? null,
          timeLabel: '00:00',
          cameraOnly,
          displaySurface: payload.displaySurface ?? prev.recorderStatus.displaySurface,
        },
      }),
      { persist: false }
    )
  } else if (event === 'start') {
    setStoreState(
      (prev) => ({
        scrolling: prev.enabled && prev.autoScrollOnRecord && prev.speed > 0,
        suppressedForCapture: !prev.recorderStatus.cameraOnly && prev.floatingMode === 'none',
        recorderStatus: {
          ...prev.recorderStatus,
          recording: true,
          paused: false,
          countdown: null,
          timeLabel: payload.timeLabel || '00:00',
        },
      }),
      { persist: false }
    )
  } else if (event === 'tick') {
    // Only notify subscribers when teleprompter is actually enabled (zero wasted renders when off)
    if (!storeState.enabled) return
    setStoreState(
      (prev) => ({
        recorderStatus: {
          ...prev.recorderStatus,
          recording: true,
          paused: false,
          countdown: null,
          timeLabel: payload.timeLabel || prev.recorderStatus.timeLabel,
        },
      }),
      { persist: false }
    )
  } else if (event === 'pause') {
    setStoreState(
      (prev) => ({
        scrolling: false,
        recorderStatus: {
          ...prev.recorderStatus,
          recording: true,
          paused: true,
          timeLabel: payload.timeLabel || prev.recorderStatus.timeLabel,
        },
      }),
      { persist: false }
    )
  } else if (event === 'resume') {
    setStoreState(
      (prev) => ({
        scrolling: prev.enabled && prev.autoScrollOnRecord && prev.speed > 0,
        recorderStatus: {
          ...prev.recorderStatus,
          recording: true,
          paused: false,
          timeLabel: payload.timeLabel || prev.recorderStatus.timeLabel,
        },
      }),
      { persist: false }
    )
  } else if (event === 'stop') {
    setStoreState(
      {
        scrolling: false,
        suppressedForCapture: false,
        recorderStatus: {
          recording: false,
          paused: false,
          countdown: null,
          timeLabel: '00:00',
          cameraOnly: false,
          displaySurface: null,
        },
      },
      { persist: false }
    )
  } else if (event === 'idle') {
    setStoreState(
      (prev) => ({
        scrolling:
          prev.recorderStatus.recording || prev.recorderStatus.countdown !== null
            ? false
            : prev.scrolling,
        suppressedForCapture: false,
        recorderStatus: {
          recording: false,
          paused: false,
          countdown: null,
          timeLabel: '00:00',
          cameraOnly: false,
          displaySurface: null,
        },
      }),
      { persist: false }
    )
  }
}

// Optimized CSS: NO expensive backdrop-filter blur over 60fps video, NO permanent will-change VRAM bloat,
// and CSS containment (`contain: layout style`) to isolate teleprompter repaints from the rest of the page.
const TELEPROMPTER_OVERLAY_CSS = `
.imgmojo-tp-shell {
  position: fixed;
  top: 10px;
  left: 50%;
  z-index: 2147483647;
  width: min(740px, calc(100vw - 24px));
  border-radius: 16px;
  border: 1px solid rgba(167, 139, 250, 0.42);
  background: rgba(13, 16, 29, var(--tp-opacity, 0.94));
  color: #f8fafc;
  box-shadow: 0 14px 36px rgba(5, 8, 22, 0.48);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  overflow: hidden;
  user-select: none;
  pointer-events: auto;
  box-sizing: border-box;
  contain: layout style;
}

.imgmojo-tp-shell *,
.imgmojo-tp-shell *::before,
.imgmojo-tp-shell *::after {
  box-sizing: border-box;
}

.imgmojo-tp-shell.imgmojo-tp-dragging {
  box-shadow: 0 20px 48px rgba(124, 58, 237, 0.36), 0 0 0 1.5px rgba(196, 181, 253, 0.78);
}

.imgmojo-tp-shell.imgmojo-tp-window {
  position: fixed;
  inset: 0;
  top: 0 !important;
  left: 0 !important;
  transform: none !important;
  width: 100vw !important;
  height: 100vh !important;
  border-radius: 0;
  border: 0;
  display: flex;
  flex-direction: column;
  background: #0d101d;
  box-shadow: none;
}

.imgmojo-tp-shell.imgmojo-tp-collapsed {
  width: auto !important;
  max-width: calc(100vw - 24px);
}

.imgmojo-tp-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 7px;
  padding: 7px 10px;
  background: rgba(255, 255, 255, 0.065);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  flex-wrap: wrap;
  cursor: grab;
  touch-action: none;
}

.imgmojo-tp-bar:active {
  cursor: grabbing;
}

.imgmojo-tp-window .imgmojo-tp-bar {
  cursor: move;
}

.imgmojo-tp-collapsed .imgmojo-tp-bar {
  border-bottom: 0;
}

.imgmojo-tp-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.imgmojo-tp-grip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: rgba(196, 181, 253, 0.85);
  flex-shrink: 0;
}

.imgmojo-tp-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: rgba(124, 58, 237, 0.28);
  color: #e9d5ff;
  border: 1px solid rgba(167, 139, 250, 0.35);
  white-space: nowrap;
}

.imgmojo-tp-badge.rec {
  background: rgba(239, 68, 68, 0.24);
  color: #fecaca;
  border-color: rgba(248, 113, 113, 0.45);
}

.imgmojo-tp-badge.countdown {
  background: rgba(245, 158, 11, 0.24);
  color: #fde68a;
  border-color: rgba(251, 191, 36, 0.45);
}

.imgmojo-tp-badge.paused {
  background: rgba(249, 115, 22, 0.24);
  color: #fed7aa;
  border-color: rgba(251, 146, 60, 0.45);
}

.imgmojo-tp-badge.hover-hold {
  background: rgba(245, 158, 11, 0.24);
  color: #fde68a;
  border-color: rgba(251, 191, 36, 0.5);
}

.imgmojo-tp-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #a78bfa;
}

.imgmojo-tp-badge.rec .imgmojo-tp-dot {
  background: #ef4444;
  animation: imgmojoTpPulse 1.1s infinite;
}

.imgmojo-tp-badge.hover-hold .imgmojo-tp-dot {
  background: #fbbf24;
}

@keyframes imgmojoTpPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.8); }
}

.imgmojo-tp-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.imgmojo-tp-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 27px;
  padding: 0 8px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #f1f5f9;
  font-size: 11.5px;
  font-weight: 650;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
  white-space: nowrap;
}

.imgmojo-tp-btn:hover {
  background: rgba(255, 255, 255, 0.19);
  border-color: rgba(255, 255, 255, 0.3);
}

.imgmojo-tp-btn.active {
  background: rgba(124, 58, 237, 0.62);
  border-color: rgba(196, 181, 253, 0.72);
  color: #ffffff;
}

.imgmojo-tp-btn.primary {
  background: linear-gradient(135deg, #7c3aed, #6366f1);
  border-color: rgba(196, 181, 253, 0.45);
  color: #ffffff;
}

.imgmojo-tp-btn.primary:hover {
  filter: brightness(1.1);
}

.imgmojo-tp-btn.danger:hover {
  background: rgba(239, 68, 68, 0.34);
  border-color: rgba(248, 113, 113, 0.58);
}

.imgmojo-tp-speed-box {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 27px;
  padding: 0 6px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.07);
  font-size: 11px;
  font-weight: 700;
  color: #cbd5e1;
}

.imgmojo-tp-speed-step {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
}

.imgmojo-tp-speed-step:hover {
  background: rgba(167, 139, 250, 0.45);
}

.imgmojo-tp-speed-box input[type="range"] {
  width: 58px;
  height: 4px;
  margin: 0;
  accent-color: #a78bfa;
  cursor: pointer;
}

.imgmojo-tp-speed-input {
  width: 40px;
  height: 21px;
  padding: 0 4px;
  border: 1px solid rgba(196, 181, 253, 0.35);
  border-radius: 5px;
  background: rgba(15, 23, 42, 0.9);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 750;
  text-align: center;
  outline: none;
  font-variant-numeric: tabular-nums;
  -moz-appearance: textfield;
}

.imgmojo-tp-speed-input::-webkit-outer-spin-button,
.imgmojo-tp-speed-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.imgmojo-tp-speed-input:focus {
  border-color: #a78bfa;
  box-shadow: 0 0 0 2px rgba(167, 139, 250, 0.32);
}

.imgmojo-tp-drawer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 7px 12px;
  background: rgba(8, 11, 22, 0.85);
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);
  font-size: 11px;
  color: #cbd5e1;
}

.imgmojo-tp-drawer-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.imgmojo-tp-drawer-group input[type="range"] {
  width: 72px;
  height: 4px;
  margin: 0;
  accent-color: #a78bfa;
  cursor: pointer;
}

.imgmojo-tp-drawer-group strong {
  color: #ffffff;
  font-variant-numeric: tabular-nums;
  min-width: 30px;
}

.imgmojo-tp-presets {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.imgmojo-tp-preset {
  height: 22px;
  padding: 0 7px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
}

.imgmojo-tp-preset:hover {
  background: rgba(167, 139, 250, 0.25);
  border-color: rgba(196, 181, 253, 0.45);
}

.imgmojo-tp-preset.active {
  background: rgba(124, 58, 237, 0.65);
  border-color: rgba(196, 181, 253, 0.8);
  color: #ffffff;
}

.imgmojo-tp-scrubber-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.imgmojo-tp-scrubber {
  flex: 1;
  height: 5px;
  margin: 0;
  accent-color: #a78bfa;
  cursor: pointer;
}

.imgmojo-tp-pct {
  font-size: 10.5px;
  font-weight: 700;
  color: #94a3b8;
  min-width: 32px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.imgmojo-tp-stage {
  position: relative;
  height: 172px;
  overflow: hidden;
  contain: strict;
}

.imgmojo-tp-window .imgmojo-tp-stage {
  flex: 1;
  height: auto !important;
  min-height: 0;
}

.imgmojo-tp-hover-pill {
  position: absolute;
  top: 8px;
  right: 12px;
  z-index: 4;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(30, 24, 12, 0.92);
  border: 1px solid rgba(251, 191, 36, 0.55);
  color: #fde68a;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  pointer-events: none;
}

.imgmojo-tp-eyeline {
  position: absolute;
  left: 0;
  right: 0;
  top: 28%;
  height: 2px;
  background: linear-gradient(
    90deg,
    rgba(167, 139, 250, 0.9) 0%,
    rgba(167, 139, 250, 0.12) 12%,
    rgba(167, 139, 250, 0.12) 88%,
    rgba(167, 139, 250, 0.9) 100%
  );
  pointer-events: none;
  z-index: 3;
}

.imgmojo-tp-eyeline::before,
.imgmojo-tp-eyeline::after {
  content: "";
  position: absolute;
  top: -4px;
  width: 0;
  height: 0;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
}

.imgmojo-tp-eyeline::before {
  left: 4px;
  border-left: 7px solid #a78bfa;
}

.imgmojo-tp-eyeline::after {
  right: 4px;
  border-right: 7px solid #a78bfa;
}

.imgmojo-tp-fade-top,
.imgmojo-tp-fade-bottom {
  position: absolute;
  left: 0;
  right: 0;
  height: 24px;
  pointer-events: none;
  z-index: 2;
}

.imgmojo-tp-fade-top {
  top: 0;
  background: linear-gradient(180deg, rgba(13, 16, 29, 0.92), transparent);
}

.imgmojo-tp-fade-bottom {
  bottom: 0;
  background: linear-gradient(0deg, rgba(13, 16, 29, 0.92), transparent);
}

.imgmojo-tp-scroll {
  height: 100%;
  overflow-y: auto;
  padding: 28px 26px 0;
  scroll-behavior: auto !important;
  outline: none;
  scrollbar-width: thin;
  scrollbar-color: rgba(167, 139, 250, 0.55) rgba(255, 255, 255, 0.04);
}

.imgmojo-tp-scroll::-webkit-scrollbar {
  width: 7px;
}

.imgmojo-tp-scroll::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.04);
}

.imgmojo-tp-scroll::-webkit-scrollbar-thumb {
  background: rgba(167, 139, 250, 0.55);
  border-radius: 999px;
}

.imgmojo-tp-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(196, 181, 253, 0.8);
}

.imgmojo-tp-text {
  margin: 0;
  color: #f8fafc;
  font-weight: 600;
  line-height: 1.55;
  letter-spacing: 0.01em;
  white-space: pre-wrap;
  word-break: break-word;
  text-align: center;
  user-select: text;
}

.imgmojo-tp-text.mirrored {
  transform: scaleX(-1);
}

.imgmojo-tp-spacer {
  height: 80%;
  min-height: 120px;
  pointer-events: none;
}

.imgmojo-tp-empty {
  margin: 14px 0 0;
  text-align: center;
  color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
}

.imgmojo-tp-inline-editor {
  width: 100%;
  height: 100%;
  padding: 12px 16px;
  border: 0;
  outline: none;
  resize: none;
  background: #0f172a;
  color: #f8fafc;
  font-family: inherit;
  font-size: 15px;
  line-height: 1.55;
}

.imgmojo-tp-footer {
  position: relative;
  height: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.035);
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  cursor: ns-resize;
  touch-action: none;
}

.imgmojo-tp-footer-pill {
  width: 40px;
  height: 3px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.5);
}

.imgmojo-tp-corner-resize {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 18px;
  height: 18px;
  cursor: nwse-resize;
  touch-action: none;
}

.imgmojo-tp-corner-resize::after {
  content: "";
  position: absolute;
  right: 4px;
  bottom: 4px;
  width: 8px;
  height: 8px;
  border-right: 2px solid rgba(196, 181, 253, 0.7);
  border-bottom: 2px solid rgba(196, 181, 253, 0.7);
  border-radius: 0 0 2px 0;
}
`

function ensureDocumentStyles(targetDoc) {
  if (!targetDoc || !targetDoc.head) return
  let styleEl = targetDoc.getElementById(OVERLAY_STYLE_ID)
  if (!styleEl) {
    styleEl = targetDoc.createElement('style')
    styleEl.id = OVERLAY_STYLE_ID
    styleEl.textContent = TELEPROMPTER_OVERLAY_CSS
    targetDoc.head.appendChild(styleEl)
  } else if (styleEl.textContent !== TELEPROMPTER_OVERLAY_CSS) {
    styleEl.textContent = TELEPROMPTER_OVERLAY_CSS
  }
}

// Memoized script body so toolbar/timer updates never re-diff large text blocks
const TeleprompterScriptBody = memo(function TeleprompterScriptBody({
  text,
  fontSize,
  mirror,
  contentRef,
}) {
  if (!text.trim()) {
    return (
      <p className="imgmojo-tp-empty" ref={contentRef}>
        Add your topic script in the Recorder Teleprompter settings (or click Edit above) to display it here.
      </p>
    )
  }
  return (
    <div ref={contentRef}>
      <p
        className={`imgmojo-tp-text ${mirror ? 'mirrored' : ''}`}
        style={{ fontSize: `${fontSize}px` }}
      >
        {text}
      </p>
      <div className="imgmojo-tp-spacer" aria-hidden="true" />
    </div>
  )
})

function TeleprompterDisplay({ mode = 'overlay', hostWindow }) {
  const state = useTeleprompterState()
  const [editing, setEditing] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [hoveringText, setHoveringText] = useState(false)
  const [speedDraft, setSpeedDraft] = useState(String(state.speed))
  const [pausedMidScript, setPausedMidScript] = useState(
    () => !state.scrolling && sharedScrollRatio > 0.005 && sharedScrollRatio < 0.995
  )

  const shellRef = useRef(null)
  const scrollRef = useRef(null)
  const contentRef = useRef(null)
  const stageElRef = useRef(null)
  const scrubberRef = useRef(null)
  const pctLabelRef = useRef(null)

  // Hot-loop refs: zero layout reads and zero React state updates per frame
  const maxScrollRef = useRef(0)
  const floatPosRef = useRef(0)
  const lastWrittenPosRef = useRef(0)
  const lastAutoScrollTsRef = useRef(0)
  const lastDisplayedPctRef = useRef(Math.round(sharedScrollRatio * 100))
  const hoveringTextRef = useRef(false)
  const activePointerCleanupRef = useRef(null)
  const speedRef = useRef(state.speed)
  speedRef.current = state.speed

  const {
    text,
    fontSize,
    speed,
    opacity,
    mirror,
    scrolling,
    collapsed,
    resetToken,
    recorderStatus,
    posX,
    posY,
    boxWidth,
    stageHeight,
  } = state

  const isWindowMode = mode === 'pip' || mode === 'popup'

  // Cleanup any in-flight drag/resize listeners if unmounted mid-interaction
  useEffect(() => {
    return () => {
      if (activePointerCleanupRef.current) {
        activePointerCleanupRef.current()
        activePointerCleanupRef.current = null
      }
    }
  }, [])

  // Keep editable speed input synced with store speed
  useEffect(() => {
    setSpeedDraft(String(speed))
  }, [speed])

  const commitSpeedDraft = (rawValue) => {
    const trimmed = String(rawValue).trim()
    if (trimmed === '') {
      setSpeedDraft(String(speed))
      return
    }
    const nextSpeed = Math.round(clampNumber(trimmed, 0, 100, speed))
    setSpeedDraft(String(nextSpeed))
    updateTeleprompter({ speed: nextSpeed })
  }

  // Update scrubber & percentage directly on DOM refs (0 React re-renders during 60fps scrolling!)
  const updateProgressDOM = (scrollTopVal, maxScrollVal) => {
    const ratio = maxScrollVal > 0 ? clampNumber(scrollTopVal / maxScrollVal, 0, 1, 0) : 0
    sharedScrollRatio = ratio
    const pct = Math.round(ratio * 100)
    if (pct !== lastDisplayedPctRef.current) {
      lastDisplayedPctRef.current = pct
      if (scrubberRef.current) scrubberRef.current.value = String(pct)
      if (pctLabelRef.current) pctLabelRef.current.textContent = `${pct}%`
    }
  }

  const measureMaxScroll = () => {
    const el = scrollRef.current
    if (!el) {
      maxScrollRef.current = 0
      return 0
    }
    const nextMax = Math.max(0, el.scrollHeight - el.clientHeight)
    maxScrollRef.current = nextMax
    return nextMax
  }

  // Observe layout size changes (text edits, font size, container resize) so the 60fps loop never reads layout
  useLayoutEffect(() => {
    if (editing || (!isWindowMode && collapsed)) return
    const el = scrollRef.current
    if (!el) return

    const maxScroll = measureMaxScroll()
    const target = clampNumber(sharedScrollRatio * maxScroll, 0, maxScroll, 0)
    el.scrollTop = target
    floatPosRef.current = target
    lastWrittenPosRef.current = target
    lastAutoScrollTsRef.current = Date.now()
    lastDisplayedPctRef.current = -1
    updateProgressDOM(target, maxScroll)

    const win = hostWindow || window
    const RO = win.ResizeObserver || window.ResizeObserver
    if (typeof RO !== 'function') return

    const observer = new RO(() => {
      measureMaxScroll()
    })
    observer.observe(el)
    if (contentRef.current) observer.observe(contentRef.current)

    return () => observer.disconnect()
  }, [mode, editing, collapsed, text, fontSize, stageHeight, boxWidth, hostWindow, isWindowMode])

  // Sync Resume vs Play label when scrolling state transitions
  useEffect(() => {
    if (scrolling) {
      setPausedMidScript(false)
    } else {
      hoveringTextRef.current = false
      setHoveringText(false)
      setPausedMidScript(sharedScrollRatio > 0.005 && sharedScrollRatio < 0.995)
    }
  }, [scrolling])

  // Explicit Reset to Top
  useEffect(() => {
    const el = scrollRef.current
    sharedScrollRatio = 0
    setPausedMidScript(false)
    if (!el) return
    el.scrollTop = 0
    floatPosRef.current = 0
    lastWrittenPosRef.current = 0
    lastAutoScrollTsRef.current = Date.now()
    lastDisplayedPctRef.current = -1
    updateProgressDOM(0, measureMaxScroll())
  }, [resetToken])

  // Keep dragged overlay inside viewport bounds on resize
  useEffect(() => {
    if (isWindowMode || posX === null || posY === null) return
    const handleViewportResize = () => {
      const shell = shellRef.current
      if (!shell) return
      const rect = shell.getBoundingClientRect()
      const maxX = Math.max(6, window.innerWidth - rect.width - 6)
      const maxY = Math.max(6, window.innerHeight - rect.height - 6)
      const clampedX = clampNumber(posX, 6, maxX, 6)
      const clampedY = clampNumber(posY, 6, maxY, 10)
      if (clampedX !== posX || clampedY !== posY) {
        updateTeleprompter({ posX: clampedX, posY: clampedY })
      }
    }
    window.addEventListener('resize', handleViewportResize)
    return () => window.removeEventListener('resize', handleViewportResize)
  }, [isWindowMode, posX, posY])

  // Zero-reflow, zero-re-render auto-scroll engine
  useEffect(() => {
    if (!scrolling || editing || (!isWindowMode && collapsed)) return
    const el = scrollRef.current
    if (!el) return

    const initialMax = measureMaxScroll()
    if (initialMax > 2 && el.scrollTop >= initialMax - 3) {
      el.scrollTop = 0
      floatPosRef.current = 0
      lastWrittenPosRef.current = 0
      sharedScrollRatio = 0
      lastDisplayedPctRef.current = -1
      updateProgressDOM(0, initialMax)
    } else {
      floatPosRef.current = el.scrollTop
      lastWrittenPosRef.current = el.scrollTop
    }

    const win = hostWindow || window
    let rafId = 0
    let watchdogId = 0
    let active = true
    let lastTs = Date.now()
    let lastRafTs = lastTs
    let wasHovered = hoveringTextRef.current

    const advance = () => {
      if (!active) return
      const node = scrollRef.current
      if (!node) return
      const now = Date.now()

      if (hoveringTextRef.current) {
        wasHovered = true
        lastTs = now
        return
      }
      if (wasHovered) {
        wasHovered = false
        const currentPos = node.scrollTop
        floatPosRef.current = currentPos
        lastWrittenPosRef.current = currentPos
        lastTs = now
        return
      }

      const dt = Math.min(0.1, Math.max(0, (now - lastTs) / 1000))
      lastTs = now
      if (dt <= 0) return

      const currentSpeed = speedRef.current
      if (currentSpeed <= 0) return

      const maxScroll = maxScrollRef.current
      if (maxScroll <= 2) return

      const pxPerSec = 6 + currentSpeed * 2.14
      const nextPos = Math.min(maxScroll, floatPosRef.current + pxPerSec * dt)
      floatPosRef.current = nextPos
      lastWrittenPosRef.current = nextPos
      lastAutoScrollTsRef.current = now

      // Single write-only DOM operation (no forced synchronous layout read!)
      node.scrollTop = nextPos
      updateProgressDOM(nextPos, maxScroll)

      if (nextPos >= maxScroll - 0.5) {
        // Re-check actual maxScroll once at end before halting
        const confirmedMax = measureMaxScroll()
        if (nextPos >= confirmedMax - 0.5) {
          sharedScrollRatio = 1
          updateProgressDOM(confirmedMax, confirmedMax)
          updateTeleprompter({ scrolling: false }, { persist: false })
        }
      }
    }

    const loop = () => {
      if (!active) return
      lastRafTs = Date.now()
      advance()
      if (active && typeof win.requestAnimationFrame === 'function') {
        rafId = win.requestAnimationFrame(loop)
      }
    }

    if (typeof win.requestAnimationFrame === 'function') {
      rafId = win.requestAnimationFrame(loop)
    }

    // Lightweight background fallback only ticks if rAF is suspended (> 120ms gap)
    if (typeof win.setInterval === 'function') {
      watchdogId = win.setInterval(() => {
        if (!active) return
        if (Date.now() - lastRafTs >= 120) {
          advance()
        }
      }, 100)
    }

    return () => {
      active = false
      if (rafId && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(rafId)
      }
      if (watchdogId && typeof win.clearInterval === 'function') {
        win.clearInterval(watchdogId)
      }
    }
  }, [scrolling, editing, collapsed, isWindowMode, hostWindow])

  const handleManualScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const current = el.scrollTop
    // Ignore our own recent programmatic writes; only sync genuine user wheel/scrollbar moves
    if (
      Date.now() - lastAutoScrollTsRef.current < 50 &&
      Math.abs(current - lastWrittenPosRef.current) <= 4
    ) {
      return
    }
    floatPosRef.current = current
    lastWrittenPosRef.current = current
    updateProgressDOM(current, maxScrollRef.current || measureMaxScroll())
    if (!scrolling) {
      setPausedMidScript(sharedScrollRatio > 0.005 && sharedScrollRatio < 0.995)
    }
  }

  const jumpScrollBy = (deltaPx) => {
    const el = scrollRef.current
    if (!el) return
    const maxScroll = measureMaxScroll()
    const nextPos = clampNumber(el.scrollTop + deltaPx, 0, maxScroll, 0)
    floatPosRef.current = nextPos
    lastWrittenPosRef.current = nextPos
    lastAutoScrollTsRef.current = Date.now()
    el.scrollTop = nextPos
    updateProgressDOM(nextPos, maxScroll)
    if (!scrolling) {
      setPausedMidScript(sharedScrollRatio > 0.005 && sharedScrollRatio < 0.995)
    }
  }

  const handleScrub = (event) => {
    const pct = clampNumber(Number(event.target.value), 0, 100, 0)
    sharedScrollRatio = pct / 100
    lastDisplayedPctRef.current = pct
    if (pctLabelRef.current) pctLabelRef.current.textContent = `${pct}%`
    const el = scrollRef.current
    if (!el) return
    const maxScroll = measureMaxScroll()
    const nextPos = (pct / 100) * maxScroll
    floatPosRef.current = nextPos
    lastWrittenPosRef.current = nextPos
    lastAutoScrollTsRef.current = Date.now()
    el.scrollTop = nextPos
    if (!scrolling) {
      setPausedMidScript(pct > 0 && pct < 100)
    }
  }

  const handleKeyDown = (event) => {
    const tag = event.target?.tagName
    if (tag === 'TEXTAREA' || tag === 'INPUT') return
    if (event.code === 'Space') {
      event.preventDefault()
      toggleTeleprompterScroll()
    } else if (event.key === 'r' || event.key === 'R') {
      resetTeleprompterScroll()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      jumpScrollBy(-Math.max(48, fontSize * 2.4))
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      jumpScrollBy(Math.max(48, fontSize * 2.4))
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      updateTeleprompter({ speed: clampNumber(speed + 5, 0, 100, speed) })
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault()
      updateTeleprompter({ speed: clampNumber(speed - 5, 0, 100, speed) })
    } else if (event.key === ']') {
      event.preventDefault()
      updateTeleprompter({ fontSize: clampNumber(fontSize + 2, 16, 44, fontSize) })
    } else if (event.key === '[') {
      event.preventDefault()
      updateTeleprompter({ fontSize: clampNumber(fontSize - 2, 16, 44, fontSize) })
    }
  }

  const handleDragStart = (event) => {
    if (event.button !== 0) return
    if (event.target?.closest?.('button, input, textarea, a, label')) return

    if (activePointerCleanupRef.current) {
      activePointerCleanupRef.current()
      activePointerCleanupRef.current = null
    }

    if (isWindowMode) {
      const win = hostWindow
      if (!win || mode === 'pip') return
      event.preventDefault()
      const startScreenX = event.screenX
      const startScreenY = event.screenY
      const startWinX = win.screenX
      const startWinY = win.screenY
      const onMove = (moveEvent) => {
        try {
          win.moveTo(
            startWinX + (moveEvent.screenX - startScreenX),
            startWinY + (moveEvent.screenY - startScreenY)
          )
        } catch {
          // Ignore browser move restriction
        }
      }
      const cleanup = () => {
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
      // Ignore synthetic events without active pointerId
    }

    const rect = shell.getBoundingClientRect()
    const offsetX = event.clientX - rect.left
    const offsetY = event.clientY - rect.top
    let latestX = rect.left
    let latestY = rect.top

    shell.style.transform = 'none'
    shell.style.left = `${latestX}px`
    shell.style.top = `${latestY}px`
    setDragging(true)

    const onMove = (moveEvent) => {
      const maxX = Math.max(6, window.innerWidth - shell.offsetWidth - 6)
      const maxY = Math.max(6, window.innerHeight - shell.offsetHeight - 6)
      latestX = clampNumber(moveEvent.clientX - offsetX, 6, maxX, 6)
      latestY = clampNumber(moveEvent.clientY - offsetY, 6, maxY, 10)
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
      updateTeleprompter({ posX: Math.round(latestX), posY: Math.round(latestY) })
    }

    activePointerCleanupRef.current = cleanup
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)
    window.addEventListener('blur', cleanup)
  }

  const handleHeightResizeStart = (event) => {
    if (isWindowMode) return
    if (event.target?.closest?.('.imgmojo-tp-corner-resize')) return
    event.preventDefault()
    if (activePointerCleanupRef.current) activePointerCleanupRef.current()

    const startY = event.clientY
    const startHeight = stageElRef.current?.offsetHeight || stageHeight
    let latestHeight = startHeight

    const onMove = (moveEvent) => {
      latestHeight = clampNumber(startHeight + (moveEvent.clientY - startY), 96, 480, 172)
      if (stageElRef.current) {
        stageElRef.current.style.height = `${latestHeight}px`
      }
    }
    const cleanup = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', cleanup)
      window.removeEventListener('pointercancel', cleanup)
      activePointerCleanupRef.current = null
      updateTeleprompter({ stageHeight: Math.round(latestHeight) })
    }
    activePointerCleanupRef.current = cleanup
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)
  }

  const handleCornerResizeStart = (event) => {
    if (isWindowMode) return
    event.preventDefault()
    event.stopPropagation()
    const shell = shellRef.current
    if (!shell) return
    if (activePointerCleanupRef.current) activePointerCleanupRef.current()

    const startX = event.clientX
    const startY = event.clientY
    const startWidth = shell.offsetWidth
    const startHeight = stageElRef.current?.offsetHeight || stageHeight
    let latestWidth = startWidth
    let latestHeight = startHeight

    const onMove = (moveEvent) => {
      const maxWidth = Math.max(340, window.innerWidth - 20)
      latestWidth = clampNumber(startWidth + (moveEvent.clientX - startX), 340, maxWidth, boxWidth)
      latestHeight = clampNumber(startHeight + (moveEvent.clientY - startY), 96, 480, stageHeight)
      shell.style.width = `${latestWidth}px`
      if (stageElRef.current) {
        stageElRef.current.style.height = `${latestHeight}px`
      }
    }

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', cleanup)
      window.removeEventListener('pointercancel', cleanup)
      activePointerCleanupRef.current = null
      updateTeleprompter({
        boxWidth: Math.round(latestWidth),
        stageHeight: Math.round(latestHeight),
      })
    }

    activePointerCleanupRef.current = cleanup
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', cleanup)
    window.addEventListener('pointercancel', cleanup)
  }

  const isHoverPaused = scrolling && hoveringText && !editing

  const statusBadge = (() => {
    if (recorderStatus.countdown !== null) {
      return { className: 'countdown', label: `Starting ${recorderStatus.countdown}s` }
    }
    if (recorderStatus.recording && recorderStatus.paused) {
      return { className: 'paused', label: `Paused · ${recorderStatus.timeLabel}` }
    }
    if (recorderStatus.recording) {
      return { className: 'rec', label: `REC · ${recorderStatus.timeLabel}` }
    }
    if (isHoverPaused) {
      return { className: 'hover-hold', label: 'Hover Hold' }
    }
    if (pausedMidScript) {
      return { className: 'paused', label: 'Paused' }
    }
    return {
      className: '',
      label: mode === 'pip' ? 'All Tabs' : mode === 'popup' ? 'Floating' : 'Teleprompter',
    }
  })()

  const shellStyle = isWindowMode
    ? { '--tp-opacity': opacity }
    : {
        '--tp-opacity': opacity,
        width: collapsed ? undefined : `min(${boxWidth}px, calc(100vw - 24px))`,
        left: posX !== null ? `${posX}px` : '50%',
        top: posY !== null ? `${posY}px` : '10px',
        transform: posX !== null ? 'none' : 'translateX(-50%)',
      }

  const stepPixels = Math.max(60, Math.round(fontSize * 3))
  const playButtonLabel = scrolling ? 'Pause' : pausedMidScript ? 'Resume' : 'Play'
  const initialPct = Math.round(sharedScrollRatio * 100)

  return (
    <div
      ref={shellRef}
      className={`imgmojo-tp-shell ${isWindowMode ? 'imgmojo-tp-window' : ''} ${
        !isWindowMode && collapsed ? 'imgmojo-tp-collapsed' : ''
      } ${dragging ? 'imgmojo-tp-dragging' : ''}`}
      style={shellStyle}
      role="region"
      aria-label="Teleprompter display"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div
        className="imgmojo-tp-bar"
        onPointerDown={handleDragStart}
        onDoubleClick={(event) => {
          if (isWindowMode || event.target?.closest?.('button, input, label')) return
          updateTeleprompter({ collapsed: !collapsed })
        }}
        title={
          isWindowMode
            ? 'Drag window title bar to move anywhere on your screen'
            : 'Drag to move anywhere · Double-click to collapse'
        }
      >
        <div className="imgmojo-tp-left">
          <span className="imgmojo-tp-grip" aria-hidden="true">
            <GripVertical size={14} />
          </span>
          <span className={`imgmojo-tp-badge ${statusBadge.className}`}>
            <span className="imgmojo-tp-dot" />
            {statusBadge.label}
          </span>
        </div>

        <div className="imgmojo-tp-controls">
          <button
            type="button"
            className={`imgmojo-tp-btn ${scrolling ? 'active' : 'primary'}`}
            onClick={() => {
              setEditing(false)
              toggleTeleprompterScroll()
            }}
            title={
              scrolling
                ? 'Pause teleprompter right here (Space)'
                : pausedMidScript
                ? 'Resume from where you stopped (Space)'
                : 'Start scrolling (Space)'
            }
          >
            {scrolling ? <Pause size={13} /> : <Play size={13} />}
            <span>{playButtonLabel}</span>
          </button>

          <button
            type="button"
            className="imgmojo-tp-btn"
            onClick={() => jumpScrollBy(-stepPixels)}
            title="Scroll up through text (ArrowUp)"
          >
            <ArrowUp size={13} />
          </button>

          <button
            type="button"
            className="imgmojo-tp-btn"
            onClick={() => jumpScrollBy(stepPixels)}
            title="Scroll down through text (ArrowDown)"
          >
            <ArrowDown size={13} />
          </button>

          <button
            type="button"
            className="imgmojo-tp-btn"
            onClick={resetTeleprompterScroll}
            title="Jump back to start (R)"
          >
            <RotateCcw size={13} />
          </button>

          <div className="imgmojo-tp-speed-box" title="Check or enter scroll speed (0–100)">
            <span>Spd</span>
            <button
              type="button"
              className="imgmojo-tp-speed-step"
              onClick={() => updateTeleprompter({ speed: clampNumber(speed - 5, 0, 100, speed) })}
              title="Decrease speed by 5"
              aria-label="Decrease speed"
            >
              -
            </button>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={speed}
              onChange={(event) =>
                updateTeleprompter({ speed: clampNumber(event.target.value, 0, 100, speed) })
              }
              aria-label="Scroll speed slider"
            />
            <input
              type="number"
              className="imgmojo-tp-speed-input"
              min={0}
              max={100}
              step={1}
              value={speedDraft}
              aria-label="Enter scroll speed"
              onChange={(event) => {
                const raw = event.target.value
                setSpeedDraft(raw)
                if (raw !== '' && Number.isFinite(Number(raw))) {
                  updateTeleprompter({ speed: Math.round(clampNumber(raw, 0, 100, speed)) })
                }
              }}
              onBlur={() => commitSpeedDraft(speedDraft)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  commitSpeedDraft(speedDraft)
                  event.currentTarget.blur()
                }
              }}
            />
            <button
              type="button"
              className="imgmojo-tp-speed-step"
              onClick={() => updateTeleprompter({ speed: clampNumber(speed + 5, 0, 100, speed) })}
              title="Increase speed by 5"
              aria-label="Increase speed"
            >
              +
            </button>
          </div>

          <button
            type="button"
            className={`imgmojo-tp-btn ${showControls ? 'active' : ''}`}
            onClick={() => setShowControls((prev) => !prev)}
            title="Speed presets, font size, opacity & mirror"
          >
            <Sliders size={13} />
          </button>

          <button
            type="button"
            className={`imgmojo-tp-btn ${editing ? 'active' : ''}`}
            onClick={() => {
              if (!editing) updateTeleprompter({ scrolling: false }, { persist: false })
              setEditing((prev) => !prev)
            }}
            title={editing ? 'Done editing script' : 'Edit script right here'}
          >
            <Edit3 size={13} />
            {editing && <span>Done</span>}
          </button>

          {!isWindowMode ? (
            <>
              {(posX !== null || posY !== null) && (
                <button
                  type="button"
                  className="imgmojo-tp-btn"
                  onClick={resetTeleprompterPosition}
                  title="Snap back to top-center of screen"
                >
                  <Move size={13} />
                </button>
              )}
              <button
                type="button"
                className="imgmojo-tp-btn primary"
                onClick={() => void openFloatingTeleprompter()}
                title="Float Always-on-Top across every browser tab & app (never recorded in camera, tab or window capture)"
              >
                <ExternalLink size={13} />
                <span>All Tabs</span>
              </button>
              <button
                type="button"
                className="imgmojo-tp-btn"
                onClick={() => updateTeleprompter({ collapsed: !collapsed })}
                title={collapsed ? 'Expand teleprompter' : 'Collapse teleprompter'}
              >
                <ChevronDown
                  size={14}
                  style={{
                    transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                    transition: 'transform 0.16s ease',
                  }}
                />
              </button>
              <button
                type="button"
                className="imgmojo-tp-btn danger"
                onClick={() => updateTeleprompter({ enabled: false, scrolling: false })}
                title="Hide teleprompter (keeps your script saved)"
              >
                <X size={13} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="imgmojo-tp-btn"
                onClick={() => closeFloatingTeleprompter({ disableTeleprompter: false })}
                title="Dock back onto page as a draggable bar"
              >
                <Monitor size={13} />
                <span>Dock</span>
              </button>
              <button
                type="button"
                className="imgmojo-tp-btn danger"
                onClick={() => closeFloatingTeleprompter({ disableTeleprompter: true })}
                title="Turn off teleprompter (keeps your script saved)"
              >
                <X size={13} />
              </button>
            </>
          )}
        </div>
      </div>

      {(isWindowMode || !collapsed) && showControls && (
        <div className="imgmojo-tp-drawer">
          <div className="imgmojo-tp-presets" aria-label="Speed presets">
            {SPEED_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`imgmojo-tp-preset ${speed === preset.value ? 'active' : ''}`}
                onClick={() => updateTeleprompter({ speed: preset.value })}
              >
                {preset.label} {preset.value}
              </button>
            ))}
          </div>

          <label className="imgmojo-tp-drawer-group">
            <span>Size</span>
            <input
              type="range"
              min={16}
              max={44}
              step={1}
              value={fontSize}
              onChange={(event) =>
                updateTeleprompter({ fontSize: clampNumber(event.target.value, 16, 44, fontSize) })
              }
            />
            <strong>{fontSize}px</strong>
          </label>

          {!isWindowMode && (
            <label className="imgmojo-tp-drawer-group">
              <span>Opacity</span>
              <input
                type="range"
                min={45}
                max={100}
                step={5}
                value={Math.round(opacity * 100)}
                onChange={(event) =>
                  updateTeleprompter({
                    opacity: clampNumber(Number(event.target.value) / 100, 0.45, 1, 0.94),
                  })
                }
              />
              <strong>{Math.round(opacity * 100)}%</strong>
            </label>
          )}

          <button
            type="button"
            className={`imgmojo-tp-btn ${mirror ? 'active' : ''}`}
            onClick={() => updateTeleprompter({ mirror: !mirror })}
            title="Mirror text horizontally"
          >
            <FlipHorizontal size={13} />
            <span>Mirror</span>
          </button>
        </div>
      )}

      {(isWindowMode || !collapsed) && !editing && (
        <div className="imgmojo-tp-scrubber-row" title="Drag or click to jump anywhere in your script">
          <input
            ref={scrubberRef}
            type="range"
            className="imgmojo-tp-scrubber"
            min={0}
            max={100}
            step={1}
            defaultValue={initialPct}
            onChange={handleScrub}
            aria-label="Scroll position in script"
          />
          <span ref={pctLabelRef} className="imgmojo-tp-pct">
            {initialPct}%
          </span>
        </div>
      )}

      {(isWindowMode || !collapsed) && (
        <>
          <div
            className="imgmojo-tp-stage"
            ref={stageElRef}
            style={!isWindowMode ? { height: `${stageHeight}px` } : undefined}
            onMouseEnter={() => {
              hoveringTextRef.current = true
              setHoveringText(true)
            }}
            onMouseLeave={() => {
              hoveringTextRef.current = false
              setHoveringText(false)
            }}
          >
            {editing ? (
              <textarea
                className="imgmojo-tp-inline-editor"
                value={text}
                onChange={(event) => updateTeleprompter({ text: event.target.value })}
                placeholder="Type or paste your topic script here..."
                autoFocus
              />
            ) : (
              <>
                {isHoverPaused && (
                  <span className="imgmojo-tp-hover-pill" aria-live="polite">
                    Paused on hover
                  </span>
                )}
                <div className="imgmojo-tp-eyeline" aria-hidden="true" />
                <div className="imgmojo-tp-fade-top" aria-hidden="true" />
                <div
                  className="imgmojo-tp-scroll"
                  ref={scrollRef}
                  onScroll={handleManualScroll}
                >
                  <TeleprompterScriptBody
                    text={text}
                    fontSize={fontSize}
                    mirror={mirror}
                    contentRef={contentRef}
                  />
                </div>
                <div className="imgmojo-tp-fade-bottom" aria-hidden="true" />
              </>
            )}
          </div>
          {!isWindowMode && (
            <div
              className="imgmojo-tp-footer"
              onPointerDown={handleHeightResizeStart}
              title="Drag bottom edge to resize height"
            >
              <span className="imgmojo-tp-footer-pill" />
              <div
                className="imgmojo-tp-corner-resize"
                onPointerDown={handleCornerResizeStart}
                title="Drag corner to resize width & height"
              />
            </div>
          )}
        </>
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
    document.querySelectorAll('[data-imgmojo-teleprompter="true"]').forEach((node) => {
      if (node.parentNode) node.parentNode.removeChild(node)
    })
  }
  runtime.overlayHostEl = null
}

function syncOverlayHost() {
  if (typeof document === 'undefined') return
  const runtime = getRuntime()

  // Strict single-instance guarantee: NEVER render an in-page overlay if any floating window
  // (PiP, popup, pending PiP open, or another tab's Always-on-Top PiP) is active.
  const shouldShowOverlay =
    storeState.enabled &&
    storeState.visibleOnPage &&
    storeState.floatingMode === 'none' &&
    !storeState.suppressedForCapture &&
    !hasAnyOpenFloatingWindow()

  if (shouldShowOverlay) {
    const existingNodes = document.querySelectorAll('[data-imgmojo-teleprompter="true"]')
    if (
      runtime.overlayRoot &&
      runtime.overlayHostEl &&
      document.body.contains(runtime.overlayHostEl) &&
      existingNodes.length === 1 &&
      existingNodes[0] === runtime.overlayHostEl
    ) {
      return
    }
    // Remove any stale/duplicate host nodes (e.g. from HMR) before mounting a clean single instance
    unmountOverlayHost()
    ensureDocumentStyles(document)
    const hostEl = document.createElement('div')
    hostEl.id = OVERLAY_HOST_ID
    hostEl.setAttribute('data-imgmojo-teleprompter', 'true')
    document.body.appendChild(hostEl)
    runtime.overlayHostEl = hostEl
    runtime.overlayRoot = createRoot(hostEl)
    runtime.overlayRoot.render(<TeleprompterDisplay mode="overlay" hostWindow={window} />)
  } else {
    if (
      runtime.overlayRoot ||
      runtime.overlayHostEl ||
      document.querySelector('[data-imgmojo-teleprompter="true"]')
    ) {
      unmountOverlayHost()
    }
  }
}

function cleanupFloatingWindow({ disableTeleprompter = false } = {}) {
  const runtime = getRuntime()
  runtime.generation += 1
  runtime.openingFloating = false

  if (runtime.floatingRoot) {
    try {
      runtime.floatingRoot.unmount()
    } catch {
      // Ignore unmount errors if window already closed
    }
    runtime.floatingRoot = null
  }

  const activePip = getActivePiPWindow()
  const win = runtime.floatingWindow || activePip
  runtime.floatingWindow = null
  if (win && !win.closed) {
    try {
      win.close()
    } catch {
      // Ignore close error
    }
  }
  if (activePip && activePip !== win && !activePip.closed) {
    try {
      activePip.close()
    } catch {
      // Ignore
    }
  }

  broadcastFloatingOwner(null)

  const isCapturingNonCamera =
    (storeState.recorderStatus.recording || storeState.recorderStatus.countdown !== null) &&
    !storeState.recorderStatus.cameraOnly

  setStoreState(
    {
      floatingMode: 'none',
      ...(disableTeleprompter ? { enabled: false, scrolling: false } : {}),
      suppressedForCapture: !disableTeleprompter && isCapturingNonCamera,
    },
    { persist: disableTeleprompter }
  )
}

export function closeFloatingTeleprompter(options = {}) {
  cleanupFloatingWindow(options)
}

function requestPiPWithTimeout(options, timeoutMs = 600) {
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
          // Timed out and already fell back to in-page overlay -> close late PiP window so only 1 exists!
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

export async function openFloatingTeleprompter({ preferPiPOnly = false } = {}) {
  if (typeof window === 'undefined') return false
  const runtime = getRuntime()

  // Prevent concurrent double-open race
  if (runtime.openingFloating) return false

  // Reuse existing floating window if already open
  const existingWin =
    (runtime.floatingWindow && !runtime.floatingWindow.closed && runtime.floatingWindow) ||
    getActivePiPWindow()
  if (existingWin && runtime.floatingRoot) {
    try {
      existingWin.focus()
    } catch {
      // Ignore focus error
    }
    unmountOverlayHost()
    if (storeState.floatingMode === 'none') {
      setStoreState(
        { floatingMode: getActivePiPWindow() ? 'pip' : 'popup', suppressedForCapture: false },
        { persist: false }
      )
    }
    return true
  }

  // Close any stale/orphaned floating window & remove in-page overlay BEFORE opening new floating window
  runtime.generation += 1
  const myGeneration = runtime.generation
  runtime.openingFloating = true
  unmountOverlayHost()
  if (runtime.floatingRoot) {
    try {
      runtime.floatingRoot.unmount()
    } catch {
      // Ignore
    }
    runtime.floatingRoot = null
  }
  if (existingWin && !existingWin.closed) {
    try {
      existingWin.close()
    } catch {
      // Ignore
    }
  }
  runtime.floatingWindow = null

  setStoreState({ floatingError: '', enabled: true })

  const width = Math.min(780, Math.max(520, Math.round((window.screen?.availWidth || 1280) * 0.56)))
  const height = 236
  const left = Math.max(
    0,
    Math.round((window.screen?.availLeft || 0) + ((window.screen?.availWidth || 1280) - width) / 2)
  )
  const top = window.screen?.availTop || 0

  let targetWin = null
  let mode = 'none'

  try {
    if (supportsDocumentPiP()) {
      targetWin = await requestPiPWithTimeout({ width, height }, 600)
      if (targetWin) {
        mode = 'pip'
        try {
          targetWin.moveTo(left, top)
        } catch {
          // Browsers may ignore programmatic PiP moveTo; user can drag window anywhere
        }
      }
    }

    if (!targetWin && !preferPiPOnly && myGeneration === runtime.generation && storeState.enabled) {
      try {
        const features = `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=no`
        targetWin = window.open('', 'imgmojo_teleprompter_top_bar', features)
        if (targetWin) {
          mode = 'popup'
        }
      } catch {
        targetWin = null
      }
    }
  } finally {
    if (myGeneration === runtime.generation) {
      runtime.openingFloating = false
    }
  }

  // If user toggled Teleprompter OFF or started another action while requestWindow was awaiting,
  // immediately close the late window so no orphan or duplicate teleprompter ever appears.
  if (myGeneration !== runtime.generation || !storeState.enabled) {
    if (targetWin && !targetWin.closed) {
      try {
        targetWin.close()
      } catch {
        // Ignore
      }
    }
    syncOverlayHost()
    return false
  }

  if (!targetWin) {
    if (!preferPiPOnly) {
      setStoreState({
        floatingError:
          'Floating window was blocked by the browser. Using the draggable on-page teleprompter instead.',
      })
    } else {
      syncOverlayHost()
    }
    return false
  }

  runtime.floatingWindow = targetWin
  unmountOverlayHost()

  try {
    targetWin.document.title = 'Teleprompter — Drag Anywhere · ImgMojo'
    targetWin.document.body.innerHTML = ''
    targetWin.document.body.style.margin = '0'
    targetWin.document.body.style.padding = '0'
    targetWin.document.body.style.overflow = 'hidden'
    targetWin.document.body.style.background = '#0d101d'
    ensureDocumentStyles(targetWin.document)

    const container = targetWin.document.createElement('div')
    container.id = 'imgmojo-tp-floating-root'
    targetWin.document.body.appendChild(container)

    runtime.floatingRoot = createRoot(container)
    runtime.floatingRoot.render(<TeleprompterDisplay mode={mode} hostWindow={targetWin} />)
  } catch {
    cleanupFloatingWindow()
    if (!preferPiPOnly) {
      setStoreState({
        floatingError:
          'Could not initialize floating window. Using the draggable on-page teleprompter instead.',
      })
    }
    return false
  }

  broadcastFloatingOwner(TAB_ID)

  const onClose = () => {
    if (runtime.floatingWindow === targetWin) {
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
      const isCapturingNonCamera =
        (storeState.recorderStatus.recording || storeState.recorderStatus.countdown !== null) &&
        !storeState.recorderStatus.cameraOnly
      setStoreState(
        {
          floatingMode: 'none',
          suppressedForCapture: isCapturingNonCamera,
        },
        { persist: false }
      )
    }
  }
  targetWin.addEventListener('pagehide', onClose, { once: true })
  targetWin.addEventListener('beforeunload', onClose, { once: true })

  setStoreState({
    floatingMode: mode,
    floatingError: '',
    suppressedForCapture: false,
  })
  return true
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    const activePip = getActivePiPWindow()
    if (activePip) {
      // Re-sync state if a PiP window already survived an HMR reload
      unmountOverlayHost()
      setStoreState({ floatingMode: 'pip' }, { persist: false })
    } else {
      syncOverlayHost()
    }
  }, 0)
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    unmountOverlayHost()
  })
}

export function TeleprompterSettingsPanel({ cameraOnly, recording }) {
  const tp = useTeleprompterState()
  const [speedInput, setSpeedInput] = useState(String(tp.speed))

  useEffect(() => {
    setSpeedInput(String(tp.speed))
  }, [tp.speed])

  const commitSidebarSpeed = (rawValue) => {
    const trimmed = String(rawValue).trim()
    if (trimmed === '') {
      setSpeedInput(String(tp.speed))
      return
    }
    const nextSpeed = Math.round(clampNumber(trimmed, 0, 100, tp.speed))
    setSpeedInput(String(nextSpeed))
    updateTeleprompter({ speed: nextSpeed })
  }

  const wordCount = tp.text.trim() ? tp.text.trim().split(/\s+/).length : 0
  const estSeconds = wordCount ? Math.max(1, Math.round((wordCount / 130) * 60)) : 0
  const estLabel =
    estSeconds >= 60
      ? `~${Math.floor(estSeconds / 60)}m ${estSeconds % 60}s`
      : `~${estSeconds}s`

  const isFloating = tp.floatingMode !== 'none'
  const pipAvailable = supportsDocumentPiP()
  const isMonitorCapture =
    !cameraOnly &&
    (tp.recorderStatus.recording || tp.recorderStatus.countdown !== null) &&
    tp.recorderStatus.displaySurface === 'monitor'

  return (
    <div className={`sr-tp-card ${tp.enabled ? 'is-enabled' : ''}`}>
      <label className="sr-tp-toggle-row">
        <div className="sr-tp-toggle-title">
          <span className="sr-tp-icon">
            <AlignLeft size={15} />
          </span>
          <div>
            <strong>Teleprompter</strong>
            <small>Follows all pages &amp; tabs · hover to pause</small>
          </div>
        </div>
        <input
          type="checkbox"
          className="sr-tp-switch"
          checked={tp.enabled}
          onChange={(event) => {
            const nextEnabled = event.target.checked
            if (nextEnabled) {
              // Always open ONLY ONE teleprompter:
              // Open the draggable on-page teleprompter immediately (users can pop it out into
              // the single Always-on-Top PiP window anytime with 1 click on "All Tabs" / "Float Over All Tabs").
              const runtime = getRuntime()
              runtime.generation += 1
              runtime.openingFloating = false
              updateTeleprompter({
                enabled: true,
                visibleOnPage: true,
                collapsed: false,
                floatingError: '',
              })
            } else {
              updateTeleprompter({
                enabled: false,
                scrolling: false,
                floatingError: '',
              })
              closeFloatingTeleprompter({ disableTeleprompter: true })
            }
          }}
        />
      </label>

      {tp.enabled && (
        <div className="sr-tp-body">
          <div className="sr-tp-field-head">
            <label htmlFor="sr-tp-script-input">Topic script</label>
            <div className="sr-tp-meta">
              <span>
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
                {wordCount > 0 ? ` · ${estLabel}` : ''}
              </span>
              {tp.text && (
                <button
                  type="button"
                  className="sr-tp-clear-btn"
                  onClick={() => {
                    sharedScrollRatio = 0
                    updateTeleprompter({ text: '', scrolling: false })
                  }}
                  title="Clear script text"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          </div>

          <textarea
            id="sr-tp-script-input"
            className="sr-tp-textarea"
            rows={4}
            value={tp.text}
            onChange={(event) => updateTeleprompter({ text: event.target.value })}
            placeholder="Write or paste your talking points for this topic..."
          />

          <div className="sr-tp-sliders">
            <label className="sr-tp-slider">
              <span>
                Font size <strong>{tp.fontSize}px</strong>
              </span>
              <input
                type="range"
                min={16}
                max={44}
                step={1}
                value={tp.fontSize}
                onChange={(event) =>
                  updateTeleprompter({ fontSize: Number(event.target.value) })
                }
              />
            </label>
            <div className="sr-tp-slider">
              <span className="sr-tp-speed-head">
                <label htmlFor="sr-tp-sidebar-speed">Speed (0–100)</label>
                <input
                  id="sr-tp-sidebar-speed"
                  type="number"
                  className="sr-tp-speed-num"
                  min={0}
                  max={100}
                  step={1}
                  value={speedInput}
                  onChange={(event) => {
                    const raw = event.target.value
                    setSpeedInput(raw)
                    if (raw !== '' && Number.isFinite(Number(raw))) {
                      updateTeleprompter({ speed: Math.round(clampNumber(raw, 0, 100, tp.speed)) })
                    }
                  }}
                  onBlur={() => commitSidebarSpeed(speedInput)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      commitSidebarSpeed(speedInput)
                      event.currentTarget.blur()
                    }
                  }}
                />
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={tp.speed}
                onChange={(event) =>
                  updateTeleprompter({ speed: Number(event.target.value) })
                }
                aria-label="Teleprompter scroll speed"
              />
            </div>
          </div>

          <div className="sr-tp-preset-row" aria-label="Quick speed presets">
            {SPEED_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`sr-tp-preset-chip ${tp.speed === preset.value ? 'active' : ''}`}
                onClick={() => updateTeleprompter({ speed: preset.value })}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="sr-tp-mini-checks">
            <label className="sr-tp-check">
              <input
                type="checkbox"
                checked={tp.autoScrollOnRecord}
                onChange={(event) =>
                  updateTeleprompter({ autoScrollOnRecord: event.target.checked })
                }
              />
              <span>Auto-scroll on record</span>
            </label>
            <label className="sr-tp-check">
              <input
                type="checkbox"
                checked={tp.mirror}
                onChange={(event) =>
                  updateTeleprompter({ mirror: event.target.checked })
                }
              />
              <span>Mirror</span>
            </label>
          </div>

          <div className="sr-tp-actions">
            {!isFloating ? (
              <button
                type="button"
                className="sr-tp-pin-btn"
                onClick={() => void openFloatingTeleprompter()}
              >
                <ExternalLink size={14} />
                <span>
                  {pipAvailable
                    ? 'Float Over All Tabs & Apps'
                    : 'Pop Out Window (Follows All Tabs)'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                className="sr-tp-pin-btn active"
                onClick={() => closeFloatingTeleprompter({ disableTeleprompter: false })}
              >
                <Monitor size={14} />
                <span>Floating Over All Tabs ✓ · Dock</span>
              </button>
            )}

            {!isFloating && (
              <button
                type="button"
                className="sr-tp-visibility-btn"
                onClick={() => updateTeleprompter({ visibleOnPage: !tp.visibleOnPage })}
                title={tp.visibleOnPage ? 'Temporarily hide bar' : 'Show bar'}
              >
                {tp.visibleOnPage ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            )}
          </div>

          {tp.suppressedForCapture && !isFloating && (
            <p className="sr-tp-warn">
              On-page bar hidden during screen recording so only your original screen is captured. Click <strong>Float Over All Tabs</strong> above to read privately outside tab/window recordings.
            </p>
          )}

          {isMonitorCapture && (
            <p className="sr-tp-warn">
              You shared <strong>Entire Screen</strong> (OS captures all visible windows). Share a <strong>Browser Tab</strong> or <strong>Window</strong> instead so the floating teleprompter is never recorded.
            </p>
          )}

          {tp.floatingError && <p className="sr-tp-warn">{tp.floatingError}</p>}

          <p className="sr-tp-privacy-note">
            <ShieldCheck size={13} />
            <span>
              {cameraOnly
                ? 'Hover over text to pause & move off to resume. Camera only never records your teleprompter.'
                : isFloating
                ? 'Hover over text to pause & move off to resume. Floating window stays excluded from camera, tab & window recordings.'
                : recording
                ? 'On-page bar auto-hides during screen capture. Use Float Over All Tabs to read privately while recording.'
                : 'Hover over text to pause & move off to resume. Pause anytime and resume right where you stopped.'}
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
