import { defineConfig } from "@playwright/test";

const url = "http://localhost:3017";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  use: {
    baseURL: url,
    channel: process.env.CLEARPAGE_BROWSER_CHANNEL || undefined,
  },
  webServer: {
    command: "npm run dev -- --hostname localhost --port 3017",
    url,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
