export default function TopicStats({ dashboard }) {
  const topics = dashboard?.topics?.matchedUser?.tagProblemCounts;
  const list = topics
    ? [
        ...(topics.fundamental || []),
        ...(topics.intermediate || []),
        ...(topics.advanced || []),
      ]
    : [];

  const top = list
    .sort((a, b) => (b.problemsSolved || 0) - (a.problemsSolved || 0))
    .slice(0, 8);

  const maxSolved = Math.max(1, ...top.map((t) => t.problemsSolved || 0));

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition p-5 sm:p-7 h-full flex flex-col">
      <div className="mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">Top Topics</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Most practiced DSA categories
        </p>
      </div>

      {top.length === 0 ? (
        <p className="text-sm text-slate-400 my-auto">
          No topic data available yet.
        </p>
      ) : (
        <div className="space-y-4 flex-1">
          {top.map((topic) => {
            const pct = Math.max(
              6,
              Math.round(((topic.problemsSolved || 0) / maxSolved) * 100)
            );
            return (
              <div key={topic.tagName}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700">
                    {topic.tagName}
                  </span>
                  <span className="font-bold text-slate-900">
                    {topic.problemsSolved}
                  </span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-blue-600 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
