/** Lower-case ASCII slug: strips accents, spaces, hyphens and apostrophes ("O'Brien" -> "obrien"). */
export function slugPart(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

/**
 * Organisational email rule (case-insensitive uniqueness):
 *   1. first name + first letter of surname      Naledi Khumalo -> naledik@domain
 *   2. if taken: first initial + surname          Naledi Khumalo -> nkhumalo@domain
 *   3. if still taken: rule 1 with a number       naledik2@domain, naledik3@domain ...
 * NOTE: in production this MUST also be enforced by a database unique constraint, generated server-side.
 */
export function generateOrgEmail(first: string, last: string, domain: string, existing: Iterable<string>): string {
  const f = slugPart(first), l = slugPart(last)
  if (!f || !l) throw new Error('First name and last name are required to create an email address.')
  const taken = new Set([...existing].map(e => e.toLowerCase()))
  const primary = `${f}${l[0]}`
  const fallback = `${f[0]}${l}`
  for (const local of [primary, fallback]) if (!taken.has(`${local}@${domain}`)) return `${local}@${domain}`
  let n = 2
  while (taken.has(`${primary}${n}@${domain}`)) n += 1
  return `${primary}${n}@${domain}`
}
