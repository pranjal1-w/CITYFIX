import { ShieldIcon, CrossIcon, FlameIcon } from "../components/Icons";

// India's standard emergency numbers. If you deploy CityFix elsewhere, update these —
// they're the one thing in this module that's genuinely region-specific.
export const EMERGENCY_CONTACTS = [
  { type: "police", label: "Police", number: "100", icon: ShieldIcon },
  { type: "ambulance", label: "Ambulance", number: "102", icon: CrossIcon },
  { type: "fire", label: "Fire", number: "101", icon: FlameIcon },
];

// India's unified emergency number (works for all three, like 911) — offered as a fallback
export const UNIFIED_EMERGENCY_NUMBER = "112";
