import { Link } from "react-router-dom";

function PinMark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2C7.6 2 4 5.6 4 10c0 5.6 7.1 11.3 7.4 11.5a1 1 0 0 0 1.2 0C12.9 21.3 20 15.6 20 10c0-4.4-3.6-8-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" />
    </svg>
  );
}

const socials = [
  { label: "X", href: "#", path: "M4 4l16 16M20 4L4 20" },
  { label: "Instagram", href: "#", path: "M4 4h16v16H4z" },
  { label: "GitHub", href: "#", path: "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.93 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.83-2.34 4.68-4.57 4.92.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" },
];

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const featureLinks = [
  { label: "AI Complaint Detection", to: "/#features" },
  { label: "Live Map & Heatmap", to: "/#features" },
  { label: "Citizen Rewards", to: "/#features" },
  { label: "Emergency SOS", to: "/#features" },
];

export default function Footer() {
  return (
    <footer className="border-t border-concrete/25 bg-paper dark:bg-asphalt">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-amber text-asphalt">
              <PinMark className="h-5 w-5" />
            </span>
            <span className="font-display text-2xl uppercase tracking-signage text-asphalt dark:text-paper">
              City<span className="text-amber">Fix</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-asphalt/70 dark:text-paper/70">
            Report it. Track it. Fixed. — a civic platform that connects citizens directly
            to the departments that resolve their city's problems.
          </p>
          <p className="mt-2 max-w-xs text-sm text-concrete">
            शिकायत दर्ज करें, समाधान तक ट्रैक करें।
          </p>
          <div className="mt-5 flex gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-concrete/40 text-asphalt/70 transition-colors hover:border-amber hover:text-amber dark:text-paper/70"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                  <path d={s.path} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm uppercase tracking-signage text-concrete">Navigate</h3>
          <ul className="mt-4 space-y-3">
            {quickLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-sm text-asphalt/80 transition-colors hover:text-amber dark:text-paper/80"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm uppercase tracking-signage text-concrete">Platform</h3>
          <ul className="mt-4 space-y-3">
            {featureLinks.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  className="text-sm text-asphalt/80 transition-colors hover:text-amber dark:text-paper/80"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-concrete/25">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-concrete sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} CityFix. Built for a cleaner, safer city.</span>
          <span>Module 1 — Project Setup</span>
        </div>
      </div>
    </footer>
  );
}
