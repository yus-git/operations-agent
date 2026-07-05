export const TICKET_TYPES = [
  'incident',
  'service_request',
  'question',
  'change',
] as const;
export type TicketType = (typeof TICKET_TYPES)[number];

export const PRIORITIES = ['P1', 'P2', 'P3', 'P4'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const STATUSES = [
  'open',
  'in_progress',
  'resolved',
  'closed',
] as const;
export type Status = (typeof STATUSES)[number];

export const IMPACTS = [
  'organization',
  'multiple_teams',
  'single_team',
  'individual',
] as const;
export type Impact = (typeof IMPACTS)[number];

export const URGENCIES = ['critical', 'high', 'medium', 'low'] as const;
export type Urgency = (typeof URGENCIES)[number];

export interface Ticket {
  id: string;
  reference: string;
  title: string;
  description: string;
  type: TicketType;
  priority: Priority;
  status: Status;
  category: string;
  impact: Impact;
  urgency: Urgency;
  assignee?: string;
  requester?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  user_id?: string;
}

/** Fields a user supplies when filing a new ticket. */
export interface NewTicketInput {
  title: string;
  description: string;
  type: TicketType;
  category: string;
  impact: Impact;
  urgency: Urgency;
  requester?: string;
  assignee?: string;
}

export const TYPE_LABELS: Record<TicketType, string> = {
  incident: 'Incident',
  service_request: 'Service request',
  question: 'Question',
  change: 'Change',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  P1: 'P1 · Critical',
  P2: 'P2 · High',
  P3: 'P3 · Medium',
  P4: 'P4 · Low',
};

export const STATUS_LABELS: Record<Status, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const IMPACT_LABELS: Record<Impact, string> = {
  organization: 'Whole organization',
  multiple_teams: 'Multiple teams',
  single_team: 'Single team',
  individual: 'Individual',
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

/**
 * ITIL-style priority matrix: business impact (rows) crossed with urgency
 * (columns) yields the recommended priority. Used to sanity-check the
 * priority a ticket was actually filed with.
 */
export const PRIORITY_MATRIX: Record<Impact, Record<Urgency, Priority>> = {
  organization: { critical: 'P1', high: 'P1', medium: 'P2', low: 'P3' },
  multiple_teams: { critical: 'P1', high: 'P2', medium: 'P2', low: 'P3' },
  single_team: { critical: 'P2', high: 'P3', medium: 'P3', low: 'P4' },
  individual: { critical: 'P3', high: 'P3', medium: 'P4', low: 'P4' },
};

/** Target time-to-resolution (in hours) per priority, used for SLA tracking. */
export const SLA_RESOLUTION_HOURS: Record<Priority, number> = {
  P1: 4,
  P2: 8,
  P3: 24,
  P4: 72,
};

export function suggestedPriority(impact: Impact, urgency: Urgency): Priority {
  return PRIORITY_MATRIX[impact][urgency];
}

/** Lower number = higher priority. Handy for sorting/comparison. */
export function priorityRank(priority: Priority): number {
  return PRIORITIES.indexOf(priority);
}

export function isOpenStatus(status: Status): boolean {
  return status === 'open' || status === 'in_progress';
}
