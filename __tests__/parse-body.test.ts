import { describe, it, expect } from 'vitest'
import { parseJsonBody } from '@/lib/api/parse-body'

function makeRequest(body: string): Request {
  return new Request('http://localhost/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })
}

describe('parseJsonBody', () => {
  it('returns ok with parsed body for valid JSON', async () => {
    const payload = { foo: 'bar', count: 3 }
    const req = makeRequest(JSON.stringify(payload))

    const result = await parseJsonBody(req)

    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.body).toEqual(payload)
    }
  })

  it('returns 400 response for an empty body string', async () => {
    const req = makeRequest('')

    const result = await parseJsonBody(req)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.response.status).toBe(400)
      const json = await result.response.json()
      expect(json).toEqual({ error: 'Invalid JSON body' })
    }
  })

  it('returns 400 response for malformed JSON', async () => {
    const req = makeRequest('{not json')

    const result = await parseJsonBody(req)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.response.status).toBe(400)
      const json = await result.response.json()
      expect(json).toEqual({ error: 'Invalid JSON body' })
    }
  })

  it('returns 400 response for non-JSON plain text', async () => {
    const req = makeRequest('plain text')

    const result = await parseJsonBody(req)

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.response.status).toBe(400)
      const json = await result.response.json()
      expect(json).toEqual({ error: 'Invalid JSON body' })
    }
  })

  it('preserves nested objects and arrays in the parsed body', async () => {
    const payload = {
      user: { id: 'u1', name: 'Ada' },
      tags: ['alpha', 'beta', 'gamma'],
      meta: {
        nested: { deep: { value: 42 } },
        list: [{ a: 1 }, { a: 2 }],
      },
    }
    const req = makeRequest(JSON.stringify(payload))

    const result = await parseJsonBody(req)

    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.body).toEqual(payload)
    }
  })
})
