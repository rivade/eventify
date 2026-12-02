import { Route, Routes } from 'react-router'
import Footer from './components/layout/footer'
import Header from './components/layout/header'
import Events from './pages/events'
import Landing from './pages/landing'

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/events" element={<Events />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
