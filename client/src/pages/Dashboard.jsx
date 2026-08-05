import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import { API_ORIGIN } from "../utils/apiOrigin";
import { getCategoryMeta, STATUS_META } from "../constants/categories";
import { TrophyIcon, MapPinIcon, LogOutIcon, ArrowRightIcon } from "../components/Icons";

const formatDate = (isoString) => {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
};

const formatRelative = (isoString) => {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const hours = Math.round(diffMs / 3600000);
  if (hours < 1) return "Just now";
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api
      .get("/complaints/mine")
      .then((res) => setComplaints(res.data.complaints))
      .catch(() => setLoadError("Couldn't load your reports right now."))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <section className="mx-auto max-w-5xl px-5 py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
            DASHBOARD
          </span>
          <h1 className="mt-4 text-4xl text-asphalt dark:text-paper">
            Welcome, {user?.name?.split(" ")[0]}
          </h1>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-md border border-concrete/40 px-4 py-2.5 text-sm font-bold uppercase tracking-signage text-asphalt transition-colors hover:border-danger hover:text-danger dark:text-paper"
        >
          <LogOutIcon className="h-4 w-4" /> Log out
        </button>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_2fr]">
        {/* Profile card */}
        <div className="rounded-2xl border border-concrete/25 bg-card p-6 dark:bg-surface">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-amber font-display text-lg text-asphalt">
              {getInitials(user?.name)}
            </span>
            <div>
              <p className="font-semibold text-asphalt dark:text-paper">{user?.name}</p>
              <p className="text-sm text-asphalt/60 dark:text-paper/60">{user?.email}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-concrete">Role</dt>
              <dd className="capitalize text-asphalt dark:text-paper">{user?.role}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-concrete">Member since</dt>
              <dd className="text-asphalt dark:text-paper">{formatDate(user?.createdAt)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-concrete">Reward points</dt>
              <dd className="font-semibold text-teal">{user?.points ?? 0}</dd>
            </div>
          </dl>
        </div>

        {/* Stats + reports */}
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              to="/rewards"
              className="rounded-xl border border-concrete/25 bg-paper p-5 transition-colors hover:border-amber/60 dark:bg-asphalt"
            >
              <TrophyIcon className="h-5 w-5 text-amber" />
              <p className="mt-3 text-2xl font-semibold text-asphalt dark:text-paper">
                {user?.points ?? 0}
              </p>
              <p className="text-xs text-concrete">Reward points →</p>
            </Link>
            <div className="rounded-xl border border-concrete/25 bg-paper p-5 dark:bg-asphalt">
              <ArrowRightIcon className="h-5 w-5 text-amber" />
              <p className="mt-3 text-2xl font-semibold text-asphalt dark:text-paper">
                {loading ? "—" : complaints.length}
              </p>
              <p className="text-xs text-concrete">Reports filed</p>
            </div>
            <div className="rounded-xl border border-dashed border-concrete/40 p-5">
              <MapPinIcon className="h-5 w-5 text-concrete" />
              <p className="mt-3 text-2xl font-semibold text-concrete">—</p>
              <p className="text-xs text-concrete">Resolved nearby · Module 4</p>
            </div>
          </div>

          <div className="rounded-2xl border border-concrete/25 bg-card p-6 dark:bg-surface">
            <div className="flex items-center justify-between">
              <h2 className="text-lg normal-case tracking-normal text-asphalt dark:text-paper">
                Your reports
              </h2>
              <div className="flex gap-2">
                <Link
                  to="/map"
                  className="rounded-md border border-concrete/40 px-4 py-2 text-xs font-bold uppercase tracking-signage text-asphalt dark:text-paper"
                >
                  View map
                </Link>
                <Link
                  to="/report"
                  className="rounded-md bg-amber px-4 py-2 text-xs font-bold uppercase tracking-signage text-asphalt"
                >
                  New report
                </Link>
              </div>
            </div>

            {loading && (
              <p className="mt-4 text-sm text-concrete">Loading your reports…</p>
            )}

            {!loading && loadError && (
              <p className="mt-4 text-sm text-danger">{loadError}</p>
            )}

            {!loading && !loadError && complaints.length === 0 && (
              <p className="mt-4 text-sm text-asphalt/70 dark:text-paper/70">
                You haven't filed any reports yet. Once you do, they'll show up here with
                live status.
              </p>
            )}

            {!loading && complaints.length > 0 && (
              <ul className="mt-4 divide-y divide-concrete/20">
                {complaints.map((c) => {
                  const category = getCategoryMeta(c.category);
                  const status = STATUS_META[c.status] || STATUS_META.submitted;
                  return (
                    <li key={c.id}>
                      <Link
                        to={`/complaints/${c.id}`}
                        className="flex items-center gap-3 py-3 transition-opacity hover:opacity-80"
                      >
                        <img
                          src={`${API_ORIGIN}${c.image}`}
                          alt={c.title}
                          className="h-12 w-12 shrink-0 rounded-md object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-asphalt dark:text-paper">
                            {c.title}
                          </p>
                          <p className="flex items-center gap-1 text-xs text-concrete">
                            <category.icon className="h-3.5 w-3.5" /> {category.label} ·{" "}
                            {formatRelative(c.createdAt)}
                          </p>
                        </div>
                        <span className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-xs ${status.className}`}>
                          {status.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
