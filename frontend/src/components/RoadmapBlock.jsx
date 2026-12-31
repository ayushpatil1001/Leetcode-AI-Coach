import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  ExternalLink,
  Layers,
  Target,
} from "lucide-react";

const DIFF_COLORS = {
  Easy: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Hard: "bg-rose-100 text-rose-700 border-rose-200",
};

const LEVEL_STYLES = {
  Beginner: "from-emerald-500 to-green-600",
  Intermediate: "from-sky-500 to-blue-600",
  Advanced: "from-indigo-500 to-violet-600",
  Expert: "from-amber-500 to-orange-600",
};

export default function RoadmapBlock({
  level,
  index,
  defaultOpen = false,
  checkedQuestions,
  onToggleQuestion,
}) {
  const [open, setOpen] = useState(defaultOpen);

  const topics = Array.isArray(level.topics) ? level.topics : [];
  const patterns = Array.isArray(level.core_patterns) ? level.core_patterns : [];
  const milestones = Array.isArray(level.milestones) ? level.milestones : [];
  const questions = Array.isArray(level.practice_questions)
    ? level.practice_questions
    : [];

  const doneCount = questions.filter((q, qIdx) => {
    const key = `${index}-${qIdx}`;
    return Boolean(checkedQuestions?.[key]);
  }).length;

  const badgeGradient =
    LEVEL_STYLES[level.level] || "from-sky-500 to-blue-600";

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full p-4 sm:p-6 flex items-center justify-between gap-3 sm:gap-4 text-left cursor-pointer hover:bg-slate-50/50 transition"
      >
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br ${badgeGradient} text-white font-extrabold flex items-center justify-center shadow-sm shrink-0`}
          >
            {index + 1}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900">
                {level.level}
              </h2>
              {level.weeks_range && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                  {level.weeks_range}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs sm:text-sm text-slate-500">
              {level.estimated_hours && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-sky-500" />
                  {level.estimated_hours}
                </span>
              )}
              {questions.length > 0 && (
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {doneCount} / {questions.length} solved
                </span>
              )}
            </div>
          </div>
        </div>

        <ChevronDown
          className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-sky-600" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-slate-100"
          >
            <div className="p-4 sm:p-6 space-y-5 sm:space-y-6">
              {level.description && (
                <p className="text-slate-600 leading-relaxed">
                  {level.description}
                </p>
              )}

              {/* Core Patterns */}
              {patterns.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-sky-500" />
                    Core Patterns
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {patterns.map((pattern, idx) => (
                      <span
                        key={idx}
                        className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100"
                      >
                        {pattern}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Topics */}
              {topics.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Topics to Learn
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {topics.map((topic, idx) => (
                      <div
                        key={idx}
                        className="bg-sky-50/70 border border-sky-100 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700"
                      >
                        {topic}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Milestones */}
              {milestones.length > 0 && (
                <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    Stage Milestone
                  </h3>
                  <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                    {milestones.map((m, idx) => (
                      <li key={idx}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Practice Questions */}
              {questions.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                    Practice Questions
                  </h3>
                  <div className="space-y-2.5">
                    {questions.map((q, qIdx) => {
                      const isObj = typeof q === "object" && q !== null;
                      const title = isObj ? q.title : String(q);
                      const difficulty = isObj ? q.difficulty : null;
                      const focus = isObj ? q.focus : null;
                      const key = `${index}-${qIdx}`;
                      const checked = Boolean(checkedQuestions?.[key]);
                      const searchUrl = `https://leetcode.com/problemset/?search=${encodeURIComponent(
                        title
                      )}`;

                      return (
                        <div
                          key={qIdx}
                          className={`flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3 p-3.5 rounded-xl border transition ${
                            checked
                              ? "bg-emerald-50/50 border-emerald-200"
                              : "bg-slate-50/60 border-slate-200/70 hover:border-sky-200"
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => onToggleQuestion?.(key)}
                              aria-label={
                                checked ? "Mark incomplete" : "Mark solved"
                              }
                              className="mt-0.5 text-slate-400 hover:text-emerald-600 transition cursor-pointer shrink-0"
                            >
                              {checked ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </button>
                            <div className="min-w-0">
                              <a
                                href={searchUrl}
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex items-center gap-1.5 font-semibold text-sm hover:text-sky-600 transition ${
                                  checked
                                    ? "line-through text-slate-400"
                                    : "text-slate-800"
                                }`}
                              >
                                {title}
                                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" />
                              </a>
                              {focus && (
                                <p className="text-xs text-slate-500 mt-0.5">
                                  {focus}
                                </p>
                              )}
                            </div>
                          </div>

                          {difficulty && (
                            <span
                              className={`self-start sm:self-auto ml-8 sm:ml-0 px-2.5 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${
                                DIFF_COLORS[difficulty] ||
                                "bg-slate-100 text-slate-600 border-slate-200"
                              }`}
                            >
                              {difficulty}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
