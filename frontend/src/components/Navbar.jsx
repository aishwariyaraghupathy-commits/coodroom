import { useState } from 'react'
import Icon from './Icon.jsx'
import './Navbar.css'

const links = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <nav className="navbar page-width" aria-label="Main navigation">
        <a className="brand" href="#top" onClick={closeMenu} aria-label="CodeRoom home">
          <span className="brand-mark">
            <Icon name="code" size={20} />
          </span>
          <span>Code<span className="brand-light">Room</span></span>
        </a>

        <button
          className={`menu-toggle${menuOpen ? ' is-open' : ''}`}
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <div
          className={`nav-content${menuOpen ? ' is-open' : ''}`}
          id="primary-navigation"
        >
          <div className="nav-links">
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={closeMenu}>
                {link.label}
              </a>
            ))}
          </div>
          <div className="nav-actions">
            <a
              className="login-button"
              href="#login"
              onClick={closeMenu}
            >
              Log in
            </a>
            <a className="button button-small button-primary" href="#register" onClick={closeMenu}>
              Get started
              <Icon name="arrowUpRight" size={15} />
            </a>
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
