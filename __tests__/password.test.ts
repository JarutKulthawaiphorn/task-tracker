import { describe, it, expect } from 'vitest'
import { hashPassword, verifyPassword } from '@/lib/password'

// bcrypt with 12 rounds is intentionally CPU-heavy; give each test a generous timeout.
const TEST_TIMEOUT_MS = 15_000

describe('hashPassword', () => {
  it(
    'returns a bcrypt hash string starting with $2',
    async () => {
      const hash = await hashPassword('correct-horse-battery-staple')
      expect(typeof hash).toBe('string')
      expect(hash.startsWith('$2')).toBe(true)
    },
    TEST_TIMEOUT_MS,
  )

  it(
    'produces different hashes for the same password across calls',
    async () => {
      const password = 'correct-horse-battery-staple'
      const hashA = await hashPassword(password)
      const hashB = await hashPassword(password)
      expect(hashA).not.toBe(hashB)
    },
    TEST_TIMEOUT_MS,
  )
})

describe('verifyPassword', () => {
  it(
    'returns true for a hash produced from the same password',
    async () => {
      const password = 'correct-horse-battery-staple'
      const hash = await hashPassword(password)
      const result = await verifyPassword(password, hash)
      expect(result).toBe(true)
    },
    TEST_TIMEOUT_MS,
  )

  it(
    'returns false for a wrong password',
    async () => {
      const hash = await hashPassword('correct-horse-battery-staple')
      const result = await verifyPassword('wrong-password', hash)
      expect(result).toBe(false)
    },
    TEST_TIMEOUT_MS,
  )

  it(
    'returns false when stored is an empty string (without throwing)',
    async () => {
      const result = await verifyPassword('any-password', '')
      expect(result).toBe(false)
    },
    TEST_TIMEOUT_MS,
  )

  it(
    'returns false when stored is not a valid bcrypt hash',
    async () => {
      const result = await verifyPassword('any-password', 'not-a-bcrypt-hash')
      expect(result).toBe(false)
    },
    TEST_TIMEOUT_MS,
  )

  it(
    'does not collide for two distinct 80-byte passwords sharing the first 72 bytes (SHA-256 pre-hash)',
    async () => {
      const sharedPrefix = 'a'.repeat(72)
      const passwordA = sharedPrefix + 'AAAAAAAA' // 80 bytes total
      const passwordB = sharedPrefix + 'BBBBBBBB' // 80 bytes total
      expect(passwordA.length).toBe(80)
      expect(passwordB.length).toBe(80)
      expect(passwordA.slice(0, 72)).toBe(passwordB.slice(0, 72))

      const hashA = await hashPassword(passwordA)
      const hashB = await hashPassword(passwordB)

      // Each password verifies against its own hash...
      expect(await verifyPassword(passwordA, hashA)).toBe(true)
      expect(await verifyPassword(passwordB, hashB)).toBe(true)

      // ...but NOT against the other's hash (no 72-byte truncation collision).
      expect(await verifyPassword(passwordA, hashB)).toBe(false)
      expect(await verifyPassword(passwordB, hashA)).toBe(false)
    },
    TEST_TIMEOUT_MS * 2,
  )
})
