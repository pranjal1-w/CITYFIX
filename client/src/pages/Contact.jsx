import { useState } from "react";
import { MailIcon, PhoneIcon, MapPinIcon } from "../components/Icons";

const initialForm = { name: "", email: "", subject: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle"); // idle | sending | sent

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus("sending");

    // NOTE: no backend /api/contact route exists yet (that's a later module).
    // This simulates a network round-trip so the form is demoable end to end today.
    setTimeout(() => {
      setStatus("sent");
      setForm(initialForm);
    }, 900);
  };

  return (
    <section className="mx-auto max-w-5xl px-5 py-16">
      <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        GET IN TOUCH
      </span>
      <h1 className="mt-5 text-4xl text-asphalt dark:text-paper sm:text-5xl">
        Tell us what needs fixing.
      </h1>
      <div className="route-line my-6 w-32" />

      <div className="mt-10 grid gap-12 md:grid-cols-[1.1fr_1fr]">
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="text-xs font-semibold uppercase tracking-signage text-concrete">
                Name
              </label>
              <input
                id="name"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-md border border-concrete/35 bg-card px-3 py-2.5 text-sm text-asphalt outline-none focus:border-amber dark:bg-surface dark:text-paper"
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor="email" className="text-xs font-semibold uppercase tracking-signage text-concrete">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-md border border-concrete/35 bg-card px-3 py-2.5 text-sm text-asphalt outline-none focus:border-amber dark:bg-surface dark:text-paper"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="subject" className="text-xs font-semibold uppercase tracking-signage text-concrete">
              Subject
            </label>
            <input
              id="subject"
              name="subject"
              required
              value={form.subject}
              onChange={handleChange}
              className="mt-1.5 w-full rounded-md border border-concrete/35 bg-card px-3 py-2.5 text-sm text-asphalt outline-none focus:border-amber dark:bg-surface dark:text-paper"
              placeholder="What's this about?"
            />
          </div>

          <div>
            <label htmlFor="message" className="text-xs font-semibold uppercase tracking-signage text-concrete">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              required
              rows={5}
              value={form.message}
              onChange={handleChange}
              className="mt-1.5 w-full rounded-md border border-concrete/35 bg-card px-3 py-2.5 text-sm text-asphalt outline-none focus:border-amber dark:bg-surface dark:text-paper"
              placeholder="Tell us more..."
            />
          </div>

          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full rounded-md bg-amber px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt transition-opacity disabled:opacity-60 sm:w-auto"
          >
            {status === "sending" ? "Sending..." : "Send message"}
          </button>

          {status === "sent" && (
            <p className="text-sm font-medium text-teal">
              Thanks — your message has been noted. We'll get back to you soon.
            </p>
          )}
        </form>

        {/* Info column */}
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-concrete/25 bg-card p-4 dark:bg-surface">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-amber">
              <MailIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-asphalt dark:text-paper">Email</p>
              <p className="text-sm text-asphalt/70 dark:text-paper/70">support@cityfix.app</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-concrete/25 bg-card p-4 dark:bg-surface">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-amber">
              <PhoneIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-asphalt dark:text-paper">Helpline</p>
              <p className="text-sm text-asphalt/70 dark:text-paper/70">+91 90000 00000</p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-concrete/25 bg-card p-4 dark:bg-surface">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-amber">
              <MapPinIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-asphalt dark:text-paper">Office</p>
              <p className="text-sm text-asphalt/70 dark:text-paper/70">
                CityFix HQ, Civic Tech Park, New Delhi
              </p>
            </div>
          </div>

          <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-concrete/40 text-center text-xs text-concrete">
            Live map arrives in Module 4
          </div>
        </div>
      </div>
    </section>
  );
}
