import { Route, Routes } from 'react-router'
import Events from '../pages/events'
import EventForm from '../pages/eventform'
import EventEdit from '../pages/eventedit'
import MyEvents from '../pages/my-events'
import EventView from '../pages/eventview'
import Landing from '../pages/landing'
import ProtectedRoute from './protected-route'

export default function Router() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/view/:id" element={<EventView />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/events/mine" element={<MyEvents />} />
          <Route path="/create" element={<EventForm />} />
          <Route path="/events/edit/:id" element={<EventEdit />} />
        </Route>
      </Routes>
    </>
  )
}
