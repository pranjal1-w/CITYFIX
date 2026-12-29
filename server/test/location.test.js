const test = require("node:test");
const assert = require("node:assert/strict");
const { parseCoordinates } = require("../utils/location");
const { parseNearbyRadius } = require("../utils/nearbyRadius");
const { parseAccidentWindowHours } = require("../utils/accidentWindow");

test("parseCoordinates accepts numeric strings and valid geographic boundaries", () => {
  assert.deepEqual(parseCoordinates("90", "-180"), { latitude: 90, longitude: -180 });
  assert.deepEqual(parseCoordinates(0, 0), { latitude: 0, longitude: 0 });
});

test("parseCoordinates rejects out-of-range and malformed values", () => {
  assert.equal(parseCoordinates("90.01", "0"), null);
  assert.equal(parseCoordinates("0", "-180.01"), null);
  assert.equal(parseCoordinates("12north", "0"), null);
  assert.equal(parseCoordinates("", "0"), null);
  assert.equal(parseCoordinates("0", undefined), null);
});

test("parseNearbyRadius applies its default and bounds", () => {
  assert.equal(parseNearbyRadius(undefined), 5000);
  assert.equal(parseNearbyRadius("1250"), 1250);
  assert.equal(parseNearbyRadius("0"), null);
  assert.equal(parseNearbyRadius("-1"), null);
  assert.equal(parseNearbyRadius("50001"), null);
  assert.equal(parseNearbyRadius("5km"), null);
});

test("parseAccidentWindowHours applies its default and bounds", () => {
  assert.equal(parseAccidentWindowHours(undefined), 24);
  assert.equal(parseAccidentWindowHours("12"), 12);
  assert.equal(parseAccidentWindowHours("0"), null);
  assert.equal(parseAccidentWindowHours("-2"), null);
  assert.equal(parseAccidentWindowHours("169"), null);
  assert.equal(parseAccidentWindowHours("day"), null);
});
