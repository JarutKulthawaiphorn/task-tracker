import { describe, it, expect } from 'vitest'
import {
  validatePassword,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
} from '@/lib/validate-password'

describe('validatePassword', () => {
  it('accepts a valid password', () => {
    const result = validatePassword('correct-horse-battery-staple')
    expect(result).toEqual({ ok: true })
  })

  it('rejects a password shorter than the minimum', () => {
    const short = 'a'.repeat(PASSWORD_MIN_LENGTH - 1)
    const result = validatePassword(short)
    expect(result).toEqual({
      ok: false,
      error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
    })
  })

  it('rejects a password longer than the maximum', () => {
    const long = 'a'.repeat(PASSWORD_MAX_LENGTH + 1)
    const result = validatePassword(long)
    expect(result).toEqual({
      ok: false,
      error: `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`,
    })
  })

  it('accepts a password at exactly the minimum length', () => {
    const result = validatePassword('a'.repeat(PASSWORD_MIN_LENGTH))
    expect(result).toEqual({ ok: true })
  })

  it('accepts a password at exactly the maximum length', () => {
    const result = validatePassword('a'.repeat(PASSWORD_MAX_LENGTH))
    expect(result).toEqual({ ok: true })
  })
})
