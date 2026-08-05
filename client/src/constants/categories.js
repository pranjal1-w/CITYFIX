import { TrafficConeIcon, TrashIcon, DropletIcon, BulbIcon, PawIcon } from "../components/Icons";

// `value` must match the Complaint.CATEGORIES enum on the server (server/models/Complaint.js)
export const CATEGORIES = [
  { value: "pothole", label: "Pothole", icon: TrafficConeIcon },
  { value: "garbage", label: "Garbage", icon: TrashIcon },
  { value: "water_leakage", label: "Water Leakage", icon: DropletIcon },
  { value: "street_light", label: "Street Light", icon: BulbIcon },
  { value: "stray_animal", label: "Stray Animal", icon: PawIcon },
];

// Used by Module 6's AI detection UI
export const SEVERITY_META = {
  low: { label: "Low", className: "bg-teal/15 text-teal", hex: "#1F6F72" },
  medium: { label: "Medium", className: "bg-amber/15 text-amber-dark", hex: "#F2A63B" },
  high: { label: "High", className: "bg-danger/15 text-danger", hex: "#D64545" },
};

export const getCategoryMeta = (value) =>
  CATEGORIES.find((c) => c.value === value) || CATEGORIES[0];

// Canonical pipeline order — drives the Module 5 tracking timeline
export const STATUS_ORDER = ["submitted", "verified", "in_progress", "resolved"];

// Must match the Complaint.STATUSES enum on the server.
// `hex` is used for Google Maps marker icons (Module 4), which can't consume Tailwind classes.
export const STATUS_META = {
  submitted: { label: "Submitted", className: "bg-concrete/15 text-concrete", hex: "#888C82" },
  verified: { label: "Verified", className: "bg-teal/15 text-teal", hex: "#1F6F72" },
  in_progress: { label: "In Progress", className: "bg-amber/15 text-amber-dark", hex: "#F2A63B" },
  resolved: { label: "Resolved", className: "bg-teal/20 text-teal", hex: "#2E8C8F" },
};
