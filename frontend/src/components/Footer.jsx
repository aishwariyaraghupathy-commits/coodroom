import Icon from './Icon.jsx'
import './Footer.css'

function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-main">
        <a className="brand footer-brand" href="#top" aria-label="CodeRoom home">
          <span className="brand-mark"><Icon name="code" size={19} /></span>
          <span>Code<span className="brand-light">Room</span></span>
        </a>
        <p>A shared space for better code and better conversations.</p>
        <div className="footer-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#top">Back to top <Icon name="arrowUpRight" size={13} /></a>
        </div>
      </div>
      <div className="page-width footer-bottom">
        <span>© 2026 CodeRoom</span>
        <span>Built for the joy of building together.</span>
      </div>
    </footer>
  )
}

export default Footer
