import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './Disclaimer.css'

const SECTIONS = [
  { id: 'general-information', label: 'General information only' },
  { id: 'ai-output-can-be-wrong', label: 'AI output can be wrong' },
  { id: 'not-professional-advice', label: 'Not professional advice' },
  { id: 'example-pictures-and-results', label: 'Example pictures and results' },
  { id: 'photos-of-real-people', label: 'Photos of real people' },
  { id: 'advertising-and-affiliate-links', label: 'Advertising and affiliate links' },
  { id: 'names-of-ai-tools-and-brands', label: 'Names of AI tools and brands' },
  { id: 'links-to-other-websites', label: 'Links to other websites' },
  { id: 'questions', label: 'Questions' },
]

export default function Disclaimer() {
  const [activeId, setActiveId] = useState(SECTIONS[0].id)

  useEffect(() => {
    const onScroll = () => {
      const offset = 150
      let current = SECTIONS[0].id
      for (const item of SECTIONS) {
        const el = document.getElementById(item.id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= offset) {
            current = item.id
          }
        }
      }
      setActiveId(current)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollToSection = (id) => {
    setActiveId(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <main className="legal-page">
      <div className="legal-shell">
        <nav className="legal-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Disclaimer</span>
        </nav>

        <header className="legal-header">
          <span className="legal-kicker">Legal</span>
          <h1>Disclaimer</h1>
          <p className="legal-updated">
            Last updated <time dateTime="2026-12-11">11 December 2026</time>
          </p>
        </header>

        <div className="legal-grid">
          <aside className="legal-rail" aria-label="Disclaimer navigation">
            <div className="legal-rail-group">
              <h2>On this page</h2>
              <ul className="legal-rail-list">
                {SECTIONS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`legal-rail-link ${activeId === item.id ? 'is-active' : ''}`}
                      onClick={() => scrollToSection(item.id)}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="legal-rail-group">
              <h2>More</h2>
              <ul className="legal-rail-list">
                <li>
                  <Link className="legal-rail-link" to="/privacy">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link className="legal-rail-link" to="/terms">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link className="legal-rail-link" to="/about">
                    About ImgMojo
                  </Link>
                </li>
                <li>
                  <Link className="legal-rail-link" to="/contact">
                    Contact ImgMojo
                  </Link>
                </li>
              </ul>
            </div>
          </aside>

          <article className="legal-article">
            <section className="legal-section" id="general-information">
              <h2>General information only</h2>
              <p>
                ImgMojo publishes AI prompts, dynamic prompts, free poster and political templates,
                free tools, and guides for general information and creative use. We try to keep
                everything accurate and up to date, but we make no promise that any prompt,
                template, guide, or tool is complete, error-free, or right for your specific
                situation.
              </p>
            </section>

            <section className="legal-section" id="ai-output-can-be-wrong">
              <h2>AI output can be wrong</h2>
              <p>
                The prompts and dynamic prompts on ImgMojo are instructions for AI tools made by
                other companies. What those tools write, draw, design, or generate is produced by
                them—not by us—and it can contain spelling mistakes (especially in regional
                scripts), distorted faces, invented details, out-of-date information, or bias.
                Always review your final poster, image, or text carefully before you rely on it,
                print it, publish it, or share it.
              </p>
            </section>

            <section className="legal-section" id="not-professional-advice">
              <h2>Not professional advice</h2>
              <p>
                Prompts, templates, resume tools, and guides covering careers, resumes, campaigns,
                business, finance, legal notices, or official documents are not professional or
                legal advice. For decisions that matter, consult a qualified professional and
                always follow the official rules of the organization or authority you are dealing
                with, such as an employer, election commission, university, or government office.
              </p>
            </section>

            <section className="legal-section" id="example-pictures-and-results">
              <h2>Example pictures and results</h2>
              <p>
                The example images, poster previews, and video clips shown on ImgMojo are
                AI-generated illustrations. They show the style and layout a prompt aims for, not a
                guaranteed output. They are not photographs of real events or endorsements of any
                person or organization. Your own results depend on the AI tool, its model version,
                your dynamic prompt settings, and the photo or text you supply, so every generation
                will vary.
              </p>
            </section>

            <section className="legal-section" id="photos-of-real-people">
              <h2>Photos of real people</h2>
              <p>
                ImgMojo does not host or store your personal photos for AI generation—you upload
                reference photos directly into your chosen AI platform. Only upload photos you own
                or have clear permission to use, and never use AI prompts or political templates to
                create deceptive, defamatory, or misleading pictures of real people or public
                figures. The content policies of the AI tool you use, along with applicable local
                and election laws where you live, apply to everything you create and distribute.
              </p>
            </section>

            <section className="legal-section" id="advertising-and-affiliate-links">
              <h2>Advertising and affiliate links</h2>
              <p>
                ImgMojo displays third-party advertisements from Google AdSense to help keep our
                prompts and templates free. We do not manually select individual ads and do not
                endorse the products or services shown in them. Some external links on ImgMojo may
                be affiliate links: if you make a purchase through them, we may earn a small
                commission at no extra cost to you. Ads and commissions never decide which prompts
                or templates we publish. See our <Link to="/privacy">Privacy Policy</Link> for
                details on how ads use cookies.
              </p>
            </section>

            <section className="legal-section" id="names-of-ai-tools-and-brands">
              <h2>Names of AI tools and brands</h2>
              <p>
                ImgMojo is an independent platform and is not affiliated with, endorsed by, or
                sponsored by OpenAI (ChatGPT), Google (Gemini, Google Flow), Anthropic (Claude),
                Midjourney, Meta, Microsoft, Canva, Adobe, or any political party, public figure,
                or organization referenced on the site. All product names, logos, party symbols,
                and trademarks belong to their respective owners and are used strictly for
                identification and user-directed template customization.
              </p>
            </section>

            <section className="legal-section" id="links-to-other-websites">
              <h2>Links to other websites</h2>
              <p>
                Pages and guides on ImgMojo link to external websites and AI generators for
                convenience or further reading. We do not control those third-party websites and
                are not responsible for their availability, content, terms, or privacy practices.
              </p>
            </section>

            <section className="legal-section" id="questions">
              <h2>Questions</h2>
              <p>
                The full usage rules are in our <Link to="/terms">Terms &amp; Conditions</Link>.
                If you spot something on ImgMojo that appears inaccurate, outdated, or harmful,
                please email{' '}
                <a href="mailto:imgmojo@gmail.com">imgmojo@gmail.com</a> with the page URL or
                reach out via our <Link to="/contact">Contact page</Link>.
              </p>
            </section>
          </article>
        </div>
      </div>
    </main>
  )
}
