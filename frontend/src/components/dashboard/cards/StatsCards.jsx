import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Flame, Trophy } from "lucide-react";

function AnimatedNumber({ end, duration = 900 }) {
  const target = Number(end) || 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frameId;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return <>{display}</>;
}

export default function StatsCards({ dashboard }) {
  const stats = dashboard?.profile?.matchedUser?.submitStats?.acSubmissionNum;
  if (!Array.isArray(stats)) return null;

  const byDifficulty = (label) =>
    stats.find((s) => s.difficulty === label)?.count || 0;

  const cards = [
    {
      title: "Total Solved",
      value: byDifficulty("All"),
      color: "from-sky-500 to-blue-600",
      icon: Trophy,
    },
    {
      title: "Easy",
      value: byDifficulty("Easy"),
      color: "from-emerald-500 to-green-600",
      icon: CheckCircle2,
    },
    {
      title: "Medium",
      value: byDifficulty("Medium"),
      color: "from-amber-400 to-orange-500",
      icon: Circle,
    },
    {
      title: "Hard",
      value: byDifficulty("Hard"),
      color: "from-rose-500 to-red-600",
      icon: Flame,
    },
  ];

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            whileHover={{ y: -2 }}
            className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition p-4 sm:p-6 flex items-center gap-3 sm:gap-4"
          >
            <div
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-sm shrink-0`}
            >
              <Icon className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-sm font-medium text-slate-500 truncate">
                {card.title}
              </p>
              <div className="text-xl sm:text-3xl font-extrabold text-slate-900">
                <AnimatedNumber end={card.value} />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
