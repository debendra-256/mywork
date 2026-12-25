const STORAGE_KEY = 'imgmojo_recorder_camera_v1'
const SYNC_CHANNEL_NAME = 'imgmojo_camera_sync_v1'
const ROUTE_CHANGE_EVENT = 'imgmojo:route-change'

let modulePromise: Promise<typeof import('./CameraOverlay')> | null = null
let bootstrapChannel: BroadcastChannel | null = null
let bootstrapped = false

function isRecorderPath(pathname: string): boolean {
  const path = (pathname || '').toLowerCase()
  return (
    path === '/recorder' ||
    path === '/screen-recorder' ||
    path.startsWith('/recorder/') ||
    path.startsWith('/screen-recorder/')
  )
}

function shouldLoadCameraFromStorage(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as {
      overlayEnabled?: unknown
      followAllPages?: unknown
    }
    if (!parsed || !parsed.overlayEnabled) return false
    const followAllPages =
      typeof parsed.followAllPages === 'boolean' ? parsed.followAllPages : true
    return followAllPages || isRecorderPath(window.location.pathname)
  } catch {
    return false
  }
}

function loadCameraModule(): void {
  if (modulePromise) {
    void modulePromise.then((mod) => mod.syncCameraOverlayForRoute()).catch(() => undefined)
    return
  }
  modulePromise = import('./CameraOverlay')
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
      mod.syncCameraOverlayForRoute()
    })
    .catch(() => {
      modulePromise = null
    })
}

export function ensureCameraOverlay(): void {
  if (typeof window === 'undefined') return

  if (shouldLoadCameraFromStorage()) {
    loadCameraModule()
  }

  if (bootstrapped) return
  bootstrapped = true

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && shouldLoadCameraFromStorage()) {
      loadCameraModule()
    }
  })

  if (typeof window.BroadcastChannel === 'function' && !modulePromise) {
    try {
      bootstrapChannel = new window.BroadcastChannel(SYNC_CHANNEL_NAME)
      bootstrapChannel.onmessage = (event: MessageEvent) => {
        const msg = event.data as {
          type?: string
          payload?: { overlayEnabled?: boolean; followAllPages?: boolean }
        } | null
        if (!msg || typeof msg !== 'object') return
        if (msg.type === 'sync' && msg.payload?.overlayEnabled) {
          const followAllPages =
            typeof msg.payload.followAllPages === 'boolean' ? msg.payload.followAllPages : true
          if (followAllPages || isRecorderPath(window.location.pathname)) {
            loadCameraModule()
          }
        }
      }
    } catch {
      bootstrapChannel = null
    }
  }
}

export function notifyCameraOverlayRouteChange(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))
  if (!modulePromise && shouldLoadCameraFromStorage()) {
    loadCameraModule()
  }
}
