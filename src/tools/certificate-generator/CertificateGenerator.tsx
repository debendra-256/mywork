import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import {
  Award,
  Download,
  Image as ImageIcon,
  FileText,
  Search,
  Trash2,
  ShieldCheck,
  X,
  Eye,
  EyeOff,
  Move,
  CheckCircle2,
  SlidersHorizontal,
  Sparkles,
  Palette,
  Type,
  AlignLeft,
  Layers,
  Lock,
} from 'lucide-react'
import type {
  CertificateTemplate,
  CertificateField,
  CertificateCategory,
  WatermarkConfig,
  CertificateLogoItem,
  CertificateFont,
  CertificateTheme,
} from './types'
import {
  DEFAULT_CERTIFICATE_TEMPLATES,
  AWARD_PRESETS,
  type AwardPreset,
  getFormattedCurrentDate,
  loadCertificateTemplates,
  updateSavedCertificateTemplate,
} from './templatesData'
import {
  renderCertificateToCanvas,
  downloadCertificateAsImage,
  downloadCertificateAsPdf,
} from './certificatePdfEngine'
import './CertificateGenerator.css'

const AVAILABLE_FONTS: CertificateFont[] = [
  'Playfair Display',
  'Cinzel',
  'Great Vibes',
  'Montserrat',
  'Merriweather',
  'Alex Brush',
  'Roboto',
  'Georgia',
  'Arial',
]

const CATEGORIES: CertificateCategory[] = [
  'All',
  'Cricket',
  'Corporate',
  'Academic',
  'Sports',
  'Achievement',
  'Appreciation',
  'Training',
]

export default function CertificateGenerator() {
  const [templates, setTemplates] = useState<CertificateTemplate[]>(
    DEFAULT_CERTIFICATE_TEMPLATES
  )
  const [activeTab, setActiveTab] = useState<'templates' | 'generate'>('templates')
  const [selectedTemplate, setSelectedTemplate] = useState<CertificateTemplate>(
    DEFAULT_CERTIFICATE_TEMPLATES[0]
  )
  const [activeFields, setActiveFields] = useState<CertificateField[]>(() => {
    const curDate = getFormattedCurrentDate()
    let initialFields = DEFAULT_CERTIFICATE_TEMPLATES[0].fields.map((f) => {
      const isDate = f.id === 'dateText' || f.isMandatory || f.id.toLowerCase().includes('date')
      return {
        ...f,
        value: isDate ? curDate : f.value,
        isMandatory: isDate ? true : f.isMandatory,
        visible: isDate ? true : f.visible !== false,
      }
    })
    const hasDate = initialFields.some((f) => f.id === 'dateText' || f.isMandatory)
    if (!hasDate) {
      initialFields.push({
        id: 'dateText',
        label: 'Date of Issue',
        value: curDate,
        x: 25,
        y: 1160,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center',
        multiline: false,
        visible: true,
        isMandatory: true,
      })
    }
    return initialFields
  })
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null)
  const [inlineEditingId, setInlineEditingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<CertificateCategory>('All')
  const [currentTheme, setCurrentTheme] = useState<CertificateTheme>('original')
  const [galleryViewMode, setGalleryViewMode] = useState<'with-text' | 'blank'>('with-text')
  const [previewModalTemplate, setPreviewModalTemplate] = useState<CertificateTemplate | null>(null)

  // Proportional responsive scaling of canvas
  const [stageWidth, setStageWidth] = useState(1000)
  const stageRef = useRef<HTMLDivElement>(null)

  // Dragging state for canvas fields
  const [draggingFieldId, setDraggingFieldId] = useState<string | null>(null)
  const dragStartRef = useRef<{
    startX: number
    startY: number
    fieldStartX: number
    fieldStartY: number
  } | null>(null)

  // Resizing state for cover patches
  const [resizingPatch, setResizingPatch] = useState<{
    fieldId: string
    handle: 'e' | 's' | 'se'
    startX: number
    startY: number
    startWidth: number
    startHeight: number
  } | null>(null)

  // Multiple Uploaded Logos / Elements / Watermarks State
  const [logos, setLogos] = useState<CertificateLogoItem[]>([])
  const [selectedLogoId, setSelectedLogoId] = useState<string | null>(null)
  const [draggingLogoId, setDraggingLogoId] = useState<string | null>(null)
  const logoDragStartRef = useRef<{
    startX: number
    startY: number
    logoStartX: number
    logoStartY: number
  } | null>(null)

  // Logo & Watermark fallback state (strictly percentage x & y)
  const [watermark] = useState<WatermarkConfig>({
    enabled: false,
    logoUrl: null,
    logoName: '',
    isWatermark: false,
    position: 'top-left',
    opacity: 0.95,
    scale: 0.85,
    x: 18,
    y: 15,
    grayscale: false,
    rotation: 0,
    layerOrder: 'behind',
  })

  // Sidebar Subtab in Studio: 'fields' | 'watermark' | 'export'
  const [sidebarTab, setSidebarTab] = useState<'fields' | 'watermark' | 'export'>('fields')

  // Notification for save structure
  const [structureSavedNotice, setStructureSavedNotice] = useState(false)

  // Export state
  const [isDownloading, setIsDownloading] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState<'png' | 'pdf' | null>(null)
  const [exportQuality, setExportQuality] = useState<'hd' | '4k'>('hd')

  const logoInputRef = useRef<HTMLInputElement>(null)

  // 1. Inject Google Fonts for Certificates
  useEffect(() => {
    const fontLinkId = 'cert-google-fonts'
    if (!document.getElementById(fontLinkId)) {
      const link = document.createElement('link')
      link.id = fontLinkId
      link.rel = 'stylesheet'
      link.href =
        'https://fonts.googleapis.com/css2?family=Alex+Brush&family=Cinzel:wght@400;600;700;800&family=Great+Vibes&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&family=Montserrat:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,700&display=swap'
      document.head.appendChild(link)
    }
  }, [])

  // 2. Measure canvas stage width to calculate true proportional font & element scaling
  useEffect(() => {
    if (!stageRef.current) return
    const updateSize = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.clientWidth)
      }
    }
    updateSize()
    const ro = new ResizeObserver(updateSize)
    ro.observe(stageRef.current)
    return () => ro.disconnect()
  }, [activeTab])

  // Scale ratio: Canvas live width / standard 1920 base width
  const stageScale = Math.max(0.2, stageWidth / 1920)

  // 3. Load all templates from templates.json and localStorage
  useEffect(() => {
    void loadCertificateTemplates().then((list: CertificateTemplate[]) => {
      setTemplates(list)
      if (list && list.length > 0) {
        const defaultTpl = list.find((t: CertificateTemplate) => t.id === 'employee-of-the-year') || list[0]
        setSelectedTemplate(defaultTpl)
        const curDate = getFormattedCurrentDate()
        const initializedFields = JSON.parse(JSON.stringify(defaultTpl.fields)).map((f: CertificateField) => {
          const isDate = f.id === 'dateText' || f.isMandatory || f.id.toLowerCase().includes('date')
          return {
            ...f,
            value: isDate ? curDate : f.value,
            isMandatory: isDate ? true : f.isMandatory,
            visible: isDate ? true : f.visible !== false,
          }
        })
        const hasDate = initializedFields.some((f: CertificateField) => f.id === 'dateText' || f.isMandatory)
        if (!hasDate) {
          initializedFields.push({
            id: 'dateText',
            label: 'Date of Issue',
            value: curDate,
            x: 25,
            y: 1160,
            fontSize: 20,
            fontFamily: 'Montserrat',
            fontWeight: '600',
            color: '#0f172a',
            align: 'center',
            multiline: false,
            visible: true,
            isMandatory: true,
          })
        }
        setActiveFields(initializedFields)
      }
    })
  }, [])

  // Handle switching template to edit in generator (enforces mandatory date)
  const handleSelectTemplateForEdit = (template: CertificateTemplate) => {
    setSelectedTemplate(template)
    const curDate = getFormattedCurrentDate()
    // Deep clone fields with visible=true default and auto current date
    let clonedFields: CertificateField[] = JSON.parse(JSON.stringify(template.fields)).map(
      (f: CertificateField) => {
        const isDate = f.id === 'dateText' || f.isMandatory || f.id.toLowerCase().includes('date')
        return {
          ...f,
          value: isDate ? curDate : f.value,
          isMandatory: isDate ? true : f.isMandatory,
          visible: isDate ? true : f.visible !== false,
        }
      }
    )
    const hasDate = clonedFields.some(
      (f) => f.id === 'dateText' || f.isMandatory || f.id.toLowerCase().includes('date')
    )
    if (!hasDate) {
      clonedFields.push({
        id: 'dateText',
        label: 'Date of Issue',
        value: curDate,
        x: 25,
        y: 1160,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center',
        multiline: false,
        visible: true,
        isMandatory: true,
      })
    }
    setActiveFields(clonedFields)
    setSelectedFieldId(clonedFields[0]?.id || null)
    setActiveTab('generate')
    setSidebarTab('fields')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Filter templates in Gallery view
  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      const matchesSearch =
        tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tpl.category.toLowerCase().includes(searchQuery.toLowerCase())
      if (selectedCategory === 'All') return matchesSearch
      return matchesSearch && tpl.category === selectedCategory
    })
  }, [templates, searchQuery, selectedCategory])

  // Update a field's value or styling
  const updateField = (id: string, updates: Partial<CertificateField>) => {
    setActiveFields((prev) =>
      prev.map((field) => (field.id === id ? { ...field, ...updates } : field))
    )
  }

  // Toggle field visibility (prevents hiding mandatory date field)
  const toggleFieldVisibility = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const target = activeFields.find((f) => f.id === id)
    if (target && (target.isMandatory || target.id === 'dateText')) {
      alert('The Date field is mandatory on all certificate templates and cannot be hidden.')
      return
    }
    setActiveFields((prev) =>
      prev.map((f) => (f.id === id ? { ...f, visible: f.visible === false } : f))
    )
  }

  // Add a new single-line text field (no automatic wrapping)
  const handleAddSingleLineText = () => {
    const newField: CertificateField = {
      id: `text_single_${Date.now()}`,
      label: 'Single-line Text',
      value: 'Single Line Text',
      x: 50,
      y: 700,
      fontSize: 32,
      fontFamily: 'Montserrat',
      fontWeight: '600',
      color: '#0f172a',
      align: 'center',
      multiline: false,
      visible: true,
    }
    setActiveFields((prev) => [...prev, newField])
    setSelectedFieldId(newField.id)
    setInlineEditingId(newField.id)
    setSidebarTab('fields')
  }

  // Add a new multiline text field (with auto wrapping & configurable max width)
  const handleAddMultilineText = () => {
    const newField: CertificateField = {
      id: `text_multi_${Date.now()}`,
      label: 'Multiline Text',
      value:
        'Enter your multiline citation or description here that wraps automatically across lines.',
      x: 50,
      y: 750,
      fontSize: 22,
      fontFamily: 'Playfair Display',
      fontWeight: '400',
      color: '#1e293b',
      align: 'center',
      maxWidth: 1200,
      lineHeight: 1.5,
      multiline: true,
      visible: true,
    }
    setActiveFields((prev) => [...prev, newField])
    setSelectedFieldId(newField.id)
    setInlineEditingId(newField.id)
    setSidebarTab('fields')
  }

  // Add a draggable and resizable Cover Patch box to cover existing text/graphics
  const handleAddCoverPatch = () => {
    const newPatch: CertificateField = {
      id: `patch_${Date.now()}`,
      label: 'Cover Patch Box',
      value: '',
      x: 50,
      y: 600,
      fontSize: 18,
      fontFamily: 'Montserrat',
      color: '#0f172a',
      align: 'center',
      isCoverPatch: true,
      patchWidth: 420,
      patchHeight: 90,
      patchColor: '#ffffff',
      patchBorderWidth: 0,
      patchRadius: 4,
      patchOpacity: 1,
      visible: true,
    }
    setActiveFields((prev) => [...prev, newPatch])
    setSelectedFieldId(newPatch.id)
    setSidebarTab('fields')
  }


  // Clear all text fields but always retain mandatory date field
  const handleClearAllFields = () => {
    if (confirm('Clear all text fields from this certificate? (Mandatory Date field will be retained)')) {
      const curDate = getFormattedCurrentDate()
      setActiveFields((prev) => {
        const mandatoryOnes = prev.filter(
          (f) => f.isMandatory || f.id === 'dateText' || f.id.toLowerCase().includes('date')
        )
        if (mandatoryOnes.length > 0) {
          return mandatoryOnes.map((f) => ({ ...f, visible: true, value: f.value || curDate }))
        }
        return [
          {
            id: 'dateText',
            label: 'Date of Issue',
            value: curDate,
            x: 25,
            y: 1160,
            fontSize: 20,
            fontFamily: 'Montserrat',
            fontWeight: '600',
            color: '#0f172a',
            align: 'center',
            multiline: false,
            visible: true,
            isMandatory: true,
          },
        ]
      })
      setSelectedFieldId(null)
    }
  }

  // Delete a field (prevent deletion of mandatory date field)
  const handleDeleteField = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const target = activeFields.find((f) => f.id === id)
    if (target && (target.isMandatory || target.id === 'dateText')) {
      alert('The Date field is mandatory for all certificate templates and cannot be deleted.')
      return
    }
    setActiveFields((prev) => prev.filter((f) => f.id !== id))
    if (selectedFieldId === id) setSelectedFieldId(null)
    if (inlineEditingId === id) setInlineEditingId(null)
  }

  // Reset fields to template original (enforces mandatory date)
  const handleResetFields = () => {
    if (confirm('Reset all fields back to template defaults?')) {
      const curDate = getFormattedCurrentDate()
      let resetFields = JSON.parse(JSON.stringify(selectedTemplate.fields)).map(
        (f: CertificateField) => {
          const isDate = f.id === 'dateText' || f.isMandatory || f.id.toLowerCase().includes('date')
          return {
            ...f,
            value: isDate ? curDate : f.value,
            isMandatory: isDate ? true : f.isMandatory,
            visible: isDate ? true : f.visible !== false,
          }
        }
      )
      const hasDate = resetFields.some((f: CertificateField) => f.id === 'dateText' || f.isMandatory)
      if (!hasDate) {
        resetFields.push({
          id: 'dateText',
          label: 'Date of Issue',
          value: curDate,
          x: 25,
          y: 1160,
          fontSize: 20,
          fontFamily: 'Montserrat',
          fontWeight: '600',
          color: '#0f172a',
          align: 'center',
          multiline: false,
          visible: true,
          isMandatory: true,
        })
      }
      setActiveFields(resetFields)
      setSelectedFieldId(selectedTemplate.fields[0]?.id || null)
    }
  }

  // Save Current Template Structure (positions, font sizes, visibility)
  const handleSaveStructure = () => {
    const updatedTemplate: CertificateTemplate = {
      ...selectedTemplate,
      fields: activeFields,
    }
    setSelectedTemplate(updatedTemplate)
    updateSavedCertificateTemplate(updatedTemplate)

    // Update in templates gallery list
    setTemplates((prev) =>
      prev.map((t) => (t.id === updatedTemplate.id ? updatedTemplate : t))
    )

    setStructureSavedNotice(true)
    setTimeout(() => setStructureSavedNotice(false), 3500)
  }

  // 1-Click Award Preset Helper
  const handleApplyAwardPreset = (preset: AwardPreset) => {
    setActiveFields((prev) => {
      let hasAwardTitle = false
      let hasDesc = false
      const updated = prev.map((f) => {
        if (f.id === 'awardTitle' || f.id === 'title') {
          hasAwardTitle = true
          return { ...f, value: preset.awardTitle, visible: true }
        }
        if (f.id === 'description') {
          hasDesc = true
          return { ...f, value: preset.description, visible: true }
        }
        return f
      })
      if (!hasAwardTitle) {
        updated.push({
          id: 'awardTitle',
          label: 'Award Banner Text',
          value: preset.awardTitle,
          x: 50,
          y: 395,
          fontSize: 34,
          fontFamily: 'Montserrat',
          fontWeight: '700',
          color: '#facc15',
          align: 'center',
          visible: true,
        })
      }
      if (!hasDesc) {
        updated.push({
          id: 'description',
          label: 'Achievement Details',
          value: preset.description,
          x: 50,
          y: 755,
          fontSize: 22,
          fontFamily: 'Playfair Display',
          color: '#1e293b',
          align: 'center',
          maxWidth: 1280,
          visible: true,
        })
      }
      return updated
    })
  }

  // Quick Font Pairing Helper
  const handleApplyFontPairing = (
    headingFont: string,
    recipientFont: string,
    bodyFont: string
  ) => {
    setActiveFields((prev) =>
      prev.map((f) => {
        if (f.id === 'awardTitle' || f.id === 'title' || f.id === 'headerSub') {
          return { ...f, fontFamily: headingFont }
        }
        if (f.id === 'recipientName') {
          return { ...f, fontFamily: recipientFont }
        }
        if (f.id === 'description' || f.id === 'subtitle') {
          return { ...f, fontFamily: bodyFont }
        }
        return f
      })
    )
  }

  // ==============================================================
  // 4 MARKED CERTIFICATE FIELDS HELPERS (Banner, Name, Date, Signatory)
  // ==============================================================
  const getFieldValue = (id: string, defaultVal: string = ''): string => {
    const f = activeFields.find((item) => item.id === id)
    if (f) return f.value
    // Smart fallbacks
    if (id === 'awardTitle') {
      const f2 = activeFields.find((item) => item.id === 'title')
      if (f2) return f2.value
    }
    if (id === 'recipientName') {
      const f2 = activeFields.find((item) => item.id.toLowerCase().includes('recipient'))
      if (f2) return f2.value
    }
    if (id === 'dateText') {
      const f2 = activeFields.find((item) => item.id.toLowerCase().includes('date'))
      if (f2) return f2.value
    }
    if (id === 'sign1Title') {
      const f2 = activeFields.find((item) => item.id.toLowerCase().includes('sign'))
      if (f2) return f2.value
    }
    return defaultVal
  }

  const setOrUpdateMarkedField = (
    id: string,
    newVal: string,
    fieldDefaults: Partial<CertificateField>
  ) => {
    setActiveFields((prev) => {
      const idx = prev.findIndex((f) => f.id === id)
      if (idx >= 0) {
        const updated = [...prev]
        updated[idx] = {
          ...updated[idx],
          value: newVal,
          visible: true,
        }
        return updated
      }
      if (id === 'awardTitle') {
        const aliasIdx = prev.findIndex((f) => f.id === 'title')
        if (aliasIdx >= 0) {
          const updated = [...prev]
          updated[aliasIdx] = {
            ...updated[aliasIdx],
            value: newVal,
            visible: true,
          }
          return updated
        }
      }
      const newField: CertificateField = {
        id,
        label: fieldDefaults.label || 'Field',
        value: newVal,
        x: fieldDefaults.x ?? 50,
        y: fieldDefaults.y ?? 500,
        fontSize: fieldDefaults.fontSize ?? 28,
        fontFamily: fieldDefaults.fontFamily ?? 'Montserrat',
        fontWeight: fieldDefaults.fontWeight ?? 'normal',
        color: fieldDefaults.color ?? '#0f172a',
        align: fieldDefaults.align ?? 'center',
        bgColor: fieldDefaults.bgColor ?? '#ffffff',
        bgPadding: fieldDefaults.bgPadding ?? 6,
        visible: true,
        ...fieldDefaults,
      }
      return [...prev, newField]
    })
  }

  const handleAlign4MarkedFields = () => {
    const awardVal = getFieldValue('awardTitle', 'BEST EMPLOYEE OF THE YEAR')
    const recipientVal = getFieldValue('recipientName', 'Debendra Das')
    const dateVal = getFieldValue('dateText', 'December 31, 2026')
    const signVal = getFieldValue('sign1Title', 'Director / CEO')

    const marked4: CertificateField[] = [
      {
        id: 'awardTitle',
        label: 'Award Banner Text',
        value: awardVal,
        x: 50,
        y: 395,
        fontSize: 34,
        fontFamily: 'Montserrat',
        fontWeight: '700',
        color: '#fbbf24',
        align: 'center',
        bgColor: '#0f224a',
        bgPadding: 10,
        visible: true,
      },
      {
        id: 'recipientName',
        label: 'Recipient Name',
        value: recipientVal,
        x: 50,
        y: 605,
        fontSize: 76,
        fontFamily: 'Great Vibes',
        fontWeight: 'normal',
        color: '#0f172a',
        align: 'center',
        visible: true,
      },
      {
        id: 'dateText',
        label: 'Date of Issue',
        value: dateVal,
        x: 25,
        y: 1160,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center',
        visible: true,
      },
      {
        id: 'sign1Title',
        label: 'Authorized Signatory',
        value: signVal,
        x: 75,
        y: 1160,
        fontSize: 20,
        fontFamily: 'Montserrat',
        fontWeight: '600',
        color: '#0f172a',
        align: 'center',
        visible: true,
      },
    ]

    setActiveFields((prev) => {
      const extraCustom = prev.filter(
        (f) =>
          f.id.startsWith('custom_') ||
          f.id.startsWith('mask_') ||
          f.id === 'description'
      )
      return [...marked4, ...extraCustom]
    })
    setSelectedFieldId('recipientName')
    setStructureSavedNotice(true)
    setTimeout(() => setStructureSavedNotice(false), 3500)
  }

  // ==============================================================
  // DRAG & MOVE FIELD DIRECTLY ON STAGE CANVAS
  // ==============================================================
  const handleFieldMouseDown = (
    fieldId: string,
    e: React.MouseEvent | React.TouchEvent
  ) => {
    // If user is currently typing inside the inline input, don't initiate drag
    if (inlineEditingId === fieldId) return

    e.stopPropagation()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

    const field = activeFields.find((f) => f.id === fieldId)
    if (!field) return

    setSelectedFieldId(fieldId)
    setDraggingFieldId(fieldId)

    dragStartRef.current = {
      startX: clientX,
      startY: clientY,
      fieldStartX: field.x,
      fieldStartY: field.y,
    }
  }

  // Resizing a cover patch box on stage
  const handleResizeMouseDown = (
    fieldId: string,
    handle: 'e' | 's' | 'se',
    e: React.MouseEvent | React.TouchEvent
  ) => {
    e.stopPropagation()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
    const field = activeFields.find((f) => f.id === fieldId)
    if (!field) return

    setSelectedFieldId(fieldId)
    setResizingPatch({
      fieldId,
      handle,
      startX: clientX,
      startY: clientY,
      startWidth: field.patchWidth || 420,
      startHeight: field.patchHeight || 90,
    })
  }

  const handleStageMouseMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!stageRef.current) return
      const rect = stageRef.current.getBoundingClientRect()
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

      // 1. Dragging a field or patch
      if (draggingFieldId && dragStartRef.current) {
        const deltaX = clientX - dragStartRef.current.startX
        const deltaY = clientY - dragStartRef.current.startY

        // Convert deltas to field coordinates
        const deltaXPercent = (deltaX / rect.width) * 100
        const deltaYPixels = (deltaY / rect.height) * 1358

        const newX = Math.round(
          Math.max(5, Math.min(95, dragStartRef.current.fieldStartX + deltaXPercent))
        )
        const newY = Math.round(
          Math.max(40, Math.min(1318, dragStartRef.current.fieldStartY + deltaYPixels))
        )

        setActiveFields((prev) =>
          prev.map((f) => (f.id === draggingFieldId ? { ...f, x: newX, y: newY } : f))
        )
      }

      // 2. Dragging any uploaded logo / watermark element
      if (draggingLogoId && logoDragStartRef.current) {
        const deltaX = clientX - logoDragStartRef.current.startX
        const deltaY = clientY - logoDragStartRef.current.startY

        const deltaXPercent = (deltaX / rect.width) * 100
        const deltaYPercent = (deltaY / rect.height) * 100

        const newX = Math.round(
          Math.max(2, Math.min(98, logoDragStartRef.current.logoStartX + deltaXPercent))
        )
        const newY = Math.round(
          Math.max(2, Math.min(98, logoDragStartRef.current.logoStartY + deltaYPercent))
        )

        setLogos((prev) =>
          prev.map((l) => (l.id === draggingLogoId ? { ...l, x: newX, y: newY } : l))
        )
      }

      // 3. Resizing a cover patch (extend width and height)
      if (resizingPatch) {
        const deltaX = clientX - resizingPatch.startX
        const deltaY = clientY - resizingPatch.startY
        const scale = 1920 / rect.width
        const scaledDeltaX = deltaX * scale
        const scaledDeltaY = deltaY * scale

        setActiveFields((prev) =>
          prev.map((f) => {
            if (f.id === resizingPatch.fieldId) {
              const newW = Math.max(
                40,
                Math.min(1850, Math.round(resizingPatch.startWidth + scaledDeltaX))
              )
              const newH = Math.max(
                20,
                Math.min(1200, Math.round(resizingPatch.startHeight + scaledDeltaY))
              )
              return {
                ...f,
                patchWidth:
                  resizingPatch.handle === 'e' || resizingPatch.handle === 'se'
                    ? newW
                    : f.patchWidth,
                patchHeight:
                  resizingPatch.handle === 's' || resizingPatch.handle === 'se'
                    ? newH
                    : f.patchHeight,
              }
            }
            return f
          })
        )
      }
    },
    [draggingFieldId, draggingLogoId, resizingPatch]
  )

  const handleStageMouseUp = useCallback(() => {
    setDraggingFieldId(null)
    dragStartRef.current = null
    setDraggingLogoId(null)
    logoDragStartRef.current = null
    setResizingPatch(null)
  }, [])

  useEffect(() => {
    if (draggingFieldId || draggingLogoId || resizingPatch) {
      window.addEventListener('mousemove', handleStageMouseMove)
      window.addEventListener('mouseup', handleStageMouseUp)
      window.addEventListener('touchmove', handleStageMouseMove)
      window.addEventListener('touchend', handleStageMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleStageMouseMove)
        window.removeEventListener('mouseup', handleStageMouseUp)
        window.removeEventListener('touchmove', handleStageMouseMove)
        window.removeEventListener('touchend', handleStageMouseUp)
      }
    }
  }, [draggingFieldId, draggingLogoId, resizingPatch, handleStageMouseMove, handleStageMouseUp])

  // Logo Drag on Stage
  const handleLogoMouseDown = (id: string, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

    const targetLogo = logos.find((l) => l.id === id)
    if (!targetLogo) return

    setSelectedLogoId(id)
    setDraggingLogoId(id)
    logoDragStartRef.current = {
      startX: clientX,
      startY: clientY,
      logoStartX: targetLogo.x,
      logoStartY: targetLogo.y,
    }
  }

  // Handle Logo Upload (Supports uploading multiple logos / watermark elements - more than 4)
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    files.forEach((file, index) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const newLogoId = `logo_${Date.now()}_${index}_${Math.random().toString(36).substring(2, 6)}`
          const cascadeOffset = (logos.length + index) % 5
          const newLogo: CertificateLogoItem = {
            id: newLogoId,
            name: file.name,
            url: reader.result as string,
            enabled: true,
            isWatermark: false,
            opacity: 0.95,
            scale: 0.85,
            x: 18 + cascadeOffset * 15,
            y: 15 + cascadeOffset * 8,
            grayscale: false,
            rotation: 0,
            layerOrder: 'behind',
          }
          setLogos((prev) => [...prev, newLogo])
          setSelectedLogoId(newLogoId)
        }
      }
      reader.readAsDataURL(file)
    })
    setSidebarTab('watermark')
    if (e.target) e.target.value = ''
  }

  // Update a specific logo
  const updateLogo = (id: string, updates: Partial<CertificateLogoItem>) => {
    setLogos((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)))
  }

  // Remove a logo
  const handleRemoveLogo = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setLogos((prev) => {
      const remaining = prev.filter((l) => l.id !== id)
      if (selectedLogoId === id) {
        setSelectedLogoId(remaining[0]?.id || null)
      }
      return remaining
    })
  }

  // Toggle visibility of a logo
  const toggleLogoVisibility = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation()
    setLogos((prev) => prev.map((l) => (l.id === id ? { ...l, enabled: !l.enabled } : l)))
  }

  // HD PNG Download
  const handleDownloadPng = async () => {
    setIsDownloading(true)
    try {
      // Ensure mandatory date field is never blank
      const dateField = activeFields.find((f) => f.id === 'dateText' || f.isMandatory)
      if (dateField && !dateField.value.trim()) {
        dateField.value = getFormattedCurrentDate()
      }

      const scale = exportQuality === '4k' ? 2 : 1
      const canvas = await renderCertificateToCanvas(
        selectedTemplate,
        watermark,
        activeFields,
        { scale, theme: currentTheme },
        logos
      )
      const recipientField = activeFields.find((f) => f.id === 'recipientName')
      const safeName = recipientField?.value
        ? recipientField.value.trim().replace(/[^a-z0-9]/gi, '_').toLowerCase()
        : 'certificate'
      const filename = `${safeName}_${exportQuality.toUpperCase()}_certificate.png`

      await downloadCertificateAsImage(canvas, filename)
      setDownloadSuccess('png')
      setTimeout(() => setDownloadSuccess(null), 3000)
    } catch (err) {
      console.error('Download PNG failed:', err)
      alert('Failed to download image. Please try again.')
    } finally {
      setIsDownloading(false)
    }
  }

  // PDF Download (A4 Landscape Print Quality)
  const handleDownloadPdf = async () => {
    setIsDownloading(true)
    try {
      // Ensure mandatory date field is never blank
      const dateField = activeFields.find((f) => f.id === 'dateText' || f.isMandatory)
      if (dateField && !dateField.value.trim()) {
        dateField.value = getFormattedCurrentDate()
      }

      const canvas = await renderCertificateToCanvas(
        selectedTemplate,
        watermark,
        activeFields,
        { scale: 1.5, theme: currentTheme },
        logos
      )
      const recipientField = activeFields.find((f) => f.id === 'recipientName')
      const safeName = recipientField?.value
        ? recipientField.value.trim().replace(/[^a-z0-9]/gi, '_').toLowerCase()
        : 'certificate'
      const filename = `${safeName}_certificate.pdf`

      await downloadCertificateAsPdf(canvas, filename)
      setDownloadSuccess('pdf')
      setTimeout(() => setDownloadSuccess(null), 3000)
    } catch (err) {
      console.error('Download PDF failed:', err)
      alert('Failed to generate PDF. Please try again.')
    } finally {
      setIsDownloading(false)
    }
  }

  const selectedField = activeFields.find((f) => f.id === selectedFieldId)

  return (
    <div className="cert-tool-container" onClick={() => setSelectedFieldId(null)}>
      {/* Top Header & Tab Navigation */}
      <header className="cert-header" onClick={(e) => e.stopPropagation()}>
        <div className="cert-header-content">
          <div className="cert-title-group">
            <div className="cert-icon-badge">
              <Award size={24} />
            </div>
            <div>
              <h1>Certificate Studio & Generator</h1>
              <p>Professional certificate designer • Live drag & drop typography, seals & watermarks in HD</p>
            </div>
          </div>

          <div className="cert-nav-tabs">
            <button
              type="button"
              className={`cert-tab-btn ${activeTab === 'templates' ? 'active' : ''}`}
              onClick={() => setActiveTab('templates')}
            >
              <FileText size={16} /> Certificate Templates
              <span className="cert-tab-count-pill">{templates.length}</span>
            </button>
            <button
              type="button"
              className={`cert-tab-btn ${activeTab === 'generate' ? 'active' : ''}`}
              onClick={() => setActiveTab('generate')}
            >
              <SlidersHorizontal size={16} /> Generator Studio
              <span className="cert-live-dot" title="Live Studio Active" />
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================
          VIEW 1: CERTIFICATE TEMPLATES GALLERY
          ========================================================= */}
      {activeTab === 'templates' && (
        <main className="cert-gallery-view" onClick={(e) => e.stopPropagation()}>
          <div className="cert-gallery-hero">
            <div className="cert-hero-badge">
              <Sparkles size={14} /> 100% Free & Customizable Certificate Maker
            </div>
            <h2>Professional Certificate Templates</h2>
            <p>
              Handcrafted, clean background certificates for sports, cricket, corporate milestones, academics, and honors.
              Select any design below to customize names, awards, dates, and background watermarks.
            </p>
          </div>

          <div className="cert-filter-bar">
            <div className="cert-search-box">
              <Search size={18} className="cert-search-icon" />
              <input
                type="text"
                placeholder="Search templates by title or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="cert-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="cert-search-clear-btn"
                  onClick={() => setSearchQuery('')}
                  title="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="cert-category-chips">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`cert-cat-chip ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="cert-preview-toggle-group">
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b' }}>Preview:</span>
              <button
                type="button"
                className={`cert-theme-btn ${galleryViewMode === 'with-text' ? 'active' : ''}`}
                onClick={() => setGalleryViewMode('with-text')}
                title="Preview certificate with typography and sample text"
              >
                <Sparkles size={13} /> Full Design
              </button>
              <button
                type="button"
                className={`cert-theme-btn ${galleryViewMode === 'blank' ? 'active' : ''}`}
                onClick={() => setGalleryViewMode('blank')}
                title="Preview certificate clean background frame"
              >
                <ImageIcon size={13} /> Blank Frame
              </button>
            </div>
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="cert-empty-state">
              <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#334155', margin: '0 0 8px' }}>
                No matching certificate templates found.
              </p>
              <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '0 0 16px' }}>
                Try searching for "Cricket", "Employee", "Academic", or click reset.
              </p>
              <button
                type="button"
                className="cert-card-btn"
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('All')
                }}
                style={{ width: 'auto', padding: '9px 20px', margin: '0 auto' }}
              >
                Reset all filters
              </button>
            </div>
          ) : (
            <div className="cert-grid">
              {filteredTemplates.map((template) => {
                const categoryClass = `cert-badge-${template.category.toLowerCase().replace(/\s+/g, '-')}`
                const visibleCount = template.fields.filter((f) => f.visible !== false).length
                const awardText =
                  template.fields.find((f) => f.id === 'awardTitle' || f.id === 'title')?.value || template.title
                const recipientText =
                  template.fields.find((f) => f.id === 'recipientName')?.value || 'Recipient Name'
                const descText =
                  template.fields.find((f) => f.id === 'description')?.value || ''

                return (
                  <div key={template.id} className="cert-card">
                    <div
                      className="cert-card-preview"
                      onClick={() => handleSelectTemplateForEdit(template)}
                      title="Click to customize this certificate template in Studio"
                    >
                      <img
                        src={template.background}
                        alt={template.title}
                        loading="lazy"
                        className="cert-card-bg-img"
                      />
                      {galleryViewMode === 'with-text' && (
                        <div className="cert-card-overlay-text">
                          <div className="cert-card-mini-title">
                            {awardText}
                          </div>
                          <div className="cert-card-mini-name">
                            {recipientText}
                          </div>
                          {descText && (
                            <div className="cert-card-mini-desc">
                              {descText.substring(0, 95)}...
                            </div>
                          )}
                        </div>
                      )}
                      <span className={`cert-card-badge ${categoryClass}`}>
                        {template.category}
                      </span>
                      <div className="cert-card-hover-overlay">
                        <span className="cert-card-hover-pill">
                          <SlidersHorizontal size={14} /> Customize in Studio
                        </span>
                      </div>
                    </div>

                    <div className="cert-card-body">
                      <h3 className="cert-card-title">{template.title}</h3>
                      <div className="cert-card-meta">
                        <span className="cert-meta-field-count">{visibleCount} Editable Fields</span>
                        <span>•</span>
                        <span>HD Print Ready</span>
                      </div>
                      <div className="cert-card-actions">
                        <button
                          type="button"
                          className="cert-card-preview-btn"
                          onClick={() => setPreviewModalTemplate(template)}
                          title="Preview full size certificate"
                        >
                          <Eye size={15} /> Preview
                        </button>
                        <button
                          type="button"
                          className="cert-card-btn"
                          onClick={() => handleSelectTemplateForEdit(template)}
                          title="Open template in studio editor"
                        >
                          <SlidersHorizontal size={15} /> Customize
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </main>
      )}

      {/* QUICK PREVIEW MODAL ("HOW THE CERTIFICATE LOOKS LIKE") */}
      {previewModalTemplate && (
        <div
          className="cert-preview-modal-backdrop"
          onClick={() => setPreviewModalTemplate(null)}
        >
          <div className="cert-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cert-preview-modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  {previewModalTemplate.title}
                </h3>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  Category: {previewModalTemplate.category} • Standard 1920×1358 HD Vector Frame
                </span>
              </div>
              <button
                type="button"
                className="cert-tool-action-btn"
                onClick={() => setPreviewModalTemplate(null)}
                style={{ padding: '6px 8px' }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="cert-preview-modal-body">
              <div className="cert-preview-modal-stage">
                <img
                  src={previewModalTemplate.background}
                  alt={previewModalTemplate.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'fill',
                    position: 'absolute',
                    inset: 0,
                  }}
                />
                {previewModalTemplate.fields.map((f) => {
                  if (f.visible === false) return null
                  const topPercent = (f.y / (previewModalTemplate.defaultHeight || 1358)) * 100
                  const leftPercent = f.x
                  const modalScale = 860 / 1920

                  if (f.isCoverPatch) {
                    return (
                      <div
                        key={f.id}
                        style={{
                          position: 'absolute',
                          top: `${topPercent}%`,
                          left: `${leftPercent}%`,
                          transform: 'translate(-50%, -50%)',
                          width: `${Math.round((f.patchWidth || 420) * modalScale)}px`,
                          height: `${Math.round((f.patchHeight || 90) * modalScale)}px`,
                          backgroundColor: f.patchColor || '#ffffff',
                          borderRadius: `${Math.round((f.patchRadius || 0) * modalScale)}px`,
                          opacity: f.patchOpacity ?? 1,
                          border: f.patchBorderWidth
                            ? `${Math.max(1, Math.round(f.patchBorderWidth * modalScale))}px solid ${f.patchBorderColor || '#cbd5e1'}`
                            : 'none',
                          pointerEvents: 'none',
                        }}
                      />
                    )
                  }

                  if (!f.value) return null
                  const isMulti = f.multiline === true || (f.multiline === undefined && Boolean(f.maxWidth))
                  return (
                    <div
                      key={f.id}
                      style={{
                        position: 'absolute',
                        top: `${topPercent}%`,
                        left: `${leftPercent}%`,
                        transform:
                          f.align === 'center'
                            ? 'translate(-50%, -50%)'
                            : f.align === 'right'
                              ? 'translate(-100%, -50%)'
                              : 'translate(0, -50%)',
                        fontFamily: `'${f.fontFamily}', serif, sans-serif`,
                        fontSize: `${Math.round(f.fontSize * modalScale)}px`,
                        fontWeight: f.fontWeight || 'normal',
                        fontStyle: f.fontStyle || 'normal',
                        color: f.color || '#0f172a',
                        textAlign: f.align || 'center',
                        letterSpacing: f.letterSpacing
                          ? `${f.letterSpacing * modalScale}px`
                          : undefined,
                        maxWidth: isMulti && f.maxWidth ? `${f.maxWidth * modalScale}px` : undefined,
                        whiteSpace: isMulti ? 'pre-wrap' : 'nowrap',
                        pointerEvents: 'none',
                      }}
                    >
                      {f.value}
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="cert-preview-modal-footer">
              <button
                type="button"
                className="cert-tool-action-btn"
                onClick={() => setPreviewModalTemplate(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="cert-card-btn"
                style={{ width: 'auto', padding: '9px 20px' }}
                onClick={() => {
                  const tpl = previewModalTemplate
                  setPreviewModalTemplate(null)
                  handleSelectTemplateForEdit(tpl)
                }}
              >
                <SlidersHorizontal size={15} /> Customize This Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          VIEW 2: GENERATE CERTIFICATE (STUDIO EDITOR)
          ========================================================= */}
      {activeTab === 'generate' && (
        <main className="cert-studio-layout" onClick={(e) => e.stopPropagation()}>
          {/* Canvas Preview Area */}
          <section className="cert-canvas-container">
            {/* LOOK & APPEARANCE BAR: AWARD PRESET & THEME COLOR */}
            <div className="cert-look-bar">
              <div className="cert-look-bar-left">
                <div className="cert-look-label">
                  <Sparkles size={15} style={{ color: '#eab308' }} />
                  <span>Award Preset:</span>
                </div>
                <select
                  className="cert-award-preset-select"
                  onChange={(e) => {
                    const found = AWARD_PRESETS.find((p) => p.id === e.target.value)
                    if (found) handleApplyAwardPreset(found)
                  }}
                  defaultValue=""
                >
                  <option value="" disabled>
                    -- 1-Click Apply Award Preset --
                  </option>
                  <optgroup label="Cricket & Sports">
                    {AWARD_PRESETS.filter(
                      (p) => p.category === 'Cricket' || p.category === 'Sports'
                    ).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Corporate & Employee">
                    {AWARD_PRESETS.filter((p) => p.category === 'Corporate').map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Academy & Academic">
                    {AWARD_PRESETS.filter((p) => p.category === 'Academic').map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                </select>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="cert-look-label">Fonts:</span>
                  <select
                    className="cert-award-preset-select"
                    onChange={(e) => {
                      const val = e.target.value
                      if (val === 'calligraphy') {
                        handleApplyFontPairing('Cinzel', 'Great Vibes', 'Playfair Display')
                      } else if (val === 'corporate') {
                        handleApplyFontPairing('Montserrat', 'Playfair Display', 'Montserrat')
                      } else if (val === 'academic') {
                        handleApplyFontPairing('Cinzel', 'Cinzel', 'Merriweather')
                      } else if (val === 'script') {
                        handleApplyFontPairing('Playfair Display', 'Alex Brush', 'Georgia')
                      }
                    }}
                    defaultValue="calligraphy"
                  >
                    <option value="calligraphy">Classic Calligraphy (Great Vibes)</option>
                    <option value="corporate">Modern Corporate (Montserrat)</option>
                    <option value="academic">Academic Diploma (Cinzel)</option>
                    <option value="script">Royal Script (Alex Brush)</option>
                  </select>
                </div>
              </div>

              <div className="cert-look-bar-right">
                <div className="cert-look-label">
                  <Palette size={15} style={{ color: '#3b82f6' }} />
                  <span>Color Theme:</span>
                </div>
                <div className="cert-theme-selector">
                  {[
                    { id: 'original', label: 'Classic Gold', color: '#eab308' },
                    { id: 'navy-gold', label: 'Navy & Gold', color: '#1e3a8a' },
                    { id: 'emerald-gold', label: 'Emerald', color: '#059669' },
                    { id: 'crimson-gold', label: 'Crimson', color: '#dc2626' },
                    { id: 'dark-gold', label: 'Dark Gold', color: '#1e293b' },
                    { id: 'vintage-parchment', label: 'Parchment', color: '#d97706' },
                  ].map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      className={`cert-theme-btn ${currentTheme === th.id ? 'active' : ''}`}
                      onClick={() => setCurrentTheme(th.id as CertificateTheme)}
                    >
                      <span className="cert-theme-swatch" style={{ background: th.color }} />
                      {th.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="cert-canvas-toolbar">
              <div className="cert-canvas-toolbar-left">
                <span className="cert-template-name-label">
                  Template: {selectedTemplate.title}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                  ({activeFields.filter((f) => f.visible !== false).length} fields)
                </span>
              </div>
              <div className="cert-canvas-toolbar-right">
                <button
                  type="button"
                  className="cert-tool-action-btn"
                  onClick={handleAddSingleLineText}
                  style={{ background: '#2563eb', color: '#ffffff', borderColor: '#2563eb' }}
                  title="Add single-line text (no wrapping)"
                >
                  <Type size={14} /> + Single Line
                </button>
                <button
                  type="button"
                  className="cert-tool-action-btn"
                  onClick={handleAddMultilineText}
                  style={{ background: '#0284c7', color: '#ffffff', borderColor: '#0284c7' }}
                  title="Add multiline text with auto-wrapping"
                >
                  <AlignLeft size={14} /> + Multiline
                </button>
                <button
                  type="button"
                  className="cert-tool-action-btn"
                  onClick={handleAddCoverPatch}
                  style={{ background: '#059669', color: '#ffffff', borderColor: '#059669' }}
                  title="Add draggable and resizable cover patch to hide unwanted text/graphics"
                >
                  <Layers size={14} /> + Cover Patch
                </button>
                <button
                  type="button"
                  className="cert-tool-action-btn cert-save-struct-btn"
                  onClick={handleSaveStructure}
                  title="Save current layout and field positions for this template"
                >
                  <CheckCircle2 size={14} /> Save Structure
                </button>
                <button
                  type="button"
                  className="cert-tool-action-btn"
                  onClick={handleClearAllFields}
                  title="Clear all fields to start with clean certificate"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  className="cert-tool-action-btn"
                  onClick={handleResetFields}
                  title="Reset all fields to template defaults"
                >
                  Reset
                </button>
              </div>
            </div>

            {structureSavedNotice && (
              <div
                style={{
                  width: '100%',
                  background: '#dcfce7',
                  border: '1px solid #86efac',
                  color: '#15803d',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  marginBottom: 12,
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <CheckCircle2 size={16} />
                Template structure saved! When opened from Certificate Templates, it will keep this exact layout.
              </div>
            )}

            {/* The Live Certificate Canvas Stage */}
            <div
              ref={stageRef}
              className="cert-canvas-stage"
              onClick={() => {
                setSelectedFieldId(null)
                setInlineEditingId(null)
              }}
            >
              {/* Background Image / SVG */}
              <img
                src={selectedTemplate.background}
                alt="Certificate Background"
                className="cert-canvas-bg"
                style={{
                  filter:
                    currentTheme === 'navy-gold'
                      ? 'hue-rotate(0deg) saturate(1.15)'
                      : currentTheme === 'emerald-gold'
                        ? 'hue-rotate(95deg) saturate(1.1)'
                        : currentTheme === 'crimson-gold'
                          ? 'hue-rotate(300deg) saturate(1.2)'
                          : currentTheme === 'dark-gold'
                            ? 'brightness(0.92) contrast(1.12)'
                            : currentTheme === 'vintage-parchment'
                              ? 'sepia(0.28) brightness(0.97)'
                              : 'none',
                }}
              />

              {/* Background Watermarks & Logos Behind Text Layer (Supports multi-upload: 4, 8, 10+ logos) */}
              {logos
                .filter((l) => l.enabled && (l.isWatermark || l.layerOrder !== 'front'))
                .map((logo) => {
                  const isSelected = logo.id === selectedLogoId
                  const isDragging = logo.id === draggingLogoId
                  return (
                    <div
                      key={logo.id}
                      className={`cert-canvas-watermark ${isSelected ? 'selected' : ''} ${isDragging ? 'is-dragging' : ''}`}
                      style={{
                        left: `${logo.x}%`,
                        top: `${logo.y}%`,
                        opacity: logo.opacity,
                        width: `${Math.round((logo.isWatermark ? 36 : 22) * logo.scale)}%`,
                        filter: logo.grayscale ? 'grayscale(100%)' : 'none',
                        transform: `translate(-50%, -50%) rotate(${logo.rotation || 0}deg)`,
                        zIndex: 4,
                      }}
                      onMouseDown={(e) => handleLogoMouseDown(logo.id, e)}
                      onTouchStart={(e) => handleLogoMouseDown(logo.id, e)}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedLogoId(logo.id)
                        setSidebarTab('watermark')
                      }}
                      title="Click & drag logo / watermark to reposition anywhere"
                    >
                      <img src={logo.url} alt={logo.name} />
                      {isSelected && (
                        <div
                          className="cert-field-floating-toolbar"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span style={{ fontSize: '11px', fontWeight: 600, padding: '0 4px', color: '#1e293b' }}>
                            {logo.isWatermark ? 'WM' : 'Logo'}: {Math.round(logo.opacity * 100)}%
                          </span>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                opacity: Math.max(0.02, Number((logo.opacity - 0.05).toFixed(2))),
                              })
                            }
                            title="Decrease opacity"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                opacity: Math.min(1, Number((logo.opacity + 0.05).toFixed(2))),
                              })
                            }
                            title="Increase opacity"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                scale: Math.max(0.2, Number((logo.scale - 0.1).toFixed(2))),
                              })
                            }
                            title="Decrease size"
                          >
                            Size -
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                scale: Math.min(2.5, Number((logo.scale + 0.1).toFixed(2))),
                              })
                            }
                            title="Increase size"
                          >
                            Size +
                          </button>
                          <button
                            type="button"
                            className={`cert-floating-btn ${logo.isWatermark ? 'active' : ''}`}
                            onClick={() =>
                              updateLogo(logo.id, {
                                isWatermark: !logo.isWatermark,
                                layerOrder: !logo.isWatermark ? 'behind' : 'front',
                                opacity: !logo.isWatermark ? 0.14 : 0.95,
                                x: !logo.isWatermark ? 50 : logo.x,
                                y: !logo.isWatermark ? 50 : logo.y,
                                scale: !logo.isWatermark ? 1.4 : 0.85,
                              })
                            }
                            title="Toggle center watermark mode"
                          >
                            Center WM
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            style={{ color: '#ef4444' }}
                            onClick={(e) => handleRemoveLogo(logo.id, e)}
                            title="Remove logo"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}

              {/* Editable Fields & Cover Patches on Stage */}
              {activeFields.map((field) => {
                if (field.visible === false) return null

                const isSelected = field.id === selectedFieldId
                const isDragging = field.id === draggingFieldId
                const isInlineEditing = field.id === inlineEditingId
                const topPercent = (field.y / (selectedTemplate.defaultHeight || 1358)) * 100
                const leftPercent = field.x

                // Proportional font size matching 1920 base width
                const proportionalFontSize = Math.max(
                  9,
                  Math.round(field.fontSize * stageScale)
                )

                // ----------------------------------------------------
                // 1. RENDER COVER / PATCH BOX
                // ----------------------------------------------------
                if (field.isCoverPatch) {
                  const patchW = Math.round((field.patchWidth || 420) * stageScale)
                  const patchH = Math.round((field.patchHeight || 90) * stageScale)
                  return (
                    <div
                      key={field.id}
                      className={`cert-canvas-patch ${isSelected ? 'selected' : ''} ${isDragging ? 'is-dragging' : ''}`}
                      style={{
                        position: 'absolute',
                        left: `${leftPercent}%`,
                        top: `${topPercent}%`,
                        width: `${patchW}px`,
                        height: `${patchH}px`,
                        transform: 'translate(-50%, -50%)',
                        backgroundColor: field.patchColor || '#ffffff',
                        border: field.patchBorderWidth
                          ? `${Math.max(1, Math.round(field.patchBorderWidth * stageScale))}px solid ${field.patchBorderColor || '#cbd5e1'}`
                          : isSelected
                            ? '2px dashed #2563eb'
                            : '1px solid rgba(0,0,0,0.08)',
                        borderRadius: `${Math.round((field.patchRadius || 0) * stageScale)}px`,
                        opacity: field.patchOpacity ?? 1,
                        cursor: isDragging ? 'grabbing' : 'move',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent:
                          field.align === 'left' ? 'flex-start' : field.align === 'right' ? 'flex-end' : 'center',
                        padding: '4px 8px',
                        boxSizing: 'border-box',
                        userSelect: 'none',
                        zIndex: isSelected ? 35 : 12,
                        boxShadow: isSelected
                          ? '0 0 0 3px rgba(37,99,235,0.25), 0 4px 12px rgba(0,0,0,0.18)'
                          : '0 1px 4px rgba(0,0,0,0.06)',
                      }}
                      onMouseDown={(e) => handleFieldMouseDown(field.id, e)}
                      onTouchStart={(e) => handleFieldMouseDown(field.id, e)}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedFieldId(field.id)
                        setSidebarTab('fields')
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation()
                        setSelectedFieldId(field.id)
                        setInlineEditingId(field.id)
                      }}
                      title="Cover Patch: Click and drag to move, drag handles to extend"
                    >
                      {/* Optional inline text or label inside patch */}
                      {isInlineEditing ? (
                        <input
                          type="text"
                          className="cert-canvas-inline-input"
                          autoFocus
                          value={field.value}
                          onChange={(e) => updateField(field.id, { value: e.target.value })}
                          onBlur={() => setInlineEditingId(null)}
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                          style={{
                            fontSize: `${proportionalFontSize}px`,
                            color: field.color || '#0f172a',
                            textAlign: field.align,
                          }}
                        />
                      ) : field.value ? (
                        <span
                          style={{
                            fontSize: `${proportionalFontSize}px`,
                            fontFamily: `'${field.fontFamily || 'Montserrat'}', sans-serif`,
                            fontWeight: field.fontWeight || 'normal',
                            color: field.color || '#0f172a',
                            textAlign: field.align,
                          }}
                        >
                          {field.value}
                        </span>
                      ) : isSelected ? (
                        <span
                          style={{
                            fontSize: '11px',
                            color: '#64748b',
                            fontStyle: 'italic',
                            pointerEvents: 'none',
                          }}
                        >
                          Cover Patch ({field.patchWidth || 420} × {field.patchHeight || 90}px)
                        </span>
                      ) : null}

                      {/* Floating Toolbar above Selected Cover Patch */}
                      {isSelected && !isDragging && !resizingPatch && (
                        <div
                          className="cert-floating-toolbar"
                          onClick={(e) => e.stopPropagation()}
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <span style={{ fontSize: '11px', fontWeight: 600, color: '#94a3b8' }}>
                            Color:
                          </span>
                          <input
                            type="color"
                            className="cert-floating-color"
                            value={field.patchColor || '#ffffff'}
                            onChange={(e) => updateField(field.id, { patchColor: e.target.value })}
                            title="Cover patch fill color"
                          />
                          {['#ffffff', '#fdfdfa', '#fef3c7', '#0c1e3d', '#1e293b'].map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => updateField(field.id, { patchColor: hex })}
                              style={{
                                width: 18,
                                height: 18,
                                borderRadius: 3,
                                background: hex,
                                border:
                                  field.patchColor === hex
                                    ? '2px solid #2563eb'
                                    : '1px solid #475569',
                                cursor: 'pointer',
                                padding: 0,
                              }}
                              title={`Set patch color to ${hex}`}
                            />
                          ))}
                          <span style={{ fontSize: '11px', color: '#64748b', margin: '0 4px' }}>|</span>
                          <span style={{ fontSize: '11px', color: '#cbd5e1' }}>
                            {field.patchWidth || 420} × {field.patchHeight || 90}
                          </span>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            style={{ color: '#ef4444' }}
                            onClick={(e) => handleDeleteField(field.id, e)}
                            title="Delete cover patch"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}

                      {/* Interactive Drag-to-Resize Handles on Stage */}
                      {isSelected && (
                        <>
                          <div
                            className="cert-patch-resize-handle handle-e"
                            title="Drag horizontally to extend width"
                            onMouseDown={(e) => handleResizeMouseDown(field.id, 'e', e)}
                            onTouchStart={(e) => handleResizeMouseDown(field.id, 'e', e)}
                          />
                          <div
                            className="cert-patch-resize-handle handle-s"
                            title="Drag vertically to extend height"
                            onMouseDown={(e) => handleResizeMouseDown(field.id, 's', e)}
                            onTouchStart={(e) => handleResizeMouseDown(field.id, 's', e)}
                          />
                          <div
                            className="cert-patch-resize-handle handle-se"
                            title="Drag diagonally to extend width and height"
                            onMouseDown={(e) => handleResizeMouseDown(field.id, 'se', e)}
                            onTouchStart={(e) => handleResizeMouseDown(field.id, 'se', e)}
                          />
                        </>
                      )}
                    </div>
                  )
                }

                // ----------------------------------------------------
                // 2. RENDER TEXT FIELD (Single Line or Multiline)
                // ----------------------------------------------------
                const isMultiline =
                  field.multiline === true || (field.multiline === undefined && Boolean(field.maxWidth))

                const hasBg = Boolean(field.bgColor && field.bgColor !== 'transparent')

                // If text is empty and not selected, and no background cover, do not render ugly placeholders on certificate
                if (!field.value && !isSelected && !hasBg) return null

                return (
                  <div
                    key={field.id}
                    className={`cert-canvas-field ${isMultiline ? 'multiline' : 'single-line'} ${isSelected ? 'selected' : ''} ${isDragging ? 'is-dragging' : ''}`}
                    style={{
                      top: `${topPercent}%`,
                      left: `${leftPercent}%`,
                      transform:
                        field.align === 'center'
                          ? 'translate(-50%, -50%)'
                          : field.align === 'right'
                            ? 'translate(-100%, -50%)'
                            : 'translate(0, -50%)',
                      fontSize: `${proportionalFontSize}px`,
                      fontFamily: `'${field.fontFamily}', serif, sans-serif`,
                      fontWeight: field.fontWeight || 'normal',
                      fontStyle: field.fontStyle || 'normal',
                      color: field.color,
                      textAlign: field.align,
                      letterSpacing: field.letterSpacing
                        ? `${Math.round(field.letterSpacing * stageScale)}px`
                        : undefined,
                      maxWidth: isMultiline
                        ? field.maxWidth
                          ? `${(field.maxWidth / 1920) * 100}%`
                          : '85%'
                        : 'none',
                      whiteSpace: isMultiline ? 'pre-wrap' : 'nowrap',
                      backgroundColor: hasBg ? field.bgColor : 'transparent',
                      padding: hasBg
                        ? `${Math.max(2, Math.round((field.bgPadding || 6) * stageScale))}px ${Math.max(4, Math.round((field.bgPadding || 10) * stageScale))}px`
                        : '2px 4px',
                      borderRadius: hasBg ? `${Math.max(2, Math.round(4 * stageScale))}px` : undefined,
                      boxShadow: hasBg ? '0 1px 4px rgba(0,0,0,0.12)' : undefined,
                    }}
                    onMouseDown={(e) => handleFieldMouseDown(field.id, e)}
                    onTouchStart={(e) => handleFieldMouseDown(field.id, e)}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedFieldId(field.id)
                      setSidebarTab('fields')
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      setSelectedFieldId(field.id)
                      setInlineEditingId(field.id)
                    }}
                    title={`Click & drag to move. Double-click to type directly!`}
                  >
                    {/* Floating Quick Formatting Toolbar right above selected field */}
                    {isSelected && !isDragging && !resizingPatch && (
                      <div
                        className="cert-floating-toolbar"
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        {/* Single Line vs Multiline Toggle */}
                        <button
                          type="button"
                          className={`cert-floating-btn ${isMultiline ? 'active' : ''}`}
                          onClick={() =>
                            updateField(field.id, {
                              multiline: !isMultiline,
                              maxWidth: !isMultiline ? (field.maxWidth || 1200) : undefined,
                            })
                          }
                          title={isMultiline ? 'Switch to Single Line text' : 'Switch to Multiline wrapping text'}
                        >
                          {isMultiline ? <AlignLeft size={12} /> : <Type size={12} />}
                          <span style={{ marginLeft: 3, fontSize: '10px' }}>
                            {isMultiline ? 'Multi' : 'Single'}
                          </span>
                        </button>

                        <select
                          value={field.fontFamily}
                          onChange={(e) => updateField(field.id, { fontFamily: e.target.value })}
                        >
                          {AVAILABLE_FONTS.map((font) => (
                            <option key={font} value={font}>
                              {font}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          className="cert-floating-btn"
                          onClick={() =>
                            updateField(field.id, {
                              fontSize: Math.max(12, field.fontSize - 4),
                            })
                          }
                          title="Decrease font size"
                        >
                          -
                        </button>
                        <span style={{ fontSize: '11px', padding: '0 2px' }}>
                          {field.fontSize}
                        </span>
                        <button
                          type="button"
                          className="cert-floating-btn"
                          onClick={() =>
                            updateField(field.id, {
                              fontSize: Math.min(130, field.fontSize + 4),
                            })
                          }
                          title="Increase font size"
                        >
                          +
                        </button>

                        <button
                          type="button"
                          className={`cert-floating-btn ${field.fontWeight === 'bold' || field.fontWeight === '700' ? 'active' : ''}`}
                          onClick={() =>
                            updateField(field.id, {
                              fontWeight:
                                field.fontWeight === 'bold' || field.fontWeight === '700'
                                    ? 'normal'
                                  : 'bold',
                            })
                          }
                        >
                          B
                        </button>

                        <button
                          type="button"
                          className={`cert-floating-btn ${field.fontStyle === 'italic' ? 'active' : ''}`}
                          onClick={() =>
                            updateField(field.id, {
                              fontStyle: field.fontStyle === 'italic' ? 'normal' : 'italic',
                            })
                          }
                        >
                          I
                        </button>

                        <input
                          type="color"
                          className="cert-floating-color"
                          value={field.color}
                          onChange={(e) => updateField(field.id, { color: e.target.value })}
                          title="Text color"
                        />

                        <button
                          type="button"
                          className="cert-floating-btn"
                          onClick={() =>
                            updateField(field.id, {
                              align:
                                field.align === 'center'
                                  ? 'left'
                                  : field.align === 'left'
                                    ? 'right'
                                    : 'center',
                            })
                          }
                          title="Toggle text align"
                        >
                          {field.align.toUpperCase()[0]}
                        </button>

                        <button
                          type="button"
                          className={`cert-floating-btn ${hasBg ? 'active' : ''}`}
                          onClick={() =>
                            updateField(field.id, {
                              bgColor: hasBg ? 'transparent' : '#ffffff',
                              bgPadding: 8,
                            })
                          }
                          title="Cover old template text underneath with solid background"
                        >
                          Cover: {hasBg ? 'ON' : 'OFF'}
                        </button>

                        {hasBg && (
                          <input
                            type="color"
                            className="cert-floating-color"
                            value={field.bgColor || '#ffffff'}
                            onChange={(e) => updateField(field.id, { bgColor: e.target.value })}
                            title="Cover background color"
                          />
                        )}

                        {!field.isMandatory && field.id !== 'dateText' && (
                          <button
                            type="button"
                            className="cert-floating-btn"
                            style={{ color: '#ef4444' }}
                            onClick={(e) => handleDeleteField(field.id, e)}
                            title="Delete text"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Direct Inline Editing Text Input vs Display */}
                    {isInlineEditing ? (
                      <textarea
                        className="cert-canvas-inline-input"
                        autoFocus
                        value={field.value}
                        onChange={(e) => updateField(field.id, { value: e.target.value })}
                        onBlur={() => setInlineEditingId(null)}
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        rows={isMultiline ? 3 : 1}
                      />
                    ) : (
                      field.value || (isSelected ? '(Click to type text)' : '')
                    )}
                  </div>
                )
              })}

              {/* Foreground Logos & Seals in Front of Text */}
              {logos
                .filter((l) => l.enabled && !l.isWatermark && l.layerOrder === 'front')
                .map((logo) => {
                  const isSelected = logo.id === selectedLogoId
                  const isDragging = logo.id === draggingLogoId
                  return (
                    <div
                      key={logo.id}
                      className={`cert-canvas-watermark ${isSelected ? 'selected' : ''} ${isDragging ? 'is-dragging' : ''}`}
                      style={{
                        left: `${logo.x}%`,
                        top: `${logo.y}%`,
                        opacity: logo.opacity,
                        width: `${Math.round(22 * logo.scale)}%`,
                        filter: logo.grayscale ? 'grayscale(100%)' : 'none',
                        transform: `translate(-50%, -50%) rotate(${logo.rotation || 0}deg)`,
                        zIndex: 28,
                      }}
                      onMouseDown={(e) => handleLogoMouseDown(logo.id, e)}
                      onTouchStart={(e) => handleLogoMouseDown(logo.id, e)}
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedLogoId(logo.id)
                        setSidebarTab('watermark')
                      }}
                      title="Click & drag seal / emblem to reposition anywhere"
                    >
                      <img src={logo.url} alt={logo.name} />
                      {isSelected && (
                        <div
                          className="cert-field-floating-toolbar"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span style={{ fontSize: '11px', fontWeight: 600, padding: '0 4px', color: '#1e293b' }}>
                            Seal: {Math.round(logo.opacity * 100)}%
                          </span>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                opacity: Math.max(0.02, Number((logo.opacity - 0.05).toFixed(2))),
                              })
                            }
                            title="Decrease opacity"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                opacity: Math.min(1, Number((logo.opacity + 0.05).toFixed(2))),
                              })
                            }
                            title="Increase opacity"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                scale: Math.max(0.2, Number((logo.scale - 0.1).toFixed(2))),
                              })
                            }
                            title="Decrease size"
                          >
                            Size -
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                scale: Math.min(2.5, Number((logo.scale + 0.1).toFixed(2))),
                              })
                            }
                            title="Increase size"
                          >
                            Size +
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            onClick={() =>
                              updateLogo(logo.id, {
                                layerOrder: 'behind',
                                isWatermark: true,
                                opacity: 0.14,
                                scale: 1.4,
                              })
                            }
                            title="Send behind text as watermark"
                          >
                            Send Behind
                          </button>
                          <button
                            type="button"
                            className="cert-floating-btn"
                            style={{ color: '#ef4444' }}
                            onClick={(e) => handleRemoveLogo(logo.id, e)}
                            title="Remove seal"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
            </div>

            {/* Interactive hint */}
            <p
              style={{
                fontSize: '0.82rem',
                color: '#64748b',
                marginTop: 12,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Move size={14} /> <strong>Click & drag</strong> any text to position it anywhere. <strong>Double-click</strong> any text to edit directly on certificate!
            </p>
          </section>

          {/* Sidebar Controls */}
          <aside className="cert-sidebar">
            <div className="cert-sidebar-tabs">
              <button
                type="button"
                className={`cert-sidebar-tab-btn ${sidebarTab === 'fields' ? 'active' : ''}`}
                onClick={() => setSidebarTab('fields')}
              >
                <SlidersHorizontal size={14} /> Text Fields ({activeFields.length})
              </button>
              <button
                type="button"
                className={`cert-sidebar-tab-btn ${sidebarTab === 'watermark' ? 'active' : ''}`}
                onClick={() => setSidebarTab('watermark')}
              >
                <ShieldCheck size={14} /> Logo & Watermark
              </button>
              <button
                type="button"
                className={`cert-sidebar-tab-btn ${sidebarTab === 'export' ? 'active' : ''}`}
                onClick={() => setSidebarTab('export')}
              >
                <Download size={14} /> Download HD
              </button>
            </div>

            <div className="cert-sidebar-body">
              {/* TAB 1: TEXT FIELDS CONTROLS */}
              {sidebarTab === 'fields' && (
                <>
                  {/* Dedicated 4 Marked Fields Quick Update Card */}
                  <div className="cert-quick-marked-card">
                    <div className="cert-quick-marked-header">
                      <div className="cert-quick-marked-title">
                        <Award size={16} /> <strong>4 Marked Fields (Quick Update)</strong>
                      </div>
                      <button
                        type="button"
                        className="cert-quick-align-btn"
                        onClick={handleAlign4MarkedFields}
                        title="Auto-align and position the 4 marked fields directly over the certificate"
                      >
                        <CheckCircle2 size={13} /> Auto-Position
                      </button>
                    </div>
                    <p className="cert-quick-marked-desc">
                      Directly edit the 4 marked fields. Built-in background covers cleanly hide old text underneath!
                    </p>

                    {/* Field 1: Award Banner */}
                    <div className="cert-quick-field-group">
                      <div className="cert-quick-field-label">
                        <span>1. Award Banner Text</span>
                        <span className="cert-cover-toggle-badge">Navy Banner Cover</span>
                      </div>
                      <div className="cert-quick-field-input-row">
                        <input
                          type="text"
                          className="cert-quick-input"
                          value={getFieldValue('awardTitle', 'BEST EMPLOYEE OF THE YEAR')}
                          onChange={(e) =>
                            setOrUpdateMarkedField('awardTitle', e.target.value, {
                              label: 'Award Banner Text',
                              x: 50,
                              y: 395,
                              fontSize: 34,
                              fontFamily: 'Montserrat',
                              fontWeight: '700',
                              color: '#fbbf24',
                              align: 'center',
                            })
                          }
                          placeholder="e.g. BEST EMPLOYEE OF THE YEAR"
                        />
                      </div>
                    </div>

                    {/* Field 2: Recipient Name */}
                    <div className="cert-quick-field-group">
                      <div className="cert-quick-field-label">
                        <span>2. Recipient Name</span>
                      </div>
                      <div className="cert-quick-field-input-row">
                        <input
                          type="text"
                          className="cert-quick-input"
                          value={getFieldValue('recipientName', 'Debendra Das')}
                          onChange={(e) =>
                            setOrUpdateMarkedField('recipientName', e.target.value, {
                              label: 'Recipient Name',
                              x: 50,
                              y: 605,
                              fontSize: 76,
                              fontFamily: 'Great Vibes',
                              fontWeight: 'normal',
                              color: '#0f172a',
                              align: 'center',
                            })
                          }
                          placeholder="e.g. Debendra Das"
                        />
                      </div>
                    </div>

                    {/* Field 3: Citation Description */}
                    <div className="cert-quick-field-group">
                      <div className="cert-quick-field-label">
                        <span>3. Citation / Achievement Details</span>
                      </div>
                      <div className="cert-quick-field-input-row">
                        <textarea
                          className="cert-quick-input"
                          style={{ minHeight: 60, resize: 'vertical' }}
                          value={getFieldValue('description', '')}
                          onChange={(e) =>
                            setOrUpdateMarkedField('description', e.target.value, {
                              label: 'Achievement Details',
                              x: 50,
                              y: 755,
                              fontSize: 22,
                              fontFamily: 'Playfair Display',
                              color: '#1e293b',
                              align: 'center',
                              maxWidth: 1280,
                            })
                          }
                          placeholder="e.g. in recognition of outstanding performance..."
                        />
                      </div>
                    </div>

                    {/* Field 4: Date of Issue */}
                    <div className="cert-quick-field-group">
                      <div className="cert-quick-field-label">
                        <span>4. Date of Issue</span>
                      </div>
                      <div className="cert-quick-field-input-row">
                        <input
                          type="text"
                          className="cert-quick-input"
                          value={getFieldValue('dateText', 'December 31, 2026')}
                          onChange={(e) =>
                            setOrUpdateMarkedField('dateText', e.target.value, {
                              label: 'Date of Issue',
                              x: 25,
                              y: 1160,
                              fontSize: 20,
                              fontFamily: 'Montserrat',
                              fontWeight: '600',
                              color: '#0f172a',
                              align: 'center',
                            })
                          }
                          placeholder="e.g. December 31, 2026"
                        />
                      </div>
                    </div>

                    {/* Field 5: Authorized Signatory */}
                    <div className="cert-quick-field-group">
                      <div className="cert-quick-field-label">
                        <span>5. Signatory / Title</span>
                      </div>
                      <div className="cert-quick-field-input-row">
                        <input
                          type="text"
                          className="cert-quick-input"
                          value={getFieldValue('sign1Title', 'Director / CEO')}
                          onChange={(e) =>
                            setOrUpdateMarkedField('sign1Title', e.target.value, {
                              label: 'Authorized Signatory',
                              x: 75,
                              y: 1160,
                              fontSize: 20,
                              fontFamily: 'Montserrat',
                              fontWeight: '600',
                              color: '#0f172a',
                              align: 'center',
                            })
                          }
                          placeholder="e.g. Director / CEO"
                        />
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                      All Fields ({activeFields.length})
                    </span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        type="button"
                        className="cert-tool-action-btn"
                        onClick={handleAddSingleLineText}
                        style={{ fontSize: '0.72rem', padding: '3px 6px' }}
                        title="Add Single-line text (no wrapping)"
                      >
                        <Type size={11} /> + Single
                      </button>
                      <button
                        type="button"
                        className="cert-tool-action-btn"
                        onClick={handleAddMultilineText}
                        style={{ fontSize: '0.72rem', padding: '3px 6px' }}
                        title="Add Multiline text with auto-wrapping"
                      >
                        <AlignLeft size={11} /> + Multi
                      </button>
                      <button
                        type="button"
                        className="cert-tool-action-btn"
                        onClick={handleAddCoverPatch}
                        style={{
                          fontSize: '0.72rem',
                          padding: '3px 6px',
                          background: '#ecfdf5',
                          borderColor: '#10b981',
                          color: '#047857',
                        }}
                        title="Add Cover Patch to hide text/graphics"
                      >
                        <Layers size={11} /> + Patch
                      </button>
                    </div>
                  </div>

                  {/* Active Field Details (if selected) */}
                  {selectedField && (
                    <div
                      style={{
                        background: '#f8fafc',
                        padding: '12px',
                        borderRadius: '10px',
                        border: '1.5px solid #2563eb',
                        marginBottom: 10,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: 8,
                        }}
                      >
                        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2563eb' }}>
                          {selectedField.isCoverPatch ? 'Cover Patch Box' : `Styling: ${selectedField.label}`}
                        </span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            type="button"
                            className="cert-icon-btn"
                            onClick={(e) => toggleFieldVisibility(selectedField.id, e)}
                            title={selectedField.visible === false ? 'Show field' : 'Hide field'}
                          >
                            {selectedField.visible === false ? (
                              <EyeOff size={15} style={{ color: '#ef4444' }} />
                            ) : (
                              <Eye size={15} style={{ color: '#16a34a' }} />
                            )}
                          </button>
                          <button
                            type="button"
                            className="cert-icon-btn"
                            onClick={(e) => handleDeleteField(selectedField.id, e)}
                            style={{ color: '#ef4444' }}
                            title="Delete this field"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      {/* 1. COVER PATCH BOX CONTROLS */}
                      {selectedField.isCoverPatch ? (
                        <div>
                          {/* Patch Width Slider */}
                          <div style={{ marginBottom: 8 }}>
                            <div className="cert-slider-label">
                              <span>Patch Width</span>
                              <span>{selectedField.patchWidth || 420}px</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <input
                                type="range"
                                min="40"
                                max="1850"
                                value={selectedField.patchWidth || 420}
                                onChange={(e) =>
                                  updateField(selectedField.id, {
                                    patchWidth: Number(e.target.value),
                                  })
                                }
                                style={{ flex: 1 }}
                              />
                              <button
                                type="button"
                                className="cert-pos-step-btn"
                                onClick={() =>
                                  updateField(selectedField.id, {
                                    patchWidth: Math.max(40, (selectedField.patchWidth || 420) - 20),
                                  })
                                }
                              >
                                -20
                              </button>
                              <button
                                type="button"
                                className="cert-pos-step-btn"
                                onClick={() =>
                                  updateField(selectedField.id, {
                                    patchWidth: Math.min(1850, (selectedField.patchWidth || 420) + 20),
                                  })
                                }
                              >
                                +20
                              </button>
                            </div>
                          </div>

                          {/* Patch Height Slider */}
                          <div style={{ marginBottom: 8 }}>
                            <div className="cert-slider-label">
                              <span>Patch Height</span>
                              <span>{selectedField.patchHeight || 90}px</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <input
                                type="range"
                                min="20"
                                max="1000"
                                value={selectedField.patchHeight || 90}
                                onChange={(e) =>
                                  updateField(selectedField.id, {
                                    patchHeight: Number(e.target.value),
                                  })
                                }
                                style={{ flex: 1 }}
                              />
                              <button
                                type="button"
                                className="cert-pos-step-btn"
                                onClick={() =>
                                  updateField(selectedField.id, {
                                    patchHeight: Math.max(20, (selectedField.patchHeight || 90) - 10),
                                  })
                                }
                              >
                                -10
                              </button>
                              <button
                                type="button"
                                className="cert-pos-step-btn"
                                onClick={() =>
                                  updateField(selectedField.id, {
                                    patchHeight: Math.min(1000, (selectedField.patchHeight || 90) + 10),
                                  })
                                }
                              >
                                +10
                              </button>
                            </div>
                          </div>

                          {/* Patch Fill Color with Fast Swatches */}
                          <div style={{ marginBottom: 8 }}>
                            <div className="cert-slider-label">
                              <span>Patch Background Color</span>
                              <span>{selectedField.patchColor || '#ffffff'}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                              <input
                                type="color"
                                className="cert-color-input"
                                value={selectedField.patchColor || '#ffffff'}
                                onChange={(e) =>
                                  updateField(selectedField.id, { patchColor: e.target.value })
                                }
                                title="Custom patch color"
                              />
                              {['#ffffff', '#fdfdfa', '#fef3c7', '#0c1e3d', '#1e293b'].map((hex) => (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() =>
                                    updateField(selectedField.id, { patchColor: hex })
                                  }
                                  style={{
                                    width: 22,
                                    height: 22,
                                    borderRadius: 4,
                                    background: hex,
                                    border:
                                      selectedField.patchColor === hex
                                        ? '2px solid #2563eb'
                                        : '1px solid #cbd5e1',
                                    cursor: 'pointer',
                                    padding: 0,
                                  }}
                                  title={`Paper color: ${hex}`}
                                />
                              ))}
                            </div>
                          </div>

                          {/* Corner Radius & Opacity */}
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
                            <div>
                              <div className="cert-slider-label">
                                <span>Corner Radius</span>
                                <span>{selectedField.patchRadius || 0}px</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="30"
                                value={selectedField.patchRadius || 0}
                                onChange={(e) =>
                                  updateField(selectedField.id, {
                                    patchRadius: Number(e.target.value),
                                  })
                                }
                                style={{ width: '100%' }}
                              />
                            </div>
                            <div>
                              <div className="cert-slider-label">
                                <span>Opacity</span>
                                <span>{Math.round((selectedField.patchOpacity ?? 1) * 100)}%</span>
                              </div>
                              <input
                                type="range"
                                min="0.1"
                                max="1"
                                step="0.05"
                                value={selectedField.patchOpacity ?? 1}
                                onChange={(e) =>
                                  updateField(selectedField.id, {
                                    patchOpacity: Number(e.target.value),
                                  })
                                }
                                style={{ width: '100%' }}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* 2. TEXT FIELD CONTROLS */
                        <div>
                          {/* Text Layout Mode Switcher */}
                          <div style={{ marginBottom: 10 }}>
                            <div className="cert-slider-label">
                              <span>Text Mode</span>
                              <span>{selectedField.multiline ? 'Multiline (Wrapping)' : 'Single Line'}</span>
                            </div>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className={`cert-tool-action-btn ${!selectedField.multiline ? 'active' : ''}`}
                                onClick={() =>
                                  updateField(selectedField.id, {
                                    multiline: false,
                                    maxWidth: undefined,
                                  })
                                }
                                style={{
                                  flex: 1,
                                  padding: '5px',
                                  fontSize: '0.78rem',
                                  background: !selectedField.multiline ? '#2563eb' : '#ffffff',
                                  color: !selectedField.multiline ? '#ffffff' : '#0f172a',
                                  borderColor: !selectedField.multiline ? '#2563eb' : '#cbd5e1',
                                }}
                              >
                                <Type size={12} style={{ marginRight: 4 }} /> Single Line
                              </button>
                              <button
                                type="button"
                                className={`cert-tool-action-btn ${selectedField.multiline ? 'active' : ''}`}
                                onClick={() =>
                                  updateField(selectedField.id, {
                                    multiline: true,
                                    maxWidth: selectedField.maxWidth || 1200,
                                    lineHeight: selectedField.lineHeight || 1.5,
                                  })
                                }
                                style={{
                                  flex: 1,
                                  padding: '5px',
                                  fontSize: '0.78rem',
                                  background: selectedField.multiline ? '#2563eb' : '#ffffff',
                                  color: selectedField.multiline ? '#ffffff' : '#0f172a',
                                  borderColor: selectedField.multiline ? '#2563eb' : '#cbd5e1',
                                }}
                              >
                                <AlignLeft size={12} style={{ marginRight: 4 }} /> Multiline
                              </button>
                            </div>
                          </div>

                          {/* Max Width for Multiline Wrapping */}
                          {selectedField.multiline && (
                            <div style={{ marginBottom: 8 }}>
                              <div className="cert-slider-label">
                                <span>Max Wrap Width</span>
                                <span>{selectedField.maxWidth || 1200}px</span>
                              </div>
                              <input
                                type="range"
                                min="300"
                                max="1800"
                                step="20"
                                value={selectedField.maxWidth || 1200}
                                onChange={(e) =>
                                  updateField(selectedField.id, {
                                    maxWidth: Number(e.target.value),
                                  })
                                }
                                style={{ width: '100%' }}
                              />
                            </div>
                          )}

                          {/* Font Family & Weight */}
                          <div className="cert-field-styling-row">
                            <select
                              className="cert-select"
                              value={selectedField.fontFamily}
                              onChange={(e) =>
                                updateField(selectedField.id, { fontFamily: e.target.value })
                              }
                            >
                              {AVAILABLE_FONTS.map((font) => (
                                <option key={font} value={font} style={{ fontFamily: font }}>
                                  {font}
                                </option>
                              ))}
                            </select>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <button
                                type="button"
                                className="cert-tool-action-btn"
                                style={{
                                  padding: '5px 8px',
                                  fontWeight:
                                    selectedField.fontWeight === 'bold' ||
                                    selectedField.fontWeight === '700'
                                      ? 'bold'
                                      : 'normal',
                                  background:
                                    selectedField.fontWeight === 'bold' ||
                                    selectedField.fontWeight === '700'
                                      ? '#cbd5e1'
                                      : '#ffffff',
                                }}
                                onClick={() =>
                                  updateField(selectedField.id, {
                                    fontWeight:
                                      selectedField.fontWeight === 'bold' ||
                                      selectedField.fontWeight === '700'
                                        ? 'normal'
                                        : 'bold',
                                  })
                                }
                              >
                                B
                              </button>
                              <button
                                type="button"
                                className="cert-tool-action-btn"
                                style={{
                                  padding: '5px 8px',
                                  fontStyle:
                                    selectedField.fontStyle === 'italic' ? 'italic' : 'normal',
                                  background:
                                    selectedField.fontStyle === 'italic' ? '#cbd5e1' : '#ffffff',
                                }}
                                onClick={() =>
                                  updateField(selectedField.id, {
                                    fontStyle:
                                      selectedField.fontStyle === 'italic' ? 'normal' : 'italic',
                                  })
                                }
                              >
                                I
                              </button>
                            </div>

                            <input
                              type="color"
                              className="cert-color-input"
                              value={selectedField.color}
                              onChange={(e) =>
                                updateField(selectedField.id, { color: e.target.value })
                              }
                              title="Text color"
                            />
                          </div>

                          {/* Font Size Slider */}
                          <div style={{ marginTop: 8 }}>
                            <div className="cert-slider-label">
                              <span>Font Size</span>
                              <span>{selectedField.fontSize}px</span>
                            </div>
                            <input
                              type="range"
                              min="14"
                              max="110"
                              value={selectedField.fontSize}
                              onChange={(e) =>
                                updateField(selectedField.id, {
                                  fontSize: Number(e.target.value),
                                })
                              }
                              style={{ width: '100%' }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Position Fine-Tuning */}
                      <div className="cert-pos-controls" style={{ marginTop: 8 }}>
                        <div className="cert-pos-item">
                          <span>X: {selectedField.x}%</span>
                          <div className="cert-pos-btn-group">
                            <button
                              type="button"
                              className="cert-pos-step-btn"
                              onClick={() =>
                                updateField(selectedField.id, {
                                  x: Math.max(5, selectedField.x - 1),
                                })
                              }
                            >
                              -1%
                            </button>
                            <button
                              type="button"
                              className="cert-pos-step-btn"
                              onClick={() =>
                                updateField(selectedField.id, {
                                  x: Math.min(95, selectedField.x + 1),
                                })
                              }
                            >
                              +1%
                            </button>
                          </div>
                        </div>

                        <div className="cert-pos-item">
                          <span>Y: {selectedField.y}px</span>
                          <div className="cert-pos-btn-group">
                            <button
                              type="button"
                              className="cert-pos-step-btn"
                              onClick={() =>
                                updateField(selectedField.id, {
                                  y: Math.max(50, selectedField.y - 10),
                                })
                              }
                            >
                              -10
                            </button>
                            <button
                              type="button"
                              className="cert-pos-step-btn"
                              onClick={() =>
                                updateField(selectedField.id, {
                                  y: Math.min(1300, selectedField.y + 10),
                                })
                              }
                            >
                              +10
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* All Fields List with Visibility & Input */}
                  {activeFields.map((field) => {
                    const isSelected = field.id === selectedFieldId
                    const isHidden = field.visible === false
                    const isMandatoryDate = field.isMandatory || field.id === 'dateText'
                    const isMultiline =
                      field.multiline === true ||
                      (field.multiline === undefined &&
                        (field.id === 'description' || (field.value && field.value.length > 50)))

                    return (
                      <div
                        key={field.id}
                        className={`cert-field-card ${isSelected ? 'selected' : ''} ${isHidden ? 'is-hidden' : ''}`}
                        onClick={() => setSelectedFieldId(field.id)}
                      >
                        <div className="cert-field-header">
                          <span className="cert-field-name">
                            {isMandatoryDate ? (
                              <Lock size={13} style={{ color: '#dc2626', marginRight: 4 }} />
                            ) : field.isCoverPatch ? (
                              <Layers size={13} style={{ color: '#059669', marginRight: 4 }} />
                            ) : isMultiline ? (
                              <AlignLeft size={13} style={{ color: '#0284c7', marginRight: 4 }} />
                            ) : (
                              <Type size={13} style={{ color: '#2563eb', marginRight: 4 }} />
                            )}
                            {field.label}
                            {isMandatoryDate && (
                              <span className="cert-mandatory-badge" style={{ marginLeft: 6 }}>
                                Mandatory
                              </span>
                            )}
                          </span>
                          <div className="cert-field-actions">
                            {isMandatoryDate ? (
                              <span
                                title="Date is mandatory on all certificates and cannot be removed or hidden"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  color: '#dc2626',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                }}
                              >
                                <Lock size={12} /> Required
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="cert-icon-btn"
                                  onClick={(e) => toggleFieldVisibility(field.id, e)}
                                  title={isHidden ? 'Show field' : 'Hide field'}
                                >
                                  {isHidden ? (
                                    <EyeOff size={14} style={{ color: '#ef4444' }} />
                                  ) : (
                                    <Eye size={14} style={{ color: '#16a34a' }} />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  className="cert-icon-btn"
                                  onClick={(e) => handleDeleteField(field.id, e)}
                                  style={{ color: '#ef4444' }}
                                  title="Delete"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {!isHidden &&
                          (field.isCoverPatch ? (
                            <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center' }}>
                              <input
                                type="text"
                                className="cert-input-text"
                                value={field.value}
                                placeholder="Optional text inside patch..."
                                onChange={(e) => updateField(field.id, { value: e.target.value })}
                                onFocus={() => setSelectedFieldId(field.id)}
                                style={{ flex: 1, fontSize: '0.8rem' }}
                              />
                              <div
                                style={{
                                  width: 22,
                                  height: 22,
                                  borderRadius: 4,
                                  backgroundColor: field.patchColor || '#ffffff',
                                  border: '1px solid #cbd5e1',
                                  boxShadow: 'inset 0 0 2px rgba(0,0,0,0.2)',
                                }}
                                title={`Patch color: ${field.patchColor || '#ffffff'}`}
                              />
                              <span style={{ fontSize: '0.72rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                                {field.patchWidth || 420}×{field.patchHeight || 90}
                              </span>
                            </div>
                          ) : isMultiline ? (
                            <textarea
                              className="cert-input-text cert-textarea"
                              value={field.value}
                              placeholder="Type multiline text here..."
                              onChange={(e) =>
                                updateField(field.id, { value: e.target.value })
                              }
                              onFocus={() => setSelectedFieldId(field.id)}
                              rows={2}
                            />
                          ) : (
                            <input
                              type="text"
                              className="cert-input-text"
                              value={field.value}
                              placeholder="Type text here..."
                              onChange={(e) =>
                                updateField(field.id, { value: e.target.value })
                              }
                              onFocus={() => setSelectedFieldId(field.id)}
                            />
                          ))}

                        {/* Background Cover Mask Toggle for this card */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginTop: 6,
                            fontSize: '0.74rem',
                            color: '#475569',
                          }}
                        >
                          <label
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 5,
                              cursor: 'pointer',
                              userSelect: 'none',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(field.bgColor && field.bgColor !== 'transparent')}
                              onChange={(e) =>
                                updateField(field.id, {
                                  bgColor: e.target.checked ? '#ffffff' : 'transparent',
                                  bgPadding: 8,
                                })
                              }
                            />
                            Cover Background Text
                          </label>
                          {Boolean(field.bgColor && field.bgColor !== 'transparent') && (
                            <input
                              type="color"
                              value={field.bgColor || '#ffffff'}
                              onChange={(e) => updateField(field.id, { bgColor: e.target.value })}
                              title="Mask cover color"
                              style={{
                                width: 22,
                                height: 22,
                                border: '1px solid #cbd5e1',
                                borderRadius: 4,
                                cursor: 'pointer',
                                padding: 0,
                              }}
                            />
                          )}
                        </div>
                      </div>
                    )
                  })}
                </>
              )}

              {/* TAB 2: LOGO & WATERMARK CONTROLS */}
              {sidebarTab === 'watermark' && (
                <>
                  {/* Multi-upload header (Upload more than 4 logos / elements) */}
                  <div className="cert-form-group">
                    <span className="cert-form-label">Upload Logos, Watermarks & Emblems</span>
                    <input
                      ref={logoInputRef}
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={handleLogoUpload}
                      style={{ display: 'none' }}
                    />

                    <div
                      className="cert-upload-dropzone"
                      onClick={() => logoInputRef.current?.click()}
                      style={{ cursor: 'pointer', textAlign: 'center', padding: '16px 12px' }}
                    >
                      <ImageIcon size={28} style={{ color: '#2563eb', margin: '0 auto 6px' }} />
                      <p style={{ margin: '0 0 4px', fontWeight: 600, fontSize: '0.88rem', color: '#1e293b' }}>
                        + Add Logos & Watermarks
                      </p>
                      <span style={{ fontSize: '0.74rem', color: '#64748b', display: 'block' }}>
                        Upload multiple files (4, 8, 10+ logos, SVG, PNG transparent, seals)
                      </span>
                    </div>
                  </div>

                  {/* List of all uploaded logos */}
                  {logos.length > 0 && (
                    <div style={{ marginBottom: 16 }}>
                      <div className="cert-slider-label" style={{ marginBottom: 6 }}>
                        <span style={{ fontWeight: 600, fontSize: '0.82rem', color: '#334155' }}>
                          Uploaded Elements ({logos.length})
                        </span>
                        <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                          Click to select & adjust
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
                        {logos.map((logo, idx) => {
                          const isSelected = logo.id === selectedLogoId || (!selectedLogoId && idx === 0)
                          return (
                            <div
                              key={logo.id}
                              className={`cert-logo-item-card ${isSelected ? 'selected' : ''}`}
                              onClick={() => setSelectedLogoId(logo.id)}
                            >
                              <img
                                src={logo.url}
                                alt={logo.name}
                                style={{
                                  width: 32,
                                  height: 32,
                                  objectFit: 'contain',
                                  borderRadius: 4,
                                  border: '1px solid #e2e8f0',
                                  background: '#ffffff',
                                  flexShrink: 0,
                                }}
                              />
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p
                                  style={{
                                    margin: 0,
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    color: '#1e293b',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {logo.name || `Logo ${idx + 1}`}
                                </p>
                                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                  {logo.isWatermark
                                    ? `Watermark • ${Math.round(logo.opacity * 100)}%`
                                    : `${logo.layerOrder === 'front' ? 'Front Seal' : 'Behind'} • ${Math.round(logo.opacity * 100)}%`}
                                </span>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  className="cert-icon-btn"
                                  onClick={(e) => toggleLogoVisibility(logo.id, e)}
                                  title={logo.enabled ? 'Hide element' : 'Show element'}
                                >
                                  {logo.enabled ? (
                                    <Eye size={13} style={{ color: '#16a34a' }} />
                                  ) : (
                                    <EyeOff size={13} style={{ color: '#ef4444' }} />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  className="cert-icon-btn"
                                  onClick={(e) => handleRemoveLogo(logo.id, e)}
                                  style={{ color: '#ef4444' }}
                                  title="Remove element"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Controls for the selected logo */}
                  {(() => {
                    const currentLogo = logos.find((l) => l.id === selectedLogoId) || logos[0]
                    if (!currentLogo) return null

                    return (
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                          <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                            Adjust: {currentLogo.name.substring(0, 20)}
                          </span>
                          <span style={{ fontSize: '0.74rem', color: '#16a34a', fontWeight: 600 }}>
                            ✓ Active Element
                          </span>
                        </div>

                        {/* Set as Center Watermark Quick Toggle */}
                        <div className="cert-toggle-row">
                          <div>
                            <span className="cert-toggle-label">Center Background Watermark</span>
                            <p style={{ margin: '2px 0 0', fontSize: '0.72rem', color: '#64748b' }}>
                              Subtle faint security watermark placed behind all certificate text
                            </p>
                          </div>
                          <input
                            type="checkbox"
                            checked={currentLogo.isWatermark}
                            onChange={(e) => {
                              const isWm = e.target.checked
                              updateLogo(currentLogo.id, {
                                isWatermark: isWm,
                                layerOrder: isWm ? 'behind' : 'front',
                                opacity: isWm ? 0.14 : 0.95,
                                x: 50,
                                y: 50,
                                scale: isWm ? 1.4 : 0.85,
                              })
                            }}
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                        </div>

                        {/* Watermark Opacity Slider & Presets */}
                        <div className="cert-slider-group" style={{ marginTop: 10 }}>
                          <div className="cert-slider-label">
                            <span style={{ fontWeight: 600 }}>Watermark Opacity</span>
                            <span style={{ fontWeight: 700, color: '#2563eb' }}>
                              {Math.round(currentLogo.opacity * 100)}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min="0.02"
                            max="1.0"
                            step="0.02"
                            value={currentLogo.opacity}
                            onChange={(e) =>
                              updateLogo(currentLogo.id, {
                                opacity: parseFloat(e.target.value),
                              })
                            }
                            style={{ width: '100%' }}
                          />
                          {/* Quick Opacity Presets */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginTop: 6 }}>
                            {[
                              { label: '8% Faint', val: 0.08 },
                              { label: '15% Light', val: 0.15 },
                              { label: '25% Mid', val: 0.25 },
                              { label: '60% Bold', val: 0.6 },
                              { label: '100% Solid', val: 1.0 },
                            ].map((preset) => (
                              <button
                                key={preset.val}
                                type="button"
                                className="cert-tool-action-btn"
                                style={{
                                  padding: '4px 2px',
                                  fontSize: '0.7rem',
                                  background: Math.abs(currentLogo.opacity - preset.val) < 0.05 ? '#2563eb' : '#f8fafc',
                                  color: Math.abs(currentLogo.opacity - preset.val) < 0.05 ? '#ffffff' : '#334155',
                                  borderColor: Math.abs(currentLogo.opacity - preset.val) < 0.05 ? '#2563eb' : '#cbd5e1',
                                }}
                                onClick={() => updateLogo(currentLogo.id, { opacity: preset.val })}
                              >
                                {preset.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Layer Order: Behind Text vs In Front */}
                        <div className="cert-form-group" style={{ marginTop: 12 }}>
                          <label className="cert-form-label">Layer Placement</label>
                          <div className="cert-radio-cards">
                            <button
                              type="button"
                              className={`cert-radio-card ${currentLogo.layerOrder !== 'front' ? 'active' : ''}`}
                              onClick={() =>
                                updateLogo(currentLogo.id, {
                                  layerOrder: 'behind',
                                  isWatermark: true,
                                })
                              }
                            >
                              Behind Text (Watermark)
                            </button>
                            <button
                              type="button"
                              className={`cert-radio-card ${currentLogo.layerOrder === 'front' ? 'active' : ''}`}
                              onClick={() =>
                                updateLogo(currentLogo.id, {
                                  layerOrder: 'front',
                                  isWatermark: false,
                                  opacity: Math.max(0.7, currentLogo.opacity),
                                })
                              }
                            >
                              In Front of Text (Seal / Stamp)
                            </button>
                          </div>
                        </div>

                        {/* Scale / Size Slider */}
                        <div className="cert-slider-group" style={{ marginTop: 10 }}>
                          <div className="cert-slider-label">
                            <span>Element Size (Scale)</span>
                            <span>{Math.round(currentLogo.scale * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0.2"
                            max="2.5"
                            step="0.05"
                            value={currentLogo.scale}
                            onChange={(e) =>
                              updateLogo(currentLogo.id, {
                                scale: parseFloat(e.target.value),
                              })
                            }
                            style={{ width: '100%' }}
                          />
                        </div>

                        {/* Position Presets */}
                        <div className="cert-form-group" style={{ marginTop: 10 }}>
                          <label className="cert-form-label">Position Presets</label>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                            <button
                              type="button"
                              className="cert-tool-action-btn"
                              onClick={() => updateLogo(currentLogo.id, { x: 18, y: 15 })}
                            >
                              Top-Left
                            </button>
                            <button
                              type="button"
                              className="cert-tool-action-btn"
                              onClick={() => updateLogo(currentLogo.id, { x: 50, y: 15 })}
                            >
                              Top-Center
                            </button>
                            <button
                              type="button"
                              className="cert-tool-action-btn"
                              onClick={() => updateLogo(currentLogo.id, { x: 82, y: 15 })}
                            >
                              Top-Right
                            </button>
                            <button
                              type="button"
                              className="cert-tool-action-btn"
                              onClick={() =>
                                updateLogo(currentLogo.id, {
                                  x: 50,
                                  y: 50,
                                  isWatermark: true,
                                  layerOrder: 'behind',
                                  opacity: 0.14,
                                  scale: 1.4,
                                })
                              }
                            >
                              Center
                            </button>
                            <button
                              type="button"
                              className="cert-tool-action-btn"
                              onClick={() => updateLogo(currentLogo.id, { x: 18, y: 84 })}
                            >
                              Bottom-Left
                            </button>
                            <button
                              type="button"
                              className="cert-tool-action-btn"
                              onClick={() => updateLogo(currentLogo.id, { x: 82, y: 84 })}
                            >
                              Bottom-Seal
                            </button>
                          </div>
                        </div>

                        {/* Position Fine-Tuning */}
                        <div className="cert-pos-controls" style={{ marginTop: 8 }}>
                          <div className="cert-pos-item">
                            <span>X: {currentLogo.x}%</span>
                            <div className="cert-pos-btn-group">
                              <button
                                type="button"
                                className="cert-pos-step-btn"
                                onClick={() =>
                                  updateLogo(currentLogo.id, {
                                    x: Math.max(2, currentLogo.x - 2),
                                  })
                                }
                              >
                                -2%
                              </button>
                              <button
                                type="button"
                                className="cert-pos-step-btn"
                                onClick={() =>
                                  updateLogo(currentLogo.id, {
                                    x: Math.min(98, currentLogo.x + 2),
                                  })
                                }
                              >
                                +2%
                              </button>
                            </div>
                          </div>
                          <div className="cert-pos-item">
                            <span>Y: {currentLogo.y}%</span>
                            <div className="cert-pos-btn-group">
                              <button
                                type="button"
                                className="cert-pos-step-btn"
                                onClick={() =>
                                  updateLogo(currentLogo.id, {
                                    y: Math.max(2, currentLogo.y - 2),
                                  })
                                }
                              >
                                -2%
                              </button>
                              <button
                                type="button"
                                className="cert-pos-step-btn"
                                onClick={() =>
                                  updateLogo(currentLogo.id, {
                                    y: Math.min(98, currentLogo.y + 2),
                                  })
                                }
                              >
                                +2%
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Rotation Controls */}
                        <div className="cert-slider-group" style={{ marginTop: 10 }}>
                          <div className="cert-slider-label">
                            <label className="cert-form-label" style={{ margin: 0 }}>Rotation Angle</label>
                            <span>{currentLogo.rotation || 0}°</span>
                          </div>
                          <input
                            type="range"
                            min="-180"
                            max="180"
                            step="5"
                            value={currentLogo.rotation || 0}
                            onChange={(e) =>
                              updateLogo(currentLogo.id, {
                                rotation: parseInt(e.target.value, 10),
                              })
                            }
                          />
                          <div className="cert-rot-btn-group">
                            {[0, -30, -45, 45, 90].map((deg) => (
                              <button
                                key={deg}
                                type="button"
                                className={`cert-rot-btn ${(currentLogo.rotation || 0) === deg ? 'active' : ''}`}
                                onClick={() => updateLogo(currentLogo.id, { rotation: deg })}
                              >
                                {deg}°
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Grayscale Toggle */}
                        <div className="cert-toggle-row" style={{ marginTop: 10 }}>
                          <span className="cert-toggle-label">Monochrome Grayscale</span>
                          <input
                            type="checkbox"
                            checked={currentLogo.grayscale}
                            onChange={(e) =>
                              updateLogo(currentLogo.id, { grayscale: e.target.checked })
                            }
                            style={{ width: 18, height: 18, cursor: 'pointer' }}
                          />
                        </div>
                      </div>
                    )
                  })()}
                </>
              )}

              {/* TAB 3: DOWNLOAD IN HD */}
              {sidebarTab === 'export' && (
                <div className="cert-export-card">
                  <h4 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 700 }}>
                    Download High Definition Certificate
                  </h4>
                  <p style={{ margin: '0 0 16px', fontSize: '0.8rem', color: '#64748b' }}>
                    Generate print-ready documents with crisp vector typography and your custom logo.
                  </p>

                  <div className="cert-form-group" style={{ marginBottom: 16 }}>
                    <label className="cert-form-label">Image Resolution</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <button
                        type="button"
                        className={`cert-tool-action-btn ${exportQuality === 'hd' ? 'active' : ''}`}
                        onClick={() => setExportQuality('hd')}
                      >
                        HD (1920×1358)
                      </button>
                      <button
                        type="button"
                        className={`cert-tool-action-btn ${exportQuality === '4k' ? 'active' : ''}`}
                        onClick={() => setExportQuality('4k')}
                      >
                        Ultra 4K (3840×2716)
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="cert-download-btn-hd"
                    disabled={isDownloading}
                    onClick={handleDownloadPng}
                  >
                    <Download size={18} />
                    {isDownloading ? 'Rendering HD...' : `Download ${exportQuality.toUpperCase()} Image (PNG)`}
                  </button>

                  <button
                    type="button"
                    className="cert-download-btn-pdf"
                    disabled={isDownloading}
                    onClick={handleDownloadPdf}
                  >
                    <FileText size={18} />
                    {isDownloading ? 'Generating PDF...' : 'Download Printable PDF (A4)'}
                  </button>

                  {downloadSuccess && (
                    <div
                      style={{
                        marginTop: 12,
                        padding: '10px',
                        background: '#dcfce7',
                        color: '#15803d',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        textAlign: 'center',
                      }}
                    >
                      ✓ {downloadSuccess.toUpperCase()} downloaded successfully!
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        </main>
      )}
    </div>
  )
}
