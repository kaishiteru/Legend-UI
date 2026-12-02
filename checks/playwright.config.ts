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
  // Each check visits every example, so its time grows with the kit. Six minutes leaves room at about 90 examples.
  timeout: 360_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: 'chromium',
    channel,
    // Mobile first: 320px is the default; specs widen it where desktop matters.
    viewport: { width: 320, height: 720 },
    reducedMotion: 'reduce',
  },
  webServer: {
    // --bypass-lock lets the checks run while `npm run docs:dev` is open in another terminal.
    command: `npx vite docs --port ${PORT} --strictPort --bypass-lock`,
    cwd: '..',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
