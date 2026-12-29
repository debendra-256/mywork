import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Check, ChevronDown, MapPin, PencilLine, Search, X } from 'lucide-react'
import { findLandmarkForValue } from '../data/landmark-icons'
import './PromptVariableField.css'

export interface PromptPlaceholder {
  raw: string
  key: string
  canonicalKey: string
  label: string
  defaultValue: string
  options?: string[]
}

const CUSTOM_OPTION_VALUE = '__custom__'
const PLACEHOLDER_REGEX = /\{\{\s*([^}|]+?)\s*(?:\|\s*([^}]*?)\s*)?\}\}/g

function parsePlaceholderOptions(rawDefault: string | undefined): { defaultValue: string; options?: string[] } {
  const trimmed = (rawDefault ?? '').trim()
  if (!trimmed) return { defaultValue: '' }
  const parts = trimmed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  if (parts.length >= 2) {
    const unique = [...new Set(parts)]
    return {
      defaultValue: unique[0],
      options: unique.length >= 2 ? unique : undefined,
    }
  }
  return { defaultValue: trimmed }
}

export function parsePromptPlaceholders(promptText: string): PromptPlaceholder[] {
  if (!promptText) return []
  const regex = new RegExp(PLACEHOLDER_REGEX.source, 'g')
  const seen = new Map<string, PromptPlaceholder>()
  let match: RegExpExecArray | null

  while ((match = regex.exec(promptText)) !== null) {
    const raw = match[0]
    const rawKey = match[1].trim()
    const { defaultValue, options } = parsePlaceholderOptions(match[2])
    const canonicalKey = rawKey.toUpperCase()

    const existing = seen.get(canonicalKey)
    const nextOptionCount = options?.length ?? 0
    const existingOptionCount = existing?.options?.length ?? 0

    if (!existing) {
      let label = rawKey.replace(/[_-]+/g, ' ').trim()
      if (/^no$/i.test(label)) {
        label = 'Number'
      } else {
        label = label
          .split(' ')
          .map((w) => (w.length > 0 ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
          .join(' ')
      }

      seen.set(canonicalKey, {
        raw,
        key: rawKey,
        canonicalKey,
        label,
        defaultValue,
        ...(options ? { options } : {}),
      })
    } else if (nextOptionCount > existingOptionCount || (!existing.defaultValue && defaultValue)) {
      seen.set(canonicalKey, {
        ...existing,
        defaultValue: defaultValue || existing.defaultValue,
        ...(options ? { options } : {}),
      })
    }
  }

  return Array.from(seen.values())
}

export function applyPromptCustomizations(
  promptText: string,
  values: Record<string, string>,
): string {
  if (!promptText) return ''
  const bestDefaults = new Map<string, string>()
  for (const placeholder of parsePromptPlaceholders(promptText)) {
    if (placeholder.defaultValue) {
      bestDefaults.set(placeholder.canonicalKey, placeholder.defaultValue)
    }
  }
  const regex = new RegExp(PLACEHOLDER_REGEX.source, 'g')
  return promptText.replace(regex, (match, rawKey: string, rawDefault: string | undefined) => {
    const canonicalKey = rawKey.trim().toUpperCase()
    const userVal = values[canonicalKey] ?? values[rawKey.trim()]
    if (userVal !== undefined && userVal.trim() !== '') {
      return userVal
    }
    const { defaultValue } = parsePlaceholderOptions(rawDefault)
    return bestDefaults.get(canonicalKey) || defaultValue || match
  })
}

export function LandmarkOptionDropdown({
  id,
  label,
  options,
  value,
  inputRef,
  showManualWhenPreset = false,
  onChange,
}: {
  id: string
  label: string
  options: readonly string[]
  value: string
  inputRef?: RefObject<HTMLInputElement | null>
  showManualWhenPreset?: boolean
  onChange: (next: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [forceCustomInput, setForceCustomInput] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const localInputRef = useRef<HTMLInputElement>(null)
  const resolvedInputRef = inputRef ?? localInputRef

  const isPresetSelected = options.includes(value)
  const selectedLandmark = useMemo(() => findLandmarkForValue(value), [value])

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((opt) => {
      const lm = findLandmarkForValue(opt)
      return (
        opt.toLowerCase().includes(q) ||
        (lm?.name.toLowerCase().includes(q) ?? false) ||
        (lm?.location.toLowerCase().includes(q) ?? false) ||
        (lm?.region.toLowerCase().includes(q) ?? false)
      )
    })
  }, [options, query])

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    window.setTimeout(() => searchInputRef.current?.focus(), 0)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const showManual = showManualWhenPreset || forceCustomInput || !isPresetSelected

  return (
    <div className="landmark-picker" ref={containerRef}>
      <button
        id={`${id}-select`}
        type="button"
        className={`landmark-picker-trigger ${open ? 'is-open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Choose ${label}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="landmark-picker-thumb" aria-hidden="true">
          {selectedLandmark ? (
            <img src={selectedLandmark.icon} alt="" loading="eager" />
          ) : (
            <MapPin size={16} />
          )}
        </span>
        <span className="landmark-picker-trigger-copy">
          <span className="landmark-picker-trigger-name">
            {selectedLandmark ? selectedLandmark.name : value.trim() || `Select ${label}`}
          </span>
          {selectedLandmark && (
            <span className="landmark-picker-trigger-loc">{selectedLandmark.location}</span>
          )}
        </span>
        <ChevronDown size={15} className="landmark-picker-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="landmark-picker-popover" role="listbox" aria-label={`${label} options`}>
          <div className="landmark-picker-search">
            <Search size={14} />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${options.length} destinations...`}
              aria-label={`Search ${label}`}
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

          <div className="landmark-picker-list">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const lm = findLandmarkForValue(opt)
                const isSelected = value === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`landmark-picker-item ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => {
                      onChange(opt)
                      setForceCustomInput(false)
                      setOpen(false)
                      setQuery('')
                    }}
                  >
                    <span className="landmark-picker-item-thumb">
                      {lm ? (
                        <img src={lm.icon} alt="" loading="lazy" />
                      ) : (
                        <MapPin size={14} />
                      )}
                    </span>
                    <span className="landmark-picker-item-text">
                      <span className="landmark-picker-item-title">{lm ? lm.name : opt}</span>
                      <span className="landmark-picker-item-sub">
                        {lm ? lm.location : opt}
                      </span>
                    </span>
                    {isSelected && (
                      <span className="landmark-picker-check" aria-hidden="true">
                        <Check size={11} />
                      </span>
                    )}
                  </button>
                )
              })
            ) : (
              <div className="landmark-picker-empty">No destinations matching "{query}"</div>
            )}

            <button
              type="button"
              role="option"
              aria-selected={!isPresetSelected}
              className={`landmark-picker-item landmark-picker-item-custom ${!isPresetSelected ? 'is-selected' : ''}`}
              onClick={() => {
                setForceCustomInput(true)
                if (isPresetSelected) onChange('')
                setOpen(false)
                setQuery('')
                window.setTimeout(() => resolvedInputRef.current?.focus(), 0)
              }}
            >
              <span className="landmark-picker-item-thumb">
                <PencilLine size={14} />
              </span>
              <span className="landmark-picker-item-text">
                <span className="landmark-picker-item-title">Custom (manual entry)…</span>
                <span className="landmark-picker-item-sub">Type any destination in the world</span>
              </span>
            </button>
          </div>
        </div>
      )}

      {showManual && (
        <div className="prompt-customizer-input-wrapper landmark-picker-manual-row">
          <input
            id={id}
            ref={resolvedInputRef}
            type="text"
            className="prompt-customizer-text-input"
            value={value}
            placeholder={`Enter custom ${label}...`}
            aria-label={`${label} manual entry`}
            onChange={(e) => onChange(e.target.value)}
          />
          {value && (
            <button
              type="button"
              className="prompt-customizer-clear-btn"
              onClick={() => {
                onChange('')
                window.setTimeout(() => resolvedInputRef.current?.focus(), 0)
              }}
              title="Clear"
              aria-label={`Clear ${label}`}
            >
              <X size={12} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function PromptVariableField({
  placeholder,
  inputId,
  value,
  inputRef,
  onChange,
  customLabel,
  labelIcon,
  hideDefaultTag = false,
  compactLandmarkPicker = false,
}: {
  placeholder: PromptPlaceholder
  inputId: string
  value: string
  inputRef?: RefObject<HTMLInputElement | null>
  onChange: (next: string) => void
  customLabel?: string
  labelIcon?: ReactNode
  hideDefaultTag?: boolean
  compactLandmarkPicker?: boolean
}) {
  const localInputRef = useRef<HTMLInputElement>(null)
  const resolvedInputRef = inputRef ?? localInputRef
  const options = placeholder.options
  const hasOptions = Boolean(options && options.length >= 2)
  const selectedPreset = hasOptions && options!.includes(value) ? value : CUSTOM_OPTION_VALUE

  const isLandmarkDropdown = useMemo(() => {
    if (!options || options.length < 2) return false
    let matched = 0
    for (const opt of options) {
      if (findLandmarkForValue(opt)) {
        matched += 1
        if (matched >= 2) return true
      }
    }
    return false
  }, [options])

  const displayLabel = customLabel ?? placeholder.label

  return (
    <div className="prompt-customizer-field">
      <label htmlFor={hasOptions ? `${inputId}-select` : inputId} className="prompt-customizer-label">
        <span className="field-name" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {labelIcon}
          {displayLabel}
        </span>
        {!hideDefaultTag && placeholder.defaultValue && (
          <span className="field-default-tag" title={`Default: ${placeholder.defaultValue}`}>
            Default: {placeholder.defaultValue}
          </span>
        )}
      </label>

      {isLandmarkDropdown && options ? (
        <LandmarkOptionDropdown
          id={inputId}
          label={displayLabel}
          options={options}
          value={value}
          inputRef={resolvedInputRef}
          showManualWhenPreset={!compactLandmarkPicker}
          onChange={onChange}
        />
      ) : hasOptions ? (
        <div className="prompt-customizer-combo">
          <div className="prompt-customizer-select-wrapper">
            <select
              id={`${inputId}-select`}
              className="prompt-customizer-select prompt-customizer-combo-select"
              value={selectedPreset}
              onChange={(e) => {
                const next = e.target.value
                if (next === CUSTOM_OPTION_VALUE) {
                  if (options!.includes(value)) onChange('')
                  window.setTimeout(() => resolvedInputRef.current?.focus(), 0)
                  return
                }
                onChange(next)
              }}
              aria-label={`Choose ${displayLabel}`}
            >
              {options!.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              <option value={CUSTOM_OPTION_VALUE}>Custom (manual entry)…</option>
            </select>
            <ChevronDown size={14} className="prompt-select-arrow" />
          </div>

          <div className="prompt-customizer-input-wrapper">
            <input
              id={inputId}
              ref={resolvedInputRef}
              type="text"
              className="prompt-customizer-text-input"
              value={value}
              placeholder={`Enter custom ${displayLabel}...`}
              aria-label={`${displayLabel} manual entry`}
              onChange={(e) => onChange(e.target.value)}
            />
            {value && (
              <button
                type="button"
                className="prompt-customizer-clear-btn"
                onClick={() => {
                  onChange('')
                  window.setTimeout(() => resolvedInputRef.current?.focus(), 0)
                }}
                title="Clear"
                aria-label={`Clear ${displayLabel}`}
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="prompt-customizer-input-wrapper">
          <input
            id={inputId}
            ref={resolvedInputRef}
            type="text"
            className="prompt-customizer-text-input"
            value={value}
            placeholder={placeholder.defaultValue || `Enter ${displayLabel}...`}
            onChange={(e) => onChange(e.target.value)}
          />
          {value && (
            <button
              type="button"
              className="prompt-customizer-clear-btn"
              onClick={() => onChange('')}
              title="Clear"
              aria-label={`Clear ${displayLabel}`}
            >
              <X size={12} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
