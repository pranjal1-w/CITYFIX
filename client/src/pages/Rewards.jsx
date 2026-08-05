import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { BADGE_TIERS, getBadgeForPoints, getNextBadge } from "../constants/rewards";
import { downloadCertificate } from "../utils/certificate";
import { TrophyIcon, DownloadIcon, CheckIcon, ArrowRightIcon } from "../components/Icons";

export default function Rewards() {
  const { user } = useAuth();
  const points = user?.points ?? 0;
  const verifiedCount = Math.floor(points / 100);
  const badge = getBadgeForPoints(points);
  const next = getNextBadge(points);
  const progress = next ? Math.min(100, ((points - badge.minPoints) / (next.minPoints - badge.minPoints)) * 100) : 100;

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <span className="inline-block rounded-full border border-amber/50 px-3 py-1 font-mono text-xs tracking-signage text-amber">
        REWARDS
      </span>
      <h1 className="mt-4 text-4xl text-asphalt dark:text-paper">Your civic impact</h1>
      <p className="mt-2 max-w-lg text-asphalt/70 dark:text-paper/70">
        Every verified report earns 100 points. Points unlock badges — and a certificate you
        can keep.
      </p>

      {/* Points + badge */}
      <div
        className="mt-8 rounded-2xl border p-6 text-center"
        style={{ borderColor: `${badge.hex}55`, backgroundColor: `${badge.hex}0f` }}
      >
        <span
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full"
          style={{ backgroundColor: `${badge.hex}22`, color: badge.hex }}
        >
          <TrophyIcon className="h-8 w-8" />
        </span>
        <p className="mt-3 font-display text-4xl text-asphalt dark:text-paper">{points}</p>
        <p className="text-xs uppercase tracking-signage text-concrete">points · {verifiedCount} verified report{verifiedCount === 1 ? "" : "s"}</p>
        <p className="mt-3 text-lg font-semibold" style={{ color: badge.hex }}>
          {badge.name}
        </p>

        {next ? (
          <div className="mx-auto mt-4 max-w-xs">
            <div className="h-2 overflow-hidden rounded-full bg-concrete/20">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${progress}%`, backgroundColor: badge.hex }}
              />
            </div>
            <p className="mt-2 text-xs text-concrete">
              {next.minPoints - points} points to <span className="font-semibold">{next.name}</span>
            </p>
          </div>
        ) : (
          <p className="mt-3 text-xs text-concrete">You've reached the highest tier 🎉</p>
        )}

        <button
          onClick={() => downloadCertificate({ name: user?.name || "Citizen", badge, points, verifiedCount })}
          disabled={points === 0}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-amber px-5 py-2.5 text-sm font-bold uppercase tracking-signage text-asphalt disabled:cursor-not-allowed disabled:opacity-50"
        >
          <DownloadIcon className="h-4 w-4" /> Download certificate
        </button>
        {points === 0 && (
          <p className="mt-2 text-xs text-concrete">File a report and get it verified to unlock your certificate.</p>
        )}
      </div>

      {/* Badge tiers */}
      <div className="mt-8">
        <h2 className="text-sm font-bold uppercase tracking-signage text-concrete">Badge tiers</h2>
        <ul className="mt-4 space-y-3">
          {BADGE_TIERS.map((tier) => {
            const reached = points >= tier.minPoints;
            return (
              <li
                key={tier.name}
                className={`flex items-center gap-3 rounded-xl border p-4 ${
                  reached ? "border-concrete/25 bg-card dark:bg-surface" : "border-dashed border-concrete/30"
                }`}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: reached ? `${tier.hex}22` : "transparent",
                    color: reached ? tier.hex : "#888C82",
                    border: reached ? "none" : "1px solid #888C8255",
                  }}
                >
                  {reached ? <CheckIcon className="h-4 w-4" /> : <TrophyIcon className="h-4 w-4" />}
                </span>
                <div>
                  <p className={`text-sm font-semibold ${reached ? "text-asphalt dark:text-paper" : "text-concrete"}`}>
                    {tier.name}
                  </p>
                  <p className="text-xs text-concrete">{tier.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <Link
        to="/leaderboard"
        className="mt-8 inline-flex items-center gap-1 text-sm font-bold uppercase tracking-signage text-amber hover:underline"
      >
        View leaderboard <ArrowRightIcon className="h-4 w-4" />
      </Link>
    </section>
  );
}
