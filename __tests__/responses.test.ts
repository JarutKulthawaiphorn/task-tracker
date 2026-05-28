import { describe, it, expect } from 'vitest'
import {
  ok,
  created,
  noContent,
  unauthorized,
  forbidden,
  notFound,
  badRequest,
  conflict,
  serviceUnavailable,
  errorResponse,
} from '@/lib/api/responses'

describe('API response helpers', () => {
  it('ok(data) returns 200 with JSON body', async () => {
    const res = ok({ foo: 'bar' })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ foo: 'bar' })
  })

  it('created(data) returns 201', async () => {
    const res = created({ id: 'x' })
    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({ id: 'x' })
  })

  it('noContent() returns 204 with null body', () => {
    const res = noContent()
    expect(res.status).toBe(204)
    expect(res.body).toBe(null)
  })

  it('unauthorized() returns 401 with default message', async () => {
    const res = unauthorized()
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'Unauthorized' })
  })

  it('forbidden() defaults to 403 with default message', async () => {
    const res = forbidden()
    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({ error: 'Forbidden' })
  })

  it('forbidden(custom) returns 403 with custom message', async () => {
    const res = forbidden('Custom')
    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({ error: 'Custom' })
  })

  it('notFound() defaults to 404 with default message', async () => {
    const res = notFound()
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: 'Not found' })
  })

  it('notFound(custom) returns 404 with custom message', async () => {
    const res = notFound('Task not found')
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: 'Task not found' })
  })

  it('badRequest(msg) returns 400', async () => {
    const res = badRequest('bad input')
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: 'bad input' })
  })

  it('conflict(msg) returns 409', async () => {
    const res = conflict('dup')
    expect(res.status).toBe(409)
    expect(await res.json()).toEqual({ error: 'dup' })
  })

  it('serviceUnavailable(msg) returns 503', async () => {
    const res = serviceUnavailable('down')
    expect(res.status).toBe(503)
    expect(await res.json()).toEqual({ error: 'down' })
  })

  it('errorResponse(msg, status) returns the requested status', async () => {
    const res = errorResponse('teapot', 418)
    expect(res.status).toBe(418)
    expect(await res.json()).toEqual({ error: 'teapot' })
  })
})
