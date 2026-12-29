const test = require("node:test");
const assert = require("node:assert/strict");
const { parseCoordinates } = require("../utils/location");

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
