const buildLeaderboard = (users) => {
  let rank = 0;
  let previousPoints = null;

  return users.map((user, index) => {
    if (user.points !== previousPoints) rank = index + 1;
    previousPoints = user.points;

    return { rank, name: user.name, points: user.points };
  });
};

module.exports = buildLeaderboard;
