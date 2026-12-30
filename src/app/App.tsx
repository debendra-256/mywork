import { createContext, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Copy, DatabaseBackup, Download, Facebook, FileText, Video, Flame, Heart, Home, ImagePlus, Images, Instagram, KeyRound, Layers, LayoutDashboard, LayoutGrid, Linkedin, Lock, LockOpen, LogOut, Mail, Maximize2, Menu, MessageCircle, Move, Play, Plus, RotateCcw, Search, Share2, ShieldCheck, SlidersHorizontal, Sparkles, Store, Sun, Trash2, Twitter, Upload, X, Zap, ZoomIn, ZoomOut } from 'lucide-react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { appConfig } from '../config/app.config'
import { toolLoaders, type ToolDefinition } from '../config/ToolsConfig'
import { ToolGlyph } from '../config/toolIcons'
import { TOOLS_CONFIG_PATH, useToolSettings, useTools } from '../config/toolSettings'
import { saveSiteTheme, useSiteTheme } from '../theme/siteTheme'
import { useSidebarVisible } from '../tools/sidebar/sidebarSettings'
import { themeList, type ThemeId } from '../theme/themes'
import { HomeLanding } from '../landing/Landing'
import { AiModelsMarquee } from '../landing/AiModelsMarquee'
import { ToolSurface } from '../tools/toolRuntime'
import { promptCatalog, promptCategories } from '../data/prompt-catalog'
import { createPromptRepository } from '../data/prompt-repository'
import { downloadImageFile, imageAtWidth, responsiveImage } from '../data/prompt-image'
import { engagementFor, useEngagement, type EngagementCounts } from '../data/prompt-engagement'
import { clearBloggerSession, connectBlogger, getBloggerAccessTokenIfAvailable, hasBloggerSession } from '../data/blogger-auth'
import { getPromptBloggerDraftMetadata, parseBloggerEditUrl, promptBloggerDraft, publishPromptToBlogger } from '../data/blogger-publisher'
import { publishPdfProduct } from '../data/digital-products'
import { loadStoreSnapshot, storeAction } from '../data/store-admin'
import { loadCustomerSession, redeemLicenseCode, signIn, signInWithProvider, signOut, signUp, useCustomer } from '../data/customer-auth'
import { loadSocialProviders, mountGoogleSignInButton, requestFacebookToken, type SocialProviderFlags } from '../data/social-login'
import { WATERMARK_BENEFIT, productPrice, type StoreFeature, type StoreProduct, type StoreSnapshot } from '../domain/store'
import { createMenuItemId, defaultSideMenus, type SideMenuSection } from '../data/side-menus'
import { TRENDING_TODAY_CONFIG_PATH, useTrendingTodaySettings } from '../data/trending-today'
import {
  buildPromptLibraryCategories,
  hasPromptLibraryHashtag,
  PROMPT_LIBRARY_CONFIG_PATH,
  savePromptLibraryVisible,
  usePromptLibrarySettingsStatus,
  usePromptLibraryVisible,
  type PromptLibraryCategoryId,
} from '../data/prompt-library'
import { expandPromptSections, hasAiBlogsHashtag, hasBlogsHashtag, hasHashTag, isPosterPrompt, promptHref, promptLabels, promptTags, type Prompt } from '../domain/prompt'
import {
  classifyPoliticalPoster,
  collectPoliticalCategories,
  DAILY_VIRAL_FILTER,
  getPoliticalCategoryLabel,
  parsePoliticalCategoryFilter,
} from '../domain/political-categories'
import { useInView, whenIdle } from './useInView'
import { InfoPage, type InfoKind } from './InfoPage'
import AboutUs from './Pages/AboutUs'
import ContactUs from './Pages/ContactUs'
import Disclaimer from './Pages/Disclaimer'
import PrivacyPolicy from './Pages/PrivacyPolicy'
import TermsConditions from './Pages/TermsConditions'
import SupportMe from './Pages/SupportMe'
import EventsPosterPage from './Pages/EventsPosterPage'
import AiBlogsPage from './Pages/AiBlogsPage'
import TrendingBlogsPage from './Pages/TrendingBlogsPage'
import AllToolsPage from './Pages/AllToolsPage'
import { TrendingBlogsSection } from './TrendingBlogsSection'
import { BlogPostView } from './BlogPostView'
import { SocialFollowPopup } from './SocialFollowPopup'
import { notifyTeleprompterRouteChange } from '../tools/screen-recorder/teleprompterBootstrap'
import { notifyCameraOverlayRouteChange } from '../tools/screen-recorder/cameraBootstrap'
import { SeoHead } from '../seo/SeoHead'
import { BRAND_SEO_TITLE, SEO_CONFIG, getPromptSeoOverride } from '../seo/seoConfig'
import { CustomizedPosterGuide } from './CustomizedPosterGuide'
import { PromptLibraryGuide } from './PromptLibraryGuide'
import { MultiPromptBlogView } from './MultiPromptBlogView'
import { FormattedPromptBox } from './FormattedPromptBox'
import { BloggerCommonText } from './BloggerCommonText'
import { BloggerArticleSection } from './BloggerArticleSection'
import { PromptLibraryHeroBanner, PromptLibraryStudioView } from './WorldTourPromptView'
import { ImgMojoLoadingScreen, useTimedLoadingOverlay } from './ImgMojoLoadingScreen'
import { isWorldTourPromptSlug } from '../data/landmark-icons'
import {
  applyPromptCustomizations,
  parsePromptPlaceholders,
  PromptVariableField,
  type PromptPlaceholder,
} from './PromptVariableField'
import {
  DynamicPromptsLandingPage,
  PoliticalTemplatesLandingPage,
  PromptsLandingPage,
} from './SeoLandingPages'

const PromptsContext = createContext<Prompt[]>(promptCatalog)

const promptRepository = createPromptRepository({
  contentProvider: appConfig.contentProvider,
  wordpressApiUrl: appConfig.wordpress.apiUrl,
  blogger: appConfig.blogger,
  pageSize: appConfig.pagination.pageSize,
})

function openNewBloggerPost() {
  const { blogId } = promptBloggerDraft
  window.open(`https://www.blogger.com/blog/posts/${encodeURIComponent(blogId)}`, '_blank', 'noopener,noreferrer')
}

export function TelegramIcon({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  )
}

function CoffeeSupportIcon({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 4v2.2" />
      <path d="M10.5 4v2.2" />
      <path d="M14 4v2.2" />
      <path d="M4.5 9.5h12.2v5.8a4.2 4.2 0 0 1-4.2 4.2H8.7a4.2 4.2 0 0 1-4.2-4.2V9.5z" />
      <path d="M16.7 10.5h1.5a2.6 2.6 0 0 1 0 5.2h-1.5" />
    </svg>
  )
}

const navGlyphs = { library: Images, trending: Flame, latest: Clock3, saved: Bookmark, categories: LayoutGrid, store: Store, how: Play, dashboard: LayoutDashboard }

interface NavItem {
  label?: string
  group?: string
  toolId?: string
  href?: string
  /** Scrolls to an element id on the home page. */
  jump?: string
  /** Applies a library filter on the home page. */
  filter?: string
  glyph?: keyof typeof navGlyphs
}

/** The top-bar navigation: Home, Tools, PromptLibrary, Blogs, About Us, Contact Us. */
const NAV_SECTIONS: { id: string; label: string; href?: string; toolId?: string; items?: NavItem[]; isPromptLibrary?: boolean }[] = [
  { id: 'home', label: 'Home', href: '/' },
  {
    id: 'tools',
    label: 'Tools',
    items: [
      { group: 'Image', toolId: 'collage' },
      { toolId: 'poster' },
      { toolId: 'compress-image' },
      { toolId: 'image-resizer' },
      { toolId: 'image-converter' },
      { toolId: 'image-cropper' },
      { toolId: 'remove-object' },
      { toolId: 'watermark-remover' },
      { toolId: 'passport-photo' },
      { group: 'PDF', toolId: 'resume-builder' },
      { toolId: 'unlock-pdf' },
      { toolId: 'certificate-generator' },
      { toolId: 'cricket-scorecard' },
      { group: 'Video', toolId: 'screen-recorder' },
      { toolId: 'shorts' },
      { toolId: 'blur-video' },
      { group: 'Writing', toolId: 'fakechat' },
      { toolId: 'emoji-text' },
      { toolId: 'get-emoji' },
      { group: 'File', toolId: 'qr-code' },
      { toolId: 'video-downloader' },
      { group: 'AI & Utilities', toolId: 'prompt-generator' },
      { toolId: 'mindcloud' },
    ],
  },
  { id: 'prompt-library', label: 'Prompt Library', href: '/Globalsearch?filter=PromptLibrary', isPromptLibrary: true },
  { id: 'ai-blogs', label: 'Blogs', href: '/ai-blogs' },
  { id: 'about', label: 'About Us', href: '/about' },
  { id: 'contact', label: 'Contact Us', href: '/contact' },
]

const TOOL_MEGA_GROUPS = [
  {
    id: 'image',
    title: 'Image Tools',
    icon: ImagePlus,
    viewAllHref: '/collage',
    items: [
      { toolId: 'collage', label: 'Photo & Video Editor' },
      { toolId: 'poster', label: 'Create Poster' },
      { toolId: 'compress-image', label: 'Compress Image' },
      { toolId: 'image-resizer', label: 'Image Resizer' },
      { toolId: 'image-converter', label: 'Image Converter' },
      { toolId: 'image-cropper', label: 'Image Cropper' },
      { toolId: 'remove-object', label: 'Remove Object' },
      { toolId: 'watermark-remover', label: 'Watermark Remover' },
    ],
  },
  {
    id: 'pdf',
    title: 'PDF Tools',
    icon: FileText,
    viewAllHref: '/unlock-pdf',
    items: [
      { toolId: 'resume-builder', label: 'Resume Builder' },
      { toolId: 'unlock-pdf', label: 'Unlock PDF' },
      { toolId: 'certificate-generator', label: 'Certificate Generator' },
      { toolId: 'cricket-scorecard', label: 'Cricket Scorecard' },
      { label: 'Digital PDF Store', href: '/store?type=pdf', glyph: 'store' as const },
    ],
  },
  {
    id: 'video',
    title: 'Video Tools',
    icon: Play,
    viewAllHref: '/shorts',
    items: [
      { toolId: 'screen-recorder', label: 'Screen Recorder' },
      { toolId: 'shorts', label: 'YouTube to Shorts' },
      { toolId: 'blur-video', label: 'Blur Video' },
      { toolId: 'video-downloader', label: 'Video Downloader' },
    ],
  },
  {
    id: 'ai',
    title: 'AI & Utilities',
    icon: Sparkles,
    viewAllHref: '/prompt-generator',
    items: [
      { toolId: 'prompt-generator', label: 'Prompt Generator' },
      { toolId: 'mindcloud', label: 'Mind Cloud Map' },
      { toolId: 'qr-code', label: 'QR Code Generator' },
    ],
  },
  {
    id: 'writing',
    title: 'Writing & Chat',
    icon: MessageCircle,
    viewAllHref: '/fakechat',
    items: [
      { toolId: 'fakechat', label: 'Fake Chat Mockup' },
      { toolId: 'emoji-text', label: 'Emoji Text Generator' },
      { toolId: 'get-emoji', label: 'GetEmoji' },
    ],
  },
]

function PromptLibraryCategoryIcon({ id }: { id: PromptLibraryCategoryId }) {
  if (id === 'general') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M10.5 3.5L12.3 8.7L17.5 10.5L12.3 12.3L10.5 17.5L8.7 12.3L3.5 10.5L8.7 8.7L10.5 3.5Z"
          stroke="#7c3aed"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M18.5 3.5L19.2 5.3L21 6L19.2 6.7L18.5 8.5L17.8 6.7L16 6L17.8 5.3L18.5 3.5Z"
          fill="#7c3aed"
        />
        <circle cx="17.5" cy="17.5" r="1.3" fill="#7c3aed" />
      </svg>
    )
  }
  if (id === 'cricket') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {/* Green cricket bat */}
        <path
          d="M15.8 3.2L20.2 7.6L11.2 16.6C10.5 17.3 9.4 17.3 8.7 16.6L6.8 14.7C6.1 14 6.1 12.9 6.8 12.2L15.8 3.2Z"
          fill="#16a34a"
        />
        <path
          d="M7.8 15.6L4.2 19.2C3.8 19.6 3.8 20.2 4.2 20.6C4.6 21 5.2 21 5.6 20.6L9.2 17"
          stroke="#15803d"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Red cricket ball */}
        <circle cx="17.5" cy="17.2" r="3.4" fill="#dc2626" />
        <path d="M15.5 15.6C16.8 16.4 17.8 17.4 18.6 18.8" stroke="#fecaca" strokeWidth="1" strokeLinecap="round" />
      </svg>
    )
  }
  if (id === 'political') {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 3L3 8V10H21V8L12 3Z" fill="#e11d48" />
        <rect x="5" y="11.5" width="2.2" height="6.5" rx="0.8" fill="#e11d48" />
        <rect x="9.1" y="11.5" width="2.2" height="6.5" rx="0.8" fill="#e11d48" />
        <rect x="13.2" y="11.5" width="2.2" height="6.5" rx="0.8" fill="#e11d48" />
        <rect x="17.2" y="11.5" width="2.2" height="6.5" rx="0.8" fill="#e11d48" />
        <rect x="3" y="19" width="18" height="2.2" rx="1" fill="#e11d48" />
      </svg>
    )
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.8" stroke="#2563eb" strokeWidth="2.1" />
      <circle cx="8.5" cy="10.5" r="2" fill="#2563eb" />
      <path d="M5.5 15.8C5.9 14.2 7 13.4 8.5 13.4C10 13.4 11.1 14.2 11.5 15.8" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M13.8 10H18.2M13.8 13.8H17.2" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function PromptLibraryItemIcon({
  categoryId,
  label,
  slug,
}: {
  categoryId: PromptLibraryCategoryId
  label: string
  slug: string
}) {
  const key = `${label} ${slug}`.toLowerCase()

  if (categoryId === 'passport') {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4.5" y="2.5" width="15" height="19" rx="2.6" fill="#6d28d9" />
        <circle cx="12" cy="10.8" r="3.6" stroke="#ffffff" strokeWidth="1.5" />
        <ellipse cx="12" cy="10.8" rx="1.6" ry="3.6" stroke="#ffffff" strokeWidth="1.2" />
        <path d="M8.5 10.8H15.5M8.5 17.2H15.5" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    )
  }

  if (categoryId === 'cricket') {
    if (key.includes('tribute') || key.includes('award') || key.includes('medal')) {
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="9.5" r="5.5" stroke="#f59e0b" strokeWidth="2.1" fill="#fef3c7" />
          <circle cx="12" cy="9.5" r="2.1" fill="#f59e0b" />
          <path d="M9 14.3L7.8 21L12 18.8L16.2 21L15 14.3" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    }
    if (key.includes('birthday') || key.includes('calendar')) {
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="2.8" stroke="#f59e0b" strokeWidth="2" />
          <path d="M8 3V6.5M16 3V6.5M3.5 9.5H20.5" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 12.2L12.8 14L14.7 14.2L13.3 15.5L13.7 17.4L12 16.4L10.3 17.4L10.7 15.5L9.3 14.2L11.2 14L12 12.2Z" fill="#f59e0b" />
        </svg>
      )
    }
    if (key.includes('born') || key.includes('play') || key.includes('run')) {
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="14.5" cy="5" r="2.2" fill="#f59e0b" />
          <path
            d="M8.5 11.2L11.8 9.2L14.5 11.5L17.8 10.2M11.8 9.2L10.5 14.5L14.2 16.2L13.5 20.5M10.5 14.5L6.5 18.8"
            stroke="#f59e0b"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    }
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 4H17V10C17 12.8 14.8 15 12 15C9.2 15 7 12.8 7 10V4Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
        <path d="M7 6H4.5C4.5 9 5.5 10.8 7 11M17 6H19.5C19.5 9 18.5 10.8 17 11" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
        <path d="M12 15V19M8.5 19.5H15.5" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    )
  }

  if (categoryId === 'political') {
    if (key.includes('birthday') || key.includes('wish') || key.includes('cake')) {
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="11.5" width="16" height="8.5" rx="2.2" stroke="#e11d48" strokeWidth="1.9" />
          <path d="M4 15.2C5.6 16.5 7.4 16.5 9 15.2C10.6 16.5 12.4 16.5 14 15.2C15.6 16.5 17.4 16.5 20 15.2" stroke="#e11d48" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8.5 11.5V8.5M12 11.5V8.5M15.5 11.5V8.5" stroke="#e11d48" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="8.5" cy="6.2" r="1" fill="#e11d48" />
          <circle cx="12" cy="6.2" r="1" fill="#e11d48" />
          <circle cx="15.5" cy="6.2" r="1" fill="#e11d48" />
        </svg>
      )
    }
    if (key.includes('leader') || key.includes('portrait') || key.includes('people')) {
      return (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="8.5" r="2.6" stroke="#e11d48" strokeWidth="1.9" />
          <path d="M7.5 18.5C7.8 15.8 9.6 14.3 12 14.3C14.4 14.3 16.2 15.8 16.5 18.5" stroke="#e11d48" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="6" cy="10.5" r="1.8" stroke="#e11d48" strokeWidth="1.7" />
          <path d="M3 18C3.2 16 4.4 14.9 6 14.9" stroke="#e11d48" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="18" cy="10.5" r="1.8" stroke="#e11d48" strokeWidth="1.7" />
          <path d="M21 18C20.8 16 19.6 14.9 18 14.9" stroke="#e11d48" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    }
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="4.5" width="18" height="15" rx="2.6" stroke="#e11d48" strokeWidth="1.9" />
        <circle cx="8.5" cy="9.5" r="1.5" fill="#e11d48" />
        <path d="M3.8 17L9 12.2L12.5 15.2L15.6 12.5L20.2 17" stroke="#e11d48" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  // General Prompts icons
  if (key.includes('whatsapp') || key.includes('sticker')) {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2.5C6.75 2.5 2.5 6.75 2.5 12C2.5 13.75 2.97 15.39 3.81 16.8L2.6 21.2L7.05 19.95C8.4 20.68 9.9 21.1 12 21.1C17.25 21.1 21.5 16.85 21.5 11.6C21.5 6.35 17.25 2.5 12 2.5Z"
          fill="#25d366"
        />
        <path
          d="M16.1 14.2C15.8 14.1 14.6 13.5 14.4 13.4C14.2 13.3 14 13.3 13.8 13.5C13.6 13.8 13.2 14.3 13 14.5C12.9 14.7 12.7 14.7 12.5 14.6C12.2 14.5 11.4 14.2 10.5 13.4C9.8 12.7 9.3 11.9 9.1 11.6C9 11.4 9.1 11.2 9.2 11.1C9.4 11 9.5 10.8 9.6 10.7C9.7 10.5 9.8 10.4 9.9 10.2C10 10 9.9 9.9 9.9 9.8C9.8 9.6 9.3 8.4 9.1 7.9C8.9 7.4 8.7 7.5 8.5 7.5H8C7.8 7.5 7.6 7.6 7.4 7.8C7.1 8.1 6.5 8.7 6.5 9.9C6.5 11.1 7.4 12.3 7.5 12.4C7.6 12.6 9.3 15.1 11.8 16.2C12.4 16.5 12.9 16.6 13.2 16.7C13.8 16.9 14.4 16.9 14.8 16.8C15.3 16.7 16.3 16.2 16.5 15.6C16.7 15 16.7 14.5 16.6 14.4C16.6 14.3 16.4 14.3 16.1 14.2Z"
          fill="#ffffff"
        />
      </svg>
    )
  }
  if (key.includes('political') || key.includes('leader') || key.includes('portrait')) {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="8.2" r="3.4" stroke="#6d28d9" strokeWidth="1.9" />
        <path d="M5.5 19.2C6 15.8 8.5 14 12 14C15.5 14 18 15.8 18.5 19.2" stroke="#6d28d9" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    )
  }
  if (key.includes('retro') || key.includes('1980') || key.includes('camera')) {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4.5 7.5H7.6L9.2 5H14.8L16.4 7.5H19.5C20.6 7.5 21.5 8.4 21.5 9.5V17.5C21.5 18.6 20.6 19.5 19.5 19.5H4.5C3.4 19.5 2.5 18.6 2.5 17.5V9.5C2.5 8.4 3.4 7.5 4.5 7.5Z" stroke="#6d28d9" strokeWidth="1.9" strokeLinejoin="round" />
        <circle cx="12" cy="13.3" r="3.1" stroke="#6d28d9" strokeWidth="1.9" />
      </svg>
    )
  }
  if (key.includes('passport') || key.includes('id')) {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="#6d28d9" strokeWidth="1.9" />
        <circle cx="8.5" cy="10.5" r="1.8" fill="#6d28d9" />
        <path d="M5.8 15.5C6.2 14.1 7.2 13.4 8.5 13.4C9.8 13.4 10.8 14.1 11.2 15.5" stroke="#6d28d9" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M13.5 10.2H18M13.5 13.8H17" stroke="#6d28d9" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    )
  }
  if (key.includes('festival') || key.includes('event') || key.includes('calendar')) {
    return (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.6" stroke="#6d28d9" strokeWidth="1.9" />
        <path d="M8 3V6.5M16 3V6.5M3.5 9.5H20.5" stroke="#6d28d9" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M12 12L12.7 13.8L14.5 14L13.1 15.2L13.5 17L12 16L10.5 17L10.9 15.2L9.5 14L11.3 13.8L12 12Z" fill="#6d28d9" />
      </svg>
    )
  }
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="4.5" width="18" height="15" rx="2.6" stroke="#6d28d9" strokeWidth="1.9" />
      <circle cx="8.5" cy="9.5" r="1.5" fill="#6d28d9" />
      <path d="M3.8 17L9 12.2L12.5 15.2L15.6 12.5L20.2 17" stroke="#6d28d9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Category dropdowns in the top bar, styled after classic AI tool menus. */
function TopMenu({
  onJump,
  onFilter,
  signedIn,
  prompts = [],
}: {
  onJump?: (id: string) => void
  onFilter?: (filter: string) => void
  signedIn: boolean
  prompts?: Prompt[]
}) {
  const [open, setOpen] = useState<string | null>(null)
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; width: number } | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const portalMenuRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { utility, libraryMenu, feature } = useTools()
  const promptLibraryCategories = useMemo(() => buildPromptLibraryCategories(prompts), [prompts])

  useEffect(() => {
    setOpen(null)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (ref.current?.contains(target) || portalMenuRef.current?.contains(target)) return
      setOpen(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
    }
    const onScrollOrResize = (event: Event) => {
      if (event.type === 'scroll') {
        const target = event.target
        if (portalMenuRef.current && target instanceof Node && portalMenuRef.current.contains(target)) return
        const isPageScroll =
          target === window ||
          target === document ||
          target === document.documentElement ||
          target === document.body
        const isNavAncestor = target instanceof Node && Boolean(ref.current && target.contains(ref.current))
        if (!isPageScroll && !isNavAncestor) return
      }
      setOpen(null)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onScrollOrResize)
    window.addEventListener('scroll', onScrollOrResize, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onScrollOrResize)
      window.removeEventListener('scroll', onScrollOrResize, true)
    }
  }, [open])
  const tools = new Map([...utility, ...libraryMenu, ...feature].map((tool) => [tool.id, tool]))
  const toggleSection = (sectionId: string, button: HTMLButtonElement) => {
    if (open === sectionId) {
      setOpen(null)
      return
    }
    const rect = button.getBoundingClientRect()
    const isPromptLibraryMega = sectionId === 'prompt-library'
    const isToolsMega = sectionId === 'tools'
    const width = isToolsMega
      ? Math.min(1120, Math.max(300, window.innerWidth - 32))
      : isPromptLibraryMega
        ? Math.min(1020, Math.max(300, window.innerWidth - 32))
        : Math.min(272, Math.max(220, window.innerWidth - 24))
    const preferredLeft =
      isPromptLibraryMega || isToolsMega
        ? Math.round((window.innerWidth - width) / 2)
        : rect.left
    const left = Math.max(16, Math.min(preferredLeft, window.innerWidth - width - 16))
    setMenuPos({ top: rect.bottom + 9, left, width })
    setOpen(sectionId)
  }
  const pick = (item: NavItem) => {
    setOpen(null)
    const tool = item.toolId ? tools.get(item.toolId) : undefined
    if (tool && tool.enabled === false) return
    if (tool?.placement === 'utility') {
      try { window.sessionStorage.setItem('imgmojo:open-utility', tool.id) } catch { /* The utility panel just won't auto-open. */ }
      if (window.location.pathname === '/') window.dispatchEvent(new Event('imgmojo:open-utility'))
      else navigate('/')
      return
    }
    if (item.jump) {
      if (window.location.pathname === '/') onJump?.(item.jump)
      else navigate(`/#${item.jump}`)
      return
    }
    if (item.filter) {
      if (window.location.pathname === '/') onFilter?.(item.filter)
      else navigate('/?filter=' + encodeURIComponent(item.filter))
      return
    }
    const target = tool?.href ?? (item.href === '/login' && signedIn ? '/admin' : item.href)
    if (target) navigate(target)
  }
  const isLinkActive = (sectionId: string, href?: string) => {
    const path = location.pathname.toLowerCase()
    if (sectionId === 'home') return path === '/'
    if (sectionId === 'prompt-library') return path.startsWith('/globalsearch') || path.startsWith('/prompt-library')
    if (sectionId === 'ai-blogs') return path.startsWith('/ai-blogs') || path.startsWith('/trending-blogs')
    if (href) return path === href.toLowerCase()
    return false
  }
  return <div className="top-cats" ref={ref}>{NAV_SECTIONS.map((section) => {
    if (section.isPromptLibrary) {
      const isOpen = open === section.id
      const isActive = isLinkActive(section.id, section.href)
      return <div className="top-cat" key={section.id}>
        <button
          type="button"
          className={`top-cat-btn is-prompt-library ${isOpen ? 'is-open' : ''} ${isActive ? 'active' : ''}`}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          onClick={(event) => toggleSection(section.id, event.currentTarget)}
        >
          {section.label}
          <ChevronDown size={14} />
        </button>
        {isOpen && menuPos && typeof document !== 'undefined' && createPortal(
          <div
            ref={portalMenuRef}
            className="top-cat-menu prompt-library-mega-menu"
            role="menu"
            aria-label="PromptLibrary Categories"
            style={{ position: 'fixed', top: menuPos.top, left: menuPos.left, width: menuPos.width, zIndex: 140 }}
          >
            <div className="pl-mega-grid">
              {promptLibraryCategories.map((cat) => (
                <div className={`pl-mega-card pl-mega-card-${cat.id}`} key={cat.id}>
                  <div className="pl-mega-card-head">
                    <span className="pl-mega-card-icon" aria-hidden="true">
                      <PromptLibraryCategoryIcon id={cat.id} />
                    </span>
                    <span className="pl-mega-card-title">{cat.title}</span>
                  </div>
                  <div className="pl-mega-card-list">
                    {cat.items.map((libItem) => (
                      <Link
                        role="menuitem"
                        className="pl-mega-link"
                        key={`${cat.id}-${libItem.slug}`}
                        to={libItem.href}
                        onClick={() => setOpen(null)}
                      >
                        <span className="pl-mega-link-icon" aria-hidden="true">
                          <PromptLibraryItemIcon
                            categoryId={cat.id}
                            label={libItem.label}
                            slug={libItem.slug}
                          />
                        </span>
                        <span className="pl-mega-link-label">{libItem.label}</span>
                      </Link>
                    ))}
                  </div>
                  <Link
                    role="menuitem"
                    className="pl-mega-view-all"
                    to={cat.viewAllHref}
                    onClick={() => setOpen(null)}
                  >
                    <span>{cat.viewAllLabel}</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              ))}
            </div>
          </div>,
          document.body
        )}
      </div>
    }
    if (!section.items) {
      if (section.toolId && !tools.has(section.toolId)) return null
      const isActive = isLinkActive(section.id, section.href)
      return <Link key={section.id} className={`top-nav-link ${isActive ? 'active' : ''}`} to={section.href ?? '/'} onClick={() => setOpen(null)}>{section.label}</Link>
    }
    const items = section.items
      .map((item) => ({ item, tool: item.toolId ? tools.get(item.toolId) : undefined }))
      .filter(({ item, tool }) => (item.toolId ? Boolean(tool && tool.enabled !== false) : Boolean(item.label)))
    if (!items.length) return null
    return <div className="top-cat" key={section.id}>
      <button type="button" className={`top-cat-btn ${section.id === 'tools' ? 'is-tools' : ''} ${open === section.id ? 'is-open' : ''}`} aria-expanded={open === section.id} aria-haspopup="menu" onClick={(event) => section.id === 'tools' ? toggleSection(section.id, event.currentTarget) : setOpen(open === section.id ? null : section.id)}>{section.label}<ChevronDown size={14} /></button>
      {open === section.id && (section.id === 'tools' ? (
        menuPos && typeof document !== 'undefined' && createPortal(
          <div
            ref={portalMenuRef}
            className="top-cat-menu tools-mega-menu"
            role="menu"
            aria-label="Tools"
            style={{ position: 'fixed', top: menuPos.top, left: menuPos.left, width: menuPos.width, zIndex: 140 }}
          >
            {TOOL_MEGA_GROUPS.map((group) => {
              const GroupIcon = group.icon
              const availableItems = group.items.filter((item) => {
                if (!item.toolId) return true
                const tool = tools.get(item.toolId)
                return Boolean(tool && tool.enabled !== false)
              })
              if (!availableItems.length) return null
              const firstAvailable = availableItems[0]
              const firstTarget =
                (firstAvailable.toolId ? tools.get(firstAvailable.toolId)?.href : undefined) ??
                ('href' in firstAvailable ? firstAvailable.href : undefined)
              const viewAllTarget = [...tools.values()].some((t) => t.href === group.viewAllHref)
                ? group.viewAllHref
                : firstTarget
              return (
                <div className={`mega-menu-column mega-col-${group.id}`} key={group.id}>
                  <div className="mega-menu-heading">
                    <span className="mega-menu-icon"><GroupIcon size={19} /></span>
                    <span className="mega-menu-title">{group.title}</span>
                  </div>
                  <div className="mega-menu-list">
                    {availableItems.map((item) => {
                      const tool = item.toolId ? tools.get(item.toolId) : undefined
                      const Glyph = item.glyph ? navGlyphs[item.glyph] : null
                      return (
                        <button
                          type="button"
                          role="menuitem"
                          className="mega-menu-link"
                          key={item.toolId || item.label}
                          onClick={() => pick(item)}
                        >
                          <span className="mega-menu-link-icon">
                            {tool ? <ToolGlyph icon={tool.icon} /> : Glyph ? <Glyph size={16} /> : null}
                          </span>
                          <span className="mega-menu-link-text">{tool?.title || item.label}</span>
                          {tool?.placement === 'feature' && <span className="mega-menu-badge">New</span>}
                        </button>
                      )
                    })}
                  </div>
                  {viewAllTarget && (
                    <button
                      type="button"
                      className="mega-menu-view-all"
                      onClick={() => {
                        setOpen(null)
                        navigate(viewAllTarget)
                      }}
                    >
                      <span>View all</span>
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>,
          document.body
        )
      ) : (
        <div className={`top-cat-menu ${section.items.some((item) => item.group) ? 'is-grouped' : ''}`} role="menu">{items.map(({ item, tool }) => {
          const Glyph = item.glyph ? navGlyphs[item.glyph] : null
          return <button type="button" role="menuitem" className="top-cat-item" key={`${item.group ?? ''}-${item.toolId ?? item.label}`} onClick={() => pick(item)}>
            {item.group && <span className="top-cat-group">{item.group}</span>}
            <span className="top-cat-item-icon">{tool ? <ToolGlyph icon={tool.icon} /> : Glyph ? <Glyph size={15} /> : null}</span>
            <span className="top-cat-item-label">{tool?.title ?? item.label}</span>
            {tool?.placement === 'feature' && <small>New</small>}
          </button>
        })}</div>
      ))}
    </div>
  })}</div>
}

function AndroidAppBanner({ bannerRef }: { bannerRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={bannerRef} className="app-promo-banner" role="region" aria-label="ImgMojo Android App announcement">
      <div className="app-promo-inner">
        <div className="app-promo-phone-wrap" aria-hidden="true">
          <svg className="app-promo-phone-rays" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M5 17L1.5 15.5" stroke="#a78bfa" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M8.5 10.5L4.5 6.5" stroke="#c4b5fd" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M15 7L14 2.5" stroke="#a78bfa" strokeWidth="2.1" strokeLinecap="round" />
          </svg>
          <div className="app-promo-phone">
            <span className="app-promo-phone-notch" />
            <div className="app-promo-phone-screen">
              <img src="/images/imgmojo-icon.png" alt="" loading="eager" />
            </div>
          </div>
        </div>

        <div className="app-promo-copy">
          <span className="app-promo-rocket" aria-hidden="true">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
              <path d="M14.6 3.6C17.6 2.1 20.6 2.1 21.8 2.6C22.3 3.8 22.2 6.8 20.7 9.8C19.2 12.7 16.5 15.4 13.7 17.3L7.1 10.7C9 7.9 11.7 5.2 14.6 3.6Z" fill="#ffffff" />
              <path d="M17.3 2.5C19.2 2.1 20.9 2.2 21.8 2.6C22.2 3.5 22.3 5.2 21.8 7.1L17.3 2.5Z" fill="#ff3b6b" />
              <circle cx="15.5" cy="8.9" r="2.4" fill="#38bdf8" stroke="#4f46e5" strokeWidth="1.4" />
              <path d="M8.1 11.8L4 11.5C3.5 11.45 3.1 12 3.35 12.5L5.2 16L8.1 11.8Z" fill="#f43f5e" />
              <path d="M12.6 16.3L12.9 20.4C12.95 20.9 12.4 21.3 11.9 21.05L8.4 19.2L12.6 16.3Z" fill="#f43f5e" />
              <path d="M7.3 15.2C5.2 16 3.6 17.9 2.8 20.6C5.5 19.8 7.4 18.2 8.2 16.1L7.3 15.2Z" fill="#ff9800" />
              <path d="M6.8 16.2C5.5 16.7 4.6 17.7 4.1 19.3C5.7 18.8 6.7 17.9 7.2 16.6L6.8 16.2Z" fill="#ffe600" />
            </svg>
          </span>
          <strong className="app-promo-title">ImgMojo Android App</strong>
          <span className="app-promo-pill">Coming Soon!</span>
          <span className="app-promo-divider" aria-hidden="true" />
          <span className="app-promo-tagline">Create stunning posters, reels &amp; more on your mobile.</span>
        </div>

        <div className="app-promo-badge-wrap">
          <div className="app-promo-play-badge" aria-label="Coming to Google Play">
            <svg className="app-promo-play-icon" width="21" height="23" viewBox="0 0 24 26" fill="none" aria-hidden="true">
              <path d="M1.4 1.3C1.15 1.58 1 2.02 1 2.58V23.42C1 23.98 1.15 24.42 1.4 24.7L1.52 24.8L13.28 13.04V12.96L1.52 1.2L1.4 1.3Z" fill="#00c3ff" />
              <path d="M17.2 16.96L13.28 13.04V12.96L17.2 9.04L17.34 9.12L21.98 11.76C23.3 12.5 23.3 13.5 21.98 14.24L17.34 16.88L17.2 16.96Z" fill="#ffce00" />
              <path d="M17.34 16.88L13.28 13L1.4 24.7C1.84 25.16 2.56 25.22 3.38 24.76L17.34 16.88Z" fill="#ff3a44" />
              <path d="M17.34 9.12L3.38 1.24C2.56 0.78 1.84 0.84 1.4 1.3L13.28 13L17.34 9.12Z" fill="#00e676" />
            </svg>
            <span className="app-promo-play-text">
              <small>Coming to</small>
              <strong>Google Play</strong>
            </span>
          </div>
          <svg className="app-promo-right-rays" width="22" height="20" viewBox="0 0 22 20" fill="none" aria-hidden="true">
            <path d="M4 13L8.5 3.5" stroke="#f472b6" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M10.5 15L18.5 9" stroke="#f9a8d4" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  )
}

function Header({
  onMenu,
  onJump,
  onFilter,
  onSearch,
  adminLoggedIn = false,
  prompts: propPrompts,
}: {
  onMenu: () => void
  onJump?: (id: string) => void
  onFilter?: (filter: string) => void
  onSearch?: (query: string) => void
  adminLoggedIn?: boolean
  prompts?: Prompt[]
}) {
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [searchOpen, setSearchOpen] = useState(false)
  const [autocompleteOpen, setAutocompleteOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [bannerVisible, setBannerVisible] = useState(true)
  const bannerRef = useRef<HTMLDivElement>(null)
  const searchFormRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const contextPrompts = useContext(PromptsContext)
  const { utility, libraryMenu, feature } = useTools()
  const signedIn = adminLoggedIn || hasBloggerSession()

  useEffect(() => {
    const el = bannerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setBannerVisible(entry.isIntersecting),
      { threshold: 0.05 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const qParam = new URLSearchParams(location.search).get('q')
    if (qParam !== null) setSearch(qParam)
  }, [location.search])

  useEffect(() => {
    if (!autocompleteOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (searchFormRef.current && !searchFormRef.current.contains(event.target as Node)) {
        setAutocompleteOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [autocompleteOpen])

  const allPrompts = useMemo(
    () => deduplicatePrompts(propPrompts ?? contextPrompts).filter((p) => !isPosterPrompt(p) && !hasBlogsHashtag(p)),
    [propPrompts, contextPrompts]
  )

  const { categories: dynamicCategories, hashtags: dynamicHashtags } = useMemo(
    () => collectPromptFilters(allPrompts),
    [allPrompts]
  )

  const allTools = useMemo(
    () => [...utility, ...libraryMenu, ...feature].filter((t) => t.enabled !== false),
    [utility, libraryMenu, feature]
  )

  const trimmed = search.trim()
  const lowerQuery = trimmed.toLowerCase()
  const cleanQuery = lowerQuery.replace(/^#+/, '')

  const matchingTags = useMemo(() => {
    const combined: { key: string; label: string; isHash: boolean; count: number }[] = []
    const seen = new Set<string>()
    for (const cat of dynamicCategories) {
      if (!seen.has(cat.key)) {
        seen.add(cat.key)
        combined.push({ key: cat.key, label: cat.label, isHash: false, count: cat.count })
      }
    }
    for (const tag of dynamicHashtags) {
      if (!seen.has(tag.key)) {
        seen.add(tag.key)
        combined.push({ key: tag.key, label: tag.label, isHash: true, count: tag.count })
      }
    }
    for (const preset of promptCategories) {
      const k = preset.toLowerCase()
      if (!seen.has(k) && k !== 'trending' && k !== 'latest') {
        seen.add(k)
        combined.push({ key: k, label: preset, isHash: false, count: 0 })
      }
    }
    if (!cleanQuery) {
      return combined.slice(0, 8)
    }
    return combined
      .filter((item) => item.key.includes(cleanQuery) || item.label.toLowerCase().includes(cleanQuery))
      .sort((a, b) => {
        const aStarts = a.key.startsWith(cleanQuery) ? 1 : 0
        const bStarts = b.key.startsWith(cleanQuery) ? 1 : 0
        return bStarts - aStarts || b.count - a.count
      })
      .slice(0, 6)
  }, [dynamicCategories, dynamicHashtags, cleanQuery])

  const matchingPromptsResult = useMemo(() => {
    if (!cleanQuery) {
      const top = [...allPrompts]
        .filter((p) => Boolean(p.image))
        .sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
      return { items: top, total: allPrompts.length }
    }

    const scored: { prompt: Prompt; score: number }[] = []
    for (const p of allPrompts) {
      const titleLower = (p.title || '').toLowerCase()
      const catLower = (p.category || '').toLowerCase()
      const tagsLower = promptTags(p)
      const toolLower = (p.tool || '').toLowerCase()
      const styleLower = (p.style || '').toLowerCase()
      const descLower = (p.description || '').toLowerCase()
      const promptTextLower = (p.promptText || '').toLowerCase()

      let score = 0
      if (titleLower === cleanQuery) score += 100
      else if (titleLower.startsWith(cleanQuery)) score += 75
      else if (titleLower.includes(cleanQuery)) score += 50

      if (catLower === cleanQuery || catLower.includes(cleanQuery)) score += 45
      if (tagsLower.some((t) => t === cleanQuery || t.startsWith(cleanQuery))) score += 40
      else if (tagsLower.some((t) => t.includes(cleanQuery))) score += 28

      if (toolLower.includes(cleanQuery) || styleLower.includes(cleanQuery)) score += 20
      if (descLower.includes(cleanQuery) || promptTextLower.includes(cleanQuery)) score += 12

      if (score > 0) {
        scored.push({ prompt: p, score: score + (p.featured ? 3 : 0) })
      }
    }

    scored.sort((a, b) => b.score - a.score || b.prompt.createdAt.localeCompare(a.prompt.createdAt))
    return {
      items: scored.slice(0, 7).map((entry) => entry.prompt),
      total: scored.length,
    }
  }, [allPrompts, cleanQuery])

  const matchingTools = useMemo(() => {
    if (!cleanQuery) return []
    return allTools
      .filter((t) => `${t.title} ${t.id}`.toLowerCase().includes(cleanQuery))
      .slice(0, 3)
  }, [allTools, cleanQuery])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (activeIndex >= 0 && activeIndex < matchingPromptsResult.items.length) {
      const chosen = matchingPromptsResult.items[activeIndex]
      setAutocompleteOpen(false)
      setActiveIndex(-1)
      navigate(promptHref(chosen))
      return
    }
    setAutocompleteOpen(false)
    setActiveIndex(-1)
    if (location.pathname === '/' && onSearch) {
      onSearch(trimmed)
    } else {
      navigate(`/?q=${encodeURIComponent(trimmed)}#explore`)
    }
  }

  const handleSelectPrompt = (prompt: Prompt) => {
    setAutocompleteOpen(false)
    setActiveIndex(-1)
    navigate(promptHref(prompt))
  }

  const handleSelectTag = (label: string) => {
    setAutocompleteOpen(false)
    setActiveIndex(-1)
    if (location.pathname === '/' && onFilter) {
      onFilter(label)
    } else {
      navigate(`/?filter=${encodeURIComponent(label)}#explore`)
    }
  }

  const handleSelectTool = (tool: ToolDefinition) => {
    setAutocompleteOpen(false)
    setActiveIndex(-1)
    if (tool.placement === 'utility') {
      try {
        window.sessionStorage.setItem('imgmojo:open-utility', tool.id)
      } catch {}
      if (location.pathname === '/') window.dispatchEvent(new Event('imgmojo:open-utility'))
      else navigate('/')
      return
    }
    if (tool.href) navigate(tool.href)
  }

  return (
    <>
      <AndroidAppBanner bannerRef={bannerRef} />
      <header className={`topbar ${bannerVisible ? 'topbar-joined' : ''}`}>
      <button className="menu-toggle" onClick={onMenu} aria-label="Open navigation">
        <Menu size={21} />
      </button>
      <Link to="/" className="brand" aria-label="ImgMojo">
        <img className="brand-header-logo" src="/images/imgmojo-logo.png" alt="ImgMojo" />
      </Link>
      <TopMenu onJump={onJump} onFilter={onFilter} signedIn={signedIn} prompts={allPrompts} />
      <div className="top-actions">
        <form
          ref={searchFormRef}
          className={`top-search is-always-wide ${searchOpen || autocompleteOpen ? 'is-open' : ''}`}
          onSubmit={submit}
          role="search"
        >
          <button
            type="button"
            className="top-search-toggle"
            aria-label="Search prompts"
            onClick={() => {
              setSearchOpen(true)
              setAutocompleteOpen(true)
              inputRef.current?.focus()
            }}
          >
            <Search size={18} />
          </button>
          <input
            ref={inputRef}
            value={search}
            onFocus={() => {
              setSearchOpen(true)
              setAutocompleteOpen(true)
            }}
            onChange={(event) => {
              setSearch(event.target.value)
              setAutocompleteOpen(true)
              setActiveIndex(-1)
              if (location.pathname === '/' && onSearch) {
                onSearch(event.target.value)
              }
            }}
            onKeyDown={(event) => {
              const count = matchingPromptsResult.items.length
              if (event.key === 'ArrowDown' && count > 0) {
                event.preventDefault()
                setAutocompleteOpen(true)
                setActiveIndex((prev) => (prev + 1) % count)
              } else if (event.key === 'ArrowUp' && count > 0) {
                event.preventDefault()
                setAutocompleteOpen(true)
                setActiveIndex((prev) => (prev <= 0 ? count - 1 : prev - 1))
              } else if (event.key === 'Escape') {
                setAutocompleteOpen(false)
                setSearchOpen(false)
                setActiveIndex(-1)
              }
            }}
            placeholder="Search all prompts, #hashtags, ..."
            aria-label="Search all prompts"
            aria-autocomplete="list"
            aria-expanded={autocompleteOpen}
            autoComplete="off"
          />
          {search && (
            <button
              type="button"
              className="top-search-clear"
              aria-label="Clear search"
              onClick={() => {
                setSearch('')
                setActiveIndex(-1)
                if (location.pathname === '/' && onSearch) onSearch('')
                inputRef.current?.focus()
              }}
            >
              <X size={15} />
            </button>
          )}

          {autocompleteOpen && (
            <div className="top-search-autocomplete" role="listbox" aria-label="Prompt suggestions">
              {matchingTags.length > 0 && (
                <div className="autocomplete-section">
                  <div className="autocomplete-section-title">
                    <Sparkles size={12} />
                    <span>{cleanQuery ? 'Matching Categories & Hashtags' : 'Popular Categories & Hashtags'}</span>
                  </div>
                  <div className="autocomplete-tags-row">
                    {matchingTags.map((tag) => (
                      <button
                        type="button"
                        key={tag.key}
                        className={`autocomplete-tag-chip ${tag.isHash ? 'is-hash' : ''}`}
                        onClick={() => handleSelectTag(tag.label)}
                      >
                        <span>{tag.label.startsWith('#') ? tag.label : tag.isHash ? `#${tag.label}` : tag.label}</span>
                        {tag.count > 0 && <small>{tag.count}</small>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="autocomplete-section">
                <div className="autocomplete-section-title">
                  <Flame size={12} />
                  <span>
                    {cleanQuery
                      ? `Matching Prompts (${matchingPromptsResult.total})`
                      : 'Suggested Prompts'}
                  </span>
                </div>
                {matchingPromptsResult.items.length > 0 ? (
                  <div className="autocomplete-prompt-list">
                    {matchingPromptsResult.items.map((item, idx) => {
                      const itemTags = promptLabels(item).slice(0, 3)
                      return (
                        <button
                          type="button"
                          role="option"
                          aria-selected={idx === activeIndex}
                          key={item.id}
                          className={`autocomplete-prompt-item ${idx === activeIndex ? 'is-active' : ''}`}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelectPrompt(item)}
                        >
                          <div className="autocomplete-prompt-thumb">
                            {item.image ? (
                              <img src={imageAtWidth(item.image, 120)} alt="" loading="lazy" />
                            ) : (
                              <Sparkles size={16} />
                            )}
                          </div>
                          <div className="autocomplete-prompt-meta">
                            <strong className="autocomplete-prompt-title">
                              {item.title || item.category || 'Creative Prompt'}
                            </strong>
                            <div className="autocomplete-prompt-sub">
                              <span className="autocomplete-prompt-cat">{item.category}</span>
                              {itemTags.map((t) => (
                                <span key={t} className="autocomplete-prompt-hash">
                                  #{t.replace(/^#+/, '')}
                                </span>
                              ))}
                            </div>
                          </div>
                          <ArrowUpRight size={15} className="autocomplete-prompt-arrow" />
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="autocomplete-empty">
                    No exact prompt found for “{trimmed}”. Press Enter to search the full library.
                  </div>
                )}
              </div>

              {matchingTools.length > 0 && (
                <div className="autocomplete-section">
                  <div className="autocomplete-section-title">
                    <Layers size={12} />
                    <span>Matching Tools</span>
                  </div>
                  <div className="autocomplete-prompt-list">
                    {matchingTools.map((tool) => (
                      <button
                        type="button"
                        key={tool.id}
                        className="autocomplete-prompt-item is-tool-item"
                        onClick={() => handleSelectTool(tool)}
                      >
                        <div className="autocomplete-prompt-thumb is-tool-thumb">
                          <ToolGlyph icon={tool.icon} size={16} />
                        </div>
                        <div className="autocomplete-prompt-meta">
                          <strong className="autocomplete-prompt-title">{tool.title}</strong>
                          <div className="autocomplete-prompt-sub">
                            <span className="autocomplete-prompt-cat">Creative Tool</span>
                          </div>
                        </div>
                        <ArrowRight size={14} className="autocomplete-prompt-arrow" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button type="submit" className="autocomplete-footer-btn">
                <Search size={14} />
                <span>
                  {cleanQuery
                    ? `View all results for "${trimmed}" (${matchingPromptsResult.total})`
                    : `Explore all ${allPrompts.length} prompts in library`}
                </span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </form>
        <ThemeMenu />
        <Link
          className="support-bmc-btn"
          to="/support"
          title="Support me – Support ImgMojo"
          aria-label="Support me"
        >
          <CoffeeSupportIcon size={18} className="support-bmc-icon" />
          <span>Support me</span>
        </Link>
        <Link className="creator-link" to={signedIn ? '/admin' : '/login'}>
          <LayoutDashboard size={15} />
          {signedIn ? 'Dashboard' : 'Log in'}
        </Link>
      </div>
    </header>
    </>
  )
}

/**
 * Header shortcut for a signed-in admin: switch the live site theme straight from
 * the top bar. It writes through the same endpoint as Admin → Site Theme, so the
 * choice is saved for every visitor, not just this tab.
 */
function ThemeMenu() {
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const theme = useSiteTheme()
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open])
  const choose = (id: ThemeId) => {
    setNotice('')
    void saveSiteTheme(id).catch((reason) => setNotice(reason instanceof Error ? reason.message : 'Could not save the theme.'))
  }
  return <div className="theme-menu" ref={ref}>
    <button type="button" className={`theme-menu-btn ${open ? 'is-open' : ''}`} aria-expanded={open} aria-label="Site theme" onClick={() => setOpen((value) => !value)}><Sun size={18} /></button>
    {open && <div className="theme-menu-panel" role="menu">
      <p className="theme-menu-title">Site theme</p>
      {themeList.map((item) => <button type="button" role="menuitem" className={`theme-menu-item ${item.id === theme ? 'is-active' : ''}`} key={item.id} onClick={() => choose(item.id)}>
        <span className="theme-menu-swatches">{item.swatches.map((color) => <i style={{ background: color }} key={color} />)}</span>
        <span className="theme-menu-name"><strong>{item.name}</strong><small>Theme {item.number}</small></span>
        {item.id === theme && <Check size={15} />}
      </button>)}
      <p className={`theme-menu-note ${notice ? 'is-error' : ''}`}>{notice || 'Saves for every visitor. Full previews in Admin → Site Theme.'}</p>
    </div>}
  </div>
}

const SIDEBAR_TOOL_CATEGORIES: {
  id: 'image' | 'pdf' | 'video' | 'ai' | 'writing'
  label: string
  icon: typeof ImagePlus
  toolIds: readonly string[]
}[] = [
  {
    id: 'image',
    label: 'Image Tools',
    icon: ImagePlus,
    toolIds: [
      'collage',
      'poster',
      'compress-image',
      'image-resizer',
      'image-converter',
      'image-cropper',
      'remove-object',
      'watermark-remover',
      'passport-photo',
    ],
  },
  {
    id: 'pdf',
    label: 'PDF & Docs',
    icon: FileText,
    toolIds: ['resume-builder', 'certificate-generator', 'cricket-scorecard', 'unlock-pdf'],
  },
  {
    id: 'video',
    label: 'Video Tools',
    icon: Video,
    toolIds: ['screen-recorder', 'shorts', 'blur-video', 'video-downloader'],
  },
  {
    id: 'ai',
    label: 'AI & Utilities',
    icon: Sparkles,
    toolIds: ['prompt-generator', 'mindcloud', 'qr-code'],
  },
  {
    id: 'writing',
    label: 'Writing & Chat',
    icon: MessageCircle,
    toolIds: ['fakechat', 'emoji-text', 'get-emoji'],
  },
]

function Sidebar({
  open,
  active,
  onSelect,
  onHome,
  onClose,
  activeUtility,
  onOpenUtility,
}: {
  open: boolean
  active: string
  onSelect: (category: string) => void
  onHome: () => void
  onClose: () => void
  activeUtility: string | null
  onOpenUtility: (id: string) => void
}) {
  const { utility, libraryMenu, feature } = useTools()
  const allTools = useMemo(
    () => [...utility, ...libraryMenu, ...feature].filter((tool) => tool.enabled !== false),
    [utility, libraryMenu, feature]
  )

  const groupedTools = useMemo(() => {
    const byId = new Map(allTools.map((tool) => [tool.id, tool]))
    const assigned = new Set<string>()
    const groups: {
      id: string
      label: string
      icon: typeof ImagePlus
      tools: ToolDefinition[]
    }[] = []

    for (const cat of SIDEBAR_TOOL_CATEGORIES) {
      const items: ToolDefinition[] = []
      for (const toolId of cat.toolIds) {
        const tool = byId.get(toolId)
        if (tool) {
          items.push(tool)
          assigned.add(tool.id)
        }
      }
      if (items.length > 0) {
        groups.push({ id: cat.id, label: cat.label, icon: cat.icon, tools: items })
      }
    }

    const remaining = allTools.filter((tool) => !assigned.has(tool.id))
    if (remaining.length > 0) {
      groups.push({ id: 'more', label: 'More Tools', icon: LayoutGrid, tools: remaining })
    }
    return groups
  }, [allTools])

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({})
  const allExpanded = groupedTools.length > 0 && groupedTools.every((g) => Boolean(expandedGroups[g.id]))

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const toggleAllGroups = () => {
    if (allExpanded) {
      setExpandedGroups({})
    } else {
      const next: Record<string, boolean> = {}
      for (const g of groupedTools) next[g.id] = true
      setExpandedGroups(next)
    }
  }

  const renderToolItem = (tool: ToolDefinition) => {
    if (tool.placement === 'utility') {
      return (
        <button
          key={tool.id}
          className={`side-item side-tool side-tool-sub side-tool-${tool.icon} ${activeUtility === tool.id ? 'selected' : ''}`}
          onClick={() => { onOpenUtility(tool.id); onClose() }}
        >
          <span className="side-tool-chip"><ToolGlyph icon={tool.icon} /></span>
          <span className="side-tool-label">{tool.title}</span>
        </button>
      )
    }
    if (tool.href && /^https?:/i.test(tool.href)) {
      return (
        <a
          key={tool.id}
          className={`side-item side-tool side-tool-sub side-tool-${tool.icon}`}
          href={tool.href}
          target="_blank"
          rel="noreferrer"
          onClick={onClose}
        >
          <span className="side-tool-chip"><ToolGlyph icon={tool.icon} /></span>
          <span className="side-tool-label">{tool.title}</span>
        </a>
      )
    }
    return (
      <Link
        key={tool.id}
        className={`side-item side-tool side-tool-sub side-tool-${tool.icon}`}
        to={tool.href ?? '/'}
        onClick={onClose}
      >
        <span className="side-tool-chip"><ToolGlyph icon={tool.icon} /></span>
        <span className="side-tool-label">{tool.title}</span>
        {tool.placement === 'feature' && <small className="side-tool-new">New</small>}
      </Link>
    )
  }

  return <>
    {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-mobile-head"><span>Browse</span><button onClick={onClose} aria-label="Close navigation"><X size={19} /></button></div>
      <div className="side-section"><p className="side-label">YOUR SPACE</p>
        <Link className={`side-item ${active === 'All' && !activeUtility ? 'selected' : ''}`} to="/" onClick={onHome}><Home size={17} />Home</Link>
        <Link className="side-item" to="/trending-blogs" onClick={onClose}><Flame size={17} />Trending Blogs</Link>
      </div>
      {groupedTools.length > 0 && (
        <div className="side-section side-tools-section">
          <div className="side-label-row">
            <p className="side-label">TOOLS</p>
            <button
              type="button"
              className="side-tools-toggle-all"
              onClick={toggleAllGroups}
              aria-label={allExpanded ? 'Collapse all tool categories' : 'Expand all tool categories'}
            >
              {allExpanded ? 'Collapse' : 'Expand'}
            </button>
          </div>
          <div className="side-tool-groups">
            {groupedTools.map((group) => {
              const GroupIcon = group.icon
              const isOpen = Boolean(expandedGroups[group.id])
              const hasActiveChild = group.tools.some((t) => activeUtility === t.id)
              return (
                <div className={`side-tool-group side-tool-group-${group.id} ${isOpen ? 'is-open' : ''}`} key={group.id}>
                  <button
                    type="button"
                    className={`side-tool-cat-head ${hasActiveChild ? 'has-active-child' : ''}`}
                    aria-expanded={isOpen}
                    onClick={() => toggleGroup(group.id)}
                  >
                    <span className="side-tool-cat-icon" aria-hidden="true">
                      <GroupIcon size={14} />
                    </span>
                    <span className="side-tool-cat-title">{group.label}</span>
                    <span className="side-tool-cat-count">{group.tools.length}</span>
                    <ChevronDown size={14} className={`side-expand-chevron ${isOpen ? 'is-open' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="side-tool-cat-list">
                      {group.tools.map(renderToolItem)}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
      <div className="side-section">
        <p className="side-label">BROWSE</p>
        <button className={`side-item ${active === 'Trending' ? 'selected' : ''}`} onClick={() => onSelect('Trending')}><Flame size={17} />Trending prompts<span className="side-live-dot" /></button>
        <button className={`side-item ${active === 'Latest' ? 'selected' : ''}`} onClick={() => onSelect('Latest')}><Clock3 size={17} />Latest prompts</button>
        <button className={`side-item ${active === 'Saved' ? 'selected' : ''}`} onClick={() => onSelect('Saved')}><Bookmark size={17} />Saved collection</button>
      </div>
      <div className="sidebar-bottom"><span className="sidebar-version">IMGMOJO · A CREATIVE LIBRARY</span></div>
    </aside>
  </>
}

function isDirectVideo(url: string | undefined): boolean {
  if (!url) return false
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url) || url.includes('/video-play.mp4') || url.startsWith('blob:') || url.startsWith('data:video/')
}

function getAutoplayUrl(url: string): string {
  if (!url) return ''
  if (url.includes('youtube.com/embed/')) {
    const separator = url.includes('?') ? '&' : '?'
    return `${url}${separator}autoplay=1&rel=0`
  }
  return url
}

function PromptVideo({ src, title, className, poster }: { src: string; title: string; className?: string; poster?: string }) {
  if (isDirectVideo(src)) {
    return (
      <video
        src={src}
        controls
        playsInline
        preload="metadata"
        poster={poster}
        className={className || 'tile-video-iframe'}
        aria-label={title}
      />
    )
  }
  return (
    <iframe
      src={src}
      title={title}
      className={className || 'tile-video-iframe'}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      loading="lazy"
    />
  )
}

function PromptCard({ prompt, index, saved, onToggleSave }: { prompt: Prompt; index: number; saved: boolean; engagement?: EngagementCounts; onToggleSave: () => void; onCopy?: () => void; onHashtag?: (tag: string) => void }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const cardTitle = prompt.title?.trim() || prompt.category || 'Creative Prompt'
  const cardDesc = prompt.description?.trim() || prompt.promptText?.trim() || 'AI photo prompt.'
  const cardHref = promptHref(prompt)
  return (
    <article className={`prompt-tile ${prompt.video ? 'is-video-tile' : ''}`}>
      {prompt.video ? (
        <div className={`tile-image tile-video-frame tile-image-${index % 6} ${isPlaying ? 'is-playing' : ''}`}>
          {isPlaying ? (
            <div className="tile-video-player-container">
              {isDirectVideo(prompt.video) ? (
                <video
                  src={prompt.video}
                  controls
                  autoPlay
                  playsInline
                  poster={prompt.image}
                  className="tile-video-media"
                  aria-label={cardTitle}
                />
              ) : (
                <iframe
                  src={getAutoplayUrl(prompt.video)}
                  title={cardTitle}
                  className="tile-video-media"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}
              <button
                type="button"
                className="tile-video-close-btn"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setIsPlaying(false)
                }}
                title="Stop video preview"
                aria-label="Stop video preview"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <div
              className="tile-video-preview-wrapper"
              onClick={() => setIsPlaying(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setIsPlaying(true)
                }
              }}
              aria-label={`Play video for ${cardTitle}`}
            >
              {prompt.image ? (
                <img
                  {...responsiveImage(prompt.image, '(max-width: 700px) 45vw, 23vw')}
                  alt={prompt.imageAlt || cardTitle}
                  loading="lazy"
                  className="tile-video-poster"
                />
              ) : (
                <div className="tile-video-poster-fallback">
                  <Video size={36} />
                </div>
              )}
              <div className="tile-video-scrim" />
              <button
                type="button"
                className="tile-play-button"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setIsPlaying(true)
                }}
                title={`Play ${cardTitle}`}
                aria-label={`Play ${cardTitle}`}
              >
                <Play size={22} fill="currentColor" />
              </button>
              <span className="tile-tag tile-video-tag">
                <Video size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {prompt.category || 'Video'}
              </span>
              <span className="tile-video-play-badge">
                <Play size={10} fill="currentColor" /> Play Video
              </span>
              {prompt.featured && (
                <span className="tile-featured">
                  <Sparkles size={12} /> EDITOR’S PICK
                </span>
              )}
              <Link
                to={cardHref}
                className="tile-open"
                aria-label={`View ${cardTitle} details`}
                onClick={(e) => e.stopPropagation()}
              >
                <ArrowUpRight size={17} />
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className={`tile-image tile-image-${index % 6}`}>
          <Link to={cardHref} className="tile-image-link" aria-label={`View ${cardTitle} details`}>
            {prompt.image ? (
              <img
                {...responsiveImage(prompt.image, '(max-width: 700px) 45vw, 23vw')}
                alt={prompt.imageAlt || cardTitle}
                loading="lazy"
              />
            ) : (
              <span className="tile-image-fallback">
                <Sparkles size={28} />
              </span>
            )}
            <span className="tile-vignette" />
            <span className="tile-tag">{prompt.category}</span>
            {prompt.sections && prompt.sections.length > 1 && (
              <span className="tile-multi-badge">
                <Layers size={11} /> {prompt.sections.length} Prompts
              </span>
            )}
            {prompt.featured && (
              <span className="tile-featured">
                <Sparkles size={12} /> EDITOR’S PICK
              </span>
            )}
            <span className="tile-open">
              <ArrowUpRight size={17} />
            </span>
          </Link>
        </div>
      )}
      <div className="tile-content">
        <div className="tile-heading">
          <Link to={cardHref} className="tile-title">{cardTitle}</Link>
          <button className={`tile-save ${saved ? 'is-saved' : ''}`} onClick={onToggleSave} aria-label={saved ? 'Remove from saved' : 'Save prompt'}>
            <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
        <p>{cardDesc}</p>
      </div>
    </article>
  )
}

function FeatureHero({ prompts }: { prompts: Prompt[] }) {
  const nonPoliticalPrompts = prompts.filter(
    (item) => !isPoliticalBlog(item) && !isPosterPrompt(item) && !hasPromptLibraryHashtag(item) && !hasAiBlogsHashtag(item) && !hasBlogsHashtag(item) && Boolean(item.image)
  )
  const nonPoliticalCatalog = promptCatalog.filter(
    (item) => !isPoliticalBlog(item) && !hasPromptLibraryHashtag(item) && !hasAiBlogsHashtag(item) && !hasBlogsHashtag(item) && Boolean(item.image)
  )
  const source =
    nonPoliticalPrompts.length >= 4
      ? nonPoliticalPrompts
      : [
          ...nonPoliticalPrompts,
          ...nonPoliticalCatalog.filter(
            (item) => !nonPoliticalPrompts.some((prompt) => prompt.id === item.id)
          ),
        ]
  const trending = [...source]
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4)
  return (
    <section className="feature-hero trending-hero" id="trending">
      <div className="trending-hero-heading">
        <div>
          <span className="feature-eyebrow viral-prompts-eyebrow">
            <Flame size={15} /> Viral Prompts
          </span>
        </div>
        <span className="trending-hero-count">TOP 04</span>
      </div>
      <div className="trending-template-grid">
        {trending.map((prompt, index) => (
          <Link className="trending-template-card" to={promptHref(prompt)} key={prompt.id}>
            <div className={`trending-template-image template-image-${index}`}>
              {prompt.image ? (
                <img
                  {...responsiveImage(prompt.image, '(max-width: 700px) 44vw, 22vw')}
                  alt={prompt.imageAlt || prompt.title}
                  loading="lazy"
                />
              ) : (
                <Sparkles size={28} />
              )}
              <span className="trending-template-rank">0{index + 1}</span>
              <span className="trending-template-tag">
                {prompt.featured ? 'VIRAL' : prompt.category}
              </span>
            </div>
            <div className="trending-template-copy">
              <span>
                {prompt.tool} <b>·</b> {prompt.style}
              </span>
              <h2>{prompt.title}</h2>
              <p>{prompt.description}</p>
              <span className="trending-template-open">
                View template <ArrowUpRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}

/** Ensures no duplicate posts appear on the home page or library grid. */
function deduplicatePrompts(items: Prompt[]): Prompt[] {
  const seen = new Set<string>()
  const result: Prompt[] = []
  for (const item of items) {
    if (!item) continue
    const key = item.id || item.slug || `${item.title}-${item.createdAt}`
    if (seen.has(key)) continue
    seen.add(key)
    result.push(item)
  }
  return result
}

const scrollerTiles = { software: '/images/tile-software.png', pdf: '/images/tile-pdf.png', feature: '/images/tile-license.png' }

interface ScrollerSlide {
  key: string
  image: string
  value: string
  label: string
}

function ProductScroller() {
  const [products, setProducts] = useState<StoreProduct[]>([])
  const { ref, inView } = useInView<HTMLDivElement>()
  useEffect(() => {
    if (!inView) return
    const controller = new AbortController()
    fetch('/api/store/products', { signal: controller.signal })
      .then(async (response) => await response.json() as { products?: StoreProduct[] })
      .then((data) => setProducts(data.products ?? []))
      .catch(() => { /* the band simply does not render when the catalog is unreachable */ })
    return () => controller.abort()
  }, [inView])
  const slides = useMemo<ScrollerSlide[]>(() => products.flatMap((product) => [
    { key: product.id, image: product.imageUrl || scrollerTiles[product.type], value: product.title, label: `${product.type === 'software' ? 'Software' : 'PDF download'} · ${productPrice(product)}` },
    ...product.features.map((feature) => ({ key: `${product.id}-${feature.id}`, image: scrollerTiles.feature, value: feature.title, label: feature.tier === 'premium' ? 'Premium unlock' : 'Free for everyone' })),
  ]), [products])
  if (!slides.length) return <div ref={ref} aria-hidden="true" />
  return <section className="product-scroller" aria-label="Products and software in our store" ref={ref}>
    <div className="product-scroller-track">
      {[false, true].map((isClone) => <div className="product-scroller-set" key={isClone ? 'clone' : 'live'} aria-hidden={isClone || undefined}>
        {slides.map((slide) => <div className="product-scroller-item" key={slide.key}>
          <div className="product-scroller-tile"><i className="product-scroller-dash" /><img className="product-scroller-image" src={slide.image} alt="" width={168} height={168} loading="lazy" /></div>
          <div className="product-scroller-copy"><strong>{slide.value}</strong><span>{slide.label}</span></div>
        </div>)}
      </div>)}
    </div>
  </section>
}

interface PromptFilter { key: string; label: string; count: number }
interface FilterGroup { categories: PromptFilter[]; hashtags: PromptFilter[] }

/** Labels handled by the built-in pills instead of getting one of their own. */
const reservedFilterKeys = new Set(['all', 'trending', 'latest', 'saved', 'featured'])

/** Filter choices divided into Blog Page Categories and Hashtags. */
function collectPromptFilters(prompts: Prompt[]): FilterGroup {
  const curated = promptCategories.filter((name) => name !== 'Trending' && name !== 'Latest')
  const catMap = new Map<string, PromptFilter>()
  const tagMap = new Map<string, PromptFilter>()

  for (const prompt of prompts) {
    const counted = new Set<string>()
    for (const label of promptLabels(prompt)) {
      const isHash = label.startsWith('#')
      const clean = label.replace(/^#+/, '').trim()
      if (!clean) continue
      const key = clean.toLowerCase()
      if (counted.has(key) || reservedFilterKeys.has(key)) continue
      counted.add(key)

      if (isHash) {
        const existing = tagMap.get(key)
        if (existing) existing.count += 1
        else tagMap.set(key, { key, label: `#${clean}`, count: 1 })
      } else {
        const existing = catMap.get(key)
        if (existing) existing.count += 1
        else catMap.set(key, { key, label: curated.find((name) => name.toLowerCase() === key) ?? clean, count: 1 })
      }
    }
  }

  const curatedRank = new Map(curated.map((name, index) => [name.toLowerCase(), index]))
  const categories = [...catMap.values()].sort(
    (a, b) => (curatedRank.get(a.key) ?? 100) - (curatedRank.get(b.key) ?? 100) || b.count - a.count || a.key.localeCompare(b.key)
  )
  const hashtags = [...tagMap.values()].sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))

  return { categories, hashtags }
}

/** Prompt tiles shown per page of the library grid. */
const libraryPageSize = 20

/** Current page plus at most two neighbours on each side, always including the first and last page. */
function pageNumbers(current: number, total: number): (number | 'gap')[] {
  const wanted = new Set([1, total, current, current - 1, current + 1, current - 2, current + 2])
  const pages = [...wanted].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b)
  const withGaps: (number | 'gap')[] = []
  pages.forEach((page, index) => {
    if (index > 0 && page - pages[index - 1] > 1) withGaps.push('gap')
    withGaps.push(page)
  })
  return withGaps
}

function HashIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
      <line x1="10" y1="3" x2="8" y2="21" />
      <line x1="16" y1="3" x2="14" y2="21" />
    </svg>
  )
}

function FilterBar({
  active,
  categories,
  hashtags,
  onSelect,
}: {
  active: string
  categories: PromptFilter[]
  hashtags: PromptFilter[]
  onSelect: (category: string) => void
}) {
  const visibleCategories: PromptFilter[] = [
    { key: 'all', label: 'All', count: 0 },
    { key: 'trending', label: 'Trending', count: 0 },
    { key: 'latest', label: 'Latest', count: 0 },
    { key: 'saved', label: 'Saved', count: 0 },
    ...categories.filter((cat) => cat.count > 0),
  ]

  const activeNorm = active.toLowerCase().replace(/^#+/, '')

  return (
    <div className="filter-division-wrap">
      {/* 1. Blog Page Categories */}
      <div className="category-pills" aria-label="Filter by blog page category">
        {visibleCategories.map((item) => {
          const isCurrent = activeNorm === item.key
          return (
            <button
              key={item.key}
              className={isCurrent ? 'category-pill active' : 'category-pill'}
              onClick={() => onSelect(item.label)}
            >
              {item.label === 'Trending' && <Flame size={14} />}
              {item.label === 'Latest' && <Clock3 size={14} />}
              {item.label === 'Saved' && <Bookmark size={14} />}
              {item.label !== 'Trending' && item.label !== 'Latest' && item.label !== 'Saved' && item.label !== 'All' && (
                <span className="pill-mark">✳</span>
              )}
              {item.label}
            </button>
          )
        })}
      </div>

      {/* 2. HashTags */}
      {hashtags.length > 0 && (
        <div className="hashtag-filter-row" aria-label="Filter by hashtag">
          <span className="hashtag-filter-label">
            <HashIcon size={13} /> Tags:
          </span>
          <div className="hashtag-pills-scroll">
            {hashtags.map((item) => {
              const isCurrent = activeNorm === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`hashtag-pill ${isCurrent ? 'active' : ''}`}
                  onClick={() => onSelect(item.label)}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export function isPoliticalBlog(p: Prompt | null | undefined): boolean {
  if (!p) return false
  if (hasPromptLibraryHashtag(p) || hasAiBlogsHashtag(p) || hasBlogsHashtag(p)) return false
  const title = (p.title || '').toLowerCase()
  const cat = (p.category || '').toLowerCase()
  const labels = (p.labels || []).map((l) => (l || '').toLowerCase().replace(/^#+/, '').trim())
  const hashtags = (p.hashtags || []).map((h) => (h || '').toLowerCase().replace(/^#+/, '').trim())
  const text = `${title} ${cat} ${p.description || ''} ${p.promptText || ''}`.toLowerCase()

  const politicalKeywords = /politic|policic|leader|leadership|janata|janseva|chunav|election|minister|mla|\bmp\b|tigerstyle|masshero|manofmasses|neta|bjp|congress|aam\s*aadmi|bjd|cpim|cpi|shiv\s*sena|samajwadi/i

  return (
    hashtags.some((h) => politicalKeywords.test(h) || h.includes('politic')) ||
    labels.some((l) => politicalKeywords.test(l) || l.includes('politic')) ||
    politicalKeywords.test(title) ||
    politicalKeywords.test(cat) ||
    text.includes('political poster') ||
    text.includes('politics') ||
    text.includes('indian politics')
  )
}

function isPoliticsPrompt(p: Prompt): boolean {
  return isPoliticalBlog(p)
}

const BRIDAL_ALLOWED_HASHTAGS = new Set(['bridal', 'marriage'])

function isBridalPrompt(p: Prompt): boolean {
  if (!p) return false
  for (const raw of p.hashtags ?? []) {
    const parts = /[,\s]#/.test(raw) ? raw.split(/[\s,]+/) : [raw]
    for (const part of parts) {
      const clean = part.replace(/^#+/, '').trim().toLowerCase()
      if (BRIDAL_ALLOWED_HASHTAGS.has(clean)) return true
    }
  }
  for (const raw of p.labels ?? []) {
    const parts = /[,\s]#/.test(raw) ? raw.split(/[\s,]+/) : [raw]
    for (const part of parts) {
      const trimmed = part.trim()
      if (trimmed.startsWith('#') && BRIDAL_ALLOWED_HASHTAGS.has(trimmed.slice(1).trim().toLowerCase())) {
        return true
      }
    }
  }
  return false
}

function HomePage({ prompts, blogStatus, menuSections = defaultSideMenus, adminLoggedIn = false }: { prompts: Prompt[]; blogStatus: 'idle' | 'loading' | 'connected' | 'error'; menuSections?: SideMenuSection[]; adminLoggedIn?: boolean }) {
  const [active, setActive] = useState('All')
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeUtility, setActiveUtility] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const { counts, record } = useEngagement()
  const { utility, libraryMenu, feature } = useTools()
  const sidebarVisible = useSidebarVisible()
  const utilityTool = activeUtility ? utility.find((tool) => tool.id === activeUtility) ?? null : null
  const utilityOpen = Boolean(utilityTool)
  const location = useLocation()
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const filter = params.get('filter')
    const qParam = params.get('q')
    setQuery(qParam ?? '')
    if (filter) setActive(filter)
  }, [location.search])
  useEffect(() => {
    const openPending = () => {
      try {
        const pending = window.sessionStorage.getItem('imgmojo:open-utility')
        if (pending && utility.some((tool) => tool.id === pending)) {
          window.sessionStorage.removeItem('imgmojo:open-utility')
          setActiveUtility(pending)
          setSidebarOpen(false)
        }
      } catch { /* sessionStorage unavailable */ }
    }
    openPending()
    window.addEventListener('imgmojo:open-utility', openPending)
    return () => window.removeEventListener('imgmojo:open-utility', openPending)
  }, [utility])

  // Only show non-blog posts with a # tag on the Home page (untagged Blogger pages map to Event cards on /events,
  // and *#Blogs* posts render exclusively in the Trending Blogs section and /trending-blogs).
  // Deduplicate prompts, then expand multi-prompt blog posts so each image + prompt appears separately.
  const deduplicatedPrompts = useMemo(
    () => expandPromptSections(deduplicatePrompts(prompts.filter((p) => hasHashTag(p) && !hasBlogsHashtag(p)))),
    [prompts]
  )
  const { categories, hashtags } = useMemo(() => collectPromptFilters(deduplicatedPrompts), [deduplicatedPrompts])
  const politicsPrompts = useMemo(() => deduplicatedPrompts.filter(isPoliticsPrompt), [deduplicatedPrompts])
  const bridalPrompts = useMemo(
    () => deduplicatedPrompts.filter((p) => isBridalPrompt(p) && !hasPromptLibraryHashtag(p) && !hasAiBlogsHashtag(p) && !hasBlogsHashtag(p)),
    [deduplicatedPrompts]
  )
  const visiblePoliticalPrompts = useMemo(
    () => politicsPrompts.filter((item) => Boolean(item.image) && !isPosterPrompt(item)),
    [politicsPrompts]
  )
  const visibleDailyViralPrompts = useMemo(() => {
    const politicalIds = new Set(politicsPrompts.map((item) => item.id))
    return deduplicatedPrompts.filter(
      (item) => Boolean(item.image) && !isPosterPrompt(item) && !politicalIds.has(item.id) && !hasPromptLibraryHashtag(item) && !hasAiBlogsHashtag(item) && !hasBlogsHashtag(item)
    )
  }, [deduplicatedPrompts, politicsPrompts])
  const politicalCategories = useMemo(
    () => collectPoliticalCategories(visiblePoliticalPrompts, menuSections),
    [visiblePoliticalPrompts, menuSections]
  )

  const shown = useMemo(() => {
    const term = query.trim().toLowerCase()
    const activeNorm = active.toLowerCase().replace(/^#+/, '')
    const politicalCatKey = parsePoliticalCategoryFilter(active)
    const isAiBlogFilter = activeNorm === 'aiblogs' || activeNorm === 'aiblog' || activeNorm === 'ai-blogs' || activeNorm === 'ai-blog'
    let items = deduplicatedPrompts.filter(
      (item) =>
        (activeNorm === 'promptlibrary' || !hasPromptLibraryHashtag(item)) &&
        (isAiBlogFilter || !hasAiBlogsHashtag(item))
    )
    if (active === DAILY_VIRAL_FILTER || activeNorm === 'non-political' || activeNorm === 'daily-viral') {
      items = visibleDailyViralPrompts
    } else if (politicalCatKey === 'all' || activeNorm === 'political' || activeNorm === 'politics') {
      items = visiblePoliticalPrompts
    } else if (politicalCatKey) {
      items = visiblePoliticalPrompts.filter((item) => classifyPoliticalPoster(item, menuSections).key === politicalCatKey)
    } else if (active === 'Trending') items = items.filter((item) => item.featured || promptTags(item).includes('trending'))
    else if (active === 'Latest') items = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    else if (active === 'Saved') items = items.filter((item) => savedIds.includes(item.id))
    else if (activeNorm !== 'all') {
      items = items.filter((item) => {
        const itemTags = promptTags(item).map((t) => t.replace(/^#+/, ''))
        const cat = (item.category || '').toLowerCase().replace(/^#+/, '')
        return itemTags.includes(activeNorm) || cat === activeNorm
      })
    }
    if (term) items = items.filter((item) => `${item.title} ${item.description} ${item.category} ${item.tool} ${item.style} ${promptTags(item).join(' ')}`.toLowerCase().includes(term))
    return items
  }, [active, query, savedIds, deduplicatedPrompts, visibleDailyViralPrompts, visiblePoliticalPrompts, menuSections])

  useEffect(() => { setPage(1) }, [active, query, savedIds])
  const toggleSave = (id: string) => setSavedIds((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id])
  const totalPages = Math.max(1, Math.ceil(shown.length / libraryPageSize))
  const currentPage = Math.min(page, totalPages)
  const pageItems = shown.slice((currentPage - 1) * libraryPageSize, currentPage * libraryPageSize)
  const goToPage = (next: number) => {
    setPage(Math.min(Math.max(next, 1), totalPages))
    document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' })
  }
  /** A hashtag on a tile filters the library the way a pill does, then returns to the top of the grid. */
  const showHashtag = (tag: string) => {
    setActive(tag)
    document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' })
  }
  const navigate = useNavigate()
  /** Landing and top-bar links name a section id on the home page. */
  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  const openTool = (toolId: string) => {
    const tool = [...utility, ...libraryMenu, ...feature].find((item) => item.id === toolId)
    if (!tool?.enabled) return
    if (tool.placement === 'utility') {
      setActiveUtility(tool.id)
      setSidebarOpen(false)
      window.setTimeout(() => jumpTo('home-utility-area'), 0)
      return
    }
    if (tool.href) navigate(tool.href)
  }
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id) window.setTimeout(() => jumpTo(id), 80)
  }, [location.hash])
  const activePoliticalCat = parsePoliticalCategoryFilter(active)
  const title =
    active === 'All'
      ? 'All prompts'
      : active === 'Saved'
        ? 'Your saved prompts'
        : active === 'Trending'
          ? 'Trending prompts'
          : active === 'Latest'
            ? 'Latest prompts'
            : active === DAILY_VIRAL_FILTER
              ? 'Daily Viral Prompts'
              : activePoliticalCat === 'all'
                ? 'Political Posters'
                : activePoliticalCat
                  ? `Political Posters · ${getPoliticalCategoryLabel(activePoliticalCat, politicalCategories)}`
                  : `${active} prompts`
  return <div className={`app-layout ${sidebarVisible ? '' : 'no-sidebar'}`}><SeoHead pageKey="home" /><Header onMenu={() => setSidebarOpen(true)} onJump={jumpTo} onFilter={(filter) => { setActive(filter); setActiveUtility(null); jumpTo('explore') }} onSearch={(q) => { setQuery(q); setActiveUtility(null) }} adminLoggedIn={adminLoggedIn} prompts={deduplicatedPrompts} /><div className="page-body">{sidebarVisible && <Sidebar open={sidebarOpen} active={active} onHome={() => { setActive('All'); setQuery(''); setActiveUtility(null); setSidebarOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }} activeUtility={activeUtility} onOpenUtility={(id) => { setActiveUtility(id); setSidebarOpen(false); window.setTimeout(() => document.getElementById('home-utility-area')?.scrollIntoView({ behavior: 'smooth' }), 0) }} onSelect={(category) => { setActive(category); setActiveUtility(null); setSidebarOpen(false); document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' }) }} onClose={() => setSidebarOpen(false)} />}
    <main className={`main-content ${utilityOpen ? 'recorder-main-wide' : ''}`}><div className={`content-inner ${utilityOpen ? 'recorder-content-wide' : ''}`}>{!utilityOpen && <HomeLanding onJump={jumpTo} onOpenTool={openTool} onNavigate={navigate} allPrompts={deduplicatedPrompts} politicalPrompts={politicsPrompts} onSelectCategory={(cat) => { setActive(cat); setActiveUtility(null); jumpTo('explore') }} />}<div id="home-utility-area">{utilityTool?.overlay ? null : utilityTool && <ToolSurface tool={utilityTool} />}</div>{utilityTool?.overlay && <ToolSurface tool={utilityTool} onClose={() => setActiveUtility(null)} />}        <TrendingBlogsSection prompts={prompts} />
        <FeatureHero prompts={deduplicatedPrompts} />

        {politicsPrompts.length > 0 && (
          <section className="curated-home-section politics-section" id="politics-posters">
            <div className="curated-section-header">
              <div>
                <span className="curated-section-eyebrow">
                  <ShieldCheck size={14} /> POLITICS &amp; LEADERSHIP
                </span>
                <h2 className="curated-section-title">
                  Political <em>Posters</em>
                </h2>
                <p className="curated-section-desc">
                  Election campaigns, leadership banners, public service &amp; political greeting posters
                </p>
              </div>
              <div className="curated-section-meta">
                <span className="curated-section-count">
                  {politicsPrompts.length} {politicsPrompts.length === 1 ? 'POSTER' : 'POSTERS'}
                </span>
                <Link to="/Globalsearch?filter=political" className="landing-trending-viewall">
                  <span>View All</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
            <div className="prompt-grid">
              {politicsPrompts.slice(0, 4).map((prompt, index) => (
                <PromptCard
                  key={`pol-${prompt.id}`}
                  prompt={prompt}
                  index={index}
                  saved={savedIds.includes(prompt.id)}
                  engagement={engagementFor(counts, prompt.id)}
                  onToggleSave={() => toggleSave(prompt.id)}
                  onCopy={() => record(prompt.id, 'copy')}
                  onHashtag={showHashtag}
                />
              ))}
            </div>
          </section>
        )}

        {bridalPrompts.length > 0 && (
          <section className="curated-home-section bridal-section" id="bridal-posters">
            <div className="curated-section-header">
              <div>
                <span className="curated-section-eyebrow eyebrow-bridal">
                  <Heart size={14} /> BRIDAL &amp; WEDDING
                </span>
                <h2 className="curated-section-title">
                  Bridal <em>Posters</em>
                </h2>
                <p className="curated-section-desc">
                  Indian bridal portraits, wedding celebration collages &amp; ceremonial photo posters
                </p>
              </div>
              <div className="curated-section-meta">
                <span className="curated-section-count count-bridal">
                  {bridalPrompts.length} {bridalPrompts.length === 1 ? 'POSTER' : 'POSTERS'}
                </span>
              </div>
            </div>
            <div className="prompt-grid">
              {bridalPrompts.map((prompt, index) => (
                <PromptCard
                  key={`bridal-${prompt.id}`}
                  prompt={prompt}
                  index={index}
                  saved={savedIds.includes(prompt.id)}
                  engagement={engagementFor(counts, prompt.id)}
                  onToggleSave={() => toggleSave(prompt.id)}
                  onCopy={() => record(prompt.id, 'copy')}
                  onHashtag={showHashtag}
                />
              ))}
            </div>
          </section>
        )}

        <ProductScroller />
      <section className="browse-section" id="explore">
        <div className="browse-hero-head">
          <div className="section-topline">
            <div className="browse-title-stack">
              <span className="section-kicker">
                <Sparkles size={11} /> THE PROMPT LIBRARY
              </span>
              <h2>Find your next <em>favorite.</em></h2>
              <p className="browse-subtitle">Explore curated AI prompts, cinematic portraits, and ready-to-copy templates.</p>
            </div>
            <span className="collection-count">
              <strong>{deduplicatedPrompts.length}</strong> IDEAS <span>↗</span>
            </span>
          </div>

          <div className="inline-search">
            <Search size={20} className="inline-search-icon" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search all prompts by style, keyword or hashtag..."
              aria-label="Filter the prompt library"
            />
            {query ? (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="inline-search-clear">
                <X size={16} />
              </button>
            ) : (
              <span className="inline-search-hint">
                <Sparkles size={13} /> {deduplicatedPrompts.length} Ideas
              </span>
            )}
          </div>
          <FilterBar active={active} categories={categories} hashtags={hashtags} onSelect={setActive} />
        </div>
        <div className="results-heading">
          <div>
            <span className="results-label">BROWSE THE LIBRARY</span>
            <h3>{title}</h3>
          </div>
          <div className="results-heading-right">
            {(active !== 'All' || query.trim().length > 0) && (
              <button
                type="button"
                className="results-reset-btn"
                onClick={() => {
                  setActive('All')
                  setQuery('')
                }}
              >
                <X size={13} /> Reset
              </button>
            )}
            <span className="results-number">
              <strong>{String(shown.length).padStart(2, '0')}</strong> <span>prompts</span>
            </span>
          </div>
        </div>
        {shown.length ? <><div className="prompt-grid">{pageItems.map((prompt, index) => <PromptCard key={prompt.id} prompt={prompt} index={(currentPage - 1) * libraryPageSize + index} saved={savedIds.includes(prompt.id)} engagement={engagementFor(counts, prompt.id)} onToggleSave={() => toggleSave(prompt.id)} onCopy={() => record(prompt.id, 'copy')} onHashtag={showHashtag} />)}</div>{totalPages > 1 && <nav className="library-pagination" aria-label="Prompt pages"><button className="pagination-edge" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} aria-label="Previous page"><ArrowLeft size={15} /> Prev</button><div className="pagination-pages">{pageNumbers(currentPage, totalPages).map((entry, index) => entry === 'gap' ? <span className="pagination-gap" key={`gap-${index}`}>…</span> : <button key={entry} className={`pagination-page ${entry === currentPage ? 'is-current' : ''}`} onClick={() => goToPage(entry)} aria-current={entry === currentPage ? 'page' : undefined}>{entry}</button>)}</div><span className="pagination-range">{String((currentPage - 1) * libraryPageSize + 1).padStart(2, '0')}–{String((currentPage - 1) * libraryPageSize + pageItems.length).padStart(2, '0')} of {String(shown.length).padStart(2, '0')}</span><button className="pagination-edge" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} aria-label="Next page">Next <ArrowRight size={15} /></button></nav>}</> : blogStatus === 'loading' ? <ImgMojoLoadingScreen message="Loading your prompts..." variant="embedded" /> : <div className="no-results"><span>✳</span><h3>{blogStatus === 'connected' && deduplicatedPrompts.length === 0 ? 'No published posts yet' : 'No prompts here yet'}</h3><p>{blogStatus === 'connected' && deduplicatedPrompts.length === 0 ? 'Your Blogger connection is working. Publish a post on the blog and it will appear here.' : 'Try another category or search term.'}</p>{!(blogStatus === 'connected' && deduplicatedPrompts.length === 0) && <button onClick={() => { setActive('All'); setQuery('') }}>Show all prompts <ArrowRight size={15} /></button>}</div>}
      </section>
      <AiModelsMarquee />
      <SiteFooter />
    </div></main></div></div>
}

function GlobalSearchPage({ prompts, blogStatus = 'idle', adminLoggedIn = false }: { prompts: Prompt[]; blogStatus?: 'idle' | 'loading' | 'connected' | 'error'; adminLoggedIn?: boolean }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '')
  const [activeFilter, setActiveFilter] = useState(() => new URLSearchParams(window.location.search).get('filter') ?? '')
  const [autocompleteOpen, setAutocompleteOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const searchWrapRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setSearch(params.get('q') ?? '')
    setActiveFilter(params.get('filter') ?? '')
  }, [location.search])

  useEffect(() => {
    if (!autocompleteOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(event.target as Node)) {
        setAutocompleteOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [autocompleteOpen])

  const allPrompts = useMemo(
    () => expandPromptSections(deduplicatePrompts(prompts)).filter((p) => Boolean(p.image) && !isPosterPrompt(p) && !hasBlogsHashtag(p)),
    [prompts]
  )

  const { categories: dynamicCategories, hashtags: dynamicHashtags } = useMemo(
    () => collectPromptFilters(allPrompts),
    [allPrompts]
  )

  const trimmed = search.trim()
  const cleanQuery = trimmed.toLowerCase().replace(/^#+/, '')
  const cleanFilter = activeFilter.trim().toLowerCase().replace(/^#+/, '')

  const matchingTags = useMemo(() => {
    const combined: { key: string; label: string; isHash: boolean; count: number }[] = []
    const seen = new Set<string>()
    for (const cat of dynamicCategories) {
      if (!seen.has(cat.key)) {
        seen.add(cat.key)
        combined.push({ key: cat.key, label: cat.label, isHash: false, count: cat.count })
      }
    }
    for (const tag of dynamicHashtags) {
      if (!seen.has(tag.key)) {
        seen.add(tag.key)
        combined.push({ key: tag.key, label: tag.label, isHash: true, count: tag.count })
      }
    }
    for (const preset of promptCategories) {
      const k = preset.toLowerCase()
      if (!seen.has(k) && k !== 'trending' && k !== 'latest') {
        seen.add(k)
        combined.push({ key: k, label: preset, isHash: false, count: 0 })
      }
    }
    if (!cleanQuery) return combined.slice(0, 10)
    return combined
      .filter((item) => item.key.includes(cleanQuery) || item.label.toLowerCase().includes(cleanQuery))
      .sort((a, b) => {
        const aStarts = a.key.startsWith(cleanQuery) ? 1 : 0
        const bStarts = b.key.startsWith(cleanQuery) ? 1 : 0
        return bStarts - aStarts || b.count - a.count
      })
      .slice(0, 8)
  }, [dynamicCategories, dynamicHashtags, cleanQuery])

  const filteredPrompts = useMemo(() => {
    let items = allPrompts
    if (cleanFilter && cleanFilter !== 'all') {
      const multiFilters = cleanFilter
        .split(',')
        .map((part) => part.trim().replace(/^#+/, ''))
        .filter(Boolean)

      const matchesSingleFilter = (item: Prompt, filterKey: string): boolean => {
        if (filterKey === 'non-political' || filterKey === 'daily-viral' || filterKey === 'exclude-politics') {
          return !isPoliticalBlog(item) && !hasPromptLibraryHashtag(item) && !hasAiBlogsHashtag(item)
        }
        const politicalCat = parsePoliticalCategoryFilter(filterKey)
        if (politicalCat === 'all' || filterKey === 'political' || filterKey === 'politics') {
          return isPoliticalBlog(item)
        }
        if (politicalCat) {
          return isPoliticalBlog(item) && classifyPoliticalPoster(item).key === politicalCat
        }
        if (filterKey === 'promptlibrary') {
          return hasPromptLibraryHashtag(item)
        }
        if (filterKey === 'aiblogs' || filterKey === 'aiblog' || filterKey === 'ai-blogs' || filterKey === 'ai-blog') {
          return hasAiBlogsHashtag(item)
        }
        const itemTags = promptTags(item).map((t) => t.replace(/^#+/, ''))
        const cat = (item.category || '').toLowerCase().replace(/^#+/, '')
        if (filterKey === 'birthday') {
          return (
            itemTags.some((t) => t.includes('birthday')) ||
            cat.includes('birthday') ||
            /\bbirthday\b/i.test(item.title || '')
          )
        }
        return itemTags.includes(filterKey) || cat === filterKey
      }

      items = items.filter((item) =>
        multiFilters.length > 1
          ? multiFilters.some((f) => matchesSingleFilter(item, f))
          : matchesSingleFilter(item, cleanFilter)
      )
    }
    if (!cleanQuery) return items

    const scored: { prompt: Prompt; score: number }[] = []
    for (const p of items) {
      const titleLower = (p.title || '').toLowerCase()
      const catLower = (p.category || '').toLowerCase()
      const tagsLower = promptTags(p)
      const toolLower = (p.tool || '').toLowerCase()
      const styleLower = (p.style || '').toLowerCase()
      const descLower = (p.description || '').toLowerCase()
      const promptTextLower = (p.promptText || '').toLowerCase()

      let score = 0
      if (titleLower === cleanQuery) score += 100
      else if (titleLower.startsWith(cleanQuery)) score += 75
      else if (titleLower.includes(cleanQuery)) score += 50

      if (catLower === cleanQuery || catLower.includes(cleanQuery)) score += 45
      if (tagsLower.some((t) => t === cleanQuery || t.startsWith(cleanQuery))) score += 40
      else if (tagsLower.some((t) => t.includes(cleanQuery))) score += 28

      if (toolLower.includes(cleanQuery) || styleLower.includes(cleanQuery)) score += 20
      if (descLower.includes(cleanQuery) || promptTextLower.includes(cleanQuery)) score += 12

      if (score > 0) scored.push({ prompt: p, score: score + (p.featured ? 3 : 0) })
    }
    scored.sort((a, b) => b.score - a.score || b.prompt.createdAt.localeCompare(a.prompt.createdAt))
    return scored.map((entry) => entry.prompt)
  }, [allPrompts, cleanFilter, cleanQuery])

  const autocompleteItems = useMemo(() => filteredPrompts.slice(0, 7), [filteredPrompts])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (activeIndex >= 0 && activeIndex < autocompleteItems.length) {
      const chosen = autocompleteItems[activeIndex]
      setAutocompleteOpen(false)
      setActiveIndex(-1)
      navigate(promptHref(chosen))
      return
    }
    setAutocompleteOpen(false)
    setActiveIndex(-1)
  }

  const multiFilterLabel = cleanFilter.includes(',')
    ? cleanFilter
        .split(',')
        .map((part) => part.trim().replace(/^#+/, ''))
        .filter(Boolean)
        .map((part) => `#${part.charAt(0).toUpperCase()}${part.slice(1)}`)
        .join(' & ')
    : ''

  const searchSeoHeading =
    cleanFilter === 'non-political' || cleanFilter === 'daily-viral' || cleanFilter === 'exclude-politics'
      ? 'Daily Viral Prompts'
      : multiFilterLabel
        ? `${multiFilterLabel} Prompts`
        : parsePoliticalCategoryFilter(cleanFilter)
          ? getPoliticalCategoryLabel(parsePoliticalCategoryFilter(cleanFilter)!)
          : cleanFilter === 'political' || cleanFilter === 'politics'
            ? 'Political Posters'
            : trimmed
              ? `${trimmed} Prompts`
              : activeFilter
                ? `${activeFilter} Prompts`
                : 'Search Prompts'

  const searchSeoTitle = `${searchSeoHeading} | ${BRAND_SEO_TITLE}`

  const galleryLoader = useTimedLoadingOverlay(
    `globalsearch:${location.pathname}:${cleanFilter}`,
    blogStatus === 'loading',
    2000
  )

  return (
    <div className="detail-shell globalsearch-shell">
      {galleryLoader.visible && (
        <ImgMojoLoadingScreen
          message="Loading Global Search..."
          subtitle="Preparing prompts, templates, and gallery images for you."
          variant="overlay"
          progress={galleryLoader.progress}
          exiting={galleryLoader.exiting}
        />
      )}
      <SeoHead
        pageKey="search"
        title={searchSeoTitle}
        ogTitle={searchSeoTitle}
        twitterTitle={searchSeoTitle}
      />
      <Header
        onMenu={() => navigate('/')}
        onFilter={(filter) => {
          setActiveFilter(filter)
          setSearch('')
        }}
        onSearch={(q) => setSearch(q)}
        adminLoggedIn={adminLoggedIn}
        prompts={allPrompts}
      />

      <main className="globalsearch-main">
        {/* Top Wide Pill Search Bar with Autocomplete (matching reference design) */}
        <form
          ref={searchWrapRef}
          className={`globalsearch-pill-bar ${autocompleteOpen ? 'is-open' : ''}`}
          onSubmit={handleSubmit}
          role="search"
        >
          <span className="globalsearch-pill-icon" aria-hidden="true">
            <Search size={19} />
          </span>
          <input
            ref={inputRef}
            value={search}
            onFocus={() => setAutocompleteOpen(true)}
            onChange={(event) => {
              setSearch(event.target.value)
              setAutocompleteOpen(true)
              setActiveIndex(-1)
            }}
            onKeyDown={(event) => {
              const count = autocompleteItems.length
              if (event.key === 'ArrowDown' && count > 0) {
                event.preventDefault()
                setAutocompleteOpen(true)
                setActiveIndex((prev) => (prev + 1) % count)
              } else if (event.key === 'ArrowUp' && count > 0) {
                event.preventDefault()
                setAutocompleteOpen(true)
                setActiveIndex((prev) => (prev <= 0 ? count - 1 : prev - 1))
              } else if (event.key === 'Escape') {
                setAutocompleteOpen(false)
                setActiveIndex(-1)
              }
            }}
            placeholder="Search all prompts, #hashtags, categories, ideas..."
            aria-label="Search all prompts"
            aria-autocomplete="list"
            aria-expanded={autocompleteOpen}
            autoComplete="off"
          />
          {activeFilter && (
            <button
              type="button"
              className="globalsearch-active-filter-pill"
              onClick={() => setActiveFilter('')}
              title="Clear category filter"
            >
              <span>
                {cleanFilter === 'non-political' || cleanFilter === 'daily-viral' || cleanFilter === 'exclude-politics'
                  ? 'Daily Viral Prompts'
                  : multiFilterLabel
                    ? multiFilterLabel
                    : parsePoliticalCategoryFilter(cleanFilter)
                      ? `Political · ${getPoliticalCategoryLabel(parsePoliticalCategoryFilter(cleanFilter)!)}`
                      : cleanFilter === 'political' || cleanFilter === 'politics'
                        ? '#Political'
                        : cleanFilter === 'promptlibrary'
                          ? '#PromptLibrary'
                          : activeFilter}
              </span>
              <X size={13} />
            </button>
          )}
          {search && (
            <button
              type="button"
              className="top-search-clear"
              aria-label="Clear search"
              onClick={() => {
                setSearch('')
                setActiveIndex(-1)
                inputRef.current?.focus()
              }}
            >
              <X size={15} />
            </button>
          )}

          {autocompleteOpen && (
            <div className="top-search-autocomplete globalsearch-autocomplete" role="listbox" aria-label="Prompt suggestions">
              {matchingTags.length > 0 && (
                <div className="autocomplete-section">
                  <div className="autocomplete-section-title">
                    <Sparkles size={12} />
                    <span>{cleanQuery ? 'Matching Categories & Hashtags' : 'Popular Categories & Hashtags'}</span>
                  </div>
                  <div className="autocomplete-tags-row">
                    {matchingTags.map((tag) => (
                      <button
                        type="button"
                        key={tag.key}
                        className={`autocomplete-tag-chip ${tag.isHash ? 'is-hash' : ''} ${
                          cleanFilter === tag.key ? 'is-selected' : ''
                        }`}
                        onClick={() => {
                          setActiveFilter(tag.label)
                          setAutocompleteOpen(false)
                        }}
                      >
                        <span>{tag.label.startsWith('#') ? tag.label : tag.isHash ? `#${tag.label}` : tag.label}</span>
                        {tag.count > 0 && <small>{tag.count}</small>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="autocomplete-section">
                <div className="autocomplete-section-title">
                  <Flame size={12} />
                  <span>
                    {cleanQuery
                      ? `Matching Prompts (${filteredPrompts.length})`
                      : `All Loaded Prompts (${filteredPrompts.length})`}
                  </span>
                </div>
                {autocompleteItems.length > 0 ? (
                  <div className="autocomplete-prompt-list">
                    {autocompleteItems.map((item, idx) => {
                      const itemTags = promptLabels(item).slice(0, 3)
                      return (
                        <button
                          type="button"
                          role="option"
                          aria-selected={idx === activeIndex}
                          key={item.id}
                          className={`autocomplete-prompt-item ${idx === activeIndex ? 'is-active' : ''}`}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            setAutocompleteOpen(false)
                            navigate(promptHref(item))
                          }}
                        >
                          <div className="autocomplete-prompt-thumb">
                            {item.image ? (
                              <img src={imageAtWidth(item.image, 120)} alt="" loading="lazy" />
                            ) : (
                              <Sparkles size={16} />
                            )}
                          </div>
                          <div className="autocomplete-prompt-meta">
                            <strong className="autocomplete-prompt-title">
                              {item.title || item.category || 'Creative Prompt'}
                            </strong>
                            <div className="autocomplete-prompt-sub">
                              <span className="autocomplete-prompt-cat">{item.category}</span>
                              {itemTags.map((t) => (
                                <span key={t} className="autocomplete-prompt-hash">
                                  #{t.replace(/^#+/, '')}
                                </span>
                              ))}
                            </div>
                          </div>
                          <ArrowUpRight size={15} className="autocomplete-prompt-arrow" />
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="autocomplete-empty">No matching prompts found for “{trimmed}”.</div>
                )}
              </div>
            </div>
          )}
        </form>

        {/* Visual Pin-Style Image Grid with Top-Left Back Button */}
        <section className="globalsearch-gallery-wrap" aria-label="Global prompt image gallery">
          <button
            type="button"
            className="globalsearch-back-btn"
            onClick={() => navigate('/')}
            aria-label="Back to home"
            title="Back to home"
          >
            <ArrowLeft size={20} />
          </button>

          {blogStatus === 'loading' && !galleryLoader.visible ? (
            <ImgMojoLoadingScreen
              message="Loading Global Search..."
              subtitle="Fetching prompts, templates, and gallery images from ImgMojo."
              variant="embedded"
            />
          ) : filteredPrompts.length > 0 ? (
            <div className="globalsearch-masonry">
              {filteredPrompts.map((prompt) => (
                <Link
                  to={promptHref(prompt)}
                  key={prompt.id}
                  className="globalsearch-pin-card"
                  title={prompt.title}
                >
                  {cleanFilter === 'promptlibrary' ? (
                    <img
                      src={imageAtWidth(prompt.image || '', 1600) || prompt.image || ''}
                      alt={prompt.imageAlt || prompt.title}
                      loading="lazy"
                    />
                  ) : (
                    <img
                      {...responsiveImage(prompt.image || '', '(max-width: 700px) 48vw, 24vw')}
                      alt={prompt.imageAlt || prompt.title}
                      loading="lazy"
                    />
                  )}
                  <div className="globalsearch-pin-overlay">
                    <span className="globalsearch-pin-tag">{prompt.category}</span>
                    <strong className="globalsearch-pin-title">{prompt.title}</strong>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <span>✳</span>
              <h3>No prompts match your search</h3>
              <p>Try another keyword, category, or hashtag.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setActiveFilter('')
                }}
              >
                Show all images <ArrowRight size={15} />
              </button>
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

function SiteFooter() {
  const currentYear = new Date().getFullYear()
  const { enabled: enabledTools } = useTools()
  const enabledToolIds = new Set(enabledTools.map((tool) => tool.id))
  const popularToolLinks = [
    { id: 'shorts', to: '/shorts', label: 'YouTube Shorts' },
    { id: 'poster', to: '/poster', label: 'Poster Maker' },
    { id: 'collage', to: '/collage', label: 'Collage Studio' },
    { id: 'compress-image', to: '/compress-image', label: 'Compress Image' },
    { id: 'watermark-remover', to: '/watermark-remover', label: 'Watermark Remover' },
  ].filter((item) => enabledToolIds.has(item.id))
  const telegramUrl = appConfig.community.telegramUrl || 'https://web.telegram.org/a/#-1004392723031'
  const instagramUrl = appConfig.community.instagramUrl || 'https://instagram.com/imgmojo'
  const facebookUrl = appConfig.community.facebookUrl || 'https://www.facebook.com/imgmojo'
  return (
    <footer className="page-footer" role="contentinfo">
      <div className="footer-container">
        <div className={`footer-columns ${popularToolLinks.length > 0 ? 'has-tools-col' : ''}`}>
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand" aria-label="ImgMojo">
              <img className="footer-logo-full" src="/images/imgmojo-logo.png" alt="ImgMojo" />
            </Link>
            <p className="footer-brand-desc">
              ImgMojo is a free AI Prompt Library &amp; Dynamic Prompt Customizer. Browse example-backed AI prompts, customize dynamic prompts with live variables, and create political templates free for ChatGPT, Google Gemini, and Midjourney.
            </p>
            <div className="footer-social-row" aria-label="Social media">
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="footer-social-link footer-social-instagram" aria-label="Instagram" title="Follow us on Instagram">
                <Instagram size={18} />
              </a>
              <a href={telegramUrl} target="_blank" rel="noreferrer" className="footer-social-link footer-social-telegram" aria-label="Telegram" title="Join our Telegram Channel">
                <TelegramIcon size={18} />
              </a>
              <a href={facebookUrl} target="_blank" rel="noreferrer" className="footer-social-link footer-social-facebook" aria-label="Facebook" title="Follow us on Facebook">
                <Facebook size={18} />
              </a>
              <a href="https://linkedin.com/company/imgmojo" target="_blank" rel="noreferrer" className="footer-social-link" aria-label="LinkedIn" title="Connect on LinkedIn">
                <Linkedin size={18} />
              </a>
              <a href="https://twitter.com/imgmojo" target="_blank" rel="noreferrer" className="footer-social-link" aria-label="Twitter" title="Follow us on X (Twitter)">
                <Twitter size={18} />
              </a>
              <a href={`mailto:${appConfig.supportEmail || 'imgmojo@gmail.com'}`} className="footer-social-link" aria-label="Email Support" title="Email Support">
                <Mail size={18} />
              </a>
            </div>
          </div>

          {popularToolLinks.length > 0 && (
            <nav className="footer-col" aria-label="Creative Tools">
              <strong>Popular Tools</strong>
              {popularToolLinks.map((item) => (
                <Link key={item.id} to={item.to}>{item.label}</Link>
              ))}
            </nav>
          )}

          <nav className="footer-col" aria-label="Prompt Collections">
            <strong>Prompts &amp; Templates</strong>
            <Link to="/political-templates">Free Political Templates</Link>
            <Link to="/cricket-scorecard">Cricket Scorecard Generator</Link>
            <Link to="/events">Generate Poster for Events</Link>
            <Link to="/Globalsearch?filter=daily-viral">Daily Viral Prompts</Link>
            <Link to="/Globalsearch?q=festival">Festival Prompts</Link>
          </nav>

          <nav className="footer-col" aria-label="Company">
            <strong>Company</strong>
            <Link to="/about">About Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/disclaimer">Disclaimer</Link>
            <Link to="/terms">Terms &amp; Conditions</Link>
            <Link to="/store">Digital Store</Link>
          </nav>

          <nav className="footer-col" aria-label="Support">
            <strong>Support</strong>
            <Link
              to="/support"
              className="support-bmc-btn footer-bmc-btn"
            >
              <CoffeeSupportIcon size={16} className="support-bmc-icon" />
              <span>Support me</span>
            </Link>
            <Link to="/contact">Contact Us</Link>
            <Link to="/report-bug">Report a Bug</Link>
            <Link to="/feature-request">Feature Request</Link>
            <a href={`mailto:${appConfig.supportEmail || 'imgmojo@gmail.com'}`}>{appConfig.supportEmail || 'imgmojo@gmail.com'}</a>
          </nav>
        </div>

        <div className="footer-bottom-bar">
          <p className="footer-copyright">
            &copy; {currentYear} ImgMojo – Free AI Prompts, Dynamic Prompts &amp; Political Poster Templates. All rights reserved.
          </p>
          <div className="footer-bottom-links">
            <Link to="/privacy">Privacy</Link>
            <span className="footer-dot" aria-hidden="true">&bull;</span>
            <Link to="/disclaimer">Disclaimer</Link>
            <span className="footer-dot" aria-hidden="true">&bull;</span>
            <Link to="/terms">Terms</Link>
            <span className="footer-dot" aria-hidden="true">&bull;</span>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

function InfoRoute({ kind }: { kind: InfoKind }) {
  if (kind === 'about') {
    return <div className="detail-shell"><SeoHead pageKey="about" /><Header onMenu={() => {}} /><AboutUs /><SiteFooter /></div>
  }
  if (kind === 'contact') {
    return <div className="detail-shell"><SeoHead pageKey="contact" /><Header onMenu={() => {}} /><ContactUs /><SiteFooter /></div>
  }
  if (kind === 'privacy') {
    return <div className="detail-shell"><SeoHead pageKey="privacy" /><Header onMenu={() => {}} /><PrivacyPolicy /><SiteFooter /></div>
  }
  if (kind === 'disclaimer') {
    return <div className="detail-shell"><SeoHead pageKey="disclaimer" /><Header onMenu={() => {}} /><Disclaimer /><SiteFooter /></div>
  }
  if (kind === 'terms') {
    return <div className="detail-shell"><SeoHead pageKey="terms" /><Header onMenu={() => {}} /><TermsConditions /><SiteFooter /></div>
  }
  return <div className="detail-shell"><SeoHead pageKey={kind} /><Header onMenu={() => {}} /><InfoPage kind={kind} /><SiteFooter /></div>
}

function SeoHubRoute({
  kind,
  prompts,
  adminLoggedIn = false,
}: {
  kind: 'prompts' | 'dynamic-prompts' | 'political-templates'
  prompts: Prompt[]
  adminLoggedIn?: boolean
}) {
  const navigate = useNavigate()
  const headerEl = (
    <Header
      onMenu={() => navigate('/')}
      adminLoggedIn={adminLoggedIn}
      prompts={prompts}
    />
  )
  const footerEl = <SiteFooter />

  if (kind === 'dynamic-prompts') {
    return <DynamicPromptsLandingPage prompts={prompts} header={headerEl} footer={footerEl} />
  }
  if (kind === 'political-templates') {
    return <PoliticalTemplatesLandingPage prompts={prompts} header={headerEl} footer={footerEl} />
  }
  return <PromptsLandingPage prompts={prompts} header={headerEl} footer={footerEl} />
}

function StoreFeatureList({ features, benefits }: { features: StoreFeature[]; benefits: string[] }) {
  if (!features.length) return null
  return <ul className="store-feature-list">{features.map((feature) => {
    const premium = feature.tier === 'premium'
    const active = premium ? (feature.benefitKey ? benefits.includes(feature.benefitKey) : false) : true
    return <li className={`store-feature ${premium ? 'store-feature-premium' : ''} ${premium && !active ? 'store-feature-locked' : ''}`} key={feature.id}>
      {premium ? (active ? <LockOpen size={13} /> : <Lock size={13} />) : <Check size={13} />}
      <span><strong>{feature.title}</strong>{feature.description && <small>{feature.description}</small>}</span>
      {premium && <em>{active ? 'UNLOCKED' : 'PREMIUM'}</em>}
    </li>
  })}</ul>
}

function StorePage() {
  const [products, setProducts] = useState<StoreProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [category, setCategory] = useState(() => new URLSearchParams(window.location.search).get('type') || 'all')
  const customer = useCustomer()
  useEffect(() => {
    fetch('/api/store/products').then(async (response) => {
      const data = await response.json() as { products?: StoreProduct[]; error?: string }
      if (!response.ok) throw new Error(data.error || 'Could not load products.')
      setProducts(data.products ?? [])
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Store is unavailable.'))
      .finally(() => setLoading(false))
  }, [])
  useEffect(() => { setCategory(new URLSearchParams(location.search).get('type') || 'all') }, [location.search])
  const visible = products.filter((product) => category === 'all' || product.type === category)
  return <div className="detail-shell store-shell"><SeoHead pageKey="store" /><Header onMenu={() => {}} /><main className="store-page"><Link className="store-back-link" to="/"><ArrowLeft size={14} /> Prompt library</Link><section className="store-hero"><span className="feature-eyebrow"><Store size={14} /> DIGITAL STORE</span><h1>Poster Packs &amp; Creative Guides</h1><p>Curated digital poster packs, prompt collections, and practical guides with every feature listed up front. Premium packs unlock the moment your license code is redeemed.</p></section><nav className="store-filters" aria-label="Product categories"><Link className={category === 'all' ? 'active' : ''} to="/store">All products</Link><Link className={category === 'software' ? 'active' : ''} to="/store?type=software">Software</Link><Link className={category === 'pdf' ? 'active' : ''} to="/store?type=pdf">PDF</Link></nav>{loading && <div className="store-empty">Loading products…</div>}{error && <div className="store-empty store-error" role="alert">{error}</div>}{!loading && !error && visible.length === 0 && <div className="store-empty"><span><Copy size={23} /></span><h2>No products listed yet</h2><p>Products and their feature lists come from the store database. Add them in Creator Studio under Digital store.</p></div>}{visible.length > 0 && <div className="store-product-grid">{visible.map((product) => <article className={`store-product-card ${product.premium ? 'store-product-premium' : ''}`} key={product.id}><div className="store-product-image">{product.imageUrl ? <img src={product.imageUrl} alt="" loading="lazy" /> : product.type === 'pdf' ? <Copy size={31} /> : <Sparkles size={31} />}<span>{product.type === 'pdf' ? 'PDF' : 'SOFTWARE'}</span>{product.premium && <em className="store-premium-flag">PREMIUM</em>}</div><div className="store-product-copy"><h2>{product.title}</h2><p>{product.description}</p><StoreFeatureList features={product.features} benefits={customer.benefits} />{product.features.some((feature) => feature.tier === 'premium') && <p className="store-feature-hint">Premium features unlock after payment.</p>}<div className="store-product-buy"><strong>{productPrice(product)}</strong><Link to={`/checkout/${encodeURIComponent(product.id)}`}>Buy now <ArrowRight size={15} /></Link></div></div></article>)}</div>}<p className="store-security-note"><ShieldCheck size={14} /> Pay with the on-screen instructions, then redeem your license code in your account to unlock premium features.</p></main><SiteFooter /></div>
}

function CheckoutPage() {
  const { productId = '' } = useParams()
  const [product, setProduct] = useState<StoreProduct | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const customer = useCustomer()
  useEffect(() => {
    fetch('/api/store/products').then(async (response) => {
      const data = await response.json() as { products?: StoreProduct[]; error?: string }
      if (!response.ok) throw new Error(data.error || 'Could not load product.')
      setProduct((data.products ?? []).find((item) => item.id === productId) ?? null)
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Store is unavailable.'))
      .finally(() => setLoading(false))
  }, [productId])
  return <div className="detail-shell store-shell"><SeoHead title={product ? `${product.title} | ${BRAND_SEO_TITLE}` : `Checkout | ${BRAND_SEO_TITLE}`} robots="noindex, nofollow" /><Header onMenu={() => {}} /><main className="checkout-page"><Link className="store-back-link" to="/store"><ArrowLeft size={14} /> Back to products</Link><section className="checkout-card"><div className="checkout-icon"><ShieldCheck size={24} /></div><span className="section-kicker">PAYMENT</span><h1>{loading ? 'Loading checkout…' : product?.title || 'Product unavailable'}</h1>{product && <><p className="checkout-description">{product.description}</p><div className="checkout-summary"><span>{product.type === 'pdf' ? 'PDF download' : 'Software access'}</span><strong>{productPrice(product)}</strong></div><div className="checkout-feature-panel"><span className="admin-kicker">WHAT YOU GET</span><StoreFeatureList features={product.features} benefits={customer.benefits} /></div><ol className="checkout-steps"><li><span>1</span><div><strong>Pay the listed price</strong><p>Payment is handled by the store owner. Open the store page or reply to the link you were sent to arrange it.</p></div></li><li><span>2</span><div><strong>Receive your license code</strong><p>After the payment is confirmed you are sent a code, for example PS-A1B2-C3D4-E5F6.</p></div></li><li><span>3</span><div><strong>Redeem it in your account</strong><p>Signing in and redeeming unlocks every premium feature on this product, such as watermark-free recording.</p></div></li></ol><div className="checkout-redeem-row">{customer.user ? <><BadgeCheck size={16} /> <span>Signed in as {customer.user.email}</span><Link to="/account">Manage license <ArrowRight size={14} /></Link></> : <><KeyRound size={16} /> <span>Already paid? Sign in and redeem your code.</span><Link to="/account">Go to my account <ArrowRight size={14} /></Link></>}</div></>}{error && <p className="checkout-error" role="alert">{error}</p>}{!loading && !product && !error && <p className="checkout-error">This product is no longer available.</p>}</section></main><SiteFooter /></div>
}

function benefitLabels(products: StoreProduct[], benefitKey: string) {
  const matches: string[] = []
  for (const product of products) for (const feature of product.features) if (feature.benefitKey === benefitKey) matches.push(`${product.title} · ${feature.title}`)
  return matches
}

function AccountPage() {
  const customer = useCustomer()
  const [products, setProducts] = useState<StoreProduct[]>([])
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    fetch('/api/store/products').then(async (response) => {
      const data = await response.json() as { products?: StoreProduct[] }
      setProducts(data.products ?? [])
    }).catch(() => setProducts([]))
  }, [])
  useEffect(() => { void loadCustomerSession() }, [])
  const [providers, setProviders] = useState<SocialProviderFlags>({ google: false, facebook: false })
  const [facebookBusy, setFacebookBusy] = useState(false)
  const googleButtonRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => { void loadSocialProviders().then(setProviders) }, [])
  const completeSocialSignIn = async (provider: 'google' | 'facebook', credential: string) => {
    setBusy(true); setError(''); setNotice('')
    try {
      await signInWithProvider(provider, credential)
      setNotice(`Signed in with ${provider === 'google' ? 'Google' : 'Facebook'}. Your premium features appear here once redeemed.`)
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Social sign-in failed.') }
    finally { setBusy(false); setFacebookBusy(false) }
  }
  useEffect(() => {
    if (!providers.google || customer.user || !googleButtonRef.current) return
    mountGoogleSignInButton(googleButtonRef.current, (credential) => { void completeSocialSignIn('google', credential) })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Google sign-in could not load.'))
  }, [providers.google, customer.user])
  const facebookSignIn = async () => {
    setFacebookBusy(true); setError(''); setNotice('')
    try { await completeSocialSignIn('facebook', await requestFacebookToken()) }
    catch (reason) { setFacebookBusy(false); setError(reason instanceof Error ? reason.message : 'Facebook sign-in failed.') }
  }
  const socialRow = providers.google || providers.facebook ? <div className="account-social"><div className="login-divider"><span />or<span /></div>{providers.google && <div className="account-google-button" ref={googleButtonRef} />}{providers.facebook && <button className="account-facebook-button" type="button" onClick={() => { void facebookSignIn() }} disabled={busy || facebookBusy}><Facebook size={17} /> {facebookBusy ? 'Connecting…' : 'Continue with Facebook'}</button>}</div> : null
  const authenticate = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      if (mode === 'signup') { await signUp(email, password, displayName); setNotice('Account created. Your premium features appear here once redeemed.') }
      else { await signIn(email, password); setNotice('Signed in.') }
      setPassword('')
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not complete that request.') }
    finally { setBusy(false) }
  }
  const redeem = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      await redeemLicenseCode(code)
      setNotice('License redeemed. Premium features are now unlocked in this account.')
      setCode('')
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not redeem that code.') }
    finally { setBusy(false) }
  }
  const logout = () => { void signOut(); setError(''); setNotice('Signed out.') }
  return <div className="detail-shell store-shell"><SeoHead title={`My Account | ${BRAND_SEO_TITLE}`} robots="noindex, nofollow" /><Header onMenu={() => {}} /><main className="account-page"><Link className="store-back-link" to="/"><ArrowLeft size={14} /> Back to the library</Link>{customer.user ? <section className="account-card"><div className="account-card-head"><span className="section-kicker">MY ACCOUNT</span><h1>{customer.user.displayName || customer.user.email}</h1><p>{customer.user.signupSource === 'password' ? customer.user.email : `Signed in with ${customer.user.signupSource === 'google' ? 'Google' : 'Facebook'}`}</p></div><div className="account-unlocks"><span className="admin-kicker">UNLOCKED PREMIUM FEATURES</span>{customer.entitlements.length ? <ul>{customer.entitlements.map((entitlement) => <li key={`${entitlement.productId}-${entitlement.benefitKey}`}><LockOpen size={15} /><div><strong>{benefitLabels(products, entitlement.benefitKey).join(', ') || entitlement.benefitKey}</strong>{entitlement.expiresAt && <small>Valid until {new Date(entitlement.expiresAt).toLocaleDateString()}</small>}</div></li>)}</ul> : <p className="account-empty">No premium features unlocked yet. Pay for a product, then redeem its license code below.</p>}</div><form className="account-redeem" onSubmit={redeem}><label>License code<input value={code} onChange={(event) => setCode(event.target.value)} placeholder="PS-XXXX-XXXX-XXXX" autoComplete="off" required /></label><button className="admin-primary" type="submit" disabled={busy || !code.trim()}>{busy ? 'Checking…' : 'Redeem code'} <KeyRound size={15} /></button></form><div className="account-foot"><Link to="/store">Browse products <ArrowRight size={14} /></Link><button className="admin-secondary" type="button" onClick={logout}><LogOut size={15} /> Sign out</button></div>{notice && <p className="menu-manager-message" role="status">{notice}</p>}{error && <p className="editor-error" role="alert">{error}</p>}</section> : <section className="account-card"><div className="account-card-head"><span className="section-kicker">CUSTOMER SIGN IN</span><h1>Your licenses, one account</h1><p>Sign in to redeem a license code and unlock the premium features of every product you own.</p></div><div className="account-mode-tabs"><button type="button" className={mode === 'signin' ? 'active' : ''} onClick={() => { setMode('signin'); setError('') }}>Sign in</button><button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError('') }}>Create account</button></div><form className="account-form" onSubmit={authenticate}>{mode === 'signup' && <label className="editor-field">Name <span className="field-optional">OPTIONAL</span><input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={60} placeholder="How should we greet you?" /></label>}<label className="editor-field">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required /></label><label className="editor-field">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required /></label><button className="publish-button" type="submit" disabled={busy}>{busy ? 'Working…' : mode === 'signup' ? 'Create account' : 'Sign in'} <ArrowRight size={16} /></button></form>{socialRow}{notice && <p className="menu-manager-message" role="status">{notice}</p>}{error && <p className="editor-error" role="alert">{error}</p>}<p className="account-privacy"><ShieldCheck size={15} /> Passwords are stored hashed on the server. This account is only used for product licenses.</p></section>}</main><SiteFooter /></div>
}

function ToolPage({ tool, prompts = [] }: { tool: ToolDefinition; prompts?: Prompt[] }) {
  const navigate = useNavigate()
  const [savedIds, setSavedIds] = useState<string[]>([])
  const { counts, record } = useEngagement()

  const toggleSave = (id: string) =>
    setSavedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]))

  const instagramUsername = appConfig.community.instagramUsername || 'imgmojo'
  const instagramUrl = appConfig.community.instagramUrl || `https://www.instagram.com/${instagramUsername}/`
  const telegramUrl = appConfig.community.telegramUrl || 'https://web.telegram.org/a/#-1004392723031'
  const facebookUrl = appConfig.community.facebookUrl || 'https://www.facebook.com/imgmojo'

  const blogPosts = useMemo(() => {
    return deduplicatePrompts(prompts).slice(0, 8)
  }, [prompts])

  const hasDedicatedSeo = Boolean(SEO_CONFIG[tool.id])

  return (
    <div className="detail-shell tool-page">
      <SeoHead
        toolId={tool.id}
        {...(!hasDedicatedSeo
          ? {
              title: `${tool.title} | ${BRAND_SEO_TITLE}`,
              ogTitle: `${tool.title} | ${BRAND_SEO_TITLE}`,
              twitterTitle: `${tool.title} | ${BRAND_SEO_TITLE}`,
            }
          : {})}
      />
      <Header onMenu={() => {}} />
      <ToolSurface tool={tool} />

      {/* Community Section after FAQ */}
      <section className="tool-community-wrap" aria-label="Join our community">
        <div className="tool-section-container">
          <div className="tool-section-head">
            <div>
              <span className="section-kicker">COMMUNITY &amp; CHANNELS</span>
              <h2>Join Our Creative Community</h2>
              <p>Follow our channels on Instagram, Telegram, and Facebook for daily prompts, tutorials, and new tools.</p>
            </div>
          </div>
          <div className="tool-community-grid">
            <a href={instagramUrl} target="_blank" rel="noreferrer" className="tool-community-card card-instagram">
              <div className="tool-community-icon badge-instagram">
                <Instagram size={22} />
              </div>
              <div className="tool-community-body">
                <strong>Follow on Instagram</strong>
                <span>Daily visual prompts, reels &amp; tutorials <b>@{instagramUsername}</b></span>
              </div>
              <span className="tool-community-btn btn-instagram">
                Follow <ArrowUpRight size={14} />
              </span>
            </a>

            <a href={telegramUrl} target="_blank" rel="noreferrer" className="tool-community-card card-telegram">
              <div className="tool-community-icon badge-telegram">
                <TelegramIcon size={22} />
              </div>
              <div className="tool-community-body">
                <strong>Join Telegram Channel</strong>
                <span>Instant prompt drops, exclusive creative tools &amp; community discussions</span>
              </div>
              <span className="tool-community-btn btn-telegram">
                Join Channel <ArrowUpRight size={14} />
              </span>
            </a>

            <a href={facebookUrl} target="_blank" rel="noreferrer" className="tool-community-card card-facebook">
              <div className="tool-community-icon badge-facebook">
                <Facebook size={22} />
              </div>
              <div className="tool-community-body">
                <strong>Follow on Facebook</strong>
                <span>Latest announcements, tutorials &amp; creative community updates</span>
              </div>
              <span className="tool-community-btn btn-facebook">
                Follow Page <ArrowUpRight size={14} />
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* Blog Posts Section after FAQ */}
      {blogPosts.length > 0 && (
        <section className="tool-blog-wrap" aria-label="Latest blog posts and prompts">
          <div className="tool-section-container">
            <div className="tool-section-head">
              <div>
                <span className="section-kicker">LATEST FROM OUR BLOG</span>
                <h2>Explore Popular Blog Posts &amp; AI Prompts</h2>
                <p>Trending ready-to-copy prompts, creative guides, and community showcases.</p>
              </div>
              <Link to="/" className="detail-view-all-btn">
                View all blog posts <ArrowRight size={14} />
              </Link>
            </div>
            <div className="prompt-grid">
              {blogPosts.map((prompt, index) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  index={index}
                  saved={savedIds.includes(prompt.id)}
                  engagement={engagementFor(counts, prompt.id)}
                  onToggleSave={() => toggleSave(prompt.id)}
                  onCopy={() => record(prompt.id, 'copy')}
                  onHashtag={(tag) => navigate(`/?filter=${encodeURIComponent(tag)}`)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <SiteFooter />
    </div>
  )
}

export { applyPromptCustomizations, parsePromptPlaceholders, type PromptPlaceholder }

export interface PartyLogo {
  id: string
  name: string
  partyName: string
  src: string
  visualSpec: string
  colorTheme?: string
  hindiName?: string
  symbolName?: string
  keywords?: string
  aliases?: string[]
}

export const POLITICAL_PARTY_LOGOS: PartyLogo[] = [
  {
id: 'samajsevi',
    name: 'निर्दलीय',
    partyName: 'समाजसेवी / निर्दलीय',
    hindiName: 'समाजसेवी/निर्दलीय',
    symbolName: 'Social Worker / Independent (समाजसेवी)',
    src: '/templates/logos/logo-samajsevi.png',
    colorTheme: 'Clean White & Navy',
    keywords: 'samajsevi nirdaliya independent social worker candidate leader public servant sevak',
    visualSpec:
      'a circular white emblem badge depicting a respectful folded hands namaste social worker portrait figure (Independent Candidate / Samajsevi)',
  },
  {
    id: 'bjp',
    name: 'BJP',
    partyName: 'BJP : भारतीय जनता पार्टी',
    hindiName: 'भारतीय जनता पार्टी',
    symbolName: 'Lotus (कमल)',
    src: '/templates/logos/logo-bjp.png',
    colorTheme: 'Saffron Orange & Green',
    keywords: 'bjp bharatiya janata party lotus kamal modi narendra modi saffron',
    aliases: ['lotus'],
    visualSpec:
      'a circular white emblem badge with a split green and saffron-orange outer ring containing a bold black line-art blooming Lotus flower (BJP Kamal election symbol) centered inside',
  },
  {
id: 'inc',
    name: 'INC',
    partyName: 'INC : कांग्रेस',
    hindiName: 'कांग्रेस',
    symbolName: 'Hand (हाथ)',
    src: '/templates/logos/logo-inc.png',
    colorTheme: 'Tricolour Saffron, White & Green',
    keywords: 'inc congress indian national congress hand hath panja tricolour rahul gandhi',
    aliases: ['hand'],
    visualSpec:
      'a circular white emblem badge with a saffron-orange and green tricolour outer ring containing a bold black line-art raised open right palm (INC Hand election symbol) centered inside',
  },
  {
id: 'jdu',
    name: 'JDU',
    partyName: 'JDU : जनता दल (यूनाइटेड)',
    hindiName: 'जनता दल (यूनाइटेड)',
    symbolName: 'Arrow (तीर)',
    src: '/templates/logos/logo-jdu.png',
    colorTheme: 'Emerald Green & White',
    keywords: 'jdu janata dal united arrow teer teer nitish kumar bihar green',
    visualSpec:
      'a circular white emblem badge with a green outer band containing a bold black horizontal pointing Arrow (JDU Teer election symbol) centered inside',
  },
  {
id: 'jmm',
    name: 'JMM',
    partyName: 'JMM : झारखंड मुक्ति मोर्चा',
    hindiName: 'झारखंड मुक्ति मोर्चा',
    symbolName: 'Bow & Arrow (तीर कमान)',
    src: '/templates/logos/logo-jmm.png',
    colorTheme: 'Forest Green & White',
    keywords: 'jmm jharkhand mukti morcha bow arrow teer dhanush hemant soren jharkhand green',
    visualSpec:
      'a circular dark green emblem badge containing a white bow strung with an arrow pointing upward (JMM Bow & Arrow election symbol) with JMM inscription',
  },
  {
id: 'aap',
    name: 'AAP',
    partyName: 'AAP : आम आदमी पार्टी',
    hindiName: 'आम आदमी पार्टी',
    symbolName: 'Broom (झाड़ू)',
    src: '/templates/logos/logo-aap.png',
    colorTheme: 'Royal Blue & White',
    keywords: 'aap aam aadmi party broom jhadu kejriwal arvind kejriwal blue',
    aliases: ['broom'],
    visualSpec:
      'a circular white emblem badge with a blue outer ring containing a bold black horizontal sweeping broom (AAP Jhadu election symbol) centered inside',
  },
  {
id: 'rjd',
    name: 'RJD',
    partyName: 'RJD : राष्ट्रीय जनता दल',
    hindiName: 'राष्ट्रीय जनता दल',
    symbolName: 'Lantern (लालटेन)',
    src: '/templates/logos/logo-rjd.png',
    colorTheme: 'Emerald Green & White',
    keywords: 'rjd rashtriya janata dal lantern lalten lalu prasad yadav tejashwi green',
    visualSpec:
      'a circular white emblem badge with a dark-green outer ring containing a classic kerosene Hurricane Lantern (RJD Lalten election symbol) centered inside',
  },
  {
id: 'sp',
    name: 'SP',
    partyName: 'SP : समाजवादी पार्टी',
    hindiName: 'समाजवादी पार्टी',
    symbolName: 'Bicycle (साइकिल)',
    src: '/templates/logos/logo-sp.png',
    colorTheme: 'Crimson Red & Green',
    keywords: 'sp samajwadi party bicycle cycle cycle akhilesh yadav mulayam singh red green',
    visualSpec:
      'a circular emblem badge with red top and green bottom containing a white line-art bicycle (Samajwadi Party Cycle election symbol) centered inside',
  },
  {
id: 'ajsu',
    name: 'AJSU',
    partyName: 'AJSU : ऑल झारखंड स्टूडेंट्स यूनियन',
    hindiName: 'ऑल झारखंड स्टूडेंट्स यूनियन',
    symbolName: 'Banana (केला)',
    src: '/templates/logos/logo-ajsu.png',
    colorTheme: 'Tricolour & Yellow',
    keywords: 'ajsu all jharkhand students union banana kela jharkhand sudesh mahto',
    visualSpec:
      'a circular white emblem badge with rainbow-tricolour border containing a curved ripe yellow Banana (AJSU Kela election symbol) centered inside',
  },
  {
id: 'iyc',
    name: 'IYC',
    partyName: 'IYC : भारतीय युवा कांग्रेस',
    hindiName: 'भारतीय युवा कांग्रेस',
    symbolName: 'Youth Congress Hand',
    src: '/templates/logos/logo-iyc.png',
    colorTheme: 'Tricolour & White',
    keywords: 'iyc indian youth congress yuva congress rahul gandhi youth congress hand',
    visualSpec:
      'a circular white emblem badge with a tricolour border containing the Indian Youth Congress logo featuring a raised open hand centered inside',
  },
  {
id: 'bjym',
    name: 'BJYM',
    partyName: 'BJYM : भारतीय जनता युवा मोर्चा',
    hindiName: 'भारतीय जनता युवा मोर्चा',
    symbolName: 'BJYM Youth Torch',
    src: '/templates/logos/logo-bjym.png',
    colorTheme: 'Saffron, Cyan & Orange',
    keywords: 'bjym bharatiya janata yuva morcha bjp youth wing torch flame',
    visualSpec:
      'a circular white emblem badge containing stylized dynamic youth figures holding a torch with vibrant orange and blue BJYM typography',
  },
  {
id: 'ljp',
    name: 'LJP',
    partyName: 'LJP : लोक जनशक्ति पार्टी (रामविलास)',
    hindiName: 'लोक जनशक्ति पार्टी (रामविलास)',
    symbolName: 'Helicopter (हेलीकॉप्टर)',
    src: '/templates/logos/logo-ljp.png',
    colorTheme: 'Blue, Green & Saffron Ring',
    keywords: 'ljp lok janshakti party ram vilas chirag paswan helicopter bihar',
    visualSpec:
      'a circular white emblem badge with a multi-color ring containing a bold line-art Helicopter (LJP Ram Vilas election symbol) centered inside',
  },
  {
id: 'rlsp',
    name: 'RLSP',
    partyName: 'RLSP : राष्ट्रीय लोक समता पार्टी',
    hindiName: 'राष्ट्रीय लोक समता पार्टी',
    symbolName: 'Ceiling Fan (छत का पंखा)',
    src: '/templates/logos/logo-rlsp.png',
    colorTheme: 'Royal Blue, White & Green',
    keywords: 'rlsp rashtriya lok samta party ceiling fan fan pankha upendra kushwaha bihar',
    visualSpec:
      'a circular emblem badge with blue, white and green horizontal stripes containing a 3-blade electric Ceiling Fan (RLSP election symbol) centered inside',
  },
  {
id: 'ham',
    name: 'HAM',
    partyName: 'HAM : हिंदुस्तानी आवाम मोर्चा (सेक्युलर)',
    hindiName: 'हिंदुस्तानी आवाम मोर्चा (सेक्युलर)',
    symbolName: 'Kadahi / Wok (कढ़ाई)',
    src: '/templates/logos/logo-ham.png',
    colorTheme: 'Crimson Red & White',
    keywords: 'ham hindustani awam morcha secular kadahi wok cooking pan jitan ram manjhi bihar red',
    visualSpec:
      'a circular emblem badge with crimson red top and bottom and a white central stripe containing a Kadahi / Cooking Wok (HAM election symbol)',
  },
  {
id: 'rld',
    name: 'RLD',
    partyName: 'RLD : राष्ट्रीय लोक दल',
    hindiName: 'राष्ट्रीय लोक दल',
    symbolName: 'Hand Pump (हैंडपंप / नल)',
    src: '/templates/logos/logo-rld.png',
    colorTheme: 'Forest Green & White',
    keywords: 'rld rashtriya lok dal hand pump nal handpump jayant chaudhary choudhary charan singh up green',
    visualSpec:
      'a circular white emblem badge with a green border and RLD letters containing a cast-iron Hand Pump water tap (RLD Handpump election symbol)',
  },
  {
id: 'apnadal',
    name: 'APNADAL(S)',
    partyName: 'APNADAL(S) : अपना दल (सोनेलाल)',
    hindiName: 'अपना दल (सोनेलाल)',
    symbolName: 'Cup & Saucer (कप प्लेट)',
    src: '/templates/logos/logo-apnadal.png',
    colorTheme: 'Orange, Navy Blue & White',
    keywords: 'apnadal apna dal sonelal cup saucer plate anupriya patel up',
    visualSpec:
      'a circular emblem badge with an orange upper half, blue lower half and a white ceramic Tea Cup on a Saucer (Apna Dal Sonelal election symbol)',
  },
  {
id: 'bsp',
    name: 'BSP',
    partyName: 'BSP : बहुजन समाज पार्टी',
    hindiName: 'बहुजन समाज पार्टी',
    symbolName: 'Elephant (हाथी)',
    src: '/templates/logos/logo-bsp.png',
    colorTheme: 'Deep Blue & White',
    keywords: 'bsp bahujan samaj party elephant hathi mayawati kanshi ram blue',
    visualSpec:
      'a circular white emblem badge with a blue outer ring containing a noble walking Elephant silhouette (BSP Hathi election symbol) facing left centered inside',
  },
  {
id: 'aimim',
    name: 'AIMIM',
    partyName: 'AIMIM : ऑल इंडिया मजलिसे-इत्तेहादुल मुस्लिमीन',
    hindiName: 'ऑल इंडिया मजलिसे-इत्तेहादुल मुस्लिमीन',
    symbolName: 'Kite (पतंग)',
    src: '/templates/logos/logo-aimim.png',
    colorTheme: 'Deep Green & White',
    keywords: 'aimim all india majlis ittehadul muslimeen kite patang asaduddin owaisi hyderabad green',
    visualSpec:
      'a circular dark-green emblem badge with white border text "ALL INDIA MAJLIS-E-ITTEHADUL MUSLIMEEN" and Urdu calligraphy containing a white line-art flying diamond Kite (AIMIM Patang election symbol) with circular eyes and tail centered inside',
  },
  {
id: 'jansuraj',
    name: 'JAN SURAJ',
    partyName: 'JAN SURAJ : जन सुराज पार्टी',
    hindiName: 'जन सुराज पार्टी',
    symbolName: 'School Bag (स्कूल बस्ता)',
    src: '/templates/logos/logo-jansuraj.png',
    colorTheme: 'Golden Yellow & Black',
    keywords: 'jan suraj jan suraaj party prashant kishor pk school bag basta bihar yellow',
    visualSpec:
      'a circular bright yellow emblem badge with circular inscription and Jan Suraaj party emblem containing education school bag symbol',
  },
  {
id: 'rlp',
    name: 'RLP',
    partyName: 'RLP : राष्ट्रीय लोकतांत्रिक पार्टी',
    hindiName: 'राष्ट्रीय लोकतांत्रिक पार्टी',
    symbolName: 'Water Bottle (पानी की बोतल)',
    src: '/templates/logos/logo-rlp.png',
    colorTheme: 'Yellow, Green & White',
    keywords: 'rlp rashtriya loktantrik party water bottle bottle hanuman beniwal rajasthan',
    visualSpec:
      'a circular white emblem badge with yellow-green arc containing a vertical clear Water Bottle (RLP election symbol) centered inside',
  },
  {
id: 'abvp',
    name: 'ABVP',
    partyName: 'ABVP : अखिल भारतीय विद्यार्थी परिषद',
    hindiName: 'अखिल भारतीय विद्यार्थी परिषद',
    symbolName: 'ABVP Student Flag',
    src: '/templates/logos/logo-abvp.png',
    colorTheme: 'Red, Navy & Gold',
    keywords: 'abvp akhil bharatiya vidyarthi parishad student organization flag flame ज्ञान शील एकता',
    visualSpec:
      'a circular white emblem badge with navy lettering containing the sacred flame and flag motif of Akhil Bharatiya Vidyarthi Parishad (ABVP)',
  },
  {
id: 'asp',
    name: 'ASP',
    partyName: 'ASP : आजाद समाज पार्टी (कांशीराम)',
    hindiName: 'आजाद समाज पार्टी (कांशीराम)',
    symbolName: 'Kettle (केतली)',
    src: '/templates/logos/logo-asp.png',
    colorTheme: 'Royal Blue & White',
    keywords: 'asp azad samaj party kanshi ram kettle ketli chandra shekhar aazad ravan blue',
    visualSpec:
      'a circular solid royal-blue emblem badge containing a crisp white line-art tea Kettle (ASP Ketli election symbol) with ASP letters centered inside',
  },
  {
id: 'gfp',
    name: 'GFP',
    partyName: 'GFP : गोवा फॉरवर्ड पार्टी',
    hindiName: 'गोवा फॉरवर्ड पार्टी',
    symbolName: 'Coconut (नारियल)',
    src: '/templates/logos/logo-gfp.png',
    colorTheme: 'Indigo Purple & Coconut Brown',
    keywords: 'gfp goa forward party coconut nariyal vijai sardesai goa purple',
    visualSpec:
      'a circular purple emblem badge containing a whole and sliced Coconut (Goa Forward Party election symbol) with GOA FORWARD inscription',
  },
  {
id: 'inld',
    name: 'INLD',
    partyName: 'INLD : इंडियन नेशनल लोक दल',
    hindiName: 'इंडियन नेशनल लोक दल',
    symbolName: 'Spectacles (चश्मा)',
    src: '/templates/logos/logo-inld.png',
    colorTheme: 'Teal Green & White',
    keywords: 'inld indian national lok dal spectacles glasses chashma om prakash chautala haryana green',
    visualSpec:
      'a circular dark teal-green emblem badge containing white frame Spectacles / Eyeglasses (INLD Chashma election symbol) with INLD lettering',
  },
  {
id: 'mns',
    name: 'MNS',
    partyName: 'MNS : महाराष्ट्र नवनिर्माण सेना',
    hindiName: 'महाराष्ट्र नवनिर्माण सेना',
    symbolName: 'Railway Engine (रेल इंजन)',
    src: '/templates/logos/logo-mns.png',
    colorTheme: 'Saffron Orange & Charcoal',
    keywords: 'mns maharashtra navnirman sena railway engine train rail engine raj thackeray',
    visualSpec:
      'a circular white emblem badge with a saffron border containing a vintage steam Railway Engine train locomotive (MNS election symbol) centered inside',
  },
  {
id: 'ncp',
    name: 'NCP',
    partyName: 'NCP : नेशनलिस्ट कांग्रेस पार्टी',
    hindiName: 'नेशनलिस्ट कांग्रेस पार्टी',
    symbolName: 'Clock (घड़ी)',
    src: '/templates/logos/logo-ncp.png',
    colorTheme: 'Tricolour Saffron, White & Green',
    keywords: 'ncp nationalist congress party clock ghadi alarm clock sharad pawar ajit pawar',
    aliases: ['clock'],
    visualSpec:
      'a circular white emblem badge with a tricolour outer ring containing a classic two-legged alarm Clock (NCP Ghadi election symbol) set at 10 past 10 centered inside',
  },
  {
id: 'nsui',
    name: 'NSUI',
    partyName: 'NSUI : नेशनल स्टूडेंट्स यूनियन ऑफ इंडिया',
    hindiName: 'नेशनल स्टूडेंट्स यूनियन ऑफ इंडिया',
    symbolName: 'NSUI Student Flag',
    src: '/templates/logos/logo-nsui.png',
    colorTheme: 'Tricolour & Navy Blue',
    keywords: 'nsui national students union of india student congress flag tricolour torch',
    visualSpec:
      'a circular white emblem badge with circular inscription containing the national tricolour flag and torch emblem of NSUI student union',
  },
  {
id: 'sad',
    name: 'SAD',
    partyName: 'Shiromani Akali Dal (SAD) : शिरोमणि अकाली दल',
    hindiName: 'शिरोमणि अकाली दल',
    symbolName: 'Scales (तराजू)',
    src: '/templates/logos/logo-sad.png',
    colorTheme: 'Deep Blue & Golden Orange',
    keywords: 'sad shiromani akali dal scales tarazu takazu punjab sikh sukhbir badal',
    visualSpec:
      'a circular deep-blue emblem badge with an orange border containing the golden Scales of Justice / Takazu (SAD election symbol) centered inside',
  },
  {
id: 'shivsena',
    name: 'Shiv Sena',
    partyName: 'Shiv Sena : शिवसेना',
    hindiName: 'शिवसेना',
    symbolName: 'Bow & Arrow (धनुष-बाण)',
    src: '/templates/logos/logo-shivsena.png',
    colorTheme: 'Saffron Orange & Black',
    keywords: 'shiv sena shivsena bow arrow dhanush teer eknath shinde balasaheb thackeray saffron',
    aliases: ['bow'],
    visualSpec:
      'a circular saffron-orange emblem badge containing a bold silhouette horizontal bow strung with a vertical upward-pointing arrow at the center with Shiv Sena lettering',
  },
  {
id: 'shivsena_ubt',
    name: 'Shiv Sena (UBT)',
    partyName: 'Shiv Sena (UBT) : शिवसेना (उद्धव बालासाहेब ठाकरे)',
    hindiName: 'शिवसेना (उद्धव बालासाहेब ठाकरे)',
    symbolName: 'Flaming Torch (मशाल)',
    src: '/templates/logos/logo-shivsena-ubt.png',
    colorTheme: 'Saffron Orange & Flaming Gold',
    keywords: 'shiv sena ubt uddhav thackeray mashaal flaming torch flame fire maharashtra saffron',
    visualSpec:
      'a circular saffron-orange emblem badge containing a bold flaming torch / Mashaal with burning fiery flames at top (Shiv Sena UBT election symbol)',
  },
  {
id: 'tmc',
    name: 'TMC',
    partyName: 'TRINAMOOL CONGRESS : तृणमूल कांग्रेस',
    hindiName: 'तृणमूल कांग्रेस',
    symbolName: 'Twin Flowers (जोड़ा फूल)',
    src: '/templates/logos/logo-tmc.png',
    colorTheme: 'Tricolour Green, Saffron & White',
    keywords: 'tmc all india trinamool congress mamata banerjee twin flowers jora ghas phool grass west bengal',
    visualSpec:
      'a circular white emblem badge with a tricolour circular border containing two blooming flowers rising together from grass (Trinamool Congress election symbol)',
  },
  {
id: 'ysr',
    name: 'YSRCP',
    partyName: 'YSR : वाईएसआर कांग्रेस पार्टी',
    hindiName: 'वाईएसआर कांग्रेस पार्टी',
    symbolName: 'Ceiling Fan (पंखा)',
    src: '/templates/logos/logo-ysr.png',
    colorTheme: 'Tricolour Blue, White & Green',
    keywords: 'ysr ysrcp ysr congress party ceiling fan fan jagan mohan reddy andhra pradesh',
    visualSpec:
      'a circular emblem badge with blue and green outer ring containing circular portrait leaders and central Ceiling Fan (YSRCP election symbol)',
  },
  {
id: 'conch',
    name: 'BJD',
    partyName: 'BJD : बीजू जनता दल',
    hindiName: 'बीजू जनता दल',
    symbolName: 'Conch (शंख)',
    src: '/templates/logos/logo-conch.png',
    colorTheme: 'Emerald Green & White',
    keywords: 'conch bjd biju janata dal shankha naveen patnaik odisha green',
    aliases: ['bjd'],
    visualSpec:
      'a circular white emblem badge with a bold dark-green outer ring containing a crisp black line-art horizontal sacred Conch shell (BJD Shankha election symbol) with spiral ridges on the left and curved contour lines in the center',
  },
  {
id: 'hammer',
    name: 'CPI(M)',
    partyName: 'CPI(M) : भारत की कम्युनिस्ट पार्टी (मार्क्सवादी)',
    hindiName: 'भारत की कम्युनिस्ट पार्टी (मार्क्सवादी)',
    symbolName: 'Hammer & Sickle (हथौड़ा और हंसिया)',
    src: '/templates/logos/logo-hammer.png',
    colorTheme: 'Crimson Red & White',
    keywords: 'hammer sickle cpim cpi m communist party left front star red',
    aliases: ['cpim'],
    visualSpec:
      'a circular white emblem badge with a red outer ring containing a bold red crossed hammer and sickle with a five-pointed star centered inside',
  }
]

function cleanUploadedSymbolName(rawFileName: string, fallbackIndex: number): string {
  const withoutExt = rawFileName.replace(/\.[^/.]+$/, '').trim()
  if (!withoutExt) return `Custom Party Symbol #${fallbackIndex}`
  // Detect generic system / camera / clipboard / hashed filenames
  const isGeneric =
    /^(media|img|image|photo|pic|screenshot|whatsapp|untitled|download|file|asset|symbol|logo|icon)[-_0-9a-f\s()]*$/i.test(
      withoutExt
    ) || /^[0-9a-f_-]{8,}$/i.test(withoutExt)
  if (isGeneric) {
    return `Uploaded Party Symbol #${fallbackIndex}`
  }
  return withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

function analyzeUploadedSymbolColors(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const size = 64
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve('high-contrast colored and black')
          return
        }
        ctx.drawImage(img, 0, 0, size, size)
        const data = ctx.getImageData(0, 0, size, size).data
        const counts: Record<string, number> = {
          'saffron-orange': 0,
          'emerald-green': 0,
          'crimson-red': 0,
          'royal-blue': 0,
          'golden-yellow': 0,
          black: 0,
        }
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]
          if (a < 80) continue
          if (r > 230 && g > 230 && b > 230) continue // skip white background
          if (r < 55 && g < 55 && b < 55) {
            counts.black++
          } else if (r > 190 && g >= 65 && g <= 165 && b < 70) {
            counts['saffron-orange']++
          } else if (g > 110 && g > r * 1.25 && g > b * 1.2) {
            counts['emerald-green']++
          } else if (r > 165 && g < 75 && b < 75) {
            counts['crimson-red']++
          } else if (b > 130 && b > r * 1.25) {
            counts['royal-blue']++
          } else if (r > 190 && g > 165 && b < 80) {
            counts['golden-yellow']++
          }
        }
        const sorted = Object.entries(counts)
          .filter(([, c]) => c > 12)
          .sort((a, b) => b[1] - a[1])
          .map(([name]) => name)
        if (sorted.length >= 2) {
          resolve(`${sorted[0]} and ${sorted[1]}`)
        } else if (sorted.length === 1) {
          resolve(sorted[0])
        } else {
          resolve('high-contrast bold')
        }
      } catch {
        resolve('high-contrast bold')
      }
    }
    img.onerror = () => resolve('high-contrast bold')
    img.src = dataUrl
  })
}

function getEmblemSizeDescription(sizePx: number): string {
  if (sizePx <= 50) return `Small circular badge (${sizePx}px, ~11% of poster width)`
  if (sizePx <= 72) return `Medium circular badge (${sizePx}px, ~15% of poster width)`
  if (sizePx <= 96) return `Large circular badge (${sizePx}px, ~20% of poster width)`
  return `Extra-Large prominent circular badge (${sizePx}px, ~25% of poster width)`
}

export interface PosterSizeOption {
  id: string
  label: string
  instruction: string
}

export const POSTER_SIZES: PosterSizeOption[] = [
  { id: '', label: '-- Select Poster Size (Default) --', instruction: '' },
  { id: 'instagram_post', label: 'Instagram Post (Square 1:1 · 1080 × 1080)', instruction: 'Format as Instagram Post (1:1 square ratio, 1080x1080 px)' },
  { id: 'instagram_portrait', label: 'Instagram Portrait (4:5 · 1080 × 1350)', instruction: 'Format as Instagram Portrait (4:5 aspect ratio, 1080x1350 px)' },
  { id: 'instagram_story', label: 'Instagram Story / Reel (9:16 · 1080 × 1920)', instruction: 'Format as Instagram Story / Reel (9:16 vertical ratio, 1080x1920 px)' },
  { id: 'facebook_cover', label: 'Facebook Cover (16:9 · 1200 × 630)', instruction: 'Format as Facebook Cover (16:9 landscape ratio, 1200x630 px)' },
  { id: 'facebook_post', label: 'Facebook Post (1.91:1 · 1200 × 628)', instruction: 'Format as Facebook Post (1.91:1 ratio, 1200x628 px)' },
  { id: 'youtube_thumbnail', label: 'YouTube Thumbnail (16:9 · 1280 × 720)', instruction: 'Format as YouTube Thumbnail (16:9 widescreen ratio, 1280x720 px)' },
  { id: 'twitter_post', label: 'Twitter / X Post (16:9 · 1200 × 675)', instruction: 'Format as Twitter / X Post (16:9 aspect ratio, 1200x675 px)' },
  { id: 'linkedin_banner', label: 'LinkedIn Banner (4:1 · 1584 × 396)', instruction: 'Format as LinkedIn Banner (4:1 banner ratio, 1584x396 px)' },
  { id: 'campaign_poster', label: 'Campaign / Event Poster (2:3 · 1000 × 1500)', instruction: 'Format as Campaign / Event Poster (2:3 vertical ratio, 1000x1500 px)' },
  { id: 'rally_banner', label: 'Wide Banner / Hoarding (21:9 · 2560 × 1080)', instruction: 'Format as Wide Banner / Hoarding (21:9 ultra-wide ratio, 2560x1080 px)' },
]

function getPositionDescription(x: number, y: number): string {
  const v = y < 35 ? 'top' : y > 65 ? 'bottom' : 'center'
  const h = x < 35 ? 'left' : x > 65 ? 'right' : 'center'
  if (v === 'center' && h === 'center') return 'positioned at center'
  if (v === 'center') return `positioned at ${h}`
  if (h === 'center') return `positioned at ${v}`
  return `positioned at ${v}-${h}`
}

export interface PlacedEmblem {
  id: string
  partyId: string
  name: string
  src: string
  x: number // percentage 0-100
  y: number // percentage 0-100
  size: number // pixel size, e.g. 58
}

async function downloadCompositePoster(
  imageUrl: string,
  emblems: PlacedEmblem[],
  fileName: string
): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = async () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth || img.width
        canvas.height = img.naturalHeight || img.height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(false)
          return
        }
        ctx.drawImage(img, 0, 0)

        // Draw each placed emblem in order
        for (const emb of emblems) {
          await new Promise<void>((res) => {
            const emblemImg = new Image()
            emblemImg.crossOrigin = 'anonymous'
            emblemImg.onload = () => {
              try {
                const scaleRatio = canvas.width / 420
                const badgeSize = Math.max(20, Math.round(emb.size * scaleRatio))
                const centerX = Math.round(canvas.width * (emb.x / 100))
                const centerY = Math.round(canvas.height * (emb.y / 100))

                ctx.save()
                ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'
                ctx.shadowBlur = Math.round(badgeSize * 0.15)
                ctx.shadowOffsetY = Math.round(badgeSize * 0.05)
                ctx.beginPath()
                ctx.arc(centerX, centerY, badgeSize / 2, 0, Math.PI * 2)
                ctx.fillStyle = '#ffffff'
                ctx.fill()
                ctx.restore()

                const pad = Math.round(badgeSize * 0.08)
                ctx.save()
                ctx.beginPath()
                ctx.arc(centerX, centerY, badgeSize / 2 - 1, 0, Math.PI * 2)
                ctx.clip()
                ctx.drawImage(
                  emblemImg,
                  centerX - badgeSize / 2 + pad,
                  centerY - badgeSize / 2 + pad,
                  badgeSize - pad * 2,
                  badgeSize - pad * 2
                )
                ctx.restore()
              } catch {}
              res()
            }
            emblemImg.onerror = () => res()
            emblemImg.src = emb.src
          })
        }

        canvas.toBlob((blob) => {
          if (!blob) {
            resolve(false)
            return
          }
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = fileName
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
          URL.revokeObjectURL(url)
          resolve(true)
        }, 'image/jpeg', 0.95)
      } catch {
        resolve(false)
      }
    }
    img.onerror = () => resolve(false)
    img.src = imageUrl
  })
}

function PromptPage({ prompts, blogStatus = 'idle' }: { prompts: Prompt[]; blogStatus?: 'idle' | 'loading' | 'connected' | 'error' }) {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [copied, setCopied] = useState(false)
  const [shareMenuOpen, setShareMenuOpen] = useState(false)
  const [shareMessage, setShareMessage] = useState('')
  const [downloading, setDownloading] = useState(false)
  const [downloadSuccess, setDownloadSuccess] = useState(false)
  const { record, counts } = useEngagement()
  const [savedIds, setSavedIds] = useState<string[]>([])
  const toggleSave = (id: string) =>
    setSavedIds((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]))

  const normalizeSlug = (s: string) => (s || '').replace(/\.html$/i, '').toLowerCase()
  const prompt = prompts.find(
    (item) => item.slug === slug || item.id === slug || normalizeSlug(item.slug) === normalizeSlug(slug || '')
  )

  const activeSectionId = useMemo(
    () => decodeURIComponent(location.hash.replace(/^#/, '')).trim(),
    [location.hash]
  )

  const activeSection = useMemo(
    () =>
      prompt?.sections && prompt.sections.length >= 2 && activeSectionId
        ? prompt.sections.find((sec) => sec.id === activeSectionId) ?? null
        : null,
    [prompt, activeSectionId]
  )

  useEffect(() => {
    // Always start at the top when opening a prompt or switching to a specific focused prompt section
    if (!activeSectionId || activeSection) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    if (!prompt) return

    let userInteracted = false
    let settled = false
    const HEADER_OFFSET = 88

    const stopTracking = () => {
      userInteracted = true
    }

    const alignToTarget = (behavior: ScrollBehavior = 'auto'): boolean => {
      if (userInteracted) return false
      const target = document.getElementById(activeSectionId)
      if (!target) return false
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET)
      window.scrollTo({ top, behavior })
      return true
    }

    const rafId = window.requestAnimationFrame(() => {
      alignToTarget('auto')
    })
    const t1 = window.setTimeout(() => alignToTarget('auto'), 140)
    const t2 = window.setTimeout(() => alignToTarget('auto'), 450)
    const t3 = window.setTimeout(() => alignToTarget('auto'), 950)
    const stopTimer = window.setTimeout(() => {
      settled = true
    }, 2200)

    let ro: ResizeObserver | null = null
    const listEl = document.querySelector('.mpb-list')
    if (typeof ResizeObserver !== 'undefined' && listEl) {
      ro = new ResizeObserver(() => {
        if (!settled && !userInteracted) {
          alignToTarget('auto')
        }
      })
      ro.observe(listEl)
    }

    window.addEventListener('wheel', stopTracking, { passive: true })
    window.addEventListener('touchstart', stopTracking, { passive: true })
    window.addEventListener('pointerdown', stopTracking, { passive: true })
    window.addEventListener('keydown', stopTracking)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.clearTimeout(stopTimer)
      ro?.disconnect()
      window.removeEventListener('wheel', stopTracking)
      window.removeEventListener('touchstart', stopTracking)
      window.removeEventListener('pointerdown', stopTracking)
      window.removeEventListener('keydown', stopTracking)
    }
  }, [slug, activeSectionId, activeSection?.id, prompt?.id, prompt?.sections?.length])

  const otherBlogs = useMemo(() => {
    if (!prompts || prompts.length === 0) return []
    const currentNorm = normalizeSlug(prompt?.slug || slug || '')
    const others = prompts.filter(
      (item) =>
        normalizeSlug(item.slug) !== currentNorm &&
        item.id !== prompt?.id &&
        !isPosterPrompt(item) &&
        !hasBlogsHashtag(item)
    )
    const sameCat = others.filter((item) => item.category === prompt?.category)
    const diffCat = others.filter((item) => item.category !== prompt?.category)
    return [...sameCat, ...diffCat].slice(0, 6)
  }, [prompts, prompt, slug])

  const isPolitical = useMemo(
    () => Boolean(prompt && !hasPromptLibraryHashtag(prompt) && isPoliticalBlog(prompt)),
    [prompt]
  )
  const [selectedPosterSize, setSelectedPosterSize] = useState('')
  const [selectedParty, setSelectedParty] = useState('')
  const [customPartyName, setCustomPartyName] = useState('')

  // Symbol simulation & multiple draggable emblems on political poster
  const [placedEmblems, setPlacedEmblems] = useState<PlacedEmblem[]>([])
  const [selectedEmblemId, setSelectedEmblemId] = useState<string | null>(null)
  const [draggingEmblemId, setDraggingEmblemId] = useState<string | null>(null)
  const [isResizing, setIsResizing] = useState(false)
  const [resizingEmblemId, setResizingEmblemId] = useState<string | null>(null)
  const [resizeStart, setResizeStart] = useState<{ startX: number; startY: number; initialSize: number } | null>(null)
  const [customUploadedLogos, setCustomUploadedLogos] = useState<PartyLogo[]>([])
  const [partySearchQuery, setPartySearchQuery] = useState('')
  const [partyPage, setPartyPage] = useState(1)
  const [fullscreenEditorOpen, setFullscreenEditorOpen] = useState(false)
  const [fullscreenZoom, setFullscreenZoom] = useState(1)
  const [isPosterDragOver, setIsPosterDragOver] = useState(false)
  const LOGOS_PER_PAGE = 8
  const fileInputRef = useRef<HTMLInputElement>(null)
  const posterRef = useRef<HTMLDivElement>(null)
  const fullscreenPosterRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fullscreenEditorOpen) {
        setFullscreenEditorOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [fullscreenEditorOpen])

  const allPartyLogos = useMemo(
    () => [...POLITICAL_PARTY_LOGOS, ...customUploadedLogos],
    [customUploadedLogos]
  )

  const filteredPartyLogos = useMemo(() => {
    const q = partySearchQuery.trim().toLowerCase()
    if (!q) return allPartyLogos
    return allPartyLogos.filter((item) => {
      return (
        item.name.toLowerCase().includes(q) ||
        item.partyName.toLowerCase().includes(q) ||
        (item.hindiName && item.hindiName.toLowerCase().includes(q)) ||
        (item.symbolName && item.symbolName.toLowerCase().includes(q)) ||
        (item.keywords && item.keywords.toLowerCase().includes(q)) ||
        (item.aliases && item.aliases.some((a) => a.toLowerCase().includes(q)))
      )
    })
  }, [allPartyLogos, partySearchQuery])

  const totalPartyPages = Math.max(1, Math.ceil(filteredPartyLogos.length / LOGOS_PER_PAGE))
  const currentPageLogos = useMemo(() => {
    const start = (partyPage - 1) * LOGOS_PER_PAGE
    return filteredPartyLogos.slice(start, start + LOGOS_PER_PAGE)
  }, [filteredPartyLogos, partyPage])

  const selectedEmblem = useMemo(
    () => placedEmblems.find((e) => e.id === selectedEmblemId) || placedEmblems[placedEmblems.length - 1],
    [placedEmblems, selectedEmblemId]
  )

  const syncSymbolToTemplateVariables = (symbolLabel: string, visualDescription?: string) => {
    for (const p of placeholders) {
      const k = p.canonicalKey
      const isSymbolOrLogoField =
        k === 'LOGO' ||
        k.includes('LOGO') ||
        k.includes('EMBLEM') ||
        k.includes('SYMBOL') ||
        k.includes('PARTY_FLAG') ||
        k === 'FLAG' ||
        k === 'PARTY_SYMBOL' ||
        k === 'PARTY_LOGO'
      if (isSymbolOrLogoField) {
        setCustomValues((prev) => ({
          ...prev,
          [k]: visualDescription ? `${symbolLabel} (${visualDescription})` : `${symbolLabel} party symbol`,
        }))
      }
    }
  }

  const addOrPlaceEmblem = (partyId: string, xPercent?: number, yPercent?: number, emblemSize = 58) => {
    const partyObj = [...POLITICAL_PARTY_LOGOS, ...customUploadedLogos].find(
      (p) => p.id === partyId || (p.aliases && p.aliases.includes(partyId))
    )
    if (!partyObj) return
    const defaultX = xPercent !== undefined ? xPercent : (placedEmblems.length % 2 === 0 ? 14 : 84)
    const defaultY = yPercent !== undefined ? yPercent : (placedEmblems.length < 2 ? 14 : 76)
    const newEmblem: PlacedEmblem = {
      id: `emb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      partyId: partyObj.id,
      name: partyObj.partyName,
      src: partyObj.src,
      x: Math.max(6, Math.min(94, Math.round(defaultX))),
      y: Math.max(6, Math.min(94, Math.round(defaultY))),
      size: emblemSize,
    }
    setPlacedEmblems((prev) => [...prev, newEmblem])
    setSelectedEmblemId(newEmblem.id)
    setSelectedParty(partyObj.id)

    // Always update any logo/symbol/emblem template variable with the newly selected symbol
    syncSymbolToTemplateVariables(partyObj.partyName, partyObj.visualSpec)
  }

  const handlePosterDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  const handlePosterDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const partyId = e.dataTransfer.getData('text/party-id')
    const container = fullscreenEditorOpen ? fullscreenPosterRef.current : posterRef.current
    if (partyId && container) {
      const rect = container.getBoundingClientRect()
      let xPercent = ((e.clientX - rect.left) / rect.width) * 100
      let yPercent = ((e.clientY - rect.top) / rect.height) * 100
      xPercent = Math.max(6, Math.min(94, xPercent))
      yPercent = Math.max(6, Math.min(94, yPercent))
      addOrPlaceEmblem(partyId, xPercent, yPercent)
    }
  }

  const handleFullscreenDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const partyId = e.dataTransfer.getData('text/party-id')
    if (partyId && fullscreenPosterRef.current) {
      const rect = fullscreenPosterRef.current.getBoundingClientRect()
      let xPercent = ((e.clientX - rect.left) / rect.width) * 100
      let yPercent = ((e.clientY - rect.top) / rect.height) * 100
      xPercent = Math.max(6, Math.min(94, xPercent))
      yPercent = Math.max(6, Math.min(94, yPercent))
      addOrPlaceEmblem(partyId, xPercent, yPercent)
    }
  }

  const handleEmblemPointerDown = (e: React.PointerEvent, id: string) => {
    if (
      (e.target as HTMLElement).closest('.poster-resize-handle') ||
      (e.target as HTMLElement).closest('.emblem-delete-btn')
    ) {
      return
    }
    e.preventDefault()
    e.stopPropagation()
    setSelectedEmblemId(id)
    setDraggingEmblemId(id)
    try {
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    } catch {}
  }

  const handleEmblemPointerMove = (e: React.PointerEvent) => {
    if (!draggingEmblemId) return
    const container = fullscreenEditorOpen ? fullscreenPosterRef.current : posterRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    let xPercent = ((e.clientX - rect.left) / rect.width) * 100
    let yPercent = ((e.clientY - rect.top) / rect.height) * 100
    xPercent = Math.max(6, Math.min(94, xPercent))
    yPercent = Math.max(6, Math.min(94, yPercent))
    setPlacedEmblems((prev) =>
      prev.map((emb) =>
        emb.id === draggingEmblemId
          ? { ...emb, x: Math.round(xPercent), y: Math.round(yPercent) }
          : emb
      )
    )
  }

  const handleEmblemPointerUp = (e: React.PointerEvent) => {
    if (draggingEmblemId) {
      setDraggingEmblemId(null)
      try {
        ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
      } catch {}
    }
  }

  const handleResizePointerDown = (e: React.PointerEvent, emblem: PlacedEmblem) => {
    e.preventDefault()
    e.stopPropagation()
    setIsResizing(true)
    setResizingEmblemId(emblem.id)
    setSelectedEmblemId(emblem.id)
    setResizeStart({
      startX: e.clientX,
      startY: e.clientY,
      initialSize: emblem.size,
    })
    try {
      ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    } catch {}
  }

  const handleResizePointerMove = (e: React.PointerEvent) => {
    if (!isResizing || !resizingEmblemId || !resizeStart) return
    const dx = e.clientX - resizeStart.startX
    const dy = e.clientY - resizeStart.startY
    const delta = (dx + dy) / 2
    const newSize = Math.max(28, Math.min(240, Math.round(resizeStart.initialSize + delta * 1.6)))
    setPlacedEmblems((prev) =>
      prev.map((emb) => (emb.id === resizingEmblemId ? { ...emb, size: newSize } : emb))
    )
  }

  const handleResizePointerUp = (e: React.PointerEvent) => {
    if (isResizing) {
      setIsResizing(false)
      setResizingEmblemId(null)
      setResizeStart(null)
      try {
        ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
      } catch {}
    }
  }

  const handleUploadPngLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')
    if (!isPng) {
      alert('Please upload a PNG format image (transparent PNG recommended).')
      e.target.value = ''
      return
    }
    const reader = new FileReader()
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result
        const customId = `uploaded_${Date.now()}`
        const nextIndex = customUploadedLogos.length + 1
        const cleanedFileName = cleanUploadedSymbolName(file.name, nextIndex)
        const displayName = customPartyName.trim() || cleanedFileName
        const detectedColors = await analyzeUploadedSymbolColors(dataUrl)
        const visualSpec = `a circular white party emblem badge featuring the uploaded "${displayName}" symbol with ${detectedColors} artwork, sharp high-contrast line art, and clean circular border matching the uploaded reference PNG`

        const newLogo: PartyLogo = {
          id: customId,
          name: displayName.slice(0, 11).toUpperCase(),
          partyName: displayName,
          src: dataUrl,
          colorTheme: detectedColors,
          visualSpec,
        }
        setCustomUploadedLogos((prev) => [...prev, newLogo])

        // Place uploaded symbol on poster immediately (top-right or top-left corner by default so it doesn't cover the leader's face)
        const defaultX = placedEmblems.length % 2 === 0 ? 14 : 84
        const defaultY = placedEmblems.length < 2 ? 14 : 76
        const newEmblem: PlacedEmblem = {
          id: `emb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          partyId: customId,
          name: displayName,
          src: dataUrl,
          x: defaultX,
          y: defaultY,
          size: 68,
        }
        setPlacedEmblems((prev) => [...prev, newEmblem])
        setSelectedEmblemId(newEmblem.id)
        setSelectedParty(customId)

        // Sync uploaded symbol into any LOGO / EMBLEM / SYMBOL placeholder
        syncSymbolToTemplateVariables(displayName, visualSpec)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleRemoveEmblem = (id: string) => {
    setPlacedEmblems((prev) => prev.filter((emb) => emb.id !== id))
    if (selectedEmblemId === id) setSelectedEmblemId(null)
  }

  const handleClearAllEmblems = () => {
    setPlacedEmblems([])
    setSelectedEmblemId(null)
    setSelectedParty('')
  }

  const handleDownload = async () => {
    if (!prompt?.image || downloading) return
    setDownloading(true)
    try {
      if (isPolitical && placedEmblems.length > 0) {
        const ok = await downloadCompositePoster(
          prompt.image,
          placedEmblems,
          `${prompt.slug || prompt.id}.jpg`
        )
        if (ok) {
          setDownloadSuccess(true)
          window.setTimeout(() => setDownloadSuccess(false), 2000)
          return
        }
      }
      const ok = await downloadImageFile(prompt.image, `${prompt.slug || prompt.id}.jpg`)
      if (ok) {
        setDownloadSuccess(true)
        window.setTimeout(() => setDownloadSuccess(false), 2000)
      }
    } catch (err) {
      console.error('Image download error:', err)
    } finally {
      setDownloading(false)
    }
  }

  const placeholders = useMemo(() => parsePromptPlaceholders(prompt?.promptText || ''), [prompt?.promptText])

  const [customValues, setCustomValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    if (prompt?.promptText) {
      for (const p of parsePromptPlaceholders(prompt.promptText)) {
        if (p.defaultValue) {
          initial[p.canonicalKey] = p.defaultValue
        }
      }
    }
    return initial
  })

  const [copiedCustom, setCopiedCustom] = useState(false)
  const customizerRef = useRef<HTMLDivElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const initial: Record<string, string> = {}
    if (prompt?.promptText) {
      for (const p of placeholders) {
        if (p.defaultValue) {
          initial[p.canonicalKey] = p.defaultValue
        }
      }
    }
    setCustomValues(initial)
    setSelectedPosterSize('')
    setSelectedParty('')
    setCustomPartyName('')
    setPlacedEmblems([])
    setSelectedEmblemId(null)
    setCopiedCustom(false)
    setCopied(false)
  }, [prompt?.id, prompt?.promptText, placeholders])

  const effectivePrompt = useMemo(() => {
    if (!prompt) return ''

    // Auto-fill any LOGO / SYMBOL / EMBLEM / PARTY_FLAG template placeholders with the active symbol(s)
    const valuesForCustomization: Record<string, string> = { ...customValues }
    const placedUploaded = placedEmblems.filter((e) => e.partyId.startsWith('uploaded_'))
    const latestUploaded = placedUploaded[placedUploaded.length - 1] || customUploadedLogos[customUploadedLogos.length - 1]

    const resolveEmblemMeta = (partyId: string, fallbackName: string) => {
      const obj = allPartyLogos.find((l) => l.id === partyId)
      const isUp = partyId.startsWith('uploaded_')
      const customTyped = customPartyName.trim()
      const displayName =
        isUp && customTyped
          ? customTyped
          : obj?.partyName || fallbackName
      const visualSpec =
        obj?.visualSpec ||
        `a circular white party emblem badge featuring the "${displayName}" symbol with high-contrast artwork and a clean circular border`
      return { displayName, visualSpec, isUp, colorTheme: obj?.colorTheme }
    }

    for (const p of placeholders) {
      const k = p.canonicalKey
      const isSymbolOrLogoKey =
        k === 'LOGO' ||
        k.includes('LOGO') ||
        k.includes('EMBLEM') ||
        k.includes('SYMBOL') ||
        k.includes('PARTY_FLAG') ||
        k === 'FLAG'

      if (isSymbolOrLogoKey) {
        if (placedEmblems.length > 0) {
          valuesForCustomization[k] = placedEmblems
            .map((e) => {
              const meta = resolveEmblemMeta(e.partyId, e.name)
              return `${meta.displayName} (${meta.visualSpec})`
            })
            .join(' and ')
        } else if (latestUploaded) {
          const meta = resolveEmblemMeta(latestUploaded.id, latestUploaded.name)
          valuesForCustomization[k] = `${meta.displayName} (${meta.visualSpec})`
        } else if (customPartyName.trim()) {
          valuesForCustomization[k] = `${customPartyName.trim()} party symbol badge`
        } else if (selectedParty && selectedParty !== 'custom') {
          const meta = resolveEmblemMeta(selectedParty, selectedParty)
          valuesForCustomization[k] = `${meta.displayName} (${meta.visualSpec})`
        }
      }
    }

    const base = applyPromptCustomizations(prompt.promptText, valuesForCustomization)
    const instructions: string[] = []

    // 1. Poster Size instruction (For every post)
    if (selectedPosterSize) {
      const sizeOpt = POSTER_SIZES.find((s) => s.id === selectedPosterSize)
      if (sizeOpt && sizeOpt.instruction) {
        instructions.push(`- Poster Size / Aspect Ratio: ${sizeOpt.instruction}`)
      }
    }

    // 2. Exact Party Symbols & Uploaded Emblems Generation Instructions
    if (placedEmblems.length > 0) {
      const symbolLines = placedEmblems.map((emb, idx) => {
        const pos = getPositionDescription(emb.x, emb.y)
        const sizeDesc = getEmblemSizeDescription(emb.size)
        const meta = resolveEmblemMeta(emb.partyId, emb.name)
        const prefix = placedEmblems.length > 1 ? `Symbol #${idx + 1}` : 'Party Symbol / Emblem'
        if (meta.isUp) {
          return `- ${prefix} (Uploaded Custom Symbol "${meta.displayName}" — ${pos} [x: ${emb.x}%, y: ${emb.y}%], ${sizeDesc}): Render ${meta.visualSpec}. Place this uploaded symbol badge at the ${pos} of the poster (${sizeDesc}), reproducing the exact symbol silhouette, line art, and color palette from the uploaded reference PNG image with crisp high-contrast edges and zero distortion.`
        }
        return `- ${prefix} (${meta.displayName} — ${pos} [x: ${emb.x}%, y: ${emb.y}%], ${sizeDesc}): Render ${meta.visualSpec}. Place this circular emblem badge cleanly at the ${pos} of the poster (${sizeDesc}) with sharp, high-contrast edges, accurate election symbol geometry, and clear visibility against the background.`
      })
      instructions.push(...symbolLines)

      if (customPartyName.trim() && placedUploaded.length === 0) {
        instructions.push(
          `- Additional Custom Party Flag / Emblem: Also incorporate the "${customPartyName.trim()}" party flag and official election emblem prominently in the poster design with crisp circular badge framing.`
        )
      }
    } else if (customUploadedLogos.length > 0) {
      for (const upLogo of customUploadedLogos) {
        const meta = resolveEmblemMeta(upLogo.id, upLogo.partyName)
        instructions.push(
          `- Uploaded Custom Party Symbol / Emblem ("${meta.displayName}"): Render ${meta.visualSpec} prominently in the top corner of the poster design, reproducing the exact symbol silhouette, line art, and colors from the uploaded reference PNG image.`
        )
      }
    } else if (isPolitical) {
      if (customPartyName.trim()) {
        instructions.push(
          `- Party Symbol / Emblem (${customPartyName.trim()}): Render a circular white emblem badge featuring the official "${customPartyName.trim()}" party election symbol and party flag colors prominently in the top corner of the poster design with sharp, high-contrast line art.`
        )
      } else if (selectedParty && selectedParty !== 'custom') {
        const meta = resolveEmblemMeta(selectedParty, selectedParty)
        instructions.push(
          `- Party Symbol / Emblem (${meta.displayName}): Render ${meta.visualSpec} prominently in the top corner of the poster design with sharp, high-contrast edges and accurate symbol geometry.`
        )
      }
    }

    if (instructions.length > 0) {
      return `${base}\n\nExact Image Generation Instructions:\n${instructions.join('\n')}`
    }
    return base
  }, [prompt, customValues, selectedPosterSize, isPolitical, selectedParty, customPartyName, placedEmblems, allPartyLogos, customUploadedLogos, placeholders])

  const isCustomized = useMemo(() => {
    const hasCustomPlaceholder = placeholders.some((p) => {
      const current = customValues[p.canonicalKey]
      return current !== undefined && current !== p.defaultValue
    })
    return (
      hasCustomPlaceholder ||
      Boolean(selectedPosterSize) ||
      Boolean(selectedParty) ||
      Boolean(customPartyName.trim()) ||
      placedEmblems.length > 0 ||
      customUploadedLogos.length > 0
    )
  }, [placeholders, customValues, selectedPosterSize, selectedParty, customPartyName, placedEmblems, customUploadedLogos])

  const handleValueChange = (canonicalKey: string, val: string) => {
    setCustomValues((prev) => ({
      ...prev,
      [canonicalKey]: val,
    }))
  }

  const handleResetDefaults = () => {
    const initial: Record<string, string> = {}
    for (const p of placeholders) {
      if (p.defaultValue) {
        initial[p.canonicalKey] = p.defaultValue
      }
    }
    setCustomValues(initial)
    setSelectedPosterSize('')
    setSelectedParty('')
    setCustomPartyName('')
    setPlacedEmblems([])
    setSelectedEmblemId(null)
    setCustomUploadedLogos([])
  }

  const [showCustomModal, setShowCustomModal] = useState(false)
  const [modalCopied, setModalCopied] = useState(false)

  const changedItems = useMemo(() => {
    const list: Array<{
      id: string
      type: 'size' | 'variable' | 'party' | 'emblem'
      label: string
      oldVal?: string
      newVal: string
    }> = []

    // 1. Poster Size (if customized)
    if (selectedPosterSize) {
      const sizeOpt = POSTER_SIZES.find((s) => s.id === selectedPosterSize)
      list.push({
        id: 'poster-size',
        type: 'size',
        label: 'Poster Size / Format',
        oldVal: 'Default Size',
        newVal: sizeOpt ? sizeOpt.label : selectedPosterSize,
      })
    }

    // 2. Template Variables
    for (const p of placeholders) {
      const current = customValues[p.canonicalKey]
      if (current !== undefined && current !== p.defaultValue) {
        list.push({
          id: `var-${p.canonicalKey}`,
          type: 'variable',
          label: p.label,
          oldVal: p.defaultValue || '(Empty)',
          newVal: current.trim() || '(Empty)',
        })
      }
    }

    // 3. Political party / emblems (for political blogs)
    if (placedEmblems.length > 0) {
      placedEmblems.forEach((emb, idx) => {
        const pos = getPositionDescription(emb.x, emb.y)
        const sizeDesc = getEmblemSizeDescription(emb.size)
        list.push({
          id: `placed-${emb.id}`,
          type: 'emblem',
          label: placedEmblems.length > 1 ? `Placed Emblem #${idx + 1}` : 'Placed Emblem',
          oldVal: 'None',
          newVal: `${emb.name} (${pos}, ${sizeDesc})`,
        })
      })
    } else if (customUploadedLogos.length > 0) {
      customUploadedLogos.forEach((up, idx) => {
        list.push({
          id: `upload-${up.id}`,
          type: 'party',
          label: customUploadedLogos.length > 1 ? `Uploaded Symbol #${idx + 1}` : 'Uploaded Symbol',
          oldVal: 'None',
          newVal: up.partyName,
        })
      })
    } else if (customPartyName.trim()) {
      list.push({
        id: 'custom-party',
        type: 'party',
        label: 'Custom Party / Symbol',
        oldVal: 'None',
        newVal: customPartyName.trim(),
      })
    } else if (selectedParty && selectedParty !== 'custom') {
      const partyObj = allPartyLogos.find((l) => l.id === selectedParty)
      list.push({
        id: 'selected-party',
        type: 'party',
        label: 'Party Emblem',
        oldVal: 'None',
        newVal: partyObj ? partyObj.partyName : selectedParty,
      })
    }

    return list
  }, [selectedPosterSize, placeholders, customValues, placedEmblems, customUploadedLogos, customPartyName, selectedParty, allPartyLogos])

  const unchangedVariables = useMemo(() => {
    return placeholders.filter((p) => {
      const current = customValues[p.canonicalKey]
      return current === undefined || current === p.defaultValue
    })
  }, [placeholders, customValues])

  const handleOpenCustomizeModal = () => {
    setShowCustomModal(true)
  }

  const handleConfirmCopyFromModal = async () => {
    if (!effectivePrompt) return
    try {
      await navigator.clipboard.writeText(effectivePrompt)
      setModalCopied(true)
      setCopiedCustom(true)
      setCopied(true)
      if (prompt) record(prompt.id, 'copy')
      window.setTimeout(() => {
        setShowCustomModal(false)
        setModalCopied(false)
      }, 650)
      window.setTimeout(() => {
        setCopiedCustom(false)
        setCopied(false)
      }, 2200)
    } catch (err) {
      console.error('Failed to copy prompt:', err)
    }
  }

  const handleCustomizeAndCopy = () => {
    handleOpenCustomizeModal()
  }

  const handleDirectCopyPrompt = async () => {
    if (!effectivePrompt) return
    try {
      await navigator.clipboard.writeText(effectivePrompt)
      setCopiedCustom(true)
      setCopied(true)
      if (prompt) record(prompt.id, 'copy')
      window.setTimeout(() => {
        setCopiedCustom(false)
        setCopied(false)
      }, 2000)
    } catch (err) {
      console.error('Failed to copy prompt:', err)
    }
  }

  useEffect(() => {
    if (!showCustomModal) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowCustomModal(false)
      } else if (e.key === 'Enter' && !modalCopied) {
        void handleConfirmCopyFromModal()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showCustomModal, modalCopied, effectivePrompt])

  const promptSeoOverride = getPromptSeoOverride(prompt?.slug || slug)
  const shareOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)/i.test(window.location.origin)
    ? (appConfig.siteUrl || 'https://www.imgmojo.com')
    : window.location.origin

  const promptLoader = useTimedLoadingOverlay(
    `prompt:${slug || prompt?.slug || ''}`,
    !prompt && blogStatus === 'loading',
    2000
  )

  if (!prompt) {
    const loadingCanonical = slug
      ? `${shareOrigin.replace(/\/+$/, '')}/prompt/${encodeURIComponent(slug)}`
      : undefined
    if (blogStatus === 'loading') {
      return (
        <>
          {promptSeoOverride && (
            <SeoHead
              title={promptSeoOverride.title}
              description={promptSeoOverride.description}
              keywords={promptSeoOverride.keywords.join(', ')}
              canonical={loadingCanonical}
              ogTitle={promptSeoOverride.title}
              ogDescription={promptSeoOverride.description}
              twitterTitle={promptSeoOverride.title}
              twitterDescription={promptSeoOverride.description}
            />
          )}
          <ImgMojoLoadingScreen
            message="Loading your prompt..."
            subtitle="Fetching the exact template & customization options for you."
            variant="fullscreen"
            progress={promptLoader.progress}
            exiting={promptLoader.exiting}
          />
        </>
      )
    }
    return (
      <main className="not-found">
        <Sparkles size={25} />
        <h1>This prompt is still a blank canvas.</h1>
        <Link to="/">
          Back to the library <ArrowRight size={15} />
        </Link>
      </main>
    )
  }

  const hashtags = (prompt.hashtags ?? []).map((tag) => tag.replace(/^#/, '')).filter(Boolean)
  const pageUrl = `${shareOrigin.replace(/\/+$/, '')}/prompt/${encodeURIComponent(prompt.slug)}`
  const activePromptOverride = !activeSection ? promptSeoOverride : undefined
  const seoTitle = activeSection?.title || prompt.title
  const fullSeoTitle = activePromptOverride?.title || `${seoTitle} | ${BRAND_SEO_TITLE}`
  const pageHeading = activePromptOverride?.h1 || prompt.title
  const seoKeywords = activePromptOverride?.keywords?.length
    ? activePromptOverride.keywords.join(', ')
    : Array.from(
        new Set(
          [
            ...hashtags,
            seoTitle,
            prompt.category,
            prompt.tool,
            prompt.style,
            ...placeholders.map((p) => p.label),
            'ImgMojo',
            'AI prompt',
            'dynamic prompt',
            'Gemini photo prompt',
            'ChatGPT prompt',
          ]
            .map((s) => (s || '').trim())
            .filter(Boolean)
        )
      ).join(', ')
  const seoDescription = activeSection?.promptText
    ? activeSection.promptText.length > 180
      ? `${activeSection.promptText.slice(0, 177)}…`
      : activeSection.promptText
    : activePromptOverride?.description || prompt.description
  const activeImageSrc = activeSection?.image || prompt.image
  const promptImage = activeImageSrc ? (imageAtWidth(activeImageSrc, 1200) ?? undefined) : undefined
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(effectivePrompt)
      setCopied(true)
      if (prompt) record(prompt.id, 'copy')
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: prompt?.title || 'AI Prompt on ImgMojo',
          text: `${prompt?.title ? `${prompt.title}\n\n` : ''}${effectivePrompt}`,
          url: pageUrl,
        })
        if (prompt) record(prompt.id, 'share')
        return
      } catch (err: any) {
        if (err?.name === 'AbortError') return
      }
    }
    setShareMenuOpen((open) => !open)
  }
  const shareText = prompt
    ? `${prompt.title}\n\n${effectivePrompt}\n\n${pageUrl}`
    : ''
  const copyForAiTool = (label: string) => {
    if (!navigator.clipboard?.writeText) {
      setShareMessage('Clipboard is unavailable here. Copy the prompt above, then paste it into the tool.')
      return
    }
    void navigator.clipboard.writeText(effectivePrompt).then(() => {
      if (prompt) record(prompt.id, 'copy')
      setShareMessage(`Prompt copied. Paste it into ${label}.`)
      window.setTimeout(() => setShareMessage(''), 3000)
    }).catch(() => {
      setShareMessage('Clipboard access was blocked. Copy the prompt above, then paste it into the tool.')
      window.setTimeout(() => setShareMessage(''), 4000)
    })
  }

  const isBlogPost = hasBlogsHashtag(prompt)
  if (isBlogPost) {
    const blogPlainForSchema = (
      prompt.blogText ||
      prompt.commonText ||
      prompt.description ||
      prompt.promptText ||
      ''
    ).trim()

    return (
      <div className="detail-shell">
        {promptLoader.visible && (
          <ImgMojoLoadingScreen
            message="Loading article..."
            subtitle="Preparing your blog post on ImgMojo."
            variant="overlay"
            progress={promptLoader.progress}
            exiting={promptLoader.exiting}
          />
        )}
        <SeoHead
          title={fullSeoTitle}
          description={seoDescription}
          keywords={seoKeywords}
          canonical={pageUrl}
          ogTitle={fullSeoTitle}
          ogDescription={seoDescription}
          ogImage={promptImage}
          twitterTitle={fullSeoTitle}
          twitterDescription={seoDescription}
          twitterImage={promptImage}
          robots="index, follow, max-image-preview:large"
          schema={{
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: pageHeading,
            description: seoDescription,
            keywords: seoKeywords,
            image: promptImage,
            mainEntityOfPage: pageUrl,
            datePublished: prompt.createdAt,
            author: { '@type': 'Organization', name: 'ImgMojo' },
            ...(blogPlainForSchema ? { articleBody: blogPlainForSchema } : {}),
          }}
        />
        <Header onMenu={() => navigate('/')} />
        <BlogPostView
          prompt={prompt}
          allPrompts={prompts}
          pageHeading={pageHeading}
          pageUrl={pageUrl}
        />
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="detail-shell">
      {promptLoader.visible && (
        <ImgMojoLoadingScreen
          message="Loading your prompt..."
          subtitle="Preparing your interactive prompt template."
          variant="overlay"
          progress={promptLoader.progress}
          exiting={promptLoader.exiting}
        />
      )}
      <SeoHead
        title={fullSeoTitle}
        description={seoDescription}
        keywords={seoKeywords}
        canonical={pageUrl}
        ogTitle={fullSeoTitle}
        ogDescription={seoDescription}
        ogImage={promptImage}
        twitterTitle={fullSeoTitle}
        twitterDescription={seoDescription}
        twitterImage={promptImage}
        robots="index, follow, max-image-preview:large"
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: pageHeading,
          description: seoDescription,
          keywords: seoKeywords,
          image: promptImage,
          mainEntityOfPage: pageUrl,
          author: { '@type': 'Organization', name: 'ImgMojo' },
          ...(prompt.blogText ? { articleBody: prompt.blogText } : {}),
        }}
      />
      <Header onMenu={() => navigate('/')} />
      {(() => {
        const isPromptLibraryPage = hasPromptLibraryHashtag(prompt) || isWorldTourPromptSlug(prompt.slug)
        const hasMultiSections = Boolean(prompt.sections && prompt.sections.length >= 2)
        return (
      <main className={`prompt-detail ${isPromptLibraryPage ? 'prompt-detail-world-tour' : ''}`}>
        {!isPromptLibraryPage && (
          <div className="detail-top-header">
            <button className="detail-back" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} /> Back to prompts
            </button>
            <h1 className="detail-page-title">{pageHeading}</h1>
          </div>
        )}
        {hasMultiSections && isPromptLibraryPage && (
          <div style={{ marginBottom: 16 }}>
            <PromptLibraryHeroBanner prompt={prompt} onBack={() => navigate(-1)} />
          </div>
        )}
        {hasMultiSections && prompt.sections ? (
          <MultiPromptBlogView
            prompt={prompt}
            sections={prompt.sections}
            activeSectionId={activeSectionId}
            hashtags={hashtags}
            pageUrl={pageUrl}
            isPolitical={isPolitical}
            helpers={{
              posterSizes: POSTER_SIZES,
              partyLogos: POLITICAL_PARTY_LOGOS,
              parsePlaceholders: parsePromptPlaceholders,
              applyCustomizations: applyPromptCustomizations,
              getPositionDescription,
              getEmblemSizeDescription,
              downloadCompositePoster,
            }}
            onSelectSection={(sectionId) =>
              navigate(sectionId ? `/prompt/${prompt.slug}#${sectionId}` : `/prompt/${prompt.slug}`)
            }
            onRecord={(action) => record(prompt.id, action)}
          />
        ) : isPromptLibraryPage ? (
          <PromptLibraryStudioView
            prompt={prompt}
            posterSizes={POSTER_SIZES}
            selectedPosterSize={selectedPosterSize}
            onPosterSizeChange={setSelectedPosterSize}
            placeholders={placeholders}
            customValues={customValues}
            onValueChange={handleValueChange}
            isCustomized={isCustomized}
            onResetDefaults={handleResetDefaults}
            effectivePrompt={effectivePrompt}
            copiedCustom={copiedCustom}
            onCustomizeAndCopy={handleCustomizeAndCopy}
            onOpenFullscreenEditor={() => setFullscreenEditorOpen(true)}
            onDownload={handleDownload}
            downloading={downloading}
            downloadSuccess={downloadSuccess}
            onShare={handleShare}
            shareMenuOpen={shareMenuOpen}
            shareText={shareText}
            pageUrl={pageUrl}
            shareMessage={shareMessage}
            onCopyForAiTool={copyForAiTool}
            onCopyLink={async () => {
              try {
                await navigator.clipboard.writeText(pageUrl)
                setShareMessage('Link copied to clipboard!')
                window.setTimeout(() => setShareMessage(''), 3000)
              } catch {
                setShareMessage('Could not copy link.')
              }
            }}
            onRecordShare={() => record(prompt.id, 'share')}
            onBack={() => navigate(-1)}
            customizerRef={customizerRef}
            firstInputRef={firstInputRef}
          />
        ) : (
        <>
          {prompt.commonTextHtml && (
            <BloggerCommonText
              html={prompt.commonTextHtml}
              jumpTargetId="prompt-sections-start"
              promptCount={1}
            />
          )}
        <div className="detail-columns" id="prompt-sections-start">
          <div className="detail-cover-wrapper">
            <div
              ref={posterRef}
              className={`detail-cover ${prompt.video ? 'detail-cover-video' : ''} ${isPolitical ? 'detail-cover-simulatable is-editing-canvas' : ''} ${isPosterDragOver ? 'is-drag-target' : ''}`}
              onDragOver={isPolitical ? handlePosterDragOver : undefined}
              onDragEnter={isPolitical ? () => setIsPosterDragOver(true) : undefined}
              onDragLeave={isPolitical ? () => setIsPosterDragOver(false) : undefined}
              onDrop={isPolitical ? (e) => { setIsPosterDragOver(false); handlePosterDrop(e) } : undefined}
            >
              {prompt.video ? (
                <PromptVideo src={prompt.video} title={prompt.title} className="detail-video-iframe" poster={prompt.image} />
              ) : prompt.image ? (
                <img src={imageAtWidth(prompt.image, 1600) || prompt.image} alt={prompt.imageAlt || prompt.title} draggable={false} />
              ) : (
                <span className="tile-image-fallback">
                  <Sparkles size={28} />
                </span>
              )}
              {/* Clearly visible boundary guidelines when editing / placing symbols */}
              {isPolitical && (
                <div className="poster-boundary-guides" aria-hidden="true">
                  <span className="boundary-corner corner-tl" />
                  <span className="boundary-corner corner-tr" />
                  <span className="boundary-corner corner-bl" />
                  <span className="boundary-corner corner-br" />
                </div>
              )}
              {/* Only show category tag on non-simulatable non-political covers to avoid overlapping placed emblems */}
              {!isPolitical && <span className="detail-cover-tag">{prompt.category}</span>}

              {/* Fullscreen Editor button on leftside image */}
              {prompt.image && (
                <button
                  type="button"
                  className="detail-cover-fullscreen-btn"
                  onClick={() => setFullscreenEditorOpen(true)}
                  title="Open leftside image in Fullscreen Editor view"
                  aria-label="Open Fullscreen Editor View"
                >
                  <Maximize2 size={13} />
                  <span>Editor View</span>
                </button>
              )}

              {/* Simulation of Party Symbol / Logo on Political Poster (Multiple draggable & resizable emblems) */}
              {isPolitical && (
                <>
                  {placedEmblems.map((emblem) => {
                    const isSelected = selectedEmblemId === emblem.id
                    const isDragging = draggingEmblemId === emblem.id
                    return (
                      <div
                        key={emblem.id}
                        className={`poster-symbol-overlay ${isDragging ? 'is-dragging' : ''} ${isSelected ? 'is-selected' : ''}`}
                        style={{
                          left: `${emblem.x}%`,
                          top: `${emblem.y}%`,
                          width: `${emblem.size}px`,
                          height: `${emblem.size}px`,
                        }}
                        onPointerDown={(e) => handleEmblemPointerDown(e, emblem.id)}
                        onPointerMove={handleEmblemPointerMove}
                        onPointerUp={handleEmblemPointerUp}
                        onPointerCancel={handleEmblemPointerUp}
                        title={`Drag to reposition "${emblem.name}". Drag bottom-right corner to resize.`}
                      >
                        <div className="poster-symbol-badge">
                          <img src={emblem.src} alt={emblem.name} draggable={false} />
                        </div>

                        {/* Interactive Corner Resize Handle */}
                        <div
                          className="poster-resize-handle"
                          onPointerDown={(e) => handleResizePointerDown(e, emblem)}
                          onPointerMove={handleResizePointerMove}
                          onPointerUp={handleResizePointerUp}
                          onPointerCancel={handleResizePointerUp}
                          title="Drag corner handle to resize logo"
                        >
                          <span className="resize-handle-dot" />
                        </div>

                        {/* Delete emblem button */}
                        <button
                          type="button"
                          className="emblem-delete-btn"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRemoveEmblem(emblem.id)
                          }}
                          title="Remove this emblem"
                        >
                          <X size={11} />
                        </button>

                        <span className="poster-symbol-drag-hint">
                          <Move size={9} /> {emblem.size}px
                        </span>
                      </div>
                    )
                  })}

                  {placedEmblems.length === 0 && (
                    <div className="poster-sim-hint-banner">
                      <Sparkles size={11} /> Drag &amp; drop party logos onto poster (supports multiple logos &amp; custom PNG upload)
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Simulation controls toolbar (Shown when one or more emblems placed on political poster) */}
            {isPolitical && placedEmblems.length > 0 && (
              <div className="poster-simulation-toolbar">
                <div className="sim-toolbar-label">
                  <Sparkles size={12} />
                  <span>Placed:</span>
                  <strong>{placedEmblems.length} {placedEmblems.length === 1 ? 'Emblem' : 'Emblems'}</strong>
                  {selectedEmblem && (
                    <span className="sim-selected-pill">
                      Selected: <em>{selectedEmblem.name}</em> ({selectedEmblem.size}px)
                    </span>
                  )}
                </div>
                <div className="sim-toolbar-actions">
                  {selectedEmblem && (
                    <>
                      <div className="sim-position-group" title="Quick alignment for selected emblem">
                        <span className="sim-sublabel">Pos:</span>
                        <button
                          type="button"
                          className="sim-pos-btn"
                          onClick={() => {
                            setPlacedEmblems((prev) =>
                              prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 14, y: 14 } : e))
                            )
                          }}
                          title="Top-Left"
                        >
                          TL
                        </button>
                        <button
                          type="button"
                          className="sim-pos-btn"
                          onClick={() => {
                            setPlacedEmblems((prev) =>
                              prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 86, y: 14 } : e))
                            )
                          }}
                          title="Top-Right"
                        >
                          TR
                        </button>
                        <button
                          type="button"
                          className="sim-pos-btn"
                          onClick={() => {
                            setPlacedEmblems((prev) =>
                              prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 14, y: 76 } : e))
                            )
                          }}
                          title="Bottom-Left"
                        >
                          BL
                        </button>
                        <button
                          type="button"
                          className="sim-pos-btn"
                          onClick={() => {
                            setPlacedEmblems((prev) =>
                              prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 86, y: 76 } : e))
                            )
                          }}
                          title="Bottom-Right"
                        >
                          BR
                        </button>
                        <button
                          type="button"
                          className="sim-pos-btn"
                          onClick={() => {
                            setPlacedEmblems((prev) =>
                              prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 50, y: 50 } : e))
                            )
                          }}
                          title="Center"
                        >
                          Center
                        </button>
                      </div>
                      <div className="sim-size-group" title="Quick size presets for selected emblem">
                        <span className="sim-sublabel">Size:</span>
                        {[
                          { label: 'SM', val: 46 },
                          { label: 'MD', val: 64 },
                          { label: 'LG', val: 86 },
                          { label: 'XL', val: 110 },
                        ].map((sz) => (
                          <button
                            key={sz.label}
                            type="button"
                            className={`sim-size-btn ${Math.abs(selectedEmblem.size - sz.val) < 8 ? 'is-active' : ''}`}
                            onClick={() => {
                              setPlacedEmblems((prev) =>
                                prev.map((e) => (e.id === selectedEmblem.id ? { ...e, size: sz.val } : e))
                              )
                            }}
                          >
                            {sz.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  <button
                    type="button"
                    className="sim-clear-btn"
                    onClick={handleClearAllEmblems}
                    title="Remove all placed emblems"
                  >
                    <Trash2 size={11} /> Clear All
                  </button>
                </div>
              </div>
            )}

            {prompt.image && (
              <div className="detail-cover-bar">
                <button
                  type="button"
                  className="detail-cover-btn detail-cover-btn-editor"
                  title="Open leftside image in Fullscreen Editor view"
                  onClick={() => setFullscreenEditorOpen(true)}
                >
                  <Maximize2 size={14} />
                  <span>Editor View (Fullscreen)</span>
                </button>
                <button
                  type="button"
                  className="detail-cover-btn"
                  title="Download image"
                  onClick={handleDownload}
                  disabled={downloading}
                >
                  {downloadSuccess ? <Check size={14} /> : <Download size={14} />}
                  <span>{downloading ? 'Downloading…' : downloadSuccess ? 'Downloaded!' : 'Download image'}</span>
                </button>
                <button
                  type="button"
                  className="detail-cover-btn detail-cover-btn-customize"
                  title="Customize & copy prompt"
                  onClick={() => {
                    void handleCustomizeAndCopy()
                    if (customizerRef.current) {
                      customizerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      if (placeholders.length > 0) {
                        firstInputRef.current?.focus()
                      }
                    }
                  }}
                >
                  {copiedCustom ? <Check size={14} /> : <Sparkles size={14} />}
                  <span>{copiedCustom ? 'Copied Prompt!' : 'Customize & Copy Prompt'}</span>
                </button>
              </div>
            )}
          </div>
          <div className="detail-info">
            <div className="detail-meta-pill-row">
              <span className="detail-category-pill">
                <Sparkles size={11} /> {prompt.category || 'AI Prompt'}
              </span>
              {!prompt.sourceUrl && prompt.tool && (
                <span className="detail-tool-pill">
                  {prompt.tool} · {prompt.style}
                </span>
              )}
            </div>

            {/* Prompt Customization Studio Card */}
            <div className="prompt-customizer-card" ref={customizerRef}>
              <div className="prompt-customizer-header">
                <div className="prompt-customizer-title-group">
                  <span className="prompt-customizer-badge-icon">
                    <Sparkles size={16} />
                  </span>
                  <div>
                    <h3 className="prompt-customizer-title">Customize Prompt &amp; Poster Settings</h3>
                    <p className="prompt-customizer-subtitle">
                      {isPolitical
                        ? 'Select poster size, party flag & customize variables in real-time'
                        : 'Select poster size & customize variables in real-time'}
                    </p>
                  </div>
                </div>
                {isCustomized && (
                  <button
                    type="button"
                    className="prompt-customizer-reset"
                    onClick={handleResetDefaults}
                    title="Reset all customized settings"
                  >
                    <RotateCcw size={12} />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <div className="prompt-customizer-sections">
                {/* 1. Poster Size Dropdown (For every Post) */}
                <div className="prompt-customizer-field prompt-size-field">
                  <label htmlFor="poster-size-select" className="prompt-customizer-label">
                    <span className="field-name">
                      <Layers size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                      Poster Size / Format
                    </span>
                    <span className="field-required-tag">For Every Post</span>
                  </label>
                  <div className="prompt-customizer-select-wrapper">
                    <select
                      id="poster-size-select"
                      className="prompt-customizer-select"
                      value={selectedPosterSize}
                      onChange={(e) => setSelectedPosterSize(e.target.value)}
                    >
                      {POSTER_SIZES.map((size) => (
                        <option key={size.id} value={size.id}>
                          {size.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="prompt-select-arrow" />
                  </div>
                </div>

                {/* 2. Template Variables (If any {{PLACEHOLDER}} exist) */}
                {placeholders.length > 0 && (
                  <div className="prompt-customizer-variables-block">
                    <div className="prompt-customizer-section-subhead">
                      <Sparkles size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                      Template Variables
                    </div>
                    <div className="prompt-customizer-inputs">
                      {placeholders.map((p, idx) => (
                        <PromptVariableField
                          key={p.canonicalKey}
                          placeholder={p}
                          inputId={`field-${p.canonicalKey}`}
                          value={customValues[p.canonicalKey] ?? p.defaultValue}
                          inputRef={idx === 0 ? firstInputRef : undefined}
                          onChange={(next) => handleValueChange(p.canonicalKey, next)}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Party Logos & Emblems (Only for Political Blogs) */}
                {isPolitical && (
                  <div className="prompt-party-section">
                    <div className="prompt-party-header">
                      <div className="prompt-party-title-row">
                        <span className="prompt-party-title">PARTY LOGOS &amp; EMBLEMS</span>
                        <span className="prompt-party-count">{allPartyLogos.length}</span>
                        <span className="prompt-political-badge">Political Blog</span>
                        <button
                          type="button"
                          className="prompt-party-upload-btn"
                          onClick={() => fileInputRef.current?.click()}
                          title="Upload custom party logo or emblem (Must be PNG format)"
                        >
                          <Upload size={12} />
                          <span>Upload PNG</span>
                        </button>
                      </div>
                      <span className="prompt-party-hint">
                        Search by party name, Hindi name, or election symbol (e.g. कमल, साइकिल, तीर, झाड़ू). Drag logo onto poster or click to place it:
                      </span>
                    </div>

                    {/* Search Bar */}
                    <div className="prompt-party-search-bar">
                      <Search size={14} className="prompt-party-search-icon" />
                      <input
                        type="text"
                        value={partySearchQuery}
                        onChange={(e) => {
                          setPartySearchQuery(e.target.value)
                          setPartyPage(1)
                        }}
                        placeholder="Search party or symbol (e.g. BJP, Kamal, Cycle, AAP, तीर...)"
                        className="prompt-party-search-input"
                      />
                      {partySearchQuery && (
                        <button
                          type="button"
                          className="prompt-party-search-clear"
                          onClick={() => {
                            setPartySearchQuery('')
                            setPartyPage(1)
                          }}
                          title="Clear search"
                        >
                          <X size={12} />
                        </button>
                      )}
                      {partySearchQuery && (
                        <span className="prompt-party-search-matches">
                          {filteredPartyLogos.length} found
                        </span>
                      )}
                    </div>

                    {/* Hidden file input restricted strictly to PNG */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,.png"
                      onChange={handleUploadPngLogo}
                      style={{ display: 'none' }}
                    />

                    {/* Grid of separate single unit HD logos */}
                    {currentPageLogos.length > 0 ? (
                      <div className="prompt-party-logo-grid">
                        {currentPageLogos.map((item) => {
                          const countOnPoster = placedEmblems.filter(
                            (e) => e.partyId === item.id || (item.aliases && item.aliases.includes(e.partyId))
                          ).length
                          const isUploaded = item.id.startsWith('uploaded_')
                          return (
                            <button
                              key={item.id}
                              type="button"
                              draggable={true}
                              onDragStart={(e) => {
                                e.dataTransfer.setData('text/party-id', item.id)
                                e.dataTransfer.effectAllowed = 'copy'
                              }}
                              className={`prompt-party-chip ${countOnPoster > 0 ? 'is-selected' : ''} ${isUploaded ? 'is-custom-uploaded' : ''}`}
                              onClick={() => addOrPlaceEmblem(item.id)}
                              title={`Drag onto poster or click to add ${item.partyName}${item.symbolName ? ` • ${item.symbolName}` : ''} (Can drag & drop multiple times)`}
                            >
                              <span className="prompt-party-thumb">
                                <img src={item.src} alt={item.name} loading="lazy" />
                                {countOnPoster > 0 && (
                                  <span className="prompt-party-check" title={`${countOnPoster} placed on poster`}>
                                    {countOnPoster > 1 ? countOnPoster : <Check size={10} />}
                                  </span>
                                )}
                              </span>
                              <span className="prompt-party-name">
                                {item.name}
                                {isUploaded && <span className="uploaded-png-badge">PNG</span>}
                              </span>
                              {item.symbolName && (
                                <span className="prompt-party-subtag" title={item.symbolName}>
                                  {item.symbolName.split('(')[0].trim()}
                                </span>
                              )}
                            </button>
                          )
                        })}

                        {/* OTHER... Button to upload custom PNG logo */}
                        <button
                          type="button"
                          className="prompt-party-chip prompt-party-other-chip"
                          onClick={() => fileInputRef.current?.click()}
                          title="Click to upload another party emblem or logo (Must be PNG format)"
                        >
                          <span className="prompt-party-thumb prompt-party-other-thumb">
                            <Upload size={18} />
                          </span>
                          <span className="prompt-party-name">OTHER...</span>
                          <span className="prompt-party-subtag">PNG Upload</span>
                        </button>
                      </div>
                    ) : (
                      <div className="prompt-party-empty-search">
                        <span>No party symbol matching "{partySearchQuery}"</span>
                        <button
                          type="button"
                          className="prompt-party-reset-search"
                          onClick={() => {
                            setPartySearchQuery('')
                            setPartyPage(1)
                          }}
                        >
                          Show all symbols ({allPartyLogos.length})
                        </button>
                      </div>
                    )}

                    {/* Paging Controls */}
                    {totalPartyPages > 1 && (
                      <div className="prompt-party-pagination">
                        <button
                          type="button"
                          className="prompt-party-page-nav-btn"
                          disabled={partyPage <= 1}
                          onClick={() => setPartyPage((p) => Math.max(1, p - 1))}
                          title="Previous page"
                        >
                          <ChevronLeft size={14} />
                          <span>Prev</span>
                        </button>

                        <div className="prompt-party-page-pills">
                          {Array.from({ length: totalPartyPages }, (_, i) => i + 1).map((pg) => (
                            <button
                              key={pg}
                              type="button"
                              className={`prompt-party-page-pill ${pg === partyPage ? 'is-active' : ''}`}
                              onClick={() => setPartyPage(pg)}
                              title={`Go to page ${pg}`}
                            >
                              {pg}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          className="prompt-party-page-nav-btn"
                          disabled={partyPage >= totalPartyPages}
                          onClick={() => setPartyPage((p) => Math.min(totalPartyPages, p + 1))}
                          title="Next page"
                        >
                          <span>Next</span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="prompt-customizer-action-row">
                <button
                  type="button"
                  className="prompt-customizer-btn-primary"
                  onClick={handleCustomizeAndCopy}
                >
                  {copiedCustom ? <Check size={16} /> : <Sparkles size={16} />}
                  <span>{copiedCustom ? 'Copied Customized Prompt!' : 'Customize & Copy Prompt'}</span>
                  <ArrowRight size={15} />
                </button>
                <span className="prompt-customizer-hint">
                  ✨ Customizations are applied automatically when you copy
                </span>
              </div>
            </div>

            {/* Display the Prompt for all Blogger / Prompt Pages */}
            <FormattedPromptBox
              text={effectivePrompt}
              label="THE PROMPT"
              tag="READY TO COPY"
              copied={copied}
              onCopy={copy}
            />

            <div className="detail-action-buttons">
              <button className="copy-large" onClick={copy}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Copied to clipboard' : 'Copy prompt'}</span>
                <ArrowRight size={15} />
              </button>
              <button
                type="button"
                className="detail-share-btn"
                onClick={handleShare}
                aria-label="Share prompt"
              >
                <Share2 size={16} />
                <span>{shareMenuOpen ? 'Hide Share Options' : 'Share prompt'}</span>
              </button>
            </div>

            {shareMenuOpen && (
              <section className="prompt-share-panel is-open">
                <div className="prompt-share-options">
                  <div className="share-group">
                    <strong>Share to</strong>
                    <div className="share-target-list">
                      {appConfig.promptSharing.messaging.map((target) => {
                        const url =
                          target.id === 'whatsapp'
                            ? `${target.baseUrl}?text=${encodeURIComponent(shareText)}`
                            : `${target.baseUrl}?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(`${prompt.title}\n\n${effectivePrompt}`)}`
                        return (
                          <a
                            key={target.id}
                            className={`share-target share-${target.id}`}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => record(prompt.id, 'share')}
                          >
                            <ArrowUpRight size={15} /> {target.label}
                          </a>
                        )
                      })}
                      <button
                        type="button"
                        className="share-target share-copy-link"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(pageUrl)
                            setShareMessage('Link copied to clipboard!')
                            window.setTimeout(() => setShareMessage(''), 3000)
                          } catch {
                            setShareMessage('Could not copy link.')
                          }
                        }}
                      >
                        <Copy size={14} /> Copy Link
                      </button>
                    </div>
                  </div>
                  <div className="share-group">
                    <strong>Open with prompt copied</strong>
                    <div className="share-target-list">
                      {appConfig.promptSharing.aiTools.map((target) => (
                        <a
                          key={target.id}
                          className="share-target"
                          href={target.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => copyForAiTool(target.label)}
                        >
                          {target.label}
                          <ArrowUpRight size={13} />
                        </a>
                      ))}
                    </div>
                    <p className="share-helper">
                      The prompt is copied to your clipboard. Paste it into the tool after it opens.
                    </p>
                  </div>
                </div>
              </section>
            )}
            {shareMessage && (
              <p className="share-status" role="status">
                {shareMessage}
              </p>
            )}
          </div>
        </div>
        </>
        )}

        {/* Rich HTML Blog extracted from <blog>...</blog> in Blogger, or fallback guide */}
        {prompt.blogHtml ? (
          <BloggerArticleSection
            html={prompt.blogHtml}
            plainText={prompt.blogText}
            jumpTargetId="prompt-sections-start"
          />
        ) : hasPromptLibraryHashtag(prompt) ? (
          <PromptLibraryGuide slug={prompt.slug} />
        ) : (
          <CustomizedPosterGuide />
        )}

        {/* Other Blogs & Templates Section */}
        {otherBlogs.length > 0 && (
          <section className="detail-other-blogs" aria-label="Other blog posts and prompts">
            <div className="detail-other-blogs-head">
              <div>
                <span className="section-kicker">MORE FROM IMGMOJO</span>
                <h2>Explore More Blog Posts &amp; AI Prompts</h2>
                <p>Trending political birthday posters, creative event designs, and viral photo prompts.</p>
              </div>
              <Link to="/" className="detail-view-all-btn">
                View all blogs <ArrowRight size={14} />
              </Link>
            </div>
            <div className="prompt-grid">
              {otherBlogs.map((item, index) => (
                <PromptCard
                  key={item.id}
                  prompt={item}
                  index={index}
                  saved={savedIds.includes(item.id)}
                  engagement={engagementFor(counts, item.id)}
                  onToggleSave={() => toggleSave(item.id)}
                  onCopy={() => record(item.id, 'copy')}
                  onHashtag={(tag) => navigate(`/?filter=${encodeURIComponent(tag)}`)}
                />
              ))}
            </div>
          </section>
        )}
      </main>
        )
      })()}

      {showCustomModal && (
        <div
          className="prompt-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowCustomModal(false)
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="prompt-modal-title"
        >
          <div className="prompt-modal-card">
            {/* Modal Header */}
            <div className="prompt-modal-header">
              <div className="prompt-modal-title-group">
                <div className="prompt-modal-icon-badge">
                  <Sparkles size={18} />
                </div>
                <div>
                  <h3 id="prompt-modal-title" className="prompt-modal-title">
                    Customize &amp; Copy Prompt
                  </h3>
                  <p className="prompt-modal-subtitle">
                    Review your changed values before copying to clipboard
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="prompt-modal-close-btn"
                onClick={() => setShowCustomModal(false)}
                aria-label="Close popup"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="prompt-modal-body">
              {/* Status Bar */}
              <div className="prompt-modal-status-bar">
                {changedItems.length > 0 ? (
                  <span className="prompt-modal-badge is-changed">
                    <Check size={12} /> {changedItems.length} customized change{changedItems.length > 1 ? 's' : ''} applied
                  </span>
                ) : (
                  <span className="prompt-modal-badge is-default">
                    <SlidersHorizontal size={12} /> Using default prompt settings
                  </span>
                )}
                {isPolitical && (
                  <span className="prompt-political-badge">Political Blog</span>
                )}
              </div>

              {/* Changed Values Section */}
              {changedItems.length > 0 ? (
                <div className="prompt-modal-section">
                  <div className="prompt-modal-section-title">
                    <Sparkles size={13} />
                    <span>Changed Values</span>
                  </div>
                  <div className="prompt-modal-changes-list">
                    {changedItems.map((item) => (
                      <div key={item.id} className="prompt-modal-change-item">
                        <div className="prompt-modal-change-meta">
                          <span className="prompt-modal-change-label">{item.label}</span>
                          {item.oldVal && (
                            <span className="prompt-modal-change-old">
                              Default: {item.oldVal}
                            </span>
                          )}
                        </div>
                        <div className="prompt-modal-change-arrow">
                          <ArrowRight size={13} />
                        </div>
                        <div className="prompt-modal-change-new">
                          <span>{item.newVal}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="prompt-modal-empty-notice">
                  <div className="prompt-modal-empty-icon">
                    <SlidersHorizontal size={18} />
                  </div>
                  <div>
                    <strong>No custom values changed</strong>
                    <p>The prompt will be copied with its original default settings.</p>
                  </div>
                </div>
              )}

              {/* Unchanged / Default Variables (if any) */}
              {changedItems.length > 0 && unchangedVariables.length > 0 && (
                <div className="prompt-modal-unchanged-section">
                  <div className="prompt-modal-unchanged-title">
                    <span>Unchanged Defaults:</span>
                  </div>
                  <div className="prompt-modal-unchanged-tags">
                    {unchangedVariables.map((p) => (
                      <span key={p.canonicalKey} className="prompt-modal-unchanged-tag">
                        <strong>{p.label}:</strong> {p.defaultValue || '—'}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Final Prompt Preview (hidden on Prompt Library pages) */}
              {!(hasPromptLibraryHashtag(prompt) || isWorldTourPromptSlug(prompt.slug)) && (
                <div className="prompt-modal-preview-box">
                  <div className="prompt-modal-preview-head">
                    <div className="prompt-modal-preview-label">
                      <Copy size={12} />
                      <span>Prompt to be copied</span>
                    </div>
                    <span className="prompt-modal-preview-chars">
                      {effectivePrompt.length} characters
                    </span>
                  </div>
                  <pre className="prompt-modal-prompt-content">{effectivePrompt}</pre>
                </div>
              )}
            </div>

            {/* Modal Action Footer */}
            <div className="prompt-modal-footer">
              <button
                type="button"
                className="prompt-modal-btn-cancel"
                onClick={() => setShowCustomModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="prompt-modal-btn-ok"
                onClick={handleConfirmCopyFromModal}
                disabled={modalCopied}
              >
                {modalCopied ? (
                  <>
                    <Check size={16} />
                    <span>Copied Prompt!</span>
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    <span>OK</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Editor View Modal */}
      {fullscreenEditorOpen && (
        <div className="fullscreen-editor-modal" role="dialog" aria-modal="true" aria-label="Fullscreen Poster Editor View">
          <div className="fullscreen-editor-header">
            <div className="fullscreen-editor-title-group">
              <span className="fullscreen-editor-badge">FULLSCREEN EDITOR VIEW</span>
              <h2 className="fullscreen-editor-title">{prompt.title}</h2>
            </div>

            <div className="fullscreen-editor-toolbar">
              <div className="fullscreen-zoom-group">
                <button
                  type="button"
                  className="fullscreen-tool-btn"
                  onClick={() => setFullscreenZoom((z) => Math.max(0.6, Math.round((z - 0.15) * 100) / 100))}
                  title="Zoom Out"
                >
                  <ZoomOut size={15} />
                </button>
                <span className="fullscreen-zoom-level">{Math.round(fullscreenZoom * 100)}%</span>
                <button
                  type="button"
                  className="fullscreen-tool-btn"
                  onClick={() => setFullscreenZoom((z) => Math.min(2.0, Math.round((z + 0.15) * 100) / 100))}
                  title="Zoom In"
                >
                  <ZoomIn size={15} />
                </button>
                {fullscreenZoom !== 1 && (
                  <button
                    type="button"
                    className="fullscreen-tool-btn"
                    onClick={() => setFullscreenZoom(1)}
                    title="Reset Zoom to 100%"
                  >
                    100%
                  </button>
                )}
              </div>

              {placedEmblems.length > 0 && (
                <button
                  type="button"
                  className="fullscreen-tool-btn fullscreen-clear-btn"
                  onClick={handleClearAllEmblems}
                  title="Clear all emblems"
                >
                  <RotateCcw size={14} />
                  <span>Reset Emblems</span>
                </button>
              )}

              {/* Prompt Generation Option in Fullscreen Editor View */}
              <button
                type="button"
                className="fullscreen-tool-btn fullscreen-prompt-btn"
                onClick={handleCustomizeAndCopy}
                title="Generate & customize AI prompt with placed party emblems"
              >
                <Sparkles size={14} />
                <span>Generate Prompt</span>
              </button>

              <button
                type="button"
                className="fullscreen-tool-btn fullscreen-copy-btn"
                onClick={handleDirectCopyPrompt}
                title="Copy generated prompt with placed party logos"
              >
                {copiedCustom ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedCustom ? 'Copied Prompt!' : 'Copy Prompt'}</span>
              </button>

              <button
                type="button"
                className="fullscreen-close-btn"
                onClick={() => setFullscreenEditorOpen(false)}
                title="Close Fullscreen Editor (Esc)"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="fullscreen-editor-body">
            {/* Main Fullscreen Canvas Stage */}
            <div className="fullscreen-canvas-wrapper" onDragOver={handlePosterDragOver} onDrop={handleFullscreenDrop}>
              <div
                ref={fullscreenPosterRef}
                className={`fullscreen-poster-canvas is-editing-canvas ${isPosterDragOver ? 'is-drag-target' : ''}`}
                style={{
                  transform: `scale(${fullscreenZoom})`,
                  transformOrigin: 'center center',
                }}
              >
                {/* Clearly visible boundary guidelines in Fullscreen */}
                <div className="poster-boundary-guides" aria-hidden="true">
                  <span className="boundary-corner corner-tl" />
                  <span className="boundary-corner corner-tr" />
                  <span className="boundary-corner corner-bl" />
                  <span className="boundary-corner corner-br" />
                </div>
                {prompt.image ? (
                  <img
                    src={imageAtWidth(prompt.image, 2048) || prompt.image}
                    alt={prompt.imageAlt || prompt.title}
                    draggable={false}
                    className="fullscreen-poster-img"
                  />
                ) : (
                  <span className="tile-image-fallback" style={{ width: 480, height: 480 }}>
                    <Sparkles size={48} />
                  </span>
                )}

                {/* Draggable & Resizable Emblems overlay in Fullscreen */}
                {placedEmblems.map((emblem) => {
                  const isSelected = selectedEmblemId === emblem.id
                  const isDragging = draggingEmblemId === emblem.id
                  return (
                    <div
                      key={emblem.id}
                      className={`poster-symbol-overlay ${isDragging ? 'is-dragging' : ''} ${isSelected ? 'is-selected' : ''}`}
                      style={{
                        left: `${emblem.x}%`,
                        top: `${emblem.y}%`,
                        width: `${emblem.size}px`,
                        height: `${emblem.size}px`,
                      }}
                      onPointerDown={(e) => handleEmblemPointerDown(e, emblem.id)}
                      onPointerMove={handleEmblemPointerMove}
                      onPointerUp={handleEmblemPointerUp}
                      onPointerCancel={handleEmblemPointerUp}
                      title={`Drag to reposition "${emblem.name}". Corner handle to resize.`}
                    >
                      <div className="poster-symbol-badge">
                        <img src={emblem.src} alt={emblem.name} draggable={false} />
                      </div>

                      <div
                        className="poster-resize-handle"
                        onPointerDown={(e) => handleResizePointerDown(e, emblem)}
                        onPointerMove={handleResizePointerMove}
                        onPointerUp={handleResizePointerUp}
                        onPointerCancel={handleResizePointerUp}
                        title="Drag corner handle to resize logo"
                      >
                        <span className="resize-handle-dot" />
                      </div>

                      <button
                        type="button"
                        className="emblem-delete-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRemoveEmblem(emblem.id)
                        }}
                        title="Remove emblem"
                      >
                        <X size={11} />
                      </button>

                      <span className="poster-symbol-drag-hint">
                        <Move size={9} /> {emblem.size}px
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Sidebar inside Fullscreen Editor: Party Logos & Controls */}
            <div className="fullscreen-editor-sidebar">
              <div className="fullscreen-sidebar-header">
                <div>
                  <h3 style={{ margin: 0, fontSize: 13, fontWeight: 800 }}>Party Logos &amp; Emblems</h3>
                  <small style={{ color: '#94a3b8', fontSize: 10 }}>Drag onto poster or click to place</small>
                </div>
                <span className="prompt-party-count">{allPartyLogos.length}</span>
              </div>

              {/* Quick placement controls for selected emblem */}
              {selectedEmblem && (
                <div className="fullscreen-quick-controls">
                  <div className="fullscreen-selected-info">
                    <span>Selected:</span>
                    <strong>{selectedEmblem.name}</strong>
                    <small>({selectedEmblem.size}px)</small>
                  </div>
                  <div className="fullscreen-pos-row">
                    <span className="sim-sublabel">Pos:</span>
                    <button type="button" className="sim-pos-btn" onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 14, y: 14 } : e)))}>TL</button>
                    <button type="button" className="sim-pos-btn" onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 84, y: 14 } : e)))}>TR</button>
                    <button type="button" className="sim-pos-btn" onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 14, y: 84 } : e)))}>BL</button>
                    <button type="button" className="sim-pos-btn" onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 84, y: 84 } : e)))}>BR</button>
                    <button type="button" className="sim-pos-btn" onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, x: 48, y: 48 } : e)))}>Center</button>
                  </div>
                  <div className="fullscreen-size-row">
                    <span className="sim-sublabel">Size:</span>
                    <button type="button" className={`sim-size-btn ${selectedEmblem.size === 46 ? 'is-active' : ''}`} onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, size: 46 } : e)))}>SM</button>
                    <button type="button" className={`sim-size-btn ${selectedEmblem.size === 64 ? 'is-active' : ''}`} onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, size: 64 } : e)))}>MD</button>
                    <button type="button" className={`sim-size-btn ${selectedEmblem.size === 86 ? 'is-active' : ''}`} onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, size: 86 } : e)))}>LG</button>
                    <button type="button" className={`sim-size-btn ${selectedEmblem.size === 110 ? 'is-active' : ''}`} onClick={() => setPlacedEmblems((prev) => prev.map((e) => (e.id === selectedEmblem.id ? { ...e, size: 110 } : e)))}>XL</button>
                  </div>
                </div>
              )}

              {/* Search Bar in Fullscreen */}
              <div className="prompt-party-search-bar" style={{ marginTop: 8 }}>
                <Search size={14} className="prompt-party-search-icon" />
                <input
                  type="text"
                  value={partySearchQuery}
                  onChange={(e) => {
                    setPartySearchQuery(e.target.value)
                    setPartyPage(1)
                  }}
                  placeholder="Search symbols (BJP, Kamal, Cycle, तीर...)"
                  className="prompt-party-search-input"
                />
                {partySearchQuery && (
                  <button
                    type="button"
                    className="prompt-party-search-clear"
                    onClick={() => {
                      setPartySearchQuery('')
                      setPartyPage(1)
                    }}
                    title="Clear search"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Grid of Logos in Fullscreen */}
              <div className="fullscreen-logos-scroll">
                <div className="prompt-party-logo-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                  {currentPageLogos.map((item) => {
                    const countOnPoster = placedEmblems.filter(
                      (e) => e.partyId === item.id || (item.aliases && item.aliases.includes(e.partyId))
                    ).length
                    return (
                      <button
                        key={`fs_${item.id}`}
                        type="button"
                        draggable={true}
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/party-id', item.id)
                          e.dataTransfer.effectAllowed = 'copy'
                        }}
                        className={`prompt-party-chip ${countOnPoster > 0 ? 'is-selected' : ''}`}
                        onClick={() => addOrPlaceEmblem(item.id)}
                        title={`Click to add or drag onto canvas: ${item.partyName}`}
                      >
                        <span className="prompt-party-thumb">
                          <img src={item.src} alt={item.name} loading="lazy" />
                          {countOnPoster > 0 && (
                            <span className="prompt-party-check">
                              {countOnPoster > 1 ? countOnPoster : <Check size={10} />}
                            </span>
                          )}
                        </span>
                        <span className="prompt-party-name">{item.name}</span>
                        {item.symbolName && (
                          <span className="prompt-party-subtag">
                            {item.symbolName.split('(')[0].trim()}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Pagination in Fullscreen */}
              {totalPartyPages > 1 && (
                <div className="prompt-party-pagination" style={{ marginTop: 'auto' }}>
                  <button
                    type="button"
                    className="prompt-party-page-nav-btn"
                    disabled={partyPage <= 1}
                    onClick={() => setPartyPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={14} />
                    <span>Prev</span>
                  </button>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>
                    {partyPage} / {totalPartyPages}
                  </span>
                  <button
                    type="button"
                    className="prompt-party-page-nav-btn"
                    disabled={partyPage >= totalPartyPages}
                    onClick={() => setPartyPage((p) => Math.min(totalPartyPages, p + 1))}
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}

              {/* Generated AI Prompt Section inside Fullscreen Editor */}
              <div className="fullscreen-prompt-box">
                <div className="fullscreen-prompt-box-header">
                  <div className="fullscreen-prompt-box-title">
                    <Sparkles size={13} />
                    <span>Prompt Generation</span>
                  </div>
                  <button
                    type="button"
                    className="fullscreen-prompt-copy-mini"
                    onClick={handleDirectCopyPrompt}
                    title="Copy AI Prompt"
                  >
                    {copiedCustom ? <Check size={12} /> : <Copy size={12} />}
                    <span>{copiedCustom ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <div className="fullscreen-prompt-text-preview" title={effectivePrompt}>
                  {effectivePrompt}
                </div>
                <button
                  type="button"
                  className="fullscreen-prompt-customize-btn"
                  onClick={handleCustomizeAndCopy}
                >
                  <SlidersHorizontal size={13} />
                  <span>Customize Prompt Variables</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  )
}

function LoginPage({ onAdminLogin }: { onAdminLogin: () => void }) {
  const navigate = useNavigate()
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [passwordLoginBusy, setPasswordLoginBusy] = useState(false)
  const [error, setError] = useState('')

  const handlePasswordLogin = async (event: FormEvent) => {
    event.preventDefault()
    setPasswordLoginBusy(true)
    setError('')
    try {
      const response = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, password }),
      })
      const result = await response.json().catch(() => ({})) as { error?: string; authenticated?: boolean }
      if (!response.ok || !result.authenticated) throw new Error(result.error || 'User ID or password is incorrect.')
      onAdminLogin()
      navigate('/admin')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Password sign-in failed.')
    } finally {
      setPasswordLoginBusy(false)
    }
  }

  return (
    <div className="detail-shell auth-shell">
      <SeoHead title={`Admin Sign In | ${BRAND_SEO_TITLE}`} robots="noindex, nofollow" />
      <main className="auth-page simple-login-page">
        <Link to="/" className="auth-back">
          <ArrowLeft size={15} /> Back to {appConfig.appName}
        </Link>
        <div className="simple-login-card">
          <div className="simple-login-brand">
            <img className="brand-symbol brand-logo" src="/images/imgmojo-mark.png" alt="ImgMojo" width={56} height={56} />
            <h1>{appConfig.appName}</h1>
            <p>Creator Studio Admin Sign In</p>
          </div>
          <form className="admin-password-login" onSubmit={handlePasswordLogin}>
            <label>
              User ID
              <input
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                placeholder="Imgmojo"
                autoComplete="username"
                autoFocus
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </label>
            <button className="auth-submit" type="submit" disabled={passwordLoginBusy}>
              {passwordLoginBusy ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} />
            </button>
          </form>
          {error && <p className="editor-error" role="alert" style={{ marginTop: '12px' }}>{error}</p>}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

function AdminShell({ onLogout, bloggerConnected, onConnectBlogger, onDisconnectBlogger, bloggerConnecting, bloggerError, children }: { onLogout: () => void; bloggerConnected: boolean; onConnectBlogger: () => Promise<void>; onDisconnectBlogger: () => void; bloggerConnecting: boolean; bloggerError: string; children: ReactNode }) {
  const location = useLocation()
  const isCreate = location.pathname.endsWith('/new')
  const isTrendingToday = location.pathname.endsWith('/trending-today')
  const isPromptLibrary = location.pathname.endsWith('/prompt-library')
  const isMenus = location.pathname.endsWith('/menus')
  const isPdfUpload = location.pathname.endsWith('/upload-pdf')
  const isAiModels = location.pathname.endsWith('/ai-models')
  const isProducts = location.pathname.endsWith('/products')
  const isTools = location.pathname.endsWith('/tools')
  const { admin: adminTools } = useTools()
  const pathname = location.pathname.replace(/\/$/, '')
  const onAdminToolPage = adminTools.some((tool) => tool.path === pathname)
  return <div className="admin-shell"><header className="admin-topbar"><Link to="/" className="brand" aria-label="ImgMojo"><img className="brand-full-logo" src="/images/imgmojo-logo.png" alt="ImgMojo" /></Link><div className="admin-topbar-right">{bloggerConnected ? <div className="admin-blogger-badge" title="Blogger connected"><Check size={14} /><span>Blogger Connected</span><button type="button" className="admin-blogger-disconnect" onClick={onDisconnectBlogger} title="Disconnect Blogger"><LogOut size={13} /></button></div> : <button type="button" className="admin-connect-blogger-btn" onClick={() => void onConnectBlogger()} disabled={bloggerConnecting}><Sparkles size={14} />{bloggerConnecting ? 'Connecting…' : 'Connect Blogger'}</button>}<Link className="admin-view-site" to="/">View site <ArrowUpRight size={14} /></Link><button className="admin-header-logout" onClick={onLogout}><LogOut size={15} />Logout</button><button className="admin-avatar" aria-label={`${appConfig.adminDisplayName} profile`}>{appConfig.adminDisplayName.slice(0, 1).toUpperCase()}</button></div></header><div className="admin-body"><aside className="admin-nav"><span className="admin-nav-title">WORKSPACE</span><Link to="/admin" className={!isCreate && !isTrendingToday && !isPromptLibrary && !isMenus && !isPdfUpload && !isAiModels && !isProducts && !isTools && !onAdminToolPage ? 'admin-nav-link active' : 'admin-nav-link'}><LayoutDashboard size={17} />Overview</Link><Link to="/admin/new" onClick={openNewBloggerPost} className={isCreate ? 'admin-nav-link active' : 'admin-nav-link'}><Plus size={18} />Create prompt</Link><Link to="/admin/trending-today" className={isTrendingToday ? 'admin-nav-link active' : 'admin-nav-link'}><Flame size={17} />Trending Today</Link><Link to="/admin/prompt-library" className={isPromptLibrary ? 'admin-nav-link active' : 'admin-nav-link'}><Sparkles size={17} />Prompt Library</Link><Link to="/admin/ai-models" className={isAiModels ? 'admin-nav-link active' : 'admin-nav-link'}><Sparkles size={17} />AI models</Link><Link to="/admin/products" className={isProducts ? 'admin-nav-link active' : 'admin-nav-link'}><Store size={17} />Digital store</Link>{adminTools.map((tool) => <Link key={tool.id} to={tool.href ?? tool.path ?? '/admin'} className={tool.path === pathname ? 'admin-nav-link active' : 'admin-nav-link'}><ToolGlyph icon={tool.icon} />{tool.title}</Link>)}<Link to="/admin/upload-pdf" className={isPdfUpload ? 'admin-nav-link active' : 'admin-nav-link'}><Copy size={17} />Upload PDF product</Link><Link to="/admin/tools" className={isTools ? 'admin-nav-link active' : 'admin-nav-link'}><Layers size={17} />Tools</Link><Link to="/admin/menus" className={isMenus ? 'admin-nav-link active' : 'admin-nav-link'}><SlidersHorizontal size={17} />Manage menus</Link><a className="admin-nav-link" href="/#categories"><SlidersHorizontal size={17} />Categories</a><div className="admin-nav-bottom"><div className="admin-preview-note admin-blogger-card"><div className="admin-blogger-header"><ShieldCheck size={16} /><strong>Blogger Access</strong><span className={`blogger-status-dot ${bloggerConnected ? 'is-connected' : 'is-disconnected'}`} /></div><p>{bloggerConnected ? 'Blogger account is connected and ready to publish.' : 'Connect Blogger to publish new prompts directly.'}</p>{bloggerConnected ? <button type="button" className="admin-blogger-action-btn disconnect" onClick={onDisconnectBlogger}>Disconnect Blogger</button> : <button type="button" className="admin-blogger-action-btn connect" onClick={() => void onConnectBlogger()} disabled={bloggerConnecting}>{bloggerConnecting ? 'Connecting…' : 'Connect Blogger'}</button>}{bloggerError && <p className="blogger-card-error" role="alert">{bloggerError}</p>}</div><button className="admin-nav-link logout-link" onClick={onLogout}><LogOut size={17} />Sign out</button></div></aside><main className="admin-main"><div className="admin-main-inner">{children}</div></main></div></div>
}

interface ProductDraft { id: string; title: string; type: 'software' | 'pdf'; description: string; price: string; currency: string; watermarkText: string; premium: boolean; sortOrder: number }
interface FeatureDraft { id: string; productId: string; title: string; description: string; tier: 'free' | 'premium'; benefitKey: string; icon: string; sortOrder: number }

const blankProduct: ProductDraft = { id: '', title: '', type: 'software', description: '', price: '199', currency: 'INR', watermarkText: 'ImgMojo', premium: true, sortOrder: 0 }
const blankFeature: FeatureDraft = { id: '', productId: '', title: '', description: '', tier: 'premium', benefitKey: '', icon: 'sparkles', sortOrder: 0 }

function featureToDraft(feature: StoreFeature): FeatureDraft {
  return { id: feature.id, productId: feature.productId, title: feature.title, description: feature.description, tier: feature.tier, benefitKey: feature.benefitKey, icon: feature.icon, sortOrder: feature.sortOrder }
}

function ProductManager() {
  const [snapshot, setSnapshot] = useState<StoreSnapshot | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [productDraft, setProductDraft] = useState<ProductDraft>(blankProduct)
  const [featureDraft, setFeatureDraft] = useState<FeatureDraft>(blankFeature)
  const [selectedId, setSelectedId] = useState('')
  const [licenseBenefits, setLicenseBenefits] = useState<string[]>([])
  const products = snapshot?.products ?? []
  const licenses = snapshot?.licenses ?? []
  const selected = products.find((product) => product.id === selectedId) ?? null
  const refresh = (action: string, payload: Record<string, unknown>, message: string) => {
    setBusy(true); setError(''); setNotice('')
    return storeAction(action, payload)
      .then((next) => { setSnapshot(next); setNotice(message) })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not update the store.'))
      .finally(() => setBusy(false))
  }
  useEffect(() => {
    let cancelled = false
    loadStoreSnapshot().then((next) => {
      if (cancelled) return
      setSnapshot(next)
      if (next.products.length && !selectedId) {
        setSelectedId(next.products[0].id)
        setFeatureDraft({ ...blankFeature, productId: next.products[0].id, sortOrder: next.products[0].features.length + 1 })
      }
    }).catch((reason: unknown) => { if (!cancelled) setError(reason instanceof Error ? reason.message : 'Could not load the store.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])
  useEffect(() => { setLicenseBenefits((selected?.features ?? []).filter((feature) => feature.tier === 'premium' && feature.benefitKey).map((feature) => feature.benefitKey)) }, [selectedId, snapshot])
  const editProduct = (product: StoreProduct) => {
    setSelectedId(product.id)
    setProductDraft({ id: product.id, title: product.title, type: product.type, description: product.description, price: String(product.pricePaise / 100), currency: product.currency, watermarkText: product.watermarkText, premium: product.premium, sortOrder: product.sortOrder })
    setFeatureDraft({ ...blankFeature, productId: product.id, sortOrder: product.features.length + 1 })
    setError(''); setNotice('')
  }
  const saveProduct = () => {
    const pricePaise = Math.round(Number(productDraft.price) * 100)
    if (!Number.isFinite(pricePaise) || pricePaise < 100) { setError('Enter a price of at least 1.00.'); return }
    const id = (productDraft.id.trim() || productDraft.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48))
    const isNew = !products.some((product) => product.id === id)
    if (!productDraft.title.trim()) { setError('Product title is required.'); return }
    return refresh('saveProduct', { product: { ...productDraft, id, pricePaise } }, isNew ? 'Product created.' : 'Product saved.')
      .then(() => { setSelectedId(id); if (isNew) setFeatureDraft({ ...blankFeature, productId: id, sortOrder: 1 }) })
  }
  const saveFeature = () => {
    if (!featureDraft.title.trim()) { setError('Feature title is required.'); return }
    if (!featureDraft.productId) { setError('Choose a product first.'); return }
    return refresh('saveFeature', { feature: { ...featureDraft, productId: featureDraft.productId } }, 'Feature saved.')
      .then(() => setFeatureDraft({ ...blankFeature, productId: featureDraft.productId, sortOrder: (selected?.features.length ?? 0) + 1 }))
  }
  const issueLicense = () => {
    if (!selected) { setError('Choose a product before issuing a license.'); return }
    if (!licenseBenefits.length) { setError('Select at least one premium benefit. Add a premium feature with a benefit key first.'); return }
    const input = document.querySelector<HTMLInputElement>('#license-buyer-email')
    const note = document.querySelector<HTMLInputElement>('#license-note')
    const expires = document.querySelector<HTMLInputElement>('#license-expires')
    return refresh('issueLicense', { license: { productId: selected.id, buyerEmail: input?.value.trim() ?? '', note: note?.value.trim() ?? '', expiresAt: expires?.value ?? '', benefitKeys: licenseBenefits } }, 'License issued. Share the code with the buyer.')
  }
  const copyCode = (code: string) => {
    if (!navigator.clipboard) { setNotice(`Copy this code manually: ${code}`); return }
    void navigator.clipboard.writeText(code).then(() => setNotice('License code copied.')).catch(() => setNotice(`Copy it manually: ${code}`))
  }
  const totalFeatures = products.reduce((count, product) => count + product.features.length, 0)
  const openLicenses = licenses.filter((license) => license.status === 'issued').length
  const premiumProducts = products.filter((product) => product.premium).length
  return <><div className="admin-page-heading"><div><span className="admin-kicker">{appConfig.appName.toUpperCase()} / DIGITAL STORE</span><h1>Digital store</h1><p>Every premium product, its full feature list and the license codes you have issued.</p></div><Link to="/store" className="admin-secondary"><Store size={15} /> View public store</Link></div>
    {loading ? <section className="editor-panel">Loading the store database…</section> : <>
      <div className="store-source-banner"><DatabaseBackup size={17} /><div><small>DATA SOURCE</small><strong>{snapshot?.store?.dataStore ?? 'postgres'}</strong><p>{snapshot?.store?.databaseConfigured ? 'Connected. Tables are created automatically on first use.' : 'Set DATABASE_URL on the server to activate the store database.'}</p></div>{snapshot?.store?.availableDataStores && <span className="store-source-options">Switchable: {snapshot.store.availableDataStores.join(', ')}</span>}</div>
      {error && <p className="editor-error" role="alert">{error}</p>}
      {notice && <p className="menu-manager-message" role="status">{notice}</p>}
      <section className="admin-stat-grid"><article className="admin-stat-card"><span>PRODUCTS</span><strong>{products.length}</strong><small>In the digital store</small><div className="stat-icon violet"><Store size={18} /></div></article><article className="admin-stat-card"><span>PREMIUM</span><strong>{premiumProducts}</strong><small>Marked premium</small><div className="stat-icon green"><BadgeCheck size={18} /></div></article><article className="admin-stat-card"><span>FEATURES</span><strong>{totalFeatures}</strong><small>Listed across products</small><div className="stat-icon yellow"><SlidersHorizontal size={18} /></div></article><article className="admin-stat-card"><span>LICENSES</span><strong>{licenses.length}</strong><small>{openLicenses} waiting to be redeemed</small><div className="stat-icon blue"><KeyRound size={18} /></div></article></section>
      <section className="editor-panel store-product-panel"><div className="editor-panel-heading"><div><span className="admin-kicker">{products.some((product) => product.id === productDraft.id) ? 'EDIT PRODUCT' : 'NEW PRODUCT'}</span><h2>Product details</h2></div>{selected && <button type="button" className="admin-text-link" onClick={() => { setProductDraft(blankProduct); setSelectedId(''); setFeatureDraft({ ...blankFeature, productId: '', sortOrder: 1 }) }}><Plus size={14} /> New product</button>}</div><div className="store-product-fields">
        <label className="editor-field">Title<input value={productDraft.title} maxLength={100} onChange={(event) => setProductDraft((draft) => ({ ...draft, title: event.target.value }))} placeholder="Screen Recorder Pro" /></label>
        <label className="editor-field">ID<span className="field-optional">URL SAFE</span><input value={productDraft.id} maxLength={48} onChange={(event) => setProductDraft((draft) => ({ ...draft, id: event.target.value }))} placeholder="screen-recorder-pro" /></label>
        <label className="editor-field">Type<select value={productDraft.type} onChange={(event) => setProductDraft((draft) => ({ ...draft, type: event.target.value as ProductDraft['type'] }))}><option value="software">Software</option><option value="pdf">PDF</option></select></label>
        <label className="editor-field">Price ({productDraft.currency})<input value={productDraft.price} inputMode="decimal" onChange={(event) => setProductDraft((draft) => ({ ...draft, price: event.target.value }))} /></label>
        <label className="editor-field">Currency<input value={productDraft.currency} maxLength={3} onChange={(event) => setProductDraft((draft) => ({ ...draft, currency: event.target.value.toUpperCase() }))} /></label>
        <label className="editor-field">Watermark text <span className="field-optional">FREE USERS</span><input value={productDraft.watermarkText} maxLength={40} onChange={(event) => setProductDraft((draft) => ({ ...draft, watermarkText: event.target.value }))} placeholder="ImgMojo" /></label>
        <label className="editor-field">Order<input type="number" value={productDraft.sortOrder} onChange={(event) => setProductDraft((draft) => ({ ...draft, sortOrder: Number(event.target.value) || 0 }))} /></label>
        <label className="store-premium-toggle"><input type="checkbox" checked={productDraft.premium} onChange={(event) => setProductDraft((draft) => ({ ...draft, premium: event.target.checked }))} /><span>Premium product</span></label>
        <label className="editor-field store-description">Description<textarea value={productDraft.description} maxLength={500} rows={3} onChange={(event) => setProductDraft((draft) => ({ ...draft, description: event.target.value }))} /></label>
      </div><div className="store-product-actions"><button className="admin-primary" type="button" onClick={() => void saveProduct()} disabled={busy}><Check size={15} /> Save product</button>{productDraft.id && <button className="admin-secondary" type="button" disabled={busy} onClick={() => void refresh('deleteProduct', { id: productDraft.id }, 'Product removed.').then(() => { setProductDraft(blankProduct); setSelectedId('') })}><Trash2 size={15} /> Delete product</button>}</div></section>
      <section className="admin-table-card"><div className="admin-table-head"><div><span className="admin-kicker">CATALOG</span><h2>All products</h2></div><span className="store-table-count">{products.length} record(s)</span></div><div className="admin-table-scroll"><table className="prompts-table store-table"><thead><tr><th>PRODUCT</th><th>TYPE</th><th>PRICE</th><th>FEATURES</th><th>PREMIUM</th><th /></tr></thead><tbody>{products.length ? products.map((product) => <tr key={product.id} className={selectedId === product.id ? 'store-row-active' : ''}><td><div className="table-prompt"><span><strong>{product.title}</strong><small>{product.id}</small></span></div></td><td>{product.type}</td><td>{productPrice(product)}</td><td>{product.features.length}</td><td>{product.premium ? <span className="store-pill premium"><BadgeCheck size={13} /> Premium</span> : <span className="store-pill">Free</span>}</td><td><button className="table-open" type="button" onClick={() => editProduct(product)} aria-label={`Edit ${product.title}`}><SlidersHorizontal size={15} /></button></td></tr>) : <tr><td colSpan={6}>No products yet. Save the form above to create the first one.</td></tr>}</tbody></table></div></section>
      {selected ? <><section className="editor-panel store-feature-panel"><div className="editor-panel-heading"><div><span className="admin-kicker">FEATURES</span><h2>{selected.title}</h2><p>Free features show as included. Premium features show as locked until a license with that benefit is redeemed.</p></div></div><div className="store-feature-list-admin">{selected.features.length ? selected.features.map((feature) => <div className={`store-feature-row ${feature.tier}`} key={feature.id}><span className="store-feature-icon">{feature.tier === 'premium' ? <Lock size={15} /> : <Check size={15} />}</span><div><strong>{feature.title}</strong><small>{feature.description}{feature.benefitKey && <code>{feature.benefitKey}</code>}</small></div><button type="button" className="menu-remove-button" onClick={() => void refresh('deleteFeature', { id: feature.id }, 'Feature removed.')} aria-label={`Remove ${feature.title}`}><X size={15} /></button><button type="button" className="table-open" onClick={() => setFeatureDraft(featureToDraft(feature))} aria-label={`Edit ${feature.title}`}><SlidersHorizontal size={14} /></button></div>) : <p className="account-empty">No features listed yet.</p>}</div><div className="store-feature-form"><label className="editor-field">Feature title<input value={featureDraft.title} maxLength={80} onChange={(event) => setFeatureDraft((draft) => ({ ...draft, title: event.target.value }))} placeholder="No watermark on export" /></label><label className="editor-field">Detail <span className="field-optional">OPTIONAL</span><input value={featureDraft.description} maxLength={200} onChange={(event) => setFeatureDraft((draft) => ({ ...draft, description: event.target.value }))} /></label><label className="editor-field">Tier<select value={featureDraft.tier} onChange={(event) => setFeatureDraft((draft) => ({ ...draft, tier: event.target.value as FeatureDraft['tier'] }))}><option value="free">Free</option><option value="premium">Premium</option></select></label><label className="editor-field">Benefit key<span className="field-optional">PREMIUM ONLY</span><input value={featureDraft.benefitKey} maxLength={40} onChange={(event) => setFeatureDraft((draft) => ({ ...draft, benefitKey: event.target.value }))} placeholder="watermark_free" /></label><button className="admin-primary" type="button" onClick={() => void saveFeature()} disabled={busy}><Plus size={15} /> {featureDraft.id ? 'Update feature' : 'Add feature'}</button>{featureDraft.id && <button className="admin-secondary" type="button" onClick={() => setFeatureDraft({ ...blankFeature, productId: selected.id, sortOrder: selected.features.length + 1 })}>Cancel edit</button>}</div><p className="store-benefit-hint">Use <code>{WATERMARK_BENEFIT}</code> as the benefit key to remove the screen recorder watermark for paying customers.</p></section>
        <section className="editor-panel store-license-panel"><div className="editor-panel-heading"><div><span className="admin-kicker">LICENSES</span><h2>Issue a code for {selected.title}</h2><p>Create a code after the payment arrives, then send it to the buyer.</p></div></div><div className="store-license-form"><label className="editor-field">Buyer email <span className="field-optional">OPTIONAL</span><input id="license-buyer-email" type="email" placeholder="buyer@example.com" /></label><label className="editor-field">Note<input id="license-note" maxLength={200} placeholder="Invoice 24" /></label><label className="editor-field">Expires <span className="field-optional">OPTIONAL</span><input id="license-expires" type="date" /></label><div className="store-license-benefits"><span>Benefits in this license</span>{(selected.features ?? []).filter((feature) => feature.tier === 'premium' && feature.benefitKey).length ? (selected.features ?? []).filter((feature) => feature.tier === 'premium' && feature.benefitKey).map((feature) => <label key={feature.id}><input type="checkbox" checked={licenseBenefits.includes(feature.benefitKey)} onChange={(event) => setLicenseBenefits((current) => event.target.checked ? [...current, feature.benefitKey] : current.filter((key) => key !== feature.benefitKey))} /><span>{feature.title} <code>{feature.benefitKey}</code></span></label>) : <small>Add a premium feature with a benefit key first.</small>}</div><button className="admin-primary" type="button" onClick={() => void issueLicense()} disabled={busy}><KeyRound size={15} /> Issue license code</button></div><div className="admin-table-scroll"><table className="prompts-table store-table"><thead><tr><th>CODE</th><th>PRODUCT</th><th>BENEFITS</th><th>STATUS</th><th>REDEEMED BY</th><th /></tr></thead><tbody>{licenses.filter((license) => license.productId === selected.id).length ? licenses.filter((license) => license.productId === selected.id).map((license) => <tr key={license.id}><td><button className="store-code-copy" type="button" onClick={() => copyCode(license.code)} title="Copy code">{license.code} <Copy size={13} /></button></td><td>{license.productId}</td><td>{license.benefitKeys.join(', ')}</td><td><span className={`store-pill ${license.status}`}>{license.status}</span></td><td>{license.redeemedEmail || license.buyerEmail || '—'}</td><td>{license.status === 'issued' ? <button className="menu-remove-button" type="button" onClick={() => void refresh('updateLicense', { id: license.id, status: 'revoked', note: license.note, buyerEmail: license.buyerEmail, expiresAt: license.expiresAt }, 'License revoked. Any account that redeemed it lost the benefit.')} aria-label="Revoke license"><Lock size={14} /></button> : null}</td></tr>) : <tr><td colSpan={6}>No licenses issued for this product yet.</td></tr>}</tbody></table></div></section></> : <section className="editor-panel">Choose a product above to manage its features and licenses.</section>}
    </>}</>
}

function AdminOverview({ prompts, blogStatus, bloggerConnected, onConnectBlogger, bloggerConnecting }: { prompts: Prompt[]; blogStatus: 'idle' | 'loading' | 'connected' | 'error'; bloggerConnected: boolean; onConnectBlogger: () => Promise<void>; bloggerConnecting: boolean }) {
  const location = useLocation()
  const publishNotice = location.state as { publishedUrl?: string } | null
  const trendingSettings = useTrendingTodaySettings()
  const promptLibraryVisible = usePromptLibraryVisible()
  const created = prompts.filter((item) => item.id.startsWith('local-') || item.id.startsWith('social-'))
  const recent = [...prompts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8)
  return <><div className="admin-page-heading"><div><span className="admin-kicker">{appConfig.appName.toUpperCase()} / CREATOR STUDIO</span><h1>Welcome, {appConfig.adminDisplayName} <span>✳</span></h1><p>Here’s what’s happening in your prompt library.</p></div><div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}><Link to="/admin/trending-today" className="admin-secondary"><Flame size={15} /> Trending Today ({trendingSettings.postIds.length}/6)</Link><Link to="/admin/prompt-library" className="admin-secondary"><Sparkles size={15} /> Prompt Library ({promptLibraryVisible ? 'ON' : 'OFF'})</Link><Link to="/admin/new" onClick={openNewBloggerPost} className="admin-primary"><Plus size={16} /> Create prompt</Link></div></div>{publishNotice?.publishedUrl && <div className="publish-success-banner"><Check size={17} /><span>Published to Blogger successfully.</span><a href={publishNotice.publishedUrl} target="_blank" rel="noreferrer">View post <ArrowUpRight size={13} /></a></div>}<div className="ai-settings-notice"><FileText size={16} /><span>Config files (edit manually &amp; upload): Tools <code>mywork/{TOOLS_CONFIG_PATH}</code> · Trending Today <code>mywork/{TRENDING_TODAY_CONFIG_PATH}</code> · Prompt Library <code>mywork/{PROMPT_LIBRARY_CONFIG_PATH}</code></span></div><div className="admin-local-banner"><ShieldCheck size={17} /><span><strong>{bloggerConnected ? 'Blogger connected' : 'Blogger access'}</strong> — {bloggerConnected ? 'New prompts publish directly to Blogger; the public library reads published posts.' : 'Connect your Blogger account to publish posts and upload files to Google Drive.'}</span>{!bloggerConnected && <button type="button" className="admin-banner-connect-btn" onClick={() => void onConnectBlogger()} disabled={bloggerConnecting}><Sparkles size={13} /> {bloggerConnecting ? 'Connecting…' : 'Connect Blogger'}</button>}</div><section className="admin-stat-grid"><article className="admin-stat-card"><span>LIBRARY PROMPTS</span><strong>{prompts.length}</strong><small><i>↗</i> {bloggerConnected ? 'Includes Blogger posts' : 'Including sample content'}</small><div className="stat-icon violet"><Sparkles size={18} /></div></article><article className="admin-stat-card"><span>YOUR PROMPTS</span><strong>{created.length}</strong><small><i>↗</i> Created in this browser</small><div className="stat-icon green"><Plus size={19} /></div></article><article className="admin-stat-card"><span>CATEGORIES</span><strong>{promptCategories.length}</strong><small>Ready to organize prompts</small><div className="stat-icon yellow"><SlidersHorizontal size={18} /></div></article><article className="admin-stat-card"><span>BLOGGER CONNECTION</span><strong className={bloggerConnected ? 'status-connected' : 'status-waiting'}>{bloggerConnected ? 'Connected' : blogStatus === 'loading' ? 'Checking…' : 'Not connected'}</strong><small>{bloggerConnected ? 'Published posts are live' : 'Connect above to publish'}</small><div className="stat-icon blue"><ShieldCheck size={18} /></div></article></section><section className="admin-table-card"><div className="admin-table-head"><div><span className="admin-kicker">YOUR CONTENT</span><h2>Recently added</h2></div><div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><Link to="/admin/trending-today" className="admin-text-link"><Flame size={14} /> Manage Trending Today</Link><Link to="/admin/new" onClick={openNewBloggerPost} className="admin-text-link">Add a prompt <ArrowRight size={14} /></Link></div></div><div className="admin-table-scroll"><table className="prompts-table"><thead><tr><th>PROMPT</th><th>CATEGORY</th><th>TRENDING TODAY</th><th>DATE</th><th /></tr></thead><tbody>{recent.map((prompt) => {
    const isPinned = trendingSettings.postIds.includes(prompt.id) || trendingSettings.postIds.includes(prompt.slug)
    return <tr key={prompt.id}><td><div className="table-prompt">{prompt.image && <img src={prompt.image} alt="" />}<span><strong>{prompt.title}</strong><small>/{prompt.slug}</small></span></div></td><td><span className="table-category">{prompt.category}</span></td><td><Link to="/admin/trending-today" className={`admin-trending-pin-btn ${isPinned ? 'is-pinned' : ''}`}><Flame size={13} /> {isPinned ? 'In Trending Today' : 'Edit in config'}</Link></td><td>{new Date(`${prompt.createdAt.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td><td><Link to={`/prompt/${prompt.slug}`} className="table-open" aria-label={`Open ${prompt.title}`}><ArrowUpRight size={15} /></Link></td></tr>
  })}</tbody></table></div></section><div className="admin-bottom-line"><span>{appConfig.appName} Admin <b>·</b> Config: <code>mywork/{TOOLS_CONFIG_PATH}</code></span><Link to="/">Return to public site <ArrowUpRight size={13} /></Link></div></>
}

function PromptLibraryManager({ prompts }: { prompts: Prompt[] }) {
  const visible = usePromptLibraryVisible()
  const status = usePromptLibrarySettingsStatus()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const matchedPosts = useMemo(
    () =>
      expandPromptSections(deduplicatePrompts(prompts.filter(hasHashTag))).filter(
        (p) => hasPromptLibraryHashtag(p) && !isPosterPrompt(p)
      ),
    [prompts]
  )

  const toggle = async () => {
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const saved = await savePromptLibraryVisible(!visible)
      setNotice(saved ? 'Prompt Library is now displayed on the home page.' : 'Prompt Library is now hidden from the home page.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the Prompt Library setting.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-kicker">{appConfig.appName.toUpperCase()} / PROMPT LIBRARY</span>
          <h1>Prompt Library</h1>
          <p>Show or hide the Prompt Library section below Trending Today. Only Blogger posts tagged with <code>#PromptLibrary</code> appear there.</p>
        </div>
        <Link to="/" className="admin-secondary">
          <ArrowUpRight size={15} /> View site
        </Link>
      </div>

      <div className="menu-manager-notice">
        <ShieldCheck size={16} />
        <span>
          Toggling the switch saves immediately in <code>mywork/{PROMPT_LIBRARY_CONFIG_PATH}</code>. Posts with the <code>#PromptLibrary</code> hashtag on Blogger are attached automatically.
        </span>
      </div>

      {status === 'loading' && <p className="menu-manager-message">Syncing the saved Prompt Library setting…</p>}
      {status === 'error' && <p className="editor-error" role="alert">Could not reach the Prompt Library settings API. Showing the last setting this browser saw.</p>}
      {error && <p className="editor-error" role="alert">{error}</p>}
      {notice && <p className="menu-manager-message" role="status">{notice}</p>}

      <section className="admin-prompt-library-card">
        <div className="admin-prompt-library-control">
          <div>
            <strong>{visible ? 'Prompt Library is shown' : 'Prompt Library is hidden'}</strong>
            <p>
              {visible
                ? 'The Prompt Library heading and larger preview box are visible below Trending Today on the home page.'
                : 'The Prompt Library section is hidden from visitors on the home page.'}
            </p>
          </div>
          <button
            className={`ai-model-toggle ${visible ? 'enabled' : ''}`}
            type="button"
            role="switch"
            aria-checked={visible}
            aria-label={`${visible ? 'Hide' : 'Show'} Prompt Library`}
            disabled={busy}
            onClick={() => void toggle()}
          >
            <span />
            {busy ? 'Saving…' : visible ? 'ON' : 'OFF'}
          </button>
        </div>
      </section>

      <section className="editor-panel" style={{ marginTop: '18px' }}>
        <div className="editor-panel-heading">
          <div>
            <span className="admin-kicker">ATTACHED BLOGGER POSTS (#PROMPTLIBRARY)</span>
            <h2>Matched #PromptLibrary Posts ({matchedPosts.length})</h2>
          </div>
          <Link to="/Globalsearch?filter=PromptLibrary" className="admin-text-link">
            Open full view <ArrowUpRight size={14} />
          </Link>
        </div>

        {matchedPosts.length > 0 ? (
          <div className="admin-prompt-library-preview-grid">
            {matchedPosts.slice(0, 4).map((item, idx) => (
              <Link
                key={item.id}
                to={promptHref(item)}
                className="admin-trending-slot-card is-pinned"
                title={item.title}
              >
                <div className="admin-prompt-library-slot-thumb">
                  {item.image ? (
                    <img src={item.image} alt={item.title} loading="lazy" />
                  ) : (
                    <span className="admin-prompt-library-no-image">No image</span>
                  )}
                  <span className="admin-trending-slot-badge">#{idx + 1} · #PROMPTLIBRARY</span>
                </div>
                <div className="admin-trending-slot-meta">
                  <strong title={item.title}>{item.title}</strong>
                  <small>ID: <code>{item.id}</code></small>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="account-empty">
            No Blogger posts with hashtag <code>#PromptLibrary</code> were found yet. Add <code>#PromptLibrary</code> as a label on a Blogger post and it will appear here automatically.
          </p>
        )}
      </section>
    </>
  )
}

function TrendingTodayManager({ prompts }: { prompts: Prompt[] }) {
  const settings = useTrendingTodaySettings()
  const [filterMode, setFilterMode] = useState<'political' | 'all'>('political')
  const [search, setSearch] = useState('')
  const [copiedKey, setCopiedKey] = useState('')

  const copyText = (key: string, value: string) => {
    void navigator.clipboard?.writeText(value)
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey((current) => (current === key ? '' : current)), 1800)
  }

  const deduplicated = useMemo(
    () => deduplicatePrompts(prompts).filter((p) => Boolean(p.image) && !isPosterPrompt(p)),
    [prompts]
  )
  const politicalOnly = useMemo(() => deduplicated.filter(isPoliticsPrompt), [deduplicated])

  const pinnedItems = useMemo(() => {
    const result: Array<{ id: string; title: string; image: string; slug: string; isAdminPinned: boolean }> = []
    const seen = new Set<string>()
    for (const pinnedId of settings.postIds) {
      const found = deduplicated.find((p) => p.id === pinnedId || p.slug === pinnedId)
      if (found && found.image && !seen.has(found.id)) {
        seen.add(found.id)
        result.push({ id: found.id, title: found.title, image: found.image, slug: found.slug, isAdminPinned: true })
      } else {
        const snap = settings.customItems.find((c) => c.id === pinnedId || c.slug === pinnedId)
        if (snap && snap.image && !seen.has(snap.id)) {
          seen.add(snap.id)
          result.push({ ...snap, isAdminPinned: true })
        }
      }
    }
    return result
  }, [settings, deduplicated])

  const previewStrip = useMemo(() => {
    const list = [...pinnedItems]
    const seen = new Set(list.map((i) => i.id))
    for (const p of politicalOnly) {
      if (list.length >= 3) break
      if (p.image && !seen.has(p.id)) {
        seen.add(p.id)
        list.push({ id: p.id, title: p.title, image: p.image, slug: p.slug, isAdminPinned: false })
      }
    }
    return list.slice(0, 3)
  }, [pinnedItems, politicalOnly])

  const candidates = useMemo(() => {
    const base = filterMode === 'political' ? politicalOnly : deduplicated
    const q = search.trim().toLowerCase()
    if (!q) return base
    return base.filter((p) =>
      `${p.title} ${p.category} ${promptTags(p).join(' ')}`.toLowerCase().includes(q)
    )
  }, [filterMode, politicalOnly, deduplicated, search])

  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="admin-kicker">{appConfig.appName.toUpperCase()} / TRENDING TODAY</span>
          <h1>Trending Today Posts</h1>
          <p>Configured manually in the JSON config file. Unfilled slots automatically show #{settings.hashtag} posts.</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="admin-secondary"
            onClick={() => copyText('path', `mywork/${TRENDING_TODAY_CONFIG_PATH}`)}
          >
            {copiedKey === 'path' ? <Check size={14} /> : <Copy size={14} />}
            {copiedKey === 'path' ? 'Path copied' : 'Copy config path'}
          </button>
          <Link to="/" className="admin-secondary">
            <ArrowUpRight size={15} /> View site
          </Link>
        </div>
      </div>

      <div className="menu-manager-notice">
        <FileText size={16} />
        <span>
          <strong>Config file path:</strong> <code>mywork/{TRENDING_TODAY_CONFIG_PATH}</code> — update <code>postIds</code> (3 prompt slots), <code>toolIds</code> (3 tool slots), <code>customItems</code>, or <code>hashtag</code> in this file and upload/deploy.
        </span>
      </div>

      {/* LIVE 3-SLOT PROMPT PREVIEW */}
      <section className="editor-panel" style={{ marginBottom: '18px' }}>
        <div className="editor-panel-heading">
          <div>
            <span className="admin-kicker">LIVE HOMEPAGE PREVIEW (3 PROMPT SLOTS + 3 TOOL SLOTS)</span>
            <h2>🔥 Trending Today Strip ({pinnedItems.length} pinned in config)</h2>
          </div>
        </div>
        <div className="admin-trending-preview-grid">
          {previewStrip.map((item, idx) => (
            <div key={item.id} className={`admin-trending-slot-card ${item.isAdminPinned ? 'is-pinned' : ''}`}>
              <div className="admin-trending-slot-thumb">
                <img src={item.image} alt={item.title} loading="lazy" />
                <span className="admin-trending-slot-badge">
                  #{idx + 1} · {item.isAdminPinned ? 'PINNED' : `AUTO #${settings.hashtag.toUpperCase()}`}
                </span>
              </div>
              <div className="admin-trending-slot-meta">
                <strong title={item.title}>{item.title}</strong>
                <small>ID: <code>{item.id}</code></small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* REFERENCE LIST OF PUBLISHED BLOGGER & LIBRARY POSTS */}
      <section className="admin-table-card">
        <div className="admin-table-head" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span className="admin-kicker">POST IDS FOR {TRENDING_TODAY_CONFIG_PATH.toUpperCase()}</span>
            <h2>Library Posts Reference</h2>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={filterMode === 'political' ? 'admin-primary' : 'admin-secondary'}
              onClick={() => setFilterMode('political')}
            >
              #Political Posts ({politicalOnly.length})
            </button>
            <button
              type="button"
              className={filterMode === 'all' ? 'admin-primary' : 'admin-secondary'}
              onClick={() => setFilterMode('all')}
            >
              All Posts ({deduplicated.length})
            </button>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter posts by title or #tag..."
              style={{
                height: '36px',
                padding: '0 12px',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                fontSize: '12px',
              }}
            />
          </div>
        </div>
        <div className="admin-table-scroll">
          <table className="prompts-table">
            <thead>
              <tr>
                <th>POST</th>
                <th>POST ID</th>
                <th>STATUS</th>
                <th>COPY FOR CONFIG</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((prompt) => {
                const isPinned =
                  settings.postIds.includes(prompt.id) || settings.postIds.includes(prompt.slug)
                const snapshot = JSON.stringify(
                  {
                    id: prompt.id,
                    title: prompt.title,
                    image: prompt.image || '/templates/lotus-parliament.png',
                    slug: prompt.slug,
                  },
                  null,
                  2,
                )
                return (
                  <tr key={prompt.id}>
                    <td>
                      <div className="table-prompt">
                        {prompt.image && <img src={prompt.image} alt="" />}
                        <span>
                          <strong>{prompt.title}</strong>
                          <small>/{prompt.slug}</small>
                        </span>
                      </div>
                    </td>
                    <td>
                      <code>{prompt.id}</code>
                    </td>
                    <td>
                      <span className="table-category">{isPinned ? 'Pinned' : 'Not pinned'}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="admin-secondary"
                          onClick={() => copyText(`id:${prompt.id}`, prompt.id)}
                        >
                          {copiedKey === `id:${prompt.id}` ? <Check size={13} /> : <Copy size={13} />}
                          {copiedKey === `id:${prompt.id}` ? 'Copied ID' : 'Copy ID'}
                        </button>
                        <button
                          type="button"
                          className="admin-secondary"
                          onClick={() => copyText(`json:${prompt.id}`, snapshot)}
                        >
                          {copiedKey === `json:${prompt.id}` ? <Check size={13} /> : <Copy size={13} />}
                          {copiedKey === `json:${prompt.id}` ? 'Copied JSON' : 'Copy JSON'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

function parseHashtags(input: string): string[] {
  return [...new Set(input.split(/[\s,;]+/).map((tag) => tag.replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '')).filter(Boolean))].slice(0, 12)
}

interface AdminAiModel { id: string; name: string; provider: string; model: string; configured: boolean; custom?: boolean; baseUrl?: string }

const defaultCustomBaseUrl = 'https://api.zyloai.net/v1'
const zyloModelIds = ['gemini-3.1-pro', 'zimage', 'openai/gpt-image-1.5']
const providerLabel = (provider: string) => provider === 'custom' ? 'Custom endpoint' : provider

function aiAuthHeaders(includeJson = false): Record<string, string> {
  const token = getBloggerAccessTokenIfAvailable()
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`
  if (includeJson) headers['Content-Type'] = 'application/json'
  return headers
}

function AiModelSettingsPage() {
  const [models, setModels] = useState<AdminAiModel[]>([
    { id: 'openai-gpt-4o', name: 'GPT-4o', provider: 'OpenAI', model: 'gpt-4o', configured: false },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', model: 'gemini-2.5-flash', configured: false },
    { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', provider: 'Anthropic', model: 'claude-sonnet-4-6', configured: false },
  ])
  const [activeModel, setActiveModel] = useState<string | null>(null)
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})
  const [draftProvider, setDraftProvider] = useState('openai')
  const [draftName, setDraftName] = useState('')
  const [draftModel, setDraftModel] = useState('')
  const [draftBaseUrl, setDraftBaseUrl] = useState(defaultCustomBaseUrl)
  const [draftApiKey, setDraftApiKey] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [testingId, setTestingId] = useState<string | null>(null)
  const [keyTest, setKeyTest] = useState<{ id: string; ok: boolean; detail: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const response = await fetch('/api/ai-model-settings', { headers: aiAuthHeaders() })
        const result = await response.json().catch(() => ({})) as { models?: AdminAiModel[]; activeModel?: string | null; error?: string }
        if (!response.ok) throw new Error(result.error || `Could not load model settings (${response.status}).`)
        if (!cancelled) { setModels(result.models ?? []); setActiveModel(result.activeModel ?? null) }
      } catch (reason) { if (!cancelled) setError(reason instanceof Error ? reason.message : 'Could not load AI model settings.') }
      finally { if (!cancelled) setLoading(false) }
    }
    void load()
    return () => { cancelled = true }
  }, [])
  const resetDraft = () => { setEditingId(null); setDraftName(''); setDraftModel(''); setDraftApiKey(''); setDraftBaseUrl(defaultCustomBaseUrl); setDraftProvider('openai') }
  const saveDraft = () => {
    setError(''); setNotice('')
    const name = draftName.trim()
    const model = draftModel.trim()
    const isCustom = draftProvider === 'custom'
    const baseUrl = isCustom ? draftBaseUrl.trim().replace(/\/+$/, '') : ''
    if (!name || !model) { setError('Enter a display name and the model ID.'); return }
    if (isCustom && !/^https?:\/\/\S+$/i.test(baseUrl)) { setError(`Enter the custom API base URL, for example ${defaultCustomBaseUrl}.`); return }
    if (!editingId && !draftApiKey.trim()) { setError('Enter the provider API key before adding a model.'); return }
    const id = editingId ?? `${draftProvider}-${model.toLowerCase().replace(/[^a-z0-9._-]+/g, '-')}`
    const existing = models.find((item) => item.id === id)
    if (existing && !existing.custom) { setError('That model ID belongs to a built-in model. Paste its key on that card instead.'); return }
    const entry = { id, name, provider: draftProvider, model, ...(isCustom ? { baseUrl } : {}) }
    setModels((items) => items.some((item) => item.id === id) ? items.map((item) => item.id === id ? { ...item, ...entry } : item) : [...items, { ...entry, configured: false, custom: true }])
    if (draftApiKey.trim()) setApiKeys((values) => ({ ...values, [id]: draftApiKey.trim() }))
    resetDraft()
    setNotice(`${name} is ready. Switch it on and save to generate prompts with it.`)
  }
  const testKey = async (model: AdminAiModel) => {
    setError(''); setNotice(''); setTestingId(model.id); setKeyTest(null)
    try {
      const response = await fetch('/api/ai-model-settings', {
        method: 'POST',
        headers: aiAuthHeaders(true),
        body: JSON.stringify({ modelId: model.id, apiKey: apiKeys[model.id] ?? '' }),
      })
      const result = await response.json().catch(() => ({})) as { ok?: boolean; detail?: string; error?: string }
      if (!response.ok) throw new Error(result.error || `Could not reach the model settings API (${response.status}).`)
      setKeyTest({ id: model.id, ok: Boolean(result.ok), detail: result.detail ?? 'The provider gave no answer.' })
    } catch (reason) { setKeyTest({ id: model.id, ok: false, detail: reason instanceof Error ? reason.message : 'Could not test this API key.' }) }
    finally { setTestingId(null) }
  }
  const editModel = (model: AdminAiModel) => {
    setError(''); setNotice('')
    setEditingId(model.id); setDraftProvider(model.provider); setDraftName(model.name); setDraftModel(model.model); setDraftBaseUrl(model.baseUrl || defaultCustomBaseUrl); setDraftApiKey('')
  }
  const removeModel = (model: AdminAiModel) => {
    setError(''); setNotice('')
    setModels((items) => items.filter((item) => item.id !== model.id))
    setApiKeys((values) => { const next = { ...values }; delete next[model.id]; return next })
    setKeyTest((current) => current?.id === model.id ? null : current)
    setActiveModel((current) => current === model.id ? null : current)
    if (editingId === model.id) resetDraft()
    setNotice(`${model.name} removed. Save to apply the change.`)
  }
  const useZyloPreset = () => {
    setError(''); setNotice('')
    setEditingId(null); setDraftProvider('custom'); setDraftBaseUrl(defaultCustomBaseUrl); setDraftName('ZyloAI Gemini'); setDraftModel(zyloModelIds[0])
  }
  const save = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true); setError(''); setNotice('')
    try {
      const response = await fetch('/api/ai-model-settings', {
        method: 'PUT',
        headers: aiAuthHeaders(true),
        body: JSON.stringify({ activeModel, apiKeys, customModels: models.filter((item) => item.custom).map(({ id, name, provider, model, baseUrl }) => ({ id, name, provider, model, ...(provider === 'custom' && baseUrl ? { baseUrl } : {}) })) }),
      })
      const result = await response.json().catch(() => ({})) as { models?: AdminAiModel[]; activeModel?: string | null; error?: string }
      if (!response.ok) throw new Error(result.error || `Could not save AI model settings (${response.status}).`)
      setModels(result.models ?? []); setActiveModel(result.activeModel === undefined ? activeModel : result.activeModel); setApiKeys({}); setNotice('Model settings saved. The selected model will generate prompts.')
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save AI model settings.') }
    finally { setSaving(false) }
  }
  const selectedModel = models.find((model) => model.id === activeModel)
  return <><div className="admin-page-heading"><div><span className="admin-kicker">IMGMOJO / AI CONFIGURATION</span><h1>AI models</h1><p>Add models and switch on one for prompt generation.</p></div><Link to="/admin" className="admin-secondary"><ArrowLeft size={15} /> Back to dashboard</Link></div><div className="ai-active-model-banner"><span className={`ai-active-model-indicator ${activeModel ? 'on' : ''}`} /><div><small>MODEL IN USE</small><strong>{loading ? 'Loading model settings…' : activeModel ? selectedModel?.name ?? activeModel : 'No model active'}</strong></div><span className="ai-active-model-provider">{activeModel ? providerLabel(selectedModel?.provider ?? '') : 'Prompt generation is off'}</span></div><div className="ai-settings-notice"><ShieldCheck size={17} /><span>Settings are saved in the server config file <code>data/ai-model-settings.json</code>. Provider keys are encrypted with <code>AI_SETTINGS_ENCRYPTION_KEY</code>.</span></div>{loading ? <section className="editor-panel">Loading AI model settings…</section> : <form className="ai-model-settings" onSubmit={save}>
    <section className="ai-add-model-card"><div><span className="admin-kicker">{editingId ? 'EDIT CUSTOM MODEL' : 'CUSTOM PROVIDER'}</span><h2>{editingId ? 'Update this model' : 'Add a model'}</h2><p>Pick a provider, then enter its display name, model ID and API key. A custom endpoint works with any OpenAI-compatible API such as ZyloAI.</p><button type="button" className="ai-model-preset" onClick={useZyloPreset}><Sparkles size={14} /> Use ZyloAI</button></div><div className="ai-add-model-fields"><label>Provider<select value={draftProvider} onChange={(event) => setDraftProvider(event.target.value)}><option value="openai">OpenAI</option><option value="google">Google</option><option value="anthropic">Anthropic</option><option value="custom">ZyloAI / custom endpoint</option></select></label>{draftProvider === 'custom' && <label>API base URL<input value={draftBaseUrl} onChange={(event) => setDraftBaseUrl(event.target.value)} placeholder={defaultCustomBaseUrl} maxLength={160} /></label>}<label>Display name<input value={draftName} onChange={(event) => setDraftName(event.target.value)} placeholder="e.g. GPT-4o mini" /></label><label>Model ID<input value={draftModel} onChange={(event) => setDraftModel(event.target.value)} placeholder={draftProvider === 'custom' ? zyloModelIds[0] : 'e.g. gpt-4o-mini'} /></label>{draftProvider === 'custom' && <small className="ai-custom-endpoint-hint">POSTs to {draftBaseUrl.trim().replace(/\/+$/, '') || defaultCustomBaseUrl}/chat/completions with a Bearer key. ZyloAI model IDs: {zyloModelIds.join(', ')}.</small>}<label>API key<input type="password" autoComplete="new-password" value={draftApiKey} onChange={(event) => setDraftApiKey(event.target.value)} placeholder={editingId ? 'Leave blank to keep the saved key' : 'Paste provider API key'} /></label><button type="button" className="ai-add-model-button" onClick={saveDraft}>{editingId ? <><Check size={15} /> Update model</> : <><Plus size={15} /> Add model</>}</button>{editingId && <button type="button" className="ai-model-cancel" onClick={resetDraft}>Cancel</button>}</div></section>
    <div className="ai-model-grid">{models.map((model) => <section className={`ai-model-card ${activeModel === model.id ? 'active' : ''}`} key={model.id}><div className="ai-model-card-heading"><div><span>{providerLabel(model.provider)}</span><h2>{model.name}</h2></div><button type="button" className={`ai-model-toggle ${activeModel === model.id ? 'enabled' : ''}`} role="switch" aria-checked={activeModel === model.id} aria-label={`${activeModel === model.id ? 'Deactivate' : 'Activate'} ${model.name}`} disabled={activeModel !== model.id && !model.configured && !apiKeys[model.id]?.trim()} onClick={() => setActiveModel((current) => current === model.id ? null : model.id)}><span />{activeModel === model.id ? 'ON' : 'OFF'}</button></div><p>Model ID: <code>{model.model}</code></p>{model.baseUrl && <p className="ai-model-endpoint">Endpoint: <code>{`${model.baseUrl}/chat/completions`}</code></p>}<label className="editor-field">API key<input type="password" autoComplete="new-password" value={apiKeys[model.id] ?? ''} onChange={(event) => setApiKeys((values) => ({ ...values, [model.id]: event.target.value }))} placeholder={model.configured ? 'Key saved securely · enter to replace' : model.provider === 'custom' ? 'Paste the endpoint API key' : `Paste ${model.provider} API key`} /></label><small className={model.configured || apiKeys[model.id]?.trim() ? 'ai-key-status configured' : 'ai-key-status'}>{model.configured ? 'API key configured' : apiKeys[model.id]?.trim() ? 'API key ready to save' : 'API key not configured'}</small><div className="ai-model-test"><button type="button" onClick={() => void testKey(model)} disabled={testingId !== null || (!model.configured && !apiKeys[model.id]?.trim())}><Zap size={14} /> {testingId === model.id ? 'Testing key…' : 'Test key'}</button>{keyTest?.id === model.id && <small className={keyTest.ok ? 'ai-key-test-result ok' : 'ai-key-test-result fail'} role="status">{keyTest.detail}</small>}</div>{model.custom && <div className="ai-model-actions"><button type="button" onClick={() => editModel(model)}>Edit</button><button type="button" className="ai-model-remove" onClick={() => removeModel(model)}><Trash2 size={14} /> Remove</button></div>}</section>)}</div>
    {activeModel === null && <p className="ai-model-off-notice" role="status">All models are off. Prompt generation is paused until you switch on a configured model.</p>}{error && <p className="editor-error" role="alert">{error}</p>}{notice && <p className="ai-settings-success" role="status">{notice}</p>}<button className="publish-button ai-settings-save" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save model settings'} <Check size={16} /></button></form>}</>
}

function titleFromPromptText(text: string): string {
  const firstLine = text.split('\n').map((line) => line.replace(/[#>*`]/g, '').trim()).find((line) => line.length > 0) ?? ''
  return firstLine.slice(0, 70).trim()
}

function PromptEditor({ onPublish, customCategories }: { onPublish: (prompt: Prompt, target: { blogId: string; postId: string }) => Promise<{ id: string; url: string; published: string; imageUrl: string }>; customCategories: string[] }) {
  const [title, setTitle] = useState('')
  const description = ''
  const [promptText, setPromptText] = useState('')
  const [category, setCategory] = useState('Girls')
  const categories = [...new Set([...promptCategories.filter((item) => item !== 'Trending' && item !== 'Latest'), ...customCategories])]
  const [tool, setTool] = useState('Gemini')
  const [style, setStyle] = useState('Editorial')
  const [hashtagsInput, setHashtagsInput] = useState('')
  const [generatorPhoto, setGeneratorPhoto] = useState('')
  const [generatorPhotoName, setGeneratorPhotoName] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatorError, setGeneratorError] = useState('')
  const [bloggerPostUrl, setBloggerPostUrl] = useState('')
  const [error, setError] = useState('')
  const [isPublishing, setIsPublishing] = useState(false)
  const [isLoadingDraft, setIsLoadingDraft] = useState(true)
  const navigate = useNavigate()
  const effectiveTitle = title.trim() || titleFromPromptText(promptText)
  useEffect(() => {
    let cancelled = false
    if (!bloggerPostUrl.trim()) { setIsLoadingDraft(false); setTitle(''); setError(''); return }
    setIsLoadingDraft(true)
    const timer = window.setTimeout(() => {
      let target: { blogId: string; postId: string }
      try { target = parseBloggerEditUrl(bloggerPostUrl) } catch (reason) {
        setIsLoadingDraft(false)
        setError(reason instanceof Error ? reason.message : 'Paste a valid Blogger edit link.')
        return
      }
      setError('')
      setTitle('')
      getPromptBloggerDraftMetadata(target).then((draft) => {
        if (cancelled) return
        setTitle(draft.title)
        setHashtagsInput(draft.hashtags.map((tag) => `#${tag}`).join(' '))
      }).catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'Could not load the Blogger draft.')
      }).finally(() => { if (!cancelled) setIsLoadingDraft(false) })
    }, 450)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [bloggerPostUrl])
  const selectGeneratorPhoto = (file: File | undefined) => {
    setGeneratorError('')
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setGeneratorError('Choose a JPG, PNG, or WebP photo.'); return }
    if (file.size > 3 * 1024 * 1024) { setGeneratorError('Choose an image smaller than 3 MB.'); return }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') { setGeneratorPhoto(reader.result); setGeneratorPhotoName(file.name) }
      else setGeneratorError('Could not read this image. Try another photo.')
    }
    reader.onerror = () => setGeneratorError('Could not read this image. Try another photo.')
    reader.readAsDataURL(file)
  }
  const generateFromPhoto = async () => {
    if (!generatorPhoto) { setGeneratorError('Choose a photo first.'); return }
    setIsGenerating(true)
    setGeneratorError('')
    try {
      const response = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: aiAuthHeaders(true),
        body: JSON.stringify({ image: generatorPhoto }),
      })
      const result = await response.json().catch(() => ({})) as { prompt?: string; error?: string }
      if (!response.ok || !result.prompt) throw new Error(result.error || `Prompt generation failed (${response.status}).`)
      setPromptText(result.prompt)
    } catch (reason) {
      setGeneratorError(reason instanceof Error ? reason.message : 'Could not generate a prompt from this photo.')
    } finally { setIsGenerating(false) }
  }
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    let target: { blogId: string; postId: string }
    try { target = parseBloggerEditUrl(bloggerPostUrl) } catch (reason) { setError(reason instanceof Error ? reason.message : 'Paste a valid Blogger edit link.'); return }
    if (!promptText.trim()) { setError('Write the prompt first — its first line names the Blogger post when the draft has no title.'); return }
    const slug = effectiveTitle.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || target.postId
    const prompt: Prompt = { id: `pending-${Date.now()}`, slug, title: effectiveTitle, description: description.trim(), promptText: promptText.trim(), category, tool, style: style.trim() || 'Creative', featured: false, hashtags: parseHashtags(hashtagsInput), createdAt: new Date().toISOString().slice(0, 10) }
    setIsPublishing(true)
    try {
      const post = await onPublish(prompt, target)
      navigate('/admin', { state: { publishedUrl: post.url } })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Blogger could not publish this post.')
    } finally { setIsPublishing(false) }
  }
  return <><div className="admin-page-heading editor-page-heading"><div><span className="admin-kicker">IMGMOJO / CONTENT</span><h1>Create prompt from Blogger</h1><p>Start a new Blogger post, upload its image, then complete the prompt details here.</p></div><Link to="/admin" className="admin-secondary"><ArrowLeft size={15} /> Back to dashboard</Link></div><div className="editor-preview-banner"><span className="preview-banner-icon"><ShieldCheck size={17} /></span><div><strong>1. Start a new Blogger post and upload your image. 2. Paste its saved post link here and complete the prompt fields.</strong><p>Use the Blogger post link below to choose the post. Publishing keeps its Blogger title — an untitled draft is named from the first line of your prompt — and keeps Blogger images.</p></div></div><form className="prompt-editor" onSubmit={submit}><div className="editor-main-column"><section className="editor-panel"><div className="editor-panel-heading"><div><span className="admin-kicker">01 — THE BASICS</span><h2>Prompt details</h2></div><span className="required-note">* REQUIRED</span></div><label className="editor-field">Blogger post link <b>*</b><input type="url" value={bloggerPostUrl} onChange={(event) => setBloggerPostUrl(event.target.value)} placeholder="Paste the new post link after saving it in Blogger" required /></label><div className="editor-two-fields"><label className="editor-field">Category <b>*</b><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="editor-field">AI tool<select value={tool} onChange={(event) => setTool(event.target.value)}>{['Gemini', 'ChatGPT', 'Midjourney', 'Other'].map((item) => <option key={item}>{item}</option>)}</select></label></div><label className="editor-field">Style tag<input value={style} onChange={(event) => setStyle(event.target.value)} placeholder="e.g. Film portrait" maxLength={32} /></label><label className="editor-field">Hashtags<input value={hashtagsInput} onChange={(event) => setHashtagsInput(event.target.value)} placeholder="#AIart #PortraitPrompt #Gemini" /><small>Add up to 12, separated by spaces or commas. They become Blogger labels and prompt-page metadata.</small></label></section><section className="editor-panel prompt-copy-panel"><div className="editor-panel-heading"><div><span className="admin-kicker">02 — THE PROMPT</span><h2>Write the prompt</h2></div><span className="required-note">* REQUIRED</span></div><div className="photo-prompt-generator"><div className="photo-generator-top"><div><strong>Generate from a photo</strong><small>Upload a photo and GPT-4o will write an image prompt.</small></div><ImagePlus size={19} /></div><label className="photo-generator-picker">{generatorPhoto ? <img src={generatorPhoto} alt="Selected photo preview" /> : <span><ImagePlus size={22} /> Choose a photo</span>}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectGeneratorPhoto(event.currentTarget.files?.[0])} /><small>{generatorPhotoName || "JPG, PNG, or WebP · up to 3 MB"}</small></label><button className="photo-generator-button" type="button" onClick={() => void generateFromPhoto()} disabled={isGenerating || !generatorPhoto}>{isGenerating ? "Generating…" : "Generate prompt"}<Sparkles size={15} /></button>{generatorError && <p className="editor-error" role="alert">{generatorError}</p>}</div><label className="editor-field">Prompt text<textarea className="prompt-textarea" value={promptText} onChange={(event) => setPromptText(event.target.value)} placeholder="Write a prompt or generate one from a photo…" rows={9} required /><small>Generated text appears here. You can edit it before publishing.</small></label></section></div><aside className="editor-side-column"><section className="editor-panel image-editor-panel"><div className="editor-panel-heading"><div><span className="admin-kicker">03 — BLOGGER BODY</span><h2>Post content and image</h2></div></div><p>Upload and save your image in Blogger. Its Blogger title is kept; the category, AI tool, hashtags, and prompt you enter here are added to that post.</p><a className="admin-text-link" href={`https://www.blogger.com/blog/posts/${promptBloggerDraft.blogId}`} target="_blank" rel="noreferrer">Open Blogger posts <ArrowUpRight size={14} /></a><p>Click <strong>+ NEW POST</strong> in Blogger. After saving the draft, copy its edit URL and paste it into the Blogger post link field above.</p></section><section className="editor-panel publish-panel"><span className="admin-kicker">PUBLISH</span><h2>Ready to share?</h2><p>This updates the selected Blogger post with all prompt details and publishes it.</p><p className="publish-title-preview"><small>Blogger post title</small><strong>{effectiveTitle || 'Takes the first line of your prompt'}</strong></p>{error && <p className="editor-error" role="alert">{error}</p>}<button className="publish-button" type="submit" disabled={isPublishing || isLoadingDraft}><Plus size={16} /> {isLoadingDraft ? 'Loading Blogger draft…' : isPublishing ? 'Updating and publishing…' : 'Update and publish draft'} <ArrowRight size={15} /></button></section></aside></form></>
}

function PdfProductUploader() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ id: string; driveFileId: string; fileName: string; postUrl: string; catalogRecord: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!file) { setError('Choose a PDF file to upload.'); return }
    setBusy(true); setError(''); setResult(null)
    try {
      const pricePaise = Math.round(Number(price) * 100)
      setResult(await publishPdfProduct({ file, title: title.trim(), description: description.trim(), pricePaise }))
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not upload and publish the PDF product.') }
    finally { setBusy(false) }
  }
  const copyCatalog = async () => {
    if (!result) return
    try { await navigator.clipboard.writeText(result.catalogRecord); setCopied(true); window.setTimeout(() => setCopied(false), 1800) }
    catch { setCopied(false) }
  }
  return <><div className="admin-page-heading"><div><span className="admin-kicker">IMGMOJO / SELL ONLINE</span><h1>Upload PDF product</h1><p>Upload a private PDF to Drive and publish its paid listing on Blogger.</p></div><Link to="/store" className="admin-secondary"><ArrowUpRight size={15} /> View store</Link></div><div className="menu-manager-notice"><ShieldCheck size={16} /><span>The PDF stays private in Google Drive. Blogger gets the product description and checkout link; it does not receive the file binary.</span></div><form className="editor-panel pdf-product-form" onSubmit={submit}><div className="editor-panel-heading"><div><span className="admin-kicker">PAID PDF LISTING</span><h2>Product details</h2></div></div><label className="editor-field">Product title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} placeholder="e.g. The Portrait Prompt Guide" required /></label><label className="editor-field">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={500} placeholder="What the buyer will learn or receive" required /></label><div className="editor-two-fields"><label className="editor-field">Price (INR)<input type="number" min="1" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="199.00" required /></label><label className="editor-field">PDF file<input type="file" accept="application/pdf,.pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} required /><small>{file ? `${file.name} · ${(file.size / (1024 * 1024)).toFixed(1)} MB` : 'PDF only · up to 25 MB'}</small></label></div>{error && <p className="editor-error" role="alert">{error}</p>}<button className="publish-button pdf-upload-button" type="submit" disabled={busy}>{busy ? 'Uploading PDF and publishing…' : 'Upload PDF and publish to Blogger'} <ArrowRight size={15} /></button></form>{result && <section className="admin-table-card pdf-upload-result"><div className="admin-table-head"><div><span className="admin-kicker">PRODUCT POST CREATED</span><h2>{result.fileName}</h2></div><a href={result.postUrl} target="_blank" rel="noreferrer" className="admin-text-link">View Blogger post <ArrowUpRight size={14} /></a></div><div className="pdf-next-steps"><p><strong>Private Drive file ID:</strong> {result.driveFileId}</p><p>The payment screen is a placeholder; downloads remain locked until scanner-based payment verification is added.</p><p>Add this product record to server-side <code>STORE_PRODUCTS_JSON</code> to show it in the store:</p><pre>{result.catalogRecord}</pre><button className="admin-secondary" onClick={() => void copyCatalog()} type="button"><Copy size={14} /> {copied ? 'Copied' : 'Copy product record'}</button></div></section>}</>
}

function MenuManager({ menuSections, onChange }: { menuSections: SideMenuSection[]; onChange: (sections: SideMenuSection[]) => void }) {
  const [sectionId, setSectionId] = useState<SideMenuSection['id']>('events')
  const [name, setName] = useState('')
  const [timing, setTiming] = useState('')
  const [message, setMessage] = useState('')
  const addItem = (event: FormEvent) => {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) return
    const section = menuSections.find((item) => item.id === sectionId)
    if (section?.items.some((item) => item.name.toLowerCase() === cleanName.toLowerCase())) {
      setMessage(`“${cleanName}” is already in ${section.title}.`)
      return
    }
    onChange(menuSections.map((item) => item.id === sectionId ? { ...item, items: [...item.items, { id: createMenuItemId(cleanName), name: cleanName, ...(timing.trim() ? { timing: timing.trim() } : {}) }] } : item))
    setName(''); setTiming(''); setMessage('Menu item added.')
  }
  const removeItem = (groupId: SideMenuSection['id'], itemId: string) => onChange(menuSections.map((section) => section.id === groupId ? { ...section, items: section.items.filter((item) => item.id !== itemId) } : section))
  return <><div className="admin-page-heading"><div><span className="admin-kicker">IMGMOJO / NAVIGATION</span><h1>Manage menus</h1><p>Create the event and festival subcategories shown in the public sidebar.</p></div><Link to="/" className="admin-secondary"><ArrowUpRight size={15} /> View site</Link></div><div className="menu-manager-notice"><ShieldCheck size={16} /><span>Menu changes are saved in this browser and appear in this app’s sidebar.</span></div><section className="editor-panel menu-create-panel"><div className="editor-panel-heading"><div><span className="admin-kicker">ADD A SUBCATEGORY</span><h2>Create a menu item</h2></div></div><form className="menu-create-form" onSubmit={addItem}><label className="editor-field">Section<select value={sectionId} onChange={(event) => setSectionId(event.target.value as SideMenuSection['id'])}>{menuSections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}</select></label><label className="editor-field">Name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. World Book Day" maxLength={60} required /></label><label className="editor-field">Date or season <span className="field-optional">OPTIONAL</span><input value={timing} onChange={(event) => setTiming(event.target.value)} placeholder="e.g. 23 April" maxLength={60} /></label><button className="admin-primary" type="submit"><Plus size={15} /> Add menu item</button></form>{message && <p className="menu-manager-message" role="status">{message}</p>}</section><div className="menu-manager-groups">{menuSections.map((section) => <section className="admin-table-card menu-items-card" key={section.id}><div className="admin-table-head"><div><span className="admin-kicker">{section.id === 'events' ? 'CALENDAR' : 'CELEBRATIONS'}</span><h2>{section.title} <small>{section.items.length}</small></h2></div></div><div className="managed-menu-list">{section.items.map((item) => <div className="managed-menu-row" key={item.id}><span className="managed-menu-mark">{item.name.slice(0, 1)}</span><span className="managed-menu-name"><strong>{item.name}</strong>{item.timing && <small>{item.timing}</small>}</span><button type="button" className="menu-remove-button" onClick={() => removeItem(section.id, item.id)} aria-label={`Remove ${item.name}`}><X size={15} /></button></div>)}</div></section>)}</div></>
}

function ToolsManager() {
  const settings = useToolSettings()
  const [copiedKey, setCopiedKey] = useState('')
  const copyText = (key: string, value: string) => {
    void navigator.clipboard?.writeText(value)
    setCopiedKey(key)
    window.setTimeout(() => setCopiedKey((current) => (current === key ? '' : current)), 1800)
  }
  const enabledCount = settings.tools.filter((tool) => tool.enabled !== false).length
  return <><div className="admin-page-heading"><div><span className="admin-kicker">{appConfig.appName.toUpperCase()} / TOOLS</span><h1>Tools</h1><p>Managed directly from the JSON config file. Set <code>"enabled": true</code> or <code>false</code>, then upload/deploy.</p></div><div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}><button type="button" className="admin-secondary" onClick={() => copyText('path', `mywork/${TOOLS_CONFIG_PATH}`)}>{copiedKey === 'path' ? <Check size={14} /> : <Copy size={14} />} {copiedKey === 'path' ? 'Path copied' : 'Copy config path'}</button><Link to="/" className="admin-secondary"><ArrowUpRight size={15} /> View site</Link></div></div>
    <div className="menu-manager-notice"><FileText size={16} /><span><strong>Config file path:</strong> <code>mywork/{TOOLS_CONFIG_PATH}</code> — change <code>"enabled": true/false</code> or edit <code>"customTools"</code> directly in this file and push/upload.</span></div>
    <div className="ai-settings-notice"><ShieldCheck size={17} /><span>Static config only (no DB, no caching, no API). Disabled tools automatically disappear from the sidebar and their route no longer loads.</span></div>
    <section className="admin-table-card"><div className="admin-table-head"><div><span className="admin-kicker">BUNDLED TOOLS ({enabledCount}/{settings.tools.length} ENABLED)</span><h2>Bundled tools <small>{settings.tools.length}</small></h2></div><code>mywork/{TOOLS_CONFIG_PATH}</code></div>
      <div className="managed-menu-list">{settings.tools.map((tool) => {
        const enabled = tool.enabled !== false
        const hasLoader = Boolean(toolLoaders[tool.id])
        return <div className="tools-manager-row" key={tool.id}><span className="tools-manager-icon"><ToolGlyph icon={tool.icon} size={15} /></span><span className="tools-manager-copy"><strong>{tool.title}</strong><small>id: <code>{tool.id}</code> · {tool.placement} · {hasLoader ? 'bundled component' : tool.href ? 'external link' : 'coming soon'}{tool.path ? ` · ${tool.path}` : ''}</small></span><button type="button" className="admin-text-link" onClick={() => copyText(`tool:${tool.id}`, tool.id)}>{copiedKey === `tool:${tool.id}` ? 'Copied ID' : 'Copy ID'}</button><span className={`table-category`} style={{ fontWeight: 700, color: enabled ? '#15803d' : '#b91c1c', background: enabled ? '#dcfce7' : '#fee2e2' }}>{enabled ? 'ON' : 'OFF'}</span></div>
      })}</div>
    </section>
    <section className="admin-table-card"><div className="admin-table-head"><div><span className="admin-kicker">CUSTOM TOOLS</span><h2>Custom tools <small>{settings.customTools.length}</small></h2></div></div>
      <div className="managed-menu-list">{settings.customTools.length ? settings.customTools.map((tool) => <div className="tools-manager-row" key={tool.id}><span className="tools-manager-icon"><ToolGlyph icon={tool.icon} size={15} /></span><span className="tools-manager-copy"><strong>{tool.title}</strong><small>id: <code>{tool.id}</code> · {tool.href}</small></span><span className="table-category" style={{ fontWeight: 700, color: tool.enabled ? '#15803d' : '#b91c1c', background: tool.enabled ? '#dcfce7' : '#fee2e2' }}>{tool.enabled ? 'ON' : 'OFF'}</span></div>) : <p className="account-empty">No custom tools configured. Add entries to <code>"customTools"</code> in <code>mywork/{TOOLS_CONFIG_PATH}</code>.</p>}</div>
    </section>
  </>
}

function AdminGate({ allowed, authReady, bloggerConnected, onConnectBlogger, onDisconnectBlogger, bloggerConnecting, bloggerError, prompts, blogStatus, onPublish, onLogout, menuSections, onChangeMenus }: { allowed: boolean; authReady: boolean; bloggerConnected: boolean; onConnectBlogger: () => Promise<void>; onDisconnectBlogger: () => void; bloggerConnecting: boolean; bloggerError: string; prompts: Prompt[]; blogStatus: 'idle' | 'loading' | 'connected' | 'error'; onPublish: (prompt: Prompt, target: { blogId: string; postId: string }) => Promise<{ id: string; url: string; published: string; imageUrl: string }>; onLogout: () => void; menuSections: SideMenuSection[]; onChangeMenus: (sections: SideMenuSection[]) => void }) {
  const pathname = useLocation().pathname
  const { admin: adminTools } = useTools()
  const createPage = pathname.endsWith('/new')
  const trendingTodayPage = pathname.endsWith('/trending-today')
  const promptLibraryPage = pathname.endsWith('/prompt-library')
  const pdfUploadPage = pathname.endsWith('/upload-pdf')
  const menusPage = pathname.endsWith('/menus')
  const toolsPage = pathname.endsWith('/tools')
  const aiModelsPage = pathname.endsWith('/ai-models')
  const productsPage = pathname.endsWith('/products')
  const adminTool = adminTools.find((tool) => tool.path === pathname.replace(/\/$/, ''))
  if (!authReady) return <main className="auth-page"><p className="auth-subtitle">Checking sign-in…</p></main>
  if (!allowed) return <Navigate to="/login" replace />
  const customCategories = menuSections.flatMap((section) => section.items.map((item) => item.name))
  return <AdminShell bloggerConnected={bloggerConnected} onConnectBlogger={onConnectBlogger} onDisconnectBlogger={onDisconnectBlogger} bloggerConnecting={bloggerConnecting} bloggerError={bloggerError} onLogout={onLogout}>{pdfUploadPage ? <PdfProductUploader /> : productsPage ? <ProductManager /> : adminTool ? <ToolSurface tool={adminTool} /> : aiModelsPage ? <AiModelSettingsPage /> : toolsPage ? <ToolsManager /> : menusPage ? <MenuManager menuSections={menuSections} onChange={onChangeMenus} /> : trendingTodayPage ? <TrendingTodayManager prompts={prompts} /> : promptLibraryPage ? <PromptLibraryManager prompts={prompts} /> : createPage ? <PromptEditor onPublish={onPublish} customCategories={customCategories} /> : <AdminOverview prompts={prompts} blogStatus={blogStatus} bloggerConnected={bloggerConnected} onConnectBlogger={onConnectBlogger} bloggerConnecting={bloggerConnecting} />}</AdminShell>
}

function loadSideMenus(): SideMenuSection[] {
  try {
    const stored = window.localStorage.getItem(appConfig.storage.sideMenusKey)
    if (!stored) return defaultSideMenus
    const parsed = JSON.parse(stored) as SideMenuSection[]
    if (Array.isArray(parsed) && parsed.length === defaultSideMenus.length && parsed.every((section) => section.id && section.title && Array.isArray(section.items))) return parsed
  } catch { /* Fall back to the shipped menu if browser storage is unavailable or invalid. */ }
  return defaultSideMenus
}

function TeleprompterRouteSync() {
  const { pathname } = useLocation()
  useEffect(() => {
    notifyTeleprompterRouteChange()
    notifyCameraOverlayRouteChange()
  }, [pathname])
  return null
}

export default function App() {
  const [bloggerConnected, setBloggerConnected] = useState(() => hasBloggerSession())
  const [bloggerConnecting, setBloggerConnecting] = useState(false)
  const [bloggerError, setBloggerError] = useState('')
  const [adminAuthenticated, setAdminAuthenticated] = useState(false)
  const [adminAuthReady, setAdminAuthReady] = useState(false)
  const [blogPrompts, setBlogPrompts] = useState<Prompt[] | null>(null)
  const [blogStatus, setBlogStatus] = useState<'idle' | 'loading' | 'connected' | 'error'>(() => appConfig.contentProvider === 'blogger' ? (hasBloggerSession() ? 'connected' : 'loading') : 'idle')
  const [menuSections, setMenuSections] = useState<SideMenuSection[]>(loadSideMenus)
  const [localPrompts] = useState<Prompt[]>(() => {
    try { return JSON.parse(window.localStorage.getItem(appConfig.storage.localPromptsKey) || '[]') as Prompt[] }
    catch { return [] }
  })
  const prompts = useMemo(() => [...localPrompts, ...(blogPrompts ?? promptCatalog)], [localPrompts, blogPrompts])
  const { pages } = useTools()

  const handleConnectBlogger = async () => {
    setBloggerConnecting(true)
    setBloggerError('')
    try {
      await connectBlogger()
      setBloggerConnected(true)
      setBlogStatus('connected')
    } catch (reason) {
      setBloggerError(reason instanceof Error ? reason.message : 'Google Blogger connection failed.')
    } finally {
      setBloggerConnecting(false)
    }
  }

  const handleDisconnectBlogger = () => {
    clearBloggerSession()
    setBloggerConnected(false)
    setBlogStatus('idle')
  }

  useEffect(() => {
    let cancelled = false
    // Sign-in state is only needed by the header and Creator Studio; let the page paint first.
    const cancel = whenIdle(() => {
      fetch('/api/admin-auth').then(async (response) => {
        const result = await response.json().catch(() => ({})) as { authenticated?: boolean }
        if (!cancelled) setAdminAuthenticated(Boolean(response.ok && result.authenticated))
      }).catch(() => { if (!cancelled) setAdminAuthenticated(false) })
        .finally(() => { if (!cancelled) setAdminAuthReady(true) })
    })
    return () => { cancelled = true; cancel() }
  }, [])
  useEffect(() => {
    try { window.localStorage.setItem(appConfig.storage.sideMenusKey, JSON.stringify(menuSections)) }
    catch { /* Keep the in-memory menu usable if browser storage is unavailable. */ }
  }, [menuSections])
  useEffect(() => {
    if (appConfig.contentProvider !== 'blogger') return
    let cancelled = false
    setBlogStatus('loading')
    promptRepository.list().then((posts) => {
      if (cancelled) return
      setBlogPrompts(posts)
      setBlogStatus('connected')
    }).catch(() => {
      if (cancelled) return
      setBlogStatus('error')
    })
    return () => { cancelled = true }
  }, [bloggerConnected])
  const publishToBlogger = async (prompt: Prompt, target: { blogId: string; postId: string }) => {
    const result = await publishPromptToBlogger(prompt, target)
    const path = new URL(result.url).pathname.split('/').filter(Boolean)
    const blogPost: Prompt = {
      ...prompt,
      id: result.id,
      slug: path.at(-1) || prompt.slug,
      image: result.imageUrl,
      sourceUrl: result.url,
      createdAt: result.published ? result.published.slice(0, 10) : prompt.createdAt,
    }
    setBlogPrompts((current) => [blogPost, ...(current ?? promptCatalog).filter((item) => item.id !== result.id)])
    setBlogStatus('connected')
    return result
  }
  const logout = () => {
    clearBloggerSession(); setBloggerConnected(false); setAdminAuthenticated(false)
    void fetch('/api/admin-auth', { method: 'DELETE' }).catch(() => undefined)
  }
  useEffect(() => {
    // The home page does not need license state to paint; store routes still read it immediately.
    if (window.location.pathname === '/') return whenIdle(() => { void loadCustomerSession() })
    void loadCustomerSession()
  }, [])

  // 20-minute inactivity auto-logout:
  // Keeps session active for 20 minutes; if the session is not active for 20 minutes, logs out the user.
  useEffect(() => {
    const INACTIVITY_TIMEOUT_MS = 20 * 60 * 1000 // 20 minutes
    const ACTIVITY_KEY = 'imgmojo:last_activity_time'

    const recordActivity = () => {
      try {
        window.sessionStorage.setItem(ACTIVITY_KEY, String(Date.now()))
      } catch {
        // Fallback for restricted storage
      }
    }

    recordActivity()

    let throttleTimer: number | null = null
    const onUserAction = () => {
      if (throttleTimer) return
      throttleTimer = window.setTimeout(() => {
        recordActivity()
        throttleTimer = null
      }, 1000)
    }

    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click']
    events.forEach((evt) => {
      window.addEventListener(evt, onUserAction, { passive: true })
    })

    const checkInactivity = () => {
      const stored = window.sessionStorage.getItem(ACTIVITY_KEY)
      const lastActive = stored ? parseInt(stored, 10) : Date.now()
      if (Date.now() - lastActive >= INACTIVITY_TIMEOUT_MS) {
        logout()
        void signOut()
        try {
          window.sessionStorage.removeItem(ACTIVITY_KEY)
        } catch {
          // Ignore storage error
        }
      }
    }

    const intervalId = window.setInterval(checkInactivity, 10000)

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkInactivity()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      events.forEach((evt) => {
        window.removeEventListener(evt, onUserAction)
      })
      if (throttleTimer) window.clearTimeout(throttleTimer)
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [adminAuthenticated, bloggerConnected])
  const adminAllowed = adminAuthenticated
  const screenRecorderPage = pages.find((tool) => tool.id === 'screen-recorder')
  const certificateGeneratorEnabled = pages.some((tool) => tool.id === 'certificate-generator')
  const resumeBuilderEnabled = pages.some((tool) => tool.id === 'resume-builder')
  return <PromptsContext.Provider value={prompts}><Routes><Route path="/" element={<HomePage prompts={prompts} blogStatus={blogStatus} menuSections={menuSections} adminLoggedIn={adminAuthenticated} />} /><Route path="/prompts" element={<SeoHubRoute kind="prompts" prompts={prompts} adminLoggedIn={adminAuthenticated} />} /><Route path="/ai-prompts" element={<Navigate to="/prompts" replace />} /><Route path="/dynamic-prompts" element={<SeoHubRoute kind="dynamic-prompts" prompts={prompts} adminLoggedIn={adminAuthenticated} />} /><Route path="/dynamic-prompt" element={<Navigate to="/dynamic-prompts" replace />} /><Route path="/political-templates" element={<SeoHubRoute kind="political-templates" prompts={prompts} adminLoggedIn={adminAuthenticated} />} /><Route path="/events" element={<EventsPosterPage menuSections={menuSections} prompts={prompts} header={<Header onMenu={() => {}} adminLoggedIn={adminAuthenticated} prompts={prompts} />} footer={<SiteFooter />} />} /><Route path="/ai-blogs" element={<AiBlogsPage prompts={prompts} blogStatus={blogStatus} header={<Header onMenu={() => {}} adminLoggedIn={adminAuthenticated} prompts={prompts} />} footer={<SiteFooter />} />} /><Route path="/ai-blog" element={<Navigate to="/ai-blogs" replace />} /><Route path="/trending-blogs" element={<TrendingBlogsPage prompts={prompts} blogStatus={blogStatus} header={<Header onMenu={() => {}} adminLoggedIn={adminAuthenticated} prompts={prompts} />} footer={<SiteFooter />} />} /><Route path="/TrendingBlogs" element={<Navigate to="/trending-blogs" replace />} /><Route path="/trending-blog" element={<Navigate to="/trending-blogs" replace />} /><Route path="/all-tools" element={<AllToolsPage header={<Header onMenu={() => {}} adminLoggedIn={adminAuthenticated} prompts={prompts} />} footer={<SiteFooter />} />} /><Route path="/AllTools" element={<Navigate to="/all-tools" replace />} /><Route path="/tools" element={<Navigate to="/all-tools" replace />} /><Route path="/generate-poster-for-events" element={<Navigate to="/events" replace />} /><Route path="/free-political-templates" element={<Navigate to="/political-templates" replace />} /><Route path="/create-political-templates-free" element={<Navigate to="/political-templates" replace />} /><Route path="/Globalsearch" element={<GlobalSearchPage prompts={prompts} blogStatus={blogStatus} adminLoggedIn={adminAuthenticated} />} /><Route path="/globalsearch" element={<GlobalSearchPage prompts={prompts} blogStatus={blogStatus} adminLoggedIn={adminAuthenticated} />} /><Route path="/store" element={<StorePage />} />{pages.map((tool) => <Route key={tool.id} path={tool.path} element={<ToolPage tool={tool} prompts={prompts} />} />)}{screenRecorderPage && <Route path="/screen-recorder" element={<ToolPage tool={screenRecorderPage} prompts={prompts} />} />}{screenRecorderPage && <Route path="/recorder" element={<ToolPage tool={screenRecorderPage} prompts={prompts} />} />}{certificateGeneratorEnabled && <Route path="/certificate" element={<Navigate to="/certificate-generator" replace />} />}{resumeBuilderEnabled && <Route path="/resume" element={<Navigate to="/resume-builder" replace />} />}<Route path="/blur-video/editor" element={<Navigate to="/blur-video" replace />} /><Route path="/checkout/:productId" element={<CheckoutPage />} /><Route path="/prompt/:slug" element={<PromptPage prompts={prompts} blogStatus={blogStatus} />} /><Route path="/account" element={<AccountPage />} /><Route path="/login" element={<LoginPage onAdminLogin={() => { setAdminAuthenticated(true); setAdminAuthReady(true) }} />} /><Route path="/admin/upload-pdf" element={<AdminGate authReady={adminAuthReady} allowed={adminAllowed} bloggerConnected={bloggerConnected} onConnectBlogger={handleConnectBlogger} onDisconnectBlogger={handleDisconnectBlogger} bloggerConnecting={bloggerConnecting} bloggerError={bloggerError} prompts={prompts} blogStatus={blogStatus} onPublish={publishToBlogger} onLogout={logout} menuSections={menuSections} onChangeMenus={setMenuSections} />} /><Route path="/admin/*" element={<AdminGate authReady={adminAuthReady} allowed={adminAllowed} bloggerConnected={bloggerConnected} onConnectBlogger={handleConnectBlogger} onDisconnectBlogger={handleDisconnectBlogger} bloggerConnecting={bloggerConnecting} bloggerError={bloggerError} prompts={prompts} blogStatus={blogStatus} onPublish={publishToBlogger} onLogout={logout} menuSections={menuSections} onChangeMenus={setMenuSections} />} /><Route path="/about" element={<InfoRoute kind="about" />} /><Route path="/privacy" element={<InfoRoute kind="privacy" />} /><Route path="/privacy-policy" element={<InfoRoute kind="privacy" />} /><Route path="/disclaimer" element={<InfoRoute kind="disclaimer" />} /><Route path="/terms" element={<InfoRoute kind="terms" />} /><Route path="/terms-conditions" element={<InfoRoute kind="terms" />} /><Route path="/contact" element={<InfoRoute kind="contact" />} /><Route path="/support" element={<div className="detail-shell"><SeoHead pageKey="support" /><Header onMenu={() => {}} adminLoggedIn={adminAuthenticated} prompts={prompts} /><SupportMe /><SiteFooter /></div>} /><Route path="/support-me" element={<Navigate to="/support" replace />} /><Route path="/report-bug" element={<InfoRoute kind="report-bug" />} /><Route path="/feature-request" element={<InfoRoute kind="feature-request" />} /><Route path="*" element={<HomePage prompts={prompts} blogStatus={blogStatus} menuSections={menuSections} adminLoggedIn={adminAuthenticated} />} /></Routes><SocialFollowPopup /><TeleprompterRouteSync /></PromptsContext.Provider>
}

