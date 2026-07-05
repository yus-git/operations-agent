import { useState } from 'react';

import { PriorityBadge } from '@/components/badges';
import {
  IMPACTS,
  IMPACT_LABELS,
  TICKET_TYPES,
  TYPE_LABELS,
  URGENCIES,
  URGENCY_LABELS,
  suggestedPriority,
  type Impact,
  type NewTicketInput,
  type TicketType,
  type Urgency,
} from '@/types/ticket';

interface NewTicketFormProps {
  onSubmit: (input: NewTicketInput) => Promise<void>;
  onClose: () => void;
}

export function NewTicketForm({ onSubmit, onClose }: NewTicketFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<TicketType>('incident');
  const [category, setCategory] = useState('');
  const [impact, setImpact] = useState<Impact>('single_team');
  const [urgency, setUrgency] = useState<Urgency>('medium');
  const [requester, setRequester] = useState('');
  const [assignee, setAssignee] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const derived = suggestedPriority(impact, urgency);
  const valid = title.trim().length > 0 && category.trim().length > 0;

  const inputClass =
    'w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none';
  const labelClass = 'block text-xs font-medium text-gray-600';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || submitting) return;
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        type,
        category: category.trim(),
        impact,
        urgency,
        requester: requester.trim() || undefined,
        assignee: assignee.trim() || undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">New ticket</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className={labelClass}>Title</label>
            <input
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short summary of the issue"
            />
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea
              className={`${inputClass} min-h-20`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is happening, who is affected, and any relevant detail"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Type</label>
              <select
                className={inputClass}
                value={type}
                onChange={(e) => setType(e.target.value as TicketType)}
              >
                {TICKET_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Category</label>
              <input
                className={inputClass}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Payments"
              />
            </div>
            <div>
              <label className={labelClass}>Impact</label>
              <select
                className={inputClass}
                value={impact}
                onChange={(e) => setImpact(e.target.value as Impact)}
              >
                {IMPACTS.map((i) => (
                  <option key={i} value={i}>
                    {IMPACT_LABELS[i]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Urgency</label>
              <select
                className={inputClass}
                value={urgency}
                onChange={(e) => setUrgency(e.target.value as Urgency)}
              >
                {URGENCIES.map((u) => (
                  <option key={u} value={u}>
                    {URGENCY_LABELS[u]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Requester</label>
              <input
                className={inputClass}
                value={requester}
                onChange={(e) => setRequester(e.target.value)}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className={labelClass}>Assignee</label>
              <input
                className={inputClass}
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
            <span>Auto-assigned priority:</span>
            <PriorityBadge priority={derived} />
            <span className="text-xs text-gray-400">
              (from impact × urgency)
            </span>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid || submitting}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Creating…' : 'Create ticket'}
          </button>
        </div>
      </form>
    </div>
  );
}
