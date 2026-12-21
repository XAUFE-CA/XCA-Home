<script setup lang="ts">
import inter from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";
import faces from "~/assets/fonts.css?inline";
import mark from "~~/public/brand/ca-mark.svg?raw";

// Keep the original font URLs and declarations intact when the client hydrates.
if (import.meta.server) {
  const favicon = mark
    .replace(/viewBox="[^"]*"/, 'viewBox="176 178 928 928"')
    .replace(
      "</svg>",
      "<style>@media (prefers-color-scheme: dark) { path { fill: #e9e9e9 } }</style></svg>",
    );
  if (
    !favicon.includes("prefers-color-scheme") ||
    !favicon.includes('viewBox="176 178 928 928"')
  ) {
    throw new Error("无法从官方标识生成自适应标签页图标");
  }
  const font = {
    rel: "preload",
    // Discover both fonts after theme.js and before the inline styles.
    tagPriority: 50,
    as: "font",
    type: "font/woff2",
    crossorigin: "anonymous",
  } as const;
  useHead({
    style: [{ textContent: faces }],
    link: [
      { ...font, href: inter },
      { ...font, href: "/brand/noto-xca.woff2" },
      {
        rel: "icon",
        type: "image/svg+xml",
        sizes: "any",
        href: `data:image/svg+xml,${encodeURIComponent(favicon)}`,
      },
    ],
  });
}
</script>

<template>
  <NuxtPage />
</template>
