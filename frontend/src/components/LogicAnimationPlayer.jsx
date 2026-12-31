import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Video,
} from "lucide-react";

const SPEEDS = [0.5, 1, 1.5, 2];

export default function LogicAnimationPlayer({
  animationSteps = [],
  fallbackSteps = [],
}) {
  const frames = useMemo(() => {
    if (Array.isArray(animationSteps) && animationSteps.length > 0) {
      return animationSteps.map((step, idx) => ({
        title: step.title || `Step ${idx + 1}`,
        description: step.description || "",
        array: Array.isArray(step.array) ? step.array : [],
        highlightIndices: Array.isArray(step.highlight_indices)
          ? step.highlight_indices
          : [],
        pointers:
          step.pointers && typeof step.pointers === "object"
            ? step.pointers
            : {},
        state:
          step.state && typeof step.state === "object" ? step.state : {},
      }));
    }

    if (Array.isArray(fallbackSteps) && fallbackSteps.length > 0) {
      return fallbackSteps.map((text, idx) => ({
        title: `Step ${idx + 1}`,
        description: text,
        array: [],
        highlightIndices: [],
        pointers: {},
        state: {},
      }));
    }

    return [];
  }, [animationSteps, fallbackSteps]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    setCurrentIndex(0);
    setIsPlaying(frames.length > 1);
  }, [frames]);

  useEffect(() => {
    if (!isPlaying || frames.length <= 1) return;
    const durationMs = Math.round(2800 / speed);
    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % frames.length);
    }, durationMs);
    return () => clearTimeout(timer);
  }, [isPlaying, currentIndex, speed, frames.length]);

  if (frames.length === 0) return null;

  const frame = frames[currentIndex] || frames[0];
  const progressPct =
    frames.length > 1
      ? Math.round(((currentIndex + 1) / frames.length) * 100)
      : 100;

  const pointerEntries = Object.entries(frame.pointers);
  const stateEntries = Object.entries(frame.state);

  const cycleSpeed = () => {
    const nextIdx = (SPEEDS.indexOf(speed) + 1) % SPEEDS.length;
    setSpeed(SPEEDS[nextIdx]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
          <Video className="w-5 h-5 text-sky-500 shrink-0" />
          Animated Logic Walkthrough
        </h3>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-sky-100 text-sky-700 border border-sky-200">
          Scene {currentIndex + 1} / {frames.length}
        </span>
      </div>

      {/* Cinema Player Frame */}
      <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-xl">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs text-slate-400">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/90 shrink-0" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90 shrink-0" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90 shrink-0" />
            <span className="ml-1 sm:ml-2 font-mono text-slate-300 truncate">
              algorithm-visualizer.mp4
            </span>
          </div>
          <span className="font-mono text-sky-400 shrink-0">
            {isPlaying ? "PLAYING" : "PAUSED"} • {speed}x
          </span>
        </div>

        {/* Visual Stage */}
        <div className="min-h-[220px] sm:min-h-[260px] p-4 sm:p-8 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.14),_transparent_60%)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.97 }}
              transition={{ duration: 0.35 }}
              className="w-full flex flex-col items-center text-center space-y-5 sm:space-y-6"
            >
              {/* Title */}
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-sky-400 mb-1.5">
                  Frame {currentIndex + 1}
                </span>
                <h4 className="text-lg sm:text-2xl font-extrabold text-white">
                  {frame.title}
                </h4>
              </div>

              {/* Animated Array / Elements */}
              {frame.array.length > 0 && (
                <div className="flex flex-wrap items-end justify-center gap-2 sm:gap-3 pt-2 sm:pt-4 max-w-full">
                  {frame.array.map((val, idx) => {
                    const isHighlighted = frame.highlightIndices.includes(idx);
                    const cellPointers = pointerEntries
                      .filter(([, pIdx]) => Number(pIdx) === idx)
                      .map(([name]) => name);

                    return (
                      <div key={idx} className="flex flex-col items-center">
                        {/* Pointers above box */}
                        <div className="h-6 flex items-end justify-center gap-1 mb-1">
                          {cellPointers.map((name) => (
                            <motion.span
                              key={name}
                              initial={{ opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="px-1.5 sm:px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-mono text-[10px] sm:text-[11px] font-extrabold shadow"
                            >
                              {name}
                            </motion.span>
                          ))}
                        </div>

                        {/* Value box */}
                        <motion.div
                          layout
                          animate={{
                            scale: isHighlighted ? 1.1 : 1,
                            y: isHighlighted ? -4 : 0,
                          }}
                          transition={{ type: "spring", stiffness: 280, damping: 20 }}
                          className={`min-w-[42px] h-[42px] sm:min-w-[52px] sm:h-[52px] px-2.5 sm:px-3 rounded-xl flex items-center justify-center font-mono text-sm sm:text-base font-bold border-2 transition-colors ${
                            isHighlighted
                              ? "bg-sky-500 border-sky-300 text-white shadow-[0_0_24px_rgba(14,165,233,0.65)]"
                              : "bg-slate-900 border-slate-700 text-slate-200"
                          }`}
                        >
                          {String(val)}
                        </motion.div>

                        {/* Index */}
                        <span className="text-[10px] font-mono text-slate-500 mt-1.5">
                          [{idx}]
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* State Variables */}
              {stateEntries.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                  {stateEntries.map(([k, v]) => (
                    <motion.div
                      key={k}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 font-mono text-[11px] sm:text-xs break-all"
                    >
                      <span className="text-sky-400 font-semibold">{k}:</span>{" "}
                      <span className="text-emerald-300">{String(v)}</span>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Caption / Narration */}
              {frame.description && (
                <p className="max-w-2xl text-xs sm:text-base text-slate-300 leading-relaxed bg-slate-900/75 border border-slate-800 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl">
                  {frame.description}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Timeline & Controls */}
        <div className="px-3.5 sm:px-5 py-3 sm:py-3.5 bg-slate-900 border-t border-slate-800 space-y-3">
          {/* Clickable Progress Scrubber */}
          <div className="flex items-center gap-1.5">
            {frames.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setIsPlaying(false);
                }}
                aria-label={`Jump to frame ${idx + 1}`}
                className="flex-1 h-2 rounded-full overflow-hidden bg-slate-700/80 cursor-pointer group"
              >
                <div
                  className={`h-full transition-all duration-300 ${
                    idx < currentIndex
                      ? "w-full bg-sky-500"
                      : idx === currentIndex
                      ? "w-full bg-sky-400"
                      : "w-0"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentIndex((prev) =>
                    prev === 0 ? frames.length - 1 : prev - 1
                  );
                }}
                title="Previous frame"
                aria-label="Previous frame"
                className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                title={isPlaying ? "Pause" : "Play"}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-bold transition cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    Play
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentIndex((prev) => (prev + 1) % frames.length);
                }}
                title="Next frame"
                aria-label="Next frame"
                className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentIndex(0);
                  setIsPlaying(true);
                }}
                title="Restart"
                aria-label="Restart"
                className="p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-xs font-mono text-slate-400 hidden sm:inline">
                {progressPct}%
              </span>
              <button
                type="button"
                onClick={cycleSpeed}
                title="Change playback speed"
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold transition cursor-pointer"
              >
                {speed}x
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
