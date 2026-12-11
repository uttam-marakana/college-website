import { defineConfig } from 'vitest/config';

// Separate from the unit tests: these need the Firestore emulator.
export default defineConfig({
  test: { include: ['test/**/*.rules.check.mjs'], environment: 'node', testTimeout: 20000 },
});
