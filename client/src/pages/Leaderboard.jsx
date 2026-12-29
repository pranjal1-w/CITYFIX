import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { TrophyIcon } from "../components/Icons";

const RANK_MEDAL = { 1: "#F2A63B", 2: "#B8BCB3", 3: "#D48C24" };

export default function Leaderboard() {
  const { isAuthenticated } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [myRank, setMyRank] = useState(null);
  const [myRankError, setMyRankError] = useState("");

  useEffect(() => {
    api
      .get("/leaderboard")
      .then((res) => setList(res.data.leaderboard))
      .catch(() => setLoadError("Couldn't load the leaderboard right now."))
      .finally(() => setLoading(false));

    if (isAuthenticated) {
      api
        .get("/leaderboard/me")
        .then((res) => setMyRank(res.data))
        .catch(() => setMyRankError("Couldn't load your rank right now."));
    }
  }, [isAuthenticated]);

  const isInTop = myRank && list.some((entry) => entry.rank === myRank.rank);

  return (
    <section className="mx-auto max-w-2xl px-5 py-12">
      <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        LEADERBOARD
      </span>
      <h1 className="mt-4 text-4xl text-asphalt dark:text-paper">Top citizens</h1>
      <p className="mt-2 text-asphalt/70 dark:text-paper/70">
        Ranked by verified reports — 100 points each.
      </p>

      {loading && (
        <p className="mt-8 font-mono text-xs uppercase tracking-signage text-concrete">Loading…</p>
      )}

      {!loading && loadError && <p className="mt-8 text-sm text-danger">{loadError}</p>}

      {!loading && !loadError && list.length === 0 && (
        <p className="mt-8 text-sm text-concrete">No points on the board yet — be the first.</p>
      )}

      {!loading && !loadError && list.length > 0 && (
        <ol className="mt-8 divide-y divide-concrete/20 overflow-hidden rounded-2xl border border-concrete/25">
          {list.map((entry) => (
            <li
              key={entry.rank}
              className="flex items-center gap-4 bg-card px-5 py-3.5 dark:bg-surface"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold"
                style={{
                  backgroundColor: RANK_MEDAL[entry.rank] ? `${RANK_MEDAL[entry.rank]}22` : "transparent",
                  color: RANK_MEDAL[entry.rank] || "#888C82",
                }}
              >
                {entry.rank}
              </span>
              <span className="flex-1 text-sm font-medium text-asphalt dark:text-paper">
                {entry.name}
              </span>
              <span className="flex items-center gap-1 font-mono text-sm text-teal">
                <TrophyIcon className="h-3.5 w-3.5" /> {entry.points}
              </span>
            </li>
          ))}
        </ol>
      )}

      {isAuthenticated && myRank && !isInTop && (
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-amber/40 bg-amber/5 px-5 py-3.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber/15 font-mono text-sm font-bold text-amber">
            {myRank.rank}
          </span>
          <span className="flex-1 text-sm font-medium text-asphalt dark:text-paper">
            {myRank.name} (you)
          </span>
          <span className="flex items-center gap-1 font-mono text-sm text-teal">
            <TrophyIcon className="h-3.5 w-3.5" /> {myRank.points}
          </span>
        </div>
      )}

      {isAuthenticated && myRankError && (
        <p className="mt-4 text-sm text-danger">{myRankError}</p>
      )}

      {!isAuthenticated && (
        <p className="mt-6 text-center text-xs text-concrete">
          <Link to="/login" className="font-semibold text-amber hover:underline">
            Log in
          </Link>{" "}
          to see where you rank.
        </p>
      )}
    </section>
  );
}
