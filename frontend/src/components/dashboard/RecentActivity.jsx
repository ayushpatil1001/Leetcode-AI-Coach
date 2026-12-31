const colors = {
  Easy: "bg-emerald-100 text-emerald-700",
  Medium: "bg-amber-100 text-amber-700",
  Hard: "bg-rose-100 text-rose-700",
};

export default function RecentActivity({ dashboard }) {
  const rawRecent =
    dashboard?.recent?.recentAcSubmissionList ||
    dashboard?.recentSubmissions ||
    [];

  const activity = rawRecent.slice(0, 8).map((item) => {
    const ts = Number(item.timestamp);
    const timeLabel =
      Number.isFinite(ts) && ts > 0
        ? new Date(ts * 1000).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : item.time || "";

    return {
      id: item.id,
      title: item.title,
      titleSlug: item.titleSlug,
      difficulty: item.difficulty,
      time: timeLabel,
    };
  });

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition p-5 sm:p-7 h-full flex flex-col">
      <div className="mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">Recent Activity</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Latest accepted submissions
        </p>
      </div>

      {activity.length === 0 ? (
        <div className="py-10 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-200 my-auto">
          <p className="text-sm font-medium text-slate-500">
            No recent accepted submissions found.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 flex-1">
          {activity.map((item, index) => (
            <div
              key={item.id || index}
              className="flex justify-between items-center gap-4 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                {item.titleSlug ? (
                  <a
                    href={`https://leetcode.com/problems/${item.titleSlug}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-sm sm:text-base text-slate-800 hover:text-sky-600 transition block truncate"
                  >
                    {item.title}
                  </a>
                ) : (
                  <h3 className="font-semibold text-sm sm:text-base text-slate-800 truncate">
                    {item.title}
                  </h3>
                )}
                <p className="text-xs text-slate-400 mt-0.5">{item.time}</p>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${
                  colors[item.difficulty] || "bg-emerald-100 text-emerald-700"
                }`}
              >
                {item.difficulty || "Accepted"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
