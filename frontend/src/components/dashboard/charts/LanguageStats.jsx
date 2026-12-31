export default function LanguageStats({ dashboard }) {
  const raw = dashboard?.languages?.matchedUser?.languageProblemCount;
  const languages = Array.isArray(raw)
    ? [...raw]
        .sort((a, b) => (b.problemsSolved || 0) - (a.problemsSolved || 0))
        .slice(0, 8)
    : [];

  const maxSolved = Math.max(1, ...languages.map((l) => l.problemsSolved || 0));

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition p-5 sm:p-7 h-full flex flex-col">
      <div className="mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">Languages</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Accepted solutions by language
        </p>
      </div>

      {languages.length === 0 ? (
        <p className="text-sm text-slate-400 my-auto">
          No language stats available yet.
        </p>
      ) : (
        <div className="space-y-4 flex-1">
          {languages.map((lang) => {
            const pct = Math.max(
              6,
              Math.round(((lang.problemsSolved || 0) / maxSolved) * 100)
            );
            return (
              <div key={lang.languageName}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-slate-700">
                    {lang.languageName}
                  </span>
                  <span className="font-bold text-slate-900">
                    {lang.problemsSolved}
                  </span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-green-600 rounded-full transition-all duration-500"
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
