import type {
  AtsCheckItem,
  AtsReport,
  JobMatchReport,
  JobMatchSkill,
  ResumeData,
} from './types'

const ACTION_VERBS = new Set([
  'achieved', 'adapted', 'administered', 'analyzed', 'analysed', 'architected', 'assisted',
  'audited', 'authored', 'automated', 'balanced', 'boosted', 'built', 'championed',
  'cleaned', 'collaborated', 'compiled', 'completed', 'composed', 'conceptualized',
  'conducted', 'configured', 'consolidated', 'constructed', 'consulted', 'contributed',
  'converted', 'coordinated', 'created', 'cut', 'debugged', 'decreased', 'defined',
  'delivered', 'demonstrated', 'deployed', 'designed', 'detected', 'developed', 'devised',
  'diagnosed', 'directed', 'discovered', 'documented', 'doubled', 'drove', 'edited',
  'eliminated', 'enabled', 'engineered', 'enhanced', 'ensured', 'established', 'evaluated',
  'executed', 'expanded', 'expedited', 'extracted', 'facilitated', 'fixed', 'forecasted',
  'formulated', 'founded', 'generated', 'grew', 'guided', 'handled', 'headed', 'helped',
  'identified', 'implemented', 'improved', 'increased', 'indexed', 'influenced', 'initiated',
  'innovated', 'inspected', 'installed', 'integrated', 'interpreted', 'introduced',
  'investigated', 'launched', 'led', 'leveraged', 'lowered', 'maintained', 'managed',
  'mapped', 'maximized', 'mentored', 'merged', 'migrated', 'minimized', 'modeled',
  'modernized', 'monitored', 'motivated', 'negotiated', 'operated', 'optimized',
  'orchestrated', 'organized', 'outperformed', 'overhauled', 'oversaw', 'partnered',
  'performed', 'piloted', 'pioneered', 'planned', 'prepared', 'presented', 'prevented',
  'prioritized', 'processed', 'produced', 'programmed', 'projected', 'promoted',
  'proposed', 'prototyped', 'proved', 'provided', 'published', 'quantified', 'queried',
  'raised', 'rebuilt', 'recommended', 'reconciled', 'recovered', 'recruited', 'redesigned',
  'reduced', 'refactored', 'refined', 'reformed', 'regulated', 'remodeled', 'reorganized',
  'repaired', 'replaced', 'reported', 'researched', 'resolved', 'restored', 'restructured',
  'revamped', 'reviewed', 'revised', 'saved', 'scaled', 'scheduled', 'scored', 'secured',
  'selected', 'shaped', 'shipped', 'simplified', 'simulated', 'solved', 'spearheaded',
  'standardized', 'started', 'streamlined', 'strengthened', 'structured', 'styled',
  'submitted', 'succeeded', 'summarized', 'supervised', 'supported', 'surpassed',
  'surveyed', 'sustained', 'synthesized', 'targeted', 'taught', 'tested', 'tracked',
  'trained', 'transformed', 'translated', 'troubleshot', 'tuned', 'unified', 'updated',
  'upgraded', 'utilized', 'validated', 'verified', 'visualized', 'won', 'wrote',
])

const PERSONAL_DETAILS_RE =
  /\b(date of birth|d\.?o\.?b\.?|father['’]?s?\s+name|mother['’]?s?\s+name|marital\s+status|unmarried|married|nationality|religion|passport\s+no|gender\s*:|i\s+hereby\s+declare)\b/i

// Flags emojis, decorative dingbats, or exotic Unicode glyphs that ATS parsers often render as "?"
const UNSAFE_GLYPH_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}★☆✓✔✕✖❖◆◇●○■□▪▫►▸➤➜➔]/u

function visibleSectionIds(resume: ResumeData): Set<string> {
  return new Set(resume.sections.filter((s) => s.visible).map((s) => s.id))
}

function collectAllText(resume: ResumeData): string {
  const parts: string[] = [
    resume.personal.fullName,
    resume.personal.jobTitle,
    resume.personal.email,
    resume.personal.phone,
    resume.personal.city,
    resume.personal.linkedin,
    resume.personal.website,
    resume.summary,
    ...resume.skills,
  ]
  for (const exp of resume.experience) {
    parts.push(exp.jobTitle, exp.company, exp.city, exp.startDate, exp.endDate, ...exp.bullets)
  }
  for (const proj of resume.projects) {
    parts.push(proj.name, proj.link, ...proj.bullets)
  }
  for (const edu of resume.education) {
    parts.push(edu.degree, edu.school, edu.year, edu.score)
  }
  for (const sec of resume.customSections) {
    parts.push(sec.heading, ...sec.items)
  }
  return parts.filter(Boolean).join('\n')
}

export function estimateResumePages(resume: ResumeData, compact = false): number {
  const visible = visibleSectionIds(resume)
  let lines = 5 // header block
  if (visible.has('summary') && resume.summary.trim()) {
    lines += 2 + Math.ceil(resume.summary.trim().length / 88)
  }
  if (visible.has('experience')) {
    const filledExp = resume.experience.filter(
      (e) => e.jobTitle.trim() || e.company.trim() || e.bullets.some((b) => b.trim()),
    )
    if (filledExp.length) {
      lines += 2
      for (const e of filledExp) {
        lines += 2.5
        for (const b of e.bullets) {
          if (b.trim()) lines += Math.max(1, Math.ceil(b.trim().length / 80))
        }
      }
    }
  }
  if (visible.has('projects')) {
    const filledProj = resume.projects.filter(
      (p) => p.name.trim() || p.bullets.some((b) => b.trim()),
    )
    if (filledProj.length) {
      lines += 2
      for (const p of filledProj) {
        lines += 1.8
        for (const b of p.bullets) {
          if (b.trim()) lines += Math.max(1, Math.ceil(b.trim().length / 80))
        }
      }
    }
  }
  if (visible.has('education')) {
    const filledEdu = resume.education.filter((e) => e.degree.trim() || e.school.trim())
    if (filledEdu.length) {
      lines += 2 + filledEdu.length * 2.2
    }
  }
  if (visible.has('skills')) {
    const filledSkills = resume.skills.filter((s) => s.trim())
    if (filledSkills.length) {
      lines += 2 + filledSkills.length * 1.25
    }
  }
  for (const sec of resume.customSections) {
    if (!visible.has(sec.id)) continue
    const items = sec.items.filter((i) => i.trim())
    if (items.length) lines += 2 + items.length * 1.3
  }
  const linesPerPage = compact ? 58 : 48
  return Math.max(1, Math.ceil(lines / linesPerPage))
}

export function evaluateAts(resume: ResumeData, estimatedPages: number): AtsReport {
  const visible = visibleSectionIds(resume)
  const { personal } = resume

  const hasName = personal.fullName.trim().length >= 2
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email.trim())
  const hasPhone = personal.phone.replace(/\D/g, '').length >= 7

  const hasLink =
    Boolean(personal.linkedin.trim()) || Boolean(personal.website.trim())

  const summaryText = visible.has('summary') ? resume.summary.trim() : ''
  const summaryWords = summaryText ? summaryText.split(/\s+/).filter(Boolean).length : 0
  const hasGoodSummary = summaryWords >= 10 && summaryWords <= 85

  const activeExp = visible.has('experience')
    ? resume.experience.filter(
        (e) => e.jobTitle.trim() || e.company.trim() || e.bullets.some((b) => b.trim()),
      )
    : []
  const activeProj = visible.has('projects')
    ? resume.projects.filter((p) => p.name.trim() || p.bullets.some((b) => b.trim()))
    : []

  const expBullets = activeExp.flatMap((e) => e.bullets.map((b) => b.trim()).filter(Boolean))
  const projBullets = activeProj.flatMap((p) => p.bullets.map((b) => b.trim()).filter(Boolean))
  const allBullets = [...expBullets, ...projBullets]

  const hasBullets = allBullets.length >= 2

  const hasDatesOnJobs =
    activeExp.length === 0 ||
    activeExp.every((e) => Boolean(e.startDate.trim() || e.endDate.trim()))

  const bulletsWithNumbers = allBullets.filter((b) => /\d/.test(b))
  const hasNumbers = allBullets.length > 0 && bulletsWithNumbers.length >= 1

  const bulletsWithActionVerb = allBullets.filter((b) => {
    const firstWord = b.replace(/^[-•*\s]+/, '').split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '')
    return Boolean(firstWord && ACTION_VERBS.has(firstWord))
  })
  const startsWithVerb =
    allBullets.length > 0 && bulletsWithActionVerb.length >= Math.ceil(allBullets.length * 0.6)

  const bulletsAreShort =
    allBullets.length > 0 && allBullets.every((b) => b.length <= 210)

  const filledSkills = visible.has('skills')
    ? resume.skills.map((s) => s.trim()).filter(Boolean)
    : []
  const skillTokens = filledSkills
    .join(',')
    .split(/[,;:\n]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
  const hasSkills = skillTokens.length >= 3

  const filledEdu = visible.has('education')
    ? resume.education.filter((e) => e.degree.trim() && e.school.trim())
    : []
  const hasEducation = filledEdu.length >= 1

  const goodLength = estimatedPages >= 1 && estimatedPages <= 2

  const fullText = collectAllText(resume)
  const plainCharsOnly = !UNSAFE_GLYPH_RE.test(fullText)
  const noPersonalDetails = !PERSONAL_DETAILS_RE.test(fullText)

  const checks: AtsCheckItem[] = [
    {
      id: 'contact',
      label: 'Name, email and phone',
      passed: hasName && hasEmail && hasPhone,
      tip: 'Add your full name, a valid email address, and a reachable phone number at the top.',
      weight: 10,
    },
    {
      id: 'link',
      label: 'LinkedIn or portfolio link',
      passed: hasLink,
      tip: 'Include your LinkedIn profile URL or GitHub/portfolio link.',
      weight: 6,
    },
    {
      id: 'summary',
      label: 'Short summary at the top',
      passed: hasGoodSummary,
      tip:
        summaryWords === 0
          ? 'Add a 2–3 line summary (15–60 words) highlighting your role and top skills.'
          : summaryWords < 10
            ? 'Expand your summary slightly (aim for 15–60 words) so recruiters get clear context.'
            : 'Keep your summary concise (under 85 words / 3–4 lines).',
      weight: 8,
    },
    {
      id: 'bullets',
      label: 'Experience or projects with bullet points',
      passed: hasBullets,
      tip: 'Add at least 2 concrete bullet points under Experience or Projects.',
      weight: 12,
    },
    {
      id: 'dates',
      label: 'Dates on every job',
      passed: hasDatesOnJobs,
      tip: 'Add Start and End dates (e.g. Jan 2023 - Present) on every Experience entry.',
      weight: 6,
    },
    {
      id: 'numbers',
      label: 'Numbers in your bullet points',
      passed: hasNumbers,
      tip: 'Quantify your impact with numbers, percentages, users, time saved, or revenue.',
      weight: 10,
    },
    {
      id: 'verbs',
      label: 'Points start with an action verb',
      passed: startsWithVerb,
      tip: 'Start most bullets with strong past/present action verbs like Built, Automated, Led, Designed, Reduced.',
      weight: 8,
    },
    {
      id: 'short-bullets',
      label: 'Bullet points are short',
      passed: bulletsAreShort,
      tip: 'Keep each bullet point under ~200 characters (1–2 lines) for quick recruiter scanning.',
      weight: 6,
    },
    {
      id: 'skills',
      label: 'Skills section with keywords',
      passed: hasSkills,
      tip: 'List at least 3–5 relevant tools, languages, or skills grouped cleanly in the Skills section.',
      weight: 10,
    },
    {
      id: 'education',
      label: 'Education',
      passed: hasEducation,
      tip: 'Add your degree and college/school name in the Education section.',
      weight: 8,
    },
    {
      id: 'pages',
      label: 'One or two pages',
      passed: goodLength,
      tip: 'Your resume is over 2 pages. Try the Compact template or trim older/less relevant bullets.',
      weight: 6,
    },
    {
      id: 'plain-chars',
      label: 'Plain characters only',
      passed: plainCharsOnly,
      tip: 'Remove emojis or decorative symbols (★, ✓, ●) — some ATS systems replace them with "?".',
      weight: 5,
    },
    {
      id: 'no-personal',
      label: 'No personal details',
      passed: noPersonalDetails,
      tip: 'Remove date of birth, father’s name, marital status, or declarations — modern ATS resumes omit them.',
      weight: 5,
    },
  ]

  const totalWeight = checks.reduce((sum, c) => sum + c.weight, 0)
  const earnedWeight = checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0)
  const score = Math.round((earnedWeight / totalWeight) * 100)
  const passedCount = checks.filter((c) => c.passed).length
  const issues = checks.filter((c) => !c.passed)

  return {
    score,
    passedCount,
    totalCount: checks.length,
    checks,
    issues,
  }
}

/* ==================== JOB DESCRIPTION KEYWORD MATCHER ==================== */

interface SkillDictEntry {
  canonical: string
  aliases: string[]
}

const SKILL_DICTIONARY: SkillDictEntry[] = [
  { canonical: 'SQL', aliases: ['sql', 'mysql', 'mssql', 't-sql', 'pl/sql'] },
  { canonical: 'PostgreSQL', aliases: ['postgresql', 'postgres', 'psql'] },
  { canonical: 'Python', aliases: ['python', 'py'] },
  { canonical: 'pandas', aliases: ['pandas'] },
  { canonical: 'NumPy', aliases: ['numpy'] },
  { canonical: 'scikit-learn', aliases: ['scikit-learn', 'sklearn', 'scikit learn'] },
  { canonical: 'R', aliases: ['r programming', 'r language', 'rstudio'] },
  { canonical: 'Power BI', aliases: ['power bi', 'powerbi', 'dax'] },
  { canonical: 'Tableau', aliases: ['tableau'] },
  { canonical: 'Excel', aliases: ['excel', 'ms excel', 'microsoft excel', 'pivot tables', 'vlookup'] },
  { canonical: 'BigQuery', aliases: ['bigquery', 'big query'] },
  { canonical: 'Snowflake', aliases: ['snowflake'] },
  { canonical: 'Spark', aliases: ['apache spark', 'pyspark', 'spark'] },
  { canonical: 'Airflow', aliases: ['airflow', 'apache airflow'] },
  { canonical: 'ETL', aliases: ['etl', 'elt', 'data pipeline', 'data pipelines'] },
  { canonical: 'Machine Learning', aliases: ['machine learning', 'ml'] },
  { canonical: 'Deep Learning', aliases: ['deep learning', 'neural networks'] },
  { canonical: 'TensorFlow', aliases: ['tensorflow'] },
  { canonical: 'PyTorch', aliases: ['pytorch'] },
  { canonical: 'NLP', aliases: ['nlp', 'natural language processing'] },
  { canonical: 'JavaScript', aliases: ['javascript', 'js', 'es6'] },
  { canonical: 'TypeScript', aliases: ['typescript', 'ts'] },
  { canonical: 'React', aliases: ['react', 'reactjs', 'react.js'] },
  { canonical: 'Next.js', aliases: ['next.js', 'nextjs'] },
  { canonical: 'Vue', aliases: ['vue', 'vuejs', 'vue.js'] },
  { canonical: 'Angular', aliases: ['angular', 'angularjs'] },
  { canonical: 'Node.js', aliases: ['node.js', 'nodejs', 'express', 'expressjs'] },
  { canonical: 'HTML', aliases: ['html', 'html5'] },
  { canonical: 'CSS', aliases: ['css', 'css3', 'scss', 'sass'] },
  { canonical: 'Tailwind CSS', aliases: ['tailwind', 'tailwind css', 'tailwindcss'] },
  { canonical: 'Java', aliases: ['java', 'spring boot', 'springboot'] },
  { canonical: 'C++', aliases: ['c++', 'cpp'] },
  { canonical: 'C#', aliases: ['c#', 'csharp', '.net', 'dotnet'] },
  { canonical: 'Go', aliases: ['golang', 'go language'] },
  { canonical: 'Rust', aliases: ['rust'] },
  { canonical: 'PHP', aliases: ['php', 'laravel'] },
  { canonical: 'REST API', aliases: ['rest api', 'restful', 'rest apis', 'apis'] },
  { canonical: 'GraphQL', aliases: ['graphql'] },
  { canonical: 'MongoDB', aliases: ['mongodb', 'mongo'] },
  { canonical: 'Redis', aliases: ['redis'] },
  { canonical: 'Git', aliases: ['git', 'github', 'gitlab'] },
  { canonical: 'Docker', aliases: ['docker', 'containers'] },
  { canonical: 'Kubernetes', aliases: ['kubernetes', 'k8s'] },
  { canonical: 'AWS', aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'] },
  { canonical: 'Azure', aliases: ['azure', 'microsoft azure'] },
  { canonical: 'Google Cloud', aliases: ['gcp', 'google cloud', 'google cloud platform'] },
  { canonical: 'Linux', aliases: ['linux', 'unix', 'bash', 'shell scripting'] },
  { canonical: 'CI/CD', aliases: ['ci/cd', 'github actions', 'jenkins'] },
  { canonical: 'Figma', aliases: ['figma'] },
  { canonical: 'UI/UX', aliases: ['ui/ux', 'ux design', 'ui design', 'wireframing'] },
  { canonical: 'Agile', aliases: ['agile', 'scrum', 'jira'] },
  { canonical: 'Communication', aliases: ['communication', 'stakeholder management', 'presentations'] },
  { canonical: 'Statistics', aliases: ['statistics', 'statistical analysis', 'a/b testing', 'hypothesis testing'] },
  { canonical: 'Data Visualization', aliases: ['data visualization', 'data visualisation', 'dashboards', 'dashboard'] },
  { canonical: 'Data Cleaning', aliases: ['data cleaning', 'data wrangling', 'data preparation'] },
  { canonical: 'Product Management', aliases: ['product management', 'roadmap', 'prd'] },
  { canonical: 'SEO', aliases: ['seo', 'search engine optimization', 'google analytics'] },
  { canonical: 'Digital Marketing', aliases: ['digital marketing', 'meta ads', 'google ads', 'performance marketing'] },
  { canonical: 'Financial Modeling', aliases: ['financial modeling', 'financial analysis', 'tally', 'accounting'] },
  { canonical: 'Testing', aliases: ['unit testing', 'jest', 'cypress', 'playwright', 'selenium', 'qa'] },
]

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function containsTerm(haystack: string, term: string): boolean {
  const escaped = escapeRegex(term.toLowerCase())
  const needsWordLeft = /^[a-z0-9]/i.test(term)
  const needsWordRight = /[a-z0-9]$/i.test(term)
  const pattern = `${needsWordLeft ? '\\b' : ''}${escaped}${needsWordRight ? '\\b' : ''}`
  return new RegExp(pattern, 'i').test(haystack)
}

function splitJobSections(jobText: string): { requiredText: string; niceText: string } {
  const lines = jobText.split(/\r?\n/)
  const requiredLines: string[] = []
  const niceLines: string[] = []
  let mode: 'required' | 'nice' | 'ignore' = 'required'

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    if (/^(about\s+us|who\s+we\s+are|company\s+overview|benefits|perks|what\s+we\s+offer|equal\s+opportunity)/i.test(line)) {
      mode = 'ignore'
      continue
    }
    if (/^(nice\s+to\s+have|preferred|bonus|good\s+to\s+have|plus|optional)/i.test(line)) {
      mode = 'nice'
      continue
    }
    if (/^(requirements|must\s+have|qualifications|what\s+you['’]?ll\s+do|responsibilities|skills|key\s+skills|you\s+have)/i.test(line)) {
      mode = 'required'
      continue
    }
    if (mode === 'required') requiredLines.push(line)
    else if (mode === 'nice') niceLines.push(line)
  }

  const requiredText = requiredLines.join('\n') || jobText
  return { requiredText, niceText: niceLines.join('\n') }
}

export function matchJobDescription(resume: ResumeData, jobText: string): JobMatchReport | null {
  const cleanJob = jobText.trim()
  if (cleanJob.length < 20) return null

  const { requiredText, niceText } = splitJobSections(cleanJob)

  const sectionTexts: Record<string, string> = {
    Summary: resume.summary,
    Experience: resume.experience
      .map((e) => `${e.jobTitle} ${e.company} ${e.bullets.join(' ')}`)
      .join('\n'),
    Projects: resume.projects
      .map((p) => `${p.name} ${p.bullets.join(' ')}`)
      .join('\n'),
    Skills: resume.skills.join('\n'),
    Other: [
      ...resume.education.map((e) => `${e.degree} ${e.school}`),
      ...resume.customSections.map((c) => `${c.heading} ${c.items.join(' ')}`),
    ].join('\n'),
  }

  const foundEntries: Array<{ entry: SkillDictEntry; required: boolean }> = []
  for (const entry of SKILL_DICTIONARY) {
    const inReq = entry.aliases.some((alias) => containsTerm(requiredText, alias))
    const inNice = !inReq && entry.aliases.some((alias) => containsTerm(niceText, alias))
    const inFull = !inReq && !inNice && entry.aliases.some((alias) => containsTerm(cleanJob, alias))
    if (inReq || inNice || inFull) {
      foundEntries.push({ entry, required: inReq || inFull })
    }
  }

  // Also capture capitalized acronyms/tech tokens not in our core dictionary (e.g. SAP, CRM, JIRA, MATLAB)
  const stopWords = new Set([
    'THE', 'AND', 'FOR', 'WITH', 'YOU', 'ARE', 'OUR', 'WHO', 'WHAT', 'WILL', 'HAVE', 'THIS',
    'THAT', 'FROM', 'YOUR', 'ROLE', 'TEAM', 'WORK', 'DATA', 'YEAR', 'YEARS', 'FULL', 'TIME',
    'MUST', 'NICE', 'PLUS', 'GOOD', 'HIGH', 'BEST', 'JOB', 'CTC', 'INR', 'USD', 'BTECH', 'MBA',
  ])
  const knownCanonicalLower = new Set(foundEntries.map((f) => f.entry.canonical.toLowerCase()))
  const knownTokensLower = new Set(
    foundEntries.flatMap((f) => f.entry.canonical.toLowerCase().split(/\s+/)),
  )
  const acronymMatches = cleanJob.match(/\b[A-Z][A-Z0-9+#/-]{1,8}\b/g) ?? []
  const seenExtra = new Set<string>()
  for (const rawTok of acronymMatches) {
    const cleanTok = rawTok.replace(/^[/-]+|[/-]+$/g, '')
    if (cleanTok.length < 2 || stopWords.has(cleanTok)) continue
    if (
      knownCanonicalLower.has(cleanTok.toLowerCase()) ||
      knownTokensLower.has(cleanTok.toLowerCase()) ||
      seenExtra.has(cleanTok.toLowerCase())
    ) {
      continue
    }
    if (SKILL_DICTIONARY.some((d) => d.aliases.includes(cleanTok.toLowerCase()))) continue
    seenExtra.add(cleanTok.toLowerCase())
    foundEntries.push({
      entry: { canonical: cleanTok, aliases: [cleanTok.toLowerCase()] },
      required: containsTerm(requiredText, cleanTok),
    })
    if (foundEntries.length >= 28) break
  }

  if (foundEntries.length === 0) {
    return {
      score: 0,
      totalKeywords: 0,
      matchedCount: 0,
      matched: [],
      missing: [],
      skillsOnlyCount: 0,
    }
  }

  let totalWeight = 0
  let matchedWeight = 0
  const matched: JobMatchSkill[] = []
  const missing: JobMatchSkill[] = []

  for (const { entry, required } of foundEntries) {
    const weight = required ? 2 : 1
    totalWeight += weight

    const matchedSections: string[] = []
    for (const [secName, secText] of Object.entries(sectionTexts)) {
      if (secText && entry.aliases.some((alias) => containsTerm(secText, alias))) {
        matchedSections.push(secName)
      }
    }

    const found = matchedSections.length > 0
    const skillsOnlyWarning =
      found &&
      matchedSections.includes('Skills') &&
      !matchedSections.includes('Experience') &&
      !matchedSections.includes('Projects')

    const item: JobMatchSkill = {
      skill: entry.canonical,
      required,
      found,
      sections: matchedSections,
      skillsOnlyWarning,
    }

    if (found) {
      matchedWeight += weight
      matched.push(item)
    } else {
      missing.push(item)
    }
  }

  // Sort required skills first
  missing.sort((a, b) => Number(b.required) - Number(a.required))
  matched.sort((a, b) => Number(b.required) - Number(a.required))

  const score = totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0
  const skillsOnlyCount = matched.filter((m) => m.skillsOnlyWarning).length

  return {
    score,
    totalKeywords: foundEntries.length,
    matchedCount: matched.length,
    matched,
    missing,
    skillsOnlyCount,
  }
}
