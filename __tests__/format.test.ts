import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  formatDate,
  formatDateInput,
  formatRelative,
  getInitials,
  nameToColor,
} from '@/lib/format'

const PALETTE = [
  '#5B5BD6',
  '#16A34A',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#0891B2',
  '#BE185D',
] as const

describe('formatDate', () => {
  it('formats April 22 as "Apr 22"', () => {
    // Month is 0-indexed: 3 === April
    const date = new Date(2026, 3, 22)
    expect(formatDate(date)).toBe('Apr 22')
  })

  it('formats January 1 as "Jan 1"', () => {
    const date = new Date(2026, 0, 1)
    expect(formatDate(date)).toBe('Jan 1')
  })

  it('formats December 31 as "Dec 31"', () => {
    const date = new Date(2026, 11, 31)
    expect(formatDate(date)).toBe('Dec 31')
  })
})

describe('formatDateInput', () => {
  it('returns the YYYY-MM-DD slice of an ISO string', () => {
    const date = new Date(Date.UTC(2026, 4, 3))
    expect(formatDateInput(date)).toBe('2026-05-03')
  })
})

describe('formatRelative', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-05-23T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns "0m ago" for 30 seconds ago (integer floor)', () => {
    const date = new Date(Date.now() - 30 * 1000)
    expect(formatRelative(date)).toBe('0m ago')
  })

  it('returns "5m ago" for 5 minutes ago', () => {
    const date = new Date(Date.now() - 5 * 60 * 1000)
    expect(formatRelative(date)).toBe('5m ago')
  })

  it('returns "59m ago" for 59 minutes ago', () => {
    const date = new Date(Date.now() - 59 * 60 * 1000)
    expect(formatRelative(date)).toBe('59m ago')
  })

  it('returns "1h ago" for 1 hour ago', () => {
    const date = new Date(Date.now() - 60 * 60 * 1000)
    expect(formatRelative(date)).toBe('1h ago')
  })

  it('returns "23h ago" for 23 hours ago', () => {
    const date = new Date(Date.now() - 23 * 60 * 60 * 1000)
    expect(formatRelative(date)).toBe('23h ago')
  })

  it('returns "1d ago" for 1 day ago', () => {
    const date = new Date(Date.now() - 24 * 60 * 60 * 1000)
    expect(formatRelative(date)).toBe('1d ago')
  })

  it('returns "7d ago" for 7 days ago', () => {
    const date = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    expect(formatRelative(date)).toBe('7d ago')
  })
})

describe('getInitials', () => {
  it('returns "AL" for "Ada Lovelace"', () => {
    expect(getInitials('Ada Lovelace')).toBe('AL')
  })

  it('uppercases lowercase names: "ada lovelace" -> "AL"', () => {
    expect(getInitials('ada lovelace')).toBe('AL')
  })

  it('returns "C" for a single-word name "Cher"', () => {
    expect(getInitials('Cher')).toBe('C')
  })

  it('caps at 2 letters for "A B C D" -> "AB"', () => {
    expect(getInitials('A B C D')).toBe('AB')
  })

  it('returns "" for an empty string', () => {
    expect(getInitials('')).toBe('')
  })
})

describe('nameToColor', () => {
  it('returns a value from the PALETTE', () => {
    const color = nameToColor('Ada Lovelace')
    expect(PALETTE).toContain(color)
  })

  it('is deterministic — same input returns same output', () => {
    const a = nameToColor('Ada Lovelace')
    const b = nameToColor('Ada Lovelace')
    expect(a).toBe(b)
  })

  it('returns palette members for a variety of names', () => {
    const names = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Linus Torvalds']
    for (const name of names) {
      expect(PALETTE).toContain(nameToColor(name))
    }
  })
})
