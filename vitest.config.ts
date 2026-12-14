import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname) } },
  // Always test in UTC (like CI and most servers) so timezone bugs show up on an IST laptop too.
  test: { include: ['test/**/*.test.ts'], env: { TZ: 'UTC' } },
});
