import { useState } from "react";
import {
  Lightbulb,
  Clock,
  Cpu,
  Code2,
  Copy,
  Check,
  BookOpen,
  Zap,
} from "lucide-react";
import LogicAnimationPlayer from "./LogicAnimationPlayer";

export default function ExplanationCard({ explanation, selectedLanguage }) {
  const [copied, setCopied] = useState(false);

  if (!explanation) return null;

  const language = explanation.language || selectedLanguage || "Python";

  const handleCopyCode = () => {
    if (explanation.solution_code) {
      navigator.clipboard.writeText(explanation.solution_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const steps = Array.isArray(explanation.steps) ? explanation.steps : [];
  const animationSteps = Array.isArray(explanation.animation_steps)
    ? explanation.animation_steps
    : [];
  const timeComp =
    explanation.complexity?.time || "O(N) - Linear time complexity";
  const spaceComp =
    explanation.complexity?.space || "O(1) - Constant auxiliary space";

  return (
    <div className="bg-white/90 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-xl border border-sky-100/60 space-y-7 sm:space-y-10">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5 sm:pb-6">
        <div className="p-2.5 sm:p-3 bg-sky-50 text-sky-500 rounded-2xl shrink-0">
          <BookOpen className="w-6 h-6 sm:w-7 sm:h-7" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl sm:text-3xl font-extrabold text-slate-800">
            Direct Explanation & Solution Guide
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Intuitive breakdown, animated walkthrough, complexity analysis, and{" "}
            <span className="font-semibold text-sky-600">{language}</span>{" "}
            solution
          </p>
        </div>
      </div>

      {/* Animated Logic Walkthrough Video */}
      {(animationSteps.length > 0 || steps.length > 0) && (
        <LogicAnimationPlayer
          animationSteps={animationSteps}
          fallbackSteps={steps}
        />
      )}

      {/* Direct Explanation / Core Logic */}
      {explanation.logic && (
        <div className="bg-gradient-to-br from-sky-50/80 to-blue-50/40 rounded-2xl p-6 border border-sky-100">
          <h3 className="text-xl font-bold text-sky-900 mb-3 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-sky-600" />
            Core Intuition & Direct Explanation
          </h3>
          <p className="text-slate-700 leading-relaxed text-base">
            {explanation.logic}
          </p>
        </div>
      )}

      {/* Step-by-Step Guide */}
      {steps.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-5 flex items-center gap-2">
            <Zap className="w-5 h-5 text-sky-500" />
            Step-by-Step Guide
          </h3>
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div
                key={index}
                className="group flex items-start gap-4 p-5 rounded-2xl bg-white border border-slate-100 hover:border-sky-200 shadow-sm hover:shadow-md transition-all duration-200"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-sky-500 text-white font-bold flex items-center justify-center text-sm shadow-md group-hover:scale-110 transition-transform">
                  {index + 1}
                </div>
                <div className="flex-1 pt-1">
                  <p className="text-slate-700 font-medium leading-relaxed">
                    {step}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complexity Analysis */}
      <div>
        <h3 className="text-xl font-bold text-slate-800 mb-5 flex items-center gap-2">
          <Clock className="w-5 h-5 text-sky-500" />
          Complexity Analysis
        </h3>
        <div className="grid md:grid-cols-2 gap-5">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-sky-50/90 via-blue-50/50 to-white border border-sky-200/80 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-sky-500 text-white rounded-xl shadow-sm">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-sky-600 uppercase tracking-wider">
                  Primary Metric
                </span>
                <h4 className="text-lg font-bold text-slate-800">
                  Time Complexity
                </h4>
              </div>
            </div>
            <div className="mt-4 inline-block bg-sky-100 text-sky-800 font-mono font-bold px-4 py-2 rounded-xl text-sm sm:text-base border border-sky-200">
              {timeComp}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-50 via-gray-50/50 to-white border border-slate-200/80 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-slate-700 text-white rounded-xl shadow-sm">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Memory Usage
                </span>
                <h4 className="text-lg font-bold text-slate-800">
                  Space Complexity
                </h4>
              </div>
            </div>
            <div className="mt-4 inline-block bg-slate-100 text-slate-700 font-mono font-bold px-4 py-2 rounded-xl text-sm sm:text-base border border-slate-200">
              {spaceComp}
            </div>
          </div>
        </div>
      </div>

      {/* Solution Code */}
      {explanation.solution_code && (
        <div className="pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-sky-500 shrink-0" />
              Optimal Solution Code ({language})
            </h3>
            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors shadow-sm cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Code
                </>
              )}
            </button>
          </div>

          <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-800 bg-slate-900">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800 text-xs text-slate-400">
              <span className="font-mono text-sky-400">
                {language} Solution
              </span>
              <span>Optimal Approach</span>
            </div>
            <pre className="p-4 sm:p-6 text-emerald-400 overflow-x-auto whitespace-pre font-mono text-xs sm:text-sm leading-relaxed">
              {explanation.solution_code}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
