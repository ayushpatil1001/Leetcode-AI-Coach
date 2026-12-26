import { Trophy } from "lucide-react";

export default function RankCard({ dashboard }) {
  const rank = dashboard?.contest?.userContestRanking;
  if (!rank) return null;

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
      <div className="flex items-center gap-2.5 mb-5">
        <div className="p-2 rounded-xl bg-amber-50 text-amber-500">
          <Trophy className="w-4 h-4" />
        </div>
        <h2 className="font-bold text-lg text-slate-900">Contest Rating</h2>
      </div>

      <div className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-slate-100 pb-3">
          <span className="text-sm text-slate-500">Rating</span>
          <span className="text-2xl font-extrabold text-sky-600">
            {Math.round(rank.rating)}
          </span>
        </div>

        <div className="flex items-baseline justify-between border-b border-slate-100 pb-3">
          <span className="text-sm text-slate-500">Global Rank</span>
          <span className="text-lg font-bold text-slate-900">
            #{rank.globalRanking?.toLocaleString()}
          </span>
        </div>

        <div className="flex items-baseline justify-between">
          <span className="text-sm text-slate-500">Attended</span>
          <span className="text-lg font-bold text-slate-900">
            {rank.attendedContestsCount}
          </span>
        </div>
      </div>
    </div>
  );
}
