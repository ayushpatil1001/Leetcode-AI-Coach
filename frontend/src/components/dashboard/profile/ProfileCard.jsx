import { motion } from "framer-motion";

export default function ProfileCard({ dashboard }) {
  const user = dashboard?.profile?.matchedUser;
  if (!user) return null;

  const profile = user.profile || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6"
    >
      <div className="flex flex-col items-center text-center">
        <img
          src={profile.userAvatar}
          alt={user.username}
          className="w-24 h-24 rounded-full border-4 border-sky-100 shadow-md object-cover bg-slate-100"
        />

        <h2 className="text-xl font-extrabold text-slate-900 mt-4">
          {profile.realName || user.username}
        </h2>

        <p className="text-sm text-slate-500 mt-0.5">@{user.username}</p>

        {profile.countryName && (
          <p className="text-xs text-slate-400 mt-1">{profile.countryName}</p>
        )}

        <div className="mt-5 w-full grid grid-cols-2 gap-2.5 sm:gap-3">
          <div className="bg-sky-50 border border-sky-100 rounded-2xl p-2.5 sm:p-3 min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500">Reputation</p>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 truncate">
              {profile.reputation ?? 0}
            </h3>
          </div>

          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-2.5 sm:p-3 min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-slate-500">Global Rank</p>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 truncate">
              {profile.ranking ? `#${profile.ranking.toLocaleString()}` : "—"}
            </h3>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
