import { useState } from 'react'
import DashboardNav from '../components/DashboardNav.jsx'
import { getSocket } from '../services/socket.js'
import './RoomPage.css'

function RoomPage() {
  const [roomCode, setRoomCode] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [joinMessage, setJoinMessage] = useState('')
  const [joinStatus, setJoinStatus] = useState('')
  const [copyStatus, setCopyStatus] = useState('')

  function createRoom() {
    const socket = getSocket()
    socket.emit('room:create', (response) => {
      if (!response?.ok) return
      setRoomCode(response.roomCode)
      setCopyStatus('')
      socket.emit('room:join', { roomCode: response.roomCode }, (joinResponse) => {
        if (joinResponse?.ok) {
          sessionStorage.setItem('coderoom_room', joinResponse.roomCode)
          window.location.hash = '#editor'
        }
      })
    })
  }

  async function copyCode() {
    if (!roomCode) return

    try {
      await navigator.clipboard.writeText(roomCode)
      setCopyStatus('Copied!')
    } catch {
      setCopyStatus('Copy unavailable')
    }
  }

  function handleJoinCode(event) {
    const value = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
    setJoinCode(value)
    setJoinMessage('')
    setJoinStatus('')
  }

  function joinRoom(event) {
    event.preventDefault()

    if (joinCode.length !== 6) {
      setJoinStatus('error')
      setJoinMessage('Enter a valid six-character room code.')
      return
    }

    const socket = getSocket()
    socket.emit('room:join', { roomCode: joinCode }, (response) => {
      if (!response?.ok) {
        setJoinStatus('error')
        setJoinMessage(response?.message || 'Unable to join room.')
        return
      }
      sessionStorage.setItem('coderoom_room', response.roomCode)
      setJoinStatus('success')
      setJoinMessage(`Joined room ${response.roomCode}.`)
      window.location.hash = '#editor'
    })
  }

  const user = { name: 'Aisha Patel', initials: 'AP' }

  return (
    <div className="room-page">
      <DashboardNav user={user} />
      <main className="room-main">
        <header className="room-heading">
          <span className="section-kicker">Workspace</span>
          <h1>Rooms</h1>
          <p>Create a new collaborative coding room or join one with a room code.</p>
        </header>

        <div className="room-layout">
          <section className="room-panel create-room-panel" aria-labelledby="create-room-heading">
            <div className="room-panel-heading">
              <span className="room-panel-icon" aria-hidden="true">+</span>
              <div>
                <h2 id="create-room-heading">Create a room</h2>
                <p>Generate an invitation code for your workspace.</p>
              </div>
            </div>

            <button className="room-primary-button" type="button" onClick={createRoom}>
              Create New Room
            </button>

            {roomCode ? (
              <div className="generated-code-wrap">
                <span>Room code</span>
                <div className="generated-code">
                  <strong aria-live="polite">{roomCode}</strong>
                  <button type="button" onClick={copyCode} aria-label="Copy room code">
                    {copyStatus || 'Copy'}
                  </button>
                </div>
                <small>Share this code with teammates.</small>
              </div>
            ) : (
              <div className="room-empty">
                <span>••••••</span>
                <p>Your unique room code will appear here.</p>
              </div>
            )}
          </section>

          <section className="room-panel join-room-panel" aria-labelledby="join-room-heading">
            <div className="room-panel-heading">
              <span className="room-panel-icon" aria-hidden="true">↗</span>
              <div>
                <h2 id="join-room-heading">Join a room</h2>
                <p>Enter the six-character code shared by your teammate.</p>
              </div>
            </div>

            <form className="join-room-form" onSubmit={joinRoom} noValidate>
              <label htmlFor="room-code">Room code</label>
              <input
                id="room-code"
                value={joinCode}
                onChange={handleJoinCode}
                placeholder="ABC123"
                autoComplete="off"
                aria-invalid={joinStatus === 'error'}
                aria-describedby={joinMessage ? 'join-room-message' : undefined}
              />
              <button className="room-primary-button" type="submit">Join Room</button>
            </form>

            {joinMessage && (
              <div id="join-room-message" className={`room-message ${joinStatus}`} role={joinStatus === 'error' ? 'alert' : 'status'}>
                {joinMessage}
              </div>
            )}

          </section>
        </div>
      </main>
    </div>
  )
}

export default RoomPage
