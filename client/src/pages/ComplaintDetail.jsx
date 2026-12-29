import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { API_ORIGIN } from "../utils/apiOrigin";
import { getCategoryMeta, STATUS_META, STATUS_ORDER, SEVERITY_META } from "../constants/categories";
import { CheckIcon, MapPinIcon, ArrowRightIcon, SparkleIcon } from "../components/Icons";

const formatDateTime = (isoString) =>
  new Date(isoString).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get(`/complaints/${id}`)
      .then((res) => setComplaint(res.data.complaint))
      .catch((err) =>
        setError(
          err?.response?.status === 404
            ? "This report doesn't exist or may have been removed."
            : "Couldn't load this report right now."
        )
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center font-mono text-xs uppercase tracking-signage text-concrete">
        Loading report…
      </section>
    );
  }

  if (error || !complaint) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-2xl text-asphalt dark:text-paper">{error}</h1>
        <Link to="/map" className="mt-5 inline-block text-sm font-semibold text-amber hover:underline">
          Back to the map
        </Link>
      </section>
    );
  }

  const category = getCategoryMeta(complaint.category);
  const currentIndex = STATUS_ORDER.indexOf(complaint.status);
  const [lng, lat] = complaint.location.coordinates;

  const historyFor = (status) => complaint.statusHistory?.find((h) => h.status === status);

  return (
    <section className="mx-auto max-w-4xl px-5 py-12">
      <button
        onClick={() => navigate(-1)}
        className="text-xs font-bold uppercase tracking-signage text-concrete hover:text-amber"
      >
        ← Back
      </button>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs tracking-signage text-concrete">
            TICKET #{complaint.id.slice(-6).toUpperCase()}
          </span>
          <h1 className="mt-1 text-3xl text-asphalt dark:text-paper sm:text-4xl">{complaint.title}</h1>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-concrete/30 px-3 py-1.5 text-xs font-semibold text-asphalt dark:text-paper">
          <category.icon className="h-4 w-4 text-amber" /> {category.label}
        </span>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[1.2fr_1fr]">
        {/* Left: photo, description, location */}
        <div>
          <img
            src={`${API_ORIGIN}${complaint.image}`}
            alt={complaint.title}
            className="w-full rounded-2xl border border-concrete/25 object-cover"
          />
          <p className="mt-5 text-sm leading-relaxed text-asphalt/80 dark:text-paper/80">
            {complaint.description}
          </p>

          <div className="mt-6 flex items-center justify-between rounded-xl border border-concrete/25 bg-card p-4 dark:bg-surface">
            <div className="flex items-center gap-2 text-sm text-asphalt dark:text-paper">
              <MapPinIcon className="h-4 w-4 text-amber" />
              {complaint.location.address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`}
            </div>
            <Link
              to={`/map?lat=${lat}&lng=${lng}`}
              className="flex items-center gap-1 text-xs font-bold uppercase tracking-signage text-amber hover:underline"
            >
              View on map <ArrowRightIcon className="h-3 w-3" />
            </Link>
          </div>

          {complaint.aiDetection?.category && (
            <div className="mt-4 rounded-xl border border-amber/30 bg-amber/5 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-signage text-amber">
                <SparkleIcon className="h-3.5 w-3.5" /> AI-assisted report
              </div>
              <p className="mt-2 text-sm text-asphalt dark:text-paper">
                Detected as <span className="font-semibold">{getCategoryMeta(complaint.aiDetection.category).label}</span>{" "}
                ({complaint.aiDetection.confidence}% confidence)
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {complaint.aiDetection.severity && (
                  <span
                    className={`rounded-full px-2.5 py-1 font-mono text-xs ${SEVERITY_META[complaint.aiDetection.severity].className}`}
                  >
                    {SEVERITY_META[complaint.aiDetection.severity].label} severity
                  </span>
                )}
                {complaint.aiDetection.department && (
                  <span className="text-xs text-concrete">→ {complaint.aiDetection.department}</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: tracking timeline */}
        <div className="rounded-2xl border border-concrete/25 bg-card p-6 dark:bg-surface">
          <h2 className="text-lg normal-case tracking-normal text-asphalt dark:text-paper">
            Tracking
          </h2>
          <ol className="mt-6">
            {STATUS_ORDER.map((status, i) => {
              const meta = STATUS_META[status];
              const entry = historyFor(status);
              const completed = i <= currentIndex;
              const isCurrent = i === currentIndex;
              const isLast = i === STATUS_ORDER.length - 1;

              return (
                <li key={status} className="relative pb-8 pl-10 last:pb-0">
                  {!isLast && (
                    <span
                      className="absolute left-[15px] top-8 h-full w-px"
                      style={{ backgroundColor: completed ? meta.hex : "#888C8233" }}
                    />
                  )}
                  <span
                    className={`absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full ${
                      isCurrent ? "ring-2 ring-offset-2 ring-offset-card dark:ring-offset-surface" : ""
                    }`}
                    style={{
                      backgroundColor: completed ? meta.hex : "#888C8222",
                      color: completed ? "#FFFFFF" : "#888C82",
                      ...(isCurrent ? { "--tw-ring-color": meta.hex } : {}),
                    }}
                  >
                    {completed ? <CheckIcon className="h-4 w-4" /> : <span className="text-xs">{i + 1}</span>}
                  </span>
                  <p
                    className={`text-sm font-semibold ${
                      completed ? "text-asphalt dark:text-paper" : "text-concrete"
                    }`}
                  >
                    {meta.label}
                  </p>
                  <p className="text-xs text-concrete">
                    {entry ? formatDateTime(entry.changedAt) : "Pending"}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
