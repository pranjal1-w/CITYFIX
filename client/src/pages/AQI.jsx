import { useEffect, useState } from "react";
import api from "../services/api";
import { WindIcon, ThermometerIcon, DropletIcon, MapPinIcon } from "../components/Icons";

const DEFAULT_LOCATION = { lat: 28.6139, lng: 77.209, label: "New Delhi (default)" };

const AQI_COLOR = {
  1: "#1F6F72", // Good — teal
  2: "#2E8C8F", // Fair — teal-light
  3: "#F2A63B", // Moderate — amber
  4: "#D48C24", // Poor — amber-dark
  5: "#D64545", // Very Poor — danger
};

const POLLUTANTS = [
  { key: "pm2_5", label: "PM2.5" },
  { key: "pm10", label: "PM10" },
  { key: "co", label: "CO" },
  { key: "no2", label: "NO₂" },
  { key: "o3", label: "O₃" },
  { key: "so2", label: "SO₂" },
];

export default function AQI() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notConfigured, setNotConfigured] = useState(false);
  const [usingDefault, setUsingDefault] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = () => {
    setLoading(true);
    setError("");
    setUsingDefault(false);

    if (!navigator.geolocation) {
      fetchAQI(DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lng, true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => fetchAQI(position.coords.latitude, position.coords.longitude, false),
      () => fetchAQI(DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lng, true),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const fetchAQI = (lat, lng, fellBackToDefault) => {
    setUsingDefault(fellBackToDefault);
    api
      .get("/aqi", { params: { lat, lng } })
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err?.response?.status === 503) setNotConfigured(true);
        else setError("Couldn't load air quality data right now.");
      })
      .finally(() => setLoading(false));
  };

  if (notConfigured) {
    return (
      <section className="mx-auto max-w-xl px-5 py-20 text-center">
        <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
          SETUP NEEDED
        </span>
        <h1 className="mt-5 text-3xl text-asphalt dark:text-paper">Add an OpenWeatherMap API key</h1>
        <p className="mt-4 text-sm text-asphalt/70 dark:text-paper/70">
          The AQI dashboard needs a free key from{" "}
          <a
            href="https://home.openweathermap.org/api_keys"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-amber hover:underline"
          >
            OpenWeatherMap
          </a>
          . Add it to <code className="rounded bg-card px-1.5 py-0.5 text-xs dark:bg-surface">server/.env</code>:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-md bg-asphalt px-4 py-3 text-left font-mono text-xs text-amber dark:bg-surface">
          OPENWEATHER_API_KEY=your_key_here
        </pre>
        <p className="mt-4 text-xs text-concrete">Restart the server after adding it.</p>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        AQI DASHBOARD
      </span>
      <h1 className="mt-4 text-4xl text-asphalt dark:text-paper">What's in the air today</h1>
      <p className="mt-2 max-w-lg text-asphalt/70 dark:text-paper/70">
        Live air quality, temperature and humidity — with practical health advice.
      </p>

      {loading && (
        <p className="mt-8 font-mono text-xs uppercase tracking-signage text-concrete">Loading conditions…</p>
      )}

      {!loading && error && <p className="mt-8 text-sm text-danger">{error}</p>}

      {!loading && data && (
        <>
          {usingDefault && (
            <p className="mt-4 flex items-center gap-1.5 text-xs text-concrete">
              <MapPinIcon className="h-3.5 w-3.5" /> Showing {DEFAULT_LOCATION.label} — location unavailable.{" "}
              <button onClick={load} className="font-semibold text-amber hover:underline">
                Retry
              </button>
            </p>
          )}

          {/* AQI headline card */}
          <div
            className="mt-6 rounded-2xl border p-6 text-center"
            style={{
              borderColor: `${AQI_COLOR[data.aqi.index] || "#888C82"}55`,
              backgroundColor: `${AQI_COLOR[data.aqi.index] || "#888C82"}0f`,
            }}
          >
            <p className="flex items-center justify-center gap-1.5 text-sm text-concrete">
              <MapPinIcon className="h-4 w-4" /> {data.location || "Your location"}
            </p>
            <p
              className="mt-2 font-display text-5xl uppercase tracking-signage"
              style={{ color: AQI_COLOR[data.aqi.index] || "#888C82" }}
            >
              {data.aqi.label}
            </p>
            <p className="mt-1 text-xs text-concrete">
              AQI index {data.aqi.index ?? "—"}/5 · {data.condition}
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm text-asphalt/80 dark:text-paper/80">
              {data.aqi.advice}
            </p>
          </div>

          {/* Temperature / humidity */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-concrete/25 bg-card p-5 dark:bg-surface">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber/15 text-amber">
                <ThermometerIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-2xl font-semibold text-asphalt dark:text-paper">
                  {data.temperature != null ? `${Math.round(data.temperature)}°C` : "—"}
                </p>
                <p className="text-xs text-concrete">
                  Feels like {data.feelsLike != null ? `${Math.round(data.feelsLike)}°C` : "—"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-concrete/25 bg-card p-5 dark:bg-surface">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal/15 text-teal">
                <DropletIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-2xl font-semibold text-asphalt dark:text-paper">
                  {data.humidity != null ? `${data.humidity}%` : "—"}
                </p>
                <p className="text-xs text-concrete">Humidity</p>
              </div>
            </div>
          </div>

          {/* Pollutant breakdown */}
          <div className="mt-5 rounded-2xl border border-concrete/25 bg-card p-5 dark:bg-surface">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-signage text-concrete">
              <WindIcon className="h-4 w-4" /> Pollutant concentrations (μg/m³)
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-4 sm:grid-cols-6">
              {POLLUTANTS.map(({ key, label }) => (
                <div key={key} className="text-center">
                  <p className="text-lg font-semibold text-asphalt dark:text-paper">
                    {data.pollutants[key] != null ? data.pollutants[key].toFixed(1) : "—"}
                  </p>
                  <p className="text-xs text-concrete">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={load}
            className="mt-5 text-xs font-bold uppercase tracking-signage text-amber hover:underline"
          >
            Refresh
          </button>
        </>
      )}
    </section>
  );
}
