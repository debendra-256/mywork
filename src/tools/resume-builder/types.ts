export type ResumeTemplateId =
  | 'classic'
  | 'modern'
  | 'fresher'
  | 'compact'
  | 'minimal'
  | 'banner'
  | 'tinted'
  | 'bar'

export type AccentColorId =
  | 'ink'
  | 'navy'
  | 'blue'
  | 'teal'
  | 'green'
  | 'maroon'
  | 'purple'
  | 'rust'

export type BuiltinSectionId =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'education'
  | 'skills'

export interface ResumePersonal {
  fullName: string
  jobTitle: string
  email: string
  phone: string
  city: string
  linkedin: string
  website: string
}

export interface ResumeExperienceItem {
  id: string
  jobTitle: string
  company: string
  city: string
  startDate: string
  endDate: string
  bullets: string[]
}

export interface ResumeProjectItem {
  id: string
  name: string
  link: string
  bullets: string[]
}

export interface ResumeEducationItem {
  id: string
  degree: string
  school: string
  year: string
  score: string
}

export interface ResumeCustomSection {
  id: string
  heading: string
  items: string[]
}

export interface ResumeSectionConfig {
  /** Built-in id ('summary'|'experience'|'projects'|'education'|'skills') or custom section id ('extra-...') */
  id: string
  label: string
  visible: boolean
  isCustom?: boolean
}

export interface ResumeData {
  personal: ResumePersonal
  summary: string
  experience: ResumeExperienceItem[]
  projects: ResumeProjectItem[]
  education: ResumeEducationItem[]
  /** One group per line, e.g. "Languages: SQL, Python (pandas), R" */
  skills: string[]
  customSections: ResumeCustomSection[]
  sections: ResumeSectionConfig[]
}

export interface ResumeTemplateMeta {
  id: ResumeTemplateId
  name: string
  shortLabel: string
  description: string
  recommendedOrder?: string[]
}

export interface AccentColorMeta {
  id: AccentColorId
  name: string
  hex: string
  softBg: string
  borderTint: string
}

export interface AtsCheckItem {
  id: string
  label: string
  passed: boolean
  tip: string
  weight: number
}

export interface AtsReport {
  score: number
  passedCount: number
  totalCount: number
  checks: AtsCheckItem[]
  issues: AtsCheckItem[]
}

export interface JobMatchSkill {
  skill: string
  required: boolean
  found: boolean
  sections: string[]
  skillsOnlyWarning: boolean
}

export interface JobMatchReport {
  score: number
  totalKeywords: number
  matchedCount: number
  matched: JobMatchSkill[]
  missing: JobMatchSkill[]
  skillsOnlyCount: number
}
