import {
  PRIORITIES,
  SLA_RESOLUTION_HOURS,
  STATUSES,
  isOpenStatus,
  priorityRank,
  suggestedPriority,
  type Priority,
  type Status,
  type Ticket,
} from '@/types/ticket';

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';
export type SlaStatus = 'met' | 'on_track' | 'at_risk' | 'breached';
export type MismatchDirection = 'under_prioritized' | 'over_prioritized' | null;

export interface TicketAnalysis {
  ticket: Ticket;
  suggested: Priority;
  priorityMatches: boolean;
  mismatchDirection: MismatchDirection;
  riskLevel: RiskLevel;
  ageHours: number;
  slaTargetHours: number;
  slaStatus: SlaStatus;
  /** Hours remaining until (or, when negative, past) the SLA target. */
  slaRemainingHours: number;
  summary: string;
  recommendedActions: string[];
  missingInformation: string[];
}

function hoursBetween(from: string, to: string): number {
  const ms = new Date(to).getTime() - new Date(from).getTime();
  return ms / 3_600_000;
}

function computeSla(
  ticket: Ticket,
  ageHours: number,
  target: number,
  now: string
): { status: SlaStatus; remaining: number } {
  if (!isOpenStatus(ticket.status)) {
    const resolvedIn = ticket.resolvedAt
      ? hoursBetween(ticket.createdAt, ticket.resolvedAt)
      : ageHours;
    return { status: 'met', remaining: target - resolvedIn };
  }

  void now;
  const remaining = target - ageHours;
  let status: SlaStatus;
  if (remaining <= 0) status = 'breached';
  else if (remaining <= target * 0.25) status = 'at_risk';
  else status = 'on_track';
  return { status, remaining };
}

function computeRisk(
  ticket: Ticket,
  slaStatus: SlaStatus,
  mismatch: MismatchDirection
): RiskLevel {
  if (!isOpenStatus(ticket.status)) return 'low';

  const base: Record<Priority, RiskLevel> = {
    P1: 'critical',
    P2: 'high',
    P3: 'medium',
    P4: 'low',
  };
  const order: RiskLevel[] = ['low', 'medium', 'high', 'critical'];
  let idx = order.indexOf(base[ticket.priority]);

  if (slaStatus === 'breached') idx += 2;
  else if (slaStatus === 'at_risk') idx += 1;
  if (mismatch === 'under_prioritized') idx += 1;

  return order[Math.min(idx, order.length - 1)];
}

/**
 * Analyze a single ticket: validate its priority against the impact/urgency
 * matrix, assess SLA and risk, and recommend next actions.
 */
export function analyzeTicket(
  ticket: Ticket,
  now: string = new Date().toISOString()
): TicketAnalysis {
  const suggested = suggestedPriority(ticket.impact, ticket.urgency);
  const priorityMatches = suggested === ticket.priority;

  let mismatchDirection: MismatchDirection = null;
  if (!priorityMatches) {
    // Lower rank index = higher priority.
    mismatchDirection =
      priorityRank(ticket.priority) > priorityRank(suggested)
        ? 'under_prioritized'
        : 'over_prioritized';
  }

  const ageHours = hoursBetween(ticket.createdAt, now);
  const slaTargetHours = SLA_RESOLUTION_HOURS[ticket.priority];
  const { status: slaStatus, remaining: slaRemainingHours } = computeSla(
    ticket,
    ageHours,
    slaTargetHours,
    now
  );
  const riskLevel = computeRisk(ticket, slaStatus, mismatchDirection);

  const missingInformation: string[] = [];
  if (!ticket.assignee) missingInformation.push('No owner is assigned.');
  if (!ticket.requester)
    missingInformation.push('Requester / reporter is not recorded.');
  if (!ticket.description || ticket.description.trim().length < 20)
    missingInformation.push('Description is missing or too brief to triage.');

  const recommendedActions: string[] = [];
  if (mismatchDirection === 'under_prioritized') {
    recommendedActions.push(
      `Re-prioritize to ${suggested}: impact/urgency indicate higher severity than ${ticket.priority}.`
    );
  } else if (mismatchDirection === 'over_prioritized') {
    recommendedActions.push(
      `Consider lowering to ${suggested} to free capacity; assigned ${ticket.priority} exceeds impact/urgency.`
    );
  }
  if (slaStatus === 'breached') {
    recommendedActions.push(
      'SLA breached — escalate now and post a stakeholder update.'
    );
  } else if (slaStatus === 'at_risk') {
    recommendedActions.push(
      'SLA at risk — confirm mitigation progress before the target elapses.'
    );
  }
  if (!ticket.assignee) {
    recommendedActions.push('Assign an owner to drive resolution.');
  }
  if (isOpenStatus(ticket.status) && ticket.priority === 'P1') {
    recommendedActions.push(
      'Open a bridge and send frequent updates for this critical incident.'
    );
  }
  if (recommendedActions.length === 0) {
    recommendedActions.push('On track — continue monitoring to resolution.');
  }

  const summary = buildSummary(
    ticket,
    suggested,
    priorityMatches,
    slaStatus,
    ageHours
  );

  return {
    ticket,
    suggested,
    priorityMatches,
    mismatchDirection,
    riskLevel,
    ageHours,
    slaTargetHours,
    slaStatus,
    slaRemainingHours,
    summary,
    recommendedActions,
    missingInformation,
  };
}

function buildSummary(
  ticket: Ticket,
  suggested: Priority,
  matches: boolean,
  slaStatus: SlaStatus,
  ageHours: number
): string {
  const age =
    ageHours < 1
      ? `${Math.round(ageHours * 60)}m old`
      : ageHours < 48
        ? `${Math.round(ageHours)}h old`
        : `${Math.round(ageHours / 24)}d old`;
  const priorityNote = matches
    ? `${ticket.priority} is consistent with its impact and urgency`
    : `filed as ${ticket.priority} but the matrix suggests ${suggested}`;
  const slaNote =
    slaStatus === 'breached'
      ? 'SLA has been breached'
      : slaStatus === 'at_risk'
        ? 'SLA is at risk'
        : slaStatus === 'met'
          ? 'resolved within SLA expectations'
          : 'currently within SLA';
  return `${ticket.category} ${ticket.type.replace('_', ' ')} affecting ${ticket.impact.replace('_', ' ')}; ${priorityNote}. ${age}, ${slaNote}.`;
}

export interface PriorityInsights {
  total: number;
  open: number;
  resolved: number;
  criticalOpen: number;
  slaBreached: number;
  slaAtRisk: number;
  mismatched: number;
  underPrioritized: number;
  overPrioritized: number;
  avgResolutionHours: number | null;
  byPriority: Record<Priority, number>;
  byStatus: Record<Status, number>;
  byCategory: { category: string; count: number }[];
  topRisks: TicketAnalysis[];
}

/**
 * Aggregate priority analytics across the whole ticket queue — the numbers
 * that drive the dashboard KPIs.
 */
export function buildInsights(
  analyses: TicketAnalysis[]
): PriorityInsights {
  const byPriority = Object.fromEntries(
    PRIORITIES.map((p) => [p, 0])
  ) as Record<Priority, number>;
  const byStatus = Object.fromEntries(
    STATUSES.map((s) => [s, 0])
  ) as Record<Status, number>;
  const categoryMap = new Map<string, number>();

  let open = 0;
  let resolved = 0;
  let criticalOpen = 0;
  let slaBreached = 0;
  let slaAtRisk = 0;
  let mismatched = 0;
  let underPrioritized = 0;
  let overPrioritized = 0;
  let resolutionSum = 0;
  let resolutionCount = 0;

  for (const a of analyses) {
    const t = a.ticket;
    byPriority[t.priority] += 1;
    byStatus[t.status] += 1;
    categoryMap.set(t.category, (categoryMap.get(t.category) ?? 0) + 1);

    if (isOpenStatus(t.status)) {
      open += 1;
      if (t.priority === 'P1') criticalOpen += 1;
      if (a.slaStatus === 'breached') slaBreached += 1;
      if (a.slaStatus === 'at_risk') slaAtRisk += 1;
    } else {
      resolved += 1;
      if (t.resolvedAt) {
        resolutionSum +=
          (new Date(t.resolvedAt).getTime() -
            new Date(t.createdAt).getTime()) /
          3_600_000;
        resolutionCount += 1;
      }
    }

    if (!a.priorityMatches) {
      mismatched += 1;
      if (a.mismatchDirection === 'under_prioritized') underPrioritized += 1;
      if (a.mismatchDirection === 'over_prioritized') overPrioritized += 1;
    }
  }

  const riskOrder: Record<RiskLevel, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
  };
  const topRisks = [...analyses]
    .filter((a) => isOpenStatus(a.ticket.status))
    .sort((a, b) => {
      const r = riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
      if (r !== 0) return r;
      return a.slaRemainingHours - b.slaRemainingHours;
    })
    .slice(0, 5);

  const byCategory = [...categoryMap.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  return {
    total: analyses.length,
    open,
    resolved,
    criticalOpen,
    slaBreached,
    slaAtRisk,
    mismatched,
    underPrioritized,
    overPrioritized,
    avgResolutionHours: resolutionCount
      ? resolutionSum / resolutionCount
      : null,
    byPriority,
    byStatus,
    byCategory,
    topRisks,
  };
}
