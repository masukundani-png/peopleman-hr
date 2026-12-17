// Pure reporting helpers (no UI, no network) so the maths is testable.
export type Count = readonly [label: string, count: number]

/** Counts items per label, keeping `order` first (zero-filled) then any extra labels alphabetically. */
export function countBy<T>(items: readonly T[], key: (t: T) => string, order: readonly string[] = []): Count[] {
  const m = new Map<string, number>(order.map(o => [o, 0]))
  for (const i of items) m.set(key(i), (m.get(key(i)) ?? 0) + 1)
  const known = order.map(o => [o, m.get(o) ?? 0] as const)
  const extra = [...m.entries()].filter(([k]) => !order.includes(k)).sort(([a], [b]) => a.localeCompare(b))
  return [...known, ...extra]
}

/** Joiners per calendar year, from the earliest start date's year to the current year (zero-filled). Start dates are YYYY-MM-DD. */
export function joinersByYear(startDates: readonly string[], now: Date): Count[] {
  const years = startDates.map(s => Number(s.slice(0, 4))).filter(y => Number.isInteger(y) && y <= now.getFullYear())
  if (years.length === 0) return []
  const out: Count[] = []
  for (let y = Math.min(...years); y <= now.getFullYear(); y++) out.push([String(y), years.filter(v => v === y).length])
  return out
}

/** Average completed years of service (one decimal). Future start dates count as zero. */
export function averageTenureYears(startDates: readonly string[], now: Date): number {
  if (startDates.length === 0) return 0
  const yrs = startDates.map(s => Math.max(0, (now.getTime() - new Date(s).getTime()) / (365.25 * 86_400_000)))
  return Math.round((yrs.reduce((a, b) => a + b, 0) / yrs.length) * 10) / 10
}

/** Sum of days per type, counting only approved requests. */
export function approvedLeaveDaysByType(reqs: readonly { type: string; days: number; status: string }[]): Count[] {
  const m = new Map<string, number>()
  for (const r of reqs) if (r.status === 'Approved') m.set(r.type, (m.get(r.type) ?? 0) + r.days)
  return [...m.entries()].sort(([a], [b]) => a.localeCompare(b))
}

export function percent(part: number, whole: number): number {
  return whole <= 0 ? 0 : Math.round((part / whole) * 100)
}

/**
 * Builds CSV text. Cells starting with = + - @ (or tab/CR) are prefixed with an apostrophe so spreadsheet apps
 * do not run them as formulas (CSV injection). Numbers are written as-is.
 */
export function toCsv(rows: readonly (readonly (string | number)[])[]): string {
  const cell = (v: string | number) => {
    if (typeof v === 'number') return String(v)
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
  }
  return rows.map(r => r.map(cell).join(',')).join('\r\n')
}
