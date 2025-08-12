import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./test/setup/testEnv.ts'],
    include: ['test/**/*.test.ts'],
    exclude: ['node_modules', 'dist', 'build'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['test/**/*', '**/*.d.ts', 'node_modules/**/*'],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
    testTimeout: 10000, // 10 seconds for database operations
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, './app'),
    },
  },
});
