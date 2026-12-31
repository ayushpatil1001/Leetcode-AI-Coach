import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Sparkles, Map } from "lucide-react";

export default function WelcomeCard({ dashboard }) {
  const user = dashboard?.profile?.matchedUser;
  const name = user?.profile?.realName || user?.username || "Coder";
  const username = user?.username;

  const hour = new Date().getHours();
  let greeting = "Good Evening";
  if (hour < 12) greeting = "Good Morning";
  else if (hour < 17) greeting = "Good Afternoon";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-600 p-5 sm:p-8 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6"
    >
      <div className="min-w-0">
        <p className="text-xs sm:text-sm font-medium text-sky-100 mb-1">
          {username ? `@${username}` : "LeetCode Analytics"}
        </p>
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight break-words">
          {greeting}, {name}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-sky-50/90 max-w-xl">
          Track your progress, inspect topic strengths, and sharpen your problem-solving every day.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 shrink-0">
        <Link
          to="/coach"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-sky-600 hover:bg-sky-50 font-semibold shadow-sm transition"
        >
          <Sparkles className="w-4 h-4" />
          AI Coach
        </Link>
        <Link
          to="/roadmap"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-semibold backdrop-blur-sm transition"
        >
          <Map className="w-4 h-4" />
          Roadmap
        </Link>
      </div>
    </motion.div>
  );
}
