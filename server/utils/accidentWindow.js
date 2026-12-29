const DEFAULT_WINDOW_HOURS = 24;
const MAX_WINDOW_HOURS = 168;

const parseAccidentWindowHours = (value) => {
  if (value === undefined) return DEFAULT_WINDOW_HOURS;

  const hours = Number(value);
  if (!Number.isFinite(hours) || hours <= 0 || hours > MAX_WINDOW_HOURS) return null;
  return hours;
};

module.exports = { parseAccidentWindowHours };
