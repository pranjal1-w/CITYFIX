import { Link } from "react-router-dom";
import StatusTicker from "../components/StatusTicker";
import { CATEGORIES } from "../constants/categories";
import {
  CameraIcon,
  MicIcon,
  MapPinIcon,
  ClockIcon,
  SirenIcon,
  TrafficConeIcon,
  WindIcon,
  TrophyIcon,
  DashboardIcon,
  ArrowRightIcon,
} from "../components/Icons";

const steps = [
  { n: "01", label: "Submitted", desc: "Citizen files a report with a photo, category and GPS location." },
  { n: "02", label: "Verified", desc: "AI checks the image and severity, then routes it to the right department." },
  { n: "03", label: "In Progress", desc: "The department picks it up — status updates in real time." },
  { n: "04", label: "Resolved", desc: "Citizen confirms the fix and earns reward points." },
];

const features = [
  { icon: CameraIcon, title: "AI Complaint Detection", desc: "Upload a photo — AI identifies the issue type and severity automatically." },
  { icon: MicIcon, title: "Voice Assistant", desc: "Speak your complaint in your own words; it's transcribed and filed for you." },
  { icon: MapPinIcon, title: "Live Map & Heatmap", desc: "See nearby complaints and hotspots on an interactive city map.", to: "/map" },
  { icon: ClockIcon, title: "Complaint Tracking", desc: "Follow every report from submitted to resolved, step by step." },
  { icon: SirenIcon, title: "Emergency SOS", desc: "One tap to alert police, ambulance or fire with your live location.", to: "/sos" },
  { icon: TrafficConeIcon, title: "Traffic Dashboard", desc: "Live traffic, route suggestions and accident reports for your area.", to: "/traffic" },
  { icon: WindIcon, title: "AQI Dashboard", desc: "Pollution, temperature and humidity — with practical health advice.", to: "/aqi" },
  { icon: TrophyIcon, title: "Citizen Rewards", desc: "Earn points, badges and certificates for verified reports.", to: "/rewards" },
  { icon: DashboardIcon, title: "Admin Dashboard", desc: "Departments manage, analyze and resolve complaints from one place.", to: "/admin" },
];

export default function Home() {
  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section id="hero" className="mx-auto max-w-6xl px-5 pb-16 pt-14 md:pt-20">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
              CIVIC INFRASTRUCTURE, FIXED FASTER
            </span>
            <h1 className="mt-5 text-5xl leading-[0.95] text-asphalt dark:text-paper sm:text-6xl">
              Report it.
              <br />
              Track it.
              <br />
              <span className="text-amber">Fixed.</span>
            </h1>
            <div className="route-line my-6 w-32" />
            <p className="max-w-md text-base text-asphalt/70 dark:text-paper/70">
              CityFix turns a pothole, a leaking pipe or a broken street light into a
              tracked ticket your local department can act on — verified by AI, followed
              through to resolution.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 rounded-md bg-amber px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt transition-transform hover:-translate-y-0.5"
              >
                Report an Issue <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-md border border-concrete/40 px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt transition-colors hover:border-amber hover:text-amber dark:text-paper"
              >
                How it works
              </Link>
            </div>
          </div>

          {/* Illustrative live-status card */}
          <div className="relative">
            <div
              className="absolute inset-0 -z-10 rounded-2xl opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(#888C82 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />
            <div className="ml-auto max-w-sm rounded-2xl border border-concrete/30 bg-card p-5 shadow-xl dark:bg-surface">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-concrete">TICKET #CF-1042</span>
                <span className="rounded-full bg-teal/15 px-2.5 py-1 font-mono text-xs font-medium text-teal">
                  IN PROGRESS
                </span>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber/15 text-amber">
                  <TrafficConeIcon className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-semibold text-asphalt dark:text-paper">Pothole — MG Road</p>
                  <p className="flex items-center gap-1 text-xs text-concrete">
                    <MapPinIcon className="h-3.5 w-3.5" /> 0.4 km away
                  </p>
                </div>
              </div>
              <div className="mt-5 space-y-2">
                {["Submitted", "Verified", "In Progress"].map((s) => (
                  <div key={s} className="flex items-center gap-2 text-xs text-asphalt/70 dark:text-paper/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal" /> {s}
                  </div>
                ))}
                <div className="flex items-center gap-2 text-xs text-concrete">
                  <span className="h-1.5 w-1.5 rounded-full border border-concrete" /> Resolved
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <StatusTicker />

      {/* ---------------- How it works ---------------- */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl text-asphalt dark:text-paper">How CityFix Works</h2>
        <p className="mt-2 max-w-lg text-asphalt/70 dark:text-paper/70">
          Every report moves through the same four checkpoints, so you always know where it stands.
        </p>

        <div className="relative mt-12">
          <div className="route-line absolute left-0 right-0 top-6 hidden md:block" />
          <div className="grid gap-8 md:grid-cols-4">
            {steps.map((step) => (
              <div key={step.n} className="relative bg-paper pr-4 dark:bg-asphalt">
                <span className="font-display text-3xl text-amber">{step.n}</span>
                <h3 className="mt-3 text-lg normal-case tracking-normal text-asphalt dark:text-paper">
                  {step.label}
                </h3>
                <p className="mt-2 text-sm text-asphalt/70 dark:text-paper/70">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section id="features" className="border-t border-concrete/20 bg-card/60 py-20 dark:bg-surface/40">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-3xl text-asphalt dark:text-paper">Everything the city needs</h2>
          <p className="mt-2 max-w-lg text-asphalt/70 dark:text-paper/70">
            Twelve modules, one platform — from first report to resolved ticket.
          </p>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, desc, to }) => (
              <div
                key={title}
                className="rounded-xl border border-concrete/25 bg-paper p-5 transition-colors hover:border-amber/60 dark:bg-asphalt"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber/15 text-amber">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base normal-case tracking-normal text-asphalt dark:text-paper">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm text-asphalt/70 dark:text-paper/70">{desc}</p>
                {to && (
                  <Link
                    to={to}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-signage text-amber hover:underline"
                  >
                    View live <ArrowRightIcon className="h-3 w-3" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Report CTA ---------------- */}
      <section id="report" className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-3xl text-asphalt dark:text-paper">What you can report</h2>
            <p className="mt-2 max-w-md text-asphalt/70 dark:text-paper/70">
              Five categories cover most everyday civic issues. Pick one, add a photo and
              your location — CityFix handles the rest.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {CATEGORIES.map(({ value, icon: Icon, label }) => (
                <span
                  key={value}
                  className="flex items-center gap-2 rounded-full border border-concrete/30 px-4 py-2 text-sm text-asphalt dark:text-paper"
                >
                  <Icon className="h-4 w-4 text-amber" /> {label}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-concrete/25 bg-card p-6 dark:bg-surface">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs tracking-signage text-concrete">READY WHEN YOU ARE</span>
              <span className="rounded-full bg-teal/15 px-2.5 py-1 font-mono text-xs text-teal">
                LIVE
              </span>
            </div>
            <p className="mt-4 text-sm text-asphalt/70 dark:text-paper/70">
              Pick a category, snap a photo, and share your location. Filing a report takes
              about a minute — you'll need to be logged in so you can track it afterward.
            </p>
            <Link
              to="/report"
              className="mt-5 flex items-center justify-center gap-2 rounded-md bg-amber px-4 py-3 text-sm font-bold uppercase tracking-signage text-asphalt transition-transform hover:-translate-y-0.5"
            >
              Start a report <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- CTA band ---------------- */}
      <section className="bg-amber">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-14 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="max-w-md text-3xl text-asphalt">Your city changes when you speak up.</h2>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/about"
              className="rounded-md bg-asphalt px-5 py-3 text-sm font-bold uppercase tracking-signage text-paper"
            >
              Learn how it works
            </Link>
            <Link
              to="/contact"
              className="rounded-md border border-asphalt px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt"
            >
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
