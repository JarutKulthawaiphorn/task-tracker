import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('@/lib/prisma', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}))

vi.mock('@/lib/password', () => ({
  hashPassword: vi.fn(async (pw: string) => `hashed:${pw}`),
}))

import { registerUser } from '@/lib/register-user'
import prisma from '@/lib/prisma'
import { hashPassword } from '@/lib/password'

const findUnique = vi.mocked(prisma.user.findUnique)
const create = vi.mocked(prisma.user.create)
const hashPasswordMock = vi.mocked(hashPassword)

const VALID_PASSWORD = 'correct-horse-battery-staple'

beforeEach(() => {
  findUnique.mockReset()
  create.mockReset()
  hashPasswordMock.mockReset()
  hashPasswordMock.mockImplementation(async (pw: string) => `hashed:${pw}`)
})

describe('registerUser - input validation', () => {
  it('rejects when name is missing', async () => {
    const result = await registerUser({ name: '', email: 'ada@example.com', password: VALID_PASSWORD })
    expect(result).toEqual({
      ok: false,
      error: 'name, email and password are required',
      status: 400,
    })
    expect(findUnique).not.toHaveBeenCalled()
    expect(create).not.toHaveBeenCalled()
  })

  it('rejects when email is missing', async () => {
    const result = await registerUser({ name: 'Ada Lovelace', email: '', password: VALID_PASSWORD })
    expect(result).toEqual({
      ok: false,
      error: 'name, email and password are required',
      status: 400,
    })
    expect(findUnique).not.toHaveBeenCalled()
    expect(create).not.toHaveBeenCalled()
  })

  it('rejects when password is missing', async () => {
    const result = await registerUser({ name: 'Ada Lovelace', email: 'ada@example.com', password: '' })
    expect(result).toEqual({
      ok: false,
      error: 'name, email and password are required',
      status: 400,
    })
    expect(findUnique).not.toHaveBeenCalled()
    expect(create).not.toHaveBeenCalled()
  })

  it('rejects whitespace-only name after trim', async () => {
    const result = await registerUser({ name: '   ', email: 'ada@example.com', password: VALID_PASSWORD })
    expect(result).toEqual({
      ok: false,
      error: 'name, email and password are required',
      status: 400,
    })
    expect(findUnique).not.toHaveBeenCalled()
    expect(create).not.toHaveBeenCalled()
  })

  it('rejects whitespace-only email after trim', async () => {
    const result = await registerUser({ name: 'Ada Lovelace', email: '   ', password: VALID_PASSWORD })
    expect(result).toEqual({
      ok: false,
      error: 'name, email and password are required',
      status: 400,
    })
    expect(findUnique).not.toHaveBeenCalled()
    expect(create).not.toHaveBeenCalled()
  })

  it('rejects passwords that fail validatePassword (too short)', async () => {
    const result = await registerUser({ name: 'Ada Lovelace', email: 'ada@example.com', password: 'short' })
    expect(result.ok).toBe(false)
    if (result.ok === false) {
      expect(result.status).toBe(400)
      expect(result.error.startsWith('Password must be at least')).toBe(true)
    }
    expect(findUnique).not.toHaveBeenCalled()
    expect(create).not.toHaveBeenCalled()
  })
})

describe('registerUser - persistence', () => {
  it('returns 409 when the email is already in use', async () => {
    findUnique.mockResolvedValueOnce({ id: 'existing-id', email: 'ada@example.com' } as never)

    const result = await registerUser({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: VALID_PASSWORD,
    })

    expect(result).toEqual({
      ok: false,
      error: 'Email already in use',
      status: 409,
    })
    expect(create).not.toHaveBeenCalled()
  })

  it('creates a user on the happy path and returns the selected fields', async () => {
    const createdAt = new Date('2026-01-01T00:00:00Z')
    const createdUser = {
      id: 'u1',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      createdAt,
    }
    findUnique.mockResolvedValueOnce(null)
    create.mockResolvedValueOnce(createdUser as never)

    const result = await registerUser({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: VALID_PASSWORD,
    })

    expect(result).toEqual({ ok: true, user: createdUser })
    expect(findUnique).toHaveBeenCalledWith({ where: { email: 'ada@example.com' } })
    expect(create).toHaveBeenCalledWith({
      data: {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        passwordHash: `hashed:${VALID_PASSWORD}`,
      },
      select: { id: true, name: true, email: true, createdAt: true },
    })
  })

  it('trims surrounding whitespace from name and email before persistence', async () => {
    const createdAt = new Date('2026-01-01T00:00:00Z')
    const createdUser = {
      id: 'u2',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      createdAt,
    }
    findUnique.mockResolvedValueOnce(null)
    create.mockResolvedValueOnce(createdUser as never)

    const result = await registerUser({
      name: '  Ada Lovelace  ',
      email: '  ada@example.com  ',
      password: VALID_PASSWORD,
    })

    expect(result).toEqual({ ok: true, user: createdUser })
    expect(findUnique).toHaveBeenCalledWith({ where: { email: 'ada@example.com' } })
    expect(create).toHaveBeenCalledWith({
      data: {
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        passwordHash: `hashed:${VALID_PASSWORD}`,
      },
      select: { id: true, name: true, email: true, createdAt: true },
    })
    // Password is NOT trimmed - hashPassword receives the original input string.
    expect(hashPasswordMock).toHaveBeenCalledWith(VALID_PASSWORD)
  })
})

describe('registerUser - error handling', () => {
  it('returns 503 when prisma.findUnique throws', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    findUnique.mockRejectedValueOnce(new Error('db down'))

    const result = await registerUser({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: VALID_PASSWORD,
    })

    expect(result).toEqual({
      ok: false,
      error: 'Registration is temporarily unavailable. Please try again in a few minutes.',
      status: 503,
    })
    expect(create).not.toHaveBeenCalled()
    errorSpy.mockRestore()
  })

  it('returns 503 when prisma.create throws', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    findUnique.mockResolvedValueOnce(null)
    create.mockRejectedValueOnce(new Error('write failed'))

    const result = await registerUser({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: VALID_PASSWORD,
    })

    expect(result).toEqual({
      ok: false,
      error: 'Registration is temporarily unavailable. Please try again in a few minutes.',
      status: 503,
    })
    errorSpy.mockRestore()
  })
})
