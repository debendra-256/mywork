/**
 * Centralized SEO Configuration for ImgMojo
 * Brand Title: ImgMojo – AI Prompt Library for Customizable Poster Templates & Viral Prompts
 */

export const BRAND_SEO_TITLE =
  'ImgMojo – AI Prompt Library for Customizable Poster Templates & Viral Prompts'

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
const DEFAULT_ROBOTS = 'index, follow, max-image-preview:large'

export const SEO_CONFIG: Record<string, SeoMetadata> = {
  // HOMEPAGE
  home: {
    title: BRAND_SEO_TITLE,
    description:
      'ImgMojo is an AI Prompt Library: choose your poster or photo template, customize it with your own details, and generate images or videos using the customized prompt in ChatGPT, Gemini, and other AI tools.',
    keywords:
      'ImgMojo, AI prompt library, customizable poster templates, AI poster creation prompt, political poster prompts, festival poster prompts, birthday poster prompts, AI video creation prompt, ChatGPT poster prompts, Gemini photo prompts, daily viral prompts',
    canonical: `${BASE_URL}/`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: BRAND_SEO_TITLE,
    ogDescription:
      'Choose your template, customize it, and generate images using the customized prompt in ChatGPT, Gemini, and other AI tools.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: BRAND_SEO_TITLE,
    twitterCard: 'summary_large_image',
    twitterTitle: BRAND_SEO_TITLE,
    twitterDescription:
      'Choose your template, customize it, and generate images using the customized prompt in ChatGPT, Gemini, and other AI tools.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // GLOBAL SEARCH
  search: {
    title: `Search Prompts | ${BRAND_SEO_TITLE}`,
    description:
      'Search ImgMojo for customizable AI poster templates, political poster prompts, festival greetings, birthday wishes, AI video prompts, and viral portrait ideas.',
    keywords:
      'search AI prompts, AI prompt library, customizable poster templates, political poster prompts, festival poster prompts, ImgMojo search',
    canonical: `${BASE_URL}/Globalsearch`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Search Prompts | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Choose your template, customize it, and generate images using the customized prompt by category, occasion, or hashtag.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `Search Prompts | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary_large_image',
    twitterTitle: `Search Prompts | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Browse and filter customizable AI poster templates, political posters, festival prompts, and daily viral prompts.',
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
      'Learn how ImgMojo works as an AI Prompt Library: choose your template, customize it, and generate images or videos with real example previews.',
    keywords:
      'about ImgMojo, AI prompt library, customizable poster templates, viral prompts, free poster templates',
    canonical: `${BASE_URL}/about`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `About Us | ${BRAND_SEO_TITLE}`,
    ogDescription:
      'Discover how ImgMojo organizes customizable AI poster templates and viral prompts with real example outputs.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `About Us | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary_large_image',
    twitterTitle: `About Us | ${BRAND_SEO_TITLE}`,
    twitterDescription:
      'Choose your template, customize it, and generate images using the customized prompt on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // CONTACT US
  contact: {
    title: `Contact Us | ${BRAND_SEO_TITLE}`,
    description:
      'Have questions, prompt template requests, feedback, or collaboration inquiries? Contact the ImgMojo team directly.',
    keywords: 'contact ImgMojo, prompt requests, feedback, ImgMojo support email',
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
      'Read how ImgMojo handles your privacy, photos, cookies, analytics, and advertising preferences when you browse AI poster templates and viral prompts.',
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
    ogDescription: 'Read the ImgMojo Disclaimer regarding AI poster templates and viral prompts.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: `Disclaimer | ${BRAND_SEO_TITLE}`,
    twitterCard: 'summary',
    twitterTitle: `Disclaimer | ${BRAND_SEO_TITLE}`,
    twitterDescription: 'Disclaimer for customizable AI poster templates and prompts on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // TERMS & CONDITIONS
  terms: {
    title: `Terms & Conditions | ${BRAND_SEO_TITLE}`,
    description:
      'Review the Terms & Conditions for choosing, customizing, and using AI poster templates and viral prompts on ImgMojo.',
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

  // REPORT BUG & FEATURE REQUEST
  'report-bug': {
    title: `Report an Issue | ${BRAND_SEO_TITLE}`,
    description: 'Let us know if a prompt template, link, or page on ImgMojo is not working as expected.',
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
    description: 'Suggest a new customizable AI poster template, political poster style, or viral prompt for ImgMojo.',
    keywords: 'request prompt, suggest template, ImgMojo',
    canonical: `${BASE_URL}/feature-request`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: `Request a Prompt or Template | ${BRAND_SEO_TITLE}`,
    twitterTitle: `Request a Prompt or Template | ${BRAND_SEO_TITLE}`,
  },
}
