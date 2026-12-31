import { useMemo } from "react";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getCellColor(count) {
  if (count === null) return "bg-transparent";
  if (count === 0) return "bg-[#ebedf0]";
  if (count <= 2) return "bg-[#9be9a8]";
  if (count <= 5) return "bg-[#40c463]";
  if (count <= 9) return "bg-[#30a14e]";
  return "bg-[#216e39]";
}

export default function ContributionHeatmap({ dashboard }) {
  const { weeks, monthLabels, totalSubmissions, activeDays, maxStreak } =
    useMemo(() => {
      const calendar = dashboard?.calendar?.matchedUser?.userCalendar;
      let raw = {};
      try {
        raw = JSON.parse(calendar?.submissionCalendar || "{}");
      } catch {
        raw = {};
      }

      // Build normalized map keyed by UTC midnight unix seconds
      const normalized = {};
      for (const [k, v] of Object.entries(raw)) {
        const ts = Number(k);
        if (!Number.isFinite(ts)) continue;
        const d = new Date(ts * 1000);
        const dayKey = Date.UTC(
          d.getUTCFullYear(),
          d.getUTCMonth(),
          d.getUTCDate()
        );
        normalized[dayKey] = (normalized[dayKey] || 0) + Number(v || 0);
      }

      const now = new Date();
      const todayUtc = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate()
      );
      const startUtc = todayUtc - 364 * 86400 * 1000;

      // Pad start backwards to Sunday so rows align Sun(0)..Sat(6) like GitHub
      const startDate = new Date(startUtc);
      const leadingPad = startDate.getUTCDay();
      const gridStartUtc = startUtc - leadingPad * 86400 * 1000;

      const builtWeeks = [];
      const labels = [];
      let total = 0;
      let active = 0;
      let currentStreak = 0;
      let longestStreak = 0;
      let lastMonth = -1;

      let cursor = gridStartUtc;
      let weekIdx = 0;

      while (cursor <= todayUtc) {
        const week = [];
        for (let dow = 0; dow < 7; dow++) {
          const dayTs = cursor + dow * 86400 * 1000;
          if (dayTs < startUtc || dayTs > todayUtc) {
            week.push({ date: null, count: null, label: "" });
          } else {
            const d = new Date(dayTs);
            const count = normalized[dayTs] || 0;
            total += count;
            if (count > 0) {
              active += 1;
              currentStreak += 1;
              if (currentStreak > longestStreak) longestStreak = currentStreak;
            } else {
              currentStreak = 0;
            }

            if (dow === 0 || (weekIdx === 0 && dayTs === startUtc)) {
              const m = d.getUTCMonth();
              if (m !== lastMonth) {
                labels.push({ weekIdx, label: MONTHS[m] });
                lastMonth = m;
              }
            }

            const dateLabel = d.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              timeZone: "UTC",
            });

            week.push({
              date: dateLabel,
              count,
              label:
                count === 0
                  ? `No submissions on ${dateLabel}`
                  : `${count} submission${count === 1 ? "" : "s"} on ${dateLabel}`,
            });
          }
        }
        builtWeeks.push(week);
        cursor += 7 * 86400 * 1000;
        weekIdx += 1;
      }

      return {
        weeks: builtWeeks,
        monthLabels: labels,
        totalSubmissions: total,
        activeDays: active,
        maxStreak: longestStreak,
      };
    }, [dashboard]);

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition p-5 sm:p-7">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Submission Activity
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            <span className="font-semibold text-slate-800">
              {totalSubmissions}
            </span>{" "}
            submissions in the last 365 days
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm">
          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-600">
            Active days:{" "}
            <span className="font-bold text-slate-900">{activeDays}</span>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-600">
            Max streak:{" "}
            <span className="font-bold text-slate-900">{maxStreak}</span>
          </div>
        </div>
      </div>

      {/* Mobile Swipe Hint */}
      <p className="md:hidden text-[11px] text-slate-400 mb-2">
        Swipe horizontally to view all 365 days →
      </p>

      {/* GitHub-Style 365-Day Grid */}
      <div className="overflow-x-auto pb-2 overscroll-x-contain">
        <div className="inline-block min-w-full">
          {/* Month Labels */}
          <div className="flex pl-9 mb-2 text-[11px] font-medium text-slate-500 relative h-4">
            {monthLabels.map((m) => (
              <span
                key={`${m.label}-${m.weekIdx}`}
                style={{ left: `${m.weekIdx * 15}px` }}
                className="absolute whitespace-nowrap"
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Day-of-week Labels */}
            <div className="grid grid-rows-7 gap-[3px] text-[10px] font-medium text-slate-400 pr-1 shrink-0 w-7">
              <span className="h-[12px] leading-[12px]" />
              <span className="h-[12px] leading-[12px]">Mon</span>
              <span className="h-[12px] leading-[12px]" />
              <span className="h-[12px] leading-[12px]">Wed</span>
              <span className="h-[12px] leading-[12px]" />
              <span className="h-[12px] leading-[12px]">Fri</span>
              <span className="h-[12px] leading-[12px]" />
            </div>

            {/* Weeks x 7 Days */}
            <div className="flex gap-[3px]">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-[3px]">
                  {week.map((day, dIdx) =>
                    day.count === null ? (
                      <div key={dIdx} className="w-[12px] h-[12px]" />
                    ) : (
                      <div
                        key={dIdx}
                        data-tooltip-id="github-heat-tooltip"
                        data-tooltip-content={day.label}
                        className={`w-[12px] h-[12px] rounded-[2px] ${getCellColor(
                          day.count
                        )} hover:ring-1 hover:ring-slate-400 transition-transform`}
                      />
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Tooltip
        id="github-heat-tooltip"
        style={{
          fontSize: "12px",
          padding: "6px 10px",
          borderRadius: "8px",
          backgroundColor: "#0f172a",
        }}
      />

      {/* Footer Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
        <span>
          {totalSubmissions === 0
            ? "No submissions recorded in the past year."
            : "Each square represents one UTC day of LeetCode activity."}
        </span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <div className="w-[11px] h-[11px] rounded-[2px] bg-[#ebedf0]" />
          <div className="w-[11px] h-[11px] rounded-[2px] bg-[#9be9a8]" />
          <div className="w-[11px] h-[11px] rounded-[2px] bg-[#40c463]" />
          <div className="w-[11px] h-[11px] rounded-[2px] bg-[#30a14e]" />
          <div className="w-[11px] h-[11px] rounded-[2px] bg-[#216e39]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
