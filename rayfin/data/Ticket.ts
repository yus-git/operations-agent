import {
  entity,
  authenticated,
  uuid,
  text,
  set,
  date,
} from '@microsoft/rayfin-core';

/**
 * An inbound ticket or incident tracked by the operations team.
 *
 * All authenticated users in the workspace share a single operations board,
 * so no per-user row policy is applied — everyone sees every ticket.
 * `user_id` records who filed the ticket for auditing only.
 */
@entity()
@authenticated('*')
export class Ticket {
  @uuid() id!: string;

  /** Human-readable reference, e.g. INC-1001. */
  @text({ max: 20, unique: true }) reference!: string;

  @text({ max: 200 }) title!: string;

  @text({ max: 2000 }) description!: string;

  @set('incident', 'service_request', 'question', 'change')
  type!: 'incident' | 'service_request' | 'question' | 'change';

  @set('P1', 'P2', 'P3', 'P4')
  priority!: 'P1' | 'P2' | 'P3' | 'P4';

  @set('open', 'in_progress', 'resolved', 'closed')
  status!: 'open' | 'in_progress' | 'resolved' | 'closed';

  @text({ max: 80 }) category!: string;

  /** Business impact — how widely the issue is felt. */
  @set('organization', 'multiple_teams', 'single_team', 'individual')
  impact!: 'organization' | 'multiple_teams' | 'single_team' | 'individual';

  /** How time-sensitive the resolution is. */
  @set('critical', 'high', 'medium', 'low')
  urgency!: 'critical' | 'high' | 'medium' | 'low';

  @text({ max: 120, optional: true }) assignee?: string;

  @text({ max: 120, optional: true }) requester?: string;

  @date() createdAt!: Date;

  @date() updatedAt!: Date;

  @date({ optional: true }) resolvedAt?: Date;

  @text({ max: 200, optional: true }) user_id?: string;
}
