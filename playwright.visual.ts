import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "@playwright/test";
import { common } from "./playwright.config";

const image = "mcr.microsoft.com/playwright:v1.65.1-noble";
const metadata = "/ms-playwright/.docker-info";
if (
  process.platform !== "linux" ||
  !existsSync(metadata) ||
  JSON.parse(readFileSync(metadata, "utf8")).dockerImageName !== image
) {
  throw new Error(`请在 ${image} 容器中运行视觉测试和生成基线`);
}

export default defineConfig(common, {
  testDir: "./tests/visual",
  snapshotPathTemplate: "{testDir}/baselines/{arg}{ext}",
  updateSnapshots: "none",
  workers: 1,
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  use: {
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  },
  expect: {
    toHaveScreenshot: { maxDiffPixels: 0, threshold: 0 },
  },
});
