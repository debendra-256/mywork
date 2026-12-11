import { useState } from 'react'
import {
  ShieldCheck,
  Lock,
  Zap,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react'

const HOME_FAQS = [
  {
    q: 'How do ImgMojo dynamic prompts work?',
    a: 'ImgMojo is a free AI Prompt Library and Dynamic Prompt Customizer built around three steps: Choose your Template from real example previews, Customize live dynamic prompt variables (name, designation, greeting, slogan, aspect ratio, party flag, emblem), and Generate your image or video in ChatGPT, Google Gemini, Google Flow, Claude, or Midjourney.',
  },
  {
    q: 'Can I create political templates free on ImgMojo?',
    a: 'Yes. You can create political templates free for leader birthdays, rallies, national days, and Indian festivals—complete with selectable party flags, emblems, poster sizes, and zero sign-up.',
  },
  {
    q: 'Which AI platforms work with ImgMojo prompts?',
    a: 'ImgMojo prompts and dynamic prompts are written in clean, adaptable natural language for ChatGPT, Google Gemini, Google Flow, Claude, Microsoft Copilot, Perplexity, Midjourney, and other text-to-image or text-to-video AI generators.',
  },
  {
    q: 'Do I upload my personal photos to ImgMojo servers?',
    a: 'No. ImgMojo only helps you choose and customize the dynamic prompt text. When you are ready to generate your poster or portrait, you upload your reference photo directly inside the AI generator of your choice.',
  },
  {
    q: 'Can I customize names, slogans, sizes, and party flags?',
    a: 'Yes. Supported dynamic prompts and political templates include interactive fields for poster size (4:5, 9:16, 1:1), person name, designation, greeting headline, slogan, dress color, party flag, and emblem so your copied prompt is tailored before you run it.',
  },
]

export function LandingEditorial() {
  const [openFaq, setOpenFaq] = useState<number>(0)

  return (
    <section className="landing-editorial" aria-label="About ImgMojo AI Prompt Library">
      <div className="landing-editorial-hero">
        <span className="landing-editorial-badge">
          <ShieldCheck size={14} />
          <span>AI Prompt Library</span>
        </span>
        <h2>Choose Your Template. Customize It. Generate With AI.</h2>
        <p>
          ImgMojo is an AI Prompt Library for Customizable Poster Templates &amp; Viral Prompts.
          Every post pairs a real example output with interactive prompt customization so you can
          create festival greetings, political posters, birthday wishes, bridal portraits, and AI
          videos in seconds.
        </p>
      </div>

      <div className="landing-features-grid">
        <article className="landing-feature-card">
          <div className="landing-feature-icon">
            <CheckCircle2 size={22} />
          </div>
          <h3>Real Example Previews</h3>
          <p>
            Every prompt is shown alongside the example image it produced, so you can pick the exact
            layout, lighting, and framing you want before copying.
          </p>
        </article>

        <article className="landing-feature-card">
          <div className="landing-feature-icon">
            <SlidersHorizontal size={22} />
          </div>
          <h3>Interactive Prompt Customizer</h3>
          <p>
            Swap in your own name, designation, greeting line, aspect ratio, dress color, party flag,
            or emblem directly on the prompt page.
          </p>
        </article>

        <article className="landing-feature-card">
          <div className="landing-feature-icon">
            <Zap size={22} />
          </div>
          <h3>Ready for Any AI Generator</h3>
          <p>
            One-click copy and launch links for ChatGPT, Google Gemini, Google Flow, Claude,
            Microsoft Copilot, Perplexity, and Midjourney.
          </p>
        </article>

        <article className="landing-feature-card">
          <div className="landing-feature-icon">
            <Lock size={22} />
          </div>
          <h3>Free &amp; Zero Sign-Up</h3>
          <p>
            Browse, customize, and copy prompts freely without creating an account or uploading
            personal portraits to ImgMojo servers.
          </p>
        </article>
      </div>

      <div className="landing-steps-section">
        <div className="landing-steps-header">
          <h3>How ImgMojo Works</h3>
          <p>Create customized AI posters and visuals in three simple steps.</p>
        </div>
        <div className="landing-steps-grid">
          <div className="landing-step-item">
            <div className="landing-step-num">1</div>
            <h4>Choose Your Template</h4>
            <p>Browse Daily Viral Prompts or Free Poster Templates by their real example images.</p>
          </div>
          <div className="landing-step-item">
            <div className="landing-step-num">2</div>
            <h4>Customize It</h4>
            <p>Fill in names, slogans, greetings, poster size, or flag/emblem options directly on the page.</p>
          </div>
          <div className="landing-step-item">
            <div className="landing-step-num">3</div>
            <h4>Generate With AI</h4>
            <p>Copy your customized prompt into ChatGPT, Google Gemini, or any AI generator to create your image.</p>
          </div>
        </div>
      </div>

      <div className="landing-faq-section">
        <h3>Frequently Asked Questions</h3>
        <div className="landing-faq-list">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div className={`landing-faq-item ${isOpen ? 'is-open' : ''}`} key={item.q}>
                <button
                  type="button"
                  className="landing-faq-question"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={18} />
                </button>
                {isOpen && <p className="landing-faq-answer">{item.a}</p>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
