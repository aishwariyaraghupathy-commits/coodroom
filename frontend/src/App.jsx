import { useEffect, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import LandingPage from './pages/LandingPage.jsx'
import RegistrationPage from './pages/RegistrationPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import RoomPage from './pages/RoomPage.jsx'
import EditorPage from './pages/EditorPage.jsx'

function App() {
  const [route, setRoute] = useState(window.location.hash || '#top')

  useEffect(() => {
    function handleHashChange() {
      setRoute(window.location.hash || '#top')
      window.scrollTo({ top: 0 })
    }

    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  if (route === '#register') {
    return (
      <>
        <Navbar />
        <RegistrationPage />
        <Footer />
      </>
    )
  }

  if (route === '#login') {
    return (
      <>
        <Navbar />
        <LoginPage />
        <Footer />
      </>
    )
  }

  if (route === '#dashboard') {
    return <DashboardPage />
  }

  if (route === '#rooms') {
    return <RoomPage />
  }

  if (route === '#editor') {
    return <EditorPage />
  }

  return <LandingPage />
}

export default App
