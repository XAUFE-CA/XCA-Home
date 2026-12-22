import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export const common = defineConfig({
  forbidOnly: true,
  retries: 0,
  workers: 2,
  updateSnapshots: "none",
  webServer: {
    command: "bun run preview",
    url: baseURL,
    reuseExistingServer: false,
  },
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
});

export default defineConfig(common, {
  testDir: "./tests/e2e",
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    {
      name: "firefox",
      use: {
        browserName: "firefox",
        // Firefox reports a forced layout when Playwright's DOM snapshotter reads
        // scrollTop during navigation. Keep trace screenshots and all console checks.
        trace: {
          mode: "retain-on-failure",
          snapshots: false,
          screenshots: true,
        },
      },
    },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
