import DashboardNav from '../components/DashboardNav.jsx'
import DashboardCard from '../components/DashboardCard.jsx'
import './DashboardPage.css'

const recentRooms = [
  { title: 'Realtime chat engine', meta: 'Edited 18 minutes ago', members: 4, status: 'Live', language: 'JavaScript' },
  { title: 'API gateway refactor', meta: 'Edited yesterday', members: 3, status: 'Active', language: 'Python' },
  { title: 'Algorithm sprint', meta: 'Edited 3 days ago', members: 6, status: 'Paused', language: 'Java' },
]

const activity = [
  { person: 'Maya Chen', action: 'opened', room: 'Realtime chat engine', time: '12 min ago', initials: 'MC' },
  { person: 'Alex Rivera', action: 'pushed changes to', room: 'API gateway refactor', time: '1 hr ago', initials: 'AR' },
  { person: 'Jordan Lee', action: 'commented in', room: 'Algorithm sprint', time: 'Yesterday', initials: 'JL' },
]

function DashboardPage() {
  const user = { name: 'Aisha Patel', initials: 'AP' }

  return (
    <div className="dashboard-page">
      <DashboardNav user={user} />
      <main className="dashboard-main">
        <section className="dashboard-welcome">
          <div>
            <span className="section-kicker">Dashboard</span>
            <h1>Welcome back, {user.name.split(' ')[0]}</h1>
            <p>Continue building, collaborating, and shipping with your team.</p>
          </div>
          <div className="dashboard-profile">
            <span className="dashboard-profile-avatar">{user.initials}</span>
            <div>
              <strong>{user.name}</strong>
              <span>Product Engineer</span>
            </div>
            <i aria-hidden="true" />
          </div>
        </section>

        <section className="dashboard-stats" aria-label="Workspace summary">
          <article><span>Active rooms</span><strong>02</strong><small>Across 2 teams</small></article>
          <article><span>Collaborators</span><strong>13</strong><small>3 online now</small></article>
          <article><span>Hours this week</span><strong>18.4</strong><small>+12% from last week</small></article>
        </section>

        <section className="dashboard-actions" aria-label="Room actions">
          <button className="dashboard-action dashboard-action-primary" type="button" onClick={() => { window.location.hash = '#rooms' }}>
            <span className="dashboard-action-icon">+</span>
            <span><strong>Create new room</strong><small>Start a ready-to-code workspace</small></span>
          </button>
          <button className="dashboard-action" type="button" onClick={() => { window.location.hash = '#rooms' }}>
            <span className="dashboard-action-icon">↗</span>
            <span><strong>Join existing room</strong><small>Enter with a room code or invite</small></span>
          </button>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">Workspace</span>
              <h2>Recent coding rooms</h2>
            </div>
            <button type="button">View all</button>
          </div>
          <div className="dashboard-room-grid">
            {recentRooms.map((room) => (
              <DashboardCard key={room.title} {...room} onOpen={() => undefined} />
            ))}
          </div>
        </section>

        <section className="dashboard-section dashboard-activity-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-kicker">Updates</span>
              <h2>Room activity</h2>
            </div>
          </div>
          <div className="dashboard-activity-list">
            {activity.map((item) => (
              <article className="dashboard-activity-item" key={`${item.person}-${item.room}`}>
                <span className="dashboard-avatar">{item.initials}</span>
                <p><strong>{item.person}</strong> {item.action} <b>{item.room}</b></p>
                <time>{item.time}</time>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default DashboardPage
