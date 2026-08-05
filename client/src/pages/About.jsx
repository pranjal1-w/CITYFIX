import { Link } from "react-router-dom";
import { CheckIcon } from "../components/Icons";

const phases = [
  { n: "01", title: "Foundation", desc: "Project setup, authentication, and the base UI every other module builds on." },
  { n: "02", title: "Complaint System", desc: "Citizens report issues, pin them on a live map, and track status end to end." },
  { n: "03", title: "AI", desc: "Photo-based issue detection and a voice assistant that files complaints for you." },
  { n: "04", title: "Smart City Features", desc: "Emergency SOS, a traffic dashboard, and real-time air quality monitoring." },
  { n: "05", title: "Rewards", desc: "Points, badges and certificates for citizens whose reports get verified." },
  { n: "06", title: "Admin", desc: "A dashboard for departments to manage, analyze and resolve complaints." },
];

const principles = [
  "Clean, predictable folder structure",
  "Reusable React components",
  "REST APIs with proper error handling",
  "Modern UI with Tailwind CSS",
  "Git-friendly, incremental commits",
  "Deployment-ready from day one",
];

export default function About() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-5 pb-10 pt-16">
        <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
          ABOUT CITYFIX
        </span>
        <h1 className="mt-5 text-4xl text-asphalt dark:text-paper sm:text-5xl">
          A shorter distance between a problem and a fix.
        </h1>
        <div className="route-line my-6 w-32" />
        <p className="max-w-2xl text-base text-asphalt/70 dark:text-paper/70">
          Most civic issues don't go unresolved because no one cares — they go unresolved
          because no one knows who to tell, or what happened after they told them.
          CityFix closes that gap: one report, a clear owner, a visible status, until it's
          actually fixed.
        </p>
      </section>

      {/* Roadmap timeline */}
      <section className="mx-auto max-w-4xl px-5 py-14">
        <h2 className="text-2xl text-asphalt dark:text-paper">Where we're headed</h2>
        <p className="mt-2 text-asphalt/70 dark:text-paper/70">
          CityFix ships in six phases. This module — Foundation — is phase one.
        </p>

        <div className="mt-10 space-y-0">
          {phases.map((phase, i) => (
            <div key={phase.n} className="flex gap-5">
              <div className="flex flex-col items-center">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-xs ${
                    i === 0
                      ? "bg-amber text-asphalt"
                      : "border border-concrete/40 text-concrete"
                  }`}
                >
                  {phase.n}
                </span>
                {i !== phases.length - 1 && <div className="my-1 w-px flex-1 bg-concrete/30" />}
              </div>
              <div className="pb-10">
                <h3 className="text-lg normal-case tracking-normal text-asphalt dark:text-paper">
                  {phase.title}
                </h3>
                <p className="mt-1 text-sm text-asphalt/70 dark:text-paper/70">{phase.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Build philosophy */}
      <section className="border-t border-concrete/20 bg-card/60 py-16 dark:bg-surface/40">
        <div className="mx-auto max-w-4xl px-5">
          <h2 className="text-2xl text-asphalt dark:text-paper">Built to last past the deadline</h2>
          <p className="mt-2 max-w-xl text-asphalt/70 dark:text-paper/70">
            CityFix is built the way a production app would be — so it holds up in a demo,
            in a portfolio, and in an interview.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {principles.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm text-asphalt/80 dark:text-paper/80">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal/15 text-teal">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-16 text-center">
        <h2 className="text-2xl text-asphalt dark:text-paper">Questions about the project?</h2>
        <Link
          to="/contact"
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-amber px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt"
        >
          Get in touch
        </Link>
      </section>
    </>
  );
}
