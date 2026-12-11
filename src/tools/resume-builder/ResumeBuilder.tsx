import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  Download,
  FileText,
  GripVertical,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { evaluateAts, estimateResumePages, matchJobDescription } from './atsEngine'
import {
  ACCENT_COLORS,
  COMPARISON_ROWS,
  createEmptyResume,
  createExampleResume,
  createId,
  FRESHER_FORMAT_STEPS,
  loadSavedDraft,
  loadSavedPrefs,
  reorderSectionsForTemplate,
  RESUME_DRAFT_STORAGE_KEY,
  RESUME_FAQS,
  RESUME_PREFS_STORAGE_KEY,
  RESUME_TEMPLATES,
  SECTION_GUIDE_ROWS,
} from './resumeData'
import { downloadResumeDocx, downloadResumePdf } from './resumeExportEngine'
import { importResumeFile, parseResumeFromText } from './resumeParser'
import { ResumePaper, ScoreRing, TemplateThumb } from './ResumePaper'
import type {
  AccentColorId,
  ResumeCustomSection,
  ResumeData,
  ResumeEducationItem,
  ResumeExperienceItem,
  ResumeProjectItem,
  ResumeTemplateId,
} from './types'
import './ResumeBuilder.css'

export default function ResumeBuilder() {
  const initialPrefs = useMemo(() => loadSavedPrefs(), [])
  const [resume, setResume] = useState<ResumeData>(() => loadSavedDraft() ?? createEmptyResume())
  const [templateId, setTemplateId] = useState<ResumeTemplateId>(
    (RESUME_TEMPLATES.some((t) => t.id === initialPrefs.templateId)
      ? initialPrefs.templateId
      : 'modern') as ResumeTemplateId,
  )
  const [accentId, setAccentId] = useState<AccentColorId>(
    (ACCENT_COLORS.some((c) => c.id === initialPrefs.accentId)
      ? initialPrefs.accentId
      : 'blue') as AccentColorId,
  )
  const [saveDraft, setSaveDraft] = useState<boolean>(initialPrefs.saveDraft)
  const [rightTab, setRightTab] = useState<'look' | 'check'>('look')
  const [mobileTab, setMobileTab] = useState<'details' | 'design' | 'check' | 'preview'>('details')
  const [openMobileStep, setOpenMobileStep] = useState<string>('personal')

  const [pasteOpen, setPasteOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [isDragOverUpload, setIsDragOverUpload] = useState(false)
  const [importNotice, setImportNotice] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(null)

  const [draggingSectionId, setDraggingSectionId] = useState<string | null>(null)
  const [dragOverSectionId, setDragOverSectionId] = useState<string | null>(null)

  const [jobAdText, setJobAdText] = useState('')
  const [activeJobAd, setActiveJobAd] = useState('')

  const [exporting, setExporting] = useState<'pdf' | 'docx' | null>(null)
  const [toast, setToast] = useState<string>('')
  const [openFaq, setOpenFaq] = useState<number>(0)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const paperRef = useRef<HTMLDivElement>(null)
  const toastTimerRef = useRef<number | null>(null)

  const accent = useMemo(
    () => ACCENT_COLORS.find((c) => c.id === accentId) ?? ACCENT_COLORS[2],
    [accentId],
  )

  const showToast = (msg: string) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3400)
  }

  useEffect(() => {
    try {
      window.localStorage.setItem(
        RESUME_PREFS_STORAGE_KEY,
        JSON.stringify({ templateId, accentId, saveDraft }),
      )
      if (saveDraft) {
        window.localStorage.setItem(RESUME_DRAFT_STORAGE_KEY, JSON.stringify(resume))
      } else {
        window.localStorage.removeItem(RESUME_DRAFT_STORAGE_KEY)
      }
    } catch {
      /* ignore private-mode storage errors */
    }
  }, [resume, templateId, accentId, saveDraft])

  const estimatedPages = useMemo(
    () => estimateResumePages(resume, templateId === 'compact'),
    [resume, templateId],
  )

  const atsReport = useMemo(
    () => evaluateAts(resume, estimatedPages),
    [resume, estimatedPages],
  )

  const jobMatchReport = useMemo(
    () => (activeJobAd ? matchJobDescription(resume, activeJobAd) : null),
    [resume, activeJobAd],
  )

  /* ==================== SECTION & DATA MUTATORS ==================== */

  const handleSelectTemplate = (nextId: ResumeTemplateId) => {
    setTemplateId(nextId)
    const meta = RESUME_TEMPLATES.find((t) => t.id === nextId)
    if (meta?.recommendedOrder) {
      setResume((prev) => ({
        ...prev,
        sections: reorderSectionsForTemplate(prev.sections, meta.recommendedOrder),
      }))
    }
  }

  const toggleSectionVisible = (id: string) => {
    setResume((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)),
    }))
  }

  const moveSection = (id: string, direction: -1 | 1) => {
    setResume((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === id)
      const target = idx + direction
      if (idx < 0 || target < 0 || target >= prev.sections.length) return prev
      const next = [...prev.sections]
      const [moved] = next.splice(idx, 1)
      next.splice(target, 0, moved)
      return { ...prev, sections: next }
    })
  }

  const reorderSectionByDrop = (fromId: string, toId: string) => {
    if (!fromId || !toId || fromId === toId) return
    setResume((prev) => {
      const fromIdx = prev.sections.findIndex((s) => s.id === fromId)
      const toIdx = prev.sections.findIndex((s) => s.id === toId)
      if (fromIdx < 0 || toIdx < 0) return prev
      const next = [...prev.sections]
      const [moved] = next.splice(fromIdx, 1)
      next.splice(toIdx, 0, moved)
      return { ...prev, sections: next }
    })
  }

  const focusPaperSection = (sectionId: string) => {
    const el = paperRef.current?.querySelector(`[data-rb-section="${sectionId}"]`) as HTMLElement | null
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const focusable = el.querySelector('input, textarea') as HTMLElement | null
    if (focusable) focusable.focus({ preventScroll: true })
  }

  const addCustomSection = () => {
    const id = createId('extra')
    const newSec: ResumeCustomSection = { id, heading: 'New section', items: [''] }
    setResume((prev) => ({
      ...prev,
      customSections: [...prev.customSections, newSec],
      sections: [...prev.sections, { id, label: newSec.heading, visible: true, isCustom: true }],
    }))
    window.setTimeout(() => focusPaperSection(id), 40)
  }

  const deleteCustomSection = (id: string) => {
    setResume((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((c) => c.id !== id),
      sections: prev.sections.filter((s) => s.id !== id),
    }))
  }

  const updatePersonal = (field: keyof ResumeData['personal'], value: string) => {
    setResume((prev) => ({ ...prev, personal: { ...prev.personal, [field]: value } }))
  }

  const updateExp = (id: string, patch: Partial<ResumeExperienceItem>) => {
    setResume((prev) => ({
      ...prev,
      experience: prev.experience.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }
  const addExp = () => {
    setResume((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { id: createId('exp'), jobTitle: '', company: '', city: '', startDate: '', endDate: '', bullets: [''] },
      ],
    }))
  }
  const removeExp = (id: string) => {
    setResume((prev) => {
      const next = prev.experience.filter((item) => item.id !== id)
      return {
        ...prev,
        experience:
          next.length > 0
            ? next
            : [{ id: createId('exp'), jobTitle: '', company: '', city: '', startDate: '', endDate: '', bullets: [''] }],
      }
    })
  }
  const moveExp = (id: string, dir: -1 | 1) => {
    setResume((prev) => {
      const idx = prev.experience.findIndex((i) => i.id === id)
      const target = idx + dir
      if (idx < 0 || target < 0 || target >= prev.experience.length) return prev
      const next = [...prev.experience]
      const [moved] = next.splice(idx, 1)
      next.splice(target, 0, moved)
      return { ...prev, experience: next }
    })
  }

  const updateProj = (id: string, patch: Partial<ResumeProjectItem>) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }
  const addProj = () => {
    setResume((prev) => ({
      ...prev,
      projects: [...prev.projects, { id: createId('proj'), name: '', link: '', bullets: [''] }],
    }))
  }
  const removeProj = (id: string) => {
    setResume((prev) => {
      const next = prev.projects.filter((item) => item.id !== id)
      return {
        ...prev,
        projects: next.length > 0 ? next : [{ id: createId('proj'), name: '', link: '', bullets: [''] }],
      }
    })
  }
  const moveProj = (id: string, dir: -1 | 1) => {
    setResume((prev) => {
      const idx = prev.projects.findIndex((i) => i.id === id)
      const target = idx + dir
      if (idx < 0 || target < 0 || target >= prev.projects.length) return prev
      const next = [...prev.projects]
      const [moved] = next.splice(idx, 1)
      next.splice(target, 0, moved)
      return { ...prev, projects: next }
    })
  }

  const updateEdu = (id: string, patch: Partial<ResumeEducationItem>) => {
    setResume((prev) => ({
      ...prev,
      education: prev.education.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }
  const addEdu = () => {
    setResume((prev) => ({
      ...prev,
      education: [...prev.education, { id: createId('edu'), degree: '', school: '', year: '', score: '' }],
    }))
  }
  const removeEdu = (id: string) => {
    setResume((prev) => {
      const next = prev.education.filter((item) => item.id !== id)
      return {
        ...prev,
        education: next.length > 0 ? next : [{ id: createId('edu'), degree: '', school: '', year: '', score: '' }],
      }
    })
  }
  const moveEdu = (id: string, dir: -1 | 1) => {
    setResume((prev) => {
      const idx = prev.education.findIndex((i) => i.id === id)
      const target = idx + dir
      if (idx < 0 || target < 0 || target >= prev.education.length) return prev
      const next = [...prev.education]
      const [moved] = next.splice(idx, 1)
      next.splice(target, 0, moved)
      return { ...prev, education: next }
    })
  }

  const updateCustomHeading = (id: string, heading: string) => {
    setResume((prev) => ({
      ...prev,
      customSections: prev.customSections.map((c) => (c.id === id ? { ...c, heading } : c)),
      sections: prev.sections.map((s) => (s.id === id ? { ...s, label: heading || 'Untitled' } : s)),
    }))
  }
  const updateCustomItems = (id: string, items: string[]) => {
    setResume((prev) => ({
      ...prev,
      customSections: prev.customSections.map((c) => (c.id === id ? { ...c, items } : c)),
    }))
  }

  const addSkillKeywordFromMatch = (skill: string) => {
    setResume((prev) => {
      const nonEmpty = prev.skills.filter((s) => s.trim())
      if (nonEmpty.length === 0) return { ...prev, skills: [`Skills: ${skill}`] }
      const next = [...prev.skills]
      const lastIdx = next.length - 1
      next[lastIdx] = next[lastIdx].trim() ? `${next[lastIdx].trim()}, ${skill}` : `Skills: ${skill}`
      return { ...prev, skills: next }
    })
    showToast(`Added "${skill}" to Skills`)
  }

  /* ==================== IMPORT & EXPORT HANDLERS ==================== */

  const handleFileUpload = async (file: File | undefined | null) => {
    if (!file) return
    setImportNotice(null)
    try {
      const result = await importResumeFile(file)
      if (result.warning) {
        setImportNotice({ kind: 'warn', text: result.warning })
        setPasteOpen(true)
        return
      }
      if (result.data) {
        setResume(result.data)
        setImportNotice({
          kind: 'ok',
          text: `Imported "${file.name}" locally in your browser. Review and polish any fields below.`,
        })
        showToast('Resume imported on your device')
      }
    } catch (err) {
      setImportNotice({
        kind: 'warn',
        text: err instanceof Error ? err.message : 'Could not read that file. Try pasting your text instead.',
      })
      setPasteOpen(true)
    }
  }

  const handleParsePastedText = () => {
    if (!pasteText.trim()) return
    setResume(parseResumeFromText(pasteText))
    setPasteOpen(false)
    setImportNotice({ kind: 'ok', text: 'Sorted your pasted text into the resume sections below.' })
    showToast('Pasted text sorted into your resume')
  }

  const handleFillExample = () => {
    const sample = createExampleResume()
    const tpl = RESUME_TEMPLATES.find((t) => t.id === templateId)
    if (tpl?.recommendedOrder) {
      sample.sections = reorderSectionsForTemplate(sample.sections, tpl.recommendedOrder)
    }
    setResume(sample)
    setImportNotice(null)
    showToast('Filled with example resume (100/100 ATS score)')
  }

  const handleClearAll = () => {
    const confirmed = window.confirm(
      'Delete everything you typed and the saved draft on this device? This cannot be undone.',
    )
    if (!confirmed) return
    setResume(createEmptyResume())
    setJobAdText('')
    setActiveJobAd('')
    setImportNotice(null)
    try {
      window.localStorage.removeItem(RESUME_DRAFT_STORAGE_KEY)
    } catch {
      /* ignore */
    }
    showToast('All resume data cleared from this device')
  }

  const handleDownloadPdf = async () => {
    if (exporting) return
    setExporting('pdf')
    try {
      await downloadResumePdf(resume, templateId, accentId)
      showToast('PDF saved to your device')
    } catch (err) {
      console.error('PDF export failed:', err)
      showToast('Could not generate PDF. Please try again.')
    } finally {
      setExporting(null)
    }
  }

  const handleDownloadDocx = async () => {
    if (exporting) return
    setExporting('docx')
    try {
      await downloadResumeDocx(resume, templateId, accentId)
      showToast('Word (.docx) saved to your device')
    } catch (err) {
      console.error('DOCX export failed:', err)
      showToast('Could not generate Word file. Please try again.')
    } finally {
      setExporting(null)
    }
  }

  const paperHandlers = {
    resume,
    templateId,
    accent,
    onUpdatePersonal: updatePersonal,
    onUpdateSummary: (value: string) => setResume((prev) => ({ ...prev, summary: value })),
    onUpdateExp: updateExp,
    onAddExp: addExp,
    onRemoveExp: removeExp,
    onMoveExp: moveExp,
    onUpdateProj: updateProj,
    onAddProj: addProj,
    onRemoveProj: removeProj,
    onMoveProj: moveProj,
    onUpdateEdu: updateEdu,
    onAddEdu: addEdu,
    onRemoveEdu: removeEdu,
    onMoveEdu: moveEdu,
    onUpdateSkills: (skills: string[]) => setResume((prev) => ({ ...prev, skills })),
    onUpdateCustomHeading: updateCustomHeading,
    onUpdateCustomItems: updateCustomItems,
  }

  /* ==================== SHARED PANELS ==================== */

  const renderLookPanel = () => (
    <div className="rb-panel-body">
      <div className="rb-panel-group">
        <div className="rb-panel-label-row">
          <span className="rb-panel-label">Template</span>
          <span className="rb-panel-sub">
            {RESUME_TEMPLATES.find((t) => t.id === templateId)?.name}
          </span>
        </div>
        <div className="rb-tpl-grid">
          {RESUME_TEMPLATES.map((tpl) => {
            const active = tpl.id === templateId
            return (
              <button
                key={tpl.id}
                type="button"
                className={`rb-tpl-card ${active ? 'is-active' : ''}`}
                onClick={() => handleSelectTemplate(tpl.id)}
                title={tpl.description}
              >
                <TemplateThumb templateId={tpl.id} accentHex={accent.hex} softBg={accent.softBg} />
                <span className="rb-tpl-name">{tpl.name}</span>
                <span className="rb-tpl-short">{tpl.shortLabel}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="rb-panel-group">
        <div className="rb-panel-label-row">
          <span className="rb-panel-label">Accent colour</span>
          <span className="rb-panel-sub">{accent.name}</span>
        </div>
        <div className="rb-color-grid">
          {ACCENT_COLORS.map((swatch) => {
            const active = swatch.id === accentId
            return (
              <button
                key={swatch.id}
                type="button"
                className={`rb-color-swatch ${active ? 'is-active' : ''}`}
                onClick={() => setAccentId(swatch.id)}
                title={swatch.name}
                aria-label={`Accent colour ${swatch.name}`}
                aria-pressed={active}
              >
                <span className="rb-color-dot" style={{ backgroundColor: swatch.hex }}>
                  {active && <Check size={12} strokeWidth={3} color="#ffffff" />}
                </span>
                <span className="rb-color-name">{swatch.name}</span>
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        className="rb-ats-teaser"
        onClick={() => {
          setRightTab('check')
          setMobileTab('check')
        }}
      >
        <ScoreRing score={atsReport.score} size={48} strokeWidth={4.5} />
        <div className="rb-ats-teaser-copy">
          <strong>Resume score</strong>
          <span>
            {atsReport.issues.length === 0
              ? 'All 13 checks passed'
              : `${atsReport.issues.length} ${atsReport.issues.length === 1 ? 'thing' : 'things'} to fix`}
          </span>
        </div>
        <ChevronRight size={17} className="rb-ats-teaser-arrow" />
      </button>
    </div>
  )

  const renderCheckPanel = () => (
    <div className="rb-panel-body">
      <div className="rb-ats-summary-card">
        <ScoreRing score={atsReport.score} size={58} strokeWidth={5} />
        <div>
          <strong className="rb-ats-title">ATS check: {atsReport.score}/100</strong>
          <p className="rb-ats-subtitle">
            {atsReport.issues.length === 0
              ? 'All checks passed. Ready to download your PDF.'
              : `Fix ${atsReport.issues.length} ${atsReport.issues.length === 1 ? 'item' : 'items'} below to boost ATS readability.`}
          </p>
        </div>
      </div>

      {atsReport.issues.length > 0 && (
        <div className="rb-ats-issues">
          {atsReport.issues.map((item) => (
            <div key={item.id} className="rb-ats-issue-row">
              <AlertCircle size={15} className="rb-issue-icon" />
              <div>
                <strong>{item.label}</strong>
                <p>{item.tip}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <details className="rb-ats-passed" open={atsReport.issues.length === 0}>
        <summary>
          <span>
            {atsReport.passedCount} {atsReport.passedCount === 1 ? 'check' : 'checks'} passed
          </span>
          <ChevronDown size={14} />
        </summary>
        <ul>
          {atsReport.checks
            .filter((c) => c.passed)
            .map((c) => (
              <li key={c.id}>
                <Check size={13} className="rb-check-ok" />
                <span>{c.label}</span>
              </li>
            ))}
        </ul>
      </details>

      <p className="rb-ats-disclaimer">
        Our checklist of what ATS software and recruiters look for. It updates live as you type.
      </p>

      <div className="rb-jd-box">
        <div className="rb-jd-head">
          <strong>Match to a job ad</strong>
          <span className="rb-optional-pill">optional</span>
        </div>
        <p className="rb-jd-hint">
          Paste a job description to see which required keywords are missing from your resume.
        </p>
        <textarea
          rows={5}
          maxLength={12000}
          value={jobAdText}
          onChange={(e) => setJobAdText(e.target.value)}
          placeholder="Paste the job requirements and skills here..."
          className="rb-jd-textarea"
        />
        <div className="rb-jd-actions">
          <button
            type="button"
            className="rb-btn-primary rb-btn-sm"
            disabled={jobAdText.trim().length < 20}
            onClick={() => setActiveJobAd(jobAdText)}
          >
            Check my match
          </button>
          {(jobAdText || activeJobAd) && (
            <button
              type="button"
              className="rb-btn-ghost rb-btn-sm"
              onClick={() => {
                setJobAdText('')
                setActiveJobAd('')
              }}
            >
              Clear the ad
            </button>
          )}
        </div>

        {jobMatchReport && (
          <div className="rb-jd-results">
            {jobMatchReport.totalKeywords === 0 ? (
              <p className="rb-jd-empty">
                No specific skills detected yet — paste the Requirements or Skills section of the job ad.
              </p>
            ) : (
              <>
                <div className="rb-jd-score-row">
                  <ScoreRing score={jobMatchReport.score} size={50} strokeWidth={4.5} />
                  <div>
                    <strong>{jobMatchReport.score}% keyword match</strong>
                    <span>
                      {jobMatchReport.matchedCount} of {jobMatchReport.totalKeywords} skills found
                    </span>
                  </div>
                </div>

                {jobMatchReport.missing.length > 0 && (
                  <div className="rb-jd-group">
                    <span className="rb-jd-group-label">Not in your resume yet (click to add to Skills)</span>
                    <div className="rb-jd-chips">
                      {jobMatchReport.missing.map((item) => (
                        <button
                          key={item.skill}
                          type="button"
                          className={`rb-jd-chip is-missing ${item.required ? 'is-req' : ''}`}
                          onClick={() => addSkillKeywordFromMatch(item.skill)}
                          title={`Click to add "${item.skill}" to your Skills section`}
                        >
                          <Plus size={11} />
                          <span>{item.skill}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {jobMatchReport.matched.length > 0 && (
                  <div className="rb-jd-group">
                    <span className="rb-jd-group-label">Already in your resume</span>
                    <div className="rb-jd-chips">
                      {jobMatchReport.matched.map((item) => (
                        <span
                          key={item.skill}
                          className={`rb-jd-chip is-matched ${item.skillsOnlyWarning ? 'is-skills-only' : ''}`}
                          title={
                            item.skillsOnlyWarning
                              ? `Found only in Skills — try mentioning "${item.skill}" in an Experience or Project bullet too`
                              : `Found in: ${item.sections.join(', ')}`
                          }
                        >
                          <Check size={11} />
                          <span>{item.skill}</span>
                          <small>{item.sections.join(', ')}</small>
                        </span>
                      ))}
                    </div>
                    {jobMatchReport.skillsOnlyCount > 0 && (
                      <p className="rb-jd-warn-note">
                        Tip: {jobMatchReport.skillsOnlyCount} matched{' '}
                        {jobMatchReport.skillsOnlyCount === 1 ? 'skill appears' : 'skills appear'} only in
                        Skills — demonstrate them inside an Experience or Project bullet too.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )

  /* ==================== MOBILE ACCORDION FORM ==================== */

  const filledExpCount = resume.experience.filter((e) => e.jobTitle.trim() || e.company.trim()).length
  const filledProjCount = resume.projects.filter((p) => p.name.trim()).length
  const filledEduCount = resume.education.filter((e) => e.degree.trim() || e.school.trim()).length
  const filledSkillsCount = resume.skills.filter((s) => s.trim()).length

  const renderMobileDetailsForm = () => (
    <div className="rb-mobile-form">
      <details
        className="rb-m-accordion"
        open={openMobileStep === 'personal'}
        onToggle={(e) => {
          if ((e.currentTarget as HTMLDetailsElement).open) setOpenMobileStep('personal')
        }}
      >
        <summary>
          <span className="rb-m-step-num">1</span>
          <strong>Your details</strong>
          <span className="rb-m-badge">{resume.personal.fullName.trim() ? 'Added' : 'Required'}</span>
        </summary>
        <div className="rb-m-fields">
          <label>
            Full name
            <input
              type="text"
              maxLength={80}
              value={resume.personal.fullName}
              onChange={(e) => updatePersonal('fullName', e.target.value)}
              placeholder="Priya Sharma"
            />
          </label>
          <label>
            Job title you want
            <input
              type="text"
              maxLength={100}
              value={resume.personal.jobTitle}
              onChange={(e) => updatePersonal('jobTitle', e.target.value)}
              placeholder="Data Analyst"
            />
          </label>
          <div className="rb-m-two-col">
            <label>
              Email
              <input
                type="email"
                maxLength={100}
                value={resume.personal.email}
                onChange={(e) => updatePersonal('email', e.target.value)}
                placeholder="priya@example.com"
              />
            </label>
            <label>
              Phone
              <input
                type="tel"
                maxLength={40}
                value={resume.personal.phone}
                onChange={(e) => updatePersonal('phone', e.target.value)}
                placeholder="+91 98765 43210"
              />
            </label>
          </div>
          <label>
            City
            <input
              type="text"
              maxLength={80}
              value={resume.personal.city}
              onChange={(e) => updatePersonal('city', e.target.value)}
              placeholder="Bengaluru, India"
            />
          </label>
          <div className="rb-m-two-col">
            <label>
              LinkedIn
              <input
                type="text"
                maxLength={120}
                value={resume.personal.linkedin}
                onChange={(e) => updatePersonal('linkedin', e.target.value)}
                placeholder="linkedin.com/in/priya"
              />
            </label>
            <label>
              Website or portfolio
              <input
                type="text"
                maxLength={120}
                value={resume.personal.website}
                onChange={(e) => updatePersonal('website', e.target.value)}
                placeholder="github.com/priya"
              />
            </label>
          </div>
          <button type="button" className="rb-m-next-btn" onClick={() => setOpenMobileStep('summary')}>
            Next: Summary <ChevronRight size={14} />
          </button>
        </div>
      </details>

      <details
        className="rb-m-accordion"
        open={openMobileStep === 'summary'}
        onToggle={(e) => {
          if ((e.currentTarget as HTMLDetailsElement).open) setOpenMobileStep('summary')
        }}
      >
        <summary>
          <span className="rb-m-step-num">2</span>
          <strong>Summary</strong>
          <span className="rb-m-badge">{resume.summary.trim() ? 'Added' : 'Optional'}</span>
        </summary>
        <div className="rb-m-fields">
          <label>
            Short professional summary
            <textarea
              rows={4}
              maxLength={1200}
              value={resume.summary}
              onChange={(e) => setResume((prev) => ({ ...prev, summary: e.target.value }))}
              placeholder="Final-year B.Tech student with hands-on SQL and Python projects, looking for a data analyst role."
            />
          </label>
          <button type="button" className="rb-m-next-btn" onClick={() => setOpenMobileStep('experience')}>
            Next: Experience <ChevronRight size={14} />
          </button>
        </div>
      </details>

      <details
        className="rb-m-accordion"
        open={openMobileStep === 'experience'}
        onToggle={(e) => {
          if ((e.currentTarget as HTMLDetailsElement).open) setOpenMobileStep('experience')
        }}
      >
        <summary>
          <span className="rb-m-step-num">3</span>
          <strong>Experience</strong>
          <span className="rb-m-badge">{filledExpCount} added</span>
        </summary>
        <div className="rb-m-fields">
          <p className="rb-m-hint">
            Newest first. Start each point with a verb and add a number if you can. No experience yet? Leave empty.
          </p>
          {resume.experience.map((exp, idx) => (
            <div key={exp.id} className="rb-m-card">
              <div className="rb-m-card-head">
                <strong>Role #{idx + 1}</strong>
                <div className="rb-m-card-actions">
                  <button type="button" disabled={idx === 0} onClick={() => moveExp(exp.id, -1)}>
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === resume.experience.length - 1}
                    onClick={() => moveExp(exp.id, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button type="button" onClick={() => removeExp(exp.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <label>
                Job title
                <input
                  type="text"
                  maxLength={120}
                  value={exp.jobTitle}
                  onChange={(e) => updateExp(exp.id, { jobTitle: e.target.value })}
                  placeholder="Data Analyst"
                />
              </label>
              <div className="rb-m-two-col">
                <label>
                  Company
                  <input
                    type="text"
                    maxLength={120}
                    value={exp.company}
                    onChange={(e) => updateExp(exp.id, { company: e.target.value })}
                    placeholder="Acme Analytics"
                  />
                </label>
                <label>
                  City
                  <input
                    type="text"
                    maxLength={80}
                    value={exp.city}
                    onChange={(e) => updateExp(exp.id, { city: e.target.value })}
                    placeholder="Bengaluru"
                  />
                </label>
              </div>
              <div className="rb-m-two-col">
                <label>
                  Start
                  <input
                    type="text"
                    maxLength={40}
                    value={exp.startDate}
                    onChange={(e) => updateExp(exp.id, { startDate: e.target.value })}
                    placeholder="Jan 2023"
                  />
                </label>
                <label>
                  End
                  <input
                    type="text"
                    maxLength={40}
                    value={exp.endDate}
                    onChange={(e) => updateExp(exp.id, { endDate: e.target.value })}
                    placeholder="Present"
                  />
                </label>
              </div>
              <label>
                What you did, one point per line
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={exp.bullets.join('\n')}
                  onChange={(e) => updateExp(exp.id, { bullets: e.target.value.split('\n') })}
                  placeholder={'Built a Power BI dashboard used by 40 store managers\nAutomated weekly reports with Python, saving 5 hours/week'}
                />
              </label>
            </div>
          ))}
          <button type="button" className="rb-m-add-btn" onClick={addExp}>
            <Plus size={14} /> Add a job or internship
          </button>
          <button type="button" className="rb-m-next-btn" onClick={() => setOpenMobileStep('projects')}>
            Next: Projects <ChevronRight size={14} />
          </button>
        </div>
      </details>

      <details
        className="rb-m-accordion"
        open={openMobileStep === 'projects'}
        onToggle={(e) => {
          if ((e.currentTarget as HTMLDetailsElement).open) setOpenMobileStep('projects')
        }}
      >
        <summary>
          <span className="rb-m-step-num">4</span>
          <strong>Projects</strong>
          <span className="rb-m-badge">{filledProjCount} added</span>
        </summary>
        <div className="rb-m-fields">
          {resume.projects.map((proj, idx) => (
            <div key={proj.id} className="rb-m-card">
              <div className="rb-m-card-head">
                <strong>Project #{idx + 1}</strong>
                <div className="rb-m-card-actions">
                  <button type="button" disabled={idx === 0} onClick={() => moveProj(proj.id, -1)}>
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === resume.projects.length - 1}
                    onClick={() => moveProj(proj.id, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button type="button" onClick={() => removeProj(proj.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <label>
                Project name
                <input
                  type="text"
                  maxLength={120}
                  value={proj.name}
                  onChange={(e) => updateProj(proj.id, { name: e.target.value })}
                  placeholder="Movie recommender"
                />
              </label>
              <label>
                Link
                <input
                  type="text"
                  maxLength={120}
                  value={proj.link}
                  onChange={(e) => updateProj(proj.id, { link: e.target.value })}
                  placeholder="github.com/priya/recs"
                />
              </label>
              <label>
                What you built, one point per line
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={proj.bullets.join('\n')}
                  onChange={(e) => updateProj(proj.id, { bullets: e.target.value.split('\n') })}
                  placeholder="Built a Python app suggesting films from viewing history, 1,000+ users"
                />
              </label>
            </div>
          ))}
          <button type="button" className="rb-m-add-btn" onClick={addProj}>
            <Plus size={14} /> Add a project
          </button>
          <button type="button" className="rb-m-next-btn" onClick={() => setOpenMobileStep('education')}>
            Next: Education <ChevronRight size={14} />
          </button>
        </div>
      </details>

      <details
        className="rb-m-accordion"
        open={openMobileStep === 'education'}
        onToggle={(e) => {
          if ((e.currentTarget as HTMLDetailsElement).open) setOpenMobileStep('education')
        }}
      >
        <summary>
          <span className="rb-m-step-num">5</span>
          <strong>Education</strong>
          <span className="rb-m-badge">{filledEduCount} added</span>
        </summary>
        <div className="rb-m-fields">
          {resume.education.map((edu, idx) => (
            <div key={edu.id} className="rb-m-card">
              <div className="rb-m-card-head">
                <strong>Education #{idx + 1}</strong>
                <div className="rb-m-card-actions">
                  <button type="button" disabled={idx === 0} onClick={() => moveEdu(edu.id, -1)}>
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === resume.education.length - 1}
                    onClick={() => moveEdu(edu.id, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button type="button" onClick={() => removeEdu(edu.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <label>
                Degree or course
                <input
                  type="text"
                  maxLength={120}
                  value={edu.degree}
                  onChange={(e) => updateEdu(edu.id, { degree: e.target.value })}
                  placeholder="B.Tech, Computer Science"
                />
              </label>
              <label>
                College or school
                <input
                  type="text"
                  maxLength={120}
                  value={edu.school}
                  onChange={(e) => updateEdu(edu.id, { school: e.target.value })}
                  placeholder="Anna University"
                />
              </label>
              <div className="rb-m-two-col">
                <label>
                  Year
                  <input
                    type="text"
                    maxLength={60}
                    value={edu.year}
                    onChange={(e) => updateEdu(edu.id, { year: e.target.value })}
                    placeholder="2019 – 2023"
                  />
                </label>
                <label>
                  Marks, CGPA or honours
                  <input
                    type="text"
                    maxLength={80}
                    value={edu.score}
                    onChange={(e) => updateEdu(edu.id, { score: e.target.value })}
                    placeholder="CGPA 8.4"
                  />
                </label>
              </div>
            </div>
          ))}
          <button type="button" className="rb-m-add-btn" onClick={addEdu}>
            <Plus size={14} /> Add education
          </button>
          <button type="button" className="rb-m-next-btn" onClick={() => setOpenMobileStep('skills')}>
            Next: Skills <ChevronRight size={14} />
          </button>
        </div>
      </details>

      <details
        className="rb-m-accordion"
        open={openMobileStep === 'skills'}
        onToggle={(e) => {
          if ((e.currentTarget as HTMLDetailsElement).open) setOpenMobileStep('skills')
        }}
      >
        <summary>
          <span className="rb-m-step-num">6</span>
          <strong>Skills</strong>
          <span className="rb-m-badge">{filledSkillsCount} groups</span>
        </summary>
        <div className="rb-m-fields">
          <p className="rb-m-hint">One group per line. Use the same words the job ad uses.</p>
          <label>
            Skills (one group per line)
            <textarea
              rows={4}
              maxLength={1200}
              value={resume.skills.join('\n')}
              onChange={(e) => setResume((prev) => ({ ...prev, skills: e.target.value.split('\n') }))}
              placeholder={'Languages: SQL, Python (pandas), R\nBI: Power BI, Tableau, Excel'}
            />
          </label>
          <button type="button" className="rb-m-next-btn" onClick={() => setOpenMobileStep('extras')}>
            Next: More sections <ChevronRight size={14} />
          </button>
        </div>
      </details>

      <details
        className="rb-m-accordion"
        open={openMobileStep === 'extras'}
        onToggle={(e) => {
          if ((e.currentTarget as HTMLDetailsElement).open) setOpenMobileStep('extras')
        }}
      >
        <summary>
          <span className="rb-m-step-num">7</span>
          <strong>Certifications &amp; More sections</strong>
          <span className="rb-m-badge">{resume.customSections.length} sections</span>
        </summary>
        <div className="rb-m-fields">
          {resume.customSections.map((sec) => (
            <div key={sec.id} className="rb-m-card">
              <div className="rb-m-card-head">
                <strong>{sec.heading || 'Custom Section'}</strong>
                <button type="button" onClick={() => deleteCustomSection(sec.id)}>
                  <Trash2 size={13} />
                </button>
              </div>
              <label>
                Heading
                <input
                  type="text"
                  maxLength={80}
                  value={sec.heading}
                  onChange={(e) => updateCustomHeading(sec.id, e.target.value)}
                  placeholder="Certifications"
                />
              </label>
              <label>
                One item per line
                <textarea
                  rows={4}
                  maxLength={2000}
                  value={sec.items.join('\n')}
                  onChange={(e) => updateCustomItems(sec.id, e.target.value.split('\n'))}
                  placeholder="Google Data Analytics Certificate (Coursera, 2024)"
                />
              </label>
            </div>
          ))}
          <button type="button" className="rb-m-add-btn" onClick={addCustomSection}>
            <Plus size={14} /> Add a section
          </button>
        </div>
      </details>

      <div className="rb-mobile-quick-footer">
        <button type="button" className="rb-link-btn" onClick={handleFillExample}>
          Fill with an example
        </button>
        <button type="button" className="rb-link-btn is-danger" onClick={handleClearAll}>
          Clear my data
        </button>
      </div>
    </div>
  )

  return (
    <div className="rb-page">
      <section className="rb-hero">
        <nav className="rb-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Tools</span>
          <span>/</span>
          <span aria-current="page">Resume Builder</span>
        </nav>

        <h1 className="rb-hero-title">Free Resume Builder &amp; ATS Checker</h1>
        <p className="rb-hero-subtitle">
          Made for students, freshers, and professionals. Edit directly on the page, check your
          ATS score in real time, match any job description, and export clean PDF or Word files.
        </p>

        <div className="rb-trust-pills">
          <span className="rb-trust-pill">
            <CheckCircle2 size={14} /> Free forever
          </span>
          <span className="rb-trust-pill">
            <ShieldCheck size={14} /> No sign-up, no watermark
          </span>
          <span className="rb-trust-pill">
            <FileText size={14} /> PDF and Word (.docx) download
          </span>
          <span className="rb-trust-pill">
            <Lock size={14} /> Nothing leaves your device
          </span>
        </div>
      </section>

      <section className="rb-frame-outer" aria-label="Resume Builder Workspace">
        <div className="rb-frame">
          <div className="rb-window-bar">
            <div className="rb-window-dots" aria-hidden="true">
              <span className="dot-red" />
              <span className="dot-yellow" />
              <span className="dot-green" />
            </div>
            <div className="rb-window-title">
              imgmojo — resume builder <span>· Nothing leaves your device</span>
            </div>
            <div className="rb-window-spacer" aria-hidden="true" />
          </div>

          <div className="rb-import-bar">
            <div
              className={`rb-dropzone ${isDragOverUpload ? 'is-dragover' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragOverUpload(true)
              }}
              onDragLeave={() => setIsDragOverUpload(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragOverUpload(false)
                void handleFileUpload(e.dataTransfer.files?.[0])
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                style={{ display: 'none' }}
                onChange={(e) => {
                  void handleFileUpload(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
              <div className="rb-dropzone-copy">
                <Upload size={16} />
                <span>
                  <strong>Already have a resume?</strong> Drop a <code>.docx</code> or{' '}
                  <code>.pdf</code> here to pre-fill the form locally
                </span>
              </div>
              <div className="rb-dropzone-actions">
                <button
                  type="button"
                  className="rb-btn-secondary rb-btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={13} /> Upload file
                </button>
                <button
                  type="button"
                  className="rb-btn-ghost rb-btn-sm"
                  onClick={() => setPasteOpen((prev) => !prev)}
                  aria-expanded={pasteOpen}
                >
                  <ClipboardPaste size={13} />
                  <span>{pasteOpen ? 'Hide paste box' : 'Paste text instead'}</span>
                </button>
              </div>
            </div>

            {pasteOpen && (
              <div className="rb-paste-drawer">
                <textarea
                  rows={5}
                  maxLength={20000}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Open your resume, select everything (Ctrl+A), copy it, and paste it here."
                />
                <div className="rb-paste-drawer-actions">
                  <button
                    type="button"
                    className="rb-btn-primary rb-btn-sm"
                    disabled={!pasteText.trim()}
                    onClick={handleParsePastedText}
                  >
                    <Sparkles size={13} /> Sort my text into the form
                  </button>
                  <button
                    type="button"
                    className="rb-btn-ghost rb-btn-sm"
                    onClick={() => {
                      setPasteText('')
                      setPasteOpen(false)
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {importNotice && (
              <div className={`rb-import-notice is-${importNotice.kind}`} role="status">
                <span>{importNotice.text}</span>
                <button type="button" onClick={() => setImportNotice(null)} aria-label="Dismiss notice">
                  <X size={13} />
                </button>
              </div>
            )}
          </div>

          <div className="rb-action-toolbar">
            <div className="rb-toolbar-left">
              <span className={`rb-save-status ${saveDraft ? 'is-saved' : ''}`}>
                {saveDraft ? (
                  <>
                    <Check size={14} /> Saved on this device
                  </>
                ) : (
                  'Draft auto-save off'
                )}
              </span>
            </div>
            <div className="rb-toolbar-right">
              <span className="rb-page-badge">
                {estimatedPages} {estimatedPages === 1 ? 'page' : 'pages'}
              </span>
              <button
                type="button"
                className="rb-btn-primary"
                disabled={exporting !== null}
                onClick={() => void handleDownloadPdf()}
              >
                <Download size={15} />
                <span>{exporting === 'pdf' ? 'Creating PDF…' : 'Download PDF'}</span>
              </button>
              <button
                type="button"
                className="rb-btn-secondary"
                disabled={exporting !== null}
                onClick={() => void handleDownloadDocx()}
              >
                <FileText size={15} />
                <span>{exporting === 'docx' ? 'Creating…' : 'Word (.docx)'}</span>
              </button>
            </div>
          </div>

          {/* MOBILE 4-TAB BAR */}
          <div className="rb-mobile-tabs" role="tablist" aria-label="Resume builder views">
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'details'}
              className={`rb-mobile-tab ${mobileTab === 'details' ? 'is-active' : ''}`}
              onClick={() => setMobileTab('details')}
            >
              Details
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'design'}
              className={`rb-mobile-tab ${mobileTab === 'design' ? 'is-active' : ''}`}
              onClick={() => setMobileTab('design')}
            >
              Design
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'check'}
              className={`rb-mobile-tab ${mobileTab === 'check' ? 'is-active' : ''}`}
              onClick={() => setMobileTab('check')}
            >
              Check <span className="rb-tab-score-pill">{atsReport.score}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileTab === 'preview'}
              className={`rb-mobile-tab ${mobileTab === 'preview' ? 'is-active' : ''}`}
              onClick={() => setMobileTab('preview')}
            >
              Preview
            </button>
          </div>

          <div className="rb-mobile-stage">
            {mobileTab === 'details' && renderMobileDetailsForm()}
            {mobileTab === 'design' && renderLookPanel()}
            {mobileTab === 'check' && renderCheckPanel()}
            {mobileTab === 'preview' && (
              <div className="rb-mobile-preview-wrap">
                <ResumePaper {...paperHandlers} readOnly={true} />
              </div>
            )}
          </div>

          {/* DESKTOP 3-COLUMN WORKSPACE */}
          <div className="rb-desktop-grid">
            <aside className="rb-left-rail" aria-label="Resume sections">
              <div className="rb-rail-heading">SECTIONS</div>

              <div className="rb-sec-card is-locked">
                <button
                  type="button"
                  className="rb-sec-name-btn"
                  onClick={() => focusPaperSection('personal')}
                >
                  <Lock size={13} className="rb-sec-lock" />
                  <span>Your details</span>
                </button>
                <span className="rb-sec-always">always on</span>
              </div>

              <div className="rb-sec-list">
                {resume.sections.map((sec) => {
                  const isDragging = draggingSectionId === sec.id
                  const isDragOver = dragOverSectionId === sec.id && draggingSectionId !== sec.id
                  return (
                    <div
                      key={sec.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggingSectionId(sec.id)
                        e.dataTransfer.effectAllowed = 'move'
                        e.dataTransfer.setData('text/plain', sec.id)
                      }}
                      onDragOver={(e) => {
                        e.preventDefault()
                        setDragOverSectionId(sec.id)
                      }}
                      onDragLeave={() => {
                        if (dragOverSectionId === sec.id) setDragOverSectionId(null)
                      }}
                      onDrop={(e) => {
                        e.preventDefault()
                        const fromId = e.dataTransfer.getData('text/plain') || draggingSectionId
                        if (fromId) reorderSectionByDrop(fromId, sec.id)
                        setDraggingSectionId(null)
                        setDragOverSectionId(null)
                      }}
                      onDragEnd={() => {
                        setDraggingSectionId(null)
                        setDragOverSectionId(null)
                      }}
                      className={`rb-sec-card ${!sec.visible ? 'is-off' : ''} ${isDragging ? 'is-dragging' : ''} ${isDragOver ? 'is-dragover' : ''}`}
                    >
                      <button
                        type="button"
                        className="rb-drag-handle"
                        title={`Move ${sec.label}. Drag or press Up / Down arrow keys.`}
                        aria-label={`Move ${sec.label}. Press the up or down arrow key.`}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowUp') {
                            e.preventDefault()
                            moveSection(sec.id, -1)
                          } else if (e.key === 'ArrowDown') {
                            e.preventDefault()
                            moveSection(sec.id, 1)
                          }
                        }}
                      >
                        <GripVertical size={14} />
                      </button>

                      <button
                        type="button"
                        className="rb-sec-name-btn"
                        onClick={() => focusPaperSection(sec.id)}
                        title={`Jump to ${sec.label}`}
                      >
                        <span>{sec.label}</span>
                      </button>

                      {sec.isCustom && (
                        <button
                          type="button"
                          className="rb-sec-delete"
                          onClick={() => deleteCustomSection(sec.id)}
                          title={`Delete the section ${sec.label}`}
                          aria-label={`Delete the section ${sec.label}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}

                      <button
                        type="button"
                        role="switch"
                        aria-checked={sec.visible}
                        aria-label={`Toggle ${sec.label} section`}
                        className={`rb-switch ${sec.visible ? 'is-on' : ''}`}
                        onClick={() => toggleSectionVisible(sec.id)}
                      >
                        <span className="rb-switch-knob" />
                      </button>
                    </div>
                  )
                })}
              </div>

              <p className="rb-rail-note">
                No experience yet? Leave it off. Projects and internships count.
              </p>

              <button type="button" className="rb-add-section-btn" onClick={addCustomSection}>
                <Plus size={14} /> Add your own section
              </button>

              <p className="rb-rail-hint">
                Drag the dots to change the order, or press the arrow keys on them.
              </p>

              <div className="rb-rail-footer">
                <label className="rb-draft-checkbox">
                  <input
                    type="checkbox"
                    checked={saveDraft}
                    onChange={(e) => setSaveDraft(e.target.checked)}
                  />
                  <span>Save draft on this device</span>
                </label>

                <button type="button" className="rb-link-btn" onClick={handleFillExample}>
                  Fill with an example
                </button>
                <button type="button" className="rb-link-btn is-danger" onClick={handleClearAll}>
                  Clear my data
                </button>
              </div>
            </aside>

            <div className="rb-center-stage">
              <div className="rb-paper-helper">
                Click any text on the page to edit it · Press Enter in a bullet to add another
              </div>
              <ResumePaper {...paperHandlers} paperRef={paperRef} />
            </div>

            <aside className="rb-right-rail" aria-label="Resume design and ATS checker">
              <div className="rb-right-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'look'}
                  className={`rb-right-tab ${rightTab === 'look' ? 'is-active' : ''}`}
                  onClick={() => setRightTab('look')}
                >
                  Look
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'check'}
                  className={`rb-right-tab ${rightTab === 'check' ? 'is-active' : ''}`}
                  onClick={() => setRightTab('check')}
                >
                  <span>Check</span>
                  <span
                    className={`rb-tab-score-pill ${atsReport.score >= 80 ? 'is-good' : atsReport.score >= 50 ? 'is-mid' : 'is-low'}`}
                  >
                    {atsReport.score}
                  </span>
                </button>
              </div>

              {rightTab === 'look' ? renderLookPanel() : renderCheckPanel()}
            </aside>
          </div>
        </div>
      </section>

      {/* BELOW-THE-FOLD EDITORIAL GUIDE & FAQ */}
      <section className="rb-editorial" aria-label="Resume writing guide and FAQ">
        <div className="rb-ed-block">
          <h2>How to make a resume that gets read</h2>
          <p className="rb-ed-lead">
            Recruiters spend less than 10 seconds on a first scan. Keep your layout single-column,
            use plain headings, and back every claim with a concrete tool or number.
          </p>
          <div className="rb-table-wrap">
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Section</th>
                  <th>What to write</th>
                  <th>Tip</th>
                </tr>
              </thead>
              <tbody>
                {SECTION_GUIDE_ROWS.map((row) => (
                  <tr key={row.section}>
                    <td><strong>{row.section}</strong></td>
                    <td>{row.whatToWrite}</td>
                    <td>{row.tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rb-ed-block">
          <h2>Resume format for freshers &amp; students</h2>
          <ol className="rb-numbered-list">
            {FRESHER_FORMAT_STEPS.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="rb-ed-block">
          <h2>Free resume templates: pick one that fits</h2>
          <div className="rb-tpl-overview-grid">
            {RESUME_TEMPLATES.map((tpl) => (
              <article key={tpl.id} className="rb-tpl-overview-card">
                <div className="rb-tpl-overview-head">
                  <h3>{tpl.name}</h3>
                  <span>{tpl.shortLabel}</span>
                </div>
                <p>{tpl.description}</p>
                <button
                  type="button"
                  className="rb-link-btn"
                  onClick={() => {
                    handleSelectTemplate(tpl.id)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  Use {tpl.name} template →
                </button>
              </article>
            ))}
          </div>
        </div>

        <div className="rb-ed-block">
          <h2>Free, with nothing to pay at the end</h2>
          <div className="rb-table-wrap">
            <table className="rb-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Many resume sites</th>
                  <th>ImgMojo Resume Builder</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <td><strong>{row.feature}</strong></td>
                    <td className="rb-td-muted">{row.others}</td>
                    <td className="rb-td-good">
                      <Check size={14} /> {row.imgmojo}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rb-ed-block">
          <h2>Questions, answered</h2>
          <div className="rb-faq-list">
            {RESUME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.q} className={`rb-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="rb-faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={17} />
                  </button>
                  {isOpen && <p className="rb-faq-a">{item.a}</p>}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {toast && (
        <div className="rb-toast" role="status" aria-live="polite">
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
