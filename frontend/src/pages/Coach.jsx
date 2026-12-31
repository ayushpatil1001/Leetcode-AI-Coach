import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ProblemCard from "../components/ProblemCard";
import ExplanationCard from "../components/ExplanationCard";
import HistoryDrawer from "../components/HistoryDrawer";
import Navbar from "../components/Navbar";

import { useAuth } from "../context/AuthContext";
import { analyzeProblem, explainProblem } from "../services/coachApi";
import {
  clearAllHistory,
  createHistoryItem,
  fetchHistory,
  removeHistoryItem,
} from "../services/historyApi";

import toast, { Toaster } from "react-hot-toast";
import {
  Sparkles,
  Brain,
  Zap,
  Clock,
  CheckCircle2,
  Code2,
  History,
} from "lucide-react";

const LANGUAGES = [
  "Python",
  "JavaScript",
  "TypeScript",
  "Java",
  "C++",
  "C",
  "Go",
  "Rust",
];

const LOADING_STEPS = [
  {
    icon: Brain,
    title: "Reading & Understanding Problem Statement...",
    subtitle: "Parsing constraints, parameters, and core objective",
    badge: "Step 1 of 4",
    color: "text-sky-500",
    borderColor: "border-sky-200",
    bgColor: "bg-sky-50/80",
  },
  {
    icon: Zap,
    title: "Formulating Optimal Logic & Algorithm...",
    subtitle: "Evaluating data structures and optimal approach",
    badge: "Step 2 of 4",
    color: "text-amber-500",
    borderColor: "border-amber-200",
    bgColor: "bg-amber-50/80",
  },
  {
    icon: Clock,
    title: "Computing Time & Space Complexity Analysis...",
    subtitle: "Determining exact Big-O runtime boundaries",
    badge: "Step 3 of 4",
    color: "text-emerald-500",
    borderColor: "border-emerald-200",
    bgColor: "bg-emerald-50/80",
  },
  {
    icon: Sparkles,
    title: "Preparing Animated Walkthrough & Code...",
    subtitle: "Building step-by-step animation frames and optimal solution",
    badge: "Step 4 of 4",
    color: "text-indigo-500",
    borderColor: "border-indigo-200",
    bgColor: "bg-indigo-50/80",
  },
];

export default function Coach() {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("Python");
  const [analysis, setAnalysis] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    let active = true;
    if (user?.id) {
      fetchHistory("coach")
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

  const handleAnalyze = async (e) => {
    e?.preventDefault();
    if (!input.trim()) {
      toast.error("Please enter a problem statement or LeetCode URL");
      return;
    }

    let interval;
    try {
      setLoading(true);
      setLoadingStep(0);
      setAnalysis(null);
      setExplanation(null);

      interval = setInterval(() => {
        setLoadingStep((prev) =>
          prev < LOADING_STEPS.length - 1 ? prev + 1 : prev
        );
      }, 1600);

      const [analysisRes, expRes] = await Promise.allSettled([
        analyzeProblem(input.trim()),
        explainProblem(input.trim(), language),
      ]);

      if (interval) clearInterval(interval);

      setLoadingStep(LOADING_STEPS.length - 1);
      await new Promise((r) => setTimeout(r, 300));

      const analysisOk = analysisRes.status === "fulfilled";
      const explainOk = expRes.status === "fulfilled";

      if (analysisOk) {
        setAnalysis(analysisRes.value);
      } else {
        toast.error(
          analysisRes.reason?.response?.data?.detail ||
            "Failed to analyze problem"
        );
      }

      if (explainOk) {
        setExplanation(expRes.value);
      } else {
        toast.error(
          expRes.reason?.response?.data?.detail ||
            "Failed to generate explanation & animation"
        );
      }

      if (user?.id && (analysisOk || explainOk)) {
        const title =
          (analysisOk && analysisRes.value?.title) ||
          input.trim().slice(0, 60);
        const payload = {
          difficulty: analysisOk ? analysisRes.value?.difficulty : null,
          language:
            (explainOk && expRes.value?.language) || language,
          input: input.trim(),
          analysis: analysisOk ? analysisRes.value : null,
          explanation: explainOk ? expRes.value : null,
        };
        try {
          const saved = await createHistoryItem("coach", title, payload);
          setHistory((prev) => [saved, ...prev]);
        } catch (histErr) {
          console.error("Failed to save coach history:", histErr);
        }
      }

      if (analysisOk && explainOk) {
        toast.success(`Solution & animated walkthrough ready in ${language}!`);
      }
    } catch (err) {
      if (interval) clearInterval(interval);
      toast.error("Failed to analyze problem");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const currentStepInfo = LOADING_STEPS[loadingStep];
  const StepIcon = currentStepInfo.icon;
  const progressPercent = Math.min(
    100,
    Math.round(((loadingStep + 1) / LOADING_STEPS.length) * 100)
  );

  return (
    <div className="min-h-screen pb-24 bg-gradient-to-b from-sky-50/40 via-white to-slate-50">
      <Toaster position="top-right" />

      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 sm:pt-36 lg:pt-40">
        {/* Hero */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-sky-100/80 text-sky-600 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full mb-5 sm:mb-6 font-medium text-xs sm:text-sm border border-sky-200/50">
            <Sparkles size={16} className="shrink-0" />
            <span>AI Problem Solving & Animated Explanations</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-7xl font-extrabold tracking-tight text-slate-800 leading-tight">
            Crack Any
            <span className="text-sky-500"> Coding Problem</span>
          </h1>

          <p className="mt-4 sm:mt-6 text-base sm:text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed">
            Pick your language and get an interactive animated walkthrough,
            step-by-step guide, complexity analysis, and optimal solution code.
          </p>
        </div>

        {/* Search + Language Selector */}
        <form onSubmit={handleAnalyze} className="max-w-5xl mx-auto mt-8 sm:mt-12">
          <div className="flex flex-col md:flex-row gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste LeetCode URL or problem statement..."
              className="flex-1 h-12 sm:h-14 rounded-2xl border border-sky-200 bg-white/95 px-4 sm:px-5 shadow-md outline-none focus:ring-2 focus:ring-sky-400 transition-all text-sm sm:text-base text-slate-800"
            />

            <div className="flex flex-col sm:flex-row gap-3 md:contents">
              <div className="relative flex items-center sm:w-44 md:w-48 shrink-0">
                <Code2 className="w-4 h-4 text-sky-500 absolute left-4 pointer-events-none" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  aria-label="Select programming language"
                  className="w-full h-12 sm:h-14 pl-10 pr-4 rounded-2xl border border-sky-200 bg-white/95 text-slate-800 text-sm sm:text-base font-semibold shadow-md outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex-1 md:flex-initial h-12 sm:h-14 px-6 sm:px-8 rounded-2xl text-white text-sm sm:text-base font-semibold bg-gradient-to-r from-sky-500 to-blue-600 shadow-lg hover:scale-[1.02] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {loading ? "Analyzing..." : "Analyze & Explain"}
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
            title="Solution History"
            emptyText="Your solved problems will appear here."
            items={history}
            onSelect={(item) => {
              setInput(item.input || item.title || "");
              if (item.language) setLanguage(item.language);
              setAnalysis(item.analysis || null);
              setExplanation(item.explanation || null);
              toast.success("Loaded from history");
            }}
            onDelete={async (id) => {
              try {
                await removeHistoryItem("coach", id);
                setHistory((prev) => prev.filter((item) => item.id !== id));
              } catch {
                toast.error("Failed to delete history item");
              }
            }}
            onClear={async () => {
              try {
                await clearAllHistory("coach");
                setHistory([]);
              } catch {
                toast.error("Failed to clear history");
              }
            }}
            renderMeta={(item) => (
              <>
                {item.language && (
                  <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 font-semibold">
                    {item.language}
                  </span>
                )}
                {item.difficulty && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700 font-semibold">
                    {item.difficulty}
                  </span>
                )}
              </>
            )}
          />
        )}

        {/* Animated Multi-Step Loading Screen */}
        {loading && (
          <div className="max-w-2xl mx-auto mt-8 sm:mt-12">
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl border border-sky-100 text-center relative overflow-hidden">
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-5 sm:mb-6">
                <motion.div
                  className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 h-full rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={loadingStep}
                  initial={{ opacity: 0, y: 15, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -15, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                  className="flex flex-col items-center py-3 sm:py-4"
                >
                  <div
                    className={`p-3.5 sm:p-4 rounded-2xl ${currentStepInfo.bgColor} border ${currentStepInfo.borderColor} mb-4 shadow-sm`}
                  >
                    <StepIcon
                      className={`w-8 h-8 sm:w-10 sm:h-10 ${currentStepInfo.color} animate-bounce`}
                    />
                  </div>

                  <span className="text-xs font-bold uppercase tracking-wider text-sky-600 bg-sky-100/80 px-3 py-1 rounded-full mb-3 border border-sky-200">
                    {currentStepInfo.badge}
                  </span>

                  <h3 className="text-lg sm:text-2xl font-extrabold text-slate-800">
                    {currentStepInfo.title}
                  </h3>

                  <p className="text-slate-500 text-xs sm:text-sm mt-2">
                    {currentStepInfo.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 pt-5 sm:pt-6 mt-4 border-t border-slate-100">
                {LOADING_STEPS.map((step, idx) => {
                  const isDone = idx < loadingStep;
                  const isCurrent = idx === loadingStep;
                  return (
                    <div
                      key={idx}
                      className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 ${
                        isCurrent
                          ? "bg-sky-50 text-sky-600 font-bold border border-sky-200 scale-105"
                          : isDone
                          ? "bg-slate-50 text-emerald-600 font-semibold"
                          : "text-slate-400 opacity-60"
                      }`}
                    >
                      <div className="flex items-center gap-1 text-xs">
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <span className="font-mono">{idx + 1}</span>
                        )}
                        <span className="hidden sm:inline">Step {idx + 1}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Analysis & Explanation Section */}
        {!loading && (analysis || explanation) && (
          <div className="mt-12 space-y-8 max-w-5xl mx-auto">
            {analysis && <ProblemCard analysis={analysis} />}
            {explanation && (
              <ExplanationCard
                explanation={explanation}
                selectedLanguage={language}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
