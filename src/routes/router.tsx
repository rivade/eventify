import { Route, Routes } from 'react-router'
import Events from '../pages/events'
import Landing from '../pages/landing'

export default function Router() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/events" element={<Events />} />
      </Routes>
    </>
  )
}