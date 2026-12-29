import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Glasses,
  Image as ImageIcon,
  MapPin,
  Maximize2,
  PencilLine,
  RotateCcw,
  Search,
  Share2,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Type,
  X,
} from 'lucide-react'
import { appConfig } from '../config/app.config'
import {
  findLandmarkForValue,
  getOrderedPopularLandmarks,
  isWorldTourPromptSlug,
  type LandmarkRegion,
} from '../data/landmark-icons'
import { imageAtWidth } from '../data/prompt-image'
import type { Prompt } from '../domain/prompt'
import { LandmarkOptionDropdown, type PromptPlaceholder } from './PromptVariableField'
import './WorldTourPromptView.css'

interface PosterSizeOption {
  id: string
  label: string
  instruction: string
}

interface CustomSelectOption {
  value: string
  label: string
  leading?: ReactNode
}

interface HeroCopyConfig {
  prefix: string
  accent: string
  subtitle: string
  artSrc?: string
}

const PROMPT_LIBRARY_HERO_OVERRIDES: Record<string, HeroCopyConfig> = {
  'world-tour-dynamic-travel-photography': {
    prefix: 'World Tour –',
    accent: 'Dynamic Travel Photography',
    subtitle:
      'Turn your photo into a stunning travel portrait at world-famous destinations. Choose a place, customize your look, and get a professional, share-ready image in seconds.',
    artSrc: '/landmarks/world-tour-hero-logo.webp',
  },
  'dynamic-saree-photoshoot': {
    prefix: 'Dynamic Saree –',
    accent: 'Photoshoot Studio',
    subtitle:
      'Transform your photo into an elegant traditional or designer saree portrait. Pick your saree style, scenic location, and pose to get a share-ready image in seconds.',
  },
  'dynamic-whatsapp-sticker-generator': {
    prefix: 'Dynamic WhatsApp –',
    accent: 'Sticker Generator',
    subtitle:
      'Turn your photo into an expressive custom WhatsApp sticker. Choose an action, caption, art style, and playful accents to create your sticker prompt in seconds.',
  },
  'political-leader-portrait': {
    prefix: 'Political Leader –',
    accent: 'Portrait Studio',
    subtitle:
      'Create a polished political leader portrait from your photo. Customize outfit, traditional gamcha, and political party styling in real time.',
  },
  '1980s-retro-photo-prompts-for-gemini': {
    prefix: '1980s Retro –',
    accent: 'Photo Prompt Studio',
    subtitle:
      'Step back into classic 1980s vintage portrait photography. Customize outfit, retro hairstyle, and studio backdrop to craft an authentic nostalgic look in seconds.',
  },
  'passport-style-photo-prompt-for-gemini': {
    prefix: 'Passport-Style –',
    accent: 'Photo Prompt Studio',
    subtitle:
      'Turn any clear selfie into a studio-grade passport photo sheet. Customize background colour, formal attire, dimensions, count, and print layout in real time.',
  },
  'national-youth-day': {
    prefix: 'All-in-One Festival & Event –',
    accent: 'Poster Design',
    subtitle:
      'Design vibrant celebration and event posters effortlessly. Pick your occasion from 65+ festivals and national days, customize event details, and copy in one click.',
  },
}

function toSmartTitleCase(text: string): string {
  const letters = text.replace(/[^a-zA-Z]/g, '')
  const isAllUpper = letters.length > 0 && letters === letters.toUpperCase()
  if (!isAllUpper) return text
  return text
    .toLowerCase()
    .replace(/\b([a-z])/g, (m) => m.toUpperCase())
    .replace(/\bAi\b/g, 'AI')
    .replace(/\bHd\b/g, 'HD')
    .replace(/\b4k\b/g, '4K')
    .replace(/\bUhd\b/g, 'UHD')
    .replace(/\bWhatsapp\b/g, 'WhatsApp')
}

export function resolvePromptLibraryHero(prompt: Pick<Prompt, 'slug' | 'title' | 'description'>): HeroCopyConfig {
  const slugKey = (prompt.slug || '').trim().toLowerCase().replace(/\.html$/i, '')
  if (PROMPT_LIBRARY_HERO_OVERRIDES[slugKey]) {
    return PROMPT_LIBRARY_HERO_OVERRIDES[slugKey]
  }

  const rawTitle = toSmartTitleCase(
    (prompt.title || 'Dynamic AI Prompt Studio')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
  )

  const dashMatch = rawTitle.match(/^(.+?)\s*([–—-])\s*(.+)$/)
  let prefix = ''
  let accent = rawTitle
  if (dashMatch) {
    prefix = `${dashMatch[1].trim()} –`
    accent = dashMatch[3].trim()
  } else {
    const words = rawTitle.split(' ')
    if (words.length >= 3) {
      const splitAt = Math.ceil(words.length / 2)
      prefix = words.slice(0, splitAt).join(' ')
      accent = words.slice(splitAt).join(' ')
    }
  }

  const cleanDesc = (prompt.description || '').trim()
  const subtitle =
    cleanDesc && cleanDesc.length >= 35 && cleanDesc.length <= 200 && !/\{\{/.test(cleanDesc)
      ? cleanDesc
      : 'Customize options and template variables in real time, then copy your ready-to-use AI prompt for Gemini, ChatGPT, and more in seconds.'

  return { prefix, accent, subtitle }
}

export function PromptLibraryHeroBanner({
  prompt,
  onBack,
}: {
  prompt: Pick<Prompt, 'slug' | 'title' | 'description'>
  onBack: () => void
}) {
  const hero = useMemo(() => resolvePromptLibraryHero(prompt), [prompt])
  return (
    <section className="wt-hero" aria-label={prompt.title}>
      <button type="button" className="wt-hero-back" onClick={onBack}>
        <ArrowLeft size={14} />
        <span>Back to prompts</span>
      </button>

      <div className="wt-hero-content">
        <div className="wt-hero-title-row">
          <span className="wt-hero-icon" aria-hidden="true">
            <Camera size={22} />
          </span>
          <h1 className="wt-hero-title">
            {hero.prefix ? `${hero.prefix} ` : ''}
            <em>{hero.accent}</em>
          </h1>
        </div>
        <p className="wt-hero-subtitle">{hero.subtitle}</p>
      </div>

      {hero.artSrc && (
        <div className="wt-hero-art" aria-hidden="true">
          <img
            src={hero.artSrc}
            alt=""
            className="wt-hero-skyline-img"
            draggable={false}
          />
        </div>
      )}
    </section>
  )
}

function ThemedCustomSelect({
  id,
  ariaLabel,
  value,
  displayLabel,
  leading,
  options,
  searchable = false,
  searchPlaceholder = 'Search options...',
  onSelect,
}: {
  id: string
  ariaLabel: string
  value: string
  displayLabel: string
  leading?: ReactNode
  options: readonly CustomSelectOption[]
  searchable?: boolean
  searchPlaceholder?: string
  onSelect: (nextValue: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!searchable || !q) return options
    return options.filter((opt) => opt.value === '__custom__' || opt.label.toLowerCase().includes(q))
  }, [options, searchable, query])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    if (searchable) {
      window.setTimeout(() => searchRef.current?.focus(), 0)
    }
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, searchable])

  return (
    <div className="wt-cselect" ref={ref}>
      <button
        id={id}
        type="button"
        className={`wt-cselect-trigger ${open ? 'is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
      >
        {leading && (
          <span className="wt-cselect-leading" aria-hidden="true">
            {leading}
          </span>
        )}
        <span className="wt-cselect-value">{displayLabel}</span>
        <ChevronDown size={15} className="wt-cselect-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="wt-cselect-menu" role="listbox" aria-label={ariaLabel}>
          {searchable && (
            <div className="wt-cselect-search">
              <Search size={13} />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={`Search ${ariaLabel}`}
              />
              {query && (
                <button
                  type="button"
                  className="landmark-picker-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={11} />
                </button>
              )}
            </div>
          )}

          <div className="wt-cselect-options-scroll">
            {filtered.length > 0 ? (
              filtered.map((opt) => {
                const isSelected = opt.value === value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`wt-cselect-option ${isSelected ? 'is-selected' : ''} ${opt.value === '__custom__' ? 'is-custom-row' : ''}`}
                    onClick={() => {
                      onSelect(opt.value)
                      setOpen(false)
                      setQuery('')
                    }}
                  >
                    {opt.leading && (
                      <span className="wt-cselect-opt-leading" aria-hidden="true">
                        {opt.leading}
                      </span>
                    )}
                    <span className="wt-cselect-opt-label">{opt.label}</span>
                    {isSelected && (
                      <span className="wt-cselect-opt-check" aria-hidden="true">
                        <Check size={12} />
                      </span>
                    )}
                  </button>
                )
              })
            ) : (
              <div className="landmark-picker-empty">No options matching "{query}"</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const SHIRT_COLOR_PRESETS: ReadonlyArray<{ label: string; swatch: string }> = [
  { label: 'Black', swatch: '#14181f' },
  { label: 'White', swatch: '#f8fafc' },
  { label: 'Navy Blue', swatch: '#1e3a5f' },
  { label: 'Royal Blue', swatch: '#2563eb' },
  { label: 'Sky Blue', swatch: '#38bdf8' },
  { label: 'Olive Green', swatch: '#4d6b3b' },
  { label: 'Forest Green', swatch: '#166534' },
  { label: 'Maroon', swatch: '#7f1d1d' },
  { label: 'Red', swatch: '#dc2626' },
  { label: 'Beige', swatch: '#d6c4a8' },
  { label: 'Grey', swatch: '#64748b' },
  { label: 'Pink', swatch: '#ec4899' },
  { label: 'Yellow', swatch: '#eab308' },
  { label: 'Teal', swatch: '#0d9488' },
]

const GOOGLES_PRESETS: readonly string[] = [
  'Stylish black sunglasses worn on face',
  'Classic black aviator sunglasses',
  'Trendy dark wayfarer sunglasses',
  'Vintage round tinted sunglasses',
  'Transparent frame stylish glasses',
  'Sunglasses tucked in shirt collar',
  'No sunglasses',
]

const REGION_FILTERS: ReadonlyArray<'All' | LandmarkRegion> = [
  'All',
  'India',
  'Europe',
  'Americas',
  'Middle East & Africa',
  'Asia-Pacific',
]

function resolveColorSwatch(value: string): string {
  const lower = value.trim().toLowerCase()
  const preset = SHIRT_COLOR_PRESETS.find((c) => c.label.toLowerCase() === lower)
  if (preset) return preset.swatch
  if (lower.includes('black') || lower.includes('charcoal')) return '#14181f'
  if (lower.includes('white') || lower.includes('ivory')) return '#f8fafc'
  if (lower.includes('navy')) return '#1e3a5f'
  if (lower.includes('sky') || lower.includes('cyan') || lower.includes('light blue')) return '#38bdf8'
  if (lower.includes('blue')) return '#2563eb'
  if (lower.includes('olive')) return '#4d6b3b'
  if (lower.includes('green') || lower.includes('emerald')) return '#15803d'
  if (lower.includes('maroon') || lower.includes('burgundy') || lower.includes('wine')) return '#7f1d1d'
  if (lower.includes('red') || lower.includes('crimson')) return '#dc2626'
  if (lower.includes('pink') || lower.includes('rose')) return '#ec4899'
  if (lower.includes('yellow') || lower.includes('mustard') || lower.includes('gold')) return '#eab308'
  if (lower.includes('orange') || lower.includes('coral') || lower.includes('saffron')) return '#f97316'
  if (lower.includes('purple') || lower.includes('violet') || lower.includes('lavender')) return '#7c3aed'
  if (lower.includes('brown') || lower.includes('tan')) return '#78350f'
  if (lower.includes('beige') || lower.includes('cream') || lower.includes('khaki')) return '#d6c4a8'
  if (lower.includes('grey') || lower.includes('gray') || lower.includes('silver')) return '#64748b'
  if (lower.includes('teal') || lower.includes('turquoise')) return '#0d9488'
  return '#14181f'
}

function isLandmarkPlaceholder(p: PromptPlaceholder): boolean {
  if (!p.options || p.options.length < 2) return false
  let matched = 0
  for (const opt of p.options) {
    if (findLandmarkForValue(opt)) {
      matched += 1
      if (matched >= 2) return true
    }
  }
  return false
}

function isColorKey(key: string): boolean {
  return /(?:COLOUR|COLOR)/i.test(key)
}

function StudioGenericField({
  placeholder,
  value,
  inputRef,
  onChange,
}: {
  placeholder: PromptPlaceholder
  value: string
  inputRef?: RefObject<HTMLInputElement | null>
  onChange: (next: string) => void
}) {
  const localRef = useRef<HTMLInputElement>(null)
  const resolvedRef = inputRef ?? localRef
  const [customMode, setCustomMode] = useState(false)

  const options = placeholder.options
  const hasOptions = Boolean(options && options.length >= 2)
  const hasLandmarks = useMemo(() => isLandmarkPlaceholder(placeholder), [placeholder])
  const colorField = isColorKey(placeholder.canonicalKey)

  const menuOptions = useMemo<CustomSelectOption[]>(() => {
    if (!options) return []
    return [
      ...options.map((opt) => ({
        value: opt,
        label: opt,
        leading: colorField ? (
          <span className="wt-color-swatch" style={{ backgroundColor: resolveColorSwatch(opt) }} />
        ) : undefined,
      })),
      {
        value: '__custom__',
        label: 'Custom (manual entry)…',
        leading: <PencilLine size={14} />,
      },
    ]
  }, [options, colorField])

  const fieldIcon = hasLandmarks ? (
    <MapPin size={14} />
  ) : /SHIRT|OUTFIT|SAREE|JACKET|GAMCHA/i.test(placeholder.canonicalKey) ? (
    <Shirt size={14} />
  ) : /GOOGLE|GOGGLE|SUNGLASS/i.test(placeholder.canonicalKey) ? (
    <Glasses size={14} />
  ) : /LOCATION|PLACE|VENUE|BACKGROUND/i.test(placeholder.canonicalKey) ? (
    <MapPin size={14} />
  ) : (
    <Sparkles size={13} />
  )

  if (hasLandmarks && options) {
    return (
      <div className="wt-field wt-field-full">
        <label htmlFor={`field-${placeholder.canonicalKey}-select`} className="wt-field-label">
          {fieldIcon}
          <span>{placeholder.label}</span>
        </label>
        <LandmarkOptionDropdown
          id={`field-${placeholder.canonicalKey}`}
          label={placeholder.label}
          options={options}
          value={value}
          inputRef={resolvedRef}
          showManualWhenPreset={false}
          onChange={onChange}
        />
      </div>
    )
  }

  if (hasOptions && options) {
    const isPreset = options.includes(value)
    const showManual = customMode || !isPreset
    const isWide = options.some((o) => o.length > 26) || options.length >= 6
    return (
      <div className={`wt-field ${isWide ? 'wt-field-full' : ''}`}>
        <label htmlFor={`field-${placeholder.canonicalKey}-select`} className="wt-field-label">
          {fieldIcon}
          <span>{placeholder.label}</span>
        </label>
        <ThemedCustomSelect
          id={`field-${placeholder.canonicalKey}-select`}
          ariaLabel={placeholder.label}
          value={showManual ? '__custom__' : value}
          displayLabel={value.trim() || `Select ${placeholder.label}`}
          leading={
            colorField ? (
              <span
                className="wt-color-swatch"
                style={{ backgroundColor: resolveColorSwatch(value) }}
              />
            ) : undefined
          }
          options={menuOptions}
          searchable={options.length >= 8}
          searchPlaceholder={`Search ${options.length} ${placeholder.label.toLowerCase()} options...`}
          onSelect={(next) => {
            if (next === '__custom__') {
              setCustomMode(true)
              if (isPreset) onChange('')
              window.setTimeout(() => resolvedRef.current?.focus(), 0)
            } else {
              setCustomMode(false)
              onChange(next)
            }
          }}
        />
        {showManual && (
          <div className="wt-manual-input-wrap">
            <input
              id={`field-${placeholder.canonicalKey}`}
              ref={resolvedRef}
              type="text"
              className="wt-manual-input"
              value={value}
              placeholder={`Enter custom ${placeholder.label}...`}
              aria-label={`${placeholder.label} manual entry`}
              onChange={(e) => onChange(e.target.value)}
            />
            {value && (
              <button
                type="button"
                className="prompt-customizer-clear-btn"
                onClick={() => {
                  onChange('')
                  window.setTimeout(() => resolvedRef.current?.focus(), 0)
                }}
                aria-label={`Clear ${placeholder.label}`}
              >
                <X size={11} />
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  const isLongText = (placeholder.defaultValue || '').length > 34
  return (
    <div className={`wt-field ${isLongText ? 'wt-field-full' : ''}`}>
      <label htmlFor={`field-${placeholder.canonicalKey}`} className="wt-field-label">
        {colorField ? (
          <span
            className="wt-color-swatch wt-color-swatch-xs"
            style={{ backgroundColor: resolveColorSwatch(value || placeholder.defaultValue) }}
          />
        ) : (
          <Type size={13} />
        )}
        <span>{placeholder.label}</span>
      </label>
      <div className="wt-text-input-box">
        <input
          id={`field-${placeholder.canonicalKey}`}
          ref={resolvedRef}
          type="text"
          className="wt-text-input"
          value={value}
          placeholder={placeholder.defaultValue || `Enter ${placeholder.label}...`}
          onChange={(e) => onChange(e.target.value)}
        />
        {value && (
          <button
            type="button"
            className="prompt-customizer-clear-btn"
            onClick={() => {
              onChange('')
              window.setTimeout(() => resolvedRef.current?.focus(), 0)
            }}
            aria-label={`Clear ${placeholder.label}`}
          >
            <X size={11} />
          </button>
        )}
      </div>
    </div>
  )
}

export function PromptLibraryStudioView({
  prompt,
  posterSizes,
  selectedPosterSize,
  onPosterSizeChange,
  placeholders,
  customValues,
  onValueChange,
  isCustomized,
  onResetDefaults,
  effectivePrompt,
  copiedCustom,
  onCustomizeAndCopy,
  onOpenFullscreenEditor,
  onDownload,
  downloading,
  downloadSuccess,
  onShare,
  shareMenuOpen,
  shareText,
  pageUrl,
  shareMessage,
  onCopyForAiTool,
  onCopyLink,
  onRecordShare,
  onBack,
  customizerRef,
  firstInputRef,
}: {
  prompt: Prompt
  posterSizes: readonly PosterSizeOption[]
  selectedPosterSize: string
  onPosterSizeChange: (next: string) => void
  placeholders: PromptPlaceholder[]
  customValues: Record<string, string>
  onValueChange: (canonicalKey: string, next: string) => void
  isCustomized: boolean
  onResetDefaults: () => void
  effectivePrompt: string
  copiedCustom: boolean
  onCustomizeAndCopy: () => void
  onOpenFullscreenEditor: () => void
  onDownload: () => void
  downloading: boolean
  downloadSuccess: boolean
  onShare: () => void
  shareMenuOpen: boolean
  shareText: string
  pageUrl: string
  shareMessage: string
  onCopyForAiTool: (label: string) => void
  onCopyLink: () => void
  onRecordShare: () => void
  onBack: () => void
  customizerRef: RefObject<HTMLDivElement | null>
  firstInputRef: RefObject<HTMLInputElement | null>
}) {
  const isWorldTour = isWorldTourPromptSlug(prompt.slug)
  const carouselRef = useRef<HTMLDivElement>(null)
  const [showAllDestinations, setShowAllDestinations] = useState(false)
  const [selectedRegion, setSelectedRegion] = useState<'All' | LandmarkRegion>('All')
  const [destSearch, setDestSearch] = useState('')
  const [customShirtMode, setCustomShirtMode] = useState(false)
  const [customGooglesMode, setCustomGooglesMode] = useState(false)

  const shirtPlaceholder = useMemo(
    () =>
      isWorldTour
        ? placeholders.find((p) => /SHIRT|OUTFIT|COLOUR|COLOR/i.test(p.canonicalKey))
        : undefined,
    [isWorldTour, placeholders]
  )
  const googlesPlaceholder = useMemo(
    () =>
      isWorldTour
        ? placeholders.find((p) => /GOOGLE|GOGGLE|SUNGLASS|GLASS/i.test(p.canonicalKey))
        : undefined,
    [isWorldTour, placeholders]
  )
  const placePlaceholder = useMemo(
    () =>
      placeholders.find((p) => isLandmarkPlaceholder(p)) ||
      (isWorldTour
        ? placeholders.find((p) => /PLACE|DESTINATION|LANDMARK|LOCATION/i.test(p.canonicalKey))
        : undefined),
    [isWorldTour, placeholders]
  )
  const hasDestinationsStrip = isWorldTour || Boolean(placePlaceholder)

  const extraPlaceholders = useMemo(() => {
    if (!isWorldTour) return placeholders
    const used = new Set(
      [shirtPlaceholder?.canonicalKey, googlesPlaceholder?.canonicalKey, placePlaceholder?.canonicalKey].filter(
        Boolean
      )
    )
    return placeholders.filter((p) => !used.has(p.canonicalKey))
  }, [isWorldTour, placeholders, shirtPlaceholder, googlesPlaceholder, placePlaceholder])

  const shirtValue = shirtPlaceholder
    ? customValues[shirtPlaceholder.canonicalKey] ?? shirtPlaceholder.defaultValue
    : 'Black'
  const googlesValue = googlesPlaceholder
    ? customValues[googlesPlaceholder.canonicalKey] ?? googlesPlaceholder.defaultValue
    : 'Stylish black sunglasses worn on face'
  const placeValue = placePlaceholder
    ? customValues[placePlaceholder.canonicalKey] ?? placePlaceholder.defaultValue
    : 'Taj Mahal India'

  const orderedLandmarks = useMemo(
    () => (hasDestinationsStrip ? getOrderedPopularLandmarks(placePlaceholder?.options) : []),
    [hasDestinationsStrip, placePlaceholder]
  )

  const activeLandmark = useMemo(
    () => (hasDestinationsStrip ? findLandmarkForValue(placeValue) : undefined),
    [hasDestinationsStrip, placeValue]
  )

  const filteredAllLandmarks = useMemo(() => {
    const q = destSearch.trim().toLowerCase()
    return orderedLandmarks.filter((item) => {
      if (selectedRegion !== 'All' && item.region !== selectedRegion) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.value.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q)
      )
    })
  }, [orderedLandmarks, selectedRegion, destSearch])

  const posterSizeMenuOptions = useMemo<CustomSelectOption[]>(
    () =>
      posterSizes.map((size) => ({
        value: size.id,
        label: size.id === '' ? 'Select Poster Size (Default)' : size.label,
        leading: <ImageIcon size={14} />,
      })),
    [posterSizes]
  )

  const selectedPosterSizeLabel = useMemo(() => {
    const match = posterSizes.find((s) => s.id === selectedPosterSize)
    if (!match || match.id === '') return 'Select Poster Size (Default)'
    return match.label
  }, [posterSizes, selectedPosterSize])

  const shirtOptions = useMemo(() => {
    const base = SHIRT_COLOR_PRESETS.map((c) => c.label)
    const def = shirtPlaceholder?.defaultValue?.trim()
    if (def && !base.some((b) => b.toLowerCase() === def.toLowerCase())) {
      return [def, ...base]
    }
    return base
  }, [shirtPlaceholder])

  const shirtMenuOptions = useMemo<CustomSelectOption[]>(
    () => [
      ...shirtOptions.map((col) => ({
        value: col,
        label: col,
        leading: (
          <span
            className="wt-color-swatch"
            style={{ backgroundColor: resolveColorSwatch(col) }}
          />
        ),
      })),
      {
        value: '__custom__',
        label: 'Custom colour…',
        leading: <PencilLine size={14} />,
      },
    ],
    [shirtOptions]
  )

  const googlesOptions = useMemo(() => {
    const base = [...GOOGLES_PRESETS]
    const def = googlesPlaceholder?.defaultValue?.trim()
    if (def && !base.includes(def)) {
      return [def, ...base]
    }
    return base
  }, [googlesPlaceholder])

  const googlesMenuOptions = useMemo<CustomSelectOption[]>(
    () => [
      ...googlesOptions.map((opt) => ({
        value: opt,
        label: opt,
        leading: <Glasses size={14} />,
      })),
      {
        value: '__custom__',
        label: 'Custom sunglasses…',
        leading: <PencilLine size={14} />,
      },
    ],
    [googlesOptions]
  )

  const isShirtPreset = shirtOptions.some((o) => o.toLowerCase() === shirtValue.trim().toLowerCase())
  const matchedShirtPreset =
    shirtOptions.find((o) => o.toLowerCase() === shirtValue.trim().toLowerCase()) ?? '__custom__'
  const isGooglesPreset = googlesOptions.includes(googlesValue)

  const handleSelectLandmark = (optionValue: string) => {
    if (placePlaceholder) {
      onValueChange(placePlaceholder.canonicalKey, optionValue)
    }
  }

  const scrollCarousel = (dir: -1 | 1) => {
    const el = carouselRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.max(320, el.clientWidth * 0.65), behavior: 'smooth' })
  }

  return (
    <div className="wt-page" id="prompt-sections-start">
      {/* 1. Centered Themed Hero Banner with Back to prompts inside */}
      <PromptLibraryHeroBanner prompt={prompt} onBack={onBack} />

      {/* 2. Main Two-Column Studio Workspace */}
      <section className="wt-workspace" aria-label="Prompt preview and customizer">
        {/* Left column: Image preview + 3 action pills */}
        <div className="wt-left-col">
          <div className="wt-preview-card">
            <div className={`wt-preview-frame ${isWorldTour ? 'is-landscape' : 'is-adaptive'}`}>
              {prompt.image ? (
                <img
                  src={imageAtWidth(prompt.image, 1600) || prompt.image}
                  alt={prompt.imageAlt || prompt.title}
                  draggable={false}
                />
              ) : (
                <span className="tile-image-fallback">
                  <Sparkles size={28} />
                </span>
              )}
              {prompt.image && (
                <button
                  type="button"
                  className="wt-editor-pill"
                  onClick={onOpenFullscreenEditor}
                  title="Open image in Fullscreen Editor view"
                >
                  <Maximize2 size={13} />
                  <span>Editor View</span>
                </button>
              )}
            </div>
          </div>

          {/* 3 Action Buttons */}
          <div className="wt-action-bar">
            <button
              type="button"
              className="wt-action-btn"
              onClick={onOpenFullscreenEditor}
              disabled={!prompt.image}
            >
              <Maximize2 size={14} />
              <span>Editor View (Fullscreen)</span>
            </button>
            <button
              type="button"
              className="wt-action-btn"
              onClick={onDownload}
              disabled={!prompt.image || downloading}
            >
              {downloadSuccess ? <Check size={14} /> : <Download size={14} />}
              <span>
                {downloading ? 'Downloading…' : downloadSuccess ? 'Downloaded!' : 'Download Image'}
              </span>
            </button>
            <button type="button" className="wt-action-btn" onClick={onShare}>
              <Share2 size={14} />
              <span>Share</span>
            </button>
          </div>

          {/* Inline Share Panel when Share is toggled */}
          {shareMenuOpen && (
            <section className="prompt-share-panel is-open">
              <div className="prompt-share-options">
                <div className="share-group">
                  <strong>Share to</strong>
                  <div className="share-target-list">
                    {appConfig.promptSharing.messaging.map((target) => {
                      const url =
                        target.id === 'whatsapp'
                          ? `${target.baseUrl}?text=${encodeURIComponent(shareText)}`
                          : `${target.baseUrl}?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(`${prompt.title}\n\n${effectivePrompt}`)}`
                      return (
                        <a
                          key={target.id}
                          className={`share-target share-${target.id}`}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={onRecordShare}
                        >
                          <ArrowUpRight size={15} /> {target.label}
                        </a>
                      )
                    })}
                    <button
                      type="button"
                      className="share-target share-copy-link"
                      onClick={onCopyLink}
                    >
                      <Copy size={14} /> Copy Link
                    </button>
                  </div>
                </div>
                <div className="share-group">
                  <strong>Open with prompt copied</strong>
                  <div className="share-target-list">
                    {appConfig.promptSharing.aiTools.map((target) => (
                      <a
                        key={target.id}
                        className="share-target"
                        href={target.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => onCopyForAiTool(target.label)}
                      >
                        {target.label}
                        <ArrowUpRight size={13} />
                      </a>
                    ))}
                  </div>
                  <p className="share-helper">
                    The prompt is copied to your clipboard. Paste it into the tool after it opens.
                  </p>
                </div>
              </div>
            </section>
          )}
          {shareMessage && (
            <p className="share-status" role="status">
              {shareMessage}
            </p>
          )}
        </div>

        {/* Right column: Customize Your Prompt Card */}
        <div className="wt-customizer-card" ref={customizerRef}>
          <div className="wt-customizer-head">
            <div className="wt-customizer-head-left">
              <span className="wt-customizer-icon" aria-hidden="true">
                <SlidersHorizontal size={19} />
              </span>
              <div>
                <h2 className="wt-customizer-title">Customize Your Prompt</h2>
                <p className="wt-customizer-sub">
                  Select poster size, choose options, and customize variables in real-time.
                </p>
              </div>
            </div>
            {isCustomized && (
              <button
                type="button"
                className="wt-reset-btn"
                onClick={() => {
                  setCustomShirtMode(false)
                  setCustomGooglesMode(false)
                  onResetDefaults()
                }}
                title="Reset all customized settings"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* 1. Poster Size / Format */}
          <div className="wt-field">
            <label htmlFor="wt-poster-size" className="wt-field-label">
              <ImageIcon size={14} />
              <span>Poster Size / Format</span>
            </label>
            <ThemedCustomSelect
              id="wt-poster-size"
              ariaLabel="Poster Size / Format"
              value={selectedPosterSize}
              displayLabel={selectedPosterSizeLabel}
              leading={<ImageIcon size={15} />}
              options={posterSizeMenuOptions}
              onSelect={onPosterSizeChange}
            />
          </div>

          {/* 2. Template Variables Badge */}
          {placeholders.length > 0 && (
            <div className="wt-vars-divider">
              <span className="wt-vars-pill">
                <Sparkles size={13} />
                <span>Template Variables</span>
              </span>
            </div>
          )}

          {/* 3A. World Tour Specialized Variables */}
          {isWorldTour && (shirtPlaceholder || googlesPlaceholder) && (
            <div className="wt-two-col-vars">
              {shirtPlaceholder && (
                <div className="wt-field">
                  <label htmlFor="wt-shirt-select" className="wt-field-label">
                    <Shirt size={14} />
                    <span>Shirt Colour</span>
                  </label>
                  <ThemedCustomSelect
                    id="wt-shirt-select"
                    ariaLabel="Shirt Colour"
                    value={customShirtMode ? '__custom__' : matchedShirtPreset}
                    displayLabel={shirtValue.trim() || 'Select Shirt Colour'}
                    leading={
                      <span
                        className="wt-color-swatch"
                        style={{ backgroundColor: resolveColorSwatch(shirtValue) }}
                      />
                    }
                    options={shirtMenuOptions}
                    onSelect={(next) => {
                      if (next === '__custom__') {
                        setCustomShirtMode(true)
                        window.setTimeout(() => firstInputRef.current?.focus(), 0)
                      } else {
                        setCustomShirtMode(false)
                        onValueChange(shirtPlaceholder.canonicalKey, next)
                      }
                    }}
                  />
                  {(customShirtMode || !isShirtPreset) && (
                    <div className="wt-manual-input-wrap">
                      <input
                        ref={firstInputRef}
                        type="text"
                        className="wt-manual-input"
                        value={shirtValue}
                        placeholder="Type any shirt colour..."
                        aria-label="Custom shirt colour"
                        onChange={(e) => onValueChange(shirtPlaceholder.canonicalKey, e.target.value)}
                      />
                      {shirtValue && (
                        <button
                          type="button"
                          className="prompt-customizer-clear-btn"
                          onClick={() => onValueChange(shirtPlaceholder.canonicalKey, '')}
                          aria-label="Clear shirt colour"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {googlesPlaceholder && (
                <div className="wt-field">
                  <label htmlFor="wt-googles-select" className="wt-field-label">
                    <Glasses size={14} />
                    <span>Googles</span>
                  </label>
                  <ThemedCustomSelect
                    id="wt-googles-select"
                    ariaLabel="Googles"
                    value={customGooglesMode || !isGooglesPreset ? '__custom__' : googlesValue}
                    displayLabel={googlesValue.trim() || 'Select Sunglasses'}
                    leading={<Glasses size={15} />}
                    options={googlesMenuOptions}
                    onSelect={(next) => {
                      if (next === '__custom__') {
                        setCustomGooglesMode(true)
                      } else {
                        setCustomGooglesMode(false)
                        onValueChange(googlesPlaceholder.canonicalKey, next)
                      }
                    }}
                  />
                  {(customGooglesMode || !isGooglesPreset) && (
                    <div className="wt-manual-input-wrap">
                      <input
                        type="text"
                        className="wt-manual-input"
                        value={googlesValue}
                        placeholder="Type custom sunglasses style..."
                        aria-label="Custom sunglasses"
                        onChange={(e) =>
                          onValueChange(googlesPlaceholder.canonicalKey, e.target.value)
                        }
                      />
                      {googlesValue && (
                        <button
                          type="button"
                          className="prompt-customizer-clear-btn"
                          onClick={() => onValueChange(googlesPlaceholder.canonicalKey, '')}
                          aria-label="Clear sunglasses"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {isWorldTour && placePlaceholder && (
            <div className="wt-field">
              <label htmlFor={`field-${placePlaceholder.canonicalKey}-select`} className="wt-field-label">
                <MapPin size={14} />
                <span>Place / Travel Destination</span>
              </label>
              <LandmarkOptionDropdown
                id={`field-${placePlaceholder.canonicalKey}`}
                label="Place / Travel Destination"
                options={
                  placePlaceholder.options && placePlaceholder.options.length >= 2
                    ? placePlaceholder.options
                    : orderedLandmarks.map((item) => item.optionValue)
                }
                value={placeValue}
                showManualWhenPreset={false}
                onChange={(next) => onValueChange(placePlaceholder.canonicalKey, next)}
              />
            </div>
          )}

          {/* 3B. Generic Variables Grid (all other Prompt Library pages + any extra vars) */}
          {extraPlaceholders.length > 0 && (
            <div className="wt-generic-vars-grid">
              {extraPlaceholders.map((p, idx) => (
                <StudioGenericField
                  key={p.canonicalKey}
                  placeholder={p}
                  value={customValues[p.canonicalKey] ?? p.defaultValue}
                  inputRef={!isWorldTour && idx === 0 ? firstInputRef : undefined}
                  onChange={(next) => onValueChange(p.canonicalKey, next)}
                />
              ))}
            </div>
          )}

          {/* 4. Primary CTA Button */}
          <button type="button" className="wt-cta-btn" onClick={onCustomizeAndCopy}>
            {copiedCustom ? <Check size={17} /> : <Sparkles size={17} />}
            <span>{copiedCustom ? 'Copied Customized Prompt!' : 'Customize & Copy Prompt'}</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* 3. Popular Destinations Strip (shown for World Tour / landmark prompts) */}
      {hasDestinationsStrip && orderedLandmarks.length > 0 && (
        <section className="wt-destinations-section" aria-label="Popular Destinations">
          <div className="wt-destinations-head">
            <div className="wt-destinations-title">
              <MapPin size={18} />
              <h2>Popular Destinations</h2>
              <span className="wt-destinations-count">{orderedLandmarks.length} Places</span>
            </div>
            <button
              type="button"
              className="wt-view-all-btn"
              onClick={() => setShowAllDestinations((prev) => !prev)}
            >
              <span>{showAllDestinations ? 'Back to Carousel' : 'View All Destinations'}</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {!showAllDestinations ? (
            <div className="wt-carousel-wrap">
              <button
                type="button"
                className="wt-carousel-arrow is-left"
                onClick={() => scrollCarousel(-1)}
                aria-label="Scroll destinations left"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="wt-carousel-track" ref={carouselRef}>
                {orderedLandmarks.map((item) => {
                  const isSelected =
                    activeLandmark?.id === item.id ||
                    placeValue.trim().toLowerCase() === item.optionValue.toLowerCase()
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`wt-dest-card ${isSelected ? 'is-active' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectLandmark(item.optionValue)}
                      title={`${item.name} — ${item.location}`}
                    >
                      <span className="wt-dest-thumb">
                        <img src={item.icon} alt={item.name} loading="lazy" />
                        {isSelected && (
                          <span className="wt-dest-check" aria-hidden="true">
                            <Check size={12} strokeWidth={3} />
                          </span>
                        )}
                      </span>
                      <span className="wt-dest-meta">
                        <span className="wt-dest-name">{item.name}</span>
                        <span className="wt-dest-loc">{item.location}</span>
                      </span>
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                className="wt-carousel-arrow is-right"
                onClick={() => scrollCarousel(1)}
                aria-label="Scroll destinations right"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          ) : (
            <div className="wt-all-dest-panel">
              <div className="wt-all-dest-controls">
                <div className="wt-region-tabs" role="tablist" aria-label="Filter destinations by region">
                  {REGION_FILTERS.map((region) => (
                    <button
                      key={region}
                      type="button"
                      role="tab"
                      aria-selected={selectedRegion === region}
                      className={`wt-region-tab ${selectedRegion === region ? 'is-active' : ''}`}
                      onClick={() => setSelectedRegion(region)}
                    >
                      {region}
                    </button>
                  ))}
                </div>
                <div className="wt-all-dest-search">
                  <Search size={14} />
                  <input
                    type="text"
                    value={destSearch}
                    onChange={(e) => setDestSearch(e.target.value)}
                    placeholder="Search all 50 destinations..."
                    aria-label="Search destinations"
                  />
                  {destSearch && (
                    <button
                      type="button"
                      className="landmark-picker-search-clear"
                      onClick={() => setDestSearch('')}
                      aria-label="Clear destination search"
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
              </div>

              <div className="wt-all-dest-grid">
                {filteredAllLandmarks.map((item) => {
                  const isSelected =
                    activeLandmark?.id === item.id ||
                    placeValue.trim().toLowerCase() === item.optionValue.toLowerCase()
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`wt-dest-card ${isSelected ? 'is-active' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => handleSelectLandmark(item.optionValue)}
                      title={`${item.name} — ${item.location}`}
                    >
                      <span className="wt-dest-thumb">
                        <img src={item.icon} alt={item.name} loading="lazy" />
                        {isSelected && (
                          <span className="wt-dest-check" aria-hidden="true">
                            <Check size={12} strokeWidth={3} />
                          </span>
                        )}
                      </span>
                      <span className="wt-dest-meta">
                        <span className="wt-dest-name">{item.name}</span>
                        <span className="wt-dest-loc">{item.location}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

export const WorldTourPromptView = PromptLibraryStudioView
