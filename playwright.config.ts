import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests against a stand-in API (e2e/stub-backend.js), so they never touch real data.
 * Run: npm run test:e2e. Uses the installed Chrome; in CI, run `npx playwright install chromium`
 * and drop `channel`.
 */
const STUB = 9010;
const APP = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${APP}`, trace: "retain-on-failure", ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" },
  webServer: [
    { command: "node e2e/stub-backend.js", port: STUB, env: { STUB_PORT: String(STUB) }, reuseExistingServer: false },
    {
      command: `npx next dev --webpack -p ${APP}`,
      port: APP,
      timeout: 180_000,
      reuseExistingServer: false,
      // Features still waiting on the backend are switched on here only, against the stand-in.
      env: { NEXT_PUBLIC_API_URL: `http://localhost:${STUB}/api`, NEXT_PUBLIC_FEATURES_ON: "packingDetails,allergens,orderIssues" },
    },
  ],
});
