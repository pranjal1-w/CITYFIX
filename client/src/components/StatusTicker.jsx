const stats = [
  "1,204 ISSUES REPORTED THIS MONTH",
  "892 MARKED RESOLVED",
  "47 WARDS COVERED",
  "3,410 REWARD POINTS EARNED BY CITIZENS",
  "AVG. RESPONSE TIME: 36 HOURS",
];

// Duplicated once so the marquee loops seamlessly at translateX(-50%)
const items = [...stats, ...stats];

export default function StatusTicker() {
  return (
    <div className="overflow-hidden border-y border-amber/30 bg-asphalt py-2.5" aria-hidden="false">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-mono text-xs tracking-signage text-amber">
        {items.map((stat, i) => (
          <span key={i} className="flex items-center gap-3">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber" />
            {stat}
          </span>
        ))}
      </div>
    </div>
  );
}
