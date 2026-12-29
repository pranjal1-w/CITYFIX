import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { GoogleMap, useJsApiLoader, Marker, InfoWindow, HeatmapLayer, Circle } from "@react-google-maps/api";
import api from "../services/api";
import { API_ORIGIN } from "../utils/apiOrigin";
import { CATEGORIES, getCategoryMeta, STATUS_META } from "../constants/categories";
import { MapPinIcon } from "../components/Icons";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const LIBRARIES = ["visualization"];
const NEARBY_RADIUS_METERS = 5000;
const DEFAULT_CENTER = { lat: 28.6139, lng: 77.209 }; // New Delhi — same city used on the Contact page
const parseFocusCoordinate = (value) =>
  value === null || value.trim() === "" ? Number.NaN : Number(value);

const mapContainerStyle = { width: "100%", height: "100%" };

const mapOptions = {
  disableDefaultUI: false,
  streetViewControl: false,
  fullscreenControl: false,
  mapTypeControl: false,
  styles: [
    // A muted, low-saturation base so the amber/teal status pins stay the focal point
    { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
    { featureType: "transit", elementType: "labels", stylers: [{ visibility: "off" }] },
  ],
};

export default function MapView() {
  const [searchParams] = useSearchParams();
  const focusLat = parseFocusCoordinate(searchParams.get("lat"));
  const focusLng = parseFocusCoordinate(searchParams.get("lng"));
  const hasFocus =
    Number.isFinite(focusLat) &&
    Number.isFinite(focusLng) &&
    focusLat >= -90 &&
    focusLat <= 90 &&
    focusLng >= -180 &&
    focusLng <= 180;

  const { isLoaded, loadError } = useJsApiLoader({
    id: "cityfix-google-maps",
    googleMapsApiKey: GOOGLE_MAPS_API_KEY || "",
    libraries: LIBRARIES,
  });

  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [nearby, setNearby] = useState(null);
  const [nearbyError, setNearbyError] = useState("");
  const [useNearby, setUseNearby] = useState(false);

  const [activeCategories, setActiveCategories] = useState(() => new Set(CATEGORIES.map((c) => c.value)));
  const [viewMode, setViewMode] = useState("markers"); // "markers" | "heatmap"
  const [selected, setSelected] = useState(null);

  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  // Load every public complaint once — this powers the default (non-nearby) view
  useEffect(() => {
    api
      .get("/complaints")
      .then((res) => setComplaints(res.data.complaints))
      .catch(() => setFetchError("Couldn't load complaints right now."))
      .finally(() => setLoadingComplaints(false));
  }, []);

  // Whenever "nearby only" is on and we know the user's location, (re)fetch the geospatial subset
  useEffect(() => {
    if (!useNearby || !userLocation) return;
    setNearbyError("");
    api
      .get("/complaints/nearby", {
        params: { lat: userLocation.lat, lng: userLocation.lng, radius: NEARBY_RADIUS_METERS },
      })
      .then((res) => setNearby(res.data.complaints))
      .catch(() => {
        setNearby([]);
        setNearbyError("Couldn't load nearby complaints right now.");
      });
  }, [useNearby, userLocation]);

  const locateMe = () => {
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
        setLocationError("Couldn't get your location — please allow location access");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const toggleNearby = () => {
    if (!userLocation) locateMe();
    setUseNearby((prev) => !prev);
  };

  const toggleCategory = (value) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const baseList = useNearby && nearby ? nearby : complaints;
  const displayList = useMemo(
    () =>
      baseList.filter(
        (c) => activeCategories.has(c.category) && c.location?.coordinates?.length === 2
      ),
    [baseList, activeCategories]
  );

  const heatmapData = useMemo(() => {
    if (!isLoaded || viewMode !== "heatmap" || !window.google) return [];
    return displayList.map(
      (c) => new window.google.maps.LatLng(c.location.coordinates[1], c.location.coordinates[0])
    );
  }, [isLoaded, viewMode, displayList]);

  const statusIcon = (hex) =>
    window.google && {
      path: window.google.maps.SymbolPath.CIRCLE,
      fillColor: hex,
      fillOpacity: 1,
      strokeColor: "#FFFFFF",
      strokeWeight: 2,
      scale: 9,
    };

  const userIcon = () =>
    window.google && {
      path: window.google.maps.SymbolPath.CIRCLE,
      fillColor: "#4285F4",
      fillOpacity: 1,
      strokeColor: "#FFFFFF",
      strokeWeight: 3,
      scale: 8,
    };

  // ---------------- No API key configured ----------------
  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <section className="mx-auto max-w-xl px-5 py-20 text-center">
        <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
          SETUP NEEDED
        </span>
        <h1 className="mt-5 text-3xl text-asphalt dark:text-paper">Add a Google Maps API key</h1>
        <p className="mt-4 text-sm text-asphalt/70 dark:text-paper/70">
          The live map needs a Google Maps JavaScript API key to render. Get one from the{" "}
          <a
            href="https://console.cloud.google.com/google/maps-apis/credentials"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-amber hover:underline"
          >
            Google Cloud Console
          </a>{" "}
          (enable the <strong>Maps JavaScript API</strong>), then add it to{" "}
          <code className="rounded bg-card px-1.5 py-0.5 text-xs dark:bg-surface">client/.env</code>:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-md bg-asphalt px-4 py-3 text-left font-mono text-xs text-amber dark:bg-surface">
          VITE_GOOGLE_MAPS_API_KEY=your_key_here
        </pre>
        <p className="mt-4 text-xs text-concrete">Restart the dev server after adding it.</p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="text-3xl text-asphalt dark:text-paper">Map failed to load</h1>
        <p className="mt-4 text-sm text-danger">
          Google Maps couldn't load — double check your API key is valid and the Maps JavaScript
          API is enabled for it.
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        LIVE MAP
      </span>
      <h1 className="mt-4 text-4xl text-asphalt dark:text-paper">Where the city needs you</h1>
      <p className="mt-2 max-w-lg text-asphalt/70 dark:text-paper/70">
        Every reported issue, plotted as it comes in. Switch to heatmap to see where problems
        cluster.
      </p>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
        {CATEGORIES.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => toggleCategory(value)}
            aria-pressed={activeCategories.has(value)}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeCategories.has(value)
                ? "border-amber bg-amber/15 text-amber"
                : "border-concrete/30 text-concrete"
            }`}
          >
            <Icon className="h-3.5 w-3.5" /> {label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          onClick={locateMe}
          disabled={locating}
          className="flex items-center gap-2 rounded-md border border-concrete/40 px-4 py-2 text-xs font-bold uppercase tracking-signage text-asphalt transition-colors hover:border-amber hover:text-amber disabled:opacity-60 dark:text-paper"
        >
          <MapPinIcon className="h-4 w-4" /> {locating ? "Locating..." : "Use my location"}
        </button>

        <button
          onClick={toggleNearby}
          className={`rounded-md border px-4 py-2 text-xs font-bold uppercase tracking-signage transition-colors ${
            useNearby
              ? "border-teal/50 bg-teal/10 text-teal"
              : "border-concrete/40 text-asphalt dark:text-paper"
          }`}
        >
          Nearby only (5km)
        </button>

        <div className="ml-auto flex overflow-hidden rounded-md border border-concrete/40" role="group" aria-label="Map display mode">
          <button
            onClick={() => setViewMode("markers")}
            aria-pressed={viewMode === "markers"}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-signage ${
              viewMode === "markers" ? "bg-amber text-asphalt" : "text-asphalt dark:text-paper"
            }`}
          >
            Markers
          </button>
          <button
            onClick={() => setViewMode("heatmap")}
            aria-pressed={viewMode === "heatmap"}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-signage ${
              viewMode === "heatmap" ? "bg-amber text-asphalt" : "text-asphalt dark:text-paper"
            }`}
          >
            Heatmap
          </button>
        </div>
      </div>

      {locationError && <p className="mt-2 text-xs text-danger">{locationError}</p>}
      {fetchError && <p className="mt-2 text-xs text-danger">{fetchError}</p>}
      {nearbyError && useNearby && <p className="mt-2 text-xs text-danger">{nearbyError}</p>}

      {/* Map */}
      <div className="mt-5 h-[65vh] min-h-[420px] overflow-hidden rounded-2xl border border-concrete/25">
        {!isLoaded || loadingComplaints ? (
          <div className="flex h-full items-center justify-center bg-card font-mono text-xs uppercase tracking-signage text-concrete dark:bg-surface">
            Loading map…
          </div>
        ) : (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={userLocation || (hasFocus ? { lat: focusLat, lng: focusLng } : DEFAULT_CENTER)}
            zoom={userLocation ? 14 : hasFocus ? 16 : 12}
            options={mapOptions}
          >
            {userLocation && (
              <>
                <Marker position={userLocation} icon={userIcon()} zIndex={999} />
                {useNearby && (
                  <Circle
                    center={userLocation}
                    radius={NEARBY_RADIUS_METERS}
                    options={{
                      strokeColor: "#1F6F72",
                      strokeOpacity: 0.4,
                      strokeWeight: 1,
                      fillColor: "#1F6F72",
                      fillOpacity: 0.06,
                    }}
                  />
                )}
              </>
            )}

            {viewMode === "markers" &&
              displayList.map((c) => {
                const status = STATUS_META[c.status] || STATUS_META.submitted;
                return (
                  <Marker
                    key={c.id}
                    position={{ lat: c.location.coordinates[1], lng: c.location.coordinates[0] }}
                    icon={statusIcon(status.hex)}
                    onClick={() => setSelected(c)}
                  />
                );
              })}

            {viewMode === "heatmap" && heatmapData.length > 0 && (
              <HeatmapLayer data={heatmapData} options={{ radius: 32, opacity: 0.7 }} />
            )}

            {selected && (
              <InfoWindow
                position={{
                  lat: selected.location.coordinates[1],
                  lng: selected.location.coordinates[0],
                }}
                onCloseClick={() => setSelected(null)}
              >
                <div className="w-52 font-body">
                  <img
                    src={`${API_ORIGIN}${selected.image}`}
                    alt={selected.title}
                    className="h-24 w-full rounded object-cover"
                  />
                  <p className="mt-2 text-sm font-semibold text-asphalt">{selected.title}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-concrete">
                    {getCategoryMeta(selected.category).label}
                  </p>
                  <span
                    className="mt-2 inline-block rounded-full px-2 py-0.5 font-mono text-[10px]"
                    style={{
                      backgroundColor: `${(STATUS_META[selected.status] || STATUS_META.submitted).hex}22`,
                      color: (STATUS_META[selected.status] || STATUS_META.submitted).hex,
                    }}
                  >
                    {(STATUS_META[selected.status] || STATUS_META.submitted).label}
                  </span>
                  <Link
                    to={`/complaints/${selected.id}`}
                    className="mt-2 block text-xs font-bold uppercase tracking-signage text-amber hover:underline"
                  >
                    View full tracking →
                  </Link>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4">
        {Object.entries(STATUS_META).map(([key, meta]) => (
          <span key={key} className="flex items-center gap-1.5 text-xs text-concrete">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.hex }} />
            {meta.label}
          </span>
        ))}
      </div>
    </section>
  );
}
