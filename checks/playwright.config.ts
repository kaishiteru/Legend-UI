import { defineConfig } from '@playwright/test';

const PORT = 4317;
// Windows always has Edge, so no browser download is needed there. Elsewhere: `npx playwright install chromium`.
const channel = process.env.LG_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : undefined);

export default defineConfig({
  testDir: './browser',
  outputDir: '../test-results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list']],
  timeout: 180_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: 'chromium',
    channel,
    // Mobile first: 320px is the default; specs widen it where desktop matters.
    viewport: { width: 320, height: 720 },
    reducedMotion: 'reduce',
  },
  webServer: {
    // The checks run against a built copy of the docs, not the dev server: each check loads every example, and a
    // built page loads several times faster. Building first also means the checks never clash with `npm run docs:dev`.
    command: `npx vite build docs && npx vite preview docs --port ${PORT} --strictPort`,
    cwd: '..',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
