import { describe, expect, it } from 'vitest'
import { generateOrgEmail, slugPart } from './email'

describe('generateOrgEmail', () => {
  it('builds first.last@domain in lower case', () => {
    expect(generateOrgEmail('Thandi', 'Mokoena', 'kme.example', [])).toBe('thandi.mokoena@kme.example')
  })
  it('strips accents, spaces, hyphens and apostrophes', () => {
    expect(slugPart("O'Brien-Smith")).toBe('obriensmith')
    expect(generateOrgEmail('Zoë', 'van der Merwe', 'kme.example', [])).toBe('zoe.vandermerwe@kme.example')
  })
  it('adds a number when the address is taken, case-insensitively', () => {
    const taken = ['Thandi.Mokoena@kme.example']
    expect(generateOrgEmail('Thandi', 'Mokoena', 'kme.example', taken)).toBe('thandi.mokoena2@kme.example')
    expect(generateOrgEmail('Thandi', 'Mokoena', 'kme.example', [...taken, 'thandi.mokoena2@kme.example'])).toBe('thandi.mokoena3@kme.example')
  })
  it('rejects empty names', () => {
    expect(() => generateOrgEmail(' ', 'Mokoena', 'kme.example', [])).toThrow()
    expect(() => generateOrgEmail('Thandi', '!!', 'kme.example', [])).toThrow()
  })
})
