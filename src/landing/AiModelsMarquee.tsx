import type { ReactNode } from 'react'
import './AiModelsMarquee.css'

interface AiModelItem {
  id: string
  name: string
  url: string
  className: string
  icon: ReactNode
}

const AI_MODELS: AiModelItem[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    url: 'https://chat.deepseek.com/',
    className: 'ai-pill-deepseek',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4.5 14.5c1.8 3.2 5.4 4.8 9.2 4 3.4-.7 5.8-3.3 6.3-6.6.2-1.4-.4-2.8-1.5-3.4-.9-.5-1.9-.1-2.4.7-.6-2.2-2.6-3.7-5-3.7-3.1 0-5.6 2.3-6 5.2-.9-.5-2-.4-2.6.4-.7.9-.3 2.3 2 3.4Z"
          fill="#4D6BFE"
        />
        <circle cx="14.5" cy="11.2" r="1.15" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    url: 'https://chat.mistral.ai/',
    className: 'ai-pill-mistral',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="5" width="3.2" height="3" fill="#FFD026" />
        <rect x="16.8" y="5" width="3.2" height="3" fill="#FFD026" />
        <rect x="4" y="8" width="6.4" height="3" fill="#FFAF00" />
        <rect x="13.6" y="8" width="6.4" height="3" fill="#FFAF00" />
        <rect x="4" y="11" width="16" height="3" fill="#FF8205" />
        <rect x="4" y="14" width="3.2" height="3" fill="#FA500F" />
        <rect x="10.4" y="14" width="3.2" height="3" fill="#FA500F" />
        <rect x="16.8" y="14" width="3.2" height="3" fill="#FA500F" />
        <rect x="2.5" y="17" width="6.2" height="2.6" fill="#E10500" />
        <rect x="15.3" y="17" width="6.2" height="2.6" fill="#E10500" />
      </svg>
    ),
  },
  {
    id: 'llama',
    name: 'Llama',
    url: 'https://www.meta.ai/',
    className: 'ai-pill-llama',
    icon: (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4.2 14.3c0-3.2 2-6.3 4.3-6.3 1.7 0 2.8 1.3 3.5 2.7.8-1.4 1.9-2.7 3.5-2.7 2.4 0 4.3 3.1 4.3 6.3 0 1.9-1.1 3.2-2.7 3.2-1.6 0-2.7-1.1-4.1-3.4l-1-1.7-1 1.7c-1.4 2.3-2.5 3.4-4.1 3.4-1.6 0-2.7-1.3-2.7-3.2Z"
          stroke="#0064E0"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    url: 'https://www.perplexity.ai/',
    className: 'ai-pill-perplexity',
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3v18M6.5 5.5 12 10l5.5-4.5M6.5 5.5V11H12m5.5-5.5V11H12M5 11h14v7.5H5V11Zm7 0-5 7.5m5-7.5 5 7.5"
          stroke="#20B2AA"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    id: 'midjourney',
    name: 'Midjourney',
    url: 'https://www.midjourney.com/',
    className: 'ai-pill-midjourney',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6.5 6.5c3.5 1.8 5.2 5.2 5.2 9.2H6.2c1.1-3.1 1.2-6.1.3-9.2Zm5.7 1.3c3 1.7 4.7 4.6 5.3 7.9h-4.4c.1-2.8-.2-5.4-.9-7.9Z"
          stroke="#18181b"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M4.5 17.6c1.5 0 2 .9 3.5.9s2-.9 3.5-.9 2 .9 3.5.9 2-.9 3.5-.9"
          stroke="#18181b"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'gemini',
    name: 'Gemini',
    url: 'https://gemini.google.com/app',
    className: 'ai-pill-gemini',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="imGeminiGrad" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EA4335" />
            <stop offset="35%" stopColor="#FBBC04" />
            <stop offset="68%" stopColor="#34A853" />
            <stop offset="100%" stopColor="#4285F4" />
          </linearGradient>
        </defs>
        <path
          d="M12 2.5c.8 5.1 4.4 8.7 9.5 9.5-5.1.8-8.7 4.4-9.5 9.5-.8-5.1-4.4-8.7-9.5-9.5 5.1-.8 8.7-4.4 9.5-9.5Z"
          fill="url(#imGeminiGrad)"
        />
      </svg>
    ),
  },
  {
    id: 'claude',
    name: 'Claude',
    url: 'https://claude.ai/new',
    className: 'ai-pill-claude',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.2v17.6M3.2 12h17.6M5.8 5.8l12.4 12.4M18.2 5.8 5.8 18.2M8.4 3.9l7.2 16.2M20.1 8.4 3.9 15.6"
          stroke="#D97757"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    url: 'https://chatgpt.com/',
    className: 'ai-pill-chatgpt',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="3.4" stroke="#10A37F" strokeWidth="1.8" />
        <path
          d="M12 3.8a4.2 4.2 0 0 1 4.1 3.3M19.1 7.9a4.2 4.2 0 0 1-.8 5.2M19.1 16.1a4.2 4.2 0 0 1-5 1.9M12 20.2a4.2 4.2 0 0 1-4.1-3.3M4.9 16.1a4.2 4.2 0 0 1 .8-5.2M4.9 7.9a4.2 4.2 0 0 1 5-1.9"
          stroke="#10A37F"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'flow',
    name: 'Google Flow',
    url: 'https://labs.google/fx/tools/flow',
    className: 'ai-pill-flow',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 15.5c2.2-4.8 5-7 8-7s4.5 2.5 8 1.5M4 11.5c2.5-3 5.2-4.5 8.5-4.5 2.6 0 4.8 1.2 7.5.5M5 18.5c2.4-2.3 4.8-3.5 7.5-3.5 2.7 0 4.6 1 6.5.5"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'copilot',
    name: 'Copilot',
    url: 'https://copilot.microsoft.com/',
    className: 'ai-pill-copilot',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4.5" y="6" width="6.8" height="12" rx="3.4" fill="#3B82F6" />
        <rect x="12.7" y="6" width="6.8" height="12" rx="3.4" fill="#8B5CF6" />
        <circle cx="8" cy="11.8" r="1.4" fill="#ffffff" />
        <circle cx="16" cy="11.8" r="1.4" fill="#ffffff" />
      </svg>
    ),
  },
  {
    id: 'grok',
    name: 'Grok',
    url: 'https://grok.com/',
    className: 'ai-pill-grok',
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="7.5" stroke="#111827" strokeWidth="2.1" />
        <path d="M5.5 18.5 18.5 5.5" stroke="#111827" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'firefly',
    name: 'Adobe Firefly',
    url: 'https://firefly.adobe.com/',
    className: 'ai-pill-firefly',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 4 14.3 9.7 20 12l-5.7 2.3L12 20l-2.3-5.7L4 12l5.7-2.3L12 4Z"
          fill="#E11D48"
        />
      </svg>
    ),
  },
]

function MarqueePillRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="ai-marquee-group" aria-hidden={hidden || undefined}>
      {AI_MODELS.map((model) => (
        <a
          key={`${model.id}-${hidden ? 'dup' : 'main'}`}
          href={model.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={hidden ? -1 : undefined}
          className={`ai-model-pill ${model.className}`}
          title={`Use ImgMojo prompts in ${model.name}`}
        >
          <span className="ai-model-icon-circle">{model.icon}</span>
          <span>{model.name}</span>
        </a>
      ))}
    </div>
  )
}

export function AiModelsMarquee() {
  return (
    <section
      className="ai-marquee-section"
      aria-label="Supported AI models for ImgMojo prompts"
    >
      <p className="ai-marquee-caption">
        Optimised for the AI models you already use
      </p>
      <div className="ai-marquee-viewport">
        <div className="ai-marquee-track">
          <MarqueePillRow />
          <MarqueePillRow hidden />
        </div>
      </div>
    </section>
  )
}
