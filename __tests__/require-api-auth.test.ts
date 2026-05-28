import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('@/lib/auth', () => ({
  auth: vi.fn(),
}))

import { requireApiAuth } from '@/lib/api/auth'
import { auth } from '@/lib/auth'

const authMock = vi.mocked(auth)

beforeEach(() => {
  authMock.mockReset()
})

describe('requireApiAuth', () => {
  it('returns { ok: true, userId } for an authenticated session', async () => {
    authMock.mockResolvedValueOnce({ user: { id: 'u1', name: 'Ada', email: 'a@x' }, expires: '2030-01-01' } as never)
    const result = await requireApiAuth()
    expect(result).toEqual({ ok: true, userId: 'u1' })
  })

  it('returns { ok: false, response: 401 } when there is no session', async () => {
    authMock.mockResolvedValueOnce(null as never)
    const result = await requireApiAuth()
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.response.status).toBe(401)
      const body = await result.response.json()
      expect(body).toEqual({ error: 'Unauthorized' })
    }
  })

  it('returns 401 when the session has no user id', async () => {
    authMock.mockResolvedValueOnce({ user: {}, expires: '2030-01-01' } as never)
    const result = await requireApiAuth()
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.response.status).toBe(401)
    }
  })
})
