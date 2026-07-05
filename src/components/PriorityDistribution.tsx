import type { PriorityInsights } from '@/lib/priorityAnalysis';
import { PRIORITIES, PRIORITY_LABELS, type Priority } from '@/types/ticket';

const BAR_COLORS: Record<Priority, string> = {
  P1: 'bg-red-500',
  P2: 'bg-orange-500',
  P3: 'bg-amber-400',
  P4: 'bg-slate-400',
};

export function PriorityDistribution({
  insights,
}: {
  insights: PriorityInsights;
}) {
  const max = Math.max(1, ...PRIORITIES.map((p) => insights.byPriority[p]));

  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <h2 className="text-sm font-semibold text-gray-900">
        Priority distribution
      </h2>
      <div className="mt-4 space-y-3">
        {PRIORITIES.map((p) => {
          const count = insights.byPriority[p];
          return (
            <div key={p} className="flex items-center gap-3">
              <span className="w-28 shrink-0 text-xs font-medium text-gray-600">
                {PRIORITY_LABELS[p]}
              </span>
              <div className="h-2.5 flex-1 rounded-full bg-gray-100">
                <div
                  className={`h-2.5 rounded-full ${BAR_COLORS[p]}`}
                  style={{ width: `${(count / max) * 100}%` }}
                />
              </div>
              <span className="w-6 text-right text-xs font-semibold text-gray-700">
                {count}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border-t border-gray-100 pt-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Top categories
        </h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {insights.byCategory.slice(0, 6).map((c) => (
            <span
              key={c.category}
              className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700"
            >
              {c.category}
              <span className="font-semibold text-gray-500">{c.count}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
