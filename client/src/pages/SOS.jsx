import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { EMERGENCY_CONTACTS, UNIFIED_EMERGENCY_NUMBER } from "../constants/emergency";
import { MapPinIcon, ShareIcon, CopyIcon, ClockIcon } from "../components/Icons";

const formatWhen = (isoString) =>
  new Date(isoString).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export default function SOS() {
  const { isAuthenticated } = useAuth();

  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [alerts, setAlerts] = useState([]);
  const [loadingAlerts, setLoadingAlerts] = useState(isAuthenticated);
  const [alertsError, setAlertsError] = useState("");
  const [logError, setLogError] = useState("");
  const [copied, setCopied] = useState(false);

  // Best-effort, silent location capture on load so it's ready the moment it's needed
  useEffect(() => {
    locate();
    if (!isAuthenticated) return;
    api
      .get("/sos/mine")
      .then((res) => setAlerts(res.data.alerts))
      .catch(() => setAlertsError("Couldn't load your alert history."))
      .finally(() => setLoadingAlerts(false));
  }, [isAuthenticated]);

  const locate = () => {
    if (!navigator.geolocation) {
      setLocationError("Your browser doesn't support location access");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocationError("Couldn't get your location — you can still call directly");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Logs the alert for the citizen's own record — never blocks or delays the actual call.
  // Skipped entirely when logged out; the call button itself works regardless.
  const logAlert = (type) => {
    if (!isAuthenticated) return;
    setLogError("");
    api
      .post("/sos", { type, lat: location?.lat, lng: location?.lng })
      .then((res) => setAlerts((prev) => [res.data.alert, ...prev]))
      .catch(() => setLogError("Couldn't save this alert to your history."));
  };

  const mapsUrl = location ? `https://www.google.com/maps?q=${location.lat},${location.lng}` : null;
  const shareText = mapsUrl ? `I need help. My live location: ${mapsUrl}` : "I need help.";

  const shareNative = async () => {
    try {
      await navigator.share({ title: "CityFix SOS", text: shareText, url: mapsUrl || undefined });
    } catch {
      // the person cancelled the share sheet — not an error worth surfacing
    }
  };

  const copyLocation = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard access denied — WhatsApp/native share are still available
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <span className="inline-block rounded-full border border-danger/50 px-3 py-1 font-mono text-xs tracking-signage text-danger">
        EMERGENCY
      </span>
      <h1 className="mt-4 text-4xl text-asphalt dark:text-paper">Get help now</h1>
      <p className="mt-2 max-w-lg text-sm text-asphalt/70 dark:text-paper/70">
        Tap a service below to call them directly — that button places a real phone call.
        CityFix logs the alert for your own records, but it doesn't contact emergency
        services on its own.
      </p>

      {/* Emergency contacts */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {EMERGENCY_CONTACTS.map(({ type, label, number, icon: Icon }) => (
          <div
            key={type}
            className="rounded-2xl border border-danger/30 bg-card p-5 text-center dark:bg-surface"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
              <Icon className="h-6 w-6" />
            </span>
            <p className="mt-3 font-semibold text-asphalt dark:text-paper">{label}</p>
            <p className="font-mono text-2xl text-danger">{number}</p>
            <a
              href={`tel:${number}`}
              onClick={() => logAlert(type)}
              className="mt-3 block rounded-md bg-danger px-4 py-2.5 text-sm font-bold uppercase tracking-signage text-white"
            >
              Call now
            </a>
          </div>
        ))}
      </div>

      <p className="mt-3 text-center text-xs text-concrete">
        Not sure which service you need? Call the unified emergency number:{" "}
        <a href={`tel:${UNIFIED_EMERGENCY_NUMBER}`} className="font-semibold text-danger hover:underline">
          {UNIFIED_EMERGENCY_NUMBER}
        </a>
      </p>

      {/* Share location */}
      <div className="mt-10 rounded-2xl border border-concrete/25 bg-card p-6 dark:bg-surface">
        <div className="flex items-center justify-between">
          <h2 className="text-lg normal-case tracking-normal text-asphalt dark:text-paper">
            Share your location
          </h2>
          <button
            onClick={locate}
            disabled={locating}
            className="text-xs font-bold uppercase tracking-signage text-amber disabled:opacity-60"
          >
            {locating ? "Locating..." : location ? "Update" : "Get location"}
          </button>
        </div>

        {location ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-teal">
            <MapPinIcon className="h-4 w-4" /> Location ready ({location.lat.toFixed(4)},{" "}
            {location.lng.toFixed(4)})
          </p>
        ) : (
          <p className="mt-2 text-sm text-concrete">
            {locationError || "Fetching your location..."}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          {typeof navigator.share === "function" && (
            <button
              onClick={shareNative}
              className="flex items-center gap-2 rounded-md bg-amber px-4 py-2.5 text-sm font-bold uppercase tracking-signage text-asphalt"
            >
              <ShareIcon className="h-4 w-4" /> Share
            </button>
          )}
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-md border border-concrete/40 px-4 py-2.5 text-sm font-bold uppercase tracking-signage text-asphalt dark:text-paper"
          >
            WhatsApp
          </a>
          <button
            onClick={copyLocation}
            className="flex items-center gap-2 rounded-md border border-concrete/40 px-4 py-2.5 text-sm font-bold uppercase tracking-signage text-asphalt dark:text-paper"
          >
            <CopyIcon className="h-4 w-4" /> {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      {/* Recent alerts */}
      {isAuthenticated ? (
        <div className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-signage text-concrete">
            Recent alerts
          </h2>
          {loadingAlerts && <p className="mt-3 text-sm text-concrete">Loading alerts…</p>}
          {!loadingAlerts && alertsError && <p className="mt-3 text-sm text-danger">{alertsError}</p>}
          {!loadingAlerts && !alertsError && alerts.length === 0 && (
            <p className="mt-3 text-sm text-concrete">No saved alerts yet.</p>
          )}
          {!loadingAlerts && !alertsError && alerts.length > 0 && (
            <ul className="mt-3 space-y-2">
              {alerts.map((a) => {
                const meta = EMERGENCY_CONTACTS.find((c) => c.type === a.type);
                return (
                  <li
                    key={a.id}
                    className="flex items-center gap-2 text-sm text-asphalt/70 dark:text-paper/70"
                  >
                    <ClockIcon className="h-4 w-4 text-concrete" />
                    {meta?.label || a.type} — {formatWhen(a.createdAt)}
                  </li>
                );
              })}
            </ul>
          )}
          {logError && <p className="mt-3 text-sm text-danger">{logError}</p>}
        </div>
      ) : (
        <p className="mt-8 text-center text-xs text-concrete">
          <Link to="/login" className="font-semibold text-amber hover:underline">
            Log in
          </Link>{" "}
          to keep a record of your alerts.
        </p>
      )}
    </section>
  );
}
