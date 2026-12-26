import Icon from './Icon.jsx'
import './Hero.css'

function EditorPreview() {
  return (
    <div className="editor-scene" aria-hidden="true">
      <div className="editor-glow" />
      <div className="editor-window">
        <div className="editor-toolbar">
          <div className="window-controls" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="editor-file">
            <span>room</span>
            <span className="file-divider">/</span>
            <strong>main.js</strong>
          </div>
          <span className="language-chip">JS</span>
        </div>

        <div className="editor-content">
          <div className="line-numbers" aria-hidden="true">
            <span>01</span>
            <span>02</span>
            <span>03</span>
            <span>04</span>
            <span>05</span>
            <span>06</span>
            <span>07</span>
          </div>
          <pre aria-label="Example JavaScript code"><code>
            <span className="code-comment">// one room, one shared brain</span>{'\n'}
            <span className="code-keyword">const</span> room = <span className="code-keyword">await</span> createRoom();{'\n\n'}
            <span className="code-keyword">await</span> room.<span className="code-method">invite</span>(<span className="code-string">'your-team'</span>);{'\n'}
            <span className="code-keyword">const</span> result = <span className="code-keyword">await</span> run(code);{'\n\n'}
            <span className="code-keyword">if</span> (result.<span className="code-property">error</span>) {'{'}{'\n'}
            {'  '}<span className="code-keyword">await</span> copilot.<span className="code-method">debug</span>(result);{'\n'}
            {'}'}
          </code></pre>
          <div className="collab-cursor cursor-one" aria-hidden="true">
            <span />
            <b>maya</b>
          </div>
          <div className="collab-cursor cursor-two" aria-hidden="true">
            <span />
            <b>you</b>
          </div>
        </div>

        <div className="editor-footer">
          <div className="online-status">
            <span className="status-dot" />
            2 collaborators online
          </div>
          <div className="avatar-stack" aria-label="Two collaborators">
            <span className="avatar avatar-maya">M</span>
            <span className="avatar avatar-you">Y</span>
          </div>
        </div>
      </div>

      <div className="run-toast">
        <span className="run-toast-icon"><Icon name="check" size={15} /></span>
        <span>
          <strong>All tests passed</strong>
          <small>Executed just now</small>
        </span>
        <span className="run-time">0.18s</span>
      </div>

      <div className="ai-chip">
        <span className="ai-chip-icon"><Icon name="sparkles" size={14} /></span>
        Bug spotted · Fix suggested
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section className="hero-section" id="top">
      <div className="hero-grid page-width">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span className="eyebrow-pulse" />
            A better way to build together
          </div>
          <h1>
            Code Together.
            <br />
            <span>Debug Smarter.</span>
          </h1>
          <p className="hero-description">
            Your team’s shared coding room. Write, run, and debug in real time—with
            an AI copilot ready when you need a second set of eyes.
          </p>
          <div className="hero-actions">
            <a className="button button-primary hero-cta" href="#how-it-works">
              Get started for free
              <Icon name="arrowUpRight" size={17} />
            </a>
            <a className="hero-secondary" href="#features">
              Explore the workspace
              <Icon name="arrowRight" size={16} />
            </a>
          </div>
          <div className="hero-note">
            <span className="note-check"><Icon name="check" size={13} /></span>
            No setup friction. Just invite your team and start building.
          </div>
        </div>

        <EditorPreview />
      </div>
      <div className="hero-bottom-line page-width" aria-hidden="true">
        <span />
        <span className="bottom-line-label">YOUR IDE, IN SYNC</span>
        <span />
      </div>
    </section>
  )
}

export default Hero
