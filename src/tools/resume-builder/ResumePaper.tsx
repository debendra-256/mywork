import React, { useEffect, useRef } from 'react'
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import type {
  AccentColorMeta,
  ResumeData,
  ResumeEducationItem,
  ResumeExperienceItem,
  ResumeProjectItem,
  ResumeTemplateId,
} from './types'

/** Auto-growing borderless textarea for seamless inline WYSIWYG paper editing. */
export function AutoGrowTextarea({
  value,
  onChange,
  placeholder,
  className = '',
  ariaLabel,
  maxLength,
  onEnterAdd,
}: {
  value: string
  onChange: (next: string) => void
  placeholder?: string
  className?: string
  ariaLabel?: string
  maxLength?: number
  onEnterAdd?: () => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [value])

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      maxLength={maxLength}
      aria-label={ariaLabel}
      placeholder={placeholder}
      className={`rb-inline-textarea ${className}`}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (onEnterAdd && e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          onEnterAdd()
        }
      }}
    />
  )
}

/** Circular SVG score ring used for ATS score and Job Description Match %. */
export function ScoreRing({
  score,
  size = 56,
  strokeWidth = 5,
}: {
  score: number
  size?: number
  strokeWidth?: number
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, score))
  const offset = circumference * (1 - clamped / 100)
  const tone = clamped >= 80 ? '#166534' : clamped >= 50 ? '#B45309' : '#B91C1C'

  return (
    <div className="rb-score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="rb-ring-track"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="rb-ring-value" style={{ color: tone }}>
        {clamped}
      </span>
    </div>
  )
}

/** Mini CSS diagram thumbnail representing each of the 8 templates. */
export function TemplateThumb({
  templateId,
  accentHex,
  softBg,
}: {
  templateId: ResumeTemplateId
  accentHex: string
  softBg: string
}) {
  const isClassic = templateId === 'classic'
  const isBanner = templateId === 'banner'
  const isTinted = templateId === 'tinted'
  const isBar = templateId === 'bar'
  const isMinimal = templateId === 'minimal'
  const isCompact = templateId === 'compact'

  return (
    <div className={`rb-tpl-thumb rb-tpl-thumb-${templateId}`} aria-hidden="true">
      <div
        className={`rb-tpl-mini-head ${isClassic ? 'is-center' : ''} ${isBanner ? 'is-banner' : ''}`}
        style={isBanner ? { backgroundColor: accentHex } : undefined}
      >
        <span
          className="rb-tpl-mini-name"
          style={isBanner ? { backgroundColor: '#ffffff' } : undefined}
        />
        <span
          className="rb-tpl-mini-sub"
          style={
            isBanner
              ? { backgroundColor: 'rgba(255,255,255,0.75)' }
              : !isMinimal && !isClassic
                ? { backgroundColor: accentHex }
                : undefined
          }
        />
      </div>
      <div className={`rb-tpl-mini-body ${isCompact ? 'is-compact' : ''}`}>
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="rb-tpl-mini-sec">
            <div
              className={`rb-tpl-mini-h ${isTinted ? 'is-tinted' : ''} ${isBar ? 'is-bar' : ''} ${isMinimal ? 'is-minimal' : ''}`}
              style={
                isTinted
                  ? { backgroundColor: softBg }
                  : isBar
                    ? { borderLeftColor: accentHex }
                    : !isMinimal && !isClassic
                      ? { borderBottomColor: accentHex }
                      : undefined
              }
            >
              <span
                style={
                  !isMinimal && !isClassic && !isBar
                    ? { backgroundColor: accentHex }
                    : undefined
                }
              />
            </div>
            <span className="rb-tpl-mini-line w-90" />
            <span className="rb-tpl-mini-line w-70" />
          </div>
        ))}
      </div>
    </div>
  )
}

export interface ResumePaperProps {
  resume: ResumeData
  templateId: ResumeTemplateId
  accent: AccentColorMeta
  readOnly?: boolean
  paperRef?: React.RefObject<HTMLDivElement | null>
  onUpdatePersonal: (field: keyof ResumeData['personal'], value: string) => void
  onUpdateSummary: (value: string) => void
  onUpdateExp: (id: string, patch: Partial<ResumeExperienceItem>) => void
  onAddExp: () => void
  onRemoveExp: (id: string) => void
  onMoveExp: (id: string, dir: -1 | 1) => void
  onUpdateProj: (id: string, patch: Partial<ResumeProjectItem>) => void
  onAddProj: () => void
  onRemoveProj: (id: string) => void
  onMoveProj: (id: string, dir: -1 | 1) => void
  onUpdateEdu: (id: string, patch: Partial<ResumeEducationItem>) => void
  onAddEdu: () => void
  onRemoveEdu: (id: string) => void
  onMoveEdu: (id: string, dir: -1 | 1) => void
  onUpdateSkills: (skills: string[]) => void
  onUpdateCustomHeading: (id: string, heading: string) => void
  onUpdateCustomItems: (id: string, items: string[]) => void
}

export function ResumePaper({
  resume,
  templateId,
  accent,
  readOnly = false,
  paperRef,
  onUpdatePersonal,
  onUpdateSummary,
  onUpdateExp,
  onAddExp,
  onRemoveExp,
  onMoveExp,
  onUpdateProj,
  onAddProj,
  onRemoveProj,
  onMoveProj,
  onUpdateEdu,
  onAddEdu,
  onRemoveEdu,
  onMoveEdu,
  onUpdateSkills,
  onUpdateCustomHeading,
  onUpdateCustomItems,
}: ResumePaperProps) {
  const paperStyle = {
    '--rb-accent': accent.hex,
    '--rb-accent-soft': accent.softBg,
    '--rb-accent-border': accent.borderTint,
  } as React.CSSProperties

  return (
    <div
      ref={readOnly ? undefined : paperRef}
      className={`rb-paper rb-tpl-${templateId} ${readOnly ? 'is-readonly' : ''}`}
      style={paperStyle}
    >
      {/* PERSONAL DETAILS HEADER */}
      <header className="rb-paper-header" data-rb-section="personal">
        {readOnly ? (
          <>
            <h2 className="rb-p-name">{resume.personal.fullName || 'Your Name'}</h2>
            {resume.personal.jobTitle && (
              <div className="rb-p-title">{resume.personal.jobTitle}</div>
            )}
            <div className="rb-p-contact-ro">
              {[
                resume.personal.email,
                resume.personal.phone,
                resume.personal.city,
                resume.personal.linkedin,
                resume.personal.website,
              ]
                .filter(Boolean)
                .join('  |  ') || 'email@example.com  |  +91 98765 43210  |  City'}
            </div>
          </>
        ) : (
          <>
            <input
              type="text"
              maxLength={80}
              className="rb-inline-input rb-p-name"
              value={resume.personal.fullName}
              onChange={(e) => onUpdatePersonal('fullName', e.target.value)}
              placeholder="Your Full Name (e.g. Priya Sharma)"
              aria-label="Full name"
            />
            <input
              type="text"
              maxLength={100}
              className="rb-inline-input rb-p-title"
              value={resume.personal.jobTitle}
              onChange={(e) => onUpdatePersonal('jobTitle', e.target.value)}
              placeholder="Job title you want (e.g. Data Analyst)"
              aria-label="Target job title"
            />
            <div className="rb-p-contact-grid">
              <input
                type="email"
                maxLength={100}
                className="rb-inline-input rb-p-contact-item"
                value={resume.personal.email}
                onChange={(e) => onUpdatePersonal('email', e.target.value)}
                placeholder="email@example.com"
                aria-label="Email"
              />
              <span className="rb-contact-sep" aria-hidden="true">|</span>
              <input
                type="tel"
                maxLength={40}
                className="rb-inline-input rb-p-contact-item"
                value={resume.personal.phone}
                onChange={(e) => onUpdatePersonal('phone', e.target.value)}
                placeholder="+91 98765 43210"
                aria-label="Phone"
              />
              <span className="rb-contact-sep" aria-hidden="true">|</span>
              <input
                type="text"
                maxLength={80}
                className="rb-inline-input rb-p-contact-item"
                value={resume.personal.city}
                onChange={(e) => onUpdatePersonal('city', e.target.value)}
                placeholder="City, Country"
                aria-label="City"
              />
              <span className="rb-contact-sep" aria-hidden="true">|</span>
              <input
                type="text"
                maxLength={120}
                className="rb-inline-input rb-p-contact-item"
                value={resume.personal.linkedin}
                onChange={(e) => onUpdatePersonal('linkedin', e.target.value)}
                placeholder="linkedin.com/in/yourname"
                aria-label="LinkedIn"
              />
              <span className="rb-contact-sep" aria-hidden="true">|</span>
              <input
                type="text"
                maxLength={120}
                className="rb-inline-input rb-p-contact-item"
                value={resume.personal.website}
                onChange={(e) => onUpdatePersonal('website', e.target.value)}
                placeholder="github.com/yourname"
                aria-label="Website or portfolio"
              />
            </div>
          </>
        )}
      </header>

      {/* ORDERED VISIBLE SECTIONS */}
      <div className="rb-paper-body">
        {resume.sections
          .filter((sec) => sec.visible)
          .map((sec) => {
            if (sec.id === 'summary') {
              if (readOnly && !resume.summary.trim()) return null
              return (
                <section key={sec.id} className="rb-p-section" data-rb-section="summary">
                  <h3 className="rb-p-heading">SUMMARY</h3>
                  {readOnly ? (
                    <p className="rb-p-body-text">{resume.summary}</p>
                  ) : (
                    <AutoGrowTextarea
                      value={resume.summary}
                      maxLength={1200}
                      ariaLabel="Professional summary"
                      className="rb-p-body-text"
                      placeholder="Final-year B.Tech student with hands-on SQL and Python projects, looking for a data analyst role."
                      onChange={onUpdateSummary}
                    />
                  )}
                </section>
              )
            }

            if (sec.id === 'experience') {
              const items = readOnly
                ? resume.experience.filter(
                    (e) => e.jobTitle.trim() || e.company.trim() || e.bullets.some((b) => b.trim()),
                  )
                : resume.experience
              if (readOnly && items.length === 0) return null
              return (
                <section key={sec.id} className="rb-p-section" data-rb-section="experience">
                  <h3 className="rb-p-heading">EXPERIENCE</h3>
                  <div className="rb-p-entries">
                    {items.map((exp, idx) => (
                      <div key={exp.id} className="rb-p-entry">
                        {!readOnly && (
                          <div className="rb-entry-tools">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => onMoveExp(exp.id, -1)}
                              title="Move up"
                              aria-label="Move experience up"
                            >
                              <ArrowUp size={11} />
                            </button>
                            <button
                              type="button"
                              disabled={idx === items.length - 1}
                              onClick={() => onMoveExp(exp.id, 1)}
                              title="Move down"
                              aria-label="Move experience down"
                            >
                              <ArrowDown size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveExp(exp.id)}
                              title="Remove entry"
                              aria-label="Remove experience entry"
                            >
                              <X size={11} />
                            </button>
                          </div>
                        )}

                        <div className="rb-p-entry-top">
                          {readOnly ? (
                            <>
                              <strong className="rb-p-entry-title">{exp.jobTitle || 'Role'}</strong>
                              <span className="rb-p-entry-date">
                                {[exp.startDate, exp.endDate].filter(Boolean).join(' – ')}
                              </span>
                            </>
                          ) : (
                            <>
                              <input
                                type="text"
                                maxLength={120}
                                className="rb-inline-input rb-p-entry-title"
                                value={exp.jobTitle}
                                onChange={(e) => onUpdateExp(exp.id, { jobTitle: e.target.value })}
                                placeholder="Job title (e.g. Data Analyst)"
                                aria-label="Job title"
                              />
                              <div className="rb-p-date-pair">
                                <input
                                  type="text"
                                  maxLength={40}
                                  className="rb-inline-input rb-p-entry-date"
                                  value={exp.startDate}
                                  onChange={(e) => onUpdateExp(exp.id, { startDate: e.target.value })}
                                  placeholder="Start"
                                  aria-label="Start date"
                                />
                                <span className="rb-date-dash">–</span>
                                <input
                                  type="text"
                                  maxLength={40}
                                  className="rb-inline-input rb-p-entry-date"
                                  value={exp.endDate}
                                  onChange={(e) => onUpdateExp(exp.id, { endDate: e.target.value })}
                                  placeholder="End"
                                  aria-label="End date"
                                />
                              </div>
                            </>
                          )}
                        </div>

                        <div className="rb-p-entry-sub">
                          {readOnly ? (
                            <span>{[exp.company, exp.city].filter(Boolean).join(', ')}</span>
                          ) : (
                            <>
                              <input
                                type="text"
                                maxLength={120}
                                className="rb-inline-input rb-p-company"
                                value={exp.company}
                                onChange={(e) => onUpdateExp(exp.id, { company: e.target.value })}
                                placeholder="Company"
                                aria-label="Company"
                              />
                              <span className="rb-comma">,</span>
                              <input
                                type="text"
                                maxLength={80}
                                className="rb-inline-input rb-p-city"
                                value={exp.city}
                                onChange={(e) => onUpdateExp(exp.id, { city: e.target.value })}
                                placeholder="City"
                                aria-label="Job city"
                              />
                            </>
                          )}
                        </div>

                        <ul className="rb-p-bullets">
                          {(readOnly ? exp.bullets.filter((b) => b.trim()) : exp.bullets).map(
                            (bullet, bIdx) => (
                              <li key={bIdx} className="rb-p-bullet-row">
                                {readOnly ? (
                                  <span>{bullet}</span>
                                ) : (
                                  <>
                                    <AutoGrowTextarea
                                      value={bullet}
                                      maxLength={400}
                                      ariaLabel={`Experience bullet ${bIdx + 1}`}
                                      placeholder="What you did, starting with a verb and a number if you can"
                                      onChange={(val) => {
                                        const nextBullets = [...exp.bullets]
                                        nextBullets[bIdx] = val
                                        onUpdateExp(exp.id, { bullets: nextBullets })
                                      }}
                                      onEnterAdd={() => {
                                        const nextBullets = [...exp.bullets]
                                        nextBullets.splice(bIdx + 1, 0, '')
                                        onUpdateExp(exp.id, { bullets: nextBullets })
                                      }}
                                    />
                                    {exp.bullets.length > 1 && (
                                      <button
                                        type="button"
                                        className="rb-bullet-del"
                                        onClick={() =>
                                          onUpdateExp(exp.id, {
                                            bullets: exp.bullets.filter((_, i) => i !== bIdx),
                                          })
                                        }
                                        title="Remove bullet"
                                        aria-label="Remove bullet"
                                      >
                                        <X size={11} />
                                      </button>
                                    )}
                                  </>
                                )}
                              </li>
                            ),
                          )}
                        </ul>

                        {!readOnly && (
                          <button
                            type="button"
                            className="rb-inline-mini-add"
                            onClick={() => onUpdateExp(exp.id, { bullets: [...exp.bullets, ''] })}
                          >
                            + Add point
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {!readOnly && (
                    <button type="button" className="rb-paper-add-btn" onClick={onAddExp}>
                      <Plus size={13} /> Add a job or internship
                    </button>
                  )}
                </section>
              )
            }

            if (sec.id === 'projects') {
              const items = readOnly
                ? resume.projects.filter((p) => p.name.trim() || p.bullets.some((b) => b.trim()))
                : resume.projects
              if (readOnly && items.length === 0) return null
              return (
                <section key={sec.id} className="rb-p-section" data-rb-section="projects">
                  <h3 className="rb-p-heading">PROJECTS</h3>
                  <div className="rb-p-entries">
                    {items.map((proj, idx) => (
                      <div key={proj.id} className="rb-p-entry">
                        {!readOnly && (
                          <div className="rb-entry-tools">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => onMoveProj(proj.id, -1)}
                              title="Move up"
                              aria-label="Move project up"
                            >
                              <ArrowUp size={11} />
                            </button>
                            <button
                              type="button"
                              disabled={idx === items.length - 1}
                              onClick={() => onMoveProj(proj.id, 1)}
                              title="Move down"
                              aria-label="Move project down"
                            >
                              <ArrowDown size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveProj(proj.id)}
                              title="Remove project"
                              aria-label="Remove project"
                            >
                              <X size={11} />
                            </button>
                          </div>
                        )}

                        <div className="rb-p-entry-top">
                          {readOnly ? (
                            <>
                              <strong className="rb-p-entry-title">{proj.name || 'Project'}</strong>
                              {proj.link && <span className="rb-p-proj-link">{proj.link}</span>}
                            </>
                          ) : (
                            <>
                              <input
                                type="text"
                                maxLength={120}
                                className="rb-inline-input rb-p-entry-title"
                                value={proj.name}
                                onChange={(e) => onUpdateProj(proj.id, { name: e.target.value })}
                                placeholder="Project name (e.g. Movie recommender)"
                                aria-label="Project name"
                              />
                              <input
                                type="text"
                                maxLength={120}
                                className="rb-inline-input rb-p-proj-link"
                                value={proj.link}
                                onChange={(e) => onUpdateProj(proj.id, { link: e.target.value })}
                                placeholder="github.com/you/project"
                                aria-label="Project link"
                              />
                            </>
                          )}
                        </div>

                        <ul className="rb-p-bullets">
                          {(readOnly ? proj.bullets.filter((b) => b.trim()) : proj.bullets).map(
                            (bullet, bIdx) => (
                              <li key={bIdx} className="rb-p-bullet-row">
                                {readOnly ? (
                                  <span>{bullet}</span>
                                ) : (
                                  <>
                                    <AutoGrowTextarea
                                      value={bullet}
                                      maxLength={400}
                                      ariaLabel={`Project bullet ${bIdx + 1}`}
                                      placeholder="What you built, tools used, and measurable result"
                                      onChange={(val) => {
                                        const nextBullets = [...proj.bullets]
                                        nextBullets[bIdx] = val
                                        onUpdateProj(proj.id, { bullets: nextBullets })
                                      }}
                                      onEnterAdd={() => {
                                        const nextBullets = [...proj.bullets]
                                        nextBullets.splice(bIdx + 1, 0, '')
                                        onUpdateProj(proj.id, { bullets: nextBullets })
                                      }}
                                    />
                                    {proj.bullets.length > 1 && (
                                      <button
                                        type="button"
                                        className="rb-bullet-del"
                                        onClick={() =>
                                          onUpdateProj(proj.id, {
                                            bullets: proj.bullets.filter((_, i) => i !== bIdx),
                                          })
                                        }
                                        title="Remove bullet"
                                        aria-label="Remove project bullet"
                                      >
                                        <X size={11} />
                                      </button>
                                    )}
                                  </>
                                )}
                              </li>
                            ),
                          )}
                        </ul>

                        {!readOnly && (
                          <button
                            type="button"
                            className="rb-inline-mini-add"
                            onClick={() => onUpdateProj(proj.id, { bullets: [...proj.bullets, ''] })}
                          >
                            + Add point
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {!readOnly && (
                    <button type="button" className="rb-paper-add-btn" onClick={onAddProj}>
                      <Plus size={13} /> Add a project
                    </button>
                  )}
                </section>
              )
            }

            if (sec.id === 'education') {
              const items = readOnly
                ? resume.education.filter((e) => e.degree.trim() || e.school.trim())
                : resume.education
              if (readOnly && items.length === 0) return null
              return (
                <section key={sec.id} className="rb-p-section" data-rb-section="education">
                  <h3 className="rb-p-heading">EDUCATION</h3>
                  <div className="rb-p-entries">
                    {items.map((edu, idx) => (
                      <div key={edu.id} className="rb-p-entry rb-p-edu-entry">
                        {!readOnly && (
                          <div className="rb-entry-tools">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => onMoveEdu(edu.id, -1)}
                              title="Move up"
                              aria-label="Move education up"
                            >
                              <ArrowUp size={11} />
                            </button>
                            <button
                              type="button"
                              disabled={idx === items.length - 1}
                              onClick={() => onMoveEdu(edu.id, 1)}
                              title="Move down"
                              aria-label="Move education down"
                            >
                              <ArrowDown size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveEdu(edu.id)}
                              title="Remove education"
                              aria-label="Remove education"
                            >
                              <X size={11} />
                            </button>
                          </div>
                        )}

                        <div className="rb-p-entry-top">
                          {readOnly ? (
                            <>
                              <strong className="rb-p-entry-title">{edu.degree || 'Degree'}</strong>
                              <span className="rb-p-entry-date">{edu.year}</span>
                            </>
                          ) : (
                            <>
                              <input
                                type="text"
                                maxLength={120}
                                className="rb-inline-input rb-p-entry-title"
                                value={edu.degree}
                                onChange={(e) => onUpdateEdu(edu.id, { degree: e.target.value })}
                                placeholder="Degree or course (e.g. B.Tech, Computer Science)"
                                aria-label="Degree"
                              />
                              <input
                                type="text"
                                maxLength={60}
                                className="rb-inline-input rb-p-entry-date"
                                value={edu.year}
                                onChange={(e) => onUpdateEdu(edu.id, { year: e.target.value })}
                                placeholder="2019 – 2023"
                                aria-label="Graduation year"
                              />
                            </>
                          )}
                        </div>

                        <div className="rb-p-entry-sub rb-p-edu-sub">
                          {readOnly ? (
                            <span>{[edu.school, edu.score].filter(Boolean).join(' — ')}</span>
                          ) : (
                            <>
                              <input
                                type="text"
                                maxLength={120}
                                className="rb-inline-input rb-p-company"
                                value={edu.school}
                                onChange={(e) => onUpdateEdu(edu.id, { school: e.target.value })}
                                placeholder="College or school"
                                aria-label="College or school"
                              />
                              <span className="rb-date-dash">–</span>
                              <input
                                type="text"
                                maxLength={80}
                                className="rb-inline-input rb-p-city"
                                value={edu.score}
                                onChange={(e) => onUpdateEdu(edu.id, { score: e.target.value })}
                                placeholder="CGPA 8.4 / Honours"
                                aria-label="Marks or CGPA"
                              />
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  {!readOnly && (
                    <button type="button" className="rb-paper-add-btn" onClick={onAddEdu}>
                      <Plus size={13} /> Add another school
                    </button>
                  )}
                </section>
              )
            }

            if (sec.id === 'skills') {
              const lines = readOnly ? resume.skills.filter((s) => s.trim()) : resume.skills
              if (readOnly && lines.length === 0) return null
              return (
                <section key={sec.id} className="rb-p-section" data-rb-section="skills">
                  <h3 className="rb-p-heading">SKILLS</h3>
                  <div className="rb-p-skills-list">
                    {lines.map((line, sIdx) => {
                      if (readOnly) {
                        const colonIdx = line.indexOf(':')
                        return (
                          <p key={sIdx} className="rb-p-skill-line">
                            {colonIdx > 0 && colonIdx < 32 ? (
                              <>
                                <strong>{line.slice(0, colonIdx + 1)}</strong>
                                {line.slice(colonIdx + 1)}
                              </>
                            ) : (
                              line
                            )}
                          </p>
                        )
                      }
                      return (
                        <div key={sIdx} className="rb-p-skill-edit-row">
                          <AutoGrowTextarea
                            value={line}
                            maxLength={400}
                            ariaLabel={`Skills line ${sIdx + 1}`}
                            placeholder="Languages: SQL, Python (pandas), R"
                            onChange={(val) => {
                              const next = [...resume.skills]
                              next[sIdx] = val
                              onUpdateSkills(next)
                            }}
                            onEnterAdd={() => {
                              const next = [...resume.skills]
                              next.splice(sIdx + 1, 0, '')
                              onUpdateSkills(next)
                            }}
                          />
                          {resume.skills.length > 1 && (
                            <button
                              type="button"
                              className="rb-bullet-del"
                              onClick={() => onUpdateSkills(resume.skills.filter((_, i) => i !== sIdx))}
                              title="Remove skill line"
                              aria-label="Remove skill line"
                            >
                              <X size={11} />
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                  {!readOnly && (
                    <button
                      type="button"
                      className="rb-inline-mini-add"
                      onClick={() => onUpdateSkills([...resume.skills, ''])}
                    >
                      + Add skill group
                    </button>
                  )}
                </section>
              )
            }

            const custom = resume.customSections.find((c) => c.id === sec.id)
            if (!custom) return null
            const items = readOnly ? custom.items.filter((i) => i.trim()) : custom.items
            if (readOnly && items.length === 0) return null
            return (
              <section key={sec.id} className="rb-p-section" data-rb-section={sec.id}>
                {readOnly ? (
                  <h3 className="rb-p-heading">
                    {(custom.heading || sec.label || 'ADDITIONAL').toUpperCase()}
                  </h3>
                ) : (
                  <div className="rb-p-heading rb-p-heading-editable">
                    <input
                      type="text"
                      maxLength={80}
                      className="rb-inline-input rb-p-heading-input"
                      value={custom.heading}
                      onChange={(e) => onUpdateCustomHeading(custom.id, e.target.value)}
                      placeholder="SECTION HEADING"
                      aria-label="Custom section heading"
                    />
                  </div>
                )}
                <ul className="rb-p-bullets">
                  {items.map((item, iIdx) => (
                    <li key={iIdx} className="rb-p-bullet-row">
                      {readOnly ? (
                        <span>{item}</span>
                      ) : (
                        <>
                          <AutoGrowTextarea
                            value={item}
                            maxLength={400}
                            ariaLabel={`${custom.heading} item ${iIdx + 1}`}
                            placeholder="Certificate, award, language, or activity"
                            onChange={(val) => {
                              const next = [...custom.items]
                              next[iIdx] = val
                              onUpdateCustomItems(custom.id, next)
                            }}
                            onEnterAdd={() => {
                              const next = [...custom.items]
                              next.splice(iIdx + 1, 0, '')
                              onUpdateCustomItems(custom.id, next)
                            }}
                          />
                          {custom.items.length > 1 && (
                            <button
                              type="button"
                              className="rb-bullet-del"
                              onClick={() =>
                                onUpdateCustomItems(
                                  custom.id,
                                  custom.items.filter((_, i) => i !== iIdx),
                                )
                              }
                              title="Remove item"
                              aria-label="Remove item"
                            >
                              <X size={11} />
                            </button>
                          )}
                        </>
                      )}
                    </li>
                  ))}
                </ul>
                {!readOnly && (
                  <button
                    type="button"
                    className="rb-inline-mini-add"
                    onClick={() => onUpdateCustomItems(custom.id, [...custom.items, ''])}
                  >
                    + Add item
                  </button>
                )}
              </section>
            )
          })}
      </div>
    </div>
  )
}
