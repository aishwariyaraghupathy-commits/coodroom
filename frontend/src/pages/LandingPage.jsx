import './LandingPage.css'

const CubeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 2 8.5 4.8v9.9L12 22l-8.5-5.3V6.8L12 2Z" />
    <path d="m3.5 6.8 8.5 5 8.5-5M12 11.8V22M7.7 4.5l8.6 5" />
  </svg>
)

const FeatureIcon = ({ type }) => {
  if (type === 'cpu') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="7" y="7" width="10" height="10" rx="1" />
        <rect x="10" y="10" width="4" height="4" />
        <path d="M9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4" />
      </svg>
    )
  }
  if (type === 'globe') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.3 2.5 3.5 5.5 3.5 9S14.3 18.5 12 21c-2.3-2.5-3.5-5.5-3.5-9S9.7 5.5 12 3Z" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 2 8.5 4.8v9.9L12 22l-8.5-5.3V6.8L12 2Z" />
      <path d="m3.5 6.8 8.5 5 8.5-5M12 11.8V22" />
    </svg>
  )
}

function LandingPage() {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <a className="landing-brand" href="#top" aria-label="CodeRoom home">
          <CubeIcon />
          <span>CodeRoom</span>
        </a>
        <nav aria-label="Landing navigation">
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a className="landing-start-small" href="#register">Start Coding</a>
        </nav>
      </header>

      <main>
        <section className="landing-hero" id="top">
          <div className="landing-grid" aria-hidden="true" />
          <div className="hero-glow hero-glow-left" aria-hidden="true" />
          <div className="hero-glow hero-glow-right" aria-hidden="true" />
          <div className="landing-hero-content">
            <h1>
              Code Together,
              <br />
              From Anywhere.
            </h1>
            <h2>Instant Cloud IDE for Modern Teams.</h2>
            <p>Spin up a ready-to-code environment in seconds. Collaborate in real time and deploy straight to production.</p>
            <div className="landing-actions">
              <a className="landing-primary" href="#register">Launch Workspace <b>→</b></a>
              <a className="landing-secondary" href="https://github.com/" target="_blank" rel="noreferrer">
                <span className="github-mark">⌘</span> Star on GitHub
              </a>
            </div>
          </div>
        </section>

        <section className="landing-feature-band" id="features">
          <div className="landing-feature-grid">
            <article>
              <FeatureIcon type="cpu" />
              <h3>Integrated Tools</h3>
              <p>Built-in terminal and Browser</p>
            </article>
            <article>
              <FeatureIcon type="globe" />
              <h3>Collaborate Anywhere</h3>
              <p>Work with your team in real-time, no matter where they are in the world.</p>
            </article>
            <article>
              <FeatureIcon type="cube" />
              <h3>Instant Setup</h3>
              <p>Start coding immediately with pre-configured development environments.</p>
            </article>
          </div>

          <div className="landing-code-window">
            <div className="code-dots"><i /><i /><i /></div>
            <pre><code><b>import</b> React <b>from</b> <em>'react'</em>;{'\n\n'}
<b>function</b> App() {'{'}{'\n'}
  <b>return</b> ({'\n'}
    &lt;div className=<em>"container"</em>&gt;{'\n'}
      &lt;h1&gt;Hello, Code Room!&lt;/h1&gt;{'\n'}
      {'// start coding here...'}{'\n'}
    &lt;/div&gt;{'\n'}
  ){'\n'}
{'}'}</code></pre>
          </div>
        </section>

        <section className="landing-pricing" id="pricing">
          <h2>Simple Pricing</h2>
          <article className="pricing-card">
            <h3>Free Forever</h3>
            <p>Everything you need to start coding</p>
            <div className="pricing-value">$0 <span>/month</span></div>
            <ul>
              <li>5 public &amp; private Repositories</li>
              <li>Real-time Collaboration</li>
              <li>Terminal Access</li>
              <li>Built-in Browser</li>
              <li>Community Support</li>
            </ul>
            <a href="#register">Get Started Free</a>
          </article>
        </section>

        <section className="landing-cta">
          <h2>Ready to Start Coding?</h2>
          <p>Join thousands of developers who trust CodeRoom for their projects.</p>
          <a href="#register">Get Started Free</a>
        </section>
      </main>

      <footer className="landing-footer">
        <a className="landing-brand footer-brand" href="#top">
          <CubeIcon />
          <span>CodeRoom</span>
        </a>
        <p>Built with <span className="heart">♥</span> in India.</p>
        <small>© 2024 CodeRoom. All rights reserved.</small>
      </footer>
    </div>
  )
}

export default LandingPage
