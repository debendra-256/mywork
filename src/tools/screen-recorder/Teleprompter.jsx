import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FlipHorizontal,
  GripVertical,
  Maximize2,
  Mic,
  MicOff,
  Monitor,
  Move,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  acquireStudioPiPSlot,
  releaseStudioPiPSlot,
  supportsStudioDocumentPiP,
} from './studioPiP'
import {
  SPEECH_LANGUAGES,
  formatDurationMMSS,
  matchSpokenWords,
  startVoiceEngine,
  stopVoiceEngine,
  supportsSpeechRecognition,
  tokenizeScript,
  updateVoiceEngineLanguage,
} from './teleprompterVoice'

const STORAGE_KEY = 'imgmojo_recorder_teleprompter_v2'
const SYNC_CHANNEL_NAME = 'imgmojo_teleprompter_sync_v1'
const OVERLAY_HOST_ID = 'imgmojo-teleprompter-host'
const OVERLAY_STYLE_ID = 'imgmojo-teleprompter-styles'
const RUNTIME_GLOBAL_KEY = '__IMGMOJO_TELEPROMPTER_RUNTIME__'
const ROUTE_CHANGE_EVENT = 'imgmojo:route-change'
const TAB_ID =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `tab_${Date.now()}_${Math.random().toString(36).slice(2)}`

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
  textWidth: 55,
  speed: 28,
  upcomingWords: 12,
  textPosition: 'center', // 'left' | 'center' | 'right'
  speechLanguage: 'en-US',
  currentWordColor: '#f5a623',
  otherWordsColor: '#ffffff',
  backgroundColor: '#09090b',
  advancedOpen: true,
  selectedMicId: '',
  selectedCamId: '',
  opacity: 0.96,
  mirror: false,
  readAllMode: false,
  autoScrollOnRecord: true,
  settingsOpen: false,
  visibleOnPage: true,
  collapsed: false,
  posX: null,
  posY: null,
  boxWidth: 740,
  stageHeight: 192,
}

function getRuntime() {
  if (typeof window === 'undefined') {
    return {
      overlayRoot: null,
      overlayHostEl: null,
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
      floatingWindow: null,
      floatingRoot: null,
      floatingIsStudioPiP: false,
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

function hasAnyOpenFloatingWindow() {
  const runtime = getRuntime()
  if (runtime.openingFloating) return true
  if (runtime.floatingWindow && !runtime.floatingWindow.closed) return true
  if (runtime.externalFloatingTabId && runtime.externalFloatingTabId !== TAB_ID) return true
  return false
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

function sanitizeHexColor(value, fallback) {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim()
  }
  return fallback
}

function loadPersistedState() {
  if (typeof window === 'undefined') return { ...DEFAULT_PERSISTED }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('imgmojo_recorder_teleprompter_v1')
    if (!raw) return { ...DEFAULT_PERSISTED }
    const parsed = JSON.parse(raw)
    const validPos =
      parsed.textPosition === 'left' || parsed.textPosition === 'right'
        ? parsed.textPosition
        : 'center'
    return {
      ...DEFAULT_PERSISTED,
      enabled: Boolean(parsed.enabled),
      text: typeof parsed.text === 'string' ? parsed.text : '',
      fontSize: clampNumber(parsed.fontSize, 16, 64, DEFAULT_PERSISTED.fontSize),
      textWidth: clampNumber(parsed.textWidth, 25, 100, DEFAULT_PERSISTED.textWidth),
      speed: clampNumber(parsed.speed, 0, 100, DEFAULT_PERSISTED.speed),
      upcomingWords: clampNumber(parsed.upcomingWords, 3, 35, DEFAULT_PERSISTED.upcomingWords),
      textPosition: validPos,
      speechLanguage:
        typeof parsed.speechLanguage === 'string' && parsed.speechLanguage.trim()
          ? parsed.speechLanguage
          : DEFAULT_PERSISTED.speechLanguage,
      currentWordColor: sanitizeHexColor(
        parsed.currentWordColor,
        DEFAULT_PERSISTED.currentWordColor
      ),
      otherWordsColor: sanitizeHexColor(
        parsed.otherWordsColor,
        DEFAULT_PERSISTED.otherWordsColor
      ),
      backgroundColor: sanitizeHexColor(
        parsed.backgroundColor,
        DEFAULT_PERSISTED.backgroundColor
      ),
      advancedOpen:
        typeof parsed.advancedOpen === 'boolean'
          ? parsed.advancedOpen
          : DEFAULT_PERSISTED.advancedOpen,
      selectedMicId: typeof parsed.selectedMicId === 'string' ? parsed.selectedMicId : '',
      selectedCamId: typeof parsed.selectedCamId === 'string' ? parsed.selectedCamId : '',
      opacity: clampNumber(parsed.opacity, 0.45, 1, DEFAULT_PERSISTED.opacity),
      mirror: Boolean(parsed.mirror),
      readAllMode: Boolean(parsed.readAllMode),
      autoScrollOnRecord:
        typeof parsed.autoScrollOnRecord === 'boolean'
          ? parsed.autoScrollOnRecord
          : DEFAULT_PERSISTED.autoScrollOnRecord,
      settingsOpen: Boolean(parsed.settingsOpen),
      visibleOnPage:
        typeof parsed.visibleOnPage === 'boolean'
          ? parsed.visibleOnPage
          : DEFAULT_PERSISTED.visibleOnPage,
      collapsed: Boolean(parsed.collapsed),
      posX: typeof parsed.posX === 'number' && Number.isFinite(parsed.posX) ? parsed.posX : null,
      posY: typeof parsed.posY === 'number' && Number.isFinite(parsed.posY) ? parsed.posY : null,
      boxWidth: clampNumber(parsed.boxWidth, 340, 1140, DEFAULT_PERSISTED.boxWidth),
      stageHeight: clampNumber(parsed.stageHeight, 96, 520, DEFAULT_PERSISTED.stageHeight),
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
    textWidth: state.textWidth,
    speed: state.speed,
    upcomingWords: state.upcomingWords,
    textPosition: state.textPosition,
    speechLanguage: state.speechLanguage,
    currentWordColor: state.currentWordColor,
    otherWordsColor: state.otherWordsColor,
    backgroundColor: state.backgroundColor,
    advancedOpen: state.advancedOpen,
    selectedMicId: state.selectedMicId,
    selectedCamId: state.selectedCamId,
    opacity: state.opacity,
    mirror: state.mirror,
    readAllMode: state.readAllMode,
    autoScrollOnRecord: state.autoScrollOnRecord,
    settingsOpen: state.settingsOpen,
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

function schedulePersist(broadcast = true, immediate = false) {
  if (typeof window === 'undefined') return
  if (broadcast) pendingBroadcast = true
  if (immediate) {
    flushPersistedState()
    return
  }
  if (persistTimer) window.clearTimeout(persistTimer)
  persistTimer = window.setTimeout(flushPersistedState, 220)
}

function broadcastPlaybackState({ scrolling, reset = false, scrollRatio } = {}) {
  if (!syncChannel) return
  try {
    syncChannel.postMessage({
      type: 'playback',
      scrolling,
      reset,
      scrollRatio,
    })
  } catch {
    // Ignore closed channel
  }
}

function broadcastRecorderStatus(nextStatus, { scrolling, reset = false } = {}) {
  if (!syncChannel) return
  try {
    syncChannel.postMessage({
      type: 'recorder-status',
      status: nextStatus,
      scrolling,
      reset,
    })
  } catch {
    // Ignore closed channel
  }
}

// Preserved outside React state so 60/120fps scrolling causes ZERO React re-renders
let sharedScrollRatio = 0

let storeState = {
  ...loadPersistedState(),
  scrolling: false,
  voiceTracking: false,
  voiceStatus: 'ready', // 'ready' | 'listening' | 'unsupported' | 'error'
  voiceError: '',
  currentWordIndex: 0,
  wordJumpToken: 0,
  studioOpen: false,
  resetToken: 0,
  floatingMode: 'none', // 'none' | 'pip' | 'popup'
  floatingError: '',
  suppressedForCapture: false,
}

// Isolated 1-second reading elapsed timer store so TeleprompterDisplay script NEVER re-renders on ticks
let elapsedSecondsState = 0
let elapsedTimerId = 0
const elapsedListeners = new Set()

function notifyElapsedListeners() {
  elapsedListeners.forEach((listener) => listener())
}

function syncElapsedTimer() {
  if (typeof window === 'undefined') return
  const shouldTick = Boolean(storeState.scrolling || storeState.voiceTracking)
  if (shouldTick && !elapsedTimerId) {
    elapsedTimerId = window.setInterval(() => {
      elapsedSecondsState += 1
      notifyElapsedListeners()
    }, 1000)
  } else if (!shouldTick && elapsedTimerId) {
    window.clearInterval(elapsedTimerId)
    elapsedTimerId = 0
  }
}

export function resetTeleprompterElapsed() {
  elapsedSecondsState = 0
  notifyElapsedListeners()
}

export function useTeleprompterElapsed() {
  return useSyncExternalStore(
    (listener) => {
      elapsedListeners.add(listener)
      return () => elapsedListeners.delete(listener)
    },
    () => elapsedSecondsState,
    () => elapsedSecondsState
  )
}

// Separate lightweight store for 1-second recording ticks so TeleprompterDisplay NEVER re-renders on ticks
let recorderStatusState = {
  recording: false,
  paused: false,
  countdown: null,
  timeLabel: '00:00',
  cameraOnly: false,
  displaySurface: null, // 'browser' | 'window' | 'monitor' | null
}

const listeners = new Set()
const recorderStatusListeners = new Set()

function notifyListeners() {
  listeners.forEach((listener) => listener())
}

function notifyRecorderStatusListeners() {
  recorderStatusListeners.forEach((listener) => listener())
}

function setRecorderStatusState(updater) {
  const nextPartial =
    typeof updater === 'function' ? updater(recorderStatusState) : updater
  if (!nextPartial || typeof nextPartial !== 'object') return
  recorderStatusState = { ...recorderStatusState, ...nextPartial }
  notifyRecorderStatusListeners()
}

function useRecorderStatus() {
  return useSyncExternalStore(
    (listener) => {
      recorderStatusListeners.add(listener)
      return () => recorderStatusListeners.delete(listener)
    },
    () => recorderStatusState,
    () => recorderStatusState
  )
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
  'enabled',
  'visibleOnPage',
  'autoScrollOnRecord',
  'mirror',
  'readAllMode',
  'collapsed',
  'settingsOpen',
  'textPosition',
  'speechLanguage',
  'currentWordColor',
  'otherWordsColor',
  'backgroundColor',
  'advancedOpen',
  'selectedMicId',
  'selectedCamId',
]

function setStoreState(updater, { persist = true, broadcast = true, immediate = false } = {}) {
  const nextPartial = typeof updater === 'function' ? updater(storeState) : updater
  if (!nextPartial || typeof nextPartial !== 'object') return
  const prevLang = storeState.speechLanguage
  storeState = { ...storeState, ...nextPartial }
  if (storeState.speechLanguage !== prevLang && storeState.voiceTracking) {
    updateVoiceEngineLanguage(storeState.speechLanguage)
  }
  syncElapsedTimer()
  if (persist) {
    const shouldFlushNow =
      immediate || IMMEDIATE_PERSIST_KEYS.some((key) => Object.prototype.hasOwnProperty.call(nextPartial, key))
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
      setStoreState(msg.payload, { persist: false, broadcast: false })
    } else if (msg.type === 'floating-owner') {
      const runtime = getRuntime()
      runtime.externalFloatingTabId = msg.ownerTabId || null
      syncOverlayHost()
      notifyListeners()
    } else if (msg.type === 'playback') {
      if (typeof msg.scrollRatio === 'number' && Number.isFinite(msg.scrollRatio)) {
        sharedScrollRatio = clampNumber(msg.scrollRatio, 0, 1, sharedScrollRatio)
      }
      setStoreState(
        (prev) => ({
          ...(typeof msg.scrolling === 'boolean' ? { scrolling: msg.scrolling } : {}),
          ...(msg.reset ? { resetToken: prev.resetToken + 1 } : {}),
        }),
        { persist: false, broadcast: false }
      )
    } else if (msg.type === 'recorder-status' && msg.status) {
      setRecorderStatusState(msg.status)
      if (msg.reset) sharedScrollRatio = 0
      if (typeof msg.scrolling === 'boolean' || msg.reset) {
        setStoreState(
          (prev) => ({
            ...(typeof msg.scrolling === 'boolean' ? { scrolling: msg.scrolling } : {}),
            ...(msg.reset ? { resetToken: prev.resetToken + 1 } : {}),
          }),
          { persist: false, broadcast: false }
        )
      }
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
  window.addEventListener('popstate', () => {
    syncOverlayHost()
  })
  window.addEventListener(ROUTE_CHANGE_EVENT, () => {
    syncOverlayHost()
  })
  window.addEventListener('pagehide', () => {
    if (persistTimer) flushPersistedState()
    const runtime = getRuntime()
    if (runtime.floatingWindow) broadcastFloatingOwner(null)
  })
}

export function syncTeleprompterForRoute() {
  syncOverlayHost()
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
  resetTeleprompterElapsed()
  setStoreState(
    (prev) => ({
      currentWordIndex: 0,
      wordJumpToken: prev.wordJumpToken + 1,
      resetToken: prev.resetToken + 1,
    }),
    { persist: false }
  )
  broadcastPlaybackState({ reset: true, scrollRatio: 0 })
}

export function setTeleprompterWordIndex(wordIndex, { scrollToWord = true } = {}) {
  const { words } = tokenizeScript(storeState.text)
  const maxIdx = Math.max(0, words.length - 1)
  const clamped = Math.round(clampNumber(wordIndex, 0, maxIdx, 0))
  if (words.length > 1) {
    sharedScrollRatio = clamped / (words.length - 1)
  } else {
    sharedScrollRatio = 0
  }
  setStoreState(
    (prev) => ({
      currentWordIndex: clamped,
      ...(scrollToWord ? { wordJumpToken: prev.wordJumpToken + 1 } : {}),
    }),
    { persist: false, broadcast: false }
  )
}

export function stopVoiceTracking() {
  stopVoiceEngine()
  setStoreState(
    {
      voiceTracking: false,
      voiceStatus: 'ready',
    },
    { persist: false }
  )
}

export function startVoiceTracking() {
  if (!storeState.text.trim()) {
    setStoreState(
      {
        voiceTracking: false,
        voiceStatus: 'error',
        voiceError: 'Add a script first before starting Voice Tracking.',
      },
      { persist: false }
    )
    return false
  }

  setStoreState(
    {
      scrolling: false,
      readAllMode: false,
      voiceTracking: true,
      voiceStatus: 'listening',
      voiceError: '',
      collapsed: false,
    },
    { persist: false }
  )

  const started = startVoiceEngine({
    language: storeState.speechLanguage || 'en-US',
    onWords: (spokenWords) => {
      const { words } = tokenizeScript(storeState.text)
      if (!words.length) return
      const nextIdx = matchSpokenWords(spokenWords, words, storeState.currentWordIndex)
      if (nextIdx !== storeState.currentWordIndex) {
        sharedScrollRatio = words.length > 1 ? nextIdx / (words.length - 1) : 0
        setStoreState(
          (prev) => ({
            currentWordIndex: nextIdx,
            wordJumpToken: prev.wordJumpToken + 1,
          }),
          { persist: false, broadcast: false }
        )
      }
    },
    onStatus: (status) => {
      setStoreState(
        {
          voiceStatus: status,
          ...(status === 'error' || status === 'unsupported' ? { voiceTracking: false } : {}),
        },
        { persist: false }
      )
    },
    onError: (msg) => {
      setStoreState({ voiceError: msg || '' }, { persist: false })
    },
  })

  if (!started) {
    setStoreState({ voiceTracking: false }, { persist: false })
  }
  return started
}

export function toggleVoiceTracking() {
  if (storeState.voiceTracking) {
    stopVoiceTracking()
    return false
  }
  return startVoiceTracking()
}

export function openTeleprompterStudio() {
  setStoreState(
    {
      enabled: true,
      studioOpen: true,
    },
    { immediate: true }
  )
}

export function closeTeleprompterStudio() {
  setStoreState({ studioOpen: false }, { persist: false })
}

export function resetTeleprompterPosition() {
  setStoreState(
    {
      posX: null,
      posY: null,
      boxWidth: DEFAULT_PERSISTED.boxWidth,
      stageHeight: DEFAULT_PERSISTED.stageHeight,
    },
    { immediate: true }
  )
}

export function toggleReadAllMode() {
  const nextReadAll = !storeState.readAllMode
  if (nextReadAll && storeState.voiceTracking) {
    stopVoiceEngine()
  }
  setStoreState(
    {
      readAllMode: nextReadAll,
      ...(nextReadAll
        ? { scrolling: false, voiceTracking: false, voiceStatus: 'ready', collapsed: false }
        : {}),
    },
    { immediate: true }
  )
  return nextReadAll
}

export function toggleTeleprompterScroll() {
  if (storeState.voiceTracking) {
    stopVoiceEngine()
  }
  let nextScrollingState = false
  setStoreState(
    (prev) => {
      const nextScrolling = !prev.scrolling
      nextScrollingState = nextScrolling
      return {
        scrolling: nextScrolling,
        ...(nextScrolling ? { readAllMode: false } : {}),
        voiceTracking: false,
        voiceStatus: 'ready',
        speed: nextScrolling && prev.speed <= 0 ? DEFAULT_PERSISTED.speed : prev.speed,
        collapsed: nextScrolling ? false : prev.collapsed,
      }
    },
    { persist: true, immediate: true }
  )
  broadcastPlaybackState({ scrolling: nextScrollingState, scrollRatio: sharedScrollRatio })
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
    setRecorderStatusState({ cameraOnly, displaySurface })
    setStoreState(
      (prev) => ({
        suppressedForCapture: !cameraOnly && prev.floatingMode === 'none',
      }),
      { persist: false }
    )
    broadcastRecorderStatus(recorderStatusState)
  } else if (event === 'countdown') {
    const cameraOnly =
      typeof payload.cameraOnly === 'boolean'
        ? payload.cameraOnly
        : recorderStatusState.cameraOnly
    const shouldResetAtEnd = payload.count === 5 && sharedScrollRatio >= 0.98
    if (shouldResetAtEnd) sharedScrollRatio = 0
    setRecorderStatusState((prev) => ({
      recording: false,
      paused: false,
      countdown: payload.count ?? null,
      timeLabel: '00:00',
      cameraOnly,
      displaySurface: payload.displaySurface ?? prev.displaySurface,
    }))
    setStoreState(
      (prev) => ({
        scrolling: false,
        suppressedForCapture: !cameraOnly && prev.floatingMode === 'none',
        resetToken: shouldResetAtEnd ? prev.resetToken + 1 : prev.resetToken,
      }),
      { persist: false }
    )
    broadcastRecorderStatus(recorderStatusState, { scrolling: false, reset: shouldResetAtEnd })
  } else if (event === 'start') {
    setRecorderStatusState({
      recording: true,
      paused: false,
      countdown: null,
      timeLabel: payload.timeLabel || '00:00',
    })
    let nextScrolling = false
    setStoreState(
      (prev) => {
        nextScrolling = prev.enabled && prev.autoScrollOnRecord && prev.speed > 0
        return {
          scrolling: nextScrolling,
          suppressedForCapture: !recorderStatusState.cameraOnly && prev.floatingMode === 'none',
        }
      },
      { persist: false }
    )
    broadcastRecorderStatus(recorderStatusState, { scrolling: nextScrolling })
  } else if (event === 'tick') {
    if (!storeState.enabled) return
    setRecorderStatusState((prev) => ({
      recording: true,
      paused: false,
      countdown: null,
      timeLabel: payload.timeLabel || prev.timeLabel,
    }))
    broadcastRecorderStatus(recorderStatusState)
  } else if (event === 'pause') {
    setRecorderStatusState((prev) => ({
      recording: true,
      paused: true,
      timeLabel: payload.timeLabel || prev.timeLabel,
    }))
    setStoreState({ scrolling: false }, { persist: false })
    broadcastRecorderStatus(recorderStatusState, { scrolling: false })
  } else if (event === 'resume') {
    setRecorderStatusState((prev) => ({
      recording: true,
      paused: false,
      timeLabel: payload.timeLabel || prev.timeLabel,
    }))
    let nextScrolling = false
    setStoreState(
      (prev) => {
        nextScrolling = prev.enabled && prev.autoScrollOnRecord && prev.speed > 0
        return { scrolling: nextScrolling }
      },
      { persist: false }
    )
    broadcastRecorderStatus(recorderStatusState, { scrolling: nextScrolling })
  } else if (event === 'stop') {
    setRecorderStatusState({
      recording: false,
      paused: false,
      countdown: null,
      timeLabel: '00:00',
      cameraOnly: false,
      displaySurface: null,
    })
    setStoreState({ scrolling: false, suppressedForCapture: false }, { persist: false })
    broadcastRecorderStatus(recorderStatusState, { scrolling: false })
  } else if (event === 'idle') {
    const wasActiveRecording =
      recorderStatusState.recording || recorderStatusState.countdown !== null
    setRecorderStatusState({
      recording: false,
      paused: false,
      countdown: null,
      timeLabel: '00:00',
      cameraOnly: false,
      displaySurface: null,
    })
    setStoreState(
      (prev) => ({
        scrolling: wasActiveRecording ? false : prev.scrolling,
        suppressedForCapture: false,
      }),
      { persist: false }
    )
    if (wasActiveRecording) {
      broadcastRecorderStatus(recorderStatusState, { scrolling: false })
    }
  }
}

// GPU-accelerated translate3d engine styles: zero backdrop-filter blur overhead,
// zero scrollTop pixel-stepping, isolated paint containment.
const TELEPROMPTER_OVERLAY_CSS = `
.imgmojo-tp-shell {
  position: fixed;
  top: 10px;
  left: 50%;
  z-index: 2147483647;
  width: min(740px, calc(100vw - 24px));
  border-radius: 14px;
  border: 1px solid rgba(245, 166, 35, 0.32);
  background: var(--tp-bg, #09090b);
  color: #f8fafc;
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.65);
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
  box-shadow: 0 20px 52px rgba(245, 166, 35, 0.28), 0 0 0 1.5px rgba(245, 166, 35, 0.78);
}

.imgmojo-tp-shell.imgmojo-tp-window {
  position: relative;
  top: auto !important;
  left: auto !important;
  transform: none !important;
  width: 100% !important;
  height: 100% !important;
  border-radius: 0;
  border: 0;
  display: flex;
  flex-direction: column;
  background: var(--tp-bg, #09090b);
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
  gap: 6px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.045);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-wrap: wrap;
  cursor: grab;
  touch-action: none;
}

.imgmojo-tp-bar:active {
  cursor: grabbing;
}

.imgmojo-tp-pip .imgmojo-tp-bar {
  cursor: default;
}

.imgmojo-tp-popup .imgmojo-tp-bar {
  cursor: grab;
}

.imgmojo-tp-popup .imgmojo-tp-bar:active {
  cursor: grabbing;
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
  color: rgba(245, 166, 35, 0.85);
  flex-shrink: 0;
}

.imgmojo-tp-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  background: rgba(255, 255, 255, 0.07);
  color: #e4e4e7;
  border: 1px solid rgba(255, 255, 255, 0.14);
  white-space: nowrap;
}

.imgmojo-tp-badge.listening {
  background: rgba(245, 166, 35, 0.22);
  color: #fde68a;
  border-color: rgba(245, 166, 35, 0.58);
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
  background: #a1a1aa;
}

.imgmojo-tp-badge.listening .imgmojo-tp-dot {
  background: #f5a623;
  animation: imgmojoTpPulse 1s infinite;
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
  background: rgba(245, 166, 35, 0.24);
  border-color: rgba(245, 166, 35, 0.72);
  color: #fde68a;
}

.imgmojo-tp-btn.primary {
  background: linear-gradient(135deg, #f5a623, #d97706);
  border-color: rgba(253, 224, 71, 0.45);
  color: #09090b;
  font-weight: 750;
}

.imgmojo-tp-btn.primary:hover {
  filter: brightness(1.08);
}

.imgmojo-tp-btn.voice-live {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  border-color: rgba(252, 165, 165, 0.65);
  color: #ffffff;
  font-weight: 750;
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
  width: 56px;
  height: 4px;
  margin: 0;
  accent-color: #f5a623;
  cursor: pointer;
}

.imgmojo-tp-speed-input {
  width: 38px;
  height: 21px;
  padding: 0 4px;
  border: 1px solid rgba(245, 166, 35, 0.35);
  border-radius: 5px;
  background: rgba(9, 9, 11, 0.92);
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
  border-color: #f5a623;
  box-shadow: 0 0 0 2px rgba(245, 166, 35, 0.32);
}

.imgmojo-tp-drawer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 7px 11px;
  background: rgba(18, 18, 22, 0.96);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 11px;
  color: #cbd5e1;
}

.imgmojo-tp-drawer-group {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.imgmojo-tp-drawer-group input[type="range"] {
  width: 64px;
  height: 4px;
  margin: 0;
  accent-color: #f5a623;
  cursor: pointer;
}

.imgmojo-tp-drawer-group strong {
  color: #f5a623;
  font-variant-numeric: tabular-nums;
  min-width: 28px;
}

.imgmojo-tp-select {
  height: 23px;
  padding: 0 6px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: #141418;
  color: #f4f4f5;
  font-size: 11px;
  font-weight: 600;
  outline: none;
  cursor: pointer;
}

.imgmojo-tp-color-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  color: #d4d4d8;
}

.imgmojo-tp-color-chip input[type="color"] {
  width: 22px;
  height: 20px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 5px;
  background: transparent;
  cursor: pointer;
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
  background: rgba(255, 255, 255, 0.05);
  color: #e4e4e7;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
}

.imgmojo-tp-preset:hover {
  background: rgba(245, 166, 35, 0.22);
  border-color: rgba(245, 166, 35, 0.45);
}

.imgmojo-tp-preset.active {
  background: rgba(245, 166, 35, 0.28);
  border-color: rgba(245, 166, 35, 0.85);
  color: #fde68a;
}

.imgmojo-tp-scrubber-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.025);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.imgmojo-tp-scrubber {
  flex: 1;
  height: 4px;
  margin: 0;
  accent-color: #f5a623;
  cursor: pointer;
}

.imgmojo-tp-pct {
  font-size: 10.5px;
  font-weight: 700;
  color: #f5a623;
  min-width: 32px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.imgmojo-tp-stat-chips {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #71717a;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.imgmojo-tp-stat-chips strong {
  color: #e4e4e7;
  margin-left: 3px;
}

.imgmojo-tp-voice-err {
  padding: 4px 12px;
  background: rgba(239, 68, 68, 0.16);
  border-bottom: 1px solid rgba(248, 113, 113, 0.35);
  color: #fecaca;
  font-size: 11px;
  font-weight: 600;
}

.imgmojo-tp-stage {
  position: relative;
  height: 192px;
  overflow: hidden;
  contain: strict;
  background: var(--tp-bg, #09090b);
}

.imgmojo-tp-stage.is-scrollable {
  contain: layout style;
}

.imgmojo-tp-window .imgmojo-tp-stage {
  flex: 1;
  height: auto !important;
  min-height: 0;
}

.imgmojo-tp-viewport {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  touch-action: none;
}

.imgmojo-tp-track {
  padding: 28px 24px 0 24px;
  transform: translate3d(0, 0, 0);
  will-change: transform;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

.imgmojo-tp-rail {
  position: absolute;
  top: 8px;
  right: 5px;
  bottom: 8px;
  width: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  z-index: 4;
  pointer-events: none;
}

.imgmojo-tp-thumb {
  width: 100%;
  height: 28px;
  border-radius: 999px;
  background: rgba(245, 166, 35, 0.72);
  transform: translate3d(0, 0, 0);
  will-change: transform;
}

.imgmojo-tp-hover-pill {
  position: absolute;
  top: 8px;
  right: 16px;
  z-index: 5;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(24, 18, 8, 0.94);
  border: 1px solid rgba(245, 166, 35, 0.58);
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
  height: 1px;
  background: linear-gradient(
    90deg,
    rgba(245, 166, 35, 0.08) 0%,
    rgba(245, 166, 35, 0.55) 50%,
    rgba(245, 166, 35, 0.08) 100%
  );
  pointer-events: none;
  z-index: 3;
}

.imgmojo-tp-eyeline::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 12px;
  height: 12px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  border: 1.5px solid #f5a623;
  background: radial-gradient(circle, #f5a623 0%, #f5a623 26%, transparent 32%);
  box-shadow: 0 0 10px rgba(245, 166, 35, 0.5);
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
  background: linear-gradient(180deg, var(--tp-bg, #09090b), transparent);
}

.imgmojo-tp-fade-bottom {
  bottom: 0;
  background: linear-gradient(0deg, var(--tp-bg, #09090b), transparent);
}

.imgmojo-tp-text-wrap {
  display: flex;
  width: 100%;
}

.imgmojo-tp-text-wrap.pos-left {
  justify-content: flex-start;
}

.imgmojo-tp-text-wrap.pos-center {
  justify-content: center;
}

.imgmojo-tp-text-wrap.pos-right {
  justify-content: flex-end;
}

.imgmojo-tp-text {
  margin: 0;
  color: var(--tp-other-color, #ffffff);
  font-weight: 500;
  line-height: 1.55;
  letter-spacing: 0.01em;
  white-space: pre-wrap;
  word-break: break-word;
  text-align: left;
  user-select: text;
}

.imgmojo-tp-text.mirrored {
  transform: scaleX(-1);
}

.imgmojo-tp-word {
  cursor: pointer;
  border-radius: 4px;
  transition: color 0.14s ease, opacity 0.16s ease;
}

.imgmojo-tp-word:hover {
  text-decoration: underline;
  text-decoration-color: rgba(245, 166, 35, 0.65);
}

.imgmojo-tp-word.is-current {
  color: var(--tp-current-color, #f5a623);
  font-weight: 700;
  opacity: 1;
}

.imgmojo-tp-word.is-upcoming {
  color: var(--tp-other-color, #ffffff);
  opacity: 1;
}

.imgmojo-tp-word.is-dim {
  color: var(--tp-other-color, #ffffff);
  opacity: 0.28;
}

.imgmojo-tp-spacer {
  height: 140px;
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
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  padding: 12px 16px;
  border: 0;
  outline: none;
  resize: none;
  overflow-y: auto !important;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
  user-select: text !important;
  -webkit-user-select: text !important;
  background: #111115;
  color: #f8fafc;
  font-family: inherit;
  font-size: 15px;
  line-height: 1.55;
  scrollbar-width: thin;
  scrollbar-color: rgba(245, 166, 35, 0.72) rgba(255, 255, 255, 0.06);
}

.imgmojo-tp-inline-editor::-webkit-scrollbar,
.imgmojo-tp-read-all-scroll::-webkit-scrollbar {
  width: 9px;
}

.imgmojo-tp-inline-editor::-webkit-scrollbar-track,
.imgmojo-tp-read-all-scroll::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

.imgmojo-tp-inline-editor::-webkit-scrollbar-thumb,
.imgmojo-tp-read-all-scroll::-webkit-scrollbar-thumb {
  background: rgba(245, 166, 35, 0.65);
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: content-box;
}

.imgmojo-tp-inline-editor::-webkit-scrollbar-thumb:hover,
.imgmojo-tp-read-all-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(245, 166, 35, 0.92);
  border: 2px solid transparent;
  background-clip: content-box;
}

.imgmojo-tp-read-all-scroll {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
  padding: 16px 24px 28px;
  user-select: text;
  -webkit-user-select: text;
  scrollbar-width: thin;
  scrollbar-color: rgba(245, 166, 35, 0.72) rgba(255, 255, 255, 0.06);
}

.imgmojo-tp-read-all-text {
  margin: 0;
  color: var(--tp-other-color, #ffffff);
  font-weight: 500;
  line-height: 1.6;
  letter-spacing: 0.01em;
  white-space: pre-wrap;
  word-break: break-word;
  text-align: left;
  user-select: text;
  opacity: 1;
}

.imgmojo-tp-read-all-text.mirrored {
  transform: scaleX(-1);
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

// Isolated status badge so 1-second recording ticks NEVER re-render TeleprompterDisplay
const TeleprompterStatusBadge = memo(function TeleprompterStatusBadge({
  mode,
  isHoverPaused,
  pausedMidScript,
  voiceTracking,
  readAllMode,
}) {
  const recorderStatus = useRecorderStatus()
  let className = ''
  let label = mode === 'pip' ? 'All Tabs' : mode === 'popup' ? 'Floating' : 'Ready'

  if (recorderStatus.countdown !== null) {
    className = 'countdown'
    label = `Starting ${recorderStatus.countdown}s`
  } else if (recorderStatus.recording && recorderStatus.paused) {
    className = 'paused'
    label = `Paused · ${recorderStatus.timeLabel}`
  } else if (recorderStatus.recording) {
    className = 'rec'
    label = `REC · ${recorderStatus.timeLabel}`
  } else if (voiceTracking) {
    className = 'listening'
    label = 'Voice Live'
  } else if (readAllMode) {
    className = 'listening'
    label = 'Read All'
  } else if (isHoverPaused) {
    className = 'hover-hold'
    label = 'Hover Hold'
  } else if (pausedMidScript) {
    className = 'paused'
    label = 'Paused'
  }

  return (
    <span className={`imgmojo-tp-badge ${className}`}>
      <span className="imgmojo-tp-dot" />
      {label}
    </span>
  )
})

const TeleprompterElapsedChips = memo(function TeleprompterElapsedChips({
  totalWords,
  currentWordIndex,
}) {
  const elapsed = useTeleprompterElapsed()
  const estTotalSec = totalWords > 0 ? Math.max(1, Math.round((totalWords / 145) * 60)) : 0
  const remainingWords = Math.max(0, totalWords - currentWordIndex)
  const remainingSec =
    totalWords > 0 ? Math.max(0, Math.round((remainingWords / 145) * 60)) : 0

  return (
    <span className="imgmojo-tp-stat-chips">
      <span>
        EST<strong>{estTotalSec > 0 ? formatDurationMMSS(estTotalSec) : '--:--'}</strong>
      </span>
      <span>
        ELAPSED<strong>{formatDurationMMSS(elapsed)}</strong>
      </span>
      <span>
        REM<strong>{estTotalSec > 0 ? formatDurationMMSS(remainingSec) : '--:--'}</strong>
      </span>
    </span>
  )
})

const TeleprompterScriptBody = memo(function TeleprompterScriptBody({
  text,
  fontSize,
  textWidth,
  textPosition,
  upcomingWords,
  currentWordIndex,
  mirror,
  spacerHeight,
  onSelectWord,
}) {
  const { tokens } = useMemo(() => tokenizeScript(text), [text])

  if (!text.trim()) {
    return (
      <p className="imgmojo-tp-empty">
        Add your topic script in the Recorder Teleprompter settings (or click Edit / Studio above) to display it here.
      </p>
    )
  }

  const clampedWidth = clampNumber(textWidth, 25, 100, 55)
  const posClass =
    textPosition === 'left'
      ? 'pos-left'
      : textPosition === 'right'
      ? 'pos-right'
      : 'pos-center'

  return (
    <>
      <div className={`imgmojo-tp-text-wrap ${posClass}`}>
        <p
          className={`imgmojo-tp-text ${mirror ? 'mirrored' : ''}`}
          style={{
            fontSize: `${fontSize}px`,
            width: `min(100%, max(260px, ${clampedWidth}%))`,
          }}
        >
          {tokens.map((tok, idx) => {
            if (tok.type === 'space') {
              return <span key={idx}>{tok.raw}</span>
            }
            let cls = 'imgmojo-tp-word is-dim'
            if (tok.wordIndex === currentWordIndex) {
              cls = 'imgmojo-tp-word is-current'
            } else if (
              tok.wordIndex > currentWordIndex &&
              tok.wordIndex <= currentWordIndex + upcomingWords
            ) {
              cls = 'imgmojo-tp-word is-upcoming'
            }
            return (
              <span
                key={idx}
                data-word-idx={tok.wordIndex}
                className={cls}
                onClick={(event) => {
                  event.stopPropagation()
                  onSelectWord?.(tok.wordIndex)
                }}
              >
                {tok.raw}
              </span>
            )
          })}
        </p>
      </div>
      <div className="imgmojo-tp-spacer" style={{ height: `${spacerHeight}px` }} aria-hidden="true" />
    </>
  )
})

function TeleprompterDisplay({ mode = 'overlay', hostWindow }) {
  const state = useTeleprompterState()
  const [editing, setEditing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [hoveringText, setHoveringText] = useState(false)
  const [speedDraft, setSpeedDraft] = useState(String(state.speed))
  const [pausedMidScript, setPausedMidScript] = useState(
    () => !state.scrolling && sharedScrollRatio > 0.005 && sharedScrollRatio < 0.995
  )

  const shellRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const stageElRef = useRef(null)
  const scrubberRef = useRef(null)
  const pctLabelRef = useRef(null)
  const railRef = useRef(null)
  const thumbRef = useRef(null)

  // Hot-loop refs: true GPU translate3d sub-pixel positioning (0 reflows, 0 scroll events, 0 React re-renders)
  const posRef = useRef(0)
  const maxOffsetRef = useRef(0)
  const railTravelRef = useRef(0)
  const lastDisplayedPctRef = useRef(-1)
  const hoveringTextRef = useRef(false)
  const activePointerCleanupRef = useRef(null)
  const touchStartYRef = useRef(null)
  const speedRef = useRef(state.speed)
  speedRef.current = state.speed
  const scrollingRef = useRef(state.scrolling)
  scrollingRef.current = state.scrolling

  const {
    text,
    fontSize,
    textWidth,
    speed,
    upcomingWords,
    textPosition,
    speechLanguage,
    currentWordColor,
    otherWordsColor,
    backgroundColor,
    opacity,
    mirror,
    readAllMode,
    autoScrollOnRecord,
    settingsOpen,
    scrolling,
    voiceTracking,
    voiceError,
    currentWordIndex,
    wordJumpToken,
    collapsed,
    resetToken,
    posX,
    posY,
    boxWidth,
    stageHeight,
  } = state

  const totalWords = useMemo(() => tokenizeScript(text).words.length, [text])
  const lastWordSyncTsRef = useRef(0)
  const isWindowMode = mode === 'pip' || mode === 'popup'

  // Apply GPU translate3d position & sync scrubber/rail thumb directly via DOM refs
  const applyPositionDOM = (nextPos, maxOffset) => {
    const clamped = maxOffset > 0 ? clampNumber(nextPos, 0, maxOffset, 0) : 0
    posRef.current = clamped

    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(0, ${(-clamped).toFixed(2)}px, 0)`
    }

    const ratio = maxOffset > 0 ? clamped / maxOffset : 0
    sharedScrollRatio = ratio

    if (thumbRef.current && railTravelRef.current > 0) {
      const thumbY = ratio * railTravelRef.current
      thumbRef.current.style.transform = `translate3d(0, ${thumbY.toFixed(1)}px, 0)`
    }

    const pct = Math.round(ratio * 100)
    if (pct !== lastDisplayedPctRef.current) {
      lastDisplayedPctRef.current = pct
      if (scrubberRef.current) scrubberRef.current.value = String(pct)
      if (pctLabelRef.current) pctLabelRef.current.textContent = `${pct}%`
    }
  }

  const measureGeometry = () => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) {
      maxOffsetRef.current = 0
      railTravelRef.current = 0
      return 0
    }
    const viewportH = viewport.clientHeight
    const trackH = track.scrollHeight
    const nextMax = Math.max(0, trackH - viewportH)
    maxOffsetRef.current = nextMax

    if (railRef.current && thumbRef.current) {
      const railH = railRef.current.clientHeight
      const thumbH =
        trackH > 0 ? clampNumber(Math.round((viewportH / trackH) * railH), 22, Math.max(22, railH)) : railH
      thumbRef.current.style.height = `${thumbH}px`
      railTravelRef.current = Math.max(0, railH - thumbH)
    }

    return nextMax
  }

  // Cleanup any in-flight drag/resize listeners on unmount
  useEffect(() => {
    return () => {
      if (activePointerCleanupRef.current) {
        activePointerCleanupRef.current()
        activePointerCleanupRef.current = null
      }
    }
  }, [])

  // Keep editable speed box synced with store speed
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

  // Measure geometry synchronously & via ResizeObserver whenever content/size changes
  useLayoutEffect(() => {
    if (editing || readAllMode || (!isWindowMode && collapsed)) return
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) return

    const syncLayout = () => {
      const nextMax = measureGeometry()
      const target = clampNumber(sharedScrollRatio * nextMax, 0, nextMax, 0)
      lastDisplayedPctRef.current = -1
      applyPositionDOM(target, nextMax)
    }

    syncLayout()

    const win = hostWindow || window
    const RO = win.ResizeObserver || window.ResizeObserver
    let observer = null
    if (typeof RO === 'function') {
      observer = new RO(() => {
        const prevMax = maxOffsetRef.current
        const nextMax = measureGeometry()
        if (nextMax !== prevMax) {
          const target = scrollingRef.current
            ? clampNumber(posRef.current, 0, nextMax, 0)
            : clampNumber(sharedScrollRatio * nextMax, 0, nextMax, 0)
          applyPositionDOM(target, nextMax)
        }
      })
      observer.observe(viewport)
      observer.observe(track)
    }

    let cancelled = false
    if (win.document?.fonts?.ready) {
      void win.document.fonts.ready.then(() => {
        if (!cancelled) syncLayout()
      })
    }

    return () => {
      cancelled = true
      if (observer) observer.disconnect()
    }
  }, [mode, editing, readAllMode, collapsed, text, fontSize, textWidth, textPosition, stageHeight, boxWidth, hostWindow, isWindowMode])

  // Bulletproof hover-leave safety: clear hover-hold if pointer leaves document or window blurs
  useEffect(() => {
    const win = hostWindow || window
    const doc = win.document
    const clearHover = () => {
      if (hoveringTextRef.current) {
        hoveringTextRef.current = false
        setHoveringText(false)
      }
    }
    win.addEventListener('blur', clearHover)
    doc?.addEventListener('mouseleave', clearHover)
    doc?.addEventListener('visibilitychange', clearHover)
    return () => {
      win.removeEventListener('blur', clearHover)
      doc?.removeEventListener('mouseleave', clearHover)
      doc?.removeEventListener('visibilitychange', clearHover)
    }
  }, [hostWindow])

  // Non-passive wheel listener on viewport for silky manual scrolling without scrolling background page
  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport || editing || readAllMode || (!isWindowMode && collapsed)) return
    const onWheel = (event) => {
      event.preventDefault()
      const maxOffset = maxOffsetRef.current || measureGeometry()
      if (maxOffset <= 0) return
      const delta =
        event.deltaMode === 1
          ? event.deltaY * 28
          : event.deltaMode === 2
          ? event.deltaY * viewport.clientHeight
          : event.deltaY
      applyPositionDOM(posRef.current + delta, maxOffset)
      if (!scrollingRef.current) {
        setPausedMidScript(sharedScrollRatio > 0.005 && sharedScrollRatio < 0.995)
      }
    }
    viewport.addEventListener('wheel', onWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', onWheel)
  }, [editing, readAllMode, collapsed, isWindowMode])

  // Sync Play / Resume state cleanly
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
    sharedScrollRatio = 0
    setPausedMidScript(false)
    lastDisplayedPctRef.current = -1
    applyPositionDOM(0, measureGeometry())
  }, [resetToken])

  // Smoothly glide the active word onto the golden crosshair eyeline on Voice Tracking or click-to-jump
  useEffect(() => {
    if (editing || (!isWindowMode && collapsed) || wordJumpToken === 0) return
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track) return
    const wordEl = track.querySelector(`[data-word-idx="${currentWordIndex}"]`)
    if (!wordEl) return
    const maxOffset = measureGeometry()
    if (maxOffset <= 0) return
    const eyelineY = viewport.clientHeight * 0.28
    const targetOffset = clampNumber(
      wordEl.offsetTop - eyelineY + wordEl.offsetHeight * 0.4,
      0,
      maxOffset,
      0
    )

    const win = hostWindow || window
    let rafId = 0
    let active = true
    const animate = () => {
      if (!active) return
      const diff = targetOffset - posRef.current
      if (Math.abs(diff) <= 0.6) {
        applyPositionDOM(targetOffset, maxOffset)
        return
      }
      applyPositionDOM(posRef.current + diff * 0.2, maxOffset)
      if (typeof win.requestAnimationFrame === 'function') {
        rafId = win.requestAnimationFrame(animate)
      }
    }
    if (typeof win.requestAnimationFrame === 'function') {
      rafId = win.requestAnimationFrame(animate)
    } else {
      applyPositionDOM(targetOffset, maxOffset)
    }
    return () => {
      active = false
      if (rafId && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(rafId)
      }
    }
  }, [wordJumpToken, currentWordIndex, editing, collapsed, isWindowMode, hostWindow])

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

  // Silky 60/120/144fps GPU translate3d playback engine with microsecond win.performance clock
  useEffect(() => {
    if (!scrolling || editing || (!isWindowMode && collapsed)) return

    const initialMax = measureGeometry()
    if (initialMax > 2 && posRef.current >= initialMax - 2) {
      sharedScrollRatio = 0
      lastDisplayedPctRef.current = -1
      applyPositionDOM(0, initialMax)
    }

    const win = hostWindow || window
    const getNow = () =>
      typeof win.performance?.now === 'function' ? win.performance.now() : Date.now()

    let rafId = 0
    let watchdogId = 0
    let active = true
    let lastTs = getNow()
    let lastRafTs = lastTs

    const step = (now) => {
      if (!active) return

      if (hoveringTextRef.current) {
        lastTs = now
        return
      }

      // Clamp dt to 50ms max so brief GC/focus pauses never cause a sudden jump
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000))
      lastTs = now
      if (dt <= 0) return

      const currentSpeed = speedRef.current
      if (currentSpeed <= 0) return

      const maxOffset = maxOffsetRef.current
      if (maxOffset <= 1) return

      const pxPerSec = 6 + currentSpeed * 2.14
      const nextPos = posRef.current + pxPerSec * dt

      if (nextPos >= maxOffset - 0.25) {
        const confirmedMax = measureGeometry()
        if (nextPos >= confirmedMax - 0.25) {
          applyPositionDOM(confirmedMax, confirmedMax)
          updateTeleprompter({ scrolling: false }, { persist: false })
          return
        }
        applyPositionDOM(nextPos, confirmedMax)
        return
      }

      applyPositionDOM(nextPos, maxOffset)

      // Keep golden word spotlight synced smoothly during manual auto-scroll (throttled)
      if (totalWords > 1 && now - lastWordSyncTsRef.current >= 140) {
        lastWordSyncTsRef.current = now
        const approxWord = Math.round((nextPos / maxOffset) * (totalWords - 1))
        if (approxWord !== storeState.currentWordIndex) {
          setStoreState({ currentWordIndex: approxWord }, { persist: false, broadcast: false })
        }
      }
    }

    const loop = (rafTs) => {
      if (!active) return
      const now = typeof rafTs === 'number' && Number.isFinite(rafTs) ? rafTs : getNow()
      lastRafTs = now
      step(now)
      if (active && typeof win.requestAnimationFrame === 'function') {
        rafId = win.requestAnimationFrame(loop)
      }
    }

    if (typeof win.requestAnimationFrame === 'function') {
      rafId = win.requestAnimationFrame(loop)
    }

    // Background fallback only runs if rAF has stalled > 100ms (e.g. minimized/occluded tab)
    if (typeof win.setInterval === 'function') {
      watchdogId = win.setInterval(() => {
        if (!active) return
        const now = getNow()
        if (now - lastRafTs >= 100) {
          step(now)
        }
      }, 64)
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

  const jumpScrollBy = (deltaPx) => {
    const maxOffset = measureGeometry()
    if (maxOffset <= 0) return
    applyPositionDOM(posRef.current + deltaPx, maxOffset)
    if (!scrolling) {
      setPausedMidScript(sharedScrollRatio > 0.005 && sharedScrollRatio < 0.995)
    }
  }

  const handleScrub = (event) => {
    const pct = clampNumber(Number(event.target.value), 0, 100, 0)
    const maxOffset = measureGeometry()
    lastDisplayedPctRef.current = pct
    if (pctLabelRef.current) pctLabelRef.current.textContent = `${pct}%`
    applyPositionDOM((pct / 100) * maxOffset, maxOffset)
    if (totalWords > 1) {
      const approxWord = Math.round((pct / 100) * (totalWords - 1))
      setStoreState({ currentWordIndex: approxWord }, { persist: false, broadcast: false })
    }
    if (!scrolling) {
      setPausedMidScript(pct > 0 && pct < 100)
    }
  }

  const handleKeyDown = (event) => {
    const tag = event.target?.tagName
    if (tag === 'TEXTAREA' || tag === 'INPUT') return
    if (event.code === 'Space') {
      event.preventDefault()
      hoveringTextRef.current = false
      setHoveringText(false)
      toggleTeleprompterScroll()
    } else if (event.key === 'r' || event.key === 'R') {
      resetTeleprompterScroll()
    } else if (event.key === 'v' || event.key === 'V') {
      event.preventDefault()
      toggleVoiceTracking()
    } else if (event.key === 'm' || event.key === 'M') {
      event.preventDefault()
      updateTeleprompter({ mirror: !mirror })
    } else if (event.key === 'l' || event.key === 'L') {
      event.preventDefault()
      toggleReadAllMode()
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
      latestHeight = clampNumber(startHeight + (moveEvent.clientY - startY), 96, 480, 176)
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
  const themeVars = {
    '--tp-opacity': opacity,
    '--tp-bg': backgroundColor || '#09090b',
    '--tp-current-color': currentWordColor || '#f5a623',
    '--tp-other-color': otherWordsColor || '#ffffff',
  }
  const shellStyle = isWindowMode
    ? themeVars
    : {
        ...themeVars,
        width: collapsed ? undefined : `min(${boxWidth}px, calc(100vw - 24px))`,
        left: posX !== null ? `${posX}px` : '50%',
        top: posY !== null ? `${posY}px` : '10px',
        transform: posX !== null ? 'none' : 'translateX(-50%)',
      }

  const stepPixels = Math.max(60, Math.round(fontSize * 3))
  const playButtonLabel = scrolling ? 'Pause' : pausedMidScript ? 'Resume' : 'Play'
  const initialPct = Math.round(sharedScrollRatio * 100)
  const spacerHeight = Math.max(120, Math.round(stageHeight * 0.78))

  return (
    <div
      ref={shellRef}
      className={`imgmojo-tp-shell ${isWindowMode ? 'imgmojo-tp-window' : ''} ${
        mode === 'pip' ? 'imgmojo-tp-pip' : mode === 'popup' ? 'imgmojo-tp-popup' : ''
      } ${!isWindowMode && collapsed ? 'imgmojo-tp-collapsed' : ''} ${
        dragging ? 'imgmojo-tp-dragging' : ''
      }`}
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
          mode === 'pip'
            ? 'Drag the top window title bar to move anywhere on your screen'
            : mode === 'popup'
            ? 'Drag this bar or the window title bar to move anywhere on your screen'
            : 'Drag to move anywhere · Double-click to collapse'
        }
      >
        <div className="imgmojo-tp-left">
          <span className="imgmojo-tp-grip" aria-hidden="true">
            <GripVertical size={14} />
          </span>
          <TeleprompterStatusBadge
            mode={mode}
            isHoverPaused={isHoverPaused}
            pausedMidScript={pausedMidScript}
            voiceTracking={voiceTracking}
            readAllMode={readAllMode}
          />
        </div>

        <div className="imgmojo-tp-controls">
          <button
            type="button"
            className={`imgmojo-tp-btn ${voiceTracking ? 'voice-live' : 'primary'}`}
            onClick={() => {
              setEditing(false)
              toggleVoiceTracking()
            }}
            title={
              voiceTracking
                ? 'Stop Voice Tracking (V)'
                : 'Start Voice Tracking — auto-scrolls as you speak (V)'
            }
          >
            {voiceTracking ? <MicOff size={13} /> : <Mic size={13} />}
            <span>{voiceTracking ? 'Stop Voice' : 'Voice'}</span>
          </button>

          <button
            type="button"
            className={`imgmojo-tp-btn ${readAllMode && !editing ? 'active' : ''}`}
            onClick={() => {
              setEditing(false)
              toggleReadAllMode()
            }}
            title={
              readAllMode
                ? 'Return to Teleprompter running mode (L)'
                : 'Read entire script freely with scrollbar without running the text (L)'
            }
          >
            <BookOpen size={13} />
            <span>Read All</span>
          </button>

          <button
            type="button"
            className={`imgmojo-tp-btn ${scrolling ? 'active' : ''}`}
            onClick={() => {
              setEditing(false)
              hoveringTextRef.current = false
              setHoveringText(false)
              toggleTeleprompterScroll()
            }}
            title={
              scrolling
                ? 'Pause teleprompter right here (Space)'
                : pausedMidScript
                ? 'Resume from where you stopped (Space)'
                : 'Start manual auto-scroll (Space)'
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
            className={`imgmojo-tp-btn ${settingsOpen ? 'active' : ''}`}
            onClick={() => updateTeleprompter({ settingsOpen: !settingsOpen, collapsed: false })}
            title="Teleprompter settings (speed presets, size, opacity, mirror)"
          >
            <Sliders size={13} />
          </button>

          <button
            type="button"
            className="imgmojo-tp-btn"
            onClick={() => {
              openTeleprompterStudio()
              try {
                window.focus()
              } catch {
                // Ignore
              }
            }}
            title="Open Full Pro Teleprompter Studio (advanced display, colors, camera, fullscreen)"
          >
            <Maximize2 size={13} />
            <span>Studio</span>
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
              {mode === 'pip' ? (
                <button
                  type="button"
                  className="imgmojo-tp-btn"
                  onClick={() =>
                    void openFloatingTeleprompter({
                      forceSeparateWindow: true,
                      openerWindow: hostWindow,
                    })
                  }
                  title="Pop Teleprompter out into its own separate movable window"
                >
                  <ExternalLink size={13} />
                  <span>Separate</span>
                </button>
              ) : (
                supportsStudioDocumentPiP() && (
                  <button
                    type="button"
                    className="imgmojo-tp-btn primary"
                    onClick={() => void openFloatingTeleprompter({ forceSeparateWindow: false })}
                    title="Snap back into Always-on-Top window visible over all tabs"
                  >
                    <ExternalLink size={13} />
                    <span>All Tabs</span>
                  </button>
                )
              )}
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

      {(isWindowMode || !collapsed) && settingsOpen && (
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
              max={64}
              step={1}
              value={fontSize}
              onChange={(event) =>
                updateTeleprompter({ fontSize: clampNumber(event.target.value, 16, 64, fontSize) })
              }
            />
            <strong>{fontSize}px</strong>
          </label>

          <label className="imgmojo-tp-drawer-group">
            <span>Width</span>
            <input
              type="range"
              min={25}
              max={100}
              step={5}
              value={textWidth}
              onChange={(event) =>
                updateTeleprompter({ textWidth: clampNumber(event.target.value, 25, 100, textWidth) })
              }
            />
            <strong>{textWidth}%</strong>
          </label>

          <label className="imgmojo-tp-drawer-group">
            <span>Upcoming</span>
            <input
              type="range"
              min={3}
              max={35}
              step={1}
              value={upcomingWords}
              onChange={(event) =>
                updateTeleprompter({
                  upcomingWords: clampNumber(event.target.value, 3, 35, upcomingWords),
                })
              }
            />
            <strong>{upcomingWords}</strong>
          </label>

          <label className="imgmojo-tp-drawer-group">
            <span>Pos</span>
            <select
              className="imgmojo-tp-select"
              value={textPosition}
              onChange={(event) => updateTeleprompter({ textPosition: event.target.value })}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>

          <label className="imgmojo-tp-drawer-group">
            <span>Lang</span>
            <select
              className="imgmojo-tp-select"
              value={speechLanguage}
              onChange={(event) => updateTeleprompter({ speechLanguage: event.target.value })}
            >
              {SPEECH_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </label>

          <label className="imgmojo-tp-color-chip" title="Current word color">
            <span>Word</span>
            <input
              type="color"
              value={currentWordColor}
              onChange={(event) => updateTeleprompter({ currentWordColor: event.target.value })}
            />
          </label>

          <label className="imgmojo-tp-color-chip" title="Other words color">
            <span>Text</span>
            <input
              type="color"
              value={otherWordsColor}
              onChange={(event) => updateTeleprompter({ otherWordsColor: event.target.value })}
            />
          </label>

          <label className="imgmojo-tp-color-chip" title="Background color">
            <span>BG</span>
            <input
              type="color"
              value={backgroundColor}
              onChange={(event) => updateTeleprompter({ backgroundColor: event.target.value })}
            />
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
            className={`imgmojo-tp-btn ${autoScrollOnRecord ? 'active' : ''}`}
            onClick={() => updateTeleprompter({ autoScrollOnRecord: !autoScrollOnRecord })}
            title="Automatically start scrolling when recording starts"
          >
            <Play size={12} />
            <span>Auto-scroll</span>
          </button>

          <button
            type="button"
            className={`imgmojo-tp-btn ${mirror ? 'active' : ''}`}
            onClick={() => updateTeleprompter({ mirror: !mirror })}
            title="Mirror text horizontally"
          >
            <FlipHorizontal size={13} />
            <span>Mirror</span>
          </button>

          {text && (
            <button
              type="button"
              className="imgmojo-tp-btn danger"
              onClick={() => {
                sharedScrollRatio = 0
                updateTeleprompter({ text: '', scrolling: false }, { immediate: true })
                broadcastPlaybackState({ scrolling: false, reset: true, scrollRatio: 0 })
              }}
              title="Clear script text"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      )}

      {(isWindowMode || !collapsed) && !editing && !readAllMode && (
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
          <TeleprompterElapsedChips totalWords={totalWords} currentWordIndex={currentWordIndex} />
        </div>
      )}

      {(isWindowMode || !collapsed) && voiceError && (
        <div className="imgmojo-tp-voice-err">{voiceError}</div>
      )}

      {(isWindowMode || !collapsed) && (
        <>
          <div
            className={`imgmojo-tp-stage ${editing || readAllMode ? 'is-scrollable' : ''}`}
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
                onWheel={(event) => event.stopPropagation()}
                onPointerDown={(event) => event.stopPropagation()}
                placeholder="Type or paste your topic script here..."
                autoFocus
              />
            ) : readAllMode ? (
              <div
                className="imgmojo-tp-read-all-scroll"
                onWheel={(event) => event.stopPropagation()}
                onPointerDown={(event) => event.stopPropagation()}
              >
                {!text.trim() ? (
                  <p className="imgmojo-tp-empty">
                    Add your topic script in the Recorder Teleprompter settings (or click Edit above) to read it here.
                  </p>
                ) : (
                  <div
                    className={`imgmojo-tp-text-wrap ${
                      textPosition === 'left'
                        ? 'pos-left'
                        : textPosition === 'right'
                        ? 'pos-right'
                        : 'pos-center'
                    }`}
                  >
                    <p
                      className={`imgmojo-tp-read-all-text ${mirror ? 'mirrored' : ''}`}
                      style={{
                        fontSize: `${fontSize}px`,
                        width: `min(100%, max(260px, ${clampNumber(textWidth, 25, 100, 55)}%))`,
                      }}
                    >
                      {text}
                    </p>
                  </div>
                )}
              </div>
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
                  className="imgmojo-tp-viewport"
                  ref={viewportRef}
                  onTouchStart={(event) => {
                    if (event.touches.length === 1) {
                      touchStartYRef.current = event.touches[0].clientY
                    }
                  }}
                  onTouchMove={(event) => {
                    if (event.touches.length !== 1 || touchStartYRef.current === null) return
                    const currentY = event.touches[0].clientY
                    const deltaY = touchStartYRef.current - currentY
                    touchStartYRef.current = currentY
                    const maxOffset = maxOffsetRef.current || measureGeometry()
                    if (maxOffset > 0) {
                      applyPositionDOM(posRef.current + deltaY, maxOffset)
                    }
                  }}
                  onTouchEnd={() => {
                    touchStartYRef.current = null
                  }}
                >
                  <div className="imgmojo-tp-track" ref={trackRef}>
                    <TeleprompterScriptBody
                      text={text}
                      fontSize={fontSize}
                      textWidth={textWidth}
                      textPosition={textPosition}
                      upcomingWords={upcomingWords}
                      currentWordIndex={currentWordIndex}
                      mirror={mirror}
                      spacerHeight={spacerHeight}
                      onSelectWord={(idx) => setTeleprompterWordIndex(idx, { scrollToWord: true })}
                    />
                  </div>
                </div>
                <div className="imgmojo-tp-rail" ref={railRef} aria-hidden="true">
                  <div className="imgmojo-tp-thumb" ref={thumbRef} />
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

let studioModulePromise = null
let studioHostEl = null
let studioRoot = null

function unmountStudioHost() {
  if (studioRoot) {
    try {
      studioRoot.unmount()
    } catch {
      // Ignore
    }
    studioRoot = null
  }
  if (studioHostEl && studioHostEl.parentNode) {
    studioHostEl.parentNode.removeChild(studioHostEl)
  }
  studioHostEl = null
}

function syncStudioHost() {
  if (typeof document === 'undefined') return
  if (storeState.studioOpen) {
    if (studioRoot && studioHostEl && document.body.contains(studioHostEl)) {
      return
    }
    if (!studioModulePromise) {
      studioModulePromise = import('./TeleprompterStudio').catch(() => {
        studioModulePromise = null
        return null
      })
    }
    void studioModulePromise.then((mod) => {
      if (!mod || !storeState.studioOpen) return
      if (studioRoot && studioHostEl && document.body.contains(studioHostEl)) return
      unmountStudioHost()
      const host = document.createElement('div')
      host.id = 'imgmojo-teleprompter-studio-host'
      document.body.appendChild(host)
      studioHostEl = host
      studioRoot = createRoot(host)
      const StudioComp = mod.TeleprompterStudioModal
      studioRoot.render(<StudioComp />)
    })
  } else if (studioRoot || studioHostEl) {
    unmountStudioHost()
  }
}

function syncOverlayHost() {
  if (typeof document === 'undefined') return
  syncStudioHost()
  const runtime = getRuntime()

  const shouldShowOverlay =
    storeState.enabled &&
    storeState.visibleOnPage &&
    storeState.floatingMode === 'none' &&
    !storeState.studioOpen &&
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

  const wasStudioPiP = Boolean(runtime.floatingIsStudioPiP)
  const win = runtime.floatingWindow
  runtime.floatingWindow = null
  runtime.floatingIsStudioPiP = false

  if (wasStudioPiP) {
    releaseStudioPiPSlot('teleprompter')
  } else if (win && !win.closed) {
    try {
      win.close()
    } catch {
      // Ignore close error
    }
  }

  broadcastFloatingOwner(null)

  const isCapturingNonCamera =
    (recorderStatusState.recording || recorderStatusState.countdown !== null) &&
    !recorderStatusState.cameraOnly

  if (disableTeleprompter) {
    stopVoiceEngine()
  }

  setStoreState(
    {
      floatingMode: 'none',
      ...(disableTeleprompter
        ? { enabled: false, scrolling: false, voiceTracking: false, voiceStatus: 'ready' }
        : {}),
      suppressedForCapture: !disableTeleprompter && isCapturingNonCamera,
    },
    { persist: disableTeleprompter }
  )
}

export function closeFloatingTeleprompter(options = {}) {
  cleanupFloatingWindow(options)
}

export async function openFloatingTeleprompter({
  preferPiPOnly = false,
  forceSeparateWindow = false,
  openerWindow = null,
} = {}) {
  if (typeof window === 'undefined') return false
  const runtime = getRuntime()

  if (runtime.openingFloating) return false

  const existingWin =
    runtime.floatingWindow && !runtime.floatingWindow.closed ? runtime.floatingWindow : null
  const wantsDetachFromPiP = Boolean(
    forceSeparateWindow && existingWin && runtime.floatingIsStudioPiP
  )
  const wantsJoinPiPFromPopup = Boolean(
    !forceSeparateWindow && existingWin && !runtime.floatingIsStudioPiP && supportsStudioDocumentPiP()
  )

  if (existingWin && runtime.floatingRoot && !wantsDetachFromPiP && !wantsJoinPiPFromPopup) {
    try {
      existingWin.focus()
    } catch {
      // Ignore focus error
    }
    unmountOverlayHost()
    if (storeState.floatingMode === 'none') {
      setStoreState(
        { floatingMode: runtime.floatingIsStudioPiP ? 'pip' : 'popup', suppressedForCapture: false },
        { persist: false }
      )
    }
    return true
  }

  const width = Math.min(780, Math.max(520, Math.round((window.screen?.availWidth || 1280) * 0.56)))
  const height = 240
  const left = Math.max(
    0,
    Math.round((window.screen?.availLeft || 0) + ((window.screen?.availWidth || 1280) - width) / 2)
  )
  const top = window.screen?.availTop || 0

  const tryOpenPopupSync = () => {
    const features = `popup=yes,width=${width},height=${height},left=${left},top=${top + 12},menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=no`
    const openers = openerWindow && openerWindow !== window ? [openerWindow, window] : [window]
    for (const src of openers) {
      try {
        const opened = src.open('', 'imgmojo_teleprompter_top_bar', features)
        if (opened) return opened
      } catch {
        // Try fallback opener
      }
    }
    return null
  }

  // Detach from Studio PiP into an independent movable OS window synchronously inside click
  let preOpenedPopup = null
  if (forceSeparateWindow) {
    preOpenedPopup = tryOpenPopupSync()
    if (!preOpenedPopup) {
      setStoreState({
        floatingError:
          'Separate window was blocked by the browser pop-up blocker. Allow pop-ups for this site to detach.',
      })
      return false
    }
  }

  runtime.generation += 1
  const myGeneration = runtime.generation
  runtime.openingFloating = true
  unmountOverlayHost()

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
      releaseStudioPiPSlot('teleprompter')
    } else if (prevWin && !prevWin.closed) {
      try {
        prevWin.close()
      } catch {
        // Ignore
      }
    }
  }

  // Only tear down old window upfront if we are not promoting a popup to PiP (keep popup alive on PiP failure)
  if (!wantsJoinPiPFromPopup) {
    disposePreviousFloating()
    runtime.floatingWindow = null
    runtime.floatingIsStudioPiP = false
  }

  setStoreState({ floatingError: '', enabled: true, visibleOnPage: true, collapsed: false })

  let targetWin = preOpenedPopup
  let targetContainer = null
  let mode = preOpenedPopup ? 'popup' : 'none'

  const handleClosedByHost = () => {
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
      runtime.floatingIsStudioPiP = false
      broadcastFloatingOwner(null)
      const isCapturingNonCamera =
        (recorderStatusState.recording || recorderStatusState.countdown !== null) &&
        !recorderStatusState.cameraOnly
      setStoreState(
        {
          floatingMode: 'none',
          suppressedForCapture: isCapturingNonCamera,
        },
        { persist: false }
      )
    }
  }

  try {
    if (!targetWin && !forceSeparateWindow && supportsStudioDocumentPiP()) {
      const slot = await acquireStudioPiPSlot('teleprompter', {
        onClose: handleClosedByHost,
        preferredWidth: width,
        preferredHeight: height,
      })
      if (slot) {
        if (wantsJoinPiPFromPopup) {
          disposePreviousFloating()
        }
        targetWin = slot.win
        targetContainer = slot.container
        mode = 'pip'
      }
    }

    if (
      !targetWin &&
      !preferPiPOnly &&
      !wantsJoinPiPFromPopup &&
      myGeneration === runtime.generation &&
      storeState.enabled
    ) {
      targetWin = tryOpenPopupSync()
      if (targetWin) {
        mode = 'popup'
      }
    }
  } finally {
    if (myGeneration === runtime.generation) {
      runtime.openingFloating = false
    }
  }

  if (myGeneration !== runtime.generation || !storeState.enabled) {
    if (mode === 'pip') {
      releaseStudioPiPSlot('teleprompter')
    } else if (targetWin && !targetWin.closed) {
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
    if (wantsJoinPiPFromPopup && prevWin && !prevWin.closed) {
      try {
        prevWin.focus()
      } catch {
        // Ignore
      }
      return false
    }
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
  runtime.floatingIsStudioPiP = mode === 'pip'
  unmountOverlayHost()

  try {
    ensureDocumentStyles(targetWin.document)
    if (mode === 'popup') {
      targetWin.document.title = 'Teleprompter — Drag Anywhere · ImgMojo'
      targetWin.document.body.innerHTML = ''
      targetWin.document.body.style.margin = '0'
      targetWin.document.body.style.padding = '0'
      targetWin.document.body.style.overflow = 'hidden'
      targetWin.document.body.style.background = '#0d101d'
      const container = targetWin.document.createElement('div')
      container.id = 'imgmojo-tp-floating-root'
      container.style.cssText = 'width:100vw;height:100vh;'
      targetWin.document.body.appendChild(container)
      targetContainer = container
      targetWin.addEventListener('pagehide', handleClosedByHost, { once: true })
      targetWin.addEventListener('beforeunload', handleClosedByHost, { once: true })
    }

    runtime.floatingRoot = createRoot(targetContainer)
    runtime.floatingRoot.render(<TeleprompterDisplay mode={mode} hostWindow={targetWin} />)
    try {
      targetWin.focus?.()
    } catch {
      // Ignore focus error
    }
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

  setStoreState({
    floatingMode: mode,
    floatingError: '',
    suppressedForCapture: false,
  })
  return true
}

if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    syncOverlayHost()
  }, 0)
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stopVoiceEngine()
    unmountStudioHost()
    unmountOverlayHost()
  })
}

export function TeleprompterSettingsPanel({ cameraOnly, recording }) {
  const tp = useTeleprompterState()
  const recorderStatus = useRecorderStatus()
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
    (recorderStatus.recording || recorderStatus.countdown !== null) &&
    recorderStatus.displaySurface === 'monitor'

  return (
    <div className={`sr-tp-card ${tp.enabled ? 'is-enabled' : ''}`}>
      <label className="sr-tp-toggle-row">
        <div className="sr-tp-toggle-title">
          <span className="sr-tp-icon">
            <AlignLeft size={15} />
          </span>
          <div>
            <strong>Teleprompter</strong>
            <small>Floats over all tabs · hover to pause</small>
          </div>
        </div>
        <input
          type="checkbox"
          className="sr-tp-switch"
          checked={tp.enabled}
          onChange={(event) => {
            const nextEnabled = event.target.checked
            if (nextEnabled) {
              void openFloatingTeleprompter()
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
                max={64}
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
            <label className="sr-tp-check">
              <input
                type="checkbox"
                checked={tp.readAllMode}
                onChange={() => toggleReadAllMode()}
              />
              <span>Read full (no scroll)</span>
            </label>
          </div>

          <div className="sr-tp-actions sr-tp-studio-row">
            <button
              type="button"
              className="sr-tp-studio-launch-btn"
              onClick={openTeleprompterStudio}
              title="Open full Pro Teleprompter Studio with Voice Tracking, Word Spotlight, Display & Color controls"
            >
              <Sparkles size={14} />
              <span>Open Pro Teleprompter Studio</span>
            </button>
            <button
              type="button"
              className={`sr-tp-visibility-btn ${tp.voiceTracking ? 'voice-active' : ''}`}
              onClick={() => toggleVoiceTracking()}
              title={
                tp.voiceTracking
                  ? 'Stop Voice Tracking'
                  : supportsSpeechRecognition()
                  ? 'Start Voice Tracking'
                  : 'Voice Tracking requires Chrome/Edge/Safari'
              }
            >
              {tp.voiceTracking ? <MicOff size={14} /> : <Mic size={14} />}
            </button>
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
                <span>
                  {tp.floatingMode === 'popup'
                    ? 'Floating Separately ✓ · Dock'
                    : 'Floating Over All Tabs ✓ · Dock'}
                </span>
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
