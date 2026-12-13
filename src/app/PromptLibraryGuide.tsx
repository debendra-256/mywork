import type { ReactNode } from 'react'
import './PromptLibraryGuide.css'

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const PROMPT_LIBRARY_BLOG_CONTENT: Record<string, () => ReactNode> = {
  'world-tour-dynamic-travel-photography': () => (
    <article className="blog-content pu-guide">
      <header className="pu-head">
        <p className="pu-pill">Free guide · customize &amp; copy in seconds</p>
        <h1>How to Create Stunning AI Travel Photos with Your Own Picture Using ImgMojo</h1>
        <div className="pu-lede">
          <p>
            Have you ever wanted to see yourself standing in front of the Eiffel Tower, Burj Khalifa,
            or the beautiful beaches of the Maldives without actually travelling there?
          </p>
          <p>
            With AI image generation, you can turn an ordinary photograph into a stunning travel
            portrait in just a few steps.
          </p>
          <p>
            ImgMojo makes this easier with its{' '}
            <strong>World Tour – Dynamic Travel Photography Prompt</strong>. You can customize your
            outfit, sunglasses, and travel destination to create personalized AI travel
            photographs.
          </p>
          <p>
            In this guide, we will explain how to use this prompt and which AI tools you can use to
            generate your travel photos.
          </p>
        </div>
      </header>

      <section className="pu-section pu-prose">
        <h2>What Is the World Tour AI Travel Photography Prompt?</h2>
        <p>
          The World Tour Dynamic Travel Photography Prompt is a ready-to-use AI prompt that
          transforms your uploaded photograph into a realistic tourist portrait.
        </p>
        <p>It uses three customizable variables:</p>
        <ul>
          <li>
            <strong>Shirt Colour:</strong> Choose your preferred outfit colour.
          </li>
          <li>
            <strong>Googles / Sunglasses:</strong> Select your preferred sunglasses style.
          </li>
          <li>
            <strong>Travel Destination:</strong> Choose a famous landmark or tourist destination.
          </li>
        </ul>
        <p>
          You can create different travel photographs simply by changing these options without
          writing a new prompt every time.
        </p>
      </section>

      <section className="pu-band">
        <span className="pu-kicker">Step by Step</span>
        <h2>How to Use the World Tour Dynamic Prompt on ImgMojo</h2>
        <p className="pu-band-sub">Follow these simple steps to create your AI travel photograph.</p>

        <div className="pu-step-cards">
          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">1</span>
              <h3>Step 1: Open the ImgMojo Prompt</h3>
            </div>
            <p>
              Visit the{' '}
              <a href="https://www.imgmojo.com/prompt/world-tour-dynamic-travel-photography.html">
                World Tour – Dynamic Travel Photography Prompt
              </a>{' '}
              page on ImgMojo.
            </p>
            <p>Explore the prompt and its customization options before getting started.</p>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">2</span>
              <h3>Step 2: Customize the Dynamic Variables</h3>
            </div>
            <p>ImgMojo provides three customization options:</p>
            <ol>
              <li>
                <strong>Shirt Colour:</strong> Choose your preferred shirt colour, such as white,
                black, blue, pink, or red.
              </li>
              <li>
                <strong>Googles / Sunglasses:</strong> Select stylish black sunglasses, aviators,
                classic sunglasses, or another preferred style.
              </li>
              <li>
                <strong>Travel Destination:</strong> Select a famous destination such as Burj
                Khalifa, Eiffel Tower, Maldives, Switzerland, or the Taj Mahal.
              </li>
            </ol>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">3</span>
              <h3>Step 3: Copy Your Customized Prompt</h3>
            </div>
            <p>After selecting your preferred options:</p>
            <ol>
              <li>Review all the selected variables.</li>
              <li>Click the Copy Prompt button.</li>
              <li>Your customized AI prompt will be copied.</li>
              <li>Keep your original photograph ready for uploading to an AI image generator.</li>
            </ol>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">4</span>
              <h3>Step 4: Choose an AI Image Generation Tool</h3>
            </div>
            <p>You can use several AI tools to generate your travel photograph:</p>
            <ol>
              <li>
                <strong>ChatGPT:</strong> ChatGPT is a convenient option for beginners. Upload your
                photo, paste the customized prompt, and request image generation.{' '}
                <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
                  Visit ChatGPT
                </a>
              </li>
              <li>
                <strong>Google Gemini:</strong> Upload your photograph and use the prompt to
                generate or edit a realistic travel image.{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Visit Google Gemini
                </a>
              </li>
              <li>
                <strong>Midjourney:</strong> Midjourney is useful for artistic, cinematic, and
                premium-looking travel photography. Reference-image workflows may require
                additional settings.{' '}
                <a href="https://www.midjourney.com/" target="_blank" rel="noopener noreferrer">
                  Visit Midjourney
                </a>
              </li>
              <li>
                <strong>Google Flow:</strong> Google Flow is better suited to turning creative
                travel concepts into cinematic video scenes rather than generating a single travel
                photograph.{' '}
                <a href="https://labs.google/flow/" target="_blank" rel="noopener noreferrer">
                  Visit Google Flow
                </a>
              </li>
            </ol>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">5</span>
              <h3>Step 5: Generate Your AI Travel Photo</h3>
            </div>
            <p>For example, if you are using ChatGPT:</p>
            <ol>
              <li>Open ChatGPT.</li>
              <li>Upload your original photograph.</li>
              <li>Paste the copied ImgMojo prompt.</li>
              <li>Submit your request.</li>
              <li>Wait for the AI-generated travel photograph.</li>
            </ol>
            <p>
              The AI will attempt to preserve your facial identity while placing you in the selected
              destination.
            </p>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">6</span>
              <h3>Step 6: Download and Share Your Creation</h3>
            </div>
            <p>Once your image is ready:</p>
            <ul>
              <li>Download your generated photograph.</li>
              <li>Share it on Instagram, Facebook, or WhatsApp.</li>
              <li>Use it as your social media profile picture.</li>
              <li>Create a collection of AI travel photographs featuring different destinations.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pu-section">
        <h2>Popular Travel Destinations to Try</h2>
        <p className="pu-band-sub">
          Here are some destinations you can experiment with using the dynamic prompt.
        </p>
        <ol className="pu-card-grid">
          <li className="pu-mini-card">
            <span className="pu-item-n">1</span>
            <div className="pu-mini-body">
              <h3>Eiffel Tower, Paris</h3>
              <p>Create a beautiful Paris travel portrait.</p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">2</span>
            <div className="pu-mini-body">
              <h3>Burj Khalifa, Dubai</h3>
              <p>Generate a premium Dubai skyline photograph.</p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">3</span>
            <div className="pu-mini-body">
              <h3>Maldives</h3>
              <p>Create a tropical beach travel photograph.</p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">4</span>
            <div className="pu-mini-body">
              <h3>Switzerland</h3>
              <p>Explore beautiful mountain landscapes.</p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">5</span>
            <div className="pu-mini-body">
              <h3>Taj Mahal, India</h3>
              <p>Create a memorable photograph at India&apos;s famous monument.</p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">6</span>
            <div className="pu-mini-body">
              <h3>New York, USA</h3>
              <p>Generate a tourist portrait featuring the Statue of Liberty.</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="pu-section pu-prose">
        <h2>Tips for Getting Better AI Travel Photos</h2>
        <ul>
          <li>Always upload a clear, high-resolution reference photograph.</li>
          <li>Use a photograph with good facial visibility.</li>
          <li>Experiment with different shirt colours and sunglasses.</li>
          <li>Try multiple destinations to create different travel experiences.</li>
          <li>
            If the generated face does not look accurate, ask the AI to preserve the original
            facial features more closely.
          </li>
          <li>Generate multiple variations and choose your favourite result.</li>
        </ul>
      </section>

      <section className="pu-faq-split" aria-labelledby="wt-faq-h">
        <div className="pu-faq-intro">
          <span className="pu-kicker">FAQ</span>
          <h2 id="wt-faq-h">Frequently Asked Questions</h2>
        </div>
        <div className="pu-faq">
          <details open>
            <summary>1. Is the World Tour prompt free to use?</summary>
            <p>
              Yes, you can customize and copy the prompt on ImgMojo for free. AI image generation
              availability and usage limits depend on the AI platform.
            </p>
          </details>
          <details>
            <summary>2. Do I need any photo editing experience?</summary>
            <p>No. You only need a photograph and an AI image generation tool.</p>
          </details>
          <details>
            <summary>3. Can I use my own photograph?</summary>
            <p>
              Yes. Upload your own photograph as a reference image to create a personalized travel
              portrait.
            </p>
          </details>
          <details>
            <summary>4. Which AI tool is best for generating travel photos?</summary>
            <p>
              ChatGPT and Google Gemini are convenient starting points for beginners. Midjourney is
              another option for artistic travel photography.
            </p>
          </details>
          <details>
            <summary>5. Can I change the travel destination?</summary>
            <p>
              Yes. Simply select another destination in the Travel Destination variable and generate
              a new image.
            </p>
          </details>
        </div>
      </section>

      <section className="pu-cta-band">
        <h2>Start Creating Your AI Travel Photos Today!</h2>
        <p>
          You don&apos;t need an expensive camera or an international flight to experiment with
          stunning travel photography. With ImgMojo&apos;s Dynamic Travel Photography Prompt, you
          can explore different destinations and create personalized AI travel portraits in just a
          few minutes.
        </p>
        <p>
          <strong>Ready to start your virtual journey?</strong>
        </p>
        <button
          type="button"
          className="pu-cta-btn"
          onClick={scrollToTop}
        >
          Try the World Tour Dynamic Travel Photography Prompt on ImgMojo
        </button>
      </section>
    </article>
  ),

  'dynamic-whatsapp-sticker-generator': () => (
    <article className="blog-content pu-guide">
      <header className="pu-head">
        <p className="pu-pill">Free guide · customize &amp; copy in seconds</p>
        <h1>How to Create Personalized WhatsApp Stickers Using Your Own Photo with AI</h1>
        <div className="pu-lede">
          <p>
            Have you ever wanted to create your own personalized WhatsApp stickers using your face,
            funny expressions, or favorite reactions?
          </p>
          <p>
            Now you can turn your ordinary photographs into fun, creative, and expressive WhatsApp
            stickers using AI image generation tools.
          </p>
          <p>
            With ImgMojo&apos;s <strong>Dynamic WhatsApp Sticker Generator Prompt</strong>, you can
            transform your uploaded photograph into a collection of adorable cartoon stickers with
            different facial expressions, emotions, and reactions.
          </p>
          <p>
            Whether you want funny stickers, cute cartoon stickers, emotional reactions, or
            personalized stickers for everyday conversations, this guide will help you create them
            in a few simple steps.
          </p>
        </div>
      </header>

      <section className="pu-section pu-prose">
        <h2>What Is the Dynamic WhatsApp Sticker Generator?</h2>
        <p>
          The Dynamic WhatsApp Sticker Generator is a ready-to-use AI prompt that transforms your
          uploaded photograph into a collection of personalized cartoon-style stickers.
        </p>
        <p>
          Instead of using ordinary sticker packs, you can create unique stickers featuring your own
          face and expressions.
        </p>
        <p>You can generate stickers with different emotions and reactions, such as:</p>
        <ul>
          <li>Happy and smiling expressions.</li>
          <li>Laughing and funny reactions.</li>
          <li>Thumbs up and approval gestures.</li>
          <li>Surprised and shocked expressions.</li>
          <li>Sleepy and tired reactions.</li>
          <li>Love, excitement, and emotional expressions.</li>
        </ul>
        <p>
          These personalized stickers make your WhatsApp conversations more interesting and
          entertaining.
        </p>
      </section>

      <section className="pu-band">
        <span className="pu-kicker">Step by Step</span>
        <h2>How to Create WhatsApp Stickers Using ImgMojo</h2>
        <p className="pu-band-sub">
          Follow these simple steps to create your own personalized AI stickers.
        </p>

        <div className="pu-step-cards">
          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">1</span>
              <h3>Step 1: Open the ImgMojo WhatsApp Sticker Prompt</h3>
            </div>
            <p>Visit the Dynamic WhatsApp Sticker Generator page on ImgMojo.</p>
            <p>
              <a href="https://www.imgmojo.com/prompt/dynamic-whatsapp-sticker-generator.html">
                Open Dynamic WhatsApp Sticker Generator
              </a>
            </p>
            <p>Explore the available prompt and customization options before getting started.</p>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">2</span>
              <h3>Step 2: Customize Your Sticker Options</h3>
            </div>
            <p>
              Choose your preferred sticker style, expressions, and captions using the available
              dynamic variables.
            </p>
            <h4>1. Choose Your Sticker Style</h4>
            <p>Select the visual style you want for your sticker collection:</p>
            <ul>
              <li>Cute Cartoon Style</li>
              <li>3D Character Style</li>
              <li>Chibi Style</li>
              <li>Anime Style</li>
              <li>Realistic Sticker Style</li>
              <li>Funny Caricature Style</li>
            </ul>
            <h4>2. Select Different Expressions</h4>
            <p>Choose different facial expressions to make your stickers more interesting:</p>
            <ul>
              <li>Happy</li>
              <li>Laughing</li>
              <li>Thumbs Up</li>
              <li>Shocked</li>
              <li>Sleepy</li>
              <li>Excited</li>
            </ul>
            <h4>3. Customize Sticker Captions</h4>
            <p>Add short and meaningful captions to your stickers.</p>
            <p>Some popular caption ideas include:</p>
            <ul>
              <li>Done!</li>
              <li>LOL</li>
              <li>Sure!</li>
              <li>What?!</li>
              <li>Good Night</li>
              <li>Thank You</li>
              <li>Oh Yes!</li>
              <li>See You!</li>
            </ul>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">3</span>
              <h3>Step 3: Copy Your Customized Prompt</h3>
            </div>
            <p>Once you have selected your preferred options:</p>
            <ol>
              <li>Review your selected sticker styles and expressions.</li>
              <li>Check the captions you want to include.</li>
              <li>Click the Copy Prompt button.</li>
              <li>Your customized AI sticker prompt will be copied.</li>
            </ol>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">4</span>
              <h3>Step 4: Choose an AI Image Generation Tool</h3>
            </div>
            <p>Now you need an AI image generation tool to transform your photograph into stickers:</p>
            <ol>
              <li>
                <strong>ChatGPT:</strong> ChatGPT is a convenient option for creating personalized
                cartoon stickers. Upload your photograph, paste the customized prompt, and request
                an AI-generated sticker collection.{' '}
                <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
                  Visit ChatGPT
                </a>
              </li>
              <li>
                <strong>Google Gemini:</strong> Google Gemini can help you transform your
                photograph into creative cartoon-style stickers with different expressions and
                visual styles.{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Visit Google Gemini
                </a>
              </li>
              <li>
                <strong>Midjourney:</strong> Midjourney is another option for generating artistic,
                colorful, and visually attractive sticker designs using reference images.{' '}
                <a href="https://www.midjourney.com/" target="_blank" rel="noopener noreferrer">
                  Visit Midjourney
                </a>
              </li>
            </ol>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">5</span>
              <h3>Step 5: Generate Your Personalized Stickers</h3>
            </div>
            <p>For example, if you are using ChatGPT:</p>
            <ol>
              <li>Open ChatGPT.</li>
              <li>Upload your original photograph.</li>
              <li>Paste the customized ImgMojo sticker prompt.</li>
              <li>Submit your request.</li>
              <li>Wait for the AI to generate your sticker designs.</li>
            </ol>
            <p>
              The AI will use your photograph as a reference and attempt to preserve your
              recognizable facial features while creating different cartoon expressions.
            </p>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">6</span>
              <h3>Step 6: Download and Crop Your Stickers</h3>
            </div>
            <p>Once your sticker collection is generated:</p>
            <ol>
              <li>Download the generated sticker image.</li>
              <li>If multiple stickers appear in one image, crop them individually.</li>
              <li>Save each sticker as a separate image.</li>
              <li>Use a transparent background where possible for a cleaner sticker appearance.</li>
            </ol>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">7</span>
              <h3>Step 7: Add Your Stickers to WhatsApp</h3>
            </div>
            <p>Now you can add your personalized stickers to WhatsApp:</p>
            <ol>
              <li>Open WhatsApp on your smartphone.</li>
              <li>Open any individual or group chat.</li>
              <li>Tap the sticker icon near the message box.</li>
              <li>Select the Create Sticker option if available.</li>
              <li>Choose your downloaded sticker image.</li>
              <li>Adjust the sticker if required.</li>
              <li>Tap the send button to share it in your conversation.</li>
            </ol>
            <p>
              You can also use a third-party sticker maker application to organize multiple stickers
              into a single WhatsApp sticker pack.
            </p>
          </div>
        </div>
      </section>

      <section className="pu-section">
        <h2>Useful Tools for Creating WhatsApp Stickers</h2>
        <p className="pu-band-sub">
          Here are some useful tools that can help you create, edit, and organize your personalized
          stickers.
        </p>
        <ol className="pu-card-grid">
          <li className="pu-mini-card">
            <span className="pu-item-n">1</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/chatgpt-logo.png"
                alt="ChatGPT logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>ChatGPT</h3>
              <p>
                Use ChatGPT to generate personalized cartoon stickers from your uploaded
                photograph.{' '}
                <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
                  Visit ChatGPT
                </a>
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">2</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/gemini-logo.png"
                alt="Google Gemini logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>Google Gemini</h3>
              <p>
                Generate creative sticker designs with different expressions and cartoon styles.{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Visit Google Gemini
                </a>
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">3</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/sticker-maker-logo.png"
                alt="Sticker Maker logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>Sticker Maker</h3>
              <p>
                Use a sticker maker application to crop, organize, and add your generated images to
                WhatsApp.{' '}
                <a
                  href="https://play.google.com/store/search?q=sticker%20maker%20for%20whatsapp&c=apps"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Find Sticker Maker Apps on Google Play
                </a>
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">4</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/canva-logo.png"
                alt="Canva logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>Canva</h3>
              <p>
                Canva can help you add text, decorative elements, and other creative touches to your
                sticker designs.{' '}
                <a href="https://www.canva.com/" target="_blank" rel="noopener noreferrer">
                  Visit Canva
                </a>
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className="pu-section">
        <h2>Creative WhatsApp Sticker Ideas</h2>
        <p className="pu-band-sub">
          You can experiment with different themes to create unique sticker collections.
        </p>
        <ol className="pu-card-grid">
          <li className="pu-mini-card">
            <span className="pu-item-n">1</span>
            <div className="pu-mini-body">
              <h3>Funny Reaction Stickers</h3>
              <p>
                Create stickers featuring laughing, crying, shocked, confused, and funny
                expressions for everyday conversations.
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">2</span>
            <div className="pu-mini-body">
              <h3>Friendship Stickers</h3>
              <p>
                Make personalized stickers with greetings, friendship messages, funny reactions, and
                memorable captions.
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">3</span>
            <div className="pu-mini-body">
              <h3>Festival Stickers</h3>
              <p>
                Create personalized festival stickers for Diwali, Holi, Durga Puja, Eid, Christmas,
                and other special occasions.
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">4</span>
            <div className="pu-mini-body">
              <h3>Birthday Stickers</h3>
              <p>
                Generate birthday stickers featuring cake, balloons, celebration poses, and
                personalized birthday wishes.
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">5</span>
            <div className="pu-mini-body">
              <h3>Good Morning and Good Night Stickers</h3>
              <p>Create personalized greeting stickers to share with friends and family every day.</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="pu-section pu-prose">
        <h2>Tips for Getting Better AI WhatsApp Stickers</h2>
        <ul>
          <li>Always use a clear photograph as your reference image.</li>
          <li>Choose a consistent cartoon style for the entire sticker collection.</li>
          <li>Use short captions that are easy to read.</li>
          <li>Ask the AI to maintain consistent facial features across all stickers.</li>
          <li>Request separate stickers with sufficient spacing between them.</li>
          <li>Use a transparent background and a clean white sticker outline where supported.</li>
          <li>
            Review the generated text carefully, as AI-generated captions may contain spelling
            errors.
          </li>
        </ul>
      </section>

      <section className="pu-faq-split" aria-labelledby="ws-faq-h">
        <div className="pu-faq-intro">
          <span className="pu-kicker">FAQ</span>
          <h2 id="ws-faq-h">Frequently Asked Questions</h2>
        </div>
        <div className="pu-faq">
          <details open>
            <summary>1. Can I create WhatsApp stickers using my own photograph?</summary>
            <p>
              Yes. You can upload your photograph to an AI image generation tool and use the ImgMojo
              prompt to create personalized stickers featuring your face.
            </p>
          </details>
          <details>
            <summary>2. Is the Dynamic WhatsApp Sticker Generator prompt free?</summary>
            <p>
              Yes, you can customize and copy the prompt on ImgMojo for free. However, AI image
              generation services may have their own free usage limits or paid plans.
            </p>
          </details>
          <details>
            <summary>3. Which AI tool is best for creating personalized stickers?</summary>
            <p>
              ChatGPT and Google Gemini are convenient options for beginners. You can also explore
              Midjourney for artistic sticker designs.
            </p>
          </details>
          <details>
            <summary>4. Can I create stickers with different facial expressions?</summary>
            <p>
              Yes. You can request multiple expressions such as happy, laughing, surprised, sleepy,
              shocked, and excited.
            </p>
          </details>
          <details>
            <summary>5. Can I add text to my WhatsApp stickers?</summary>
            <p>
              Yes. You can include short captions in your AI prompt or add text later using an image
              editing application.
            </p>
          </details>
          <details>
            <summary>6. How can I add AI-generated stickers to WhatsApp?</summary>
            <p>
              You can use WhatsApp&apos;s built-in sticker creation feature where available or use a
              compatible third-party sticker maker application to create and import sticker packs.
            </p>
          </details>
          <details>
            <summary>7. Can I use these stickers in WhatsApp groups?</summary>
            <p>
              Yes. Once added to WhatsApp, you can share your personalized stickers in individual
              chats and group conversations.
            </p>
          </details>
        </div>
      </section>

      <section className="pu-cta-band">
        <h2>Create Your Own Personalized WhatsApp Stickers Today!</h2>
        <p>
          Why use the same ordinary stickers when you can create your own personalized sticker
          collection?
        </p>
        <p>
          With ImgMojo&apos;s Dynamic WhatsApp Sticker Generator Prompt, you can transform your
          photograph into fun cartoon characters, funny reactions, and expressive stickers in just a
          few minutes.
        </p>
        <p>
          Experiment with different expressions, customize your captions, and create a sticker
          collection that represents your personality.
        </p>
        <p>
          <strong>Ready to create your own WhatsApp stickers?</strong>
        </p>
        <button
          type="button"
          className="pu-cta-btn"
          onClick={scrollToTop}
        >
          Try the Dynamic WhatsApp Sticker Generator on ImgMojo
        </button>
      </section>
    </article>
  ),

  'passport-style-photo-prompt-for-gemini': () => (
    <article className="blog-content pu-guide">
      <header className="pu-head">
        <p className="pu-pill">Free guide · customize &amp; copy in seconds</p>
        <h1>How to Create a Passport-Style Photo Using Gemini AI</h1>
        <div className="pu-lede">
          <p>
            Want to create a professional passport-style photograph using your own picture? With
            ImgMojo, you can use a ready-made AI prompt to transform your normal photograph into a
            clean and professional passport-style photo.
          </p>
          <p>
            You don&apos;t need professional photography equipment or photo-editing skills. Simply
            customize the prompt, copy it, and use Google Gemini to generate your image.
          </p>
        </div>
      </header>

      <section className="pu-band">
        <span className="pu-kicker">Step by Step</span>
        <h2>How to Use This Passport Photo Prompt</h2>
        <p className="pu-band-sub">
          Creating a passport-style photo with ImgMojo is simple. Follow these three easy steps:
        </p>

        <div className="pu-step-cards">
          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">1</span>
              <h3>Step 1: Open the ImgMojo Prompt Library</h3>
            </div>
            <ul>
              <li>
                Visit the{' '}
                <a href="https://www.imgmojo.com/prompt/passport-style-photo-prompt-for-gemini.html">
                  Passport Style Photo Prompt
                </a>{' '}
                page.
              </li>
              <li>Explore the sample image and available prompt options.</li>
            </ul>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">2</span>
              <h3>Step 2: Customize Your Requirements</h3>
            </div>
            <ul>
              <li>Choose your preferred photo style and appearance.</li>
              <li>Customize the available dynamic variables according to your requirements.</li>
              <li>Select the options that best match your desired passport-style photo.</li>
            </ul>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">3</span>
              <h3>Step 3: Copy the Prompt</h3>
            </div>
            <ul>
              <li>
                After customizing your requirements, click the <strong>Copy Prompt</strong> button.
              </li>
              <li>
                Open{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Google Gemini
                </a>
                .
              </li>
              <li>Upload your original photograph and paste the copied prompt.</li>
              <li>Submit the prompt and let Gemini generate your passport-style photo.</li>
              <li>Review and download your generated image.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pu-section">
        <h2>Which AI Tools Can You Use?</h2>
        <ol className="pu-card-grid">
          <li className="pu-mini-card">
            <span className="pu-item-n">1</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/gemini-logo.png"
                alt="Google Gemini logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>Google Gemini</h3>
              <p>
                Google Gemini is the recommended tool for uploading your photograph and generating a
                passport-style image.{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Open Google Gemini
                </a>
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">2</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/chatgpt-logo.png"
                alt="ChatGPT logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>ChatGPT</h3>
              <p>
                You can also experiment with the customized prompt using ChatGPT&apos;s image
                generation feature.{' '}
                <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
                  Open ChatGPT
                </a>
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className="pu-section pu-prose">
        <h2>Tips for Better Results</h2>
        <ul>
          <li>Use a clear, high-quality photograph.</li>
          <li>Make sure your face is clearly visible.</li>
          <li>Prefer a front-facing photograph.</li>
          <li>Avoid sunglasses, heavy filters and dark lighting.</li>
          <li>Check that your original facial identity is preserved.</li>
          <li>Review the background, lighting and photo framing.</li>
          <li>
            Check the official passport photo requirements before using the generated image for any
            application.
          </li>
        </ul>
      </section>

      <section className="pu-faq-split" aria-labelledby="pp-faq-h">
        <div className="pu-faq-intro">
          <span className="pu-kicker">FAQ</span>
          <h2 id="pp-faq-h">Frequently Asked Questions (FAQ)</h2>
        </div>
        <div className="pu-faq">
          <details open>
            <summary>1. Is this passport photo prompt free to use?</summary>
            <p>Yes. You can access and copy the prompt from ImgMojo for free.</p>
          </details>
          <details>
            <summary>2. How do I use the passport photo prompt?</summary>
            <p>
              Open the ImgMojo prompt page, customize your requirements, and click the Copy Prompt
              button. Then open Google Gemini, upload your photograph and paste the copied prompt.
            </p>
          </details>
          <details>
            <summary>3. Can I customize the passport photo prompt?</summary>
            <p>
              Yes. You can customize the available dynamic variables and select your preferred
              options before copying the prompt.
            </p>
          </details>
          <details>
            <summary>4. Which AI tool is recommended for this prompt?</summary>
            <p>
              Google Gemini is the recommended tool. You can also try ChatGPT or other compatible
              AI image-generation tools.
            </p>
          </details>
          <details>
            <summary>5. Can I upload my own photograph?</summary>
            <p>
              Yes. You can upload your own clear photograph as a reference image to generate a
              passport-style photo.
            </p>
          </details>
          <details>
            <summary>6. Will the AI preserve my original face?</summary>
            <p>
              The prompt is designed to preserve your original facial identity. However, AI may
              change some facial details. Always review the generated image carefully.
            </p>
          </details>
          <details>
            <summary>7. Can I generate multiple passport-style photos?</summary>
            <p>
              Yes. You can customize the prompt again or generate multiple versions using the same
              original photograph.
            </p>
          </details>
          <details>
            <summary>8. Can I use the generated photo for official passport applications?</summary>
            <p>
              Not automatically. AI-generated photographs may not meet official passport photo
              requirements. Check the applicable government guidelines for photo size, background,
              facial position and other specifications before submitting.
            </p>
          </details>
        </div>
      </section>

      <section className="pu-cta-band">
        <h2>Final Words</h2>
        <p>
          Creating a passport-style photograph with AI is easy with ImgMojo. You don&apos;t need
          to write complicated prompts or have professional editing skills.
        </p>
        <p>
          Just open the prompt page, customize your requirements, copy the prompt and use Google
          Gemini to generate your photo.
        </p>
        <button type="button" className="pu-cta-btn" onClick={scrollToTop}>
          Try the Passport Style Photo Prompt on ImgMojo
        </button>
      </section>

      <section className="pu-section pu-prose">
        <h2>Explore More AI Prompts on ImgMojo</h2>
        <ul>
          <li>
            <a href="https://www.imgmojo.com/prompt/passport-style-photo-prompt-for-gemini.html">
              Passport Style Photo Prompt
            </a>
          </li>
          <li>
            <a href="https://www.imgmojo.com/prompt/world-tour-dynamic-travel-photography.html">
              World Tour Dynamic Travel Photography
            </a>
          </li>
          <li>
            <a href="https://www.imgmojo.com/">Explore All AI Prompts</a>
          </li>
        </ul>
      </section>
    </article>
  ),

  '1980s-retro-photo-prompts-for-gemini': () => (
    <article className="blog-content pu-guide">
      <header className="pu-head">
        <p className="pu-pill">Free guide · customize &amp; copy in seconds</p>
        <h1>How to Create 1980s Retro Vintage Photos Using Gemini AI</h1>
        <div className="pu-lede">
          <p>
            Want to see how you would look in the 1980s? With ImgMojo, you can transform your normal
            photographs into beautiful retro-style pictures using AI.
          </p>
          <p>
            Create a nostalgic 1980s look with vintage hairstyles, traditional outfits,
            Bollywood-inspired fashion, classic backgrounds, warm colours and old-film effects.
          </p>
          <p>
            You don&apos;t need professional photo-editing skills. ImgMojo provides ready-made AI
            prompts that you can customize according to your preferences and use with Google Gemini
            or ChatGPT.
          </p>
        </div>
      </header>

      <section className="pu-band">
        <span className="pu-kicker">Step by Step</span>
        <h2>How to Use This 1980s Retro Photo Prompt</h2>
        <p className="pu-band-sub">
          Creating your own vintage-style photograph with ImgMojo is simple. Follow these three
          easy steps.
        </p>

        <div className="pu-step-cards">
          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">1</span>
              <h3>Step 1: Open the ImgMojo Prompt Library</h3>
            </div>
            <ul>
              <li>
                Visit the{' '}
                <a href="https://www.imgmojo.com/prompt/1980s-retro-photo-prompts-for-gemini.html">
                  1980s Retro Photo Prompts for Gemini
                </a>{' '}
                page.
              </li>
              <li>Explore the available retro photo styles and sample images.</li>
              <li>Choose the prompt that matches your preferred vintage look.</li>
            </ul>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">2</span>
              <h3>Step 2: Customize Your Requirements</h3>
            </div>
            <ul>
              <li>Select your preferred 1980s retro photo style.</li>
              <li>Customize the available dynamic variables according to your requirements.</li>
              <li>Choose your preferred outfit, hairstyle, background or other available options.</li>
              <li>Preview your selected options before copying the prompt.</li>
            </ul>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">3</span>
              <h3>Step 3: Copy the Prompt</h3>
            </div>
            <ul>
              <li>
                Click the <strong>Copy Prompt</strong> button after customization.
              </li>
              <li>
                Open{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Google Gemini
                </a>{' '}
                or{' '}
                <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
                  ChatGPT
                </a>
                .
              </li>
              <li>Upload your original photograph.</li>
              <li>Paste the copied prompt and submit it.</li>
              <li>
                Let the AI transform your photograph into a beautiful 1980s retro-style image.
              </li>
              <li>Review and download your generated image.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pu-section">
        <h2>Which AI Tools Can You Use?</h2>
        <ol className="pu-card-grid">
          <li className="pu-mini-card">
            <span className="pu-item-n">1</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/gemini-logo.png"
                alt="Google Gemini logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>Google Gemini</h3>
              <p>
                Google Gemini is a recommended tool for transforming your normal photographs into
                vintage 1980s-style portraits.{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Open Google Gemini
                </a>
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">2</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/chatgpt-logo.png"
                alt="ChatGPT logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>ChatGPT</h3>
              <p>
                You can also use ChatGPT&apos;s image generation feature to create retro portraits
                using the customized ImgMojo prompt.{' '}
                <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
                  Open ChatGPT
                </a>
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className="pu-section pu-prose">
        <h2>Tips for Better 1980s Retro Photos</h2>
        <ul>
          <li>Upload a clear, high-quality photograph.</li>
          <li>Use a front-facing photo for better facial results.</li>
          <li>Choose a retro outfit that matches the 1980s era.</li>
          <li>Try vintage hairstyles and traditional fashion.</li>
          <li>Use warm colours and soft lighting for an old-photo appearance.</li>
          <li>Add film grain and faded colours for a realistic vintage effect.</li>
          <li>Check that your original facial identity is preserved.</li>
          <li>Try different styles to get your favourite retro look.</li>
        </ul>
      </section>

      <section className="pu-faq-split" aria-labelledby="retro-faq-h">
        <div className="pu-faq-intro">
          <span className="pu-kicker">FAQ</span>
          <h2 id="retro-faq-h">Frequently Asked Questions (FAQ)</h2>
        </div>
        <div className="pu-faq">
          <details open>
            <summary>1. What is the 1980s Retro Photo AI trend?</summary>
            <p>
              It is an AI photo trend that transforms modern photographs into vintage-style
              pictures inspired by the fashion, hairstyles, colours and photography of the 1980s.
            </p>
          </details>
          <details>
            <summary>2. Is the 1980s Retro Photo Prompt free to use?</summary>
            <p>Yes. You can explore and copy the available prompts from ImgMojo for free.</p>
          </details>
          <details>
            <summary>3. How can I create a 1980s retro photo using Gemini?</summary>
            <p>
              Open the ImgMojo prompt page, customize your requirements, copy the prompt, upload
              your photograph to Google Gemini and paste the prompt to generate your retro image.
            </p>
          </details>
          <details>
            <summary>4. Can I customize my 1980s retro photo?</summary>
            <p>
              Yes. You can customize the available dynamic variables to select your preferred style,
              clothing, hairstyle, background and other options.
            </p>
          </details>
          <details>
            <summary>5. Can I use my own photograph?</summary>
            <p>
              Yes. Upload your own clear photograph as a reference image. The AI will use it to
              create your selected retro look.
            </p>
          </details>
          <details>
            <summary>6. Will AI keep my original face?</summary>
            <p>
              The prompt is designed to maintain your original facial identity. However, AI may
              change some facial details. Always compare the generated image with your original
              photograph.
            </p>
          </details>
          <details>
            <summary>7. Can I create a Bollywood-style retro photograph?</summary>
            <p>
              Yes. You can select a Bollywood-inspired vintage look with classic fashion,
              traditional hairstyles, cinematic lighting and retro photography effects, depending on
              the available prompt options.
            </p>
          </details>
          <details>
            <summary>8. Can I create retro photos for couples or families?</summary>
            <p>
              You can try couple or family-style retro images using suitable prompts and reference
              photographs. Make sure to upload the required photographs.
            </p>
          </details>
          <details>
            <summary>9. Which AI tool is best for creating 1980s retro photos?</summary>
            <p>
              Google Gemini is recommended. You can also experiment with ChatGPT and other
              compatible AI image-generation tools.
            </p>
          </details>
          <details>
            <summary>10. Can I share my generated retro photos on Instagram and Facebook?</summary>
            <p>
              Yes. You can download your generated images and share them on social media. Check the
              image quality and privacy of uploaded photographs before sharing.
            </p>
          </details>
        </div>
      </section>

      <section className="pu-cta-band">
        <h2>Final Words</h2>
        <p>Bring back the memories of the 1980s with AI-generated retro photographs!</p>
        <p>
          With ImgMojo, you can easily experiment with vintage fashion, classic hairstyles,
          Bollywood-inspired looks and nostalgic photography styles.
        </p>
        <p>Just follow three simple steps:</p>
        <ol>
          <li>Open the ImgMojo prompt page.</li>
          <li>Customize your requirements.</li>
          <li>Copy the prompt and generate your image using AI.</li>
        </ol>
        <button type="button" className="pu-cta-btn" onClick={scrollToTop}>
          Try the 1980s Retro Photo Prompts on ImgMojo
        </button>
      </section>

      <section className="pu-section pu-prose">
        <h2>Explore More AI Prompts on ImgMojo</h2>
        <ul>
          <li>
            <a href="https://www.imgmojo.com/prompt/1980s-retro-photo-prompts-for-gemini.html">
              1980s Retro Photo Prompts for Gemini
            </a>
          </li>
          <li>
            <a href="https://www.imgmojo.com/prompt/world-tour-dynamic-travel-photography.html">
              World Tour Dynamic Travel Photography
            </a>
          </li>
          <li>
            <a href="https://www.imgmojo.com/prompt/passport-style-photo-prompt-for-gemini.html">
              Passport Style Photo Prompt
            </a>
          </li>
          <li>
            <a href="https://www.imgmojo.com/">Explore All AI Prompts</a>
          </li>
        </ul>
      </section>
    </article>
  ),

  'political-leader-portrait': () => (
    <article className="blog-content pu-guide">
      <header className="pu-head">
        <p className="pu-pill">Free guide · customize &amp; copy in seconds</p>
        <h1>How to Create a Professional Political Leader Portrait Using AI</h1>
        <div className="pu-lede">
          <p>
            Want to transform your normal photograph into a professional political leader portrait?
            With ImgMojo, you can create an impressive political leader image using AI.
          </p>
          <p>
            Create a confident and professional political appearance with traditional Indian
            outfits, stylish backgrounds, realistic lighting and campaign-style photography.
          </p>
          <p>
            Whether you need a portrait for political posters, social media promotions, banners,
            profile pictures or campaign designs, ImgMojo makes the process simple.
          </p>
          <p>
            You don&apos;t need professional photography or editing skills. Just customize the
            prompt, copy it and generate your image using an AI tool.
          </p>
        </div>
      </header>

      <section className="pu-band">
        <span className="pu-kicker">Step by Step</span>
        <h2>How to Use This Political Leader Portrait Prompt</h2>
        <p className="pu-band-sub">
          Follow these three simple steps to create your own political leader portrait.
        </p>

        <div className="pu-step-cards">
          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">1</span>
              <h3>Step 1: Open the ImgMojo Prompt Library</h3>
            </div>
            <ul>
              <li>
                Visit the{' '}
                <a href="https://www.imgmojo.com/prompt/political-leader-portrait.html">
                  Political Leader Portrait Prompt
                </a>{' '}
                page.
              </li>
              <li>Explore the sample image and prompt.</li>
              <li>Check the available customization options.</li>
            </ul>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">2</span>
              <h3>Step 2: Customize Your Requirements</h3>
            </div>
            <ul>
              <li>Select your preferred outfit colour.</li>
              <li>Choose the available portrait style and appearance.</li>
              <li>Customize the dynamic variables according to your requirements.</li>
              <li>Select the options that match your desired political leader look.</li>
              <li>Review your selections before copying the prompt.</li>
            </ul>
          </div>

          <div className="pu-step-card">
            <div className="pu-step-top">
              <span className="pu-step-n">3</span>
              <h3>Step 3: Copy the Prompt</h3>
            </div>
            <ul>
              <li>
                Click the <strong>Copy Prompt</strong> button.
              </li>
              <li>
                Open{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Google Gemini
                </a>{' '}
                or{' '}
                <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
                  ChatGPT
                </a>
                .
              </li>
              <li>Upload your original photograph.</li>
              <li>Paste the copied prompt.</li>
              <li>Submit the prompt and let the AI generate your political leader portrait.</li>
              <li>Review and download your final image.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pu-section">
        <h2>Which AI Tools Can You Use?</h2>
        <ol className="pu-card-grid">
          <li className="pu-mini-card">
            <span className="pu-item-n">1</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/gemini-logo.png"
                alt="Google Gemini logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>Google Gemini</h3>
              <p>
                Generate realistic political leader portraits using your uploaded photograph and
                customized prompt.{' '}
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">
                  Open Google Gemini
                </a>
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">2</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/chatgpt-logo.png"
                alt="ChatGPT logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>ChatGPT</h3>
              <p>
                Use its image generation feature to create professional political portraits.{' '}
                <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">
                  Open ChatGPT
                </a>
              </p>
            </div>
          </li>
          <li className="pu-mini-card">
            <span className="pu-item-n">3</span>
            <span className="pu-tool-icon">
              <img
                className="pu-tool-img"
                src="/images/tools/flow-logo.png"
                alt="Google Flow logo"
                loading="lazy"
              />
            </span>
            <div className="pu-mini-body">
              <h3>Google Flow</h3>
              <p>
                Experiment with visual generation workflows where supported.{' '}
                <a
                  href="https://labs.google/fx/tools/flow"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open Google Flow
                </a>
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className="pu-section pu-prose">
        <h2>Tips for Better Political Leader Portraits</h2>
        <ul>
          <li>Upload a clear, high-quality photograph.</li>
          <li>Use a front-facing photograph for better facial results.</li>
          <li>Choose an outfit colour that matches your preferred political style.</li>
          <li>Prefer natural facial expressions and confident poses.</li>
          <li>Check that your original facial identity is preserved.</li>
          <li>Use professional lighting and a clean background.</li>
          <li>Try different outfit colours to create multiple portrait variations.</li>
          <li>Review the final image before sharing it.</li>
        </ul>
      </section>

      <section className="pu-faq-split" aria-labelledby="plp-faq-h">
        <div className="pu-faq-intro">
          <span className="pu-kicker">FAQ</span>
          <h2 id="plp-faq-h">Frequently Asked Questions (FAQ)</h2>
        </div>
        <div className="pu-faq">
          <details open>
            <summary>1. Is the Political Leader Portrait Prompt free to use?</summary>
            <p>Yes. You can access and copy the prompt from ImgMojo for free.</p>
          </details>
          <details>
            <summary>2. How can I create a political leader portrait using AI?</summary>
            <p>
              Open the ImgMojo prompt page, customize your requirements, copy the prompt, upload
              your photograph to Google Gemini or ChatGPT and generate your portrait.
            </p>
          </details>
          <details>
            <summary>3. Can I customize the outfit colour?</summary>
            <p>
              Yes. You can customize the available outfit options to create a political leader
              portrait in your preferred colour.
            </p>
          </details>
          <details>
            <summary>4. Can I use my own photograph?</summary>
            <p>
              Yes. Upload your own photograph as a reference image. The AI will use it to create
              your political leader portrait.
            </p>
          </details>
          <details>
            <summary>5. Will AI preserve my original face?</summary>
            <p>
              The prompt is designed to preserve your original facial identity. However, AI may
              change some facial details. Always check the generated image.
            </p>
          </details>
          <details>
            <summary>6. Can I create portraits for political posters?</summary>
            <p>
              Yes. You can use the generated portraits for poster designs, banners, social media
              graphics and other creative projects.
            </p>
          </details>
          <details>
            <summary>7. Which AI tool is recommended?</summary>
            <p>
              Google Gemini is recommended. You can also experiment with ChatGPT and other
              compatible AI image-generation tools.
            </p>
          </details>
          <details>
            <summary>8. Can I generate multiple portrait styles?</summary>
            <p>
              Yes. Customize the available options and generate different versions with different
              outfit colours and visual styles.
            </p>
          </details>
          <details>
            <summary>9. Can I use the generated portrait on social media?</summary>
            <p>
              Yes. You can download your image and share it on platforms like Instagram, Facebook
              and WhatsApp. Make sure the image does not misrepresent the person or imply an
              endorsement that does not exist.
            </p>
          </details>
        </div>
      </section>

      <section className="pu-cta-band">
        <h2>Final Words</h2>
        <p>Create a professional political leader portrait with AI using ImgMojo.</p>
        <p>You don&apos;t need complicated editing software or professional photography skills.</p>
        <p>Just follow three simple steps:</p>
        <ol>
          <li>Open the ImgMojo prompt page.</li>
          <li>Customize your requirements.</li>
          <li>Copy the prompt and generate your image using AI.</li>
        </ol>
        <button type="button" className="pu-cta-btn" onClick={scrollToTop}>
          Try the Political Leader Portrait Prompt on ImgMojo
        </button>
      </section>

      <section className="pu-section pu-prose">
        <h2>Explore More AI Prompts on ImgMojo</h2>
        <ul>
          <li>
            <a href="https://www.imgmojo.com/prompt/political-leader-portrait.html">
              Political Leader Portrait
            </a>
          </li>
          <li>
            <a href="https://www.imgmojo.com/prompt/political-birthday-posters.html">
              Political Birthday Posters
            </a>
          </li>
          <li>
            <a href="https://www.imgmojo.com/prompt/world-tour-dynamic-travel-photography.html">
              World Tour Dynamic Travel Photography
            </a>
          </li>
          <li>
            <a href="https://www.imgmojo.com/">Explore All AI Prompts</a>
          </li>
        </ul>
      </section>
    </article>
  ),
}

export function PromptLibraryGuide({ slug }: { slug?: string }) {
  const key = (slug || '').trim().toLowerCase().replace(/\.html$/i, '')
  const renderArticle = PROMPT_LIBRARY_BLOG_CONTENT[key]
  if (!renderArticle) return null
  return renderArticle()
}
