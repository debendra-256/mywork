import React from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Image,
  Mail,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import './AboutUs.css'

const howItWorksSteps = [
  {
    number: '1',
    icon: <Image size={22} />,
    title: 'Pick a Post',
    description: 'Browse real example posters, portraits, and video styles to find the exact look you want.',
  },
  {
    number: '2',
    icon: <Copy size={22} />,
    title: 'Copy & Customize',
    description: 'Each prompt sits right beside its example preview with live dynamic fields you can edit in seconds.',
  },
  {
    number: '3',
    icon: <SlidersHorizontal size={22} />,
    title: 'Use Your Own Photo',
    description: 'Paste into ChatGPT, Gemini, or Midjourney with your own photo and wording for a fresh result.',
  },
]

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
        {/* PAGE HEADER (matches Contact Us normal page layout) */}
        <header className="simple-header">
          <h1>About Us</h1>
          <p className="simple-lead">
            ImgMojo – Free AI Prompts, Dynamic Prompts &amp; Political Poster Templates
          </p>
          <p>
            ImgMojo is a free AI Prompt Library and Dynamic Prompt Customizer for ChatGPT, Gemini,
            and Midjourney. Every prompt is shown with its real example poster or portrait, and
            includes interactive dynamic fields so you can create political templates free, design
            festival greetings, and customize wording without starting from a blank screen.
          </p>
        </header>

        {/* HOW IMGMOJO WORKS */}
        <section className="simple-section">
          <h2>How ImgMojo Works</h2>
          <p>
            Follow three simple steps to customize and generate AI posters, portraits, and creative visuals.
          </p>

          <div className="simple-grid">
            {howItWorksSteps.map((step) => (
              <div className="simple-card" key={step.number}>
                <div className="simple-card-icon">{step.icon}</div>
                <div className="simple-card-body">
                  <h3>{step.number}. {step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="simple-highlight-box simple-browse-box">
            <p className="simple-inline-links">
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
            </p>
            <p className="simple-inline-links" style={{ fontSize: '14px', color: '#64748b' }}>
              Maintained by the ImgMojo creative team. Read our{' '}
              <Link to="/disclaimer">Disclaimer</Link> and{' '}
              <Link to="/privacy">Privacy Policy</Link> to see how posts are shared and used.
            </p>
          </div>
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
          <div className="simple-highlight-box">
            <p>
              Looking for a specific festival theme, regional poster style, or video prompt idea?
              Send us a note anytime—we read every request and add popular styles regularly.
            </p>
            <div className="simple-actions">
              <Link to="/contact" className="simple-btn">
                <Mail size={16} /> Contact Us <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="simple-footer-card">
          <h2>
            <Sparkles size={18} />
            <span>Thank you for visiting ImgMojo</span>
          </h2>
          <p>Fresh AI poster creation prompts, AI video creation prompts, and free templates—ready when you need them.</p>
          <div className="simple-tagline">
            <strong>ImgMojo – Free AI Prompts, Dynamic Prompts &amp; Templates for Everyone.</strong>
          </div>
        </section>
      </div>
    </main>
  )
}
