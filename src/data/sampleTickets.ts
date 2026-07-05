import type { Impact, TicketType, Urgency } from '@/types/ticket';

export interface SampleSeed {
  reference: string;
  title: string;
  description: string;
  type: TicketType;
  category: string;
  impact: Impact;
  urgency: Urgency;
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignee?: string;
  requester?: string;
  /** How long ago the ticket was created, in hours. */
  ageHours: number;
  /** For resolved/closed tickets, hours from creation to resolution. */
  resolvedAfterHours?: number;
}

/**
 * Realistic starter queue used to seed the backend on first run so the
 * dashboard has data to analyze immediately. Deliberately includes a few
 * priority mismatches and SLA-breaching tickets to exercise the analysis.
 */
export const SAMPLE_SEEDS: SampleSeed[] = [
  {
    reference: 'INC-1001',
    title: 'Checkout API returning 500s',
    description:
      'Payment service intermittently returns HTTP 500 during checkout. Roughly 8% of transactions are failing and customers cannot complete purchases.',
    type: 'incident',
    category: 'Payments',
    impact: 'organization',
    urgency: 'critical',
    priority: 'P1',
    status: 'in_progress',
    assignee: 'Dana Ruiz',
    requester: 'NOC',
    ageHours: 3,
  },
  {
    reference: 'INC-1002',
    title: 'Duplicate charges reported by customers',
    description:
      'Three customers report duplicate charges on their statements. Investigating idempotency-key handling in the billing worker.',
    type: 'incident',
    category: 'Payments',
    impact: 'multiple_teams',
    urgency: 'high',
    // Filed too low: matrix suggests P2 — under-prioritized demo.
    priority: 'P3',
    status: 'open',
    assignee: 'Dana Ruiz',
    requester: 'Support',
    ageHours: 7,
  },
  {
    reference: 'INC-1003',
    title: 'SSO login latency spike at peak',
    description:
      'Entra sign-in is taking 6-10s during the morning peak. Auth broker CPU is saturated and users are queuing at login.',
    type: 'incident',
    category: 'Authentication',
    impact: 'organization',
    urgency: 'high',
    priority: 'P1',
    status: 'open',
    assignee: 'Priya Nair',
    requester: 'Service Desk',
    ageHours: 6,
  },
  {
    reference: 'INC-1004',
    title: 'Primary OneLake capacity at 91%',
    description:
      'Primary OneLake capacity is at 91% and projected to reach 100% within 5 days at current growth. Ingestion will fail once full.',
    type: 'incident',
    category: 'Infrastructure',
    impact: 'multiple_teams',
    urgency: 'medium',
    priority: 'P2',
    status: 'open',
    assignee: 'Priya Nair',
    ageHours: 30,
  },
  {
    reference: 'INC-1005',
    title: 'VPN disconnects for EMEA remote users',
    description:
      'Users across EMEA report VPN drops roughly every 30 minutes. Suspected gateway session timeout after a recent firmware update.',
    type: 'incident',
    category: 'Network',
    impact: 'single_team',
    urgency: 'high',
    priority: 'P3',
    status: 'in_progress',
    assignee: 'Marco Bianchi',
    requester: 'IT Helpdesk',
    ageHours: 20,
  },
  {
    reference: 'REQ-2001',
    title: 'Provision analytics workspace for Finance',
    description:
      'Finance needs a new analytics workspace with read access to the revenue semantic model for quarter-close reporting.',
    type: 'service_request',
    category: 'Access',
    impact: 'single_team',
    urgency: 'medium',
    priority: 'P3',
    status: 'open',
    assignee: 'Sam Oyelaran',
    requester: 'Finance Ops',
    ageHours: 40,
  },
  {
    reference: 'INC-1006',
    title: 'Executive dashboard showing stale data',
    description:
      'The executive dashboard last refreshed 18h ago. The semantic-model refresh schedule appears misconfigured after a deployment.',
    type: 'incident',
    category: 'Reporting',
    impact: 'single_team',
    urgency: 'medium',
    priority: 'P3',
    status: 'in_progress',
    assignee: 'Dana Ruiz',
    requester: 'Leadership',
    ageHours: 12,
  },
  {
    reference: 'REQ-2002',
    title: 'Reset MFA for onboarding contractor',
    description:
      'New contractor cannot enroll in MFA and is blocked from all systems on their first day.',
    type: 'service_request',
    category: 'Access',
    impact: 'individual',
    urgency: 'high',
    priority: 'P3',
    status: 'open',
    requester: 'HR',
    ageHours: 2,
  },
  {
    reference: 'CHG-3001',
    title: 'Scale checkout service to handle sale traffic',
    description:
      'Planned change to increase checkout service replicas ahead of the seasonal sale. Requires a brief config rollout.',
    type: 'change',
    category: 'Payments',
    impact: 'multiple_teams',
    urgency: 'low',
    priority: 'P3',
    status: 'open',
    assignee: 'Dana Ruiz',
    requester: 'Engineering',
    ageHours: 50,
  },
  {
    reference: 'INC-1007',
    title: 'Search returns empty results during bulk imports',
    description:
      'The search index falls behind during bulk imports, returning empty results for roughly 2-minute windows a few times a day.',
    type: 'incident',
    category: 'Search',
    impact: 'single_team',
    urgency: 'medium',
    priority: 'P3',
    status: 'resolved',
    assignee: 'Priya Nair',
    ageHours: 60,
    resolvedAfterHours: 18,
  },
  {
    reference: 'INC-1008',
    title: 'Nightly ETL job failed on malformed file',
    description:
      'The bronze-to-silver pipeline failed on a malformed source file. No data loss; the job was reran successfully.',
    type: 'incident',
    category: 'Data Pipeline',
    impact: 'single_team',
    urgency: 'low',
    priority: 'P4',
    status: 'resolved',
    assignee: 'Sam Oyelaran',
    ageHours: 72,
    resolvedAfterHours: 4,
  },
  {
    reference: 'INC-1009',
    title: 'Email notifications delayed ~2h',
    description:
      'The outbound notification queue backed up by about 2 hours. Non-critical; throughput has fully recovered.',
    type: 'incident',
    category: 'Notifications',
    impact: 'individual',
    urgency: 'low',
    // Over-prioritized demo: matrix suggests P4.
    priority: 'P2',
    status: 'closed',
    assignee: 'Sam Oyelaran',
    ageHours: 96,
    resolvedAfterHours: 5,
  },
  {
    reference: 'QNA-4001',
    title: 'How do I request elevated warehouse access?',
    description:
      'A team member is asking for the correct process to request elevated warehouse access for a migration task.',
    type: 'question',
    category: 'Access',
    impact: 'individual',
    urgency: 'low',
    priority: 'P4',
    status: 'resolved',
    requester: 'Data Eng',
    ageHours: 30,
    resolvedAfterHours: 3,
  },
  {
    reference: 'INC-1010',
    title: 'Mobile app crashes opening large reports',
    description:
      'The iOS app crashes when opening large reports. Affects app version 4.2.0 only; a hotfix is being prepared.',
    type: 'incident',
    category: 'Reporting',
    impact: 'multiple_teams',
    urgency: 'high',
    priority: 'P2',
    status: 'in_progress',
    assignee: 'Marco Bianchi',
    requester: 'App Support',
    ageHours: 9,
  },
];
