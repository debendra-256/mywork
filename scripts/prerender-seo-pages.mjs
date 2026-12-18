import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const ROOT_DIR = path.resolve(__dirname, '..')
const DIST_DIR = path.join(ROOT_DIR, 'dist')
const BASE_URL = 'https://www.imgmojo.com'

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function decodeXmlEntities(str = '') {
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
}

function loadPromptsFromSitemap() {
  const sitemapPath = path.join(ROOT_DIR, 'public', 'sitemap.xml')
  if (!fs.existsSync(sitemapPath)) return []
  const xml = fs.readFileSync(sitemapPath, 'utf8')
  const entries = []
  const regex = /<url>([\s\S]*?)<\/url>/g
  let match
  while ((match = regex.exec(xml)) !== null) {
    const block = match[1]
    const locMatch = block.match(/<loc>(.*?)<\/loc>/)
    if (!locMatch) continue
    const url = decodeXmlEntities(locMatch[1]).trim()
    if (!url.includes('/prompt/')) continue
    const slugMatch = url.match(/\/prompt\/([^/?#]+)$/)
    if (!slugMatch) continue
    const slug = slugMatch[1]
    const titleMatch = block.match(/<image:title>([\s\S]*?)<\/image:title>/)
    const imageMatch = block.match(/<image:loc>([\s\S]*?)<\/image:loc>/)
    const fallbackTitle = slug
      .replace(/\.html$/i, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
    const title = decodeXmlEntities(titleMatch ? titleMatch[1] : fallbackTitle)
      .replace(/\s+/g, ' ')
      .trim()
    const image = imageMatch ? decodeXmlEntities(imageMatch[1]).trim() : undefined
    entries.push({
      slug,
      url,
      href: `/prompt/${slug}`,
      title: title || fallbackTitle,
      image,
    })
  }
  return entries
}

function filterPoliticalEntries(entries) {
  return entries.filter((item) =>
    /\b(politic|birthday|tulsi|diwali|chhath|kartik|armed\s*force|republic|independence|christmas|new\s*year|leader|campaign|rally|lakshmi|ambedkar|gandhi)\b/i.test(
      `${item.title} ${item.slug}`
    )
  )
}

function renderStaticShell({ h1, lead, highlights, steps, promptListHeading, promptEntries, faqs }) {
  const highlightsHtml = highlights
    .map(
      (card) => `
          <article style="border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px; background: #ffffff;">
            <h2 style="font-size: 19px; margin: 0 0 8px;">${escapeHtml(card.title)}</h2>
            <p style="margin: 0 0 10px; color: #475569;">${escapeHtml(card.body)}</p>
            <a href="${escapeHtml(card.href)}" style="color: #4338ca; font-weight: 600;">${escapeHtml(card.cta)} &rarr;</a>
          </article>`
    )
    .join('')

  const stepsHtml = steps
    .map(
      (step) =>
        `<li><strong>${escapeHtml(step.title)}:</strong> ${escapeHtml(step.body)}</li>`
    )
    .join('\n            ')

  const linksHtml = promptEntries
    .slice(0, 24)
    .map(
      (p) =>
        `<li><a href="${escapeHtml(p.href)}" style="color: #4338ca; text-decoration: none; font-weight: 600;">${escapeHtml(p.title)}</a></li>`
    )
    .join('\n            ')

  const faqsHtml = faqs
    .map(
      (f) => `
          <article style="border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; background: #f8fafc;">
            <h3 style="font-size: 17px; margin: 0 0 6px; color: #0f172a;">${escapeHtml(f.q)}</h3>
            <p style="margin: 0; color: #475569;">${escapeHtml(f.a)}</p>
          </article>`
    )
    .join('')

  return `
      <header style="max-width: 1180px; margin: 0 auto; padding: 24px 16px; font-family: Inter, system-ui, -apple-system, sans-serif;">
        <nav aria-label="Main Navigation" style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; gap: 16px; flex-wrap: wrap;">
          <a href="/" style="font-size: 24px; font-weight: 800; color: #4338ca; text-decoration: none;">ImgMojo</a>
          <div style="display: flex; gap: 16px; flex-wrap: wrap;">
            <a href="/" style="color: #334155; text-decoration: none; font-size: 14px; font-weight: 600;">Home</a>
            <a href="/prompts" style="color: #334155; text-decoration: none; font-size: 14px; font-weight: 600;">AI Prompts</a>
            <a href="/dynamic-prompts" style="color: #334155; text-decoration: none; font-size: 14px; font-weight: 600;">Dynamic Prompts</a>
            <a href="/political-templates" style="color: #334155; text-decoration: none; font-size: 14px; font-weight: 600;">Free Political Templates</a>
            <a href="/cricket-scorecard" style="color: #334155; text-decoration: none; font-size: 14px; font-weight: 600;">Cricket Scorecard Generator</a>
            <a href="/Globalsearch" style="color: #334155; text-decoration: none; font-size: 14px; font-weight: 600;">Search Library</a>
            <a href="/about" style="color: #334155; text-decoration: none; font-size: 14px; font-weight: 600;">About Us</a>
            <a href="/contact" style="color: #334155; text-decoration: none; font-size: 14px; font-weight: 600;">Contact Us</a>
          </div>
        </nav>
      </header>

      <main style="max-width: 1180px; margin: 0 auto; padding: 32px 16px; font-family: Inter, system-ui, -apple-system, sans-serif; line-height: 1.7; color: #1e293b;">
        <section style="margin-bottom: 32px;">
          <h1 style="font-size: 34px; font-weight: 800; color: #0f172a; margin-bottom: 12px;">${escapeHtml(h1)}</h1>
          <p style="font-size: 17px; color: #475569; max-width: 860px; margin: 0;">${escapeHtml(lead)}</p>
        </section>

        <section style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; margin-bottom: 32px;">${highlightsHtml}
        </section>

        <section style="border: 1px solid #e2e8f0; border-radius: 14px; padding: 22px; background: #f8fafc; margin-bottom: 32px;">
          <h2 style="font-size: 22px; margin: 0 0 12px;">How It Works in 3 Steps</h2>
          <ol style="margin: 0; padding-left: 20px; color: #334155;">
            ${stepsHtml}
          </ol>
        </section>

        ${
          linksHtml
            ? `<section style="margin-bottom: 32px;">
          <h2 style="font-size: 22px; margin: 0 0 12px;">${escapeHtml(promptListHeading)}</h2>
          <ul style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px 20px; padding-left: 18px; margin: 0;">
            ${linksHtml}
          </ul>
        </section>`
            : ''
        }

        <section style="margin-bottom: 24px;">
          <h2 style="font-size: 22px; margin: 0 0 14px;">Frequently Asked Questions</h2>
          <div style="display: grid; gap: 12px;">${faqsHtml}
          </div>
        </section>
      </main>

      <footer style="max-width: 1180px; margin: 0 auto; padding: 32px 16px; border-top: 1px solid #e2e8f0; font-family: Inter, system-ui, sans-serif; font-size: 14px; color: #64748b;">
        <div style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px; align-items: center;">
          <p style="margin: 0;">&copy; 2026 ImgMojo – Free AI Prompts, Dynamic Prompts &amp; Political Poster Templates.</p>
          <div style="display: flex; gap: 16px; flex-wrap: wrap;">
            <a href="/prompts" style="color: #64748b; text-decoration: none;">AI Prompts</a>
            <a href="/dynamic-prompts" style="color: #64748b; text-decoration: none;">Dynamic Prompts</a>
            <a href="/political-templates" style="color: #64748b; text-decoration: none;">Political Templates</a>
            <a href="/about" style="color: #64748b; text-decoration: none;">About Us</a>
            <a href="/privacy" style="color: #64748b; text-decoration: none;">Privacy Policy</a>
            <a href="/contact" style="color: #64748b; text-decoration: none;">Contact Us</a>
            <a href="/llms.txt" style="color: #64748b; text-decoration: none;">LLMs.txt</a>
          </div>
        </div>
      </footer>
`
}

function buildPrerenderedHtml(baseHtml, page) {
  let html = baseHtml

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`)
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(page.description)}" />`
  )
  html = html.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="keywords" content="${escapeHtml(page.keywords)}" />`
  )
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(page.canonical)}" />`
  )
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(page.canonical)}" />`
  )
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(page.title)}" />`
  )
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(page.description)}" />`
  )
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image:alt" content="${escapeHtml(page.title)}" />`
  )
  html = html.replace(
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:url" content="${escapeHtml(page.canonical)}" />`
  )
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`
  )
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`
  )
  if (page.ogType) {
    html = html.replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${escapeHtml(page.ogType)}" />`
    )
  }
  if (page.ogImage) {
    html = html.replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtml(page.ogImage)}" />`
    )
    html = html.replace(
      /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:secure_url" content="${escapeHtml(page.ogImage)}" />`
    )
    html = html.replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtml(page.ogImage)}" />`
    )
  }

  const schemaJson = JSON.stringify(page.schema, null, 2).replace(/<\/script/gi, '<\\/script')
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${schemaJson}\n    </script>`
  )

  const rootMarker = '<div id="root">'
  const startIdx = html.indexOf(rootMarker)
  const bodyEndIdx = html.indexOf('</body>', startIdx)
  if (startIdx === -1 || bodyEndIdx === -1) {
    throw new Error('Could not locate <div id="root">...</body> in dist/index.html')
  }
  const closeRootIdx = html.lastIndexOf('</div>', bodyEndIdx)
  if (closeRootIdx === -1 || closeRootIdx <= startIdx) {
    throw new Error('Could not locate closing </div> for #root in dist/index.html')
  }
  html =
    html.slice(0, startIdx + rootMarker.length) +
    page.bodyHtml +
    '    ' +
    html.slice(closeRootIdx)

  return html
}

export function prerenderSeoPages() {
  const distIndexPath = path.join(DIST_DIR, 'index.html')
  if (!fs.existsSync(distIndexPath)) {
    throw new Error(`dist/index.html not found at ${distIndexPath}. Run vite build first.`)
  }

  const baseHtml = fs.readFileSync(distIndexPath, 'utf8')
  const allPrompts = loadPromptsFromSitemap()
  const politicalPrompts = filterPoliticalEntries(allPrompts)
  const guruBlessingsEntry = allPrompts.find(
    (entry) => entry.slug.replace(/\.html$/i, '').toLowerCase() === 'guru-blessings-premanand-maharaj-ji'
  )
  const guruBlessingsOgImage = guruBlessingsEntry?.image
    ? guruBlessingsEntry.image.replace(/\/s\d+(?:-[a-z0-9-]+)?\//i, '/s1200/')
    : undefined
  const outDir = path.join(DIST_DIR, '_seo')
  fs.mkdirSync(outDir, { recursive: true })

  const pages = [
    {
      filename: 'prompts.html',
      canonical: `${BASE_URL}/prompts`,
      title: 'Free AI Prompts Library – Poster, Photo & Video Prompts | ImgMojo',
      description:
        'Explore free AI prompts with real example outputs on ImgMojo. Copy ready-to-use and dynamic prompts for posters, portraits, festivals, political greetings, and AI videos in ChatGPT, Google Gemini, and Midjourney.',
      keywords:
        'Prompt Library, AI prompts, free AI prompts, AI prompt library, image prompts, poster prompts, World Tour travel photo prompt, WhatsApp sticker AI prompt, passport style photo prompt for Gemini, 1980s retro photo prompts for Gemini, ChatGPT image prompts, Gemini photo prompts, Midjourney prompts, AI video prompts, ImgMojo prompts',
      h1: 'Free AI Prompts for Posters, Portraits, Political Greetings & Videos',
      lead: 'Explore curated, example-backed AI prompts ready for ChatGPT, Google Gemini, Google Flow, Midjourney, and Adobe Firefly. Every prompt previews its finished output and includes live variable customization—100% free with zero sign-up.',
      promptListHeading: 'Featured Free AI Prompt Templates',
      promptEntries: allPrompts,
      highlights: [
        {
          title: 'Dynamic Prompts Customizer',
          body: 'Swap in names, designations, slogans, colors, and aspect ratios live before copying your AI prompt.',
          href: '/dynamic-prompts',
          cta: 'Try Dynamic Prompts',
        },
        {
          title: 'Create Political Templates Free',
          body: 'Free Indian political poster templates for leader birthdays, rallies, national days, and festival greetings.',
          href: '/political-templates',
          cta: 'Browse Political Templates',
        },
        {
          title: 'Daily Viral Prompts',
          body: 'Trending cinematic portraits, bridal photography, festival posters, and AI video prompts.',
          href: '/Globalsearch?filter=daily-viral',
          cta: 'Explore Daily Viral Prompts',
        },
      ],
      steps: [
        { title: 'Pick a Prompt Preview', body: 'Choose an AI prompt by its real example image output.' },
        { title: 'Customize Dynamic Details', body: 'Adjust poster size, names, greetings, slogans, or theme colors live.' },
        { title: 'Copy & Generate Free', body: 'Paste into ChatGPT, Google Gemini, Midjourney, or Adobe Firefly.' },
      ],
      faqs: [
        {
          q: 'Are all AI prompts on ImgMojo free to copy and use?',
          a: 'Yes. Every AI prompt on ImgMojo is 100% free to browse, customize, and copy with zero account registration or paywalls.',
        },
        {
          q: 'Which AI tools work with ImgMojo prompts?',
          a: 'ImgMojo prompts work cleanly in ChatGPT (GPT Image), Google Gemini, Google Flow, Midjourney, Claude, Microsoft Copilot, Perplexity, Adobe Firefly, and Ideogram.',
        },
        {
          q: 'How is ImgMojo different from PromptHero or PromptBase?',
          a: 'Unlike paid marketplaces or static text lists, ImgMojo is 100% free and pairs real example images with live dynamic prompt fields so you customize names, slogans, sizes, and flags before copying.',
        },
      ],
    },
    {
      filename: 'dynamic-prompts.html',
      canonical: `${BASE_URL}/dynamic-prompts`,
      title: 'Dynamic Prompts – Interactive AI Prompt Customizer Free | ImgMojo',
      description:
        'Build and customize dynamic prompts free on ImgMojo. Fill live variables—name, designation, slogan, greeting, dress color, poster size (4:5, 9:16, 1:1), party flag & emblem—and copy ready AI prompts for ChatGPT, Gemini & Midjourney.',
      keywords:
        'dynamic prompts, dynamic AI prompts, interactive prompt generator, customizable AI prompts, variable prompt templates, dropdown dynamic prompts, dynamic poster prompts, dynamic prompt builder free, World Tour dynamic travel prompt, dynamic WhatsApp sticker generator, ChatGPT dynamic prompts, Gemini dynamic prompts, ImgMojo',
      h1: 'Dynamic Prompts – Customize AI Prompts Live with Interactive Variables',
      lead: 'Stop manually editing walls of prompt text. ImgMojo dynamic prompts let you customize names, designations, slogans, greeting headlines, dress colors, poster sizes (4:5, 9:16, 1:1), party flags, and emblems in real time—free with zero sign-up.',
      promptListHeading: 'Popular Dynamic Prompt Templates on ImgMojo',
      promptEntries: politicalPrompts.length > 0 ? politicalPrompts : allPrompts,
      highlights: [
        {
          title: 'Live Variable Injection',
          body: 'Edit person/leader name, designation, greeting headline, slogan, and color palette while the prompt updates automatically.',
          href: '/dynamic-prompts',
          cta: 'Open Live Dynamic Builder',
        },
        {
          title: 'Aspect Ratio Presets',
          body: 'Switch seamlessly between 4:5 Feed, 9:16 WhatsApp Status / Reels, 1:1 Square, and 16:9 Banner sizes.',
          href: '/prompts',
          cta: 'Explore All AI Prompts',
        },
        {
          title: 'Political Flag & Emblem Controls',
          body: 'Personalize political greeting and campaign posters with selectable party flags and emblems for free.',
          href: '/political-templates',
          cta: 'Create Political Templates Free',
        },
      ],
      steps: [
        { title: 'Select a Dynamic Template', body: 'Open a poster, political greeting, festival, or portrait prompt.' },
        { title: 'Fill Interactive Variables', body: 'Enter name, designation, slogan, greeting line, size, and theme colors.' },
        { title: 'Copy & Run in AI', body: 'Paste your tailored dynamic prompt into ChatGPT, Google Gemini, or Midjourney.' },
      ],
      faqs: [
        {
          q: 'What are dynamic prompts on ImgMojo?',
          a: 'Dynamic prompts are interactive, variable-powered AI prompt templates that automatically rewrite complete AI prompts as you type names, slogans, dates, colors, or aspect ratios.',
        },
        {
          q: 'Which variables can I customize with ImgMojo dynamic prompts?',
          a: 'Poster size/aspect ratio (4:5, 9:16, 1:1, 16:9), person or leader name, designation, greeting headline, slogan, dress color, wisher name, party flag, and emblem.',
        },
        {
          q: 'Are ImgMojo dynamic prompts free for ChatGPT and Google Gemini?',
          a: 'Yes. Building, customizing, and copying dynamic prompts on ImgMojo is 100% free with zero sign-up.',
        },
      ],
    },
    {
      filename: 'political-templates.html',
      canonical: `${BASE_URL}/political-templates`,
      title: 'Create Political Templates Free – Political Poster Maker & Prompts | ImgMojo',
      description:
        'Create political templates free online with ImgMojo. Customize Indian political poster templates for leader birthdays, rallies, campaigns, national days, and festival greetings with party flags, emblems, names, and slogans—free with zero sign-up.',
      keywords:
        'create political templates free, free political templates, political poster templates free, political poster maker free, Indian political poster prompts, political birthday poster template, election banner template free, political festival poster maker, ImgMojo political templates',
      h1: 'Create Political Templates Free – Customizable Political Poster Maker & Prompts',
      lead: 'Design professional Indian political posters free with zero sign-up. Pick from ready-made political templates for leader birthdays, rallies, national days, and Indian festivals, customize party flags, emblems, names, designations, and poster sizes, and generate in ChatGPT or Google Gemini.',
      promptListHeading: 'Free Customizable Political Poster Templates',
      promptEntries: politicalPrompts.length > 0 ? politicalPrompts : allPrompts,
      highlights: [
        {
          title: 'Political Birthday Posters',
          body: 'Customizable leader birthday celebration and tribute poster templates with photo & nameplate zones.',
          href: '/Globalsearch?filter=political:birthday',
          cta: 'Browse Birthday Templates',
        },
        {
          title: 'Festival & National Day Posters',
          body: 'Free political templates for Diwali, Holi, Chhath Puja, Tulsi Pujan, Kartik Purnima, Republic Day & Independence Day.',
          href: '/Globalsearch?filter=political:events',
          cta: 'Browse Event Templates',
        },
        {
          title: 'Dynamic Prompt Customizer',
          body: 'Build any custom political poster prompt from scratch with live variables for party colors, slogans, and aspect ratios.',
          href: '/dynamic-prompts',
          cta: 'Open Dynamic Prompts Builder',
        },
      ],
      steps: [
        { title: 'Pick a Free Political Template', body: 'Browse birthdays, festivals, rallies, and national event posters by example preview.' },
        { title: 'Customize Flag, Emblem & Name', body: 'Choose poster size (4:5, 9:16, 1:1), party flag, emblem, leader name, designation, and slogan.' },
        { title: 'Generate HD Poster Free', body: 'Copy your personalized prompt into ChatGPT or Google Gemini with a clear front-facing photo.' },
      ],
      faqs: [
        {
          q: 'How can I create political templates free on ImgMojo?',
          a: 'Select any political poster template on ImgMojo, customize poster size, party flag, emblem, leader name, designation, and slogan, then copy the dynamic prompt into ChatGPT or Google Gemini to generate your HD poster free.',
        },
        {
          q: 'What types of free political templates are available?',
          a: 'Leader birthdays, rallies, election campaigns, Indian festivals (Diwali, Holi, Chhath Puja, Tulsi Pujan, Kartik Purnima, Navratri, Christmas & New Year), and national days (Independence Day, Republic Day, Armed Forces Flag Day).',
        },
        {
          q: 'Can I use Hindi, Odia, Marathi, or English text in political templates?',
          a: 'Yes. Dynamic fields support English as well as Hindi, Odia, Marathi, and other regional scripts.',
        },
      ],
    },
    {
      filename: 'about.html',
      canonical: `${BASE_URL}/about`,
      title: 'About Us | ImgMojo – Free AI Prompts, Dynamic Prompts & Political Poster Templates',
      description:
        'Learn how ImgMojo works as a free AI Prompt Library and Dynamic Prompt Customizer for creating political templates, festival posters, portraits, and AI videos.',
      keywords:
        'about ImgMojo, AI prompt library, dynamic prompts, create political templates free, customizable poster templates, viral prompts',
      h1: 'About ImgMojo – Free AI Prompts, Dynamic Prompts & Political Poster Templates',
      lead: 'ImgMojo pairs every AI poster, portrait, and video prompt with its real example output and live interactive customization fields so anyone can build dynamic prompts and create political templates free without starting from a blank screen.',
      promptListHeading: 'Explore Popular Templates on ImgMojo',
      promptEntries: allPrompts.slice(0, 12),
      highlights: [
        {
          title: 'Free AI Prompts Library',
          body: 'Hundreds of visual example-backed prompts ready for ChatGPT, Google Gemini, and Midjourney.',
          href: '/prompts',
          cta: 'Browse AI Prompts',
        },
        {
          title: 'Dynamic Prompts Builder',
          body: 'Interactive variables for names, designations, slogans, colors, and aspect ratios.',
          href: '/dynamic-prompts',
          cta: 'Try Dynamic Prompts',
        },
        {
          title: 'Create Political Templates Free',
          body: 'Dedicated Indian political poster templates with party flags, emblems, and regional support.',
          href: '/political-templates',
          cta: 'Create Political Templates Free',
        },
      ],
      steps: [
        { title: 'Pick a Post', body: 'Open a prompt matching the poster, portrait, or video look you want.' },
        { title: 'Customize Dynamic Fields', body: 'Adjust name, slogan, size, and theme details right on the page.' },
        { title: 'Generate with AI', body: 'Paste the customized prompt into ChatGPT, Google Gemini, or Midjourney.' },
      ],
      faqs: [
        {
          q: 'Is ImgMojo free to use?',
          a: 'Yes. Browsing AI prompts, customizing dynamic prompts, and creating political templates is 100% free with zero sign-up.',
        },
      ],
    },
    {
      filename: 'cricket-scorecard.html',
      canonical: `${BASE_URL}/cricket-scorecard`,
      title: 'Free Cricket Scorecard Generator Online | ImgMojo',
      description:
        'Create professional cricket scorecards online with team logos, captain photos, batting and bowling statistics. Design attractive cricket match scorecards with ImgMojo.',
      keywords:
        'free cricket scorecard generator, online cricket scorecard maker, cricket match scorecard template, T20 cricket scorecard creator, cricket batting bowling stats maker, WhatsApp cricket scorecard maker, cricket strike rate economy calculator, ImgMojo',
      h1: 'Free Online Cricket Scorecard Generator',
      lead: 'Create professional cricket scorecards online with team logos, captain photos, batting and bowling statistics. Customize every batter, bowler, extras, and match detail live—with automatic Strike Rate (SR), Economy (ECO), Total, and Run Rate calculations—then download HD PNG/JPG or share directly to WhatsApp.',
      promptListHeading: 'Related Cricket Poster Prompts on ImgMojo',
      promptEntries: allPrompts
        .filter((item) => /\b(cricket|batsman|dhoni|dhooni|csk|ipl)\b/i.test(`${item.title} ${item.slug}`))
        .concat(
          allPrompts.filter((item) => !/\b(cricket|batsman|dhoni|dhooni|csk|ipl)\b/i.test(`${item.title} ${item.slug}`)).slice(0, 6),
        )
        .slice(0, 10),
      highlights: [
        {
          title: 'Custom Teams, Captain Photos & Round Logos',
          body: 'Edit Team A and Team B names directly on the broadcast VS banner, upload captain photos and circular team logos, pick custom team colors, or remove logos cleanly.',
          href: '/cricket-scorecard',
          cta: 'Customize Scorecard Now',
        },
        {
          title: 'Automatic Batting & Bowling Calculations',
          body: 'Enter runs, balls, 4s, and 6s to auto-calculate Strike Rate (SR), Total Score, Wickets, and Run Rate. Enter bowler overs (like 3.4) and runs to compute Economy (ECO) and Average automatically.',
          href: '/cricket-scorecard',
          cta: 'Try Auto Calculator',
        },
        {
          title: 'Optional Bowling Section & WhatsApp Share',
          body: 'Add or remove batters and bowlers anytime, hide the bowling table for a full-width batting card, download HD PNG/JPG, or share directly to WhatsApp groups.',
          href: '/Globalsearch?q=cricket',
          cta: 'Browse Cricket Prompts',
        },
      ],
      steps: [
        {
          title: 'Set Match, Teams & Photos',
          body: 'Click Team A and Team B on the top banner to rename teams, update captain names, date, venue, match type, and upload custom captain photos or round team logos.',
        },
        {
          title: 'Enter Batting & Bowling Scores',
          body: 'Type batter runs, balls, 4s, 6s, extras, and optional bowler overs, runs, and wickets—Strike Rate (SR), Economy (ECO), Total, and Run Rate update automatically.',
        },
        {
          title: 'Download HD PNG or Share to WhatsApp',
          body: 'Export a crisp high-resolution PNG/JPG cricket scorecard poster or share it directly to WhatsApp with a formatted match summary.',
        },
      ],
      faqs: [
        {
          q: 'Is the ImgMojo Cricket Scorecard Generator free to use?',
          a: 'Yes. Creating, customizing, downloading HD PNG/JPG cricket scorecards, and sharing them to WhatsApp is 100% free with no account registration required.',
        },
        {
          q: 'Does it automatically calculate Strike Rate (SR), Economy (ECO), and Run Rate?',
          a: 'Yes. Entering batter runs and balls automatically calculates Strike Rate, while bowler overs (including partial overs like 3.4) and runs conceded calculate Economy Rate, Bowling Average, Total Score, Wickets, and Innings Run Rate.',
        },
        {
          q: 'Can I upload my own team logo and captain photo or remove the bowling section?',
          a: 'Yes. Upload captain portraits and team logos (automatically framed as crisp round badges), remove logos if not needed, and toggle off the bowling table per innings for a full-width batting scorecard.',
        },
      ],
    },
    {
      filename: 'prompt-guru-blessings-premanand-maharaj-ji.html',
      canonical: `${BASE_URL}/prompt/guru-blessings-premanand-maharaj-ji.html`,
      ogType: 'article',
      ogImage: guruBlessingsOgImage,
      schemaType: 'Article',
      title: 'Guru Blessings AI Photo with Premanand Maharaj Ji | ImgMojo',
      description:
        'Create a beautiful Guru Blessings AI photo with Premanand Maharaj Ji. Upload your picture, customize your saree colour and generate a realistic spiritual portrait using ChatGPT or Gemini.',
      keywords:
        'Premanand Maharaj Ji AI photo, Guru blessings AI photo, Premanand Maharaj Ji with me, AI spiritual photo generator, Premanand Maharaj Ji photo prompt, Guru blessings photo prompt, AI devotional photo generator',
      h1: 'Guru Blessings – Premanand Maharaj Ji With Me AI Photo Prompt',
      lead:
        'Create a beautiful Guru Blessings AI photo with Premanand Maharaj Ji. Upload your picture, customize your saree colour and generate a realistic spiritual portrait using ChatGPT or Gemini.',
      promptListHeading: 'More Spiritual & AI Portrait Prompts',
      promptEntries: allPrompts.slice(0, 12),
      highlights: [
        {
          title: 'Premanand Maharaj Ji With Me AI Photo',
          body: 'Generate a realistic, respectful devotional portrait receiving Guru blessings with Premanand Maharaj Ji while preserving your real facial identity.',
          href: '/prompt/guru-blessings-premanand-maharaj-ji.html',
          cta: 'Customize Prompt',
        },
        {
          title: 'Customize Saree Colour & Personal Details',
          body: 'Use ImgMojo dynamic prompt controls to pick your preferred saree colour and outfit styling live before copying the prompt.',
          href: '/dynamic-prompts',
          cta: 'Explore Dynamic Prompts',
        },
        {
          title: 'Works in ChatGPT & Google Gemini',
          body: 'Copy the customized Guru blessings photo prompt, upload a clear daylight portrait photo, and generate high-detail spiritual photos in seconds.',
          href: '/prompts',
          cta: 'Browse AI Prompts',
        },
      ],
      steps: [
        {
          title: 'Customize Saree Colour & Prompt Fields',
          body: 'Choose your saree colour and personal preferences directly on this page to update the Guru blessings prompt automatically.',
        },
        {
          title: 'Copy the Prompt & Open ChatGPT or Gemini',
          body: 'Copy the ready-to-use Premanand Maharaj Ji photo prompt and open ChatGPT (GPT Image) or Google Gemini.',
        },
        {
          title: 'Upload Your Picture & Generate',
          body: 'Attach a clear front-facing photo of yourself and paste the prompt to create a realistic spiritual Guru blessings portrait.',
        },
      ],
      faqs: [
        {
          q: 'How do I create a Guru Blessings AI photo with Premanand Maharaj Ji?',
          a: 'Customize your saree colour in the prompt on ImgMojo, copy the prompt, open ChatGPT or Google Gemini, upload your clear portrait photo, and paste the prompt to generate your spiritual portrait.',
        },
        {
          q: 'Can I customize the saree colour in this Premanand Maharaj Ji photo prompt?',
          a: 'Yes. ImgMojo dynamic fields let you change the saree colour and other outfit details live before copying the prompt.',
        },
        {
          q: 'Which AI tools work best for this Guru blessings photo prompt?',
          a: 'This AI devotional photo prompt works smoothly with ChatGPT (GPT Image) and Google Gemini image generation tools.',
        },
      ],
    },
  ]

  for (const page of pages) {
    const isArticle = page.schemaType === 'Article'
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        isArticle
          ? {
              '@type': 'Article',
              '@id': `${page.canonical}#article`,
              url: page.canonical,
              headline: page.h1,
              name: page.title,
              description: page.description,
              keywords: page.keywords,
              ...(page.ogImage ? { image: page.ogImage } : {}),
              mainEntityOfPage: page.canonical,
              author: { '@type': 'Organization', name: 'ImgMojo' },
              publisher: { '@type': 'Organization', name: 'ImgMojo', url: `${BASE_URL}/` },
            }
          : {
              '@type': 'CollectionPage',
              '@id': `${page.canonical}#webpage`,
              url: page.canonical,
              name: page.title,
              description: page.description,
              isPartOf: { '@id': `${BASE_URL}/#website` },
            },
        ...(!isArticle
          ? [
              {
                '@type': 'WebApplication',
                name: page.title,
                url: page.canonical,
                applicationCategory: 'DesignApplication',
                operatingSystem: 'Any (Web Browser)',
                isAccessibleForFree: true,
                offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
              },
            ]
          : []),
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
            ...(isArticle
              ? [
                  { '@type': 'ListItem', position: 2, name: 'AI Prompts', item: `${BASE_URL}/prompts` },
                  { '@type': 'ListItem', position: 3, name: page.h1, item: page.canonical },
                ]
              : [{ '@type': 'ListItem', position: 2, name: page.h1, item: page.canonical }]),
          ],
        },
        ...(!isArticle && page.promptEntries.length > 0
          ? [
              {
                '@type': 'ItemList',
                name: page.promptListHeading,
                numberOfItems: Math.min(page.promptEntries.length, 20),
                itemListElement: page.promptEntries.slice(0, 20).map((item, idx) => ({
                  '@type': 'ListItem',
                  position: idx + 1,
                  name: item.title,
                  url: item.url,
                })),
              },
            ]
          : []),
        {
          '@type': 'FAQPage',
          mainEntity: page.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    }

    const bodyHtml = renderStaticShell(page)
    const renderedHtml = buildPrerenderedHtml(baseHtml, { ...page, schema, bodyHtml })
    const targetPath = path.join(outDir, page.filename)
    fs.writeFileSync(targetPath, renderedHtml, 'utf8')
    console.log(`[prerender] Wrote ${targetPath} (${renderedHtml.length} bytes)`)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  prerenderSeoPages()
}
