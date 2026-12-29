import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { CATEGORIES, getCategoryMeta, SEVERITY_META } from "../constants/categories";
import { CameraIcon, MapPinIcon, CheckIcon, ArrowRightIcon, SparkleIcon, SpinnerIcon } from "../components/Icons";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // must match server/middleware/upload.middleware.js
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export default function ReportIssue() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({ title: "", description: "", category: "" });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [location, setLocation] = useState(null); // { lat, lng }
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // holds the created complaint on success

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null); // { category, confidence, severity, department, summary }
  const [aiDismissed, setAiDismissed] = useState(false);

  useEffect(() => {
    if (!photoPreview) return undefined;
    return () => URL.revokeObjectURL(photoPreview);
  }, [photoPreview]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError("Please choose a JPEG, PNG, WEBP or GIF image");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("Image must be smaller than 5MB");
      return;
    }

    setError("");
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    runAIDetection(file);
  };

  const runAIDetection = async (file) => {
    setAiResult(null);
    setAiDismissed(false);
    setAiLoading(true);
    try {
      const payload = new FormData();
      payload.append("image", file);
      const res = await api.post("/ai/detect", payload);

      setAiResult(res.data);
      // Pre-fill the category from the AI's best guess — the person can still change it below
      if (res.data.category) {
        setForm((prev) => ({ ...prev, category: res.data.category }));
      }
    } catch {
      // AI detection is a convenience, not a requirement — fail silently and let
      // the person pick a category manually, same as before this module existed.
      setAiResult(null);
    } finally {
      setAiLoading(false);
    }
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Your browser doesn't support location access");
      return;
    }

    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocating(false);
      },
      () => {
        setLocationError("Couldn't get your location — please allow location access and try again");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.category) return setError("Please choose a category");
    if (!photo) return setError("Please add a photo");
    if (!location) return setError("Please capture your location");

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("title", form.title);
      payload.append("description", form.description);
      payload.append("category", form.category);
      payload.append("lat", location.lat);
      payload.append("lng", location.lng);
      payload.append("image", photo);
      if (aiResult?.category) {
        payload.append("aiCategory", aiResult.category);
        payload.append("aiConfidence", aiResult.confidence);
        payload.append("aiSeverity", aiResult.severity);
        payload.append("aiDepartment", aiResult.department);
        payload.append("aiSummary", aiResult.summary);
      }

      // No manual Content-Type here — axios detects FormData and lets the
      // browser set "multipart/form-data" with the correct boundary itself.
      const res = await api.post("/complaints", payload);
      setResult(res.data.complaint);
    } catch (err) {
      setError(err?.response?.data?.message || "Couldn't submit your report — please try again");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({ title: "", description: "", category: "" });
    setPhoto(null);
    setPhotoPreview(null);
    setLocation(null);
    setResult(null);
    setError("");
    setAiResult(null);
    setAiDismissed(false);
  };

  // ---------------- Success state ----------------
  if (result) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-5 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal/15 text-teal">
          <CheckIcon className="h-7 w-7" />
        </span>
        <h1 className="mt-5 text-3xl text-asphalt dark:text-paper">Report submitted</h1>
        <p className="mt-2 font-mono text-xs tracking-signage text-concrete">
          TICKET #{result.id.slice(-6).toUpperCase()}
        </p>
        <p className="mt-4 text-sm text-asphalt/70 dark:text-paper/70">
          Your report is in — status is <span className="font-semibold text-concrete">Submitted</span>.
          You can track it from your dashboard as it moves toward resolved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to={`/complaints/${result.id}`}
            className="inline-flex items-center gap-2 rounded-md bg-amber px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt"
          >
            Track this report <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <button
            onClick={resetForm}
            className="rounded-md border border-concrete/40 px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt dark:text-paper"
          >
            Report another
          </button>
        </div>
      </section>
    );
  }

  // ---------------- Form ----------------
  return (
    <section className="mx-auto max-w-2xl px-5 py-14">
      <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        NEW REPORT
      </span>
      <h1 className="mt-5 text-4xl text-asphalt dark:text-paper">What needs fixing?</h1>
      <div className="route-line my-6 w-24" />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-signage text-concrete">
            Category
          </label>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Complaint category">
            {CATEGORIES.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, category: value }))}
                aria-pressed={form.category === value}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
                  form.category === value
                    ? "border-amber bg-amber/15 text-amber"
                    : "border-concrete/35 text-asphalt/80 hover:border-amber/60 dark:text-paper/80"
                }`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label htmlFor="title" className="text-xs font-semibold uppercase tracking-signage text-concrete">
            Title
          </label>
          <input
            id="title"
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            maxLength={120}
            className="mt-1.5 w-full rounded-md border border-concrete/35 bg-card px-3 py-2.5 text-sm text-asphalt outline-none focus:border-amber dark:bg-surface dark:text-paper"
            placeholder='e.g. "Deep pothole near bus stop"'
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="text-xs font-semibold uppercase tracking-signage text-concrete">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            value={form.description}
            onChange={handleChange}
            maxLength={1000}
            className="mt-1.5 w-full rounded-md border border-concrete/35 bg-card px-3 py-2.5 text-sm text-asphalt outline-none focus:border-amber dark:bg-surface dark:text-paper"
            placeholder="Add any details that will help the department resolve this faster"
          />
        </div>

        {/* Photo */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-signage text-concrete">Photo</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            capture="environment"
            onChange={handlePhotoChange}
            className="hidden"
          />
          {photoPreview ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 block overflow-hidden rounded-md border border-concrete/35"
            >
              <img src={photoPreview} alt="Selected complaint" className="h-48 w-full object-cover" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 flex h-32 w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-concrete/40 text-concrete transition-colors hover:border-amber hover:text-amber"
            >
              <CameraIcon className="h-6 w-6" />
              <span className="text-xs">Tap to add a photo</span>
            </button>
          )}

          {aiLoading && (
            <p className="mt-2 flex items-center gap-2 text-xs text-concrete">
              <SpinnerIcon className="h-3.5 w-3.5 animate-spin" /> Analyzing photo with AI...
            </p>
          )}

          {aiResult && !aiDismissed && (
            <div className="mt-3 rounded-md border border-amber/40 bg-amber/5 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-signage text-amber">
                  <SparkleIcon className="h-3.5 w-3.5" /> AI suggestion
                </div>
                <button
                  type="button"
                  onClick={() => setAiDismissed(true)}
                  className="text-xs text-concrete hover:text-asphalt dark:hover:text-paper"
                >
                  Dismiss
                </button>
              </div>
              {aiResult.category ? (
                <>
                  <p className="mt-1.5 text-sm text-asphalt dark:text-paper">
                    Looks like <span className="font-semibold">{getCategoryMeta(aiResult.category).label}</span>{" "}
                    ({aiResult.confidence}% confidence)
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 font-mono text-xs ${SEVERITY_META[aiResult.severity].className}`}
                    >
                      {SEVERITY_META[aiResult.severity].label} severity
                    </span>
                    <span className="text-xs text-concrete">→ {aiResult.department}</span>
                  </div>
                  {aiResult.summary && (
                    <p className="mt-1.5 text-xs text-concrete">"{aiResult.summary}"</p>
                  )}
                  <p className="mt-2 text-xs text-concrete">
                    Category below has been pre-filled — change it if this isn't right.
                  </p>
                </>
              ) : (
                <p className="mt-1.5 text-sm text-asphalt/70 dark:text-paper/70">
                  Couldn't confidently match a category — please pick one below.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Location */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-signage text-concrete">Location</label>
          <button
            type="button"
            onClick={captureLocation}
            disabled={locating}
            className={`mt-2 flex w-full items-center justify-center gap-2 rounded-md border px-4 py-3 text-sm font-semibold transition-colors disabled:opacity-60 ${
              location
                ? "border-teal/50 bg-teal/10 text-teal"
                : "border-concrete/35 text-asphalt/80 hover:border-amber hover:text-amber dark:text-paper/80"
            }`}
          >
            <MapPinIcon className="h-4 w-4" />
            {locating
              ? "Getting your location..."
              : location
              ? `Location captured (${location.lat.toFixed(4)}, ${location.lng.toFixed(4)})`
              : "Use current location"}
          </button>
          {locationError && <p className="mt-1.5 text-xs text-danger">{locationError}</p>}
        </div>

        {error && <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-amber px-5 py-3 text-sm font-bold uppercase tracking-signage text-asphalt transition-opacity disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit report"}
        </button>
      </form>
    </section>
  );
}
