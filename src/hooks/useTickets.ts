import { useCallback, useEffect, useMemo, useState } from 'react';

import { useAuth } from '@/hooks/AuthContext';
import {
  createTicket,
  listTickets,
  seedIfEmpty,
  updateTicketPriority,
  updateTicketStatus,
} from '@/services/ticketService';
import {
  analyzeTicket,
  buildInsights,
  type PriorityInsights,
  type TicketAnalysis,
} from '@/lib/priorityAnalysis';
import type { NewTicketInput, Priority, Status, Ticket } from '@/types/ticket';

interface UseTicketsResult {
  tickets: Ticket[];
  analyses: TicketAnalysis[];
  insights: PriorityInsights;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  addTicket: (input: NewTicketInput) => Promise<Ticket | null>;
  setStatus: (id: string, status: Status) => Promise<void>;
  setPriority: (id: string, priority: Priority) => Promise<void>;
}

export function useTickets(): UseTicketsResult {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (seed: boolean) => {
      setLoading(true);
      setError(null);
      try {
        const rows = seed
          ? await seedIfEmpty(user?.id)
          : await listTickets();
        setTickets(rows);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to load tickets.'
        );
      } finally {
        setLoading(false);
      }
    },
    [user?.id]
  );

  useEffect(() => {
    void load(true);
  }, [load]);

  const reload = useCallback(() => load(false), [load]);

  const addTicket = useCallback(
    async (input: NewTicketInput) => {
      try {
        const created = await createTicket(input, user?.id);
        setTickets((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to create ticket.'
        );
        return null;
      }
    },
    [user?.id]
  );

  const setStatus = useCallback(async (id: string, status: Status) => {
    await updateTicketStatus(id, status);
    const now = new Date().toISOString();
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              updatedAt: now,
              resolvedAt:
                status === 'resolved' || status === 'closed'
                  ? now
                  : undefined,
            }
          : t
      )
    );
  }, []);

  const setPriority = useCallback(async (id: string, priority: Priority) => {
    await updateTicketPriority(id, priority);
    setTickets((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, priority, updatedAt: new Date().toISOString() }
          : t
      )
    );
  }, []);

  const analyses = useMemo(() => {
    const now = new Date().toISOString();
    return tickets.map((t) => analyzeTicket(t, now));
  }, [tickets]);

  const insights = useMemo(() => buildInsights(analyses), [analyses]);

  return {
    tickets,
    analyses,
    insights,
    loading,
    error,
    reload,
    addTicket,
    setStatus,
    setPriority,
  };
}
