import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { logger } from '@/lib/logger'

// The logger silences output under NODE_ENV=test (Vitest's default) so the
// suite isn't noisy. To exercise the emit path we flip NODE_ENV for a single
// test and spy on the underlying console methods.

describe('logger', () => {
  describe('with NODE_ENV=test (default for Vitest)', () => {
    it('does not call console.error for logger.error', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      logger.error('boom')
      expect(spy).not.toHaveBeenCalled()
      spy.mockRestore()
    })

    it('does not call console.warn for logger.warn', () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      logger.warn('careful')
      expect(spy).not.toHaveBeenCalled()
      spy.mockRestore()
    })

    it('does not call console.info for logger.info', () => {
      const spy = vi.spyOn(console, 'info').mockImplementation(() => {})
      logger.info('hello')
      expect(spy).not.toHaveBeenCalled()
      spy.mockRestore()
    })

    it('does not call console.debug for logger.debug', () => {
      const spy = vi.spyOn(console, 'debug').mockImplementation(() => {})
      logger.debug('trace')
      expect(spy).not.toHaveBeenCalled()
      spy.mockRestore()
    })
  })

  describe('outside test env', () => {
    const original = process.env.NODE_ENV

    beforeEach(() => {
      process.env.NODE_ENV = 'production'
    })

    afterEach(() => {
      process.env.NODE_ENV = original
    })

    it('logger.error emits to console.error with level prefix and message', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      logger.error('write failed')
      expect(spy).toHaveBeenCalledWith('[error]', 'write failed')
      spy.mockRestore()
    })

    it('logger.error passes meta as a third argument when provided', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const err = new Error('db down')
      logger.error('registration failed', err)
      expect(spy).toHaveBeenCalledWith('[error]', 'registration failed', err)
      spy.mockRestore()
    })

    it('logger.warn emits to console.warn', () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      logger.warn('rate-limit skipped')
      expect(spy).toHaveBeenCalledWith('[warn]', 'rate-limit skipped')
      spy.mockRestore()
    })

    it('logger.info emits to console.info', () => {
      const spy = vi.spyOn(console, 'info').mockImplementation(() => {})
      logger.info('startup complete')
      expect(spy).toHaveBeenCalledWith('[info]', 'startup complete')
      spy.mockRestore()
    })

    it('logger.debug emits to console.debug', () => {
      const spy = vi.spyOn(console, 'debug').mockImplementation(() => {})
      logger.debug('trace point')
      expect(spy).toHaveBeenCalledWith('[debug]', 'trace point')
      spy.mockRestore()
    })
  })
})
