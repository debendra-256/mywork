import React, { useEffect, useState } from 'react'
import { Clock, Cookie, Globe, ImageOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import './PrivacyPolicy.css'

const TOC_ITEMS = [
  { id: 'pp-sec-1', num: '01', label: 'Who We Are' },
  { id: 'pp-sec-2', num: '02', label: 'Your Photos & Prompts' },
  { id: 'pp-sec-3', num: '03', label: 'Information We Collect' },
  { id: 'pp-sec-4', num: '04', label: 'Cookies & Local Preferences' },
  { id: 'pp-sec-5', num: '05', label: 'Analytics' },
  { id: 'pp-sec-6', num: '06', label: 'Google AdSense & Advertising' },
  { id: 'pp-sec-7', num: '07', label: 'External Websites & AI Platforms' },
  { id: 'pp-sec-8', num: '08', label: 'Your Choices & Rights' },
  { id: 'pp-sec-9', num: '09', label: "Children's Privacy" },
  { id: 'pp-sec-10', num: '10', label: 'Changes & Contact' },
]

export default function PrivacyPolicy() {
  const [activeId, setActiveId] = useState('pp-sec-1')

  useEffect(() => {
    const onScroll = () => {
      const offset = 150
      let current = TOC_ITEMS[0].id
      for (const item of TOC_ITEMS) {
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
    <main className="pp-page">
      <header className="pp-hero">
        <div className="pp-hero-inner">
          <div className="pp-hero-top">
            <span className="pp-kicker">
              <ShieldCheck size={14} /> PRIVACY POLICY
            </span>
            <span className="pp-updated-pill">
              <Clock size={13} /> Last Updated: December 9, 2026
            </span>
          </div>

          <h1>Privacy Policy</h1>

          <div className="pp-hero-intro">
            <p>
              Welcome to <strong>ImgMojo</strong> (
              <a href="https://www.imgmojo.com/">https://www.imgmojo.com/</a>), an AI Prompt
              Library for Customizable Poster Templates &amp; Viral Prompts. Your privacy matters
              to us, and this page explains in plain terms what information is collected when you
              choose a template, customize your prompt, and browse our library, how it is used, and
              the choices available to you.
            </p>
            <div className="pp-hero-ack">
              By visiting or using ImgMojo, you agree to the practices described in this Privacy Policy.
            </div>
          </div>

          <div className="pp-trust-strip">
            <div className="pp-trust-pill">
              <span className="pp-trust-pill-icon">
                <ImageOff size={18} />
              </span>
              <div>
                <strong>No Photo Uploads Here</strong>
                <span>We never collect your personal photos</span>
              </div>
            </div>
            <div className="pp-trust-pill">
              <span className="pp-trust-pill-icon">
                <Lock size={18} />
              </span>
              <div>
                <strong>No Sign-Up Needed</strong>
                <span>Copy prompts freely without an account</span>
              </div>
            </div>
            <div className="pp-trust-pill">
              <span className="pp-trust-pill-icon">
                <ShieldCheck size={18} />
              </span>
              <div>
                <strong>No Selling of Data</strong>
                <span>We never sell personal information</span>
              </div>
            </div>
            <div className="pp-trust-pill">
              <span className="pp-trust-pill-icon">
                <Cookie size={18} />
              </span>
              <div>
                <strong>Cookie Controls</strong>
                <span>Manage ad &amp; browser preferences anytime</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="pp-layout">
        <aside className="pp-toc" aria-label="Privacy Policy Sections">
          <p className="pp-toc-title">On This Page ({TOC_ITEMS.length} Sections)</p>
          <ul className="pp-toc-list">
            {TOC_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`pp-toc-link ${activeId === item.id ? 'is-active' : ''}`}
                  onClick={() => scrollToSection(item.id)}
                >
                  <span className="pp-toc-num">{item.num}</span>
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="pp-content">
          <section className="pp-card" id="pp-sec-1">
            <div className="pp-card-head">
              <span className="pp-sec-badge">01</span>
              <h2>1. Who We Are</h2>
            </div>
            <p>
              ImgMojo is an independent AI Prompt Library for Customizable Poster Templates &amp;
              Viral Prompts. Choose your template, customize it with your own details, and generate
              images or videos using the customized prompt on popular AI platforms such as ChatGPT,
              Google Gemini, and other creative generators.
            </p>
            <div className="pp-meta-row">
              <span className="pp-meta-chip">
                <Globe size={15} /> Website:{' '}
                <a href="https://www.imgmojo.com/">https://www.imgmojo.com/</a>
              </span>
              <span className="pp-meta-chip">
                <Mail size={15} /> Email:{' '}
                <a href="mailto:imgmojo@gmail.com">imgmojo@gmail.com</a>
              </span>
            </div>
          </section>

          <section className="pp-card" id="pp-sec-2">
            <div className="pp-card-head">
              <span className="pp-sec-badge">02</span>
              <h2>2. Your Photos &amp; Prompt Usage</h2>
            </div>
            <p>
              When you browse ImgMojo, you copy prompt text or view example posters. You do{' '}
              <strong>not</strong> upload your personal portraits or images to ImgMojo servers to
              generate AI art.
            </p>
            <p>
              Whenever you paste a prompt and attach your own photo inside a third-party AI service
              (such as ChatGPT or Google Gemini), that image is uploaded directly to that external
              provider under their own privacy policy. ImgMojo cannot view, access, or store photos
              you submit to external AI platforms.
            </p>
            <p>
              If you preview a photo inside a browser-side poster layout, the image stays locally in
              your browser memory and is never sent to our servers.
            </p>
          </section>

          <section className="pp-card" id="pp-sec-3">
            <div className="pp-card-head">
              <span className="pp-sec-badge">03</span>
              <h2>3. Information We Collect</h2>
            </div>
            <div className="pp-subgrid">
              <div className="pp-subcard">
                <h3>3.1 Information You Voluntarily Provide</h3>
                <p>
                  You can browse and copy prompts without creating an account. If you choose to
                  email us or submit a message through our contact page, we receive the details you
                  share—typically your name, email address, and message content—solely to reply to
                  your request.
                </p>
              </div>
              <div className="pp-subcard">
                <h3>3.2 Automatically Collected Usage Data</h3>
                <p>
                  Like most websites, our hosting infrastructure and analytics providers may record
                  standard technical data such as IP address, browser type, device category,
                  operating system, referring URL, pages viewed, and timestamps. We use this
                  information in aggregate to keep the site fast, secure, and reliable.
                </p>
              </div>
              <div className="pp-subcard">
                <h3>3.3 On-Device Site Interactions</h3>
                <p>
                  Non-identifiable preferences—such as your saved prompts list, display theme, or
                  simple prompt interaction counts—may be stored locally in your browser so the site
                  remembers your choices between visits.
                </p>
              </div>
            </div>
          </section>

          <section className="pp-card" id="pp-sec-4">
            <div className="pp-card-head">
              <span className="pp-sec-badge">04</span>
              <h2>4. Cookies &amp; Similar Technologies</h2>
            </div>
            <p>
              ImgMojo and our third-party partners may use cookies and similar browser technologies
              to remember preferences, understand which prompt categories readers find helpful,
              guard against abuse, and display relevant advertisements.
            </p>
            <p>
              You can block, clear, or restrict cookies at any time through your browser settings.
              Note that disabling cookies may affect certain site preferences or how ads appear.
            </p>
          </section>

          <section className="pp-card" id="pp-sec-5">
            <div className="pp-card-head">
              <span className="pp-sec-badge">05</span>
              <h2>5. Analytics</h2>
            </div>
            <p>
              We may use web analytics and search performance services—such as Google Analytics and
              Google Search Console—to understand overall visitor traffic, popular prompt pages,
              and loading performance. These reports help us decide which new poster and video
              prompt styles to publish next.
            </p>
          </section>

          <section className="pp-card" id="pp-sec-6">
            <div className="pp-card-head">
              <span className="pp-sec-badge">06</span>
              <h2>6. Google AdSense &amp; Third-Party Advertising</h2>
            </div>
            <p>
              To keep ImgMojo free to browse, we may display advertisements served by third-party
              vendors, including Google AdSense.
            </p>
            <p>
              Google and its advertising partners may use cookies (including advertising cookies) to
              serve ads based on your prior visits to ImgMojo or other websites on the internet.
              Depending on your region and consent settings, you may see personalized or
              non-personalized ads.
            </p>
            <ul className="pp-list pp-list-single">
              <li>
                Learn how Google uses information from partner sites:{' '}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  https://policies.google.com/technologies/partner-sites
                </a>
              </li>
              <li>
                Manage or opt out of personalized Google ads:{' '}
                <a
                  href="https://adssettings.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  https://adssettings.google.com/
                </a>
              </li>
            </ul>
            <div className="pp-callout">
              <ShieldCheck size={18} />
              <span>We never sell your personal information to third parties.</span>
            </div>
          </section>

          <section className="pp-card" id="pp-sec-7">
            <div className="pp-card-head">
              <span className="pp-sec-badge">07</span>
              <h2>7. External Websites &amp; Third-Party AI Platforms</h2>
            </div>
            <p>
              ImgMojo includes links to external services such as ChatGPT, Google Gemini, social
              media channels, and other third-party sites. Once you leave ImgMojo, we do not control
              the content or privacy practices of those websites. We encourage you to read the
              privacy policy of any external platform before uploading photos or personal data.
            </p>
          </section>

          <section className="pp-card" id="pp-sec-8">
            <div className="pp-card-head">
              <span className="pp-sec-badge">08</span>
              <h2>8. Your Choices &amp; Privacy Rights</h2>
            </div>
            <p>Depending on where you live, you have the right to:</p>
            <ul className="pp-list pp-list-single">
              <li>Manage or disable cookies directly from your browser settings.</li>
              <li>Opt out of personalized advertising through Google Ad Settings.</li>
              <li>Clear locally saved prompts and preferences from your browser storage.</li>
              <li>
                Request access to or deletion of any email correspondence or contact form messages
                you have sent us by writing to{' '}
                <a href="mailto:imgmojo@gmail.com">imgmojo@gmail.com</a>.
              </li>
            </ul>
          </section>

          <section className="pp-card" id="pp-sec-9">
            <div className="pp-card-head">
              <span className="pp-sec-badge">09</span>
              <h2>9. Children&apos;s Privacy</h2>
            </div>
            <p>
              ImgMojo is intended for a general audience and is not directed to children under the
              age of 13. We do not knowingly collect personal information from children. If you
              believe a child has shared personal details with us via email or a contact form,
              please contact us and we will promptly remove that information.
            </p>
          </section>

          <section className="pp-card" id="pp-sec-10">
            <div className="pp-card-head">
              <span className="pp-sec-badge">10</span>
              <h2>10. Changes to This Policy &amp; Contact Us</h2>
            </div>
            <p>
              We may revise this Privacy Policy occasionally to reflect updates to our website,
              advertising setup, or legal obligations. When changes are made, the &ldquo;Last
              Updated&rdquo; date at the top of this page will be updated.
            </p>
            <p>
              Questions about this Privacy Policy? Reach out anytime at{' '}
              <a href="mailto:imgmojo@gmail.com">imgmojo@gmail.com</a>.
            </p>
          </section>

          <div className="pp-end-banner">
            <strong>End of Privacy Policy</strong>
            <span>ImgMojo – AI Prompt Library for Customizable Poster Templates &amp; Viral Prompts</span>
          </div>
        </div>
      </div>
    </main>
  )
}
