import './DashboardCard.css'

function DashboardCard({ title, meta, members, status, language, onOpen }) {
  return (
    <article className="dashboard-room-card">
      <div className="dashboard-room-card-top">
        <span className={`room-status ${status === 'Live' ? 'is-live' : ''}`}>{status}</span>
        <button type="button" aria-label={`Open ${title}`} onClick={onOpen}>→</button>
      </div>
      <h3>{title}</h3>
      <p>{meta}</p>
      <div className="dashboard-room-card-bottom">
        <span className="room-language">{language}</span>
        <span>{members} members</span>
      </div>
    </article>
  )
}

export default DashboardCard
