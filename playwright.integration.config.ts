import { defineConfig } from "@playwright/test";
import config, { frontend } from "./playwright.config";
import { disposableOrigin } from "./tests/disposable";

const origin = disposableOrigin(process.env);

export default defineConfig({
  ...config,
  metadata: { backend: "integration" },
  testMatch: "happy-path.spec.ts",
  reporter: "github",
  use: { ...config.use, trace: "off", screenshot: "off" },
  webServer: {
    ...frontend,
    env: {
      ...frontend.env,
      NEXT_PUBLIC_CONVEX_URL: origin,
      NEXT_PUBLIC_CONVEX_SITE_URL: origin.replace(/\.cloud$/, ".site"),
    },
  },
});
