// "just now", "12m ago", "3h ago", "2d ago"
export function formatAgo(at: number, now: number): string {
  const mins = Math.floor((now - at) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  if (mins < 24 * 60) return `${Math.floor(mins / 60)}h ago`
  return `${Math.floor(mins / (24 * 60))}d ago`
}

export function formatReset(resetsAt: string | null, now: number): string {
  if (!resetsAt) return 'Reset time unknown'
  const ms = new Date(resetsAt).getTime() - now
  if (ms <= 0) return 'Resetting now'
  const mins = Math.round(ms / 60000)
  if (mins < 60) return `Resets in ${mins}m`
  if (mins < 24 * 60) return `Resets in ${Math.floor(mins / 60)}h ${mins % 60}m`
  return `Resets ${new Date(resetsAt).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`
}
