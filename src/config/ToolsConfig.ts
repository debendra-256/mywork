import type { ComponentType } from 'react'
import toolsJson from './tools.json'

export type ToolIcon =
  | 'images'
  | 'youtube'
  | 'image-plus'
  | 'video'
  | 'qr-code'
  | 'download'
  | 'scan'
  | 'layers'
  | 'message'
  | 'network'
  | 'eraser'
  | 'droplets'
  | 'sparkles'
  | 'wand'
  | 'bot'
  | 'monitor-play'
  | 'zap'
  | 'instagram'
  | 'smile'
  | 'palette'
  | 'panel-left'
  | 'id-card'
  | 'file-archive'
  | 'file-text'
  | 'lock-open'
  | 'award'

/** Where a tool is surfaced: its own page, an inline/overlay panel on the home page, Creator Studio, or its own sidebar menu. */
export type ToolPlacement = 'library' | 'utility' | 'admin' | 'feature'

export interface ToolMenuMeta {
  heading: string
  mark: string
  label: string
}

/** Serializable tool entry stored in src/config/tools.json. */
export interface ToolJsonEntry {
  id: string
  title: string
  placement: ToolPlacement
  icon: ToolIcon
  path?: string
  href?: string
  overlay?: boolean
  editorFonts?: boolean
  external?: boolean
  enabled: boolean
  menu?: ToolMenuMeta
}

/** Custom link shortcut stored in src/config/tools.json. */
export interface CustomToolJsonEntry {
  id: string
  title: string
  href: string
  icon: ToolIcon
  enabled: boolean
}

/** Full schema of src/config/tools.json. */
export interface ToolsJsonFile {
  version: 1
  tools: ToolJsonEntry[]
  customTools: CustomToolJsonEntry[]
}

export interface ToolDefinition extends ToolJsonEntry {
  /** Dynamic import: the tool code downloads only when the tool is opened. */
  load?: () => Promise<{ default: ComponentType<any> }>
}

/**
 * Lazy module loaders keyed by tool id.
 * Tool metadata and enabled/disabled state live in src/config/tools.json.
 */
export const toolLoaders: Partial<Record<string, () => Promise<{ default: ComponentType<any> }>>> = {
  'resume-builder': () => import('../tools/resume-builder/ResumeBuilder'),
  'certificate-generator': () => import('../tools/certificate-generator/CertificateGenerator'),
  'unlock-pdf': () => import('../tools/unlock-pdf/UnlockPdf'),
  'screen-recorder': () => import('../tools/screen-recorder/ScreenRecorder'),
  'qr-code': () => import('../tools/qr-code/QRCodeGenerator'),
  collage: () => import('../tools/collage/CollageStudio'),
  'compress-image': () => import('../tools/compress-image/CompressImage'),
  'image-resizer': () => import('../tools/image-resizer/ImageResizer'),
  'image-converter': () => import('../tools/image-converter/ImageConverter'),
  'image-cropper': () => import('../tools/image-cropper/ImageCropper'),
  shorts: () => import('../tools/shorts/ShortsCreator'),
  'blur-video': () => import('../tools/blur-video/BlurVideo'),
  poster: () => import('../tools/poster/CreatePoster'),
  fakechat: () => import('../tools/fakechat/FakeChat'),
  'get-emoji': () => import('../tools/get-emoji/GetEmoji'),
  'emoji-text': () => import('../tools/emoji-text/EmojiTextGenerator'),
  'remove-object': () => import('../tools/remove-object/RemoveObject'),
  'watermark-remover': () => import('../tools/watermark-remover/WatermarkRemover'),
  mindcloud: () => import('../tools/mindcloud/MindCloud'),
  'prompt-generator': () => import('../tools/prompt-generator/PromptGenerator'),
  'passport-photo': () => import('../tools/passport-photo/PassportPhotoMaker'),
  'cricket-scorecard': () => import('../tools/Cricket/CricketScorecard'),
  'element-scanner': () => import('../tools/poster/ElementScanner'),
  'poster-splitter': () => import('../tools/poster/PosterSplitter'),
  'site-theme': () => import('../tools/site-theme/ThemeManager'),
  sidebar: () => import('../tools/sidebar/SidebarSettingsPage'),
}

/** Hydrates serializable JSON tool entries with their lazy component loaders. */
export function attachToolLoaders(entries: readonly ToolJsonEntry[]): ToolDefinition[] {
  return entries.map((entry) => {
    const load = toolLoaders[entry.id]
    return load ? { ...entry, load } : { ...entry }
  })
}

export const initialToolsJson: ToolsJsonFile = toolsJson as ToolsJsonFile

/**
 * Bundled tool definitions hydrated from src/config/tools.json.
 * Effective lists live in toolSettings.ts.
 */
export const toolsConfig: readonly ToolDefinition[] = attachToolLoaders(initialToolsJson.tools)
