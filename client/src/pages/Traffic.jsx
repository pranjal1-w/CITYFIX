import { useEffect, useState } from "react";
import { GoogleMap, useJsApiLoader, Marker, TrafficLayer, DirectionsRenderer } from "@react-google-maps/api";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { MapPinIcon, AlertTriangleIcon, NavigationIcon, XIcon, ClockIcon } from "../components/Icons";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const DEFAULT_CENTER = { lat: 28.6139, lng: 77.209 }; // New Delhi
const mapContainerStyle = { width: "100%", height: "100%" };

const SEVERITY_STYLE = {
  minor: { label: "Minor", className: "bg-concrete/15 text-concrete" },
  moderate: { label: "Moderate", className: "bg-amber/15 text-amber-dark" },
  severe: { label: "Severe", className: "bg-danger/15 text-danger" },
};

const formatWhen = (isoString) =>
  new Date(isoString).toLocaleString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });

export default function Traffic() {
  const { isAuthenticated } = useAuth();
  const { isLoaded, loadError } = useJsApiLoader({
    id: "cityfix-google-maps",
    googleMapsApiKey: GOOGLE_MAPS_API_KEY || "",
  });

  const [showTraffic, setShowTraffic] = useState(true);

  const [accidents, setAccidents] = useState([]);
  const [loadingAccidents, setLoadingAccidents] = useState(true);
  const [accidentsError, setAccidentsError] = useState("");

  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [directions, setDirections] = useState(null);
  const [routeSummary, setRouteSummary] = useState(null);
  const [routeError, setRouteError] = useState("");
  const [routing, setRouting] = useState(false);

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportForm, setReportForm] = useState({ description: "", severity: "minor" });
  const [reportError, setReportError] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);

  useEffect(() => {
    locate();
    fetchAccidents();
  }, []);

  const fetchAccidents = () => {
    setLoadingAccidents(true);
    setAccidentsError("");
    api
      .get("/traffic/accidents")
      .then((res) => setAccidents(res.data.reports))
      .catch(() => setAccidentsError("Couldn't load recent accident reports."))
      .finally(() => setLoadingAccidents(false));
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setLocationError("Your browser doesn't support location access");
      return;
    }
    setLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocationError("Couldn't get your location");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const getDirections = (e) => {
    e.preventDefault();
    setRouteError("");

    const originValue = origin.trim() || userLocation;
    if (!originValue) {
      setRouteError("Enter a starting point or share your location first");
      return;
    }
    if (!destination.trim()) {
      setRouteError("Enter a destination");
      return;
    }

    setRouting(true);
    const directionsService = new window.google.maps.DirectionsService();
    directionsService.route(
      {
        origin: originValue,
        destination: destination.trim(),
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        setRouting(false);
        if (status === "OK") {
          setDirections(result);
          const leg = result.routes[0]?.legs[0];
          setRouteSummary(leg ? { distance: leg.distance.text, duration: leg.duration.text } : null);
        } else {
          setRouteError("Couldn't find a route between those points");
          setDirections(null);
          setRouteSummary(null);
        }
      }
    );
  };

  const clearRoute = () => {
    setDirections(null);
    setRouteSummary(null);
    setOrigin("");
    setDestination("");
    setRouteError("");
  };

  const submitAccidentReport = async (e) => {
    e.preventDefault();
    setReportError("");

    if (!reportForm.description.trim()) {
      setReportError("Please describe what happened");
      return;
    }
    if (!userLocation) {
      setReportError("Location is needed — tap Locate above first");
      return;
    }

    setReportSubmitting(true);
    try {
      await api.post("/traffic/accidents", {
        description: reportForm.description,
        severity: reportForm.severity,
        lat: userLocation.lat,
        lng: userLocation.lng,
      });
      setReportForm({ description: "", severity: "minor" });
      setShowReportForm(false);
      fetchAccidents();
    } catch (err) {
      setReportError(err?.response?.data?.message || "Couldn't submit — try again");
    } finally {
      setReportSubmitting(false);
    }
  };

  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <section className="mx-auto max-w-xl px-5 py-20 text-center">
        <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
          SETUP NEEDED
        </span>
        <h1 className="mt-5 text-3xl text-asphalt dark:text-paper">Add a Google Maps API key</h1>
        <p className="mt-4 text-sm text-asphalt/70 dark:text-paper/70">
          The traffic dashboard uses the same key as the live map. Add it to{" "}
          <code className="rounded bg-card px-1.5 py-0.5 text-xs dark:bg-surface">client/.env</code>{" "}
          as <code className="rounded bg-card px-1.5 py-0.5 text-xs dark:bg-surface">VITE_GOOGLE_MAPS_API_KEY</code> and restart the dev server.
        </p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="text-3xl text-asphalt dark:text-paper">Map failed to load</h1>
        <p className="mt-4 text-sm text-danger">Double check your Google Maps API key is valid.</p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        TRAFFIC
      </span>
      <h1 className="mt-4 text-4xl text-asphalt dark:text-paper">Get there without the guesswork</h1>
      <p className="mt-2 max-w-lg text-asphalt/70 dark:text-paper/70">
        Live traffic conditions, turn-by-turn routing, and recent accident reports from
        other citizens.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        {/* Left: controls */}
        <div className="space-y-5">
          {/* Route planner */}
          <form onSubmit={getDirections} className="rounded-2xl border border-concrete/25 bg-card p-5 dark:bg-surface">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-signage text-concrete">
              <NavigationIcon className="h-4 w-4" /> Plan a route
            </h2>
            <div className="mt-3 space-y-2">
              <input
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder={userLocation ? "From (blank = my location)" : "From"}
                className="w-full rounded-md border border-concrete/35 bg-paper px-3 py-2 text-sm text-asphalt outline-none focus:border-amber dark:bg-asphalt dark:text-paper"
              />
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="To"
                required
                className="w-full rounded-md border border-concrete/35 bg-paper px-3 py-2 text-sm text-asphalt outline-none focus:border-amber dark:bg-asphalt dark:text-paper"
              />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="submit"
                disabled={routing}
                className="flex-1 rounded-md bg-amber px-4 py-2.5 text-sm font-bold uppercase tracking-signage text-asphalt disabled:opacity-60"
              >
                {routing ? "Routing..." : "Get directions"}
              </button>
              {directions && (
                <button
                  type="button"
                  onClick={clearRoute}
                  className="rounded-md border border-concrete/40 px-3 text-asphalt dark:text-paper"
                  aria-label="Clear route"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              )}
            </div>
            {routeError && <p className="mt-2 text-xs text-danger">{routeError}</p>}
            {routeSummary && (
              <p className="mt-3 rounded-md bg-teal/10 px-3 py-2 text-sm text-teal">
                {routeSummary.distance} · {routeSummary.duration}
              </p>
            )}
            <button
              type="button"
              onClick={locate}
              disabled={locating}
              className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-concrete hover:text-amber disabled:opacity-60"
            >
              <MapPinIcon className="h-3.5 w-3.5" />
              {locating ? "Locating..." : userLocation ? "Location ready" : "Use my location"}
            </button>
            {locationError && <p className="mt-1 text-xs text-danger">{locationError}</p>}
          </form>

          {/* Traffic layer toggle */}
          <label className="flex items-center justify-between rounded-2xl border border-concrete/25 bg-card p-5 dark:bg-surface">
            <span className="text-sm font-semibold text-asphalt dark:text-paper">Live traffic</span>
            <input
              type="checkbox"
              checked={showTraffic}
              onChange={(e) => setShowTraffic(e.target.checked)}
              className="h-5 w-5 accent-amber"
            />
          </label>

          {/* Accident reporting */}
          <div className="rounded-2xl border border-danger/25 bg-card p-5 dark:bg-surface">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-signage text-danger">
                <AlertTriangleIcon className="h-4 w-4" /> Accidents
              </h2>
              {isAuthenticated && (
                <button
                  onClick={() => setShowReportForm((prev) => !prev)}
                  className="text-xs font-bold uppercase tracking-signage text-amber"
                >
                  {showReportForm ? "Cancel" : "Report"}
                </button>
              )}
            </div>

            {showReportForm && (
              <form onSubmit={submitAccidentReport} className="mt-3 space-y-2">
                <textarea
                  value={reportForm.description}
                  onChange={(e) => setReportForm((prev) => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  required
                  maxLength={300}
                  placeholder="What happened?"
                  className="w-full rounded-md border border-concrete/35 bg-paper px-3 py-2 text-sm text-asphalt outline-none focus:border-amber dark:bg-asphalt dark:text-paper"
                />
                <div className="flex gap-2">
                  {["minor", "moderate", "severe"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setReportForm((prev) => ({ ...prev, severity: s }))}
                      className={`flex-1 rounded-md border px-2 py-1.5 text-xs font-semibold capitalize ${
                        reportForm.severity === s
                          ? "border-danger bg-danger/10 text-danger"
                          : "border-concrete/30 text-concrete"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {reportError && <p className="text-xs text-danger">{reportError}</p>}
                <button
                  type="submit"
                  disabled={reportSubmitting}
                  className="w-full rounded-md bg-danger px-4 py-2 text-sm font-bold uppercase tracking-signage text-white disabled:opacity-60"
                >
                  {reportSubmitting ? "Submitting..." : "Submit report"}
                </button>
              </form>
            )}

            {!loadingAccidents && accidentsError && (
              <p className="mt-3 text-xs text-danger">{accidentsError}</p>
            )}

            {!loadingAccidents && !accidentsError && (
              <ul className="mt-3 max-h-48 space-y-2 overflow-y-auto">
                {accidents.length === 0 && (
                  <li className="text-xs text-concrete">No recent accident reports nearby.</li>
                )}
                {accidents.map((a) => (
                  <li key={a.id} className="flex items-start gap-2 text-xs">
                    <span
                      className={`mt-0.5 rounded-full px-1.5 py-0.5 font-mono ${SEVERITY_STYLE[a.severity].className}`}
                    >
                      {SEVERITY_STYLE[a.severity].label}
                    </span>
                    <span className="flex-1 text-asphalt/80 dark:text-paper/80">{a.description}</span>
                    <span className="flex shrink-0 items-center gap-1 text-concrete">
                      <ClockIcon className="h-3 w-3" /> {formatWhen(a.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right: map */}
        <div className="h-[65vh] min-h-[420px] overflow-hidden rounded-2xl border border-concrete/25 lg:h-auto">
          {!isLoaded ? (
            <div className="flex h-full items-center justify-center bg-card font-mono text-xs uppercase tracking-signage text-concrete dark:bg-surface">
              Loading map…
            </div>
          ) : (
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={userLocation || DEFAULT_CENTER}
              zoom={userLocation ? 13 : 12}
              options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
            >
              {showTraffic && <TrafficLayer />}

              {userLocation && !directions && <Marker position={userLocation} />}

              {directions && <DirectionsRenderer directions={directions} options={{ suppressMarkers: false }} />}

              {accidents.map((a) => (
                <Marker
                  key={a.id}
                  position={{ lat: a.location.coordinates[1], lng: a.location.coordinates[0] }}
                  icon={
                    window.google && {
                      path: window.google.maps.SymbolPath.CIRCLE,
                      fillColor: "#D64545",
                      fillOpacity: 1,
                      strokeColor: "#FFFFFF",
                      strokeWeight: 2,
                      scale: 8,
                    }
                  }
                  title={a.description}
                />
              ))}
            </GoogleMap>
          )}
        </div>
      </div>
    </section>
  );
}
