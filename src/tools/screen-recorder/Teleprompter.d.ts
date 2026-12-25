import type { ComponentType } from 'react'

export declare function syncTeleprompterForRoute(): void
export declare function getTeleprompterState(): {
  enabled: boolean
  floatingMode: 'none' | 'pip' | 'popup'
  [key: string]: unknown
}
export declare function openFloatingTeleprompter(options?: {
  preferPiPOnly?: boolean
  forceSeparateWindow?: boolean
  openerWindow?: Window | null
}): Promise<boolean>
export declare function updateTeleprompter(
  partial: Record<string, unknown>,
  options?: { persist?: boolean; broadcast?: boolean; immediate?: boolean }
): void
export declare function syncRecorderToTeleprompter(
  event: string,
  payload?: Record<string, unknown>
): void
export declare function openTeleprompterStudio(): void
export declare function closeTeleprompterStudio(): void
export declare function startVoiceTracking(): boolean
export declare function stopVoiceTracking(): void
export declare function toggleVoiceTracking(): boolean
export declare function toggleReadAllMode(): boolean
export declare const TeleprompterSettingsPanel: ComponentType<{
  cameraOnly?: boolean
  recording?: boolean
}>
