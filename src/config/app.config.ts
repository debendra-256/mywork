const env = import.meta.env

function normalizeBaseUrl(value: string | undefined): string {
  return (value ?? '').trim().replace(/\/+$/, '')
}

const communitySettings: {
  whatsappPhone: string
  instagramUsername: string
  instagramUrl: string
  facebookPageId: string
  facebookUrl: string
  telegramUsername: string
  telegramUrl: string
  buyMeACoffeeUrl: string
} = {
  // Add the community IDs here. WhatsApp must include the country code, digits only.
  whatsappPhone: '',
  instagramUsername: 'imgmojo',
  instagramUrl: 'https://instagram.com/imgmojo',
  facebookPageId: 'imgmojo',
  facebookUrl: 'https://www.facebook.com/imgmojo',
  telegramUsername: '',
  telegramUrl: 'https://web.telegram.org/a/#-1004392723031',
  buyMeACoffeeUrl: 'https://buymeacoffee.com/imgmojo',
}

const CURRENT_BLOG_ID = '7320184749093787409'
const CURRENT_CLIENT_ID = '422817864573-7dds0taiqk26f26r3u2dgiapggp4h9qc.apps.googleusercontent.com'
const PUBLIC_BLOGGER_API_KEY = 'AIzaSyCj2wg9a-JBEkSlMw2gIt80oswPzNftsdY'

function resolveBlogId(val?: string): string {
  const clean = val?.trim()
  if (!clean || clean === '1194691713972639537') return CURRENT_BLOG_ID
  return clean
}

function resolveClientId(val?: string): string {
  const clean = val?.trim()
  if (!clean || clean.startsWith('654724034712-')) return CURRENT_CLIENT_ID
  return clean
}

/** Central, typed configuration shared by app features and adapters. Never put secrets here. */
export const appConfig = Object.freeze({
  appName: 'ImgMojo',
  adminDisplayName: env.VITE_ADMIN_DISPLAY_NAME?.trim() || 'Creator',
  siteUrl: normalizeBaseUrl(env.VITE_SITE_URL),
  contentProvider: env.VITE_CONTENT_PROVIDER === 'blogger' ? 'blogger' : env.VITE_CONTENT_PROVIDER === 'wordpress' ? 'wordpress' : 'demo',
  contentMode: env.VITE_CONTENT_MODE === 'blog' ? 'blog' : 'prompts',
  wordpress: Object.freeze({
    apiUrl: normalizeBaseUrl(env.VITE_WORDPRESS_API_URL),
    rankMathApiUrl: normalizeBaseUrl(env.VITE_RANK_MATH_API_URL),
  }),
  blogger: Object.freeze({
    apiUrl: normalizeBaseUrl(env.VITE_BLOGGER_API_URL) || 'https://www.googleapis.com/blogger/v3',
    blogId: resolveBlogId(env.VITE_BLOGGER_BLOG_ID),
    clientId: resolveClientId(env.VITE_BLOGGER_CLIENT_ID),
    // Browser-visible by design; restrict this key to Blogger API + approved origins in Google Cloud.
    apiKey: env.VITE_BLOGGER_API_KEY?.trim() || PUBLIC_BLOGGER_API_KEY,
  }),
  analytics: Object.freeze({ measurementId: env.VITE_GA_MEASUREMENT_ID?.trim() || '' }),
  supportEmail: env.VITE_SUPPORT_EMAIL?.trim() || 'imgmojo@gmail.com',
  social: Object.freeze({
    // Public OAuth client identifiers. The matching secrets stay on the server.
    googleClientId: resolveClientId(env.VITE_GOOGLE_CLIENT_ID) || resolveClientId(env.VITE_BLOGGER_CLIENT_ID),
    facebookAppId: env.VITE_FACEBOOK_APP_ID?.trim() || '',
  }),
  community: Object.freeze(communitySettings),
  promptSharing: Object.freeze({
    messaging: Object.freeze([
      Object.freeze({ id: 'whatsapp', label: 'WhatsApp', baseUrl: 'https://wa.me/' }),
      Object.freeze({ id: 'telegram', label: 'Telegram', baseUrl: 'https://t.me/share/url' }),
    ]),
    aiTools: Object.freeze([
      Object.freeze({ id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com/' }),
      Object.freeze({ id: 'gemini', label: 'Gemini', url: 'https://gemini.google.com/app' }),
      Object.freeze({ id: 'google-flow', label: 'Google Flow', url: 'https://labs.google/fx/tools/flow' }),
      Object.freeze({ id: 'claude', label: 'Claude', url: 'https://claude.ai/new' }),
      Object.freeze({ id: 'copilot', label: 'Microsoft Copilot', url: 'https://copilot.microsoft.com/' }),
      Object.freeze({ id: 'perplexity', label: 'Perplexity', url: 'https://www.perplexity.ai/' }),
      Object.freeze({ id: 'midjourney', label: 'Midjourney', url: 'https://www.midjourney.com/' }),
    ]),
  }),
  storage: Object.freeze({
    localPromptsKey: env.VITE_LOCAL_PROMPTS_STORAGE_KEY?.trim() || 'imgmojo:local-prompts',
    sideMenusKey: env.VITE_SIDE_MENUS_STORAGE_KEY?.trim() || 'imgmojo:side-menus',
  }),
  pagination: Object.freeze({ pageSize: 20 }),
})

export type AppConfig = typeof appConfig
