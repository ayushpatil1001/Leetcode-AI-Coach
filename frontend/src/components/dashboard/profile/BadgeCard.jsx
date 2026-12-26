export default function BadgeCard({ dashboard }) {
  const badges = dashboard?.badges?.matchedUser?.badges || [];

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
      <h2 className="text-lg font-bold text-slate-900 mb-4">Badges</h2>

      {badges.length === 0 ? (
        <p className="text-sm text-slate-500">No badges earned yet.</p>
      ) : (
        <div className="space-y-3">
          {badges.slice(0, 6).map((badge) => (
            <div
              key={badge.id}
              className="flex items-center gap-3 bg-slate-50 border border-slate-100 rounded-2xl p-3"
            >
              {badge.icon && (
                <img
                  src={badge.icon}
                  alt={badge.displayName}
                  className="w-10 h-10 object-contain shrink-0"
                />
              )}
              <span className="font-semibold text-sm text-slate-800">
                {badge.displayName}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
