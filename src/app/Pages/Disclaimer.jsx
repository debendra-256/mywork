import React from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Clock, Globe, Mail, ShieldCheck } from 'lucide-react'
import './PrivacyPolicy.css'

export default function Disclaimer() {
  return (
    <main className="pp-page">
      <header className="pp-hero">
        <div className="pp-hero-inner">
          <div className="pp-hero-top">
            <span className="pp-kicker">
              <AlertTriangle size={14} /> DISCLAIMER
            </span>
            <span className="pp-updated-pill">
              <Clock size={13} /> Last Updated: December 9, 2026
            </span>
          </div>

          <h1>Disclaimer</h1>

          <div className="pp-hero-intro">
            <p>
              All customizable poster templates, viral AI prompts, example images, and guides
              published on <strong>ImgMojo</strong> (
              <a href="https://www.imgmojo.com/">https://www.imgmojo.com/</a>), an AI Prompt
              Library for Customizable Poster Templates &amp; Viral Prompts, are shared in good
              faith for general informational, educational, and creative purposes only.
            </p>
          </div>
        </div>
      </header>

      <div className="pp-layout" style={{ gridTemplateColumns: 'minmax(0, 1fr)', maxWidth: '880px' }}>
        <div className="pp-content">
          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">01</span>
              <h2>1. General Information Only</h2>
            </div>
            <p>
              The content published on ImgMojo is intended to inspire and assist with creative
              poster and video prompt writing. Nothing on this website should be treated as legal,
              professional, technical, or commercial advice. Any action you take based on material
              found on ImgMojo is strictly at your own discretion.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">02</span>
              <h2>2. AI-Generated Results &amp; Variable Outputs</h2>
            </div>
            <p>
              AI image and video generators produce variable results by nature. Even when you copy
              an exact prompt word for word, the final output can differ depending on the AI model
              version, platform updates, lighting in your reference photo, aspect ratio, or random
              generation seed.
            </p>
            <p>
              Sample images shown on ImgMojo illustrate what a prompt can create—they are examples,
              not a guarantee that every run will produce an identical result.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">03</span>
              <h2>3. User Responsibility &amp; Content Compliance</h2>
            </div>
            <p>
              You are solely responsible for any photos you upload to third-party AI platforms and
              for the posters, videos, or graphics you generate and share. Before publishing or
              distributing an output, please ensure that:
            </p>
            <ul className="pp-list pp-list-single">
              <li>You own or have clear permission to use any person&apos;s photo or likeness.</li>
              <li>Your final design respects applicable copyright, trademark, and local laws.</li>
              <li>
                Your usage follows the content policies and terms of the external AI service you
                choose to run the prompt on.
              </li>
            </ul>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">04</span>
              <h2>4. Trademark &amp; Non-Affiliation Notice</h2>
            </div>
            <p>
              ImgMojo is an independent website and is <strong>not affiliated with, endorsed by, or
              sponsored by</strong> OpenAI (ChatGPT), Google (Gemini), Meta, Canva, ByteDance, or
              any other third-party AI platform or brand mentioned on this site.
            </p>
            <p>
              All product names, logos, and registered trademarks belong to their respective owners
              and are referenced strictly for identification and compatibility purposes.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">05</span>
              <h2>5. External Links &amp; Third-Party Services</h2>
            </div>
            <p>
              Pages on ImgMojo may contain links to third-party websites or external platforms.
              While we aim to link only to helpful and reputable destinations, we have no control
              over the availability, accuracy, or policies of external sites and assume no
              responsibility for them.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">06</span>
              <h2>6. Advertising &amp; Sponsored Content</h2>
            </div>
            <p>
              ImgMojo may display third-party advertisements (such as Google AdSense) to support
              hosting and ongoing updates. Advertisements are automated and separate from our
              editorial prompt selection; their appearance does not represent an endorsement of any
              advertised product or service.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">07</span>
              <h2>7. Errors, Updates &amp; Contact</h2>
            </div>
            <p>
              We work to keep every prompt, example, and guide accurate and up to date, but we make
              no warranty of completeness or continuous availability. This Disclaimer may be updated
              at any time without prior notice.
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
              <span className="pp-meta-chip">
                <ShieldCheck size={15} /> <Link to="/privacy">Read Privacy Policy</Link>
              </span>
            </div>
          </section>

          <div className="pp-end-banner">
            <strong>End of Disclaimer</strong>
            <span>ImgMojo – AI Prompt Library for Customizable Poster Templates &amp; Viral Prompts</span>
          </div>
        </div>
      </div>
    </main>
  )
}
