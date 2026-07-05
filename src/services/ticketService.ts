import { getRayfinClient } from '@/services/rayfinClient';
import { SAMPLE_SEEDS } from '@/data/sampleTickets';
import {
  suggestedPriority,
  type NewTicketInput,
  type Priority,
  type Status,
  type Ticket,
  type TicketType,
} from '@/types/ticket';

const TICKET_FIELDS = [
  'id',
  'reference',
  'title',
  'description',
  'type',
  'priority',
  'status',
  'category',
  'impact',
  'urgency',
  'assignee',
  'requester',
  'createdAt',
  'updatedAt',
  'resolvedAt',
  'user_id',
] as const;

function toIso(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (value instanceof Date) return value.toISOString();
  return new Date(value as string).toISOString();
}

function toIsoOptional(value: unknown): string | undefined {
  if (!value) return undefined;
  return toIso(value);
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalize(row: any): Ticket {
  return {
    id: String(row.id),
    reference: row.reference,
    title: row.title,
    description: row.description,
    type: row.type,
    priority: row.priority,
    status: row.status,
    category: row.category,
    impact: row.impact,
    urgency: row.urgency,
    assignee: row.assignee ?? undefined,
    requester: row.requester ?? undefined,
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
    resolvedAt: toIsoOptional(row.resolvedAt),
    user_id: row.user_id ?? undefined,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export async function listTickets(): Promise<Ticket[]> {
  const client = getRayfinClient();
  const rows = await client.data.Ticket.select([...TICKET_FIELDS])
    .orderBy({ createdAt: 'desc' })
    .execute();
  return (rows as unknown[]).map(normalize);
}

const REFERENCE_PREFIX: Record<TicketType, string> = {
  incident: 'INC',
  service_request: 'REQ',
  question: 'QNA',
  change: 'CHG',
};

function generateReference(type: TicketType): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `${REFERENCE_PREFIX[type]}-${suffix}`;
}

export async function createTicket(
  input: NewTicketInput,
  userId?: string
): Promise<Ticket> {
  const client = getRayfinClient();
  const now = new Date();
  const priority: Priority = suggestedPriority(input.impact, input.urgency);

  const created = await client.data.Ticket.create({
    reference: generateReference(input.type),
    title: input.title,
    description: input.description,
    type: input.type,
    priority,
    status: 'open',
    category: input.category,
    impact: input.impact,
    urgency: input.urgency,
    assignee: input.assignee || undefined,
    requester: input.requester || undefined,
    createdAt: now,
    updatedAt: now,
    user_id: userId,
  });

  return normalize(created);
}

export async function updateTicketStatus(
  id: string,
  status: Status
): Promise<void> {
  const client = getRayfinClient();
  const now = new Date();
  await client.data.Ticket.update(
    { id },
    {
      status,
      updatedAt: now,
      resolvedAt:
        status === 'resolved' || status === 'closed' ? now : undefined,
    }
  );
}

export async function updateTicketPriority(
  id: string,
  priority: Priority
): Promise<void> {
  const client = getRayfinClient();
  await client.data.Ticket.update(
    { id },
    { priority, updatedAt: new Date() }
  );
}

/**
 * Seed the backend with the sample queue when it is empty, so a freshly
 * deployed app has data to analyze. Returns the tickets after seeding.
 */
export async function seedIfEmpty(userId?: string): Promise<Ticket[]> {
  const existing = await listTickets();
  if (existing.length > 0) return existing;

  const client = getRayfinClient();
  const nowMs = Date.now();

  for (const seed of SAMPLE_SEEDS) {
    const createdAt = new Date(nowMs - seed.ageHours * 3_600_000);
    const resolvedAt =
      seed.resolvedAfterHours != null
        ? new Date(createdAt.getTime() + seed.resolvedAfterHours * 3_600_000)
        : undefined;
    await client.data.Ticket.create({
      reference: seed.reference,
      title: seed.title,
      description: seed.description,
      type: seed.type,
      priority: seed.priority,
      status: seed.status,
      category: seed.category,
      impact: seed.impact,
      urgency: seed.urgency,
      assignee: seed.assignee,
      requester: seed.requester,
      createdAt,
      updatedAt: resolvedAt ?? createdAt,
      resolvedAt,
      user_id: userId,
    });
  }

  return listTickets();
}
