import Icon from './Icon.jsx'
import './DashboardNav.css'

function DashboardNav({ user }) {
  function logout() {
    window.location.hash = '#login'
  }

  return (
    <header className="dashboard-nav">
      <a className="dashboard-brand" href="#dashboard" aria-label="CodeRoom dashboard">
        <span className="dashboard-brand-mark"><Icon name="code" size={18} /></span>
        <span>CodeRoom</span>
      </a>
      <nav className="dashboard-nav-links" aria-label="Dashboard navigation">
        <a className="is-active" href="#dashboard">Overview</a>
        <a href="#dashboard">Rooms</a>
        <a href="#dashboard">Activity</a>
      </nav>
      <div className="dashboard-nav-actions">
        <button className="dashboard-icon-button" type="button" aria-label="Notifications"><span aria-hidden="true">●</span></button>
        <div className="dashboard-user-chip">
          <span className="dashboard-avatar">{user.initials}</span>
          <span className="dashboard-user-name">{user.name}</span>
        </div>
        <button className="dashboard-logout" type="button" onClick={logout}>Logout</button>
      </div>
    </header>
  )
}

export default DashboardNav
