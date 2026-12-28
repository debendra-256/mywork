export type BlurShape = 'rectangle' | 'rounded' | 'circle'

export type BlurStyle = 'gaussian' | 'pixelate' | 'solid'

export type EditorStage = 'upload' | 'editor' | 'exporting' | 'result'

export interface BlurRegion {
  id: string
  label: string
  /** Normalized coordinates (0 to 1) relative to video frame */
  x: number
  y: number
  w: number
  h: number
  shape: BlurShape
  style: BlurStyle
  /** Blur intensity from 1 to 100 */
  strength: number
  /** Start time in seconds */
  startTime: number
  /** End time in seconds */
  endTime: number
  enabled: boolean
}

export interface VideoMeta {
  name: string
  size: number
  type: string
  width: number
  height: number
  duration: number
  hasAudio: boolean
}

export interface ExportResult {
  blob: Blob
  url: string
  fileName: string
  size: number
  mimeType: string
  extension: string
  duration: number
}

export type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
