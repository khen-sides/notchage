export function formatAgo(at: number, now: number): string {
  const mins = Math.floor((now - at) / 60000)
  if (mins < 1) return 'idle'
  if (mins < 60) return `idle ${mins}m`
  if (mins < 24 * 60) return `idle ${Math.floor(mins / 60)}h`
  return `idle ${Math.floor(mins / (24 * 60))}d`
}

export function formatReset(resetsAt: string | null, now: number): string {
  if (!resetsAt) return 'no reset time'
  const ms = new Date(resetsAt).getTime() - now
  if (ms <= 0) return 'resetting now'
  const mins = Math.round(ms / 60000)
  if (mins < 60) return `resets in ${mins}m`
  if (mins < 24 * 60) return `resets in ${Math.floor(mins / 60)}h ${mins % 60}m`
  return `resets ${new Date(resetsAt).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`
}
