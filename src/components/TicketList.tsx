import { useMemo, useState } from 'react';

import { PriorityBadge, StatusBadge } from '@/components/badges';
import { formatAge } from '@/lib/format';
import type { TicketAnalysis } from '@/lib/priorityAnalysis';
import {
  PRIORITIES,
  STATUSES,
  STATUS_LABELS,
  isOpenStatus,
  type Priority,
  type Status,
} from '@/types/ticket';

interface TicketListProps {
  analyses: TicketAnalysis[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

type PriorityFilter = Priority | 'all';
type StatusFilter = Status | 'open_only' | 'all';

export function TicketList({ analyses, selectedId, onSelect }: TicketListProps) {
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('open_only');
  const [mismatchOnly, setMismatchOnly] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return analyses.filter((a) => {
      const t = a.ticket;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter)
        return false;
      if (statusFilter === 'open_only' && !isOpenStatus(t.status)) return false;
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'open_only' &&
        t.status !== statusFilter
      )
        return false;
      if (mismatchOnly && a.priorityMatches) return false;
      if (
        q &&
        !`${t.reference} ${t.title} ${t.category} ${t.assignee ?? ''}`
          .toLowerCase()
          .includes(q)
      )
        return false;
      return true;
    });
  }, [analyses, priorityFilter, statusFilter, mismatchOnly, query]);

  const selectClass =
    'rounded-md border border-gray-200 bg-white px-2 py-1 text-xs text-gray-700 focus:border-blue-500 focus:outline-none';

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-200">
      <div className="space-y-2 border-b border-gray-100 p-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tickets…"
          className="w-full rounded-md border border-gray-200 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
            className={selectClass}
          >
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className={selectClass}
          >
            <option value="open_only">Open only</option>
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1 text-xs text-gray-600">
            <input
              type="checkbox"
              checked={mismatchOnly}
              onChange={(e) => setMismatchOnly(e.target.checked)}
            />
            Mismatches
          </label>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">No tickets match.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {filtered.map((a) => {
              const t = a.ticket;
              const selected = t.id === selectedId;
              return (
                <li key={t.id}>
                  <button
                    onClick={() => onSelect(t.id)}
                    className={`w-full px-3 py-2.5 text-left transition-colors ${
                      selected ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-gray-500">
                        {t.reference}
                      </span>
                      <div className="flex items-center gap-1">
                        {!a.priorityMatches && (
                          <span
                            className="inline-block h-2 w-2 rounded-full bg-amber-500"
                            title="Priority mismatch"
                          />
                        )}
                        <PriorityBadge priority={t.priority} />
                      </div>
                    </div>
                    <div className="mt-1 truncate text-sm font-medium text-gray-900">
                      {t.title}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                      <StatusBadge status={t.status} />
                      <span>{t.category}</span>
                      {isOpenStatus(t.status) && (
                        <span>· {formatAge(a.ageHours)}</span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
