import { describe, expect, it } from 'vitest'
import { generateOrgEmail, slugPart } from './email'

const D = 'kme.example'
describe('generateOrgEmail', () => {
  it('uses first name + first letter of surname', () => {
    expect(generateOrgEmail('Naledi', 'Khumalo', D, [])).toBe('naledik@kme.example')
  })
  it('falls back to first initial + surname when taken (case-insensitive)', () => {
    expect(generateOrgEmail('Naledi', 'Khumalo', D, ['NalediK@kme.example'])).toBe('nkhumalo@kme.example')
  })
  it('adds a number when both forms are taken', () => {
    const taken = ['naledik@kme.example', 'nkhumalo@kme.example']
    expect(generateOrgEmail('Naledi', 'Khumalo', D, taken)).toBe('naledik2@kme.example')
    expect(generateOrgEmail('Naledi', 'Khumalo', D, [...taken, 'naledik2@kme.example'])).toBe('naledik3@kme.example')
  })
  it('strips accents, spaces, hyphens and apostrophes', () => {
    expect(slugPart("O'Brien-Smith")).toBe('obriensmith')
    expect(generateOrgEmail('Zoë', 'van der Merwe', D, [])).toBe('zoev@kme.example')
    expect(generateOrgEmail('Zoë', 'van der Merwe', D, ['zoev@kme.example'])).toBe('zvandermerwe@kme.example')
  })
  it('rejects empty names', () => {
    expect(() => generateOrgEmail(' ', 'Mokoena', D, [])).toThrow()
    expect(() => generateOrgEmail('Thandi', '!!', D, [])).toThrow()
  })
})
