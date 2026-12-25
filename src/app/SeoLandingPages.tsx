import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { SeoHead } from '../seo/SeoHead'
import { responsiveImage } from '../data/prompt-image'
import {
  expandPromptSections,
  hasBlogsHashtag,
  isPosterPrompt,
  promptHref,
  promptTags,
  type Prompt,
} from '../domain/prompt'
import {
  classifyPoliticalPoster,
  collectPoliticalCategories,
} from '../domain/political-categories'
import './SeoLandingPages.css'

const BASE_URL = 'https://www.imgmojo.com'

interface SeoLandingProps {
  prompts: Prompt[]
  header: ReactNode
  footer: ReactNode
}

function isPoliticalItem(prompt: Prompt): boolean {
  const tags = promptTags(prompt)
  const hay = `${prompt.title} ${prompt.category} ${tags.join(' ')}`.toLowerCase()
  return (
    tags.some((t) => t === 'political' || t === 'politics' || t.includes('politic')) ||
    /\b(political|politics|election|rally|leader|neta|bjp|congress|party flag)\b/i.test(hay)
  )
}

function deduplicateVisiblePrompts(prompts: Prompt[]): Prompt[] {
  const expanded = expandPromptSections(prompts)
  const seen = new Set<string>()
  const out: Prompt[] = []
  for (const p of expanded) {
    if (!p.image || isPosterPrompt(p) || hasBlogsHashtag(p)) continue
    if (seen.has(p.id)) continue
    seen.add(p.id)
    out.push(p)
  }
  return out
}

function PromptHubCard({
  prompt,
  badge,
  ctaLabel = 'Customize Prompt',
}: {
  prompt: Prompt
  badge?: string
  ctaLabel?: string
}) {
  return (
    <Link to={promptHref(prompt)} className="seo-hub-card">
      <div className="seo-hub-card-media">
        <img
          {...responsiveImage(
            prompt.image || '/templates/lotus-parliament.png',
            '(max-width: 640px) 92vw, 280px'
          )}
          alt={prompt.imageAlt || prompt.title}
          loading="lazy"
        />
        {badge && <span className="seo-hub-card-badge">{badge}</span>}
      </div>
      <div className="seo-hub-card-body">
        <h3>{prompt.title}</h3>
        <p>{prompt.description || prompt.promptText}</p>
        <span className="seo-hub-card-cta">
          {ctaLabel} <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  )
}

/* ==========================================================================
   1. /prompts — Free AI Prompts Library
   ========================================================================== */

const PROMPTS_FAQS = [
  {
    q: 'Are all AI prompts on ImgMojo free to copy and use?',
    a: 'Yes. Every AI prompt on ImgMojo is 100% free to browse, customize, and copy with zero account registration or paywalls.',
  },
  {
    q: 'Which AI tools can I use ImgMojo prompts with?',
    a: 'ImgMojo prompts work cleanly in ChatGPT (GPT Image), Google Gemini, Google Flow, Midjourney, Claude, Microsoft Copilot, Perplexity, Adobe Firefly, and Ideogram.',
  },
  {
    q: 'How is ImgMojo different from other prompt websites like PromptHero or PromptBase?',
    a: 'Unlike paid prompt marketplaces or static copy-paste lists, ImgMojo pairs every visual example output with free interactive dynamic prompt fields—so you can swap in your name, greeting, slogan, aspect ratio, or party flag before copying.',
  },
]

const PROMPT_QUICK_FILTERS = [
  { key: 'all', label: 'All Prompts' },
  { key: 'political', label: 'Political Posters' },
  { key: 'festival', label: 'Festival Prompts' },
  { key: 'birthday', label: 'Birthday Posters' },
  { key: 'bridal', label: 'Bridal & Portraits' },
  { key: 'video', label: 'AI Video Prompts' },
  { key: 'daily', label: 'Daily Viral' },
]

export function PromptsLandingPage({ prompts, header, footer }: SeoLandingProps) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  const visiblePrompts = useMemo(() => deduplicateVisiblePrompts(prompts), [prompts])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return visiblePrompts.filter((p) => {
      const hay = `${p.title} ${p.description} ${p.category} ${promptTags(p).join(' ')}`.toLowerCase()
      if (q && !hay.includes(q)) return false
      if (filter === 'all') return true
      if (filter === 'political') return isPoliticalItem(p)
      if (filter === 'daily') return !isPoliticalItem(p)
      if (filter === 'festival') return /\b(diwali|holi|chhath|navratri|durga|tulsi|kartik|christmas|new year|festival|puja|eid|raksha|ganesh)\b/i.test(hay)
      if (filter === 'birthday') return /\b(birthday|janmadin|bday|anniversary)\b/i.test(hay)
      if (filter === 'bridal') return /\b(bridal|wedding|portrait|saree|cinematic|girl|boy|couple)\b/i.test(hay)
      if (filter === 'video') return Boolean(p.video) || /\b(video|reel|flow|motion|cinematic)\b/i.test(hay)
      return true
    })
  }, [visiblePrompts, filter, query])

  const pageSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${BASE_URL}/prompts#webpage`,
          url: `${BASE_URL}/prompts`,
          name: 'Free AI Prompts Library – Poster, Photo & Video Prompts | ImgMojo',
          description:
            'Curated library of free, example-backed AI prompts and dynamic prompts for posters, portraits, political greetings, Indian festivals, and AI videos.',
          isPartOf: { '@id': `${BASE_URL}/#website` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'AI Prompts', item: `${BASE_URL}/prompts` },
          ],
        },
        {
          '@type': 'ItemList',
          name: 'Featured Free AI Prompts on ImgMojo',
          numberOfItems: Math.min(filtered.length, 20),
          itemListElement: filtered.slice(0, 20).map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: item.title,
            url: `${BASE_URL}${promptHref(item)}`,
          })),
        },
        {
          '@type': 'FAQPage',
          mainEntity: PROMPTS_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        },
      ],
    }),
    [filtered]
  )

  return (
    <div className="detail-shell">
      <SeoHead pageKey="prompts" schema={pageSchema} />
      {header}
      <main className="seo-hub-main">
        <nav className="seo-hub-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Free AI Prompts</span>
        </nav>

        <section className="seo-hub-hero">
          <span className="seo-hub-kicker">
            <Sparkles size={13} /> FREE AI PROMPT LIBRARY
          </span>
          <h1>Free AI Prompts for Posters, Portraits, Political Greetings &amp; Videos</h1>
          <p className="seo-hub-lead">
            Explore {visiblePrompts.length > 0 ? `${visiblePrompts.length}+` : 'curated'} example-backed AI prompts ready for ChatGPT, Google Gemini, Google Flow, Midjourney, and Adobe Firefly. Every prompt shows its real output preview first and opens with live customization fields—100% free with zero sign-up.
          </p>
          <div className="seo-hub-cta-row">
            <Link to="/dynamic-prompts" className="seo-hub-btn-primary">
              <SlidersHorizontal size={16} /> Try Dynamic Prompts Builder
            </Link>
            <Link to="/political-templates" className="seo-hub-btn-secondary">
              Create Political Templates Free <ArrowRight size={15} />
            </Link>
          </div>
          <div className="seo-hub-trust-pills">
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> 100% Free &amp; No Sign-Up</span>
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> Real Example Previews</span>
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> ChatGPT, Gemini &amp; Midjourney Ready</span>
          </div>
        </section>

        <section className="seo-hub-section" aria-label="Browse AI Prompts">
          <div className="seo-hub-controls">
            <label className="seo-hub-search">
              <Search size={18} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search AI prompts (e.g., Diwali poster, political birthday, bridal, video)..."
                aria-label="Search free AI prompts"
              />
            </label>
            <div className="seo-hub-chips" role="tablist" aria-label="Prompt categories">
              {PROMPT_QUICK_FILTERS.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  className={`seo-hub-chip ${filter === cat.key ? 'is-active' : ''}`}
                  onClick={() => setFilter(cat.key)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="seo-hub-section-head">
            <div>
              <h2>Browse Curated AI Prompts</h2>
              <p>Showing {filtered.length} example-backed prompt templates. Click any card to customize variables and copy.</p>
            </div>
            <Link to="/Globalsearch" className="seo-hub-btn-secondary">
              Open Full Global Search <ArrowRight size={14} />
            </Link>
          </div>

          <div className="seo-hub-grid">
            {filtered.slice(0, 36).map((item) => (
              <PromptHubCard
                key={item.id}
                prompt={item}
                badge={isPoliticalItem(item) ? 'Free Template' : 'AI Prompt'}
                ctaLabel="Open & Customize"
              />
            ))}
          </div>
        </section>

        <section className="seo-hub-faq" aria-label="Frequently Asked Questions about ImgMojo AI Prompts">
          <h2>Frequently Asked Questions About AI Prompts</h2>
          <div className="seo-hub-faq-list">
            {PROMPTS_FAQS.map((faq) => (
              <article key={faq.q} className="seo-hub-faq-item">
                <h3>{faq.q}</h3>
                <p>{faq.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="seo-hub-crosslinks" aria-label="Explore more on ImgMojo">
          <Link to="/dynamic-prompts" className="seo-hub-crosslink-card">
            <strong>Dynamic Prompts Customizer &rarr;</strong>
            <span>Use interactive variable fields (name, designation, slogan, size, flag) to build tailored AI prompts live.</span>
          </Link>
          <Link to="/political-templates" className="seo-hub-crosslink-card">
            <strong>Create Political Templates Free &rarr;</strong>
            <span>Free customizable Indian political poster templates for leader birthdays, rallies, national days, and festivals.</span>
          </Link>
          <Link to="/Globalsearch?filter=daily-viral" className="seo-hub-crosslink-card">
            <strong>Daily Viral AI Prompts &rarr;</strong>
            <span>Trending photo edits, bridal photography, cinematic portraits, and AI video creation prompts.</span>
          </Link>
        </section>
      </main>
      {footer}
    </div>
  )
}

/* ==========================================================================
   2. /dynamic-prompts — Dynamic Prompts & Live Interactive Customizer
   ========================================================================== */

const DYNAMIC_PROMPTS_FAQS = [
  {
    q: 'What are dynamic prompts on ImgMojo?',
    a: 'Dynamic prompts are interactive, variable-powered AI prompt templates. Instead of manually hunting through long paragraphs of prompt text to replace names, dates, colors, or aspect ratios, ImgMojo gives you clean form fields that dynamically rewrite the complete AI prompt in real time.',
  },
  {
    q: 'Which variables can I customize with ImgMojo dynamic prompts?',
    a: 'Depending on the template, you can dynamically change poster size/aspect ratio (4:5, 9:16, 1:1, 16:9), person or leader name, designation/title, greeting headline, slogan, dress color, wisher name, party flag, and emblem.',
  },
  {
    q: 'Are ImgMojo dynamic prompts free for ChatGPT and Google Gemini?',
    a: 'Yes. You can build, customize, and copy unlimited dynamic prompts for free on ImgMojo with zero account registration, then paste them into ChatGPT, Google Gemini, Midjourney, Claude, or Adobe Firefly.',
  },
]

const DYNAMIC_TEMPLATE_PRESETS: Record<
  string,
  {
    label: string
    headlineDefault: string
    sloganDefault: string
    styleLine: string
  }
> = {
  political: {
    label: 'Political Greeting / Campaign Poster',
    headlineDefault: 'Heartfelt Greetings & Best Wishes',
    sloganDefault: 'Serving the People with Pride and Dedication',
    styleLine:
      'Create an ultra-realistic, high-resolution Indian political greeting poster with dramatic studio rim lighting, clean typographic hierarchy, subtle festive bokeh, and clear lower-third nameplate band.',
  },
  festival: {
    label: 'Indian Festival Greeting Poster',
    headlineDefault: 'Happy Diwali & Prosperous New Year',
    sloganDefault: 'May light, peace, and happiness fill every home',
    styleLine:
      'Create a vibrant, cinematic Indian festival greeting poster with glowing diyas, warm golden-hour rim light, clean ornamental border, and sharp readable typography.',
  },
  birthday: {
    label: 'VIP / Leader Birthday Poster',
    headlineDefault: 'Happy Birthday Wishes',
    sloganDefault: 'Wishing you good health, happiness, and continued success',
    styleLine:
      'Create a premium celebratory birthday greeting poster featuring a crisp studio portrait composition, rich royal gradient backdrop, golden light flares, and clean magazine-grade headline layout.',
  },
  portrait: {
    label: 'Cinematic AI Portrait Prompt',
    headlineDefault: 'Editorial Golden Hour Portrait',
    sloganDefault: 'Natural daylight depth-of-field photography',
    styleLine:
      'Generate a photorealistic 85mm editorial portrait preserving exact facial likeness from the uploaded reference photo, natural skin texture, shallow depth of field, and balanced cinematic color grading.',
  },
}

export function DynamicPromptsLandingPage({ prompts, header, footer }: SeoLandingProps) {
  const location = useLocation()
  const initialEvent = useMemo(() => new URLSearchParams(location.search).get('event')?.trim() ?? '', [location.search])
  const initialDate = useMemo(() => new URLSearchParams(location.search).get('date')?.trim() ?? '', [location.search])

  const [presetKey, setPresetKey] = useState<string>(() => (initialEvent ? 'festival' : 'political'))
  const [aspectRatio, setAspectRatio] = useState('4:5 Portrait (Instagram / Facebook Feed)')
  const [personName, setPersonName] = useState('Shri Rajesh Kumar')
  const [designation, setDesignation] = useState('Youth Wing Leader')
  const [headline, setHeadline] = useState(() =>
    initialEvent ? `Happy ${initialEvent}` : DYNAMIC_TEMPLATE_PRESETS.political.headlineDefault
  )
  const [slogan, setSlogan] = useState(() =>
    initialEvent
      ? initialDate
        ? `Warm wishes on ${initialEvent} (${initialDate})`
        : `Warm greetings & best wishes on ${initialEvent}`
      : DYNAMIC_TEMPLATE_PRESETS.political.sloganDefault
  )
  const [colorTheme, setColorTheme] = useState('Saffron, White & Royal Navy')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!initialEvent) return
    setPresetKey('festival')
    setHeadline(`Happy ${initialEvent}`)
    setSlogan(
      initialDate
        ? `Warm wishes on ${initialEvent} (${initialDate})`
        : `Warm greetings & best wishes on ${initialEvent}`
    )
  }, [initialEvent, initialDate])

  const visiblePrompts = useMemo(() => deduplicateVisiblePrompts(prompts), [prompts])
  const dynamicTemplates = useMemo(() => {
    const political = visiblePrompts.filter(isPoliticalItem)
    const rest = visiblePrompts.filter((p) => !isPoliticalItem(p))
    return [...political.slice(0, 16), ...rest.slice(0, 12)]
  }, [visiblePrompts])

  const preset = DYNAMIC_TEMPLATE_PRESETS[presetKey] || DYNAMIC_TEMPLATE_PRESETS.political

  const liveDynamicPrompt = useMemo(() => {
    const lines = [
      preset.styleLine,
      `Use the uploaded front-facing reference photo and preserve the person's exact facial likeness, natural expression, and skin tone.`,
      `Aspect Ratio & Poster Size: ${aspectRatio}.`,
      `Primary Color Theme & Attire Palette: ${colorTheme}.`,
      `Main Headline Text (bold, legible, properly spelled): "${headline.trim() || preset.headlineDefault}".`,
      `Featured Name on Poster: "${personName.trim() || 'Your Name'}"${designation.trim() ? ` — ${designation.trim()}` : ''}.`,
      slogan.trim() ? `Sub-headline / Slogan: "${slogan.trim()}".` : '',
      `Keep safe margins around all edges so text and faces are never cropped on WhatsApp Status or Instagram. Ultra-sharp, print-ready lighting, zero gibberish text.`,
    ].filter(Boolean)
    return lines.join('\n')
  }, [preset, aspectRatio, colorTheme, headline, personName, designation, slogan])

  const handlePresetChange = (nextKey: string) => {
    setPresetKey(nextKey)
    const next = DYNAMIC_TEMPLATE_PRESETS[nextKey]
    if (next) {
      setHeadline(next.headlineDefault)
      setSlogan(next.sloganDefault)
    }
  }

  const copyPrompt = () => {
    if (!navigator.clipboard?.writeText) return
    void navigator.clipboard.writeText(liveDynamicPrompt).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    })
  }

  const pageSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          '@id': `${BASE_URL}/dynamic-prompts#webapp`,
          name: 'ImgMojo Dynamic Prompts Builder & Customizer',
          url: `${BASE_URL}/dynamic-prompts`,
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Any (Web Browser)',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          description:
            'Interactive dynamic prompts customizer for AI posters, political templates, festival greetings, and portraits. Fill variables live and copy ready prompts for ChatGPT, Google Gemini, and Midjourney.',
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Dynamic Prompts', item: `${BASE_URL}/dynamic-prompts` },
          ],
        },
        {
          '@type': 'HowTo',
          name: 'How to Build & Customize Dynamic Prompts Free on ImgMojo',
          step: [
            {
              '@type': 'HowToStep',
              position: 1,
              name: 'Select a dynamic prompt template',
              text: 'Choose a visual poster, political greeting, festival, or portrait prompt template from ImgMojo.',
            },
            {
              '@type': 'HowToStep',
              position: 2,
              name: 'Edit live dynamic variables',
              text: 'Type your name, designation, headline, slogan, color palette, aspect ratio, or party emblem—the prompt updates automatically.',
            },
            {
              '@type': 'HowToStep',
              position: 3,
              name: 'Copy and generate in ChatGPT or Gemini',
              text: 'Click Copy Dynamic Prompt, paste into ChatGPT, Google Gemini, or Midjourney, attach your reference photo, and generate.',
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: DYNAMIC_PROMPTS_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        },
      ],
    }),
    []
  )

  return (
    <div className="detail-shell">
      <SeoHead pageKey="dynamic-prompts" schema={pageSchema} />
      {header}
      <main className="seo-hub-main">
        <nav className="seo-hub-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Dynamic Prompts</span>
        </nav>

        <section className="seo-hub-hero is-dynamic">
          <span className="seo-hub-kicker">
            <SlidersHorizontal size={13} /> INTERACTIVE DYNAMIC PROMPTS
          </span>
          <h1>Dynamic Prompts – Customize AI Prompts Live with Interactive Variables</h1>
          <p className="seo-hub-lead">
            Stop manually editing walls of prompt text. ImgMojo&apos;s free <strong>Dynamic Prompts</strong> engine lets you swap in names, designations, slogans, greeting headlines, dress colors, poster sizes (4:5, 9:16, 1:1), and party flags in real time—ready to copy into ChatGPT, Google Gemini, and Midjourney.
          </p>
          <div className="seo-hub-cta-row">
            <a href="#live-dynamic-builder" className="seo-hub-btn-primary">
              <Sparkles size={16} /> Try Live Dynamic Prompt Builder
            </a>
            <Link to="/political-templates" className="seo-hub-btn-secondary">
              Free Political Templates <ArrowRight size={15} />
            </Link>
          </div>
          <div className="seo-hub-trust-pills">
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> Real-Time Variable Injection</span>
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> 4:5, 9:16, 1:1 &amp; 16:9 Presets</span>
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> Free Forever · Zero Sign-Up</span>
          </div>
        </section>

        {/* Live Interactive Dynamic Prompt Builder */}
        <section className="dp-builder" id="live-dynamic-builder" aria-label="Interactive Dynamic Prompt Builder">
          <div className="dp-builder-head">
            <div>
              <h2>Live Dynamic Prompt Customizer</h2>
              <p>Change any variable below and watch your AI prompt update dynamically in real time.</p>
            </div>
            <Link to="/prompts" className="seo-hub-btn-secondary">
              Browse All Prompt Templates <ArrowRight size={14} />
            </Link>
          </div>

          <div className="dp-builder-form">
            <div className="dp-field is-full">
              <label htmlFor="dp-preset">Template Style</label>
              <select
                id="dp-preset"
                value={presetKey}
                onChange={(e) => handlePresetChange(e.target.value)}
              >
                {Object.entries(DYNAMIC_TEMPLATE_PRESETS).map(([key, item]) => (
                  <option key={key} value={key}>{item.label}</option>
                ))}
              </select>
            </div>

            <div className="dp-field">
              <label htmlFor="dp-name">Person / Leader Name</label>
              <input
                id="dp-name"
                type="text"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="e.g. Shri Rajesh Kumar"
              />
            </div>

            <div className="dp-field">
              <label htmlFor="dp-designation">Designation / Title</label>
              <input
                id="dp-designation"
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Ward Councillor / Youth Leader"
              />
            </div>

            <div className="dp-field is-full">
              <label htmlFor="dp-headline">Greeting Headline</label>
              <input
                id="dp-headline"
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Happy Birthday Wishes / Happy Diwali"
              />
            </div>

            <div className="dp-field is-full">
              <label htmlFor="dp-slogan">Slogan / Sub-line</label>
              <input
                id="dp-slogan"
                type="text"
                value={slogan}
                onChange={(e) => setSlogan(e.target.value)}
                placeholder="Short 5-8 word message for sharper AI text"
              />
            </div>

            <div className="dp-field">
              <label htmlFor="dp-size">Poster Size / Aspect Ratio</label>
              <select
                id="dp-size"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
              >
                <option value="4:5 Portrait (Instagram / Facebook Feed)">4:5 Portrait (Feed)</option>
                <option value="9:16 Vertical (WhatsApp Status / Reels / Stories)">9:16 Vertical (Status/Reels)</option>
                <option value="1:1 Square (Social Post / Card)">1:1 Square</option>
                <option value="16:9 Landscape (Banner / YouTube Thumbnail)">16:9 Landscape Banner</option>
              </select>
            </div>

            <div className="dp-field">
              <label htmlFor="dp-theme">Color Theme / Attire Palette</label>
              <input
                id="dp-theme"
                type="text"
                value={colorTheme}
                onChange={(e) => setColorTheme(e.target.value)}
                placeholder="e.g. Saffron, White & Royal Navy"
              />
            </div>
          </div>

          <div className="dp-output-card">
            <div className="dp-output-label">
              <span>Live Assembled Dynamic Prompt</span>
              <span>Ready to Paste</span>
            </div>
            <p className="dp-output-text">{liveDynamicPrompt}</p>
            <div className="dp-output-actions">
              <button type="button" className="seo-hub-btn-primary" onClick={copyPrompt}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Dynamic Prompt Copied!' : 'Copy Dynamic Prompt'}
              </button>
              <a
                href="https://chatgpt.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="seo-hub-btn-secondary"
              >
                Open ChatGPT <ExternalLink size={14} />
              </a>
              <a
                href="https://gemini.google.com/app"
                target="_blank"
                rel="noopener noreferrer"
                className="seo-hub-btn-secondary"
              >
                Open Gemini <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </section>

        <section className="seo-hub-steps" aria-label="How Dynamic Prompts Work">
          <article className="seo-hub-step-card">
            <span className="seo-hub-step-num">1</span>
            <h3>Pick a Visual Example</h3>
            <p>Start from any ImgMojo template where you can already see the lighting, framing, and text layout before customizing.</p>
          </article>
          <article className="seo-hub-step-card">
            <span className="seo-hub-step-num">2</span>
            <h3>Customize Dynamic Fields</h3>
            <p>Fill interactive inputs for poster size, leader or person name, designation, greeting headline, party flag, and emblem.</p>
          </article>
          <article className="seo-hub-step-card">
            <span className="seo-hub-step-num">3</span>
            <h3>Generate Anywhere Free</h3>
            <p>Copy your dynamically rewritten prompt and run it in ChatGPT, Google Gemini, Midjourney, or any AI image generator.</p>
          </article>
        </section>

        <section className="seo-hub-section" aria-label="Customizable Dynamic Prompt Templates">
          <div className="seo-hub-section-head">
            <div>
              <h2>Popular Dynamic Prompt Templates</h2>
              <p>Open any template below to customize its dynamic variables, poster size, and emblems live.</p>
            </div>
            <Link to="/Globalsearch" className="seo-hub-btn-secondary">
              Search All Templates <ArrowRight size={14} />
            </Link>
          </div>
          <div className="seo-hub-grid">
            {dynamicTemplates.slice(0, 24).map((item) => (
              <PromptHubCard
                key={item.id}
                prompt={item}
                badge="Dynamic Prompt"
                ctaLabel="Customize Variables"
              />
            ))}
          </div>
        </section>

        <section className="seo-hub-faq" aria-label="Dynamic Prompts FAQ">
          <h2>Frequently Asked Questions About Dynamic Prompts</h2>
          <div className="seo-hub-faq-list">
            {DYNAMIC_PROMPTS_FAQS.map((faq) => (
              <article key={faq.q} className="seo-hub-faq-item">
                <h3>{faq.q}</h3>
                <p>{faq.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="seo-hub-crosslinks" aria-label="Related ImgMojo Hubs">
          <Link to="/prompts" className="seo-hub-crosslink-card">
            <strong>Free AI Prompts Library &rarr;</strong>
            <span>Browse all poster, portrait, bridal, festival, and AI video prompts with real example previews.</span>
          </Link>
          <Link to="/political-templates" className="seo-hub-crosslink-card">
            <strong>Create Political Templates Free &rarr;</strong>
            <span>Ready-made Indian political poster templates with customizable party flags, logos, and leader nameplates.</span>
          </Link>
          <Link to="/Globalsearch?q=festival" className="seo-hub-crosslink-card">
            <strong>Festival Greeting Prompts &rarr;</strong>
            <span>Diwali, Holi, Chhath Puja, Kartik Purnima, Tulsi Pujan, Navratri, and Christmas &amp; New Year posters.</span>
          </Link>
        </section>
      </main>
      {footer}
    </div>
  )
}

/* ==========================================================================
   3. /political-templates — Create Political Templates Free
   ========================================================================== */

const POLITICAL_FAQS = [
  {
    q: 'How can I create political templates free on ImgMojo?',
    a: 'Choose any political poster template on ImgMojo, customize the dynamic fields—poster size (4:5, 9:16, 1:1), party flag, party emblem/logo, leader name, designation, greeting headline, and slogan—then copy the tailored prompt into ChatGPT or Google Gemini with your photo to generate your HD poster free.',
  },
  {
    q: 'What types of free political templates are available?',
    a: 'ImgMojo includes free political templates for leader birthday wishes, election campaigns, rallies, Indian festivals (Diwali, Holi, Chhath Puja, Tulsi Pujan Diwas, Kartik Purnima, Navratri, Christmas & New Year), and national days (Independence Day, Republic Day, Armed Forces Flag Day).',
  },
  {
    q: 'Can I customize party flags, party logos, and regional languages like Hindi or Odia?',
    a: 'Yes. Supported political templates include built-in selectors for party flags, color palettes, emblems, and dynamic text fields that support English, Hindi, Odia, Marathi, and other regional scripts.',
  },
  {
    q: 'Is there any watermark or sign-up required to create political templates?',
    a: 'No. Browsing political templates, customizing dynamic prompt fields, and copying your personalized prompt is 100% free with zero sign-up or paywalls.',
  },
]

export function PoliticalTemplatesLandingPage({ prompts, header, footer }: SeoLandingProps) {
  const [activeCat, setActiveCat] = useState<string>('all')
  const [query, setQuery] = useState('')

  const visiblePolitical = useMemo(
    () => deduplicateVisiblePrompts(prompts).filter(isPoliticalItem),
    [prompts]
  )

  const politicalCategories = useMemo(
    () => collectPoliticalCategories(visiblePolitical),
    [visiblePolitical]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return visiblePolitical.filter((p) => {
      if (activeCat !== 'all') {
        const cat = classifyPoliticalPoster(p)
        if (cat.key !== activeCat) return false
      }
      if (!q) return true
      const hay = `${p.title} ${p.description} ${p.category} ${promptTags(p).join(' ')}`.toLowerCase()
      return hay.includes(q)
    })
  }, [visiblePolitical, activeCat, query])

  const pageSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${BASE_URL}/political-templates#webpage`,
          url: `${BASE_URL}/political-templates`,
          name: 'Create Political Templates Free – Political Poster Maker & Prompts | ImgMojo',
          description:
            'Create political templates free online on ImgMojo. Customize Indian political poster templates for birthdays, rallies, national events, and festivals with party flags, emblems, names, and slogans.',
          isPartOf: { '@id': `${BASE_URL}/#website` },
        },
        {
          '@type': 'WebApplication',
          name: 'ImgMojo Free Political Poster Templates & Prompt Customizer',
          url: `${BASE_URL}/political-templates`,
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Any (Web Browser)',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Create Political Templates Free',
              item: `${BASE_URL}/political-templates`,
            },
          ],
        },
        {
          '@type': 'ItemList',
          name: 'Free Political Poster Templates on ImgMojo',
          numberOfItems: Math.min(filtered.length, 20),
          itemListElement: filtered.slice(0, 20).map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: item.title,
            url: `${BASE_URL}${promptHref(item)}`,
          })),
        },
        {
          '@type': 'FAQPage',
          mainEntity: POLITICAL_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        },
      ],
    }),
    [filtered]
  )

  return (
    <div className="detail-shell">
      <SeoHead pageKey="political-templates" schema={pageSchema} />
      {header}
      <main className="seo-hub-main">
        <nav className="seo-hub-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Create Political Templates Free</span>
        </nav>

        <section className="seo-hub-hero is-political">
          <span className="seo-hub-kicker">
            <ShieldCheck size={13} /> FREE POLITICAL POSTER TEMPLATES
          </span>
          <h1>Create Political Templates Free – Customizable Political Poster Maker &amp; Prompts</h1>
          <p className="seo-hub-lead">
            Design professional Indian political posters in seconds—completely free with zero sign-up. Pick from {visiblePolitical.length > 0 ? `${visiblePolitical.length}+` : 'ready-made'} customizable political templates for leader birthdays, rallies, national days, and Indian festivals, personalize the party flag, emblem, name, designation, and aspect ratio, and generate in ChatGPT or Google Gemini.
          </p>
          <div className="seo-hub-cta-row">
            <a href="#political-template-gallery" className="seo-hub-btn-primary">
              Browse Free Political Templates <ArrowRight size={15} />
            </a>
            <Link to="/dynamic-prompts" className="seo-hub-btn-secondary">
              <SlidersHorizontal size={15} /> Open Dynamic Prompt Builder
            </Link>
          </div>
          <div className="seo-hub-trust-pills">
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> Free Political Templates</span>
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> Custom Party Flag &amp; Emblem</span>
            <span className="seo-hub-trust-pill"><CheckCircle2 size={14} /> WhatsApp 9:16 &amp; Feed 4:5 Ready</span>
          </div>
        </section>

        <section className="seo-hub-steps" aria-label="How to create political templates free in 3 steps">
          <article className="seo-hub-step-card">
            <span className="seo-hub-step-num">1</span>
            <h3>Pick a Free Political Template</h3>
            <p>Browse birthdays, festival wishes, national days, or campaign banners by their real finished poster previews.</p>
          </article>
          <article className="seo-hub-step-card">
            <span className="seo-hub-step-num">2</span>
            <h3>Customize Flag, Emblem &amp; Name</h3>
            <p>Select poster size (4:5, 9:16, 1:1), party flag, emblem position, leader name, designation, slogan, and greeting text.</p>
          </article>
          <article className="seo-hub-step-card">
            <span className="seo-hub-step-num">3</span>
            <h3>Generate HD Poster Free</h3>
            <p>Copy your customized prompt into ChatGPT or Google Gemini, attach a clear front-facing photo, and download your poster.</p>
          </article>
        </section>

        <section className="seo-hub-section" id="political-template-gallery" aria-label="Political Template Gallery">
          <div className="seo-hub-controls">
            <label className="seo-hub-search">
              <Search size={18} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search political templates (e.g., birthday, Diwali, Tulsi Pujan, Republic Day)..."
                aria-label="Search free political templates"
              />
            </label>
            <div className="seo-hub-chips" role="tablist" aria-label="Political poster occasions">
              <button
                type="button"
                className={`seo-hub-chip ${activeCat === 'all' ? 'is-active' : ''}`}
                onClick={() => setActiveCat('all')}
              >
                All Political ({visiblePolitical.length})
              </button>
              {politicalCategories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  className={`seo-hub-chip ${activeCat === cat.key ? 'is-active' : ''}`}
                  onClick={() => setActiveCat(cat.key)}
                >
                  {cat.label} ({cat.count})
                </button>
              ))}
            </div>
          </div>

          <div className="seo-hub-section-head">
            <div>
              <h2>Free Political Poster Templates</h2>
              <p>Showing {filtered.length} customizable political templates. Click any poster to personalize variables free.</p>
            </div>
            <Link to="/Globalsearch?filter=political" className="seo-hub-btn-secondary">
              Filter in Global Search <ArrowRight size={14} />
            </Link>
          </div>

          <div className="seo-hub-grid">
            {filtered.slice(0, 36).map((item) => (
              <PromptHubCard
                key={item.id}
                prompt={item}
                badge={classifyPoliticalPoster(item).label}
                ctaLabel="Customize Template Free"
              />
            ))}
          </div>
        </section>

        <section className="seo-hub-faq" aria-label="Free Political Templates FAQ">
          <h2>Frequently Asked Questions About Creating Political Templates Free</h2>
          <div className="seo-hub-faq-list">
            {POLITICAL_FAQS.map((faq) => (
              <article key={faq.q} className="seo-hub-faq-item">
                <h3>{faq.q}</h3>
                <p>{faq.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="seo-hub-crosslinks" aria-label="Explore more ImgMojo tools">
          <Link to="/dynamic-prompts" className="seo-hub-crosslink-card">
            <strong>Dynamic Prompts Builder &rarr;</strong>
            <span>Build custom AI prompts live with interactive variables for names, slogans, colors, and sizes.</span>
          </Link>
          <Link to="/prompts" className="seo-hub-crosslink-card">
            <strong>Free AI Prompts Library &rarr;</strong>
            <span>Explore all viral AI photo prompts, festival posters, birthday wishes, bridal portraits, and video prompts.</span>
          </Link>
          <Link to="/Globalsearch?filter=political:birthday" className="seo-hub-crosslink-card">
            <strong>Political Birthday Poster Templates &rarr;</strong>
            <span>Jump straight to leader birthday celebration and tribute poster templates.</span>
          </Link>
        </section>
      </main>
      {footer}
    </div>
  )
}
