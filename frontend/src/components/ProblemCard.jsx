import { BookOpen, Tag, Target } from "lucide-react";

export default function ProblemCard({ analysis }) {
  if (!analysis) return null;

  const getDifficultyBadge = (difficulty) => {
    const diff = (difficulty || "").toLowerCase();
    if (diff.includes("easy")) {
      return "bg-emerald-100 text-emerald-700 border-emerald-200/80";
    }
    if (diff.includes("medium")) {
      return "bg-amber-100 text-amber-700 border-amber-200/80";
    }
    if (diff.includes("hard")) {
      return "bg-rose-100 text-rose-700 border-rose-200/80";
    }
    return "bg-sky-100 text-sky-700 border-sky-200/80";
  };

  const topics = Array.isArray(analysis.topics) ? analysis.topics : [];

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl border border-sky-100/60">
      
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-slate-100 pb-5 sm:pb-6">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 sm:p-3 bg-sky-50 text-sky-500 rounded-2xl shrink-0">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-sky-600 uppercase tracking-wider">
              Problem Overview
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-800 break-words">
              {analysis.title || "LeetCode Problem"}
            </h2>
          </div>
        </div>

        {/* Difficulty Badge */}
        {analysis.difficulty && (
          <span
            className={`px-4 py-1.5 rounded-full font-bold text-sm border shadow-sm ${getDifficultyBadge(
              analysis.difficulty
            )}`}
          >
            {analysis.difficulty}
          </span>
        )}
      </div>

      {/* Topics / Tags */}
      {topics.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mt-6">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 mr-1">
            <Tag className="w-3.5 h-3.5" /> Topics:
          </span>
          {topics.map((topic, index) => (
            <span
              key={index}
              className="bg-slate-100 text-slate-700 text-xs font-medium px-3 py-1 rounded-xl border border-slate-200/60"
            >
              {topic}
            </span>
          ))}
        </div>
      )}

      {/* Summary Description */}
      {analysis.summary && (
        <div className="mt-6">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
            Problem Description
          </h3>
          <p className="text-slate-700 text-base leading-relaxed bg-slate-50/70 p-5 rounded-2xl border border-slate-100">
            {analysis.summary}
          </p>
        </div>
      )}

      {/* Expected Target Complexity */}
      {analysis.complexity && (
        <div className="mt-6 flex items-center gap-3 bg-sky-50/80 p-4 rounded-2xl border border-sky-100">
          <Target className="w-5 h-5 text-sky-600 flex-shrink-0" />
          <div>
            <span className="text-xs font-bold text-sky-800 uppercase tracking-wider block">
              Expected Target Complexity
            </span>
            <span className="text-sm font-semibold text-sky-900">
              {analysis.complexity}
            </span>
          </div>
        </div>
      )}

    </div>
  );
}