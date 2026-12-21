import { createConfigForNuxt } from "@nuxt/eslint-config/flat";

export default createConfigForNuxt({ features: { tooling: true } }).prepend({
  ignores: [
    ".nuxt/**",
    ".output/**",
    "dist/**",
    "test-results/**",
    "playwright-report/**",
  ],
});
