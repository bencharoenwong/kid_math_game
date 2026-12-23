import { defineConfig } from '@playwright/test';

const PORT = 4173;

// The space left by a phone browser's own bars
const phone = (name, width, height) => ({
  name,
  use: { viewport: { width, height }, hasTouch: true, isMobile: true },
});

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: `http://localhost:${PORT}/kid_math_game/`,
    serviceWorkers: 'block', // always test the build that was just made
  },
  projects: [phone('small-samsung', 360, 640), phone('iphone-12', 390, 664)],
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
  },
});
