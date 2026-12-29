const test = require("node:test");
const assert = require("node:assert/strict");
const buildLeaderboard = require("../utils/buildLeaderboard");

test("buildLeaderboard gives equal ranks to users with equal points", () => {
  const leaderboard = buildLeaderboard([
    { name: "A", points: 300 },
    { name: "B", points: 300 },
    { name: "C", points: 100 },
  ]);

  assert.deepEqual(
    leaderboard.map(({ rank }) => rank),
    [1, 1, 3]
  );
});
