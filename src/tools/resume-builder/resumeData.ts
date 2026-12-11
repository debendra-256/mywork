import type {
  AccentColorMeta,
  ResumeData,
  ResumeSectionConfig,
  ResumeTemplateMeta,
} from './types'

export const RESUME_DRAFT_STORAGE_KEY = 'imgmojo:resume-builder-draft-v1'
export const RESUME_PREFS_STORAGE_KEY = 'imgmojo:resume-builder-prefs-v1'

export const DEFAULT_SECTION_ORDER: ResumeSectionConfig[] = [
  { id: 'summary', label: 'Summary', visible: true },
  { id: 'experience', label: 'Experience', visible: true },
  { id: 'projects', label: 'Projects', visible: true },
  { id: 'education', label: 'Education', visible: true },
  { id: 'skills', label: 'Skills', visible: true },
  { id: 'extra-certifications', label: 'Certifications', visible: true, isCustom: true },
]

export const FRESHER_SECTION_ORDER = [
  'summary',
  'education',
  'projects',
  'skills',
  'experience',
  'extra-certifications',
]

export const RESUME_TEMPLATES: ResumeTemplateMeta[] = [
  {
    id: 'classic',
    name: 'Classic',
    shortLabel: 'Centered',
    description: 'Centered header with uppercase headings and clean full-width divider lines.',
  },
  {
    id: 'modern',
    name: 'Modern',
    shortLabel: 'Clean',
    description: 'Left-aligned header with accent job title and crisp accent section rules.',
  },
  {
    id: 'fresher',
    name: 'Fresher',
    shortLabel: 'Best for students',
    description: 'Clean layout that puts Education, Projects, and Skills ahead of Experience.',
    recommendedOrder: FRESHER_SECTION_ORDER,
  },
  {
    id: 'compact',
    name: 'Compact',
    shortLabel: 'Fits more',
    description: 'Tighter typography and vertical spacing to keep dense resumes on one page.',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    shortLabel: 'Plain',
    description: 'Zero divider lines or colour strips — pure black headings and clean whitespace.',
  },
  {
    id: 'banner',
    name: 'Banner',
    shortLabel: 'Colour header',
    description: 'Full-width accent colour header block with crisp white contact typography.',
  },
  {
    id: 'tinted',
    name: 'Tinted',
    shortLabel: 'Soft headings',
    description: 'Soft pastel-tinted heading bands matched to your chosen accent colour.',
  },
  {
    id: 'bar',
    name: 'Bar',
    shortLabel: 'Side bars',
    description: 'Left-aligned vertical accent bar beside every section heading.',
  },
]

export const ACCENT_COLORS: AccentColorMeta[] = [
  { id: 'ink', name: 'Ink', hex: '#17171B', softBg: '#F1F2F4', borderTint: '#D4D6DC' },
  { id: 'navy', name: 'Navy', hex: '#1E3A8A', softBg: '#EFF3FC', borderTint: '#C7D6F7' },
  { id: 'blue', name: 'Blue', hex: '#1F5EFF', softBg: '#EEF4FF', borderTint: '#C2D7FF' },
  { id: 'teal', name: 'Teal', hex: '#0F766E', softBg: '#EDF9F7', borderTint: '#B9E8E1' },
  { id: 'green', name: 'Green', hex: '#166534', softBg: '#EFF9F2', borderTint: '#BCE5C8' },
  { id: 'maroon', name: 'Maroon', hex: '#9F1239', softBg: '#FDF0F3', borderTint: '#F5C4D0' },
  { id: 'purple', name: 'Purple', hex: '#6D28D9', softBg: '#F5F0FE', borderTint: '#D9C6FA' },
  { id: 'rust', name: 'Rust', hex: '#C2410C', softBg: '#FEF3EE', borderTint: '#F9CFB8' },
]

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function createEmptyResume(): ResumeData {
  return {
    personal: {
      fullName: '',
      jobTitle: '',
      email: '',
      phone: '',
      city: '',
      linkedin: '',
      website: '',
    },
    summary: '',
    experience: [
      {
        id: 'exp-1',
        jobTitle: '',
        company: '',
        city: '',
        startDate: '',
        endDate: '',
        bullets: [''],
      },
    ],
    projects: [
      {
        id: 'proj-1',
        name: '',
        link: '',
        bullets: [''],
      },
    ],
    education: [
      {
        id: 'edu-1',
        degree: '',
        school: '',
        year: '',
        score: '',
      },
    ],
    skills: [''],
    customSections: [
      {
        id: 'extra-certifications',
        heading: 'Certifications',
        items: [''],
      },
    ],
    sections: DEFAULT_SECTION_ORDER.map((s) => ({ ...s })),
  }
}

export function createExampleResume(): ResumeData {
  return {
    personal: {
      fullName: 'Priya Sharma',
      jobTitle: 'Data Analyst',
      email: 'priya.sharma@example.com',
      phone: '+91 98765 43210',
      city: 'Bengaluru, India',
      linkedin: 'linkedin.com/in/priya-sharma',
      website: 'github.com/priya-sharma',
    },
    summary:
      'Data analyst with 3 years of experience turning sales and operations data into dashboards and clear decisions. Strong in SQL, Python, and Power BI, with a track record of partnering with non-technical teams.',
    experience: [
      {
        id: 'exp-sample-1',
        jobTitle: 'Data Analyst',
        company: 'Acme Retail',
        city: 'Bengaluru',
        startDate: 'Jan 2023',
        endDate: 'Present',
        bullets: [
          'Built a Power BI sales dashboard used by 40 store managers every week',
          'Automated the weekly KPI report with Python, cutting preparation time from 6 hours to 1 hour',
          'Identified a pricing error across 120 SKUs that recovered Rs. 18 lakh in one quarter',
        ],
      },
      {
        id: 'exp-sample-2',
        jobTitle: 'Junior Analyst (Intern)',
        company: 'BrightPath Logistics',
        city: 'Chennai',
        startDate: 'Jun 2022',
        endDate: 'Dec 2022',
        bullets: [
          'Cleaned and merged 2 years of delivery records (1.2M rows) in PostgreSQL',
          'Presented route delay patterns that helped operations reroute 3 high-volume delivery zones',
        ],
      },
    ],
    projects: [
      {
        id: 'proj-sample-1',
        name: 'Movie Recommender App',
        link: 'github.com/priya-sharma/movie-recs',
        bullets: [
          'Built a Python and scikit-learn app suggesting films from viewing history for 1,000+ test users',
          'Improved top-5 recommendation relevance by 22% using collaborative filtering',
        ],
      },
    ],
    education: [
      {
        id: 'edu-sample-1',
        degree: 'B.Tech, Computer Science',
        school: 'Anna University, Chennai',
        year: '2018 - 2022',
        score: 'CGPA 8.4',
      },
    ],
    skills: [
      'Languages: SQL, Python (pandas, NumPy), R',
      'BI & Visualisation: Power BI, Tableau, Excel (Pivot Tables, VLOOKUP)',
      'Databases & Tools: PostgreSQL, BigQuery, Git, Jupyter Notebook',
    ],
    customSections: [
      {
        id: 'extra-certifications',
        heading: 'Certifications',
        items: [
          'Google Data Analytics Professional Certificate (Coursera, 2023)',
          'Microsoft Certified: Power BI Data Analyst Associate (PL-300, 2024)',
        ],
      },
    ],
    sections: DEFAULT_SECTION_ORDER.map((s) => ({ ...s })),
  }
}

export function reorderSectionsForTemplate(
  sections: ResumeSectionConfig[],
  recommendedOrder?: string[],
): ResumeSectionConfig[] {
  if (!recommendedOrder || recommendedOrder.length === 0) return sections
  const map = new Map(sections.map((s) => [s.id, s]))
  const ordered: ResumeSectionConfig[] = []
  for (const id of recommendedOrder) {
    const found = map.get(id)
    if (found) {
      ordered.push(found)
      map.delete(id)
    }
  }
  for (const leftover of map.values()) {
    ordered.push(leftover)
  }
  return ordered
}

export function loadSavedDraft(): ResumeData | null {
  try {
    const raw = window.localStorage.getItem(RESUME_DRAFT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<ResumeData>
    if (!parsed || typeof parsed !== 'object' || !parsed.personal) return null
    const base = createEmptyResume()
    return {
      personal: { ...base.personal, ...parsed.personal },
      summary: typeof parsed.summary === 'string' ? parsed.summary : '',
      experience:
        Array.isArray(parsed.experience) && parsed.experience.length > 0
          ? parsed.experience
          : base.experience,
      projects:
        Array.isArray(parsed.projects) && parsed.projects.length > 0
          ? parsed.projects
          : base.projects,
      education:
        Array.isArray(parsed.education) && parsed.education.length > 0
          ? parsed.education
          : base.education,
      skills:
        Array.isArray(parsed.skills) && parsed.skills.length > 0 ? parsed.skills : base.skills,
      customSections: Array.isArray(parsed.customSections)
        ? parsed.customSections
        : base.customSections,
      sections:
        Array.isArray(parsed.sections) && parsed.sections.length > 0
          ? parsed.sections
          : base.sections,
    }
  } catch {
    return null
  }
}

export interface ResumePrefs {
  templateId: string
  accentId: string
  saveDraft: boolean
}

export function loadSavedPrefs(): ResumePrefs {
  try {
    const raw = window.localStorage.getItem(RESUME_PREFS_STORAGE_KEY)
    if (!raw) return { templateId: 'modern', accentId: 'blue', saveDraft: true }
    const parsed = JSON.parse(raw) as Partial<ResumePrefs>
    return {
      templateId: parsed.templateId || 'modern',
      accentId: parsed.accentId || 'blue',
      saveDraft: parsed.saveDraft !== false,
    }
  } catch {
    return { templateId: 'modern', accentId: 'blue', saveDraft: true }
  }
}

export const SECTION_GUIDE_ROWS = [
  {
    section: 'Summary',
    whatToWrite: '2–3 crisp lines stating your target role, core skills, and strongest proof point.',
    tip: 'Avoid clichés like "hardworking team player". Mention tools and measurable outcomes instead.',
  },
  {
    section: 'Experience',
    whatToWrite: 'Internships, full-time roles, freelance work, or campus leadership newest first.',
    tip: 'Start every bullet with an action verb (Built, Automated, Reduced) and include at least one number.',
  },
  {
    section: 'Projects',
    whatToWrite: 'Academic, personal, or hackathon projects with a live GitHub/demo link.',
    tip: 'Ideal for students and freshers — treat strong projects with the same rigor as work experience.',
  },
  {
    section: 'Education',
    whatToWrite: 'Degree, college/university name, graduation years, and CGPA/percentage if strong.',
    tip: 'Freshers can switch to the Fresher template to place Education and Projects above Experience.',
  },
  {
    section: 'Skills',
    whatToWrite: 'Grouped technical and domain skills (e.g. Languages, Frameworks, Tools).',
    tip: 'Mirror the exact spelling used in the job ad (e.g. "PostgreSQL" or "Power BI") and back them up in bullets.',
  },
]

export const FRESHER_FORMAT_STEPS = [
  'Keep your contact header clean: full name, target job title, email, phone, city, and LinkedIn/GitHub.',
  'Write a focused 2-line summary mentioning your degree, top 3 technical skills, and target role.',
  'Place Education right near the top with your degree, institution, year, and CGPA or honours.',
  'Add 2–3 Projects with clickable links and bullet points showing what you built and the result.',
  'Group your Skills into 2–4 clean lines so recruiters and ATS parsers scan them in 3 seconds.',
  'Skip passport photos, date of birth, father’s name, marital status, and signature declarations — modern ATS resumes do not need them.',
]

export const COMPARISON_ROWS = [
  { feature: 'Sign-up required', others: 'Forced account wall at download', imgmojo: 'No sign-up, ever' },
  { feature: 'PDF download', others: 'Paid plan or blurry screenshot', imgmojo: 'Free, selectable real-text ATS PDF' },
  { feature: 'Word (.docx) download', others: 'Locked behind premium tier', imgmojo: 'Free, editable .docx included' },
  { feature: 'Watermark', others: 'Logo or footer branding', imgmojo: 'Zero watermarks' },
  { feature: 'Data privacy', others: 'Stored on third-party servers', imgmojo: '100% in your browser — nothing uploaded' },
  { feature: 'ATS & Job Ad Check', others: 'Separate paid add-on', imgmojo: 'Built-in live 13-point ATS & JD matcher' },
]

export const RESUME_FAQS = [
  {
    q: 'Is the ImgMojo Resume Builder completely free?',
    a: 'Yes. Every template, accent colour, ATS check, job description matcher, PDF export, and Word (.docx) export is 100% free with no paywall at the end.',
  },
  {
    q: 'Do I need to create an account or sign in?',
    a: 'No. You can start typing, upload an existing resume, switch templates, and download both PDF and Word files immediately without creating an account.',
  },
  {
    q: 'Does my resume data leave my device?',
    a: 'No. Everything — parsing uploaded PDF/DOCX files, ATS scoring, job description matching, and generating your PDF or Word document — runs 100% locally inside your browser.',
  },
  {
    q: 'Are the downloaded PDFs genuinely ATS-friendly?',
    a: 'Yes. The PDF exporter generates real, selectable vector text in a clean single-column reading order (never an image screenshot), so Applicant Tracking Systems parse every heading, date, and keyword accurately.',
  },
  {
    q: 'Can I also download an editable Word (.docx) file?',
    a: 'Yes. Click "Word (.docx)" in the top toolbar to generate a real Microsoft Word document preserving your chosen template style, accent colour, headings, and bullet lists.',
  },
  {
    q: 'Which template is best for students and freshers?',
    a: 'Pick the "Fresher" template — it automatically places Education, Projects, and Skills ahead of Experience so your academic work and portfolio shine first.',
  },
  {
    q: 'What if I have no formal work experience yet?',
    a: 'You can toggle off the Experience section in the left rail (or include internships, college societies, and freelance gigs) and highlight Projects and Certifications instead.',
  },
  {
    q: 'How can I import my old resume?',
    a: 'Drag and drop an existing .docx or .pdf file into the upload box at the top, or click "Paste text instead", press Ctrl+A and Ctrl+C in your current resume, paste it in, and click "Sort my text into the form".',
  },
  {
    q: 'How does the 13-point ATS checker work?',
    a: 'It checks essential ATS and recruiter fundamentals in real time — contact details, LinkedIn/portfolio link, summary, bulleted experience/projects, job dates, quantified numbers, action verbs, concise bullets, skills, education, page count, plain ATS-safe characters, and avoiding outdated personal details like DOB.',
  },
  {
    q: 'How does the Job Ad Matcher work?',
    a: 'Paste any job description under the Check tab and click "Check my match". It weighs Must-Have skills higher than Nice-to-Have skills, normalizes common variants (like JS/JavaScript or Postgres/PostgreSQL), lists missing keywords, and warns if a matched skill only appears in your Skills list without proof in a bullet.',
  },
  {
    q: 'Will my resume draft stay saved if I refresh the page?',
    a: 'Yes, when "Save draft on this device" is checked, your draft saves automatically to your browser’s localStorage. Uncheck it or click "Clear my data" on a shared computer to wipe it immediately.',
  },
  {
    q: 'My resume spilled onto 2 pages — how can I fit it on 1 page?',
    a: 'Switch to the "Compact" template for tighter typography and spacing, trim verbose bullets to 1–2 crisp lines each, or hide lower-priority sections with the left-rail toggle switches.',
  },
]
