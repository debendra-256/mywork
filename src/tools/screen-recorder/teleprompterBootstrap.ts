const STORAGE_KEY = 'imgmojo_recorder_teleprompter_v2'
const LEGACY_STORAGE_KEY = 'imgmojo_recorder_teleprompter_v1'
const SYNC_CHANNEL_NAME = 'imgmojo_teleprompter_sync_v1'
const ROUTE_CHANGE_EVENT = 'imgmojo:route-change'

let modulePromise: Promise<typeof import('./Teleprompter')> | null = null
let bootstrapChannel: BroadcastChannel | null = null
let bootstrapped = false

function shouldLoadTeleprompterFromStorage(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as { enabled?: unknown }
    return Boolean(parsed?.enabled)
  } catch {
    return false
  }
}

function loadTeleprompterModule(): void {
  if (modulePromise) {
    void modulePromise.then((mod) => mod.syncTeleprompterForRoute()).catch(() => undefined)
    return
  }
  modulePromise = import('./Teleprompter')
  void modulePromise
    .then((mod) => {
      if (bootstrapChannel) {
        try {
          bootstrapChannel.close()
        } catch {
          // Ignore already-closed channel
        }
        bootstrapChannel = null
      }
      mod.syncTeleprompterForRoute()
    })
    .catch(() => {
      modulePromise = null
    })
}

export function ensureTeleprompterOverlay(): void {
  if (typeof window === 'undefined') return

  if (shouldLoadTeleprompterFromStorage()) {
    loadTeleprompterModule()
  }

  if (bootstrapped) return
  bootstrapped = true

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === LEGACY_STORAGE_KEY) {
      if (shouldLoadTeleprompterFromStorage()) {
        loadTeleprompterModule()
      }
    }
  })

  if (typeof window.BroadcastChannel === 'function' && !modulePromise) {
    try {
      bootstrapChannel = new window.BroadcastChannel(SYNC_CHANNEL_NAME)
      bootstrapChannel.onmessage = (event: MessageEvent) => {
        const msg = event.data as { type?: string; payload?: { enabled?: boolean; followAllPages?: boolean } } | null
        if (!msg || typeof msg !== 'object') return
        if (msg.type === 'sync' && msg.payload?.enabled) {
          loadTeleprompterModule()
        } else if (
          (msg.type === 'recorder-status' || msg.type === 'playback') &&
          shouldLoadTeleprompterFromStorage()
        ) {
          loadTeleprompterModule()
        }
      }
    } catch {
      bootstrapChannel = null
    }
  }
}

export function notifyTeleprompterRouteChange(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))
  if (!modulePromise && shouldLoadTeleprompterFromStorage()) {
    loadTeleprompterModule()
  }
}
