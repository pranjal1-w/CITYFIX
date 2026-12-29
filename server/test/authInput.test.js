const test = require("node:test");
const assert = require("node:assert/strict");
const normalizeEmail = require("../utils/normalizeEmail");

test("normalizeEmail trims whitespace and ignores case", () => {
  assert.equal(normalizeEmail("  User@Example.com "), "user@example.com");
});

test("normalizeEmail rejects non-string and empty values", () => {
  assert.equal(normalizeEmail("   "), "");
  assert.equal(normalizeEmail(null), "");
});
