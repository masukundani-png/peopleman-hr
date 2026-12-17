import { describe, expect, it } from 'vitest'
import { approvedLeaveDaysByType, averageTenureYears, countBy, joinersByYear, percent, toCsv } from './reports'

describe('countBy', () => {
  it('zero-fills the given order and appends unknown labels alphabetically', () => {
    expect(countBy(['b', 'b', 'z', 'a'], x => x, ['a', 'b', 'c'])).toEqual([['a', 1], ['b', 2], ['c', 0], ['z', 1]])
  })
})

describe('joinersByYear', () => {
  const now = new Date(2026, 11, 17)
  it('zero-fills from the earliest year to the current year', () => {
    expect(joinersByYear(['2024-03-01', '2024-09-10', '2026-02-01'], now)).toEqual([['2024', 2], ['2025', 0], ['2026', 1]])
  })
  it('ignores future and invalid dates, and handles no data', () => {
    expect(joinersByYear(['2027-01-01', 'bad'], now)).toEqual([])
    expect(joinersByYear([], now)).toEqual([])
  })
})

describe('averageTenureYears', () => {
  it('averages years of service to one decimal', () => {
    expect(averageTenureYears(['2024-12-17', '2022-12-17'], new Date('2026-12-17'))).toBe(3)
    expect(averageTenureYears(['2030-01-01'], new Date('2026-12-17'))).toBe(0)
    expect(averageTenureYears([], new Date())).toBe(0)
  })
})

describe('approvedLeaveDaysByType', () => {
  it('sums approved days only', () => {
    expect(approvedLeaveDaysByType([
      { type: 'Annual', days: 5, status: 'Approved' }, { type: 'Annual', days: 3, status: 'Approved' },
      { type: 'Sick', days: 2, status: 'Pending' }, { type: 'Study', days: 1, status: 'Declined' },
    ])).toEqual([['Annual', 8]])
  })
})

describe('percent', () => {
  it('rounds and handles an empty whole', () => { expect(percent(1, 3)).toBe(33); expect(percent(0, 0)).toBe(0) })
})

describe('toCsv', () => {
  it('quotes commas, quotes and newlines', () => expect(toCsv([['a,b', 'say "hi"', 'x\ny', 3]])).toBe('"a,b","say ""hi""","x\ny",3'))
  it('neutralises spreadsheet formulas', () => expect(toCsv([['=SUM(A1)', '+1', '-1', '@x', 'ok']])).toBe("'=SUM(A1),'+1,'-1,'@x,ok"))
  it('joins rows with CRLF', () => expect(toCsv([['a'], ['b']])).toBe('a\r\nb'))
})
