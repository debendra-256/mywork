export const SPEECH_LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'hi-IN', label: 'Hindi (India)' },
  { code: 'es-ES', label: 'Spanish (Spain)' },
  { code: 'es-MX', label: 'Spanish (Mexico)' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'pt-BR', label: 'Portuguese (Brazil)' },
  { code: 'it-IT', label: 'Italian' },
  { code: 'ja-JP', label: 'Japanese' },
  { code: 'ko-KR', label: 'Korean' },
  { code: 'zh-CN', label: 'Chinese (Mandarin)' },
  { code: 'ar-SA', label: 'Arabic' },
  { code: 'ru-RU', label: 'Russian' },
  { code: 'nl-NL', label: 'Dutch' },
  { code: 'tr-TR', label: 'Turkish' },
  { code: 'id-ID', label: 'Indonesian' },
]

export function normalizeWord(raw) {
  if (!raw || typeof raw !== 'string') return ''
  return raw
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .trim()
}

/**
 * Splits a script into renderable tokens while preserving whitespace and newlines.
 * Speakable words get sequential wordIndex values (0..N-1) and normalized forms.
 */
export function tokenizeScript(text) {
  if (!text || typeof text !== 'string') {
    return { tokens: [], words: [] }
  }
  const parts = text.split(/(\s+)/)
  const tokens = []
  const words = []
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i]
    if (!part) continue
    if (/^\s+$/.test(part)) {
      tokens.push({ type: 'space', raw: part, wordIndex: -1 })
    } else {
      const norm = normalizeWord(part)
      const wordIndex = words.length
      words.push({ norm, raw: part, wordIndex })
      tokens.push({ type: 'word', raw: part, norm, wordIndex })
    }
  }
  return { tokens, words }
}

function isFuzzyWordMatch(spoken, target) {
  if (!spoken || !target) return false
  if (spoken === target) return true
  if (spoken.length < 3 || target.length < 3) return false

  // Prefix / stem match for inflections (e.g. "work" vs "working", "channel" vs "channels")
  if (
    (spoken.length >= 4 && target.startsWith(spoken)) ||
    (target.length >= 4 && spoken.startsWith(target))
  ) {
    return true
  }

  // Allow 1-character edit distance for words of length >= 4
  if (Math.abs(spoken.length - target.length) > 1) return false
  if (spoken.length < 4 || target.length < 4) return false

  let i = 0
  let j = 0
  let edits = 0
  while (i < spoken.length && j < target.length) {
    if (spoken[i] === target[j]) {
      i += 1
      j += 1
    } else {
      edits += 1
      if (edits > 1) return false
      if (spoken.length > target.length) {
        i += 1
      } else if (target.length > spoken.length) {
        j += 1
      } else {
        i += 1
        j += 1
      }
    }
  }
  if (i < spoken.length || j < target.length) edits += 1
  return edits <= 1
}

/**
 * Smart forward-biased word matcher.
 * Prefers bigram matches (2 consecutive words) to prevent short filler words ("the", "to", "a")
 * from causing false jumps, while smoothly advancing on single content words.
 */
export function matchSpokenWords(spokenList, scriptWords, currentIndex) {
  if (!spokenList.length || !scriptWords.length) return currentIndex
  const safeIdx = Math.max(0, Math.min(scriptWords.length - 1, currentIndex))
  const recent = spokenList.slice(-8)
  const lastWord = recent[recent.length - 1]
  const prevWord = recent.length >= 2 ? recent[recent.length - 2] : null

  // 1. High-confidence bigram match (prevWord + lastWord) within a generous forward window
  if (prevWord && lastWord) {
    const maxBigramLook = Math.min(scriptWords.length - 1, safeIdx + 22)
    for (let idx = safeIdx; idx < maxBigramLook; idx += 1) {
      if (
        isFuzzyWordMatch(prevWord, scriptWords[idx].norm) &&
        isFuzzyWordMatch(lastWord, scriptWords[idx + 1].norm)
      ) {
        return Math.min(scriptWords.length - 1, idx + 2)
      }
    }
  }

  // 2. Single-word forward match — short words only look slightly ahead to prevent false jumps
  const lookAhead = lastWord.length <= 3 ? 4 : 11
  const maxSingleLook = Math.min(scriptWords.length - 1, safeIdx + lookAhead)
  for (let idx = safeIdx; idx <= maxSingleLook; idx += 1) {
    if (isFuzzyWordMatch(lastWord, scriptWords[idx].norm)) {
      return Math.min(scriptWords.length - 1, idx + 1)
    }
  }

  return currentIndex
}

export function formatDurationMMSS(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '--:--'
  const clamped = Math.max(0, Math.round(totalSeconds))
  const mins = Math.floor(clamped / 60)
  const secs = clamped % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

export function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export function supportsSpeechRecognition() {
  return Boolean(getSpeechRecognitionCtor())
}

export async function enumerateStudioDevices() {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
    return { cameras: [], microphones: [] }
  }
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    const cameras = []
    const microphones = []
    let camIdx = 1
    let micIdx = 1
    for (const dev of devices) {
      if (dev.kind === 'videoinput') {
        cameras.push({
          deviceId: dev.deviceId,
          label: dev.label || `Camera ${camIdx}`,
        })
        camIdx += 1
      } else if (dev.kind === 'audioinput') {
        microphones.push({
          deviceId: dev.deviceId,
          label: dev.label || `Microphone ${micIdx}`,
        })
        micIdx += 1
      }
    }
    return { cameras, microphones }
  } catch {
    return { cameras: [], microphones: [] }
  }
}

const VOICE_ENGINE_KEY = '__IMGMOJO_TP_VOICE_ENGINE__'

function getEngineSingleton() {
  if (typeof window === 'undefined') {
    return {
      recognition: null,
      active: false,
      restartTimer: 0,
      language: 'en-US',
      onWords: null,
      onStatus: null,
      onError: null,
      lastProcessedTranscript: '',
    }
  }
  if (!window[VOICE_ENGINE_KEY]) {
    window[VOICE_ENGINE_KEY] = {
      recognition: null,
      active: false,
      restartTimer: 0,
      language: 'en-US',
      onWords: null,
      onStatus: null,
      onError: null,
      lastProcessedTranscript: '',
    }
  }
  return window[VOICE_ENGINE_KEY]
}

export function stopVoiceEngine() {
  const engine = getEngineSingleton()
  engine.active = false
  engine.lastProcessedTranscript = ''
  if (engine.restartTimer) {
    window.clearTimeout(engine.restartTimer)
    engine.restartTimer = 0
  }
  if (engine.recognition) {
    try {
      engine.recognition.onresult = null
      engine.recognition.onerror = null
      engine.recognition.onend = null
      engine.recognition.onstart = null
      engine.recognition.stop()
    } catch {
      // Ignore already-stopped errors
    }
    engine.recognition = null
  }
  engine.onStatus?.('ready')
}

export function startVoiceEngine({ language = 'en-US', onWords, onStatus, onError } = {}) {
  const Ctor = getSpeechRecognitionCtor()
  if (!Ctor) {
    onStatus?.('unsupported')
    onError?.('Voice Tracking requires Chrome, Edge, or Safari with Web Speech API support.')
    return false
  }

  stopVoiceEngine()

  const engine = getEngineSingleton()
  engine.active = true
  engine.language = language || 'en-US'
  engine.onWords = onWords || null
  engine.onStatus = onStatus || null
  engine.onError = onError || null
  engine.lastProcessedTranscript = ''

  const launch = () => {
    if (!engine.active) return
    try {
      const recognition = new Ctor()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.maxAlternatives = 1
      recognition.lang = engine.language

      recognition.onstart = () => {
        if (!engine.active) return
        engine.onStatus?.('listening')
        engine.onError?.('')
      }

      recognition.onresult = (event) => {
        if (!engine.active || !event.results) return
        let combined = ''
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i]?.[0]?.transcript || ''
          if (transcript) combined += ` ${transcript}`
        }
        const trimmed = combined.trim()
        if (!trimmed || trimmed === engine.lastProcessedTranscript) return
        engine.lastProcessedTranscript = trimmed

        const words = trimmed
          .split(/\s+/)
          .map(normalizeWord)
          .filter(Boolean)
        if (words.length > 0) {
          engine.onWords?.(words)
        }
      }

      recognition.onerror = (event) => {
        if (!engine.active) return
        const code = event?.error || ''
        if (code === 'no-speech' || code === 'aborted') {
          return
        }
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          engine.active = false
          engine.onStatus?.('error')
          engine.onError?.('Microphone permission denied. Allow mic access to use Voice Tracking.')
          stopVoiceEngine()
          return
        }
        if (code === 'audio-capture') {
          engine.active = false
          engine.onStatus?.('error')
          engine.onError?.('No microphone found. Connect a microphone to use Voice Tracking.')
          stopVoiceEngine()
          return
        }
        engine.onError?.(`Voice tracking interrupted (${code || 'unknown error'}). Reconnecting…`)
      }

      recognition.onend = () => {
        if (!engine.active) return
        if (engine.restartTimer) window.clearTimeout(engine.restartTimer)
        engine.restartTimer = window.setTimeout(() => {
          engine.restartTimer = 0
          if (engine.active) launch()
        }, 180)
      }

      engine.recognition = recognition
      recognition.start()
    } catch (err) {
      engine.active = false
      engine.onStatus?.('error')
      engine.onError?.(
        err instanceof Error ? err.message : 'Could not start voice tracking.'
      )
    }
  }

  launch()
  return true
}

export function updateVoiceEngineLanguage(language) {
  const engine = getEngineSingleton()
  if (!engine.active || engine.language === language) return
  startVoiceEngine({
    language,
    onWords: engine.onWords,
    onStatus: engine.onStatus,
    onError: engine.onError,
  })
}
