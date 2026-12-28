import { Mail } from 'lucide-react'
import { appConfig } from '../config/app.config'

export type InfoKind = 'about' | 'privacy' | 'disclaimer' | 'terms' | 'contact' | 'report-bug' | 'feature-request'

interface InfoSection {
  heading?: string
  paragraphs?: string[]
  bullets?: string[]
}

interface InfoContent {
  title: string
  sections: InfoSection[]
  cta?: { label: string; subject: string }
}

const content: Record<InfoKind, InfoContent> = {
  about: {
    title: 'About Us',
    sections: [
      {
        paragraphs: [
          'Welcome to ImgMojo (https://www.imgmojo.com/), an AI Prompt Library for Customizable Poster Templates & Viral Prompts.',
          'Choose your template, customize it with your own details, and generate stunning images or videos using the customized prompt in ChatGPT, Google Gemini, Google Flow, Claude, and Midjourney.',
        ],
      },
      {
        heading: 'What You Will Find on ImgMojo',
        paragraphs: [
          'Every template pairs a real example output image with a customizable, copy-ready prompt across popular categories:',
        ],
        bullets: [
          'Political Poster Templates: Customizable birthday, rally, leadership, and festival greeting prompts with party flag, emblem, name, and slogan fields.',
          'Festival Greeting Posters: Diwali, Chhath Puja, Kartik Purnima, Tulsi Pujan Diwas, Holi, Navratri, Durga Puja, Christmas & New Year, Independence Day, and Republic Day.',
          'Daily Viral AI Prompts: Trending portraits, Indian bridal collages, cinematic photography, and viral social media edits.',
          'AI Video Creation Prompts: Copy-ready prompts designed for Google Flow and short-form generative video tools.',
        ],
      },
      {
        heading: 'Our Commitment',
        paragraphs: ['We are committed to:'],
        bullets: [
          'Pairing every AI prompt template with a clear real example output preview.',
          'Making templates easy to customize with your own name, greeting, aspect ratio, and theme.',
          'Keeping the prompt library free to browse with zero sign-up barriers.',
          'Maintaining transparent policies and respecting user privacy.',
        ],
      },
    ],
    cta: { label: 'Contact ImgMojo', subject: 'Hello ImgMojo' },
  },
  privacy: {
    title: 'Privacy Policy – ImgMojo',
    sections: [
      {
        paragraphs: [
          'Last Updated: December 28, 2026',
          'ImgMojo ("we", "our", or "the app") respects your privacy. This Privacy Policy explains what information we process, how we use it, and how it is handled when you use our website and mobile application.',
          'ImgMojo is an AI Prompt Generation and Free Online Tools Platform designed to help users create customized AI prompts and access useful creative features. By using ImgMojo, you agree to the practices described in this Privacy Policy.',
        ],
      },
    ],
    cta: { label: 'Email imgmojo@gmail.com', subject: 'Privacy Policy Inquiry' },
  },
  disclaimer: {
    title: 'Disclaimer',
    sections: [
      {
        paragraphs: [
          'All customizable poster templates, viral AI prompts, example images, and guides on ImgMojo are shared for general informational, educational, and creative purposes only.',
        ],
      },
    ],
    cta: { label: 'Email imgmojo@gmail.com', subject: 'Disclaimer Inquiry' },
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Using ImgMojo',
        paragraphs: [
          'ImgMojo is an AI Prompt Library for Customizable Poster Templates & Viral Prompts. You may freely copy and customize prompts for personal or commercial creative projects, and you remain responsible for having rights to any photos or likenesses you use in third-party AI platforms.',
        ],
      },
      {
        heading: 'Acceptable use',
        bullets: [
          'Do not use ImgMojo content for unlawful purposes or to infringe anyone’s rights',
          'Do not attempt to disrupt, overload, scrape in bulk, or abuse the site or its APIs',
          'Do not misrepresent AI outputs as endorsed by ImgMojo',
        ],
      },
      {
        heading: 'No warranty',
        paragraphs: [
          'The service is provided “as is” without warranties of any kind. AI-generated outputs naturally vary across runs and third-party AI platforms.',
        ],
      },
    ],
  },
  contact: {
    title: 'Contact Us',
    sections: [
      {
        heading: "We'd Love to Hear From You!",
        paragraphs: [
          'Thank you for visiting ImgMojo—an AI Prompt Library for Customizable Poster Templates & Viral Prompts.',
          'Whether you want to request a new poster template, suggest a festival or regional prompt style, report an issue, or discuss a collaboration, we are here to help.',
        ],
      },
      {
        heading: 'Get in Touch',
        paragraphs: [
          'Email: imgmojo@gmail.com',
          'We aim to review incoming messages and respond within 24 to 48 hours during business days.',
        ],
      },
    ],
    cta: { label: 'Email imgmojo@gmail.com', subject: 'Contact ImgMojo' },
  },
  'report-bug': {
    title: 'Report an Issue',
    sections: [
      {
        paragraphs: ['Found a broken prompt template, link, or page on ImgMojo? Tell us what happened and we will fix it.'],
      },
      {
        heading: 'What helps us most',
        bullets: [
          'The prompt page URL or template name where the issue occurred',
          'What you expected to happen, and what happened instead',
          'Your browser and device, plus a screenshot if possible',
        ],
      },
    ],
    cta: { label: 'Report an issue', subject: 'Issue report' },
  },
  'feature-request': {
    title: 'Request a Prompt or Template',
    sections: [
      {
        paragraphs: ['Looking for a specific festival theme, political poster layout, regional language greeting, or viral AI prompt? Tell us what you would like added to ImgMojo.'],
      },
      {
        heading: 'What helps us most',
        bullets: [
          'The occasion, festival, or poster style you want',
          'Which AI platform you plan to generate with (ChatGPT, Gemini, Google Flow, Midjourney, etc.)',
          'Any custom fields (name, slogan, flag, aspect ratio) you would like included',
        ],
      },
    ],
    cta: { label: 'Request a prompt template', subject: 'Prompt template request' },
  },
}

export function InfoPage({ kind }: { kind: InfoKind }) {
  const page = content[kind]
  const email = appConfig.supportEmail
  const instagram = appConfig.community.instagramUsername
  return (
    <main className="info-page">
      <h1>{page.title}</h1>
      {page.sections.map((section, index) => (
        <section key={index}>
          {section.heading && <h2>{section.heading}</h2>}
          {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
          {section.bullets && <ul>{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
        </section>
      ))}
      {kind === 'contact' && instagram && (
        <p>Prefer social? Message us on <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">Instagram (@{instagram})</a>.</p>
      )}
      {page.cta && email && (
        <a className="info-cta" href={`mailto:${email}?subject=${encodeURIComponent(page.cta.subject)}`}>
          <Mail size={15} />{page.cta.label}
        </a>
      )}
    </main>
  )
}
