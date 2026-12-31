import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, History, Map, Sparkles } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import Navbar from "../components/Navbar";
import RoadmapBlock from "../components/RoadmapBlock";
import HistoryDrawer from "../components/HistoryDrawer";
import { useAuth } from "../context/AuthContext";
import { generateRoadmap } from "../services/roadmapApi";
import {
  clearAllHistory,
  createHistoryItem,
  fetchHistory,
  patchHistoryItem,
  removeHistoryItem,
} from "../services/historyApi";

const DURATION_OPTIONS = [
  { value: 1, label: "1 Week" },
  { value: 2, label: "2 Weeks" },
  { value: 4, label: "4 Weeks" },
  { value: 6, label: "6 Weeks" },
  { value: 8, label: "8 Weeks" },
  { value: 12, label: "12 Weeks" },
  { value: 16, label: "16 Weeks" },
];

const QUICK_TOPICS = [
  "Dynamic Programming",
  "Graphs",
  "Binary Search",
  "Trees & BST",
  "Sliding Window",
  "Backtracking",
];

export default function Roadmap() {
  const { user } = useAuth();
  const [concept, setConcept] = useState("");
  const [weeks, setWeeks] = useState(4);
  const [roadmap, setRoadmap] = useState(null);
  const [activeHistoryId, setActiveHistoryId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkedQuestions, setCheckedQuestions] = useState({});
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    let active = true;
    if (user?.id) {
      fetchHistory("roadmap")
        .then((items) => {
          if (active) setHistory(items);
        })
        .catch(() => {
          if (active) setHistory([]);
        });
    } else {
      setHistory([]);
      setHistoryOpen(false);
    }
    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleGenerate = async (e, overrideConcept) => {
    e?.preventDefault();
    const targetConcept = (overrideConcept ?? concept).trim();

    if (!targetConcept) {
      setError("Please enter a concept or topic.");
      return;
    }

    if (overrideConcept) {
      setConcept(overrideConcept);
    }

    try {
      setLoading(true);
      setError("");
      setRoadmap(null);
      setCheckedQuestions({});

      const result = await generateRoadmap(targetConcept, weeks);

      if (!Array.isArray(result?.levels) || result.levels.length === 0) {
        throw new Error("Roadmap response is missing levels.");
      }

      setRoadmap(result);
      if (user?.id) {
        const title = result.title || `${targetConcept} Roadmap`;
        const payload = {
          concept: targetConcept,
          weeks: result.duration_weeks || weeks,
          roadmap: result,
          checkedQuestions: {},
        };
        try {
          const saved = await createHistoryItem("roadmap", title, payload);
          setActiveHistoryId(saved.id);
          setHistory((prev) => [saved, ...prev]);
        } catch (histErr) {
          console.error("Failed to save roadmap history:", histErr);
        }
      }
      toast.success(`${weeks}-week roadmap generated!`);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.detail ||
        err.message ||
        "Failed to generate roadmap. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (key) => {
    setCheckedQuestions((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (user?.id && activeHistoryId) {
        setHistory((items) =>
          items.map((entry) =>
            entry.id === activeHistoryId
              ? { ...entry, checkedQuestions: next }
              : entry
          )
        );
        patchHistoryItem("roadmap", activeHistoryId, {
          checkedQuestions: next,
        }).catch(() => {
          // silent background sync retry not needed
        });
      }
      return next;
    });
  };

  const totalQuestions = roadmap
    ? roadmap.levels.reduce(
        (sum, lvl) =>
          sum + (Array.isArray(lvl.practice_questions) ? lvl.practice_questions.length : 0),
        0
      )
    : 0;
  const completedQuestions = Object.values(checkedQuestions).filter(Boolean).length;
  const completionPct =
    totalQuestions > 0 ? Math.round((completedQuestions / totalQuestions) * 100) : 0;

  return (
    <div className="min-h-screen pb-24 bg-gradient-to-b from-sky-50/40 via-white to-slate-50">
      <Toaster position="top-right" />
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-28 sm:pt-36 lg:pt-40">
        {/* Hero */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-sky-100/80 text-sky-600 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full mb-5 sm:mb-6 font-medium text-xs sm:text-sm border border-sky-200/50">
            <Sparkles size={15} className="shrink-0" />
            AI Generated Learning Plans
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900">
            AI <span className="text-sky-500">Roadmaps</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-500 mt-3 sm:mt-4 max-w-2xl mx-auto">
            Choose a DSA topic and your timeline in weeks to get an optimal
            step-by-step plan with patterns, milestones, and practice problems.
          </p>
        </div>

        {/* Search + Duration Selector */}
        <form onSubmit={handleGenerate} className="mt-8 sm:mt-10">
          <div className="flex flex-col md:flex-row gap-3">
            <input
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder="e.g. Dynamic Programming, Graphs, System Design..."
              className="flex-1 h-12 sm:h-14 px-4 sm:px-5 rounded-2xl border border-sky-200 bg-white shadow-md outline-none focus:ring-2 focus:ring-sky-400 text-sm sm:text-base text-slate-800"
            />

            <div className="flex flex-col sm:flex-row gap-3 md:contents">
              <div className="relative flex items-center sm:w-40 md:w-44 shrink-0">
                <Calendar className="w-4 h-4 text-sky-500 absolute left-4 pointer-events-none" />
                <select
                  value={weeks}
                  onChange={(e) => setWeeks(Number(e.target.value))}
                  aria-label="Select roadmap duration in weeks"
                  className="w-full h-12 sm:h-14 pl-10 pr-4 rounded-2xl border border-sky-200 bg-white text-slate-800 text-sm sm:text-base font-semibold shadow-md outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                >
                  {DURATION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex-1 md:flex-initial h-12 sm:h-14 px-6 sm:px-8 rounded-2xl text-white text-sm sm:text-base font-semibold bg-gradient-to-r from-sky-500 to-blue-600 shadow-lg hover:scale-[1.02] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {loading ? "Generating..." : "Generate"}
              </button>

              {user && (
                <button
                  type="button"
                  onClick={() => setHistoryOpen(true)}
                  className="h-12 sm:h-14 px-5 rounded-2xl border border-slate-200 bg-white hover:bg-sky-50 hover:border-sky-200 text-slate-700 hover:text-sky-600 text-sm sm:text-base font-semibold shadow-md inline-flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                >
                  <History className="w-4 h-4" />
                  <span>History</span>
                  {history.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-700">
                      {history.length}
                    </span>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>

        {user && (
          <HistoryDrawer
            open={historyOpen}
            onClose={() => setHistoryOpen(false)}
            title="Roadmap History"
            emptyText="Your generated roadmaps will appear here."
            items={history}
            onSelect={(item) => {
              setConcept(item.concept || "");
              setWeeks(item.weeks || 4);
              setRoadmap(item.roadmap || null);
              setCheckedQuestions(item.checkedQuestions || {});
              setActiveHistoryId(item.id);
              setError("");
              toast.success("Loaded roadmap from history");
            }}
            onDelete={async (id) => {
              try {
                await removeHistoryItem("roadmap", id);
                setHistory((prev) => prev.filter((item) => item.id !== id));
                if (activeHistoryId === id) setActiveHistoryId(null);
              } catch {
                toast.error("Failed to delete roadmap");
              }
            }}
            onClear={async () => {
              try {
                await clearAllHistory("roadmap");
                setHistory([]);
                setActiveHistoryId(null);
              } catch {
                toast.error("Failed to clear history");
              }
            }}
            renderMeta={(item) => (
              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 font-semibold">
                {item.weeks} week{item.weeks === 1 ? "" : "s"}
              </span>
            )}
          />
        )}

        {/* Quick Topic Chips */}
        <div className="flex flex-wrap justify-center gap-2 mt-5">
          {QUICK_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              disabled={loading}
              onClick={() => handleGenerate(null, topic)}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white hover:bg-sky-50 text-slate-600 hover:text-sky-600 border border-slate-200 hover:border-sky-200 transition cursor-pointer disabled:opacity-50"
            >
              {topic}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 text-red-600 px-5 py-3.5 rounded-2xl text-sm font-medium">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="mt-10 space-y-4">
            <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-6 text-center">
              <div className="inline-flex items-center gap-2 text-sky-600 font-semibold">
                <Map className="w-5 h-5 animate-bounce" />
                Building your {weeks}-week roadmap...
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Sequencing topics, core patterns, milestones, and LeetCode problems
              </p>
            </div>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 rounded-3xl bg-white border border-slate-100 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Roadmap Output */}
        {!loading && roadmap && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-10 space-y-6"
          >
            {/* Summary Banner */}
            <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 p-5 sm:p-8 text-white shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-xl sm:text-3xl font-extrabold break-words">
                    {roadmap.title}
                  </h2>
                  {roadmap.summary && (
                    <p className="mt-2 text-sm sm:text-base text-sky-50/90 max-w-2xl leading-relaxed">
                      {roadmap.summary}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/15 border border-white/25 text-sm font-semibold">
                    <Calendar className="w-4 h-4" />
                    {roadmap.duration_weeks} week
                    {roadmap.duration_weeks === 1 ? "" : "s"}
                  </div>
                  {roadmap.total_hours && (
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/15 border border-white/25 text-sm font-semibold">
                      <Clock className="w-4 h-4" />
                      {roadmap.total_hours}
                    </div>
                  )}
                </div>
              </div>

              {totalQuestions > 0 && (
                <div className="mt-6 pt-5 border-t border-white/20">
                  <div className="flex justify-between text-xs font-semibold text-sky-50 mb-2">
                    <span>
                      Practice Progress ({completedQuestions} / {totalQuestions} solved)
                    </span>
                    <span>{completionPct}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-500"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Stage Blocks */}
            <div className="space-y-4">
              {roadmap.levels.map((level, index) => (
                <RoadmapBlock
                  key={`${level.level}-${index}`}
                  level={level}
                  index={index}
                  defaultOpen={index === 0}
                  checkedQuestions={checkedQuestions}
                  onToggleQuestion={toggleQuestion}
                />
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
