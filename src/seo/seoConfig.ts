/**
 * Centralized SEO Configuration for ImgMojo
 * Focused on AI Poster Creation Prompts, AI Video Creation Prompts, and Free Templates.
 */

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
    title: 'ImgMojo – AI Poster Creation Prompts & AI Video Creation Prompts',
    description:
      'Explore daily viral AI poster creation prompts, AI video creation prompts, and free poster templates on ImgMojo. Copy tested prompts for ChatGPT, Gemini, and other AI generators with real example outputs.',
    keywords:
      'ImgMojo, Img Mojo, AI poster creation prompt, AI video creation prompt, AI photo prompts, AI video prompts, ChatGPT poster prompts, Gemini photo prompts, festival poster prompts, political poster prompts, birthday poster prompts, free poster templates, daily viral prompts',
    canonical: `${BASE_URL}/`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'ImgMojo – AI Poster Creation Prompts & AI Video Creation Prompts',
    ogDescription:
      'Copy ready-to-use AI poster creation prompts, AI video creation prompts, and free templates with example previews on ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageAlt: 'ImgMojo – AI Poster Creation Prompts & AI Video Creation Prompts',
    twitterCard: 'summary_large_image',
    twitterTitle: 'ImgMojo – AI Poster Creation Prompts & AI Video Creation Prompts',
    twitterDescription:
      'Daily viral AI poster creation prompts, AI video creation prompts, and free templates with example outputs.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // GLOBAL SEARCH
  search: {
    title: 'Search AI Poster & Video Prompts | ImgMojo',
    description:
      'Search ImgMojo for AI poster creation prompts, AI video creation prompts, festival banners, birthday wishes, and portrait ideas.',
    keywords:
      'search AI prompts, AI poster prompts, AI video prompts, political poster prompts, festival poster prompts, ImgMojo search',
    canonical: `${BASE_URL}/Globalsearch`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Search AI Poster & Video Prompts | ImgMojo',
    ogDescription: 'Find AI poster creation prompts and AI video creation prompts by category, style, or hashtag.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Search AI Poster & Video Prompts on ImgMojo',
    twitterCard: 'summary_large_image',
    twitterTitle: 'Search AI Poster & Video Prompts | ImgMojo',
    twitterDescription: 'Browse and filter AI poster creation prompts and AI video creation prompts.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // DIGITAL STORE
  store: {
    title: 'Digital Store – Premium Poster Packs & Guides | ImgMojo',
    description:
      'Browse digital poster packs, prompt collections, and practical creative guides on ImgMojo.',
    keywords: 'digital store, poster packs, prompt collections, practical guides, ImgMojo store',
    canonical: `${BASE_URL}/store`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Digital Store | ImgMojo',
    ogDescription: 'Digital poster packs and practical guides on ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'ImgMojo Digital Store',
    twitterCard: 'summary_large_image',
    twitterTitle: 'Digital Store | ImgMojo',
    twitterDescription: 'Digital poster packs and practical creative guides.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // ABOUT US
  about: {
    title: 'About Us – AI Poster & Video Prompts on ImgMojo',
    description:
      'Learn how ImgMojo curates AI poster creation prompts, AI video creation prompts, and free templates with real example previews.',
    keywords: 'about ImgMojo, AI poster creation prompts, AI video creation prompts, free poster templates',
    canonical: `${BASE_URL}/about`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'About Us | ImgMojo',
    ogDescription: 'Discover how ImgMojo organizes AI poster creation prompts, AI video prompts, and free templates.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'About ImgMojo',
    twitterCard: 'summary_large_image',
    twitterTitle: 'About Us | ImgMojo',
    twitterDescription: 'AI poster creation prompts, AI video creation prompts, and free templates on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // CONTACT US
  contact: {
    title: 'Contact Us – Get in Touch with ImgMojo',
    description:
      'Have questions, prompt requests, feedback, or collaboration inquiries? Contact the ImgMojo team directly.',
    keywords: 'contact ImgMojo, prompt requests, feedback, ImgMojo support email',
    canonical: `${BASE_URL}/contact`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Contact Us | ImgMojo',
    ogDescription: 'Send questions, prompt requests, or support inquiries to ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: 'Contact ImgMojo',
    twitterCard: 'summary_large_image',
    twitterTitle: 'Contact Us | ImgMojo',
    twitterDescription: 'Get in touch with the ImgMojo team.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // PRIVACY POLICY
  privacy: {
    title: 'Privacy Policy | ImgMojo',
    description:
      'Read how ImgMojo handles your privacy, photos, cookies, analytics, and advertising preferences when you browse AI poster and video prompts.',
    keywords: 'privacy policy, data protection, cookies, ImgMojo privacy',
    canonical: `${BASE_URL}/privacy`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Privacy Policy | ImgMojo',
    ogDescription: 'Read the official ImgMojo Privacy Policy.',
    ogImage: DEFAULT_OG_IMAGE,
    twitterCard: 'summary',
    twitterTitle: 'Privacy Policy | ImgMojo',
    twitterDescription: 'Learn how your privacy is respected on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // DISCLAIMER
  disclaimer: {
    title: 'Disclaimer | ImgMojo',
    description:
      'Important disclaimer covering AI-generated results, user responsibility, independent non-affiliation with third-party platforms, and external links on ImgMojo.',
    keywords: 'disclaimer, AI outputs disclaimer, trademark notice, ImgMojo disclaimer',
    canonical: `${BASE_URL}/disclaimer`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Disclaimer | ImgMojo',
    ogDescription: 'Read the ImgMojo Disclaimer regarding AI poster and video prompts.',
    ogImage: DEFAULT_OG_IMAGE,
    twitterCard: 'summary',
    twitterTitle: 'Disclaimer | ImgMojo',
    twitterDescription: 'Disclaimer for AI poster and video creation prompts on ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // TERMS & CONDITIONS
  terms: {
    title: 'Terms & Conditions | ImgMojo',
    description:
      'Review the Terms & Conditions for copying, customizing, and using AI poster creation prompts, AI video creation prompts, and templates on ImgMojo.',
    keywords: 'terms and conditions, usage guidelines, ImgMojo legal terms',
    canonical: `${BASE_URL}/terms`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
    ogTitle: 'Terms & Conditions | ImgMojo',
    ogDescription: 'Review the Terms & Conditions for using ImgMojo.',
    ogImage: DEFAULT_OG_IMAGE,
    twitterCard: 'summary',
    twitterTitle: 'Terms & Conditions | ImgMojo',
    twitterDescription: 'Official Terms & Conditions for ImgMojo.',
    twitterImage: DEFAULT_OG_IMAGE,
  },

  // REPORT BUG & FEATURE REQUEST
  'report-bug': {
    title: 'Report an Issue | ImgMojo',
    description: 'Let us know if a prompt, link, or page on ImgMojo is not working as expected.',
    keywords: 'report issue, ImgMojo support',
    canonical: `${BASE_URL}/report-bug`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
  },
  'feature-request': {
    title: 'Request a Prompt or Template | ImgMojo',
    description: 'Suggest a new AI poster prompt, AI video prompt, or template style for ImgMojo.',
    keywords: 'request prompt, suggest template, ImgMojo',
    canonical: `${BASE_URL}/feature-request`,
    author: DEFAULT_AUTHOR,
    robots: DEFAULT_ROBOTS,
    ogType: 'website',
  },
}
