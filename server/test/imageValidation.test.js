const test = require("node:test");
const assert = require("node:assert/strict");
const { hasValidImageSignature } = require("../utils/imageValidation");

test("hasValidImageSignature accepts each supported image signature", () => {
  assert.equal(
    hasValidImageSignature(Buffer.from([0xff, 0xd8, 0xff]), "image/jpeg"),
    true
  );
  assert.equal(
    hasValidImageSignature(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), "image/png"),
    true
  );
  assert.equal(
    hasValidImageSignature(Buffer.from("RIFFxxxxWEBP"), "image/webp"),
    true
  );
  assert.equal(hasValidImageSignature(Buffer.from("GIF89a"), "image/gif"), true);
});

test("hasValidImageSignature rejects content that does not match its MIME type", () => {
  assert.equal(hasValidImageSignature(Buffer.from("<html>"), "image/jpeg"), false);
  assert.equal(hasValidImageSignature(Buffer.from("GIF89a"), "image/png"), false);
  assert.equal(hasValidImageSignature(null, "image/jpeg"), false);
});
