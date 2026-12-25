import type { ComponentType } from 'react'

export interface CameraCanvasConfig {
  sizeRatio: number
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  mirror: boolean
}

export declare function syncCameraOverlayForRoute(): void
export declare function getCameraOverlayState(): {
  overlayEnabled: boolean
  followAllPages: boolean
  autoFloatOnRecord: boolean
  visibleOnPage: boolean
  collapsed: boolean
  settingsOpen: boolean
  mirror: boolean
  size: 'small' | 'medium' | 'large'
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  floatingMode: 'none' | 'pip' | 'popup'
  streamReady: boolean
}
export declare function getCameraCanvasConfig(): CameraCanvasConfig
export declare function updateCameraOverlay(
  partial: Record<string, unknown>,
  options?: { persist?: boolean; broadcast?: boolean; immediate?: boolean }
): void
export declare function getClonedCameraStreamForRecorder(): MediaStream | null
export declare function acquireClonedCameraStreamForRecorder(): Promise<MediaStream | null>
export declare function openFloatingCamera(options?: {
  silent?: boolean
  streamOverride?: MediaStream | null
  forceSeparateWindow?: boolean
  preferFramelessVideoPiP?: boolean
  openerWindow?: Window | null
}): Promise<boolean>
export declare function closeFloatingCamera(options?: { disableOverlay?: boolean }): void
export declare function syncRecorderToCameraOverlay(
  event: string,
  payload?: Record<string, unknown>
): void
export declare const CameraSettingsPanel: ComponentType<{
  recording?: boolean
}>
