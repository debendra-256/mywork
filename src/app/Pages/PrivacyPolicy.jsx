import React from 'react'
import { ShieldCheck } from 'lucide-react'
import './AboutUs.css'

export default function PrivacyPolicy() {
  return (
    <main className="simple-page">
      <div className="simple-container">
        {/* PAGE HEADER */}
        <header className="simple-header">
          <h1>Privacy Policy &ndash; ImgMojo</h1>
          <div className="simple-last-updated">Last Updated: December 28, 2026</div>
          <p className="simple-lead" style={{ marginBottom: '12px' }}>
            ImgMojo (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;the app&rdquo;) respects your
            privacy. This Privacy Policy explains what information we process, how we use it, and
            how it is handled when you use our website and mobile application.
          </p>
          <p style={{ marginBottom: '12px' }}>
            ImgMojo is an AI Prompt Generation and Free Online Tools Platform designed to help users
            create customized AI prompts and access useful creative features.
          </p>
          <p>
            Our services and available features may differ between the website and mobile
            application. Not all features available on the website are necessarily available in the
            mobile application.
          </p>
          <p className="simple-quote">
            By using ImgMojo, you agree to the practices described in this Privacy Policy.
          </p>
        </header>

        {/* 1. INFORMATION WE COLLECT */}
        <section className="simple-section">
          <h2>1. Information We Collect</h2>
          <p>
            We believe in respecting user privacy and minimizing the information we collect.
          </p>
          <p>Depending on the features you use, the following information may be processed:</p>
          <ul className="simple-bullet-list">
            <li>
              <strong>User-Provided Information:</strong> When generating AI prompts, you may enter
              details such as names, designations, locations, occasions, clothing preferences,
              themes, and other creative requirements.
            </li>
            <li>
              <strong>Photos and Videos:</strong> Certain image editing, photo processing, video
              editing, and media-related features may require you to select or upload photographs or
              videos. These files are used only to perform the operation requested by you.
            </li>
            <li>
              <strong>Prompt Generation:</strong> Information entered into our AI prompt-generation
              features is used to generate the requested text prompt. We do not intentionally store
              these input details or maintain a personal history of the information you enter.
            </li>
            <li>
              <strong>Technical Information:</strong> We may process limited technical information,
              such as device type, browser information, operating system, app version, IP address,
              and basic usage information, to maintain security, troubleshoot issues, and improve
              our services.
            </li>
            <li>
              <strong>Advertising Information:</strong> If advertisements are displayed, advertising
              partners may collect information such as device identifiers, advertising IDs, and ad
              interaction data to deliver and measure advertisements, subject to applicable privacy
              requirements and user consent.
            </li>
          </ul>
        </section>

        {/* 2. HOW IMGMOJO WORKS */}
        <section className="simple-section">
          <h2>2. How ImgMojo Works</h2>
          <p>
            ImgMojo is an <strong>AI Prompt Generation and Free Online Tools Platform</strong>, not
            an AI image-generation service.
          </p>
          <p>Our platform provides two main types of services:</p>

          <h3 className="simple-subhead">A. AI Prompt Generation</h3>
          <p>
            ImgMojo helps users create customized prompts for AI-generated photographs, posters,
            greetings, and other creative content.
          </p>
          <p>The process is simple:</p>
          <ol className="simple-bullet-list">
            <li>Select a creative category.</li>
            <li>Enter the required details and customize your preferences.</li>
            <li>ImgMojo generates a personalized text prompt based on your input.</li>
            <li>Copy the generated prompt.</li>
            <li>Open an external AI platform such as ChatGPT or Google Gemini.</li>
            <li>
              Upload your own reference photograph directly to that AI platform, paste the copied
              prompt, and generate your desired image or poster.
            </li>
          </ol>
          <div className="simple-highlight-box" style={{ marginBottom: '22px' }}>
            <p>
              <strong>Important:</strong> ImgMojo generates text prompts only. Actual AI photographs
              and posters are created using external AI platforms selected by you.
            </p>
          </div>

          <h3 className="simple-subhead">B. Free Online Tools</h3>
          <p>
            In addition to AI prompt generation, ImgMojo provides a variety of free online tools and
            creative utilities designed to help users perform everyday digital tasks.
          </p>
          <p>
            These features may include image processing, photo editing, video processing, content
            creation, text customization, media utilities, and other creative activities.
          </p>
          <p>
            Some features may require users to select or upload photographs, videos, or other media
            files to perform the requested operation.
          </p>
          <p>
            Such files are processed only to provide the functionality requested by the user.
            ImgMojo does not intentionally save or permanently store uploaded photographs or videos.
          </p>
          <p>
            Depending on the feature, processing may take place directly on your device or through
            the technical services required to operate that functionality.
          </p>
          <div className="simple-highlight-box">
            <p>
              <strong>Feature Availability:</strong> The tools and services available on the ImgMojo
              website may differ from those available in the mobile application. Not all website
              features are necessarily available in the mobile application.
            </p>
          </div>
        </section>

        {/* 3. THIRD-PARTY AI PLATFORMS */}
        <section className="simple-section">
          <h2>3. Third-Party AI Platforms</h2>
          <p>
            ImgMojo does not directly generate AI photographs or posters through its
            prompt-generation features.
          </p>
          <p>
            Users can take the prompts generated by ImgMojo and use them with external AI platforms,
            including:
          </p>
          <ul className="simple-bullet-list">
            <li>ChatGPT by OpenAI</li>
            <li>Google Gemini by Google</li>
            <li>Other compatible AI image-generation platforms</li>
          </ul>
          <p>
            When you copy a prompt and upload your reference photograph to an external AI platform,
            that platform processes your information according to its own privacy policy and terms
            of service.
          </p>
          <p>
            ImgMojo does not control how these external platforms process, retain, or use your
            photographs, prompts, or other information.
          </p>
          <p>
            We encourage users to review the privacy policies of these platforms before uploading
            personal photographs or other information.
          </p>
        </section>

        {/* 4. DATA STORAGE AND RETENTION */}
        <section className="simple-section">
          <h2>4. Data Storage and Retention</h2>
          <p>We aim to minimize the collection and retention of user information.</p>
          <ul className="simple-bullet-list">
            <li>
              We do not intentionally store the text details entered into our prompt-generation
              features.
            </li>
            <li>We do not collect personal photographs for AI prompt generation.</li>
            <li>
              Photos and videos submitted to supported editing and processing features are used to
              perform the requested operation.
            </li>
            <li>We do not intentionally save or permanently store uploaded photographs or videos.</li>
            <li>
              We do not maintain a personal gallery of images or videos processed through ImgMojo.
            </li>
            <li>
              We do not receive or store images generated independently through external AI
              platforms.
            </li>
            <li>We do not sell users&apos; personal information.</li>
          </ul>
          <p>
            Some limited technical information may be processed or retained where necessary for
            security, website operations, analytics, advertising, and legal compliance.
          </p>
          <p>
            Please note that temporary processing, caching, or technical handling of media files may
            occur while providing certain features.
          </p>
        </section>

        {/* 5. THIRD-PARTY SERVICES AND ADVERTISING */}
        <section className="simple-section">
          <h2>5. Third-Party Services and Advertising</h2>
          <p>
            ImgMojo may use third-party service providers to operate, maintain, and improve its
            website and mobile application.
          </p>
          <p>These services may include:</p>
          <ul className="simple-bullet-list">
            <li>
              <strong>Hosting Services:</strong> Used to host and maintain our website and
              application.
            </li>
            <li>
              <strong>Analytics Services:</strong> Used to understand general usage patterns,
              identify technical issues, and improve user experience.
            </li>
            <li>
              <strong>Advertising Networks:</strong> We may display advertisements through services
              such as Google AdSense or other advertising partners.
            </li>
            <li>
              <strong>Technical Service Providers:</strong> We may use third-party services to
              support application functionality, media processing, security, and performance.
            </li>
          </ul>
          <p>
            These providers may process certain technical information or content when necessary to
            provide their services, according to their respective privacy policies and applicable
            data protection requirements.
          </p>
        </section>

        {/* 6. YOUR PRIVACY CHOICES */}
        <section className="simple-section">
          <h2>6. Your Privacy Choices</h2>
          <p>
            You have control over the information you provide and the services you choose to use.
          </p>
          <ul className="simple-bullet-list">
            <li>
              You can use AI prompt-generation features without uploading personal photographs to
              ImgMojo.
            </li>
            <li>You can decide what information to enter when generating a prompt.</li>
            <li>You can choose whether to copy and use a generated prompt.</li>
            <li>You independently select which external AI platform to use.</li>
            <li>
              You control whether and which photographs you upload to external AI platforms.
            </li>
            <li>
              You can choose whether to upload photographs or videos to supported editing features.
            </li>
            <li>You can manage applicable device permissions through your device settings.</li>
            <li>
              You can manage advertising preferences through available device or advertising
              settings.
            </li>
          </ul>
          <p>You may stop using ImgMojo at any time.</p>
        </section>

        {/* 7. CHILDREN'S PRIVACY */}
        <section className="simple-section">
          <h2>7. Children&apos;s Privacy</h2>
          <p>ImgMojo is not specifically directed at children under the age of 13.</p>
          <p>
            We do not knowingly collect personal information from children under 13 without
            appropriate authorization where required by law.
          </p>
          <p>
            If you believe that a child has provided personal information to us, please contact us
            so that we can review the situation and take appropriate action.
          </p>
        </section>

        {/* 8. SECURITY */}
        <section className="simple-section">
          <h2>8. Security</h2>
          <p>
            We take reasonable technical and organizational measures to protect our website, mobile
            application, and the limited information processed through our services.
          </p>
          <p>
            However, no internet transmission or electronic storage method can be guaranteed to be
            completely secure.
          </p>
          <p>
            Users should avoid entering sensitive or confidential information into prompt-generation
            features or third-party services unless necessary.
          </p>
        </section>

        {/* 9. THIRD-PARTY LINKS AND SERVICES */}
        <section className="simple-section">
          <h2>9. Third-Party Links and Services</h2>
          <p>
            ImgMojo may contain links to external websites, AI platforms, advertising services, and
            other third-party tools.
          </p>
          <p>
            We are not responsible for the privacy practices, content, security, or data-handling
            policies of external websites and services.
          </p>
          <p>
            Users are encouraged to review the applicable privacy policies and terms of service
            before using third-party platforms.
          </p>
        </section>

        {/* 10. CHANGES TO THIS PRIVACY POLICY */}
        <section className="simple-section">
          <h2>10. Changes to This Privacy Policy</h2>
          <p>
            We may update this Privacy Policy from time to time to reflect changes in our
            application, services, technology, or applicable legal requirements.
          </p>
          <p>
            Any updates will be published on this page with a revised &ldquo;Last Updated&rdquo;
            date.
          </p>
          <p>
            We encourage users to review this policy periodically to stay informed about how their
            information is handled.
          </p>
        </section>

        {/* 11. CONTACT US */}
        <section className="simple-section">
          <h2>11. Contact Us</h2>
          <p>
            If you have questions, concerns, or requests regarding this Privacy Policy or our
            privacy practices, please contact us:
          </p>
          <div className="simple-highlight-box">
            <p>
              <strong>App Name:</strong> ImgMojo &ndash; AI Posters &amp; Creative Studio
            </p>
            <p>
              <strong>Website:</strong>{' '}
              <a href="https://www.imgmojo.com">https://www.imgmojo.com</a>
            </p>
            <p>
              <strong>Email:</strong> <a href="mailto:imgmojo@gmail.com">imgmojo@gmail.com</a>
            </p>
            <p style={{ marginTop: '12px', color: '#475569' }}>
              We will review your request and respond within a reasonable timeframe.
            </p>
          </div>
        </section>

        <section className="simple-footer-card">
          <h2>
            <ShieldCheck size={18} />
            <span>End of Privacy Policy</span>
          </h2>
          <p>ImgMojo &ndash; AI Prompt Generation and Free Online Tools Platform</p>
          <div className="simple-tagline">
            <strong>ImgMojo &ndash; AI Posters &amp; Creative Studio</strong>
          </div>
        </section>
      </div>
    </main>
  )
}
