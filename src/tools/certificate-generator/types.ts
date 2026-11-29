export type CertificateCategory =
  | 'All'
  | 'Cricket'
  | 'Sports'
  | 'Academic'
  | 'Corporate'
  | 'Appreciation'
  | 'Achievement'
  | 'Training'
  | 'Custom'

export type CertificateFont =
  | 'Playfair Display'
  | 'Cinzel'
  | 'Great Vibes'
  | 'Montserrat'
  | 'Merriweather'
  | 'Alex Brush'
  | 'Roboto'
  | 'Georgia'
  | 'Arial'

export interface CertificateField {
  id: string
  label: string
  value: string
  placeholder?: string
  x: number // percentage (0 to 100)
  y: number // pixel offset on 1920x1358 canvas
  fontSize: number // in px
  fontFamily: CertificateFont | string
  fontWeight?: 'normal' | 'bold' | '400' | '500' | '600' | '700' | '800'
  fontStyle?: 'normal' | 'italic'
  color: string
  align: 'left' | 'center' | 'right'
  letterSpacing?: number
  maxWidth?: number // in px for multiline wrapping
  lineHeight?: number
  multiline?: boolean // if false, single-line text; if true, multiline wrapping
  visible?: boolean // true by default; can be hidden if template already has pre-printed text
  isMandatory?: boolean // if true, mandatory field that cannot be deleted or completely cleared

  // Cover / Patch tool properties
  isCoverPatch?: boolean // if true, acts as a solid/styled draggable & resizable cover patch
  patchWidth?: number // width in px on 1920x1358 canvas (default e.g. 400)
  patchHeight?: number // height in px on 1920x1358 canvas (default e.g. 80)
  patchColor?: string // fill color, e.g. '#ffffff', '#fdfdfa', '#0e2246'
  patchBorderColor?: string // border color e.g. 'transparent', '#cbd5e1', '#d4af37'
  patchBorderWidth?: number // border width in px (0 for none)
  patchRadius?: number // corner radius in px (0 for sharp rectangle)
  patchOpacity?: number // opacity (0 to 1)

  bgCover?: boolean // if true, renders solid background box to cover old pre-printed text
  bgColor?: string // e.g. '#ffffff' or '#0e2246' (navy for banner) or 'transparent'
  bgPadding?: number // padding around background box in px
}

export interface CertificateLogoItem {
  id: string
  name: string
  url: string
  enabled: boolean
  isWatermark: boolean // If true, placed in center as subtle background security watermark
  opacity: number // 0.02 to 1.0 (watermark opacity option)
  scale: number // 0.2 to 2.5
  x: number // percentage 0-100
  y: number // percentage 0-100
  grayscale: boolean
  rotation: number // in degrees e.g. 0, -30, 45
  layerOrder: 'behind' | 'front' // behind text vs on top of text
}

export type WatermarkPosition =
  | 'center'
  | 'top-left'
  | 'top-right'
  | 'top-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'bottom-center'
  | 'custom'

export interface WatermarkConfig {
  enabled: boolean
  logoUrl: string | null
  logoName?: string
  isWatermark: boolean // If true, placed in center as subtle background security watermark
  position: WatermarkPosition
  opacity: number // 0.05 to 1.0
  scale: number // 0.2 to 2.5
  x: number // percentage 0-100
  y: number // percentage 0-100
  grayscale: boolean
  rotation?: number // in degrees e.g. 0, -30, -45
  layerOrder?: 'behind' | 'front' // behind text vs on top of text
}

export type CertificateTheme =
  | 'original'
  | 'navy-gold'
  | 'emerald-gold'
  | 'crimson-gold'
  | 'dark-gold'
  | 'vintage-parchment'

export interface CertificateTemplate {
  id: string
  title: string
  category: CertificateCategory
  background: string // URL or SVG/image data URL
  aspectRatio: 'landscape'
  defaultWidth: number // standard 1920
  defaultHeight: number // standard 1358
  isAdminUploaded?: boolean
  createdAt?: string
  fields: CertificateField[]
}
