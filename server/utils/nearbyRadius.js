const DEFAULT_RADIUS_METERS = 5000;
const MAX_RADIUS_METERS = 50000;

const parseNearbyRadius = (value) => {
  if (value === undefined) return DEFAULT_RADIUS_METERS;

  const radius = Number(value);
  if (!Number.isFinite(radius) || radius <= 0 || radius > MAX_RADIUS_METERS) return null;
  return radius;
};

module.exports = { parseNearbyRadius };
