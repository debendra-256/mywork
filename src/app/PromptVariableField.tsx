import { useRef, type RefObject } from 'react'
import { ChevronDown, X } from 'lucide-react'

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

export function PromptVariableField({
  placeholder,
  inputId,
  value,
  inputRef,
  onChange,
}: {
  placeholder: PromptPlaceholder
  inputId: string
  value: string
  inputRef?: RefObject<HTMLInputElement | null>
  onChange: (next: string) => void
}) {
  const localInputRef = useRef<HTMLInputElement>(null)
  const resolvedInputRef = inputRef ?? localInputRef
  const options = placeholder.options
  const hasOptions = Boolean(options && options.length >= 2)
  const selectedPreset = hasOptions && options!.includes(value) ? value : CUSTOM_OPTION_VALUE

  return (
    <div className="prompt-customizer-field">
      <label htmlFor={hasOptions ? `${inputId}-select` : inputId} className="prompt-customizer-label">
        <span className="field-name">{placeholder.label}</span>
        {placeholder.defaultValue && (
          <span className="field-default-tag" title={`Default: ${placeholder.defaultValue}`}>
            Default: {placeholder.defaultValue}
          </span>
        )}
      </label>

      {hasOptions ? (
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
              aria-label={`Choose ${placeholder.label}`}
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
                  window.setTimeout(() => resolvedInputRef.current?.focus(), 0)
                }}
                title="Clear"
                aria-label={`Clear ${placeholder.label}`}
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
            placeholder={placeholder.defaultValue || `Enter ${placeholder.label}...`}
            onChange={(e) => onChange(e.target.value)}
          />
          {value && (
            <button
              type="button"
              className="prompt-customizer-clear-btn"
              onClick={() => onChange('')}
              title="Clear"
              aria-label={`Clear ${placeholder.label}`}
            >
              <X size={12} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
