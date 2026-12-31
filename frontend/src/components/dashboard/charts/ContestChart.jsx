import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function ContestChart({ dashboard }) {
  const rawHistory = dashboard?.history?.userContestRankingHistory;
  const contests = Array.isArray(rawHistory)
    ? rawHistory
        .filter((c) => c.attended)
        .map((c) => ({
          contest: c.contest?.title || "Contest",
          rating: Math.round(c.rating),
          rank: c.ranking,
          solved: c.problemsSolved,
        }))
    : [];

  const contestInfo = dashboard?.contest?.userContestRanking;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition p-5 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 sm:mb-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">Contest Rating</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Weekly & biweekly contest performance
          </p>
        </div>

        {contestInfo && (
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 bg-sky-50/70 border border-sky-100 rounded-2xl px-4 sm:px-5 py-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Rating</p>
              <p className="text-xl sm:text-2xl font-extrabold text-sky-600">
                {Math.round(contestInfo.rating)}
              </p>
            </div>
            <div className="h-8 w-px bg-sky-200/70" />
            <div>
              <p className="text-xs font-medium text-slate-500">Global Rank</p>
              <p className="text-base sm:text-lg font-bold text-slate-900">
                #{contestInfo.globalRanking?.toLocaleString() ?? "—"}
              </p>
            </div>
          </div>
        )}
      </div>

      {contests.length === 0 ? (
        <div className="py-10 sm:py-12 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
          <p className="text-sm font-medium text-slate-500">
            No attended contests yet.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Participate in a LeetCode weekly contest to see your rating trend.
          </p>
        </div>
      ) : (
        <div className="h-[240px] sm:h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={contests}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="contest" hide />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                domain={["auto", "auto"]}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 10px 25px rgba(15,23,42,0.08)",
                }}
              />
              <Line
                type="monotone"
                dataKey="rating"
                stroke="#0ea5e9"
                strokeWidth={3}
                dot={{ fill: "#0ea5e9", r: 3.5 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
