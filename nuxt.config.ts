import { readFileSync } from 'node:fs'
import { PurgeCSS } from 'purgecss'

// Match Portal's tab icon without changing the official artwork used in the page.
const mark = readFileSync(new URL('./public/brand/ca-mark.svg', import.meta.url), 'utf8')
const favicon = mark
  .replace(/viewBox="[^"]*"/, 'viewBox="176 178 928 928"')
  .replace('</svg>', '<style>@media (prefers-color-scheme: dark) { path { fill: #e9e9e9 } }</style></svg>')
if (!favicon.includes('prefers-color-scheme') || !favicon.includes('viewBox="176 178 928 928"')) {
  throw new Error('无法从官方标识生成自适应标签页图标')
}

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  telemetry: false,
  css: ['@neoverse-ui/tailwind/index.css', '~/assets/home.css'],
  features: { inlineStyles: false },
  experimental: { appManifest: false, entryImportMap: false, payloadExtraction: 'client' },
  vite: {
    plugins: [{
      name: 'xca-local-ui',
      enforce: 'pre',
      async transform(source, id) {
        if (!id.includes('/@neoverse-ui/tailwind/dist/index.css')) return
        // The Vue adapter forwards to this bundle, which also embeds CDN font faces.
        const [bundle] = await new PurgeCSS().purge({
          css: [{ raw: source.replace(/@font-face\{[^}]*\}/g, '') }],
          content: ['app/**/*.vue', 'app/assets/home.css'],
          variables: true,
          keyframes: true,
          safelist: {
            standard: ['data-theme', 'dark', 'light', 'inline-flex', 'items-center', 'rounded-pill', 'px-2', 'py-1'],
            // An empty :where(.ui-dialog[open]) drops the entire shared :is(:popover-open, ...) rule.
            greedy: [
              /^ui-(button|icon-button|divider|scrollbar|context-menu|overlay)/, /^material-/,
              /^ui-dialog$/, /^nv-presence$/, /^data-neoverse-overlay-motion$/,
              /^data-neoverse-appearance-(motion|live|excluded)$/,
            ],
            variables: [/^--neoverse-motion-/, '--neoverse-typography-display-lg-size'],
          },
        })
        if (!bundle || /url\(\s*['"]?https?:/i.test(bundle.css)) {
          throw new Error('Neoverse 样式包含未处理的外部资源')
        }
        return bundle.css
      },
    }],
  },
  app: {
    head: {
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [{ name: 'color-scheme', content: 'light dark' }],
      link: [{ rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: `data:image/svg+xml,${encodeURIComponent(favicon)}` }],
      script: [{ src: '/theme.js', tagPosition: 'head', tagPriority: 'critical' }],
    },
  },
  nitro: {
    prerender: { routes: ['/', '/en/'], failOnError: true },
  },
})
