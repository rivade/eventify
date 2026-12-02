import { Link } from "react-router";
import { useAuth0 } from "@auth0/auth0-react";
import AccountDropdown from "../account-dropdown";

export default function Header() {
  const {
    isLoading, // Loading state, the SDK needs to reach Auth0 on load
    isAuthenticated,
    error,
    loginWithRedirect: login, // Starts the login flow
    user
  } = useAuth0();

  const signup = () =>
    login({ authorizationParams: { screen_hint: "signup" } });

  if (isLoading) return "Loading...";

  return (
    
    <header className="sticky top-0 z-50 mx-auto flex h-24 w-full max-w-[1440px] items-center justify-between border-b border-line bg-cream px-6 md:px-16 box-content">
      <Link to="/" className="font-display text-4xl font-extrabold text-ink">
        eventify
      </Link>
      <p>{user?.name}</p>
      <nav className="flex items-center gap-6">
        {isAuthenticated ? (
          <>
            <AccountDropdown />

            <Link
              to="/create"
              className="rounded-md bg-muted px-6 py-3.5 text-[17px] font-bold text-cream"
            >
              Skapa event
            </Link>
          </>
        ) : (
          <>
            {error && <p>Fel: {error.message}</p>}

            <button
              className="text-[17px] font-bold text-ink"
              onClick={() => login()}
            >
              Logga in
            </button>

            <button
              className="rounded-md bg-ink px-6 py-3.5 text-[17px] font-bold text-cream"
              onClick={() => signup()}
            >
              Skapa konto
            </button>
          </>
        )}
      </nav>
    </header>
  );
}
