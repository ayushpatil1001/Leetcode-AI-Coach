import { Lightbulb } from "lucide-react";

export default function AIInsights({ dashboard }) {
  const stats = dashboard?.profile?.matchedUser?.submitStats?.acSubmissionNum;
  if (!Array.isArray(stats)) return null;

  const all = stats.find((x) => x.difficulty === "All") || {
    count: 0,
    submissions: 0,
  };
  const solved = all.count || 0;
  const submissions = all.submissions || 0;
  const accuracy = submissions
    ? ((solved / submissions) * 100).toFixed(1)
    : "0.0";

  let level = "Beginner";
  let recommendation =
    "Focus on Arrays, Strings, Hash Maps, Two Pointers, and Binary Search.";

  if (solved > 700) {
    level = "Expert";
    recommendation =
      "Participate in weekly contests and tackle 2–3 Hard problems each week.";
  } else if (solved > 300) {
    level = "Advanced";
    recommendation =
      "Practice Hard Graphs, Dynamic Programming, Tries, and Segment Trees.";
  } else if (solved > 100) {
    level = "Intermediate";
    recommendation =
      "Deepen Dynamic Programming, Graphs, Trees, Backtracking, and Heaps.";
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition p-5 sm:p-7 h-full flex flex-col">
      <div className="mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          Performance Insights
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Summary based on your solved stats
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-emerald-50/80 border border-emerald-100 p-3.5 sm:p-4">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-700/80">
            Acceptance Rate
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1.5">
            {accuracy}%
          </p>
        </div>

        <div className="rounded-2xl bg-sky-50/80 border border-sky-100 p-3.5 sm:p-4">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-sky-700/80">
            Current Level
          </p>
          <p className="text-xl sm:text-3xl font-extrabold text-sky-600 mt-1.5 truncate">
            {level}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50/60 border border-sky-100 p-5 flex-1">
        <h3 className="font-bold text-slate-900 flex items-center gap-2 mb-2">
          <Lightbulb className="w-4 h-4 text-sky-600" />
          Recommended Next Focus
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          {recommendation}
        </p>
      </div>
    </div>
  );
}
