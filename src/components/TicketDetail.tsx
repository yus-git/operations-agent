import { PriorityBadge, RiskBadge, SlaBadge, StatusBadge } from '@/components/badges';
import { formatAge, formatDateTime, formatSlaRemaining } from '@/lib/format';
import type { TicketAnalysis } from '@/lib/priorityAnalysis';
import {
  IMPACT_LABELS,
  PRIORITY_LABELS,
  STATUSES,
  STATUS_LABELS,
  TYPE_LABELS,
  URGENCY_LABELS,
  isOpenStatus,
  type Priority,
  type Status,
} from '@/types/ticket';

interface TicketDetailProps {
  analysis: TicketAnalysis | null;
  onSetStatus: (id: string, status: Status) => void;
  onApplySuggestedPriority: (id: string, priority: Priority) => void;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-gray-800">{value}</dd>
    </div>
  );
}

export function TicketDetail({
  analysis,
  onSetStatus,
  onApplySuggestedPriority,
}: TicketDetailProps) {
  if (!analysis) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-400">
        Select a ticket to see its priority analysis.
      </div>
    );
  }

  const { ticket: t } = analysis;

  return (
    <div className="flex h-full flex-col overflow-y-auto rounded-xl border border-gray-200">
      <div className="border-b border-gray-100 p-4">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span className="font-mono">{t.reference}</span>
          <span>·</span>
          <span>{TYPE_LABELS[t.type]}</span>
        </div>
        <h2 className="mt-1 text-lg font-semibold text-gray-900">{t.title}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <PriorityBadge priority={t.priority} />
          <StatusBadge status={t.status} />
          <RiskBadge risk={analysis.riskLevel} />
          <SlaBadge status={analysis.slaStatus} />
        </div>
        <p className="mt-3 text-sm text-gray-600">{t.description}</p>
      </div>

      {/* Priority analysis */}
      <div className="border-b border-gray-100 bg-gray-50 p-4">
        <h3 className="text-sm font-semibold text-gray-900">Priority analysis</h3>
        <p className="mt-1 text-sm text-gray-600">{analysis.summary}</p>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-gray-200 bg-white p-3">
            <div className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Assigned
            </div>
            <div className="mt-1">
              <PriorityBadge priority={t.priority} />
            </div>
          </div>
          <div
            className={`rounded-lg border bg-white p-3 ${
              analysis.priorityMatches ? 'border-gray-200' : 'border-amber-300'
            }`}
          >
            <div className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Matrix suggests
            </div>
            <div className="mt-1">
              <PriorityBadge priority={analysis.suggested} />
            </div>
          </div>
        </div>

        {!analysis.priorityMatches && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-sm text-amber-800">
              {analysis.mismatchDirection === 'under_prioritized'
                ? `Impact (${IMPACT_LABELS[t.impact]}) and urgency (${URGENCY_LABELS[t.urgency]}) indicate this should be ${PRIORITY_LABELS[analysis.suggested]}.`
                : `Assigned priority exceeds what impact (${IMPACT_LABELS[t.impact]}) and urgency (${URGENCY_LABELS[t.urgency]}) warrant (${PRIORITY_LABELS[analysis.suggested]}).`}
            </p>
            <button
              onClick={() => onApplySuggestedPriority(t.id, analysis.suggested)}
              className="mt-2 rounded-md bg-amber-600 px-3 py-1 text-xs font-medium text-white hover:bg-amber-700"
            >
              Apply {analysis.suggested}
            </button>
          </div>
        )}

        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Impact" value={IMPACT_LABELS[t.impact]} />
          <Field label="Urgency" value={URGENCY_LABELS[t.urgency]} />
          <Field label="Age" value={formatAge(analysis.ageHours)} />
          <Field
            label="SLA"
            value={
              isOpenStatus(t.status)
                ? formatSlaRemaining(analysis.slaRemainingHours)
                : STATUS_LABELS[t.status]
            }
          />
        </dl>
      </div>

      {/* Recommended actions */}
      <div className="border-b border-gray-100 p-4">
        <h3 className="text-sm font-semibold text-gray-900">
          Recommended actions
        </h3>
        <ul className="mt-2 space-y-1.5">
          {analysis.recommendedActions.map((action, i) => (
            <li key={i} className="flex gap-2 text-sm text-gray-700">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
              {action}
            </li>
          ))}
        </ul>
        {analysis.missingInformation.length > 0 && (
          <>
            <h4 className="mt-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Missing information
            </h4>
            <ul className="mt-1 space-y-1">
              {analysis.missingInformation.map((m, i) => (
                <li key={i} className="text-sm text-gray-500">
                  • {m}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Metadata + status controls */}
      <div className="p-4">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Category" value={t.category} />
          <Field label="Assignee" value={t.assignee ?? 'Unassigned'} />
          <Field label="Requester" value={t.requester ?? '—'} />
          <Field label="Created" value={formatDateTime(t.createdAt)} />
          <Field label="Updated" value={formatDateTime(t.updatedAt)} />
          {t.resolvedAt && (
            <Field label="Resolved" value={formatDateTime(t.resolvedAt)} />
          )}
        </dl>

        <div className="mt-4">
          <div className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Update status
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                disabled={s === t.status}
                onClick={() => onSetStatus(t.id, s)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  s === t.status
                    ? 'cursor-default bg-blue-600 text-white'
                    : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
