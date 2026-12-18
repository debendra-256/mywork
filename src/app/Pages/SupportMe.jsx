import React from 'react'
import { ExternalLink, Globe, QrCode } from 'lucide-react'
import { appConfig } from '../../config/app.config'
import './SupportMe.css'

const BUY_ME_A_COFFEE_URL =
  appConfig.community.buyMeACoffeeUrl || 'https://buymeacoffee.com/imgmojo'

function BuyMeACoffeeCupIcon({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 4v2.2" />
      <path d="M10.5 4v2.2" />
      <path d="M14 4v2.2" />
      <path d="M4.5 9.5h12.2v5.8a4.2 4.2 0 0 1-4.2 4.2H8.7a4.2 4.2 0 0 1-4.2-4.2V9.5z" />
      <path d="M16.7 10.5h1.5a2.6 2.6 0 0 1 0 5.2h-1.5" />
    </svg>
  )
}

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

        {/* Right Card: Support Imgmojo — Buy Me a Coffee + PhonePe QR Scanner in one page */}
        <section className="support-card support-options-card" aria-labelledby="support-qr-heading">
          <div className="support-options-header">
            <h1 id="support-qr-heading" className="support-qr-title">
              Support Imgmojo
            </h1>
            <p className="support-qr-subtitle">
              Choose your preferred way to support our free AI prompts and creative tools.
            </p>
          </div>

          <div className="support-methods-grid">
            {/* Option 1: Buy Me a Coffee */}
            <div className="support-method-panel support-bmc-panel">
              <div className="support-method-badge support-method-badge--bmc">
                <Globe size={13} aria-hidden="true" />
                <span>Global Support</span>
              </div>

              <div className="support-bmc-body">
                <div className="support-bmc-emblem" aria-hidden="true">
                  <BuyMeACoffeeCupIcon size={30} />
                </div>

                <h2 className="support-method-title">Buy Me a Coffee</h2>

                <p className="support-method-desc">
                  Support ImgMojo from anywhere using Card, Apple Pay, Google Pay, or PayPal.
                </p>

                <div className="support-bmc-pills" aria-label="Supported payment methods">
                  <span>Cards</span>
                  <span>Apple Pay</span>
                  <span>Google Pay</span>
                  <span>PayPal</span>
                </div>
              </div>

              <div className="support-bmc-actions">
                <a
                  href={BUY_ME_A_COFFEE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="support-bmc-cta"
                  aria-label="Buy Me a Coffee for ImgMojo (opens in a new tab)"
                >
                  <BuyMeACoffeeCupIcon size={19} />
                  <span>Buy Me a Coffee</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </a>
                <a
                  href={BUY_ME_A_COFFEE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="support-bmc-url"
                >
                  buymeacoffee.com/imgmojo
                </a>
              </div>
            </div>

            {/* Option 2: PhonePe UPI QR Scanner */}
            <div className="support-method-panel support-upi-panel">
              <div className="support-method-badge support-method-badge--upi">
                <QrCode size={13} aria-hidden="true" />
                <span>India · UPI Scanner</span>
              </div>

              <div className="support-scanner-wrap">
                <img
                  src="/images/phonepe-support-qr.jpg"
                  alt="PhonePe QR Code Scanner – Scan and Pay to Support ImgMojo"
                  className="support-scanner-img"
                  decoding="async"
                />
              </div>

              <p className="support-scanner-note">
                Scan &amp; pay with PhonePe or any UPI app
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
