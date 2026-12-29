const OPENWEATHER_BASE = "https://api.openweathermap.org/data/2.5";
const { parseCoordinates } = require("../utils/location");

// OpenWeatherMap's own Air Quality Index is a simple 1–5 scale (not the 0–500 US EPA
// scale you might be used to seeing quoted for Indian cities). We display it as-is,
// labeled clearly, rather than trying to derive a 0–500 number from raw pollutant
// concentrations — that requires precise EPA breakpoint tables, and getting health
// advice wrong from a miscalculated AQI would be worse than just being upfront about scale.
const AQI_META = {
  1: { label: "Good", advice: "Air quality is satisfactory. Enjoy outdoor activities as usual." },
  2: {
    label: "Fair",
    advice: "Air quality is acceptable. Unusually sensitive people should consider limiting prolonged outdoor exertion.",
  },
  3: {
    label: "Moderate",
    advice: "Sensitive groups (children, older adults, people with respiratory conditions) should reduce prolonged outdoor exertion.",
  },
  4: {
    label: "Poor",
    advice: "Everyone may begin to notice health effects. Sensitive groups should avoid prolonged outdoor exertion.",
  },
  5: {
    label: "Very Poor",
    advice: "Health warning of emergency conditions. Everyone should avoid outdoor exertion where possible.",
  },
};

// GET /api/aqi?lat=&lng=  (public)
const getAQI = async (req, res) => {
  if (!process.env.OPENWEATHER_API_KEY) {
    return res.status(503).json({ message: "AQI data isn't configured on this server" });
  }

  const coordinates = parseCoordinates(req.query.lat, req.query.lng);
  if (!coordinates) {
    return res.status(400).json({ message: "lat and lng query params are required" });
  }

  try {
    const key = process.env.OPENWEATHER_API_KEY;
    const [weatherRes, pollutionRes] = await Promise.all([
      fetch(`${OPENWEATHER_BASE}/weather?lat=${coordinates.latitude}&lon=${coordinates.longitude}&appid=${key}&units=metric`),
      fetch(`${OPENWEATHER_BASE}/air_pollution?lat=${coordinates.latitude}&lon=${coordinates.longitude}&appid=${key}`),
    ]);

    if (!weatherRes.ok || !pollutionRes.ok) {
      throw new Error("Upstream weather service returned an error");
    }

    const weather = await weatherRes.json();
    const pollution = await pollutionRes.json();

    const aqiIndex = pollution.list?.[0]?.main?.aqi;
    const components = pollution.list?.[0]?.components || {};
    const meta = AQI_META[aqiIndex] || { label: "Unknown", advice: "" };

    res.status(200).json({
      location: weather.name || "",
      temperature: weather.main?.temp ?? null,
      feelsLike: weather.main?.feels_like ?? null,
      humidity: weather.main?.humidity ?? null,
      condition: weather.weather?.[0]?.description || "",
      aqi: { index: aqiIndex ?? null, label: meta.label, advice: meta.advice },
      pollutants: {
        pm2_5: components.pm2_5 ?? null,
        pm10: components.pm10 ?? null,
        co: components.co ?? null,
        no2: components.no2 ?? null,
        o3: components.o3 ?? null,
        so2: components.so2 ?? null,
      },
    });
  } catch (error) {
    res.status(502).json({ message: "Couldn't fetch AQI data", error: error.message });
  }
};

module.exports = { getAQI };
