/** Lower-case ASCII slug: strips accents, spaces, hyphens and apostrophes ("O'Brien" -> "obrien"). */
export function slugPart(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

/**
 * Builds the organisational email `first.last@domain`. If it is already taken, appends a number
 * to the surname part (`first.last2@domain`). Comparison is case-insensitive.
 * NOTE: in production this MUST also be enforced by a database unique constraint, generated server-side.
 */
export function generateOrgEmail(first: string, last: string, domain: string, existing: Iterable<string>): string {
  const f = slugPart(first), l = slugPart(last)
  if (!f || !l) throw new Error('First name and last name are required to create an email address.')
  const taken = new Set([...existing].map(e => e.toLowerCase()))
  const base = `${f}.${l}`
  let n = 1
  let candidate = `${base}@${domain}`
  while (taken.has(candidate)) { n += 1; candidate = `${base}${n}@${domain}` }
  return candidate
}
