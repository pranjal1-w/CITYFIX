import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";
import { useAuth } from "../hooks/useAuth";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Map", to: "/map" },
  { label: "Traffic", to: "/traffic" },
  { label: "AQI", to: "/aqi" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const getInitials = (name = "") =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function SunIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MenuIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  );
}

function PinMark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C7.6 2 4 5.6 4 10c0 5.6 7.1 11.3 7.4 11.5a1 1 0 0 0 1.2 0C12.9 21.3 20 15.6 20 10c0-4.4-3.6-8-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" />
    </svg>
  );
}

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClasses = ({ isActive }) =>
    `text-sm font-semibold tracking-signage uppercase transition-colors ${
      isActive
        ? "text-amber"
        : "text-asphalt/70 hover:text-asphalt dark:text-paper/70 dark:hover:text-paper"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-concrete/25 bg-paper/90 backdrop-blur dark:bg-asphalt/90">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-amber text-asphalt">
            <PinMark className="h-5 w-5" />
          </span>
          <span className="font-display text-2xl uppercase tracking-signage text-asphalt dark:text-paper">
            City<span className="text-amber">Fix</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClasses} end={link.to === "/"}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/sos"
            className="rounded-md border border-danger bg-danger/10 px-3 py-2 text-sm font-bold uppercase tracking-signage text-danger transition-colors hover:bg-danger hover:text-white"
          >
            SOS
          </Link>

          <button
            onClick={toggleTheme}
            aria-label="Toggle dark and light theme"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-concrete/40 text-asphalt transition-colors hover:border-amber hover:text-amber dark:text-paper"
          >
            {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
          </button>

          {user?.role === "admin" && (
            <Link
              to="/admin"
              className="rounded-md border border-concrete/40 px-3 py-2 text-sm font-bold uppercase tracking-signage text-asphalt transition-colors hover:border-amber hover:text-amber dark:text-paper"
            >
              Admin
            </Link>
          )}

          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-amber font-display text-sm text-asphalt"
              aria-label="Go to dashboard"
            >
              {getInitials(user?.name)}
            </Link>
          ) : (
            <Link
              to="/login"
              className="rounded-md border border-concrete/40 px-4 py-2 text-sm font-bold uppercase tracking-signage text-asphalt transition-colors hover:border-amber hover:text-amber dark:text-paper"
            >
              Log in
            </Link>
          )}

          <Link
            to="/report"
            className="rounded-md bg-amber px-4 py-2 text-sm font-bold uppercase tracking-signage text-asphalt transition-transform hover:-translate-y-0.5"
          >
            Report an Issue
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="flex h-10 w-10 items-center justify-center text-asphalt dark:text-paper md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile panel */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-concrete/25 bg-paper px-5 py-4 dark:bg-asphalt md:hidden"
        >
          <div className="flex flex-col gap-4">
            <Link
              to="/sos"
              onClick={() => setMobileOpen(false)}
              className="w-fit rounded-md border border-danger bg-danger/10 px-3 py-1.5 text-sm font-bold uppercase tracking-signage text-danger"
            >
              SOS
            </Link>

            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={linkClasses}
                end={link.to === "/"}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 text-sm font-semibold tracking-signage uppercase text-asphalt/70 dark:text-paper/70"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber font-display text-[10px] text-asphalt">
                  {getInitials(user?.name)}
                </span>
                Dashboard
              </Link>
            ) : (
              <NavLink to="/login" className={linkClasses} onClick={() => setMobileOpen(false)}>
                Log in
              </NavLink>
            )}

            {user?.role === "admin" && (
              <NavLink to="/admin" className={linkClasses} onClick={() => setMobileOpen(false)}>
                Admin
              </NavLink>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 text-sm font-semibold uppercase tracking-signage text-asphalt dark:text-paper"
              >
                {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </button>
              <Link
                to="/report"
                onClick={() => setMobileOpen(false)}
                className="rounded-md bg-amber px-4 py-2 text-sm font-bold uppercase tracking-signage text-asphalt"
              >
                Report
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
