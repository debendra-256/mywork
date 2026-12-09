import React from 'react'
import { Link } from 'react-router-dom'
import { Clock, FileText, Globe, Mail, ShieldCheck } from 'lucide-react'
import './PrivacyPolicy.css'

export default function TermsConditions() {
  return (
    <main className="pp-page">
      <header className="pp-hero">
        <div className="pp-hero-inner">
          <div className="pp-hero-top">
            <span className="pp-kicker">
              <FileText size={14} /> TERMS &amp; CONDITIONS
            </span>
            <span className="pp-updated-pill">
              <Clock size={13} /> Last Updated: December 9, 2026
            </span>
          </div>

          <h1>Terms &amp; Conditions</h1>

          <div className="pp-hero-intro">
            <p>
              Welcome to <strong>ImgMojo</strong> (
              <a href="https://www.imgmojo.com/">https://www.imgmojo.com/</a>), an AI Prompt
              Library for Customizable Poster Templates &amp; Viral Prompts. These Terms &amp;
              Conditions explain the rules for browsing our website, customizing prompt templates,
              and using the prompts and guides shared here.
            </p>
            <div className="pp-hero-ack">
              By accessing or using ImgMojo, you agree to follow these Terms &amp; Conditions. If
              you do not agree with any part of them, please discontinue use of the site.
            </div>
          </div>
        </div>
      </header>

      <div className="pp-layout" style={{ gridTemplateColumns: 'minmax(0, 1fr)', maxWidth: '880px' }}>
        <div className="pp-content">
          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">01</span>
              <h2>1. About ImgMojo</h2>
            </div>
            <p>
              ImgMojo is an independent AI Prompt Library for Customizable Poster Templates &amp;
              Viral Prompts. Choose your template, customize it with your own details, and generate
              images or videos using the customized prompt on popular AI platforms such as ChatGPT,
              Google Gemini, and other creative generators.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">02</span>
              <h2>2. Free Use of Prompts &amp; Restrictions</h2>
            </div>
            <p>
              <strong>What you are welcome to do:</strong> You may freely copy, customize, and use
              the prompt text published on ImgMojo to generate images, posters, and videos for
              personal, social media, educational, or commercial creative projects.
            </p>
            <p>
              <strong>What is not permitted:</strong>
            </p>
            <ul className="pp-list pp-list-single">
              <li>
                Bulk scraping, automated harvesting, or mirroring large sections of ImgMojo&apos;s
                prompt library without written permission.
              </li>
              <li>
                Packaging and reselling our prompt collection or website articles as-is as a
                competing directory or paid bundle.
              </li>
              <li>
                Attempting to disrupt, overload, or bypass security controls on the website.
              </li>
            </ul>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">03</span>
              <h2>3. User Responsibilities &amp; Acceptable Use</h2>
            </div>
            <p>When using prompts or templates from ImgMojo, you agree that you will:</p>
            <ul className="pp-list pp-list-single">
              <li>Only upload photos to AI platforms that you own or have clear consent to use.</li>
              <li>
                Avoid creating unlawful, defamatory, deceptive, harassing, hateful, or
                non-consensual imagery or videos.
              </li>
              <li>
                Follow the content guidelines and terms of service of every third-party AI platform
                where you run a prompt.
              </li>
            </ul>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">04</span>
              <h2>4. Third-Party Platforms &amp; Non-Affiliation</h2>
            </div>
            <p>
              ImgMojo is not affiliated with, sponsored by, or endorsed by OpenAI (ChatGPT), Google
              (Gemini), Meta, Canva, or other external AI services mentioned on our pages. Those
              platforms may change their features, pricing, or availability at any time without
              notice to us.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">05</span>
              <h2>5. No Guarantee of Results (&ldquo;As-Is&rdquo; Service)</h2>
            </div>
            <p>
              AI outputs naturally vary from run to run. ImgMojo is provided on an &ldquo;as is&rdquo;
              and &ldquo;as available&rdquo; basis without warranties of any kind. We cannot
              guarantee that any prompt will produce an exact match to a sample image or remain
              compatible with future changes in third-party AI models.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">06</span>
              <h2>6. Intellectual Property</h2>
            </div>
            <p>
              The ImgMojo brand name, logo, page layout, editorial guides, and original prompt
              write-ups belong to ImgMojo unless stated otherwise. You retain rights to the final
              creative work you generate, subject to the terms of the AI generator you use and
              applicable law.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">07</span>
              <h2>7. Limitation of Liability</h2>
            </div>
            <p>
              To the fullest extent permitted by applicable law, ImgMojo and its team shall not be
              liable for any direct, indirect, incidental, or consequential loss or damage arising
              from your use of the website, reliance on any prompt or guide, or outputs generated on
              third-party AI platforms.
            </p>
          </section>

          <section className="pp-card">
            <div className="pp-card-head">
              <span className="pp-sec-badge">08</span>
              <h2>8. Changes to Terms &amp; Governing Law</h2>
            </div>
            <p>
              We may update these Terms &amp; Conditions from time to time as ImgMojo evolves.
              Continued use of the site after updates are posted means you accept the revised terms.
              These terms are governed by the applicable laws of India.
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
                <ShieldCheck size={15} /> <Link to="/disclaimer">Read Disclaimer</Link>
              </span>
            </div>
          </section>

          <div className="pp-end-banner">
            <strong>End of Terms &amp; Conditions</strong>
            <span>ImgMojo – AI Prompt Library for Customizable Poster Templates &amp; Viral Prompts</span>
          </div>
        </div>
      </div>
    </main>
  )
}
