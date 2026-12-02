import { Route, Routes } from 'react-router'
import Events from '../pages/events'
import EventForm from '../pages/eventform'
import Landing from '../pages/landing'

export default function Router() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/events" element={<Events />} />
        <Route path="/create" element={<EventForm />} />
        <Route path="/events/edit" element={<EventForm isEditing />} />
      </Routes>
    </>
  )
}
