import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Mail, Sparkles } from 'lucide-react'
import './AboutUs.css'

const commitments = [
  'Pairing every AI poster and video prompt with a clear example preview.',
  'Writing clean, adaptable prompt wording you can customize with your own photo and text.',
  'Organizing festival, political, birthday, and social templates so you can find a style fast.',
  'Keeping the library free to browse with transparent policies and zero sign-up barriers.',
]

export default function AboutUs() {
  return (
    <main className="simple-page">
      <div className="simple-container">
        {/* PROMPT SHOWCASE CARD (INSPIRED BY QUICK-START FORMAT) */}
        <section className="about-quickstart-box" aria-label="How ImgMojo works">
          <h1 className="about-quickstart-title">
            ImgMojo – Free AI Prompts, Dynamic Prompts &amp; Political Poster Templates
          </h1>
          <p className="about-quickstart-intro">
            ImgMojo is a free AI Prompt Library and Dynamic Prompt Customizer for ChatGPT, Gemini,
            and Midjourney. Every prompt is shown with its real example poster or portrait, and
            includes interactive dynamic fields so you can create political templates free, design
            festival greetings, and customize wording without starting from a blank screen.
          </p>

          <div className="about-steps-row">
            <div className="about-step-card">
              <h3>1. Pick a post</h3>
              <p>Open one that matches the poster or video look you want.</p>
            </div>
            <div className="about-step-card">
              <h3>2. Copy the prompt</h3>
              <p>Each prompt sits right under its own example image.</p>
            </div>
            <div className="about-step-card">
              <h3>3. Use your own photo</h3>
              <p>Change the details in the prompt to suit you. Results differ slightly every time.</p>
            </div>
          </div>

          <div className="about-browse-row">
            <strong>Browse:</strong>{' '}
            <Link to="/prompts">Free AI Prompts</Link>
            <span> &middot; </span>
            <Link to="/dynamic-prompts">Dynamic Prompts</Link>
            <span> &middot; </span>
            <Link to="/political-templates">Free Political Templates</Link>
            <span> &middot; </span>
            <Link to="/Globalsearch?q=video">Video Prompts</Link>
            <span> &middot; </span>
            <Link to="/Globalsearch?q=festival">Festival Prompts</Link>
            <span> &middot; </span>
            <Link to="/Globalsearch?q=birthday">Birthday Prompts</Link>
          </div>

          <p className="about-editorial-line">
            Maintained by the ImgMojo creative team. Read our{' '}
            <Link to="/disclaimer">Disclaimer</Link> and{' '}
            <Link to="/privacy">Privacy Policy</Link> to see how posts are shared and used.
          </p>
        </section>

        {/* WHAT WE SHARE */}
        <section className="simple-section">
          <h2>What You Will Find on ImgMojo</h2>
          <p>
            ImgMojo started with a straightforward idea: most people know the kind of festival
            greeting, campaign banner, birthday poster, or short video visual they want, yet writing
            a prompt from scratch takes a lot of trial and error.
          </p>
          <p>
            Instead of guessing lighting, framing, typography placement, and mood every time, you
            can browse real examples on ImgMojo, copy the exact wording, swap in your own name or
            portrait, and generate a fresh result in ChatGPT, Gemini, or your preferred AI platform.
          </p>
        </section>

        {/* OUR COMMITMENT */}
        <section className="simple-section">
          <h2>How We Curate Posts</h2>
          <ul className="simple-list">
            {commitments.map((item, idx) => (
              <li key={idx}>
                <CheckCircle2 size={18} className="simple-check-icon" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* GET IN TOUCH */}
        <section className="simple-section">
          <h2>Get in Touch</h2>
          <p>
            Looking for a specific festival theme, regional poster style, or video prompt idea?
            Send us a note anytime—we read every request and add popular styles regularly.
          </p>
          <div className="simple-actions">
            <Link to="/contact" className="simple-btn">
              <Mail size={16} /> Contact Us <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        <section className="simple-footer-card">
          <h2>
            <Sparkles size={18} style={{ verticalAlign: '-2px', marginRight: '6px' }} />
            Thank you for visiting ImgMojo
          </h2>
          <p>Fresh AI poster creation prompts, AI video creation prompts, and free templates—ready when you need them.</p>
        </section>
      </div>
    </main>
  )
}
