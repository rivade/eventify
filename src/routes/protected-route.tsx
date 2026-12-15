import { Outlet } from 'react-router'
import { useAuth0 } from '@auth0/auth0-react'
import { useEffect } from 'react'

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0()

  useEffect(() => {
    if (isLoading || isAuthenticated) return
    void loginWithRedirect({
      appState: { returnTo: window.location.pathname + window.location.search },
    })
  }, [isAuthenticated, isLoading, loginWithRedirect])

  if (isLoading || !isAuthenticated) return <p className="mx-auto max-w-[1312px] px-6 pt-11 text-muted">Laddar...</p>
  return <Outlet />
}
