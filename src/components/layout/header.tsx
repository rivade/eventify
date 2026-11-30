import { Link } from 'react-router'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 mx-auto flex h-24 w-full max-w-[1440px] items-center justify-between border-b border-line bg-cream px-6 md:px-16 box-content">
      <Link to="/" className="font-display text-4xl font-extrabold text-ink">
        eventify
      </Link>
      <nav className="flex items-center gap-6">
        <Link to="/login" className="text-[17px] font-bold text-ink">
          Logga in
        </Link>
        <Link
          to="/signup"
          className="rounded-md bg-ink px-6 py-3.5 text-[17px] font-bold text-cream"
        >
          Skapa konto
        </Link>
      </nav>
    </header>
  )
}
