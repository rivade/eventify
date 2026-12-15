import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Auth0Provider, type AppState } from '@auth0/auth0-react'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()

  return (
    <Auth0Provider
      domain={import.meta.env.VITE_AUTH0_DOMAIN}
      clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
      authorizationParams={{
        redirect_uri: window.location.origin,
        audience: import.meta.env.VITE_AUTH0_AUDIENCE ?? 'https://api.eventify.com',
      }}
      onRedirectCallback={(appState?: AppState) => navigate(appState?.returnTo || '/', { replace: true })}
    >
      {children}
    </Auth0Provider>
  )
}
