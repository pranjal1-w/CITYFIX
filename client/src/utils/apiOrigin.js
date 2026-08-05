// Derives the API's origin (no /api suffix) from VITE_API_URL, so components can
// build absolute URLs for server-served static assets like uploaded complaint photos.
export const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
  /\/api\/?$/,
  ""
);
