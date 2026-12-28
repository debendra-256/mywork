/**
 * Centralized SEO & GEO (AI Search Optimization) Configuration for ImgMojo
 * Targets: AI Prompts, Dynamic Prompts, and Free Political Poster Templates
 */

export const BRAND_SEO_TITLE =
  'ImgMojo – Free AI Prompts, Dynamic Prompts & Political Poster Templates'

export interface SeoMetadata {
  title: string
  description: string
  keywords: string
  canonical: string
  author?: string
  robots?: string
  ogType?: 'website' | 'article'
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  ogImageWidth?: string
  ogImageHeight?: string
  ogImageAlt?: string
  twitterCard?: 'summary_large_image' | 'summary'
  twitterTitle?: string
  twitterDescription?: string
  twitterImage?: string
  schema?: Record<string, unknown>
}

const BASE_URL = 'https://www.imgmojo.com'
const DEFAULT_OG_IMAGE = `${BASE_URL}/images/imgmojo-og.png`
const DEFAULT_AUTHOR = 'ImgMojo'
const DEFAULT_ROBOTS = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'

export const HOME_FAQS = [
  {
    q: 'What is ImgMojo and how do its dynamic prompts work?',
    a: 'ImgMojo is a free AI Prompt Library and Dynamic Prompt Customizer. Every prompt comes with a real example image and live interactive fields—such as name, designation, greeting headline, slogan, dress color, poster size (4:5, 9:16, 1:1), party flag, and emblem—so your prompt updates dynamically before you copy and run it in ChatGPT, Google Gemini, Midjourney, or other AI tools.',
  },
  {
    q: 'Can I create political templates free on ImgMojo?',
    a: 'Yes. ImgMojo offers free customizable political poster templates for leader birthdays, election campaigns, Indian festivals, and national events. Pick a template, customize the party flag, emblem, name, designation, slogan, and poster size, and generate your poster for free with zero sign-up.',
  },
  {
    q: 'Which AI image and video tools work with ImgMojo prompts?',
    a: 'ImgMojo prompts and dynamic prompts work seamlessly with ChatGPT (GPT Image), Google Gemini, Google Flow, Midjourney, Claude, Microsoft Copilot, Perplexity, Adobe Firefly, Ideogram, and other AI image or video generators.',
  },
  {
    q: 'Is ImgMojo free to use without sign-up or watermarks?',
    a: 'Yes. Browsing AI prompts, customizing dynamic prompt templates, and creating political poster templates is 100% free with no account registration required.',
  },
  {
    q: 'Do I upload my personal photos to ImgMojo servers?',
    a: 'No. ImgMojo builds your customized dynamic prompt right in your browser. When you are ready to generate your poster or portrait, you paste the prompt and upload your photo directly in ChatGPT, Google Gemini, or your chosen AI platform.',
  },
]

export const SEO_CONFIG: Record<string, SeoMetadata> = {
  // HOMEPAGE
  home: {
    title: BRAND_SEO_TITLE,
    description:
      'ImgMojo is a free AI Prompt Library & Dynamic Prompt Customizer. Browse example-backed AI prompts, customize dynamic prompts with live dropdown & text variables, and create political templates free for ChatGPT, Google Gemini, and Midjourney.',
    keywords:
      'ImgMojo, Prompt Library, AI prompts, free AI prompts, dynamic prompts, dynamic AI prompts, customizable prompts, create political templates free, free political poster templates, political poster maker free, AI poster prompts, World Tour travel photo prompt, WhatsApp sticker AI prompt, passport style photo prompt for Gemini, 1980s retro photo prompts for Gemini, festival poster prompts, generate poster for events, ChatGPT prompts, Gemini photo prompts, Midjourney prompts, viral AI prompts',
    canonical: `${BASE_URL}/`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: BRAND_SEO_TITLE,
    ogDescription:
      'Browse free AI prompts, customize dynamic prompts with live fields, and create political poster templates free for ChatGPT, Gemini, and Midjourney.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: BRAND_SEO_TITLE,
    twitterCard: 'summary_large_image',
    twitterTitle: BRAND_SEO_TITLE,
    twitterDescription:
      'Free AI Prompt Library for dynamic prompts, customizable poster templates, and free political templates ready for ChatGPT & Gemini.',
    twitterImage: DEFAULT_OG_IMAGE,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${BASE_URL}/#website`,
          url: `${BASE_URL}/`,
          name: 'ImgMojo',
          alternateName: ['ImgMojo AI Prompt Library', 'ImgMojo Dynamic Prompts'],
          description:
            'Free AI Prompt Library, Dynamic Prompt Customizer, and Free Political Poster Templates for ChatGPT, Google Gemini, Midjourney, and other AI tools.',
          potentialAction: {
            '@type': 'SearchAction',
            target: `${BASE_URL}/Globalsearch?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
          publisher: { '@id': `${BASE_URL}/#organization` },
        },
        {
          '@type': 'WebApplication',
          '@id': `${BASE_URL}/#webapp`,
          name: 'ImgMojo – Dynamic Prompts & Free Political Poster Templates',
          url: `${BASE_URL}/`,
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Any (Web Browser)',
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          featureList: [
            'Curated free AI prompts with real example outputs',
            'Dynamic prompts with live customizable variables (name, designation, slogan, greeting, aspect ratio, color)',
            'Create political templates free with selectable party flags, emblems, and regional text',
            'One-click copy and launch to ChatGPT, Google Gemini, Google Flow, Claude, Copilot, and Midjourney',
          ],
          publisher: { '@id': `${BASE_URL}/#organization` },
        },
        {
          '@type': 'FAQPage',
          mainEntity: HOME_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a,
            },
          })),
        },
      ],
    },
  },

  // DEDICATED LANDING PAGE: AI PROMPTS LIBRARY
  prompts: {
    title: 'Free AI Prompts Library – Poster, Photo & Video Prompts | ImgMojo',
    description:
      'Explore free AI prompts with real example outputs on ImgMojo. Copy ready-to-use and dynamic prompts for travel portraits, WhatsApp stickers, passport photos, 1980s retro portraits, posters, festivals, political greetings, and AI videos in ChatGPT, Google Gemini, and Midjourney.',
    keywords:
      'Prompt Library, AI prompts, free AI prompts, AI prompt library, image prompts, poster prompts, World Tour travel photography prompt, WhatsApp sticker generator prompt, passport photo Gemini prompt, 1980s retro photo prompts for Gemini, ChatGPT image prompts, Gemini photo prompts, Midjourney prompts, AI video prompts, viral prompts, ImgMojo prompts',
    canonical: `${BASE_URL}/prompts`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Free AI Prompts Library – Poster, Photo & Video Prompts | ImgMojo',
    ogDescription:
      'Browse hundreds of example-backed AI prompts for posters, portraits, festivals, political banners, and videos—free with zero sign-up.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ImgMojo Free AI Prompts Library',
    twitterCard: 'summary_large_image',
    twitterTitle: 'Free AI Prompts Library – Poster, Photo & Video Prompts | ImgMojo',
    twitterDescription:
      'Copy example-backed AI prompts and dynamic poster prompts for ChatGPT, Gemini, and Midjourney—100% free on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // DEDICATED LANDING PAGE: DYNAMIC PROMPTS
  'dynamic-prompts': {
    title: 'Dynamic Prompts – Interactive AI Prompt Customizer Free | ImgMojo',
    description:
      'Build and customize dynamic prompts free on ImgMojo. Fill live dropdown & text variables—shirt color, sunglasses, destination, sticker style, expression, caption, name, designation, slogan, poster size (4:5, 9:16, 1:1), party flag & emblem—and copy ready AI prompts for ChatGPT, Gemini & Midjourney.',
    keywords:
      'dynamic prompts, dynamic AI prompts, interactive prompt generator, customizable AI prompts, variable prompt templates, dropdown dynamic prompts, dynamic poster prompts, dynamic prompt builder free, World Tour dynamic travel prompt, dynamic WhatsApp sticker generator, ChatGPT dynamic prompts, Gemini dynamic prompts, ImgMojo',
    canonical: `${BASE_URL}/dynamic-prompts`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Dynamic Prompts – Interactive AI Prompt Customizer Free | ImgMojo',
    ogDescription:
      'Customize dynamic AI prompts in real time with interactive fields for names, slogans, sizes, flags, and emblems—free with no sign-up.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ImgMojo Dynamic Prompts & Interactive AI Prompt Customizer',
    twitterCard: 'summary_large_image',
    twitterTitle: 'Dynamic Prompts – Interactive AI Prompt Customizer Free | ImgMojo',
    twitterDescription:
      'Live dynamic prompts with real-time variable customization for posters, greetings, and portraits in ChatGPT & Gemini.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // DEDICATED LANDING PAGE: CREATE POLITICAL TEMPLATES FREE
  'political-templates': {
    title: 'Create Political Templates Free – Political Poster Maker & Prompts | ImgMojo',
    description:
      'Create political templates free online with ImgMojo. Customize Indian political poster templates for leader birthdays, rallies, campaigns, national days, and festival greetings with party flags, emblems, names, and slogans—free with zero sign-up.',
    keywords:
      'create political templates free, free political templates, political poster templates free, political poster maker free, Indian political poster prompts, political birthday poster template, election banner template free, political festival poster maker, ImgMojo political templates',
    canonical: `${BASE_URL}/political-templates`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Create Political Templates Free – Political Poster Maker & Prompts | ImgMojo',
    ogDescription:
      'Choose a free political poster template, customize leader name, designation, party flag, emblem & slogan, and generate HD posters in ChatGPT or Gemini.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Create Political Templates Free on ImgMojo',
    twitterCard: 'summary_large_image',
    twitterTitle: 'Create Political Templates Free – Political Poster Maker & Prompts | ImgMojo',
    twitterDescription:
      'Free customizable political poster templates for birthdays, rallies, national events, and festivals. Zero sign-up required.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // GLOBAL SEARCH
  search: {
    title: `Search Prompts & Templates | ${BRAND_SEO_TITLE}`,
    description:
      'Search ImgMojo for free AI prompts, Prompt Library guides, dynamic prompts, customizable political templates, travel & retro photo prompts, WhatsApp sticker prompts, passport photo prompts, festival greetings, and viral portrait ideas.',
    keywords:
      'search AI prompts, PromptLibrary, dynamic prompts, create political templates free, AI prompt library, customizable poster templates, passport photo prompt Gemini, 1980s retro photo prompt, WhatsApp sticker prompt, World Tour travel prompt, political poster prompts, festival poster prompts, ImgMojo search',
    canonical: `${BASE_URL}/Globalsearch`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Search Prompts & Templates | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Search free AI prompts, dynamic prompts, and political poster templates by category, occasion, or hashtag.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `Search Prompts | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary_large_image',
    twitterTitle: `Search Prompts & Templates | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Browse and filter free AI prompts, dynamic prompts, political poster templates, festival prompts, and daily viral prompts.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // DIGITAL STORE
  store: {
    title: `Digital Store | ${BRAND_SEO_TITLE}`,
    description:
      'Browse digital poster packs, prompt collections, and practical creative guides on ImgMojo.',
    keywords: 'digital store, poster packs, prompt collections, practical guides, ImgMojo store',
    canonical: `${BASE_URL}/store`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Digital Store | ${BRAND_SEO_TITLE}`,
    ogDescription: 'Digital poster packs and practical creative guides on ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `Digital Store | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary_large_image',
    twitterTitle: `Digital Store | ${BRAND_SEO_TITLE}`,
    twitterDescription: 'Digital poster packs and practical creative guides.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // ABOUT US
  about: {
    title: `About Us | ${BRAND_SEO_TITLE}`,
    description:
      'Learn how ImgMojo works as a free AI Prompt Library and Dynamic Prompt Customizer for creating political templates, festival posters, portraits, and AI videos.',
    keywords:
      'about ImgMojo, AI prompt library, dynamic prompts, create political templates free, customizable poster templates, viral prompts, free poster templates',
    canonical: `${BASE_URL}/about`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `About Us | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Discover how ImgMojo organizes free AI prompts, dynamic prompts, and political poster templates with real example outputs.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `About Us | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary_large_image',
    twitterTitle: `About Us | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Choose a template, customize your dynamic prompt, and generate posters free with ChatGPT or Gemini on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // CONTACT US
  contact: {
    title: `Contact Us | ${BRAND_SEO_TITLE}`,
    description:
      'Have questions, dynamic prompt requests, political template ideas, feedback, or collaboration inquiries? Contact the ImgMojo team directly.',
    keywords: 'contact ImgMojo, prompt requests, political template requests, feedback, ImgMojo support email',
    canonical: `${BASE_URL}/contact`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Contact Us | ${BRAND_SEO_TITLE}`,
    ogDescription: 'Send questions, prompt requests, or support inquiries to ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `Contact Us | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary_large_image',
    twitterTitle: `Contact Us | ${BRAND_SEO_TITLE}`,
    twitterDescription: 'Get in touch with the ImgMojo team.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // PRIVACY POLICY
  privacy: {
    title: `Privacy Policy | ${BRAND_SEO_TITLE}`,
    description:
      'Read how ImgMojo handles your privacy, photos, cookies, analytics, and advertising preferences when you browse AI prompts, dynamic prompts, and free political templates.',
    keywords: 'privacy policy, data protection, cookies, ImgMojo privacy',
    canonical: `${BASE_URL}/privacy`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Privacy Policy | ${BRAND_SEO_TITLE}`,
    ogDescription: 'Read the official ImgMojo Privacy Policy.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `Privacy Policy | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary',
    twitterTitle: `Privacy Policy | ${BRAND_SEO_TITLE}`,
    twitterDescription: 'Learn how your privacy is respected on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // DISCLAIMER
  disclaimer: {
    title: `Disclaimer | ${BRAND_SEO_TITLE}`,
    description:
      'Important disclaimer covering AI-generated results, user responsibility, independent non-affiliation with third-party platforms, and external links on ImgMojo.',
    keywords: 'disclaimer, AI outputs disclaimer, trademark notice, ImgMojo disclaimer',
    canonical: `${BASE_URL}/disclaimer`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Disclaimer | ${BRAND_SEO_TITLE}`,
    ogDescription: 'Read the ImgMojo Disclaimer regarding AI prompts, dynamic prompts, and poster templates.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `Disclaimer | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary',
    twitterTitle: `Disclaimer | ${BRAND_SEO_TITLE}`,
    twitterDescription: 'Disclaimer for customizable AI prompts and poster templates on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // TERMS & CONDITIONS
  terms: {
    title: `Terms & Conditions | ${BRAND_SEO_TITLE}`,
    description:
      'Review the Terms & Conditions for browsing, customizing dynamic prompts, and using free political and festival poster templates on ImgMojo.',
    keywords: 'terms and conditions, usage guidelines, ImgMojo legal terms',
    canonical: `${BASE_URL}/terms`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Terms & Conditions | ${BRAND_SEO_TITLE}`,
    ogDescription: 'Review the Terms & Conditions for using ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `Terms & Conditions | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary',
    twitterTitle: `Terms & Conditions | ${BRAND_SEO_TITLE}`,
    twitterDescription: 'Official Terms & Conditions for ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // BLUR VIDEO
  'blur-video': {
    title: 'Blur Video Online Free – Blur Faces, Objects & Areas | ImgMojo',
    description:
      'Blur a video online for free with intuitive controls. Select square, rounded, or circular blur areas, customize blur intensity (1%–100%), set exact start & end timestamps on the filmstrip timeline, and export with zero watermarks — 100% private in your browser.',
    keywords:
      'blur video online free, blur part of video, blur faces in video, video blur editor, censor video online, pixelate video free, blur license plate in video, no watermark blur video, ImgMojo blur video',
    canonical: `${BASE_URL}/blur-video`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Blur Video Online Free – Blur Faces, Objects & Areas | ImgMojo',
    ogDescription:
      'Blur faces, license plates, screens, or full video frames online with square, rounded, or circle shapes, exact timeline timing, and zero watermarks.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ImgMojo Free Online Blur Video Editor',
    twitterCard: 'summary_large_image',
    twitterTitle: 'Blur Video Online Free – No Watermark | ImgMojo',
    twitterDescription:
      'Blur any area of a video with custom shapes, blur intensity slider, and filmstrip timeline — 100% private in-browser with zero watermarks.',
    twitterImage: DEFAULT_OG_IMAGE,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          '@id': `${BASE_URL}/blur-video#webapp`,
          name: 'ImgMojo Blur Video Online Free',
          url: `${BASE_URL}/blur-video`,
          description:
            'Free browser-based video blur editor with square, rounded, and circular blur regions, adjustable blur intensity, filmstrip timeline duration control, and zero-watermark export.',
          applicationCategory: 'MultimediaApplication',
          operatingSystem: 'Any (Web Browser)',
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          featureList: [
            'Square, rounded rectangle, and circular/elliptical blur shapes',
            'Smooth Gaussian blur, Pixelate mosaic, and Solid privacy redaction',
            'Adjustable blur intensity from 1% to 100% with live canvas preview',
            'Filmstrip timeline with dual-handle start and end timestamp controls',
            'Multiple simultaneous blur areas and one-click Full Frame blur',
            '100% private in-browser processing with zero watermarks',
          ],
          publisher: { '@type': 'Organization', name: 'ImgMojo', url: `${BASE_URL}/` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${BASE_URL}/all-tools` },
            { '@type': 'ListItem', position: 3, name: 'Blur Video', item: `${BASE_URL}/blur-video` },
          ],
        },
      ],
    },
  },

  // RESUME BUILDER
  'resume-builder': {
    title: `Free Resume Builder & ATS Checker | ${BRAND_SEO_TITLE}`,
    description:
      'Build an ATS-friendly resume for free with live WYSIWYG editing, 8 clean templates, 13-point ATS checker, job description keyword matcher, and instant PDF & Word (.docx) download. No sign-up, no watermark, 100% private in your browser.',
    keywords:
      'free resume builder, ATS resume checker, resume builder for freshers, student resume maker, resume PDF download, resume Word docx download, job description matcher, ImgMojo resume builder',
    canonical: `${BASE_URL}/resume-builder`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Free Resume Builder & ATS Checker | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Create an ATS-ready resume in minutes with 8 clean templates, live ATS score, job ad matcher, and free PDF & Word (.docx) downloads.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'ImgMojo Free Resume Builder & ATS Checker',
    twitterCard: 'summary_large_image',
    twitterTitle: `Free Resume Builder & ATS Checker | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Free resume builder & ATS checker with instant PDF and Word (.docx) download. Nothing leaves your device.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // CRICKET SCORECARD GENERATOR
  'cricket-scorecard': {
    title: 'Free Cricket Scorecard Generator Online | ImgMojo',
    description:
      'Create professional cricket scorecards online with team logos, captain photos, batting and bowling statistics. Design attractive cricket match scorecards with ImgMojo.',
    keywords:
      'free cricket scorecard generator, online cricket scorecard maker, cricket match scorecard template, T20 cricket scorecard creator, cricket batting bowling stats maker, custom cricket scoreboard poster, WhatsApp cricket scorecard maker, cricket strike rate economy calculator, ImgMojo cricket scorecard',
    canonical: `${BASE_URL}/cricket-scorecard`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Free Cricket Scorecard Generator Online | ImgMojo',
    ogDescription:
      'Create professional cricket scorecards online with team logos, captain photos, batting and bowling statistics. Design attractive cricket match scorecards with ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'Free Online Cricket Scorecard Generator – ImgMojo',
    twitterCard: 'summary_large_image',
    twitterTitle: 'Free Cricket Scorecard Generator Online | ImgMojo',
    twitterDescription:
      'Design broadcast-style cricket match scorecards online with auto SR, ECO, Run Rate, team logos & captain photos. Download HD PNG or share to WhatsApp free.',
    twitterImage: DEFAULT_OG_IMAGE,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          '@id': `${BASE_URL}/cricket-scorecard#webapp`,
          name: 'Free Online Cricket Scorecard Generator',
          alternateName: 'Cricket Clash – Premium Scorecard',
          url: `${BASE_URL}/cricket-scorecard`,
          description:
            'Create professional cricket scorecards online with team logos, captain photos, batting and bowling statistics. Design attractive cricket match scorecards with ImgMojo.',
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Any (Web Browser)',
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          featureList: [
            'Broadcast-style T20, ODI, and local tournament cricket scorecard template',
            'Upload round team logos and captain portraits with custom team colors',
            'Automatic Strike Rate (SR), Economy (ECO), Bowling Average, Extras, Total & Run Rate calculations',
            'Add or remove batters, bowlers, or hide the bowling section for batting-only scorecards',
            'Export high-resolution PNG/JPG scorecards and share directly to WhatsApp',
          ],
          publisher: { '@type': 'Organization', name: 'ImgMojo', url: `${BASE_URL}/` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Free Online Cricket Scorecard Generator',
              item: `${BASE_URL}/cricket-scorecard`,
            },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'Is the ImgMojo Cricket Scorecard Generator free to use?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. You can design, customize, download HD PNG/JPG scorecards, and share them to WhatsApp 100% free with no account sign-up.',
              },
            },
            {
              '@type': 'Question',
              name: 'Does it automatically calculate Strike Rate (SR), Economy (ECO), and Run Rate?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Enter runs and balls for each batter to calculate Strike Rate automatically, and enter overs (such as 3.4) and runs conceded for bowlers to compute Economy Rate, Bowling Average, Total Score, Wickets, and Innings Run Rate live.',
              },
            },
            {
              '@type': 'Question',
              name: 'Can I upload my own team logo and captain photo?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Yes. Upload custom captain portraits and team logos for both teams. Uploaded logos are automatically framed as crisp circular badges, and you can also remove logos or hide the bowling section whenever not needed.',
              },
            },
          ],
        },
      ],
    },
  },

  // GENERATE POSTER FOR EVENTS
  events: {
    title: `Generate Poster for Events – Free Event Poster Templates & Prompts | ${BRAND_SEO_TITLE}`,
    description:
      'Generate custom posters for upcoming national days, global events, and Indian festivals on ImgMojo. Pick any event by name and date to customize dynamic AI poster prompts free.',
    keywords:
      'generate poster for events, event poster templates free, national day poster prompts, festival poster maker free, dynamic event poster prompts, Indian festival banner prompts, Republic Day poster prompt, Independence Day poster prompt, ImgMojo events',
    canonical: `${BASE_URL}/events`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Generate Poster for Events | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Browse all upcoming events and festivals by name and date to generate customizable AI posters free.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Generate Poster for Events on ImgMojo',
    twitterCard: 'summary_large_image',
    twitterTitle: `Generate Poster for Events | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Pick any event by name and date to customize and generate free AI event posters on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // AI BLOGS
  'ai-blogs': {
    title: `AI Blogs – Guides, Tutorials & Creative AI Insights | ${BRAND_SEO_TITLE}`,
    description:
      'Read ImgMojo AI Blogs covering AI image generation, dynamic prompt engineering, ChatGPT & Google Gemini workflows, poster design tutorials, and creative AI tips.',
    keywords:
      'AI blogs, AI prompt guides, ChatGPT tutorials, Google Gemini image tips, Midjourney prompt guide, AI design tutorials, ImgMojo AI Blogs, creative AI articles',
    canonical: `${BASE_URL}/ai-blogs`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `AI Blogs | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Explore AI guides, prompt engineering tutorials, and creative workflows published on ImgMojo AI Blogs.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'ImgMojo AI Blogs',
    twitterCard: 'summary_large_image',
    twitterTitle: `AI Blogs | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Explore AI guides, prompt engineering tutorials, and creative workflows published on ImgMojo AI Blogs.',
    twitterImage: DEFAULT_OG_IMAGE,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'ImgMojo AI Blogs',
      url: `${BASE_URL}/ai-blogs`,
      description:
        'AI guides, prompt engineering tutorials, and creative design insights from ImgMojo.',
      publisher: { '@type': 'Organization', name: 'ImgMojo', url: BASE_URL },
    },
  },

  // ALL CREATIVE TOOLS
  'all-tools': {
    title: `All Creative Tools – Free Online Image, Video, PDF & AI Tools | ${BRAND_SEO_TITLE}`,
    description:
      'Explore all free online creative tools on ImgMojo: Resume Builder, Certificate Generator, Cricket Scorecard, Unlock PDF, Screen Recorder, QR Code Generator, Image Compressor, Resizer, Cropper, Watermark Remover, and more.',
    keywords:
      'all creative tools, free online tools, image tools, video tools, PDF tools, resume builder, QR code generator, image compressor, image cropper, watermark remover, ImgMojo tools',
    canonical: `${BASE_URL}/all-tools`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `All Creative Tools | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'A complete collection of free browser-based tools for images, videos, PDFs, creativity, and more on ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'ImgMojo All Creative Tools',
    twitterCard: 'summary_large_image',
    twitterTitle: `All Creative Tools | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Browse all free online tools for images, videos, PDFs, and AI creativity on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // TRENDING BLOGS
  'trending-blogs': {
    title: `Trending Blogs – Search #Blogs, #TechnicalBlogs & #AIBlogs | ${BRAND_SEO_TITLE}`,
    description:
      'Search and read Trending Blogs on ImgMojo across #Blogs, #TechnicalBlogs, #AIBlogs, and all *Blogs* hashtag topics.',
    keywords:
      'trending blogs, #Blogs, #TechnicalBlogs, #AIBlogs, technical blogs, AI blogs, blog search, ImgMojo blogs',
    canonical: `${BASE_URL}/trending-blogs`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Trending Blogs | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Search and explore trending blog articles tagged with #Blogs, #TechnicalBlogs, #AIBlogs, and more on ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'ImgMojo Trending Blogs',
    twitterCard: 'summary_large_image',
    twitterTitle: `Trending Blogs | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Search trending articles across #Blogs, #TechnicalBlogs, #AIBlogs, and all *Blogs* hashtag collections.',
    twitterImage: DEFAULT_OG_IMAGE,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'ImgMojo Trending Blogs',
      url: `${BASE_URL}/trending-blogs`,
      description:
        'Searchable collection of trending blogs tagged with #Blogs, #TechnicalBlogs, #AIBlogs, and other *Blogs* hashtags on ImgMojo.',
      publisher: { '@type': 'Organization', name: 'ImgMojo', url: BASE_URL },
    },
  },

  // SUPPORT ME
  support: {
    title: `Support me | ${BRAND_SEO_TITLE}`,
    description:
      'Support ImgMojo via Buy Me a Coffee or PhonePe UPI QR scanner to help us improve the platform, develop new AI-powered creative tools, and keep prompts and templates free.',
    keywords: 'support ImgMojo, support me, Buy Me a Coffee ImgMojo, donate ImgMojo, PhonePe QR ImgMojo',
    canonical: `${BASE_URL}/support`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Support Imgmojo | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Support ImgMojo via Buy Me a Coffee or PhonePe UPI QR to help us keep AI prompts, dynamic prompts, and political templates free for everyone.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Support ImgMojo',
    twitterCard: 'summary_large_image',
    twitterTitle: `Support Imgmojo | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Support ImgMojo via Buy Me a Coffee or PhonePe QR to help build free AI prompts, dynamic prompts, and creative tools.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // REPORT BUG & FEATURE REQUEST
  'report-bug': {
    title: `Report an Issue | ${BRAND_SEO_TITLE}`,
    description: 'Let us know if a prompt template, dynamic prompt, link, or page on ImgMojo is not working as expected.',
    keywords: 'report issue, ImgMojo support',
    canonical: `${BASE_URL}/report-bug`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Report an Issue | ${BRAND_SEO_TITLE}`,
    twitterTitle: `Report an Issue | ${BRAND_SEO_TITLE}`,
  },
  'feature-request': {
    title: `Request a Prompt or Template | ${BRAND_SEO_TITLE}`,
    description: 'Suggest a new dynamic prompt, free political poster template, festival theme, or viral AI prompt for ImgMojo.',
    keywords: 'request prompt, suggest dynamic prompt, suggest political template, ImgMojo',
    canonical: `${BASE_URL}/feature-request`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Request a Prompt or Template | ${BRAND_SEO_TITLE}`,
    twitterTitle: `Request a Prompt or Template | ${BRAND_SEO_TITLE}`,
  },
}

export interface PromptSeoOverride {
  title: string
  description: string
  keywords: string[]
  h1: string
}

/**
 * Per-prompt SEO overrides keyed by normalized prompt slug (without `.html`).
 */
export const PROMPT_SEO_OVERRIDES: Record<string, PromptSeoOverride> = {
  'guru-blessings-premanand-maharaj-ji': {
    title: 'Guru Blessings AI Photo with Premanand Maharaj Ji | ImgMojo',
    description:
      'Create a beautiful Guru Blessings AI photo with Premanand Maharaj Ji. Upload your picture, customize your saree colour and generate a realistic spiritual portrait using ChatGPT or Gemini.',
    keywords: [
      'Premanand Maharaj Ji AI photo',
      'Guru blessings AI photo',
      'Premanand Maharaj Ji with me',
      'AI spiritual photo generator',
      'Premanand Maharaj Ji photo prompt',
      'Guru blessings photo prompt',
      'AI devotional photo generator',
    ],
    h1: 'Guru Blessings – Premanand Maharaj Ji With Me AI Photo Prompt',
  },
}

export function getPromptSeoOverride(slug?: string): PromptSeoOverride | undefined {
  if (!slug) return undefined
  const normalized = slug.replace(/\.html$/i, '').trim().toLowerCase()
  return PROMPT_SEO_OVERRIDES[normalized]
}
