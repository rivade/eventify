import { useAuth0 } from "@auth0/auth0-react";
import { useId, useRef, useState } from "react";
import { Link } from "react-router";

export default function AccountDropdown() {
  const { logout } = useAuth0();
  const [isOpen, setIsOpen] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const handleLogout = async () => {
    setLogoutError(false);
    try {
      await logout({ logoutParams: { returnTo: window.location.origin } });
    } catch (error) {
      console.error("Logout failed", error);
      setLogoutError(true);
    }
  };

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          setIsOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="cursor-pointer text-[17px] font-bold text-ink hover:underline focus-visible:underline"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
      >
        Mitt konto
      </button>
      {isOpen && (
        <div
          id={menuId}
          className="absolute right-0 top-full z-50 mt-3 min-w-44 rounded-md border border-line bg-card p-2 shadow-lg"
        >
          <Link
            to="/account"
            className="block rounded px-4 py-2 text-sm font-bold text-ink hover:bg-cream focus-visible:bg-cream"
            onClick={() => setIsOpen(false)}
          >
            Konto
          </Link>
          <Link
            to="/events"
            className="block rounded px-4 py-2 text-sm font-bold text-ink hover:bg-cream focus-visible:bg-cream"
            onClick={() => setIsOpen(false)}
          >
            Mina event
          </Link>
          <button
            type="button"
            className="block w-full rounded bg-red-300 px-4 py-2 text-left text-sm font-bold text-red-950 hover:bg-red-400 focus-visible:bg-red-400"
            onClick={() => void handleLogout()}
          >
            Logga ut
          </button>
          {logoutError && (
            <p role="alert" className="px-4 py-2 text-sm text-brand">
              Kunde inte logga ut. Försök igen.
            </p>
          )}
        </div>
      )}
    </div>
  );
}