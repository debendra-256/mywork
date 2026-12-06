import { Link } from 'react-router-dom'

export function PosterGuideBlog() {
  return (
    <article className="poster-blog" aria-labelledby="poster-blog-title">
      <div className="poster-blog-inner">
        <header className="poster-blog-head">
          <span className="poster-blog-kicker">GUIDE &middot; POSTER CREATION</span>
          <h2 id="poster-blog-title">How to Use ImgMojo to Create a Poster Without Starting From Scratch</h2>
          <p className="poster-blog-lead">
            Most of the time, you already have a clear picture in your head for a birthday wish,
            a festival greeting, or a local event banner. The hard part is getting a blank editor
            or an AI chat box to produce something that actually looks clean. That is the gap
            ImgMojo is built to cover.
          </p>
        </header>

        <div className="poster-blog-body">
          <section className="poster-blog-section">
            <h3>Start by picking a look that is already close</h3>
            <p>
              Open the <a href="#explore">prompt library</a> or use the search bar to look up the
              occasion, such as Diwali, Chhath Puja, birthday, wedding, or a political greeting.
              Every post shows the finished example right on the card, so you do not have to guess
              what the wording will look like. Look at the background colors, where the person is
              placed, and how much room is left for text. Picking a reference that already matches
              your mood saves three or four rounds of trial and error.
            </p>
          </section>

          <section className="poster-blog-section">
            <h3>Adjust the details before you copy</h3>
            <p>
              Once you open a post, you will see the full prompt below the image along with quick
              fields for names, slogans, or size ratios on supported posters. Take ten seconds to
              swap in the exact person&apos;s name, greeting line, and date. If you plan to put
              the poster on WhatsApp Status or Instagram Stories, keep the framing vertical (9:16
              or 4:5). For a regular feed post or a printed flyer, a square or 4:5 layout usually
              leaves cleaner margins around faces and headlines.
            </p>
          </section>

          <section className="poster-blog-section">
            <h3>Choose a clear photo for better results</h3>
            <p>
              When you paste your copied prompt into ChatGPT, Google Gemini, or another AI image
              generator, the reference photo you upload makes a big difference. A single front-facing
              photo taken in even daylight works far better than a cropped group shot or a picture
              with heavy shadows across the face. If the first output looks slightly off in face
              shape or spelling, run the same prompt once more or shorten the headline to three or
              four simple words. Shorter text almost always renders sharper.
            </p>
          </section>

          <section className="poster-blog-section">
            <h3>When you want exact spelling, open a Free Template</h3>
            <p>
              AI generators are great for rich backgrounds, lighting, and stylized portraits, yet
              they can still slip on Hindi matras, phone numbers, or small event dates. Whenever
              every letter has to be exact, switch over to the{' '}
              <Link to="/poster">Free Templates</Link> section. Pick a layout, drop in your photo,
              type your heading and footer details directly, and download the finished poster right
              away. You can even generate a clean portrait background using an ImgMojo prompt first,
              then bring that image into a template to add your name plate and date neatly at the
              bottom.
            </p>
          </section>

          <section className="poster-blog-section">
            <h3>A few quick habits that make posters look cleaner</h3>
            <ul className="poster-blog-list">
              <li>
                Keep one main message per poster. A strong headline and one short sub-line read
                much better on a phone screen than a packed paragraph.
              </li>
              <li>
                Leave breathing room near the edges so WhatsApp Status bars and Instagram crops do
                not slice off names or dates.
              </li>
              <li>
                Stick to two main colors that fit the occasion instead of mixing too many bright
                fonts on the same card.
              </li>
              <li>
                Preview the downloaded image at normal phone size before sharing it with your group
                or posting it online.
              </li>
            </ul>
          </section>
        </div>

        <footer className="poster-blog-foot">
          <p>
            New poster and video prompts are added regularly. Browse the{' '}
            <Link to="/Globalsearch">full catalog</Link>, read <Link to="/about">how ImgMojo works</Link>,
            or check our <Link to="/disclaimer">Disclaimer</Link> for tips on using AI outputs
            responsibly.
          </p>
        </footer>
      </div>
    </article>
  )
}
