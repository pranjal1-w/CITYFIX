// Points come from verified complaints at 100 each (see server/controllers/complaint.controller.js),
// so badge tiers are just point thresholds — nothing else to keep in sync.
export const BADGE_TIERS = [
  { minPoints: 0, name: "Newcomer", hex: "#888C82", description: "File your first report to start earning." },
  { minPoints: 100, name: "Bronze — First Fix", hex: "#D48C24", description: "Your first verified report." },
  { minPoints: 500, name: "Silver — Active Citizen", hex: "#B8BCB3", description: "5 verified reports." },
  { minPoints: 1500, name: "Gold — Community Champion", hex: "#F2A63B", description: "15 verified reports." },
  { minPoints: 3000, name: "Platinum — City Guardian", hex: "#1F6F72", description: "30 verified reports." },
];

export const getBadgeForPoints = (points = 0) =>
  [...BADGE_TIERS].reverse().find((tier) => points >= tier.minPoints) || BADGE_TIERS[0];

export const getNextBadge = (points = 0) => BADGE_TIERS.find((tier) => tier.minPoints > points) || null;
