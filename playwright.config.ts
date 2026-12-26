import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PLAYWRIGHT_PORT ?? 3100);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid Playwright port");
const baseURL = `http://127.0.0.1:${port}`;

export const frontend = {
  command: `pnpm exec next dev --hostname 127.0.0.1 --port ${port}`,
  url: baseURL,
  env: {
    NEXT_PUBLIC_CONVEX_URL: "http://127.0.0.1:3219",
    NEXT_PUBLIC_CONVEX_SITE_URL: "http://127.0.0.1:3219",
    NEXT_PUBLIC_APP_URL: baseURL,
    PAYMENT_MODE: "mock",
    STRIPE_SECRET_KEY: "",
    STRIPE_PUBLISHABLE_KEY: "",
    STRIPE_WEBHOOK_SECRET: "",
    CONVEX_DEPLOY_KEY: "",
    CONVEX_DEPLOYMENT: "",
    NEXT_TELEMETRY_DISABLED: "1",
  },
  reuseExistingServer: false,
  timeout: 90_000,
};

/**
 * Playwright E2E test configuration.
 * Tests run against a local dev server. In CI, the server starts automatically.
 */
export default defineConfig({
  metadata: { backend: "fixture" },
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "html",
  use: {
    baseURL,
    serviceWorkers: "block",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium-desktop",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 14"] },
    },
  ],
  webServer: [
    {
      command: "node tests/e2e/convex-fixture.mjs",
      url: "http://127.0.0.1:3219/ready",
      reuseExistingServer: false,
    },
    frontend,
  ],
});
