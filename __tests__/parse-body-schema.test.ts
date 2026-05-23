import { describe, it, expect } from 'vitest'
import { z } from 'zod'
import { parseBodyWithSchema } from '@/lib/api/parse-body'

const schema = z.object({
  name: z.string().min(1),
  age: z.number().int().min(0),
})

function makeRequest(payload: unknown): Request {
  return new Request('http://localhost/x', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof payload === 'string' ? payload : JSON.stringify(payload),
  })
}

describe('parseBodyWithSchema', () => {
  it('returns parsed data when input matches the schema', async () => {
    const result = await parseBodyWithSchema(makeRequest({ name: 'Ada', age: 36 }), schema)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data).toEqual({ name: 'Ada', age: 36 })
    }
  })

  it('returns 400 when JSON is malformed', async () => {
    const result = await parseBodyWithSchema(makeRequest('{not json'), schema)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.response.status).toBe(400)
      const body = await result.response.json()
      expect(body).toEqual({ error: 'Invalid JSON body' })
    }
  })

  it('returns 400 with a field-specific message when schema validation fails', async () => {
    const result = await parseBodyWithSchema(makeRequest({ name: '', age: 36 }), schema)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.response.status).toBe(400)
      const body = await result.response.json()
      expect(typeof body.error).toBe('string')
      // Error string should contain the failing field path 'name'.
      expect(body.error.toLowerCase()).toContain('name')
    }
  })

  it('returns 400 when a required field is missing', async () => {
    const result = await parseBodyWithSchema(makeRequest({ age: 36 }), schema)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.response.status).toBe(400)
      const body = await result.response.json()
      expect(typeof body.error).toBe('string')
    }
  })

  it('strips extra fields by default (Zod is loose-by-default for objects but does not include unknowns in parsed output)', async () => {
    // Note: with z.object({...}), extra keys are dropped from parsed output unless .passthrough() is set.
    const result = await parseBodyWithSchema(
      makeRequest({ name: 'Ada', age: 36, extra: 'ignored' }),
      schema,
    )
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data).toEqual({ name: 'Ada', age: 36 })
    }
  })
})
