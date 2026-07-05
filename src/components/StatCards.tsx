import type { PriorityInsights } from '@/lib/priorityAnalysis';
import { formatDuration } from '@/lib/format';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'default' | 'danger' | 'warning' | 'success';
}

const TONE_STYLES: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'border-gray-200',
  danger: 'border-red-200 bg-red-50',
  warning: 'border-amber-200 bg-amber-50',
  success: 'border-green-200 bg-green-50',
};

const VALUE_TONE: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'text-gray-900',
  danger: 'text-red-700',
  warning: 'text-amber-700',
  success: 'text-green-700',
};

function StatCard({ label, value, hint, tone = 'default' }: StatCardProps) {
  return (
    <div className={`rounded-xl border p-4 ${TONE_STYLES[tone]}`}>
      <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </div>
      <div className={`mt-1 text-3xl font-semibold ${VALUE_TONE[tone]}`}>
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}
    </div>
  );
}

export function StatCards({ insights }: { insights: PriorityInsights }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <StatCard label="Total" value={insights.total} hint={`${insights.open} open`} />
      <StatCard
        label="Open queue"
        value={insights.open}
        hint={`${insights.resolved} resolved`}
      />
      <StatCard
        label="Critical open"
        value={insights.criticalOpen}
        tone={insights.criticalOpen > 0 ? 'danger' : 'default'}
        hint="P1 incidents"
      />
      <StatCard
        label="SLA breached"
        value={insights.slaBreached}
        tone={insights.slaBreached > 0 ? 'danger' : 'success'}
        hint={`${insights.slaAtRisk} at risk`}
      />
      <StatCard
        label="Priority mismatches"
        value={insights.mismatched}
        tone={insights.mismatched > 0 ? 'warning' : 'success'}
        hint={`${insights.underPrioritized} under · ${insights.overPrioritized} over`}
      />
      <StatCard
        label="Avg resolution"
        value={
          insights.avgResolutionHours != null
            ? formatDuration(insights.avgResolutionHours)
            : '—'
        }
        hint="resolved tickets"
      />
    </div>
  );
}
