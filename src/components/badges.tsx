import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type Priority,
  type Status,
} from '@/types/ticket';
import type { RiskLevel, SlaStatus } from '@/lib/priorityAnalysis';

function Pill({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}

const PRIORITY_STYLES: Record<Priority, string> = {
  P1: 'bg-red-100 text-red-700',
  P2: 'bg-orange-100 text-orange-700',
  P3: 'bg-amber-100 text-amber-700',
  P4: 'bg-slate-100 text-slate-600',
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <Pill className={PRIORITY_STYLES[priority]}>{PRIORITY_LABELS[priority]}</Pill>;
}

const STATUS_STYLES: Record<Status, string> = {
  open: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-slate-100 text-slate-600',
};

export function StatusBadge({ status }: { status: Status }) {
  return <Pill className={STATUS_STYLES[status]}>{STATUS_LABELS[status]}</Pill>;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  critical: 'bg-red-100 text-red-700',
  high: 'bg-orange-100 text-orange-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-green-100 text-green-700',
};

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <Pill className={RISK_STYLES[risk]}>
      {risk.charAt(0).toUpperCase() + risk.slice(1)} risk
    </Pill>
  );
}

const SLA_STYLES: Record<SlaStatus, string> = {
  met: 'bg-slate-100 text-slate-600',
  on_track: 'bg-green-100 text-green-700',
  at_risk: 'bg-amber-100 text-amber-700',
  breached: 'bg-red-100 text-red-700',
};

const SLA_LABELS: Record<SlaStatus, string> = {
  met: 'SLA met',
  on_track: 'On track',
  at_risk: 'SLA at risk',
  breached: 'SLA breached',
};

export function SlaBadge({ status }: { status: SlaStatus }) {
  return <Pill className={SLA_STYLES[status]}>{SLA_LABELS[status]}</Pill>;
}
