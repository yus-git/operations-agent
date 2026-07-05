import { describe, expect, it } from 'vitest';

import { analyzeTicket, buildInsights } from '@/lib/priorityAnalysis';
import type { Ticket } from '@/types/ticket';

const NOW = '2026-07-05T00:00:00.000Z';

function makeTicket(overrides: Partial<Ticket> = {}): Ticket {
  return {
    id: 'id-1',
    reference: 'INC-1',
    title: 'Test ticket',
    description: 'A sufficiently detailed description of the problem here.',
    type: 'incident',
    priority: 'P2',
    status: 'open',
    category: 'Payments',
    impact: 'multiple_teams',
    urgency: 'high',
    assignee: 'Alex',
    requester: 'NOC',
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

describe('analyzeTicket priority matrix', () => {
  it('flags an under-prioritized ticket', () => {
    // multiple_teams + high => matrix suggests P2, filed as P3.
    const a = analyzeTicket(makeTicket({ priority: 'P3' }), NOW);
    expect(a.suggested).toBe('P2');
    expect(a.priorityMatches).toBe(false);
    expect(a.mismatchDirection).toBe('under_prioritized');
  });

  it('flags an over-prioritized ticket', () => {
    // individual + low => matrix suggests P4, filed as P2.
    const a = analyzeTicket(
      makeTicket({ impact: 'individual', urgency: 'low', priority: 'P2' }),
      NOW
    );
    expect(a.suggested).toBe('P4');
    expect(a.mismatchDirection).toBe('over_prioritized');
  });

  it('reports a match when priority aligns with the matrix', () => {
    const a = analyzeTicket(makeTicket({ priority: 'P2' }), NOW);
    expect(a.priorityMatches).toBe(true);
    expect(a.mismatchDirection).toBeNull();
  });
});

describe('analyzeTicket SLA and risk', () => {
  it('marks an aged open P1 as breached and critical risk', () => {
    const createdAt = '2026-07-04T00:00:00.000Z'; // 24h before NOW, P1 target 4h
    const a = analyzeTicket(
      makeTicket({
        priority: 'P1',
        impact: 'organization',
        urgency: 'critical',
        createdAt,
      }),
      NOW
    );
    expect(a.slaStatus).toBe('breached');
    expect(a.riskLevel).toBe('critical');
  });

  it('treats resolved tickets as met with low risk', () => {
    const a = analyzeTicket(
      makeTicket({
        status: 'resolved',
        createdAt: '2026-07-04T00:00:00.000Z',
        resolvedAt: '2026-07-04T02:00:00.000Z',
      }),
      NOW
    );
    expect(a.slaStatus).toBe('met');
    expect(a.riskLevel).toBe('low');
  });

  it('lists missing information when owner and requester are absent', () => {
    const a = analyzeTicket(
      makeTicket({ assignee: undefined, requester: undefined }),
      NOW
    );
    expect(a.missingInformation.length).toBeGreaterThanOrEqual(2);
  });
});

describe('buildInsights aggregation', () => {
  it('aggregates counts, mismatches and breaches across the queue', () => {
    const tickets = [
      makeTicket({ id: '1', priority: 'P1', impact: 'organization', urgency: 'critical', status: 'open', createdAt: '2026-07-03T00:00:00.000Z' }),
      makeTicket({ id: '2', priority: 'P3', status: 'open' }), // under-prioritized
      makeTicket({ id: '3', priority: 'P4', status: 'resolved', createdAt: '2026-07-04T00:00:00.000Z', resolvedAt: '2026-07-04T03:00:00.000Z' }),
    ];
    const insights = buildInsights(tickets.map((t) => analyzeTicket(t, NOW)));

    expect(insights.total).toBe(3);
    expect(insights.open).toBe(2);
    expect(insights.resolved).toBe(1);
    expect(insights.criticalOpen).toBe(1);
    expect(insights.slaBreached).toBeGreaterThanOrEqual(1);
    expect(insights.mismatched).toBeGreaterThanOrEqual(1);
    expect(insights.avgResolutionHours).toBeCloseTo(3, 5);
    expect(insights.topRisks[0].riskLevel).toBe('critical');
  });
});
