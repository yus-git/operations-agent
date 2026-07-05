import { useEffect, useState } from 'react';

import { NewTicketForm } from '@/components/NewTicketForm';
import { PriorityDistribution } from '@/components/PriorityDistribution';
import { StatCards } from '@/components/StatCards';
import { TicketDetail } from '@/components/TicketDetail';
import { TicketList } from '@/components/TicketList';
import { RiskBadge } from '@/components/badges';
import { useAuth } from '@/hooks/AuthContext';
import { useTickets } from '@/hooks/useTickets';
import { formatSlaRemaining } from '@/lib/format';

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const {
    analyses,
    insights,
    loading,
    error,
    addTicket,
    setStatus,
    setPriority,
  } = useTickets();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!selectedId && analyses.length > 0) {
      setSelectedId(analyses[0].ticket.id);
    }
  }, [analyses, selectedId]);

  const selected =
    analyses.find((a) => a.ticket.id === selectedId) ?? null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              Operations Agent
            </h1>
            <p className="text-sm text-gray-500">
              Inbound ticket &amp; incident priority analysis
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowForm(true)}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              + New ticket
            </button>
            <div className="text-right">
              <div className="text-sm text-gray-700">{user?.name}</div>
              <button
                onClick={() => void signOut()}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-6 py-6">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex h-64 items-center justify-center text-gray-400">
            Loading tickets…
          </div>
        ) : (
          <>
            <StatCards insights={insights} />

            <div className="grid gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <PriorityDistribution insights={insights} />
              </div>
              <div className="rounded-xl border border-gray-200 p-4">
                <h2 className="text-sm font-semibold text-gray-900">
                  Highest-risk open tickets
                </h2>
                {insights.topRisks.length === 0 ? (
                  <p className="mt-3 text-sm text-gray-500">
                    Nothing open — the queue is clear.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {insights.topRisks.map((a) => (
                      <li key={a.ticket.id}>
                        <button
                          onClick={() => setSelectedId(a.ticket.id)}
                          className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2 text-left hover:bg-gray-50"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-gray-800">
                              {a.ticket.title}
                            </span>
                            <span className="text-xs text-gray-500">
                              {a.ticket.reference} ·{' '}
                              {formatSlaRemaining(a.slaRemainingHours)}
                            </span>
                          </span>
                          <RiskBadge risk={a.riskLevel} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-5">
              <div className="lg:col-span-2 h-[70vh]">
                <TicketList
                  analyses={analyses}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              </div>
              <div className="lg:col-span-3 h-[70vh]">
                <TicketDetail
                  analysis={selected}
                  onSetStatus={(id, status) => void setStatus(id, status)}
                  onApplySuggestedPriority={(id, priority) =>
                    void setPriority(id, priority)
                  }
                />
              </div>
            </div>
          </>
        )}
      </main>

      {showForm && (
        <NewTicketForm
          onSubmit={async (input) => {
            const created = await addTicket(input);
            if (created) setSelectedId(created.id);
          }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
