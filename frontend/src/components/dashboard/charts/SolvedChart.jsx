import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

export default function SolvedChart({ dashboard }) {
  const stats = dashboard?.profile?.matchedUser?.submitStats?.acSubmissionNum;
  if (!Array.isArray(stats)) return null;

  const getCount = (diff) =>
    stats.find((s) => s.difficulty === diff)?.count || 0;

  const rings = [
    { label: "Total", count: getCount("All"), max: 3500, color: "#0ea5e9" },
    { label: "Easy", count: getCount("Easy"), max: 900, color: "#10b981" },
    { label: "Medium", count: getCount("Medium"), max: 1900, color: "#f59e0b" },
    { label: "Hard", count: getCount("Hard"), max: 700, color: "#ef4444" },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition p-5 sm:p-7">
      <div className="flex items-center justify-between mb-5 sm:mb-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">Problems Solved</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Breakdown by difficulty
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {rings.map((ring) => (
          <div key={ring.label} className="flex flex-col items-center">
            <div className="w-24 h-24 sm:w-32 sm:h-32">
              <CircularProgressbar
                value={ring.count}
                maxValue={ring.max}
                text={`${ring.count}`}
                styles={buildStyles({
                  pathColor: ring.color,
                  trailColor: "#f1f5f9",
                  textColor: "#0f172a",
                  textSize: "20px",
                })}
              />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700">
              {ring.label}
            </p>
            <p className="text-xs text-slate-400">
              {Math.round((ring.count / ring.max) * 100)}% of ~{ring.max}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
