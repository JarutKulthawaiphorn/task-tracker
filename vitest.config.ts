import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  resolve: {
    alias: {
      // Next.js's `server-only` marker package is not installed; under Vitest
      // we resolve it to an empty stub so server-side modules can be imported.
      'server-only': fileURLToPath(new URL('./__mocks__/server-only.ts', import.meta.url)),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['**/*.test.{ts,tsx}', '**/*.spec.{ts,tsx}'],
    // Globs must be recursive: a bare 'node_modules' only matches the top-level
    // directory entry, not its contents — letting vitest walk into deps and
    // discover their own test files. Use '**/node_modules/**' to scope-out
    // the whole tree.
    exclude: [
      '**/node_modules/**',
      '**/.next/**',
      '**/dist/**',
      '**/.claude/**',
      'e2e/**',
      'lib/generated/**',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/**',
        '.next/**',
        '**/*.config.*',
        '**/*.d.ts',
        'e2e/**',
        'lib/generated/**',
        'prisma/**',
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
  },
})
