export function formatDuration(hours: number): string {
  const abs = Math.abs(hours);
  if (abs < 1) return `${Math.round(abs * 60)}m`;
  if (abs < 48) return `${Math.round(abs)}h`;
  return `${Math.round(abs / 24)}d`;
}

export function formatAge(hours: number): string {
  return `${formatDuration(hours)} old`;
}

export function formatSlaRemaining(hours: number): string {
  return hours >= 0
    ? `${formatDuration(hours)} to target`
    : `${formatDuration(hours)} over target`;
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
