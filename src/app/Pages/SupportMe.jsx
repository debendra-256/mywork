import React from 'react'
import './SupportMe.css'

export default function SupportMe() {
  return (
    <main className="support-page">
      <div className="support-container">
        {/* Left Card: About Imgmojo */}
        <section className="support-card support-about-card" aria-labelledby="support-about-heading">
          <h2 id="support-about-heading" className="support-about-title">
            About Imgmojo
          </h2>

          <div className="support-about-copy">
            <p>Welcome to ImgMojo! ☕🎨</p>

            <p>
              ImgMojo is built with a passion for creativity, AI-powered design, and making visual
              creation easier for everyone.
            </p>

            <p>
              Our goal is to help creators, designers, marketers, and AI enthusiasts turn their
              ideas into amazing visuals through creative AI prompts and innovative tools.
            </p>

            <p>
              We believe everyone should have the ability to bring their imagination to life
              without needing advanced design skills.
            </p>

            <p>Your support helps us:</p>

            <ul className="support-helps-list">
              <li>Improve and maintain ImgMojo.</li>
              <li>Develop new AI-powered creative tools.</li>
              <li>Create more high-quality prompts and templates.</li>
              <li>Cover hosting, development, and infrastructure costs.</li>
            </ul>
          </div>
        </section>

        {/* Right Card: Support Imgmojo with PhonePe QR Scanner */}
        <section className="support-card support-qr-card" aria-labelledby="support-qr-heading">
          <h1 id="support-qr-heading" className="support-qr-title">
            Support Imgmojo
          </h1>

          <div className="support-scanner-wrap">
            <img
              src="/images/phonepe-support-qr.jpg"
              alt="PhonePe QR Code Scanner – Scan and Pay to Support ImgMojo"
              className="support-scanner-img"
              decoding="async"
            />
          </div>
        </section>
      </div>
    </main>
  )
}
