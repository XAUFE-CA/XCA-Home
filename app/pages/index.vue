<script setup lang="ts">
import ArrowUpRight from "@lucide/vue/dist/esm/icons/arrow-up-right.mjs";
import Globe from "@lucide/vue/dist/esm/icons/globe.mjs";
import Languages from "@lucide/vue/dist/esm/icons/languages.mjs";
import Moon from "@lucide/vue/dist/esm/icons/moon.mjs";
import Pause from "@lucide/vue/dist/esm/icons/pause.mjs";
import Play from "@lucide/vue/dist/esm/icons/play.mjs";
import Sun from "@lucide/vue/dist/esm/icons/sun.mjs";
import {
  animateAppearanceChange,
  attachLayoutSizeMotion,
} from "@neoverse-ui/motion";
import {
  UiButton,
  UiContextMenu,
  UiDivider,
  UiIconButton,
  UiScrollbar,
  type ContextMenuEntry,
  type ContextMenuItem,
} from "@neoverse-ui/vue";
import { useLink } from "vue-router";
import {
  copyright,
  locales,
  origin,
  products,
  repository,
  type Locale,
} from "~/data/home";

definePageMeta({ path: "/:language(en)?", key: "home" });

const route = useRoute();
const requested = computed<Locale>(() =>
  route.params.language === "en" ? "en" : "zh-CN",
);
const locale = ref(requested.value);
const other = computed(() => (locale.value === "en" ? "zh-CN" : "en"));
const text = computed(() => locales[locale.value]);
const canonical = computed(() => origin + text.value.path);
const { href, navigate } = useLink({
  to: computed(
    () =>
      locales[other.value].path +
      (import.meta.dev && route.query.portal === "local"
        ? "?portal=local"
        : ""),
  ),
});
const { dark, ready, paused, playing, reduced, toggleTheme } = usePreferences();
const { destination, enter } = useProductNavigation(playing, dark);
// Engines with native thin rails keep scrolling on the compositor.
const overlayScrollbar =
  import.meta.client && CSS.supports("selector(::-webkit-scrollbar)");
const years = useState("copyright-years", () => {
  const year = new Date().getFullYear();
  return year > copyright.since
    ? `${copyright.since} - ${year}`
    : String(copyright.since);
});

let menuClick: { x: number; y: number } | undefined;
function captureMenuClick(event: MouseEvent) {
  if (event.detail) menuClick = { x: event.clientX, y: event.clientY };
}

const menuOpen = ref(false);
const menuPoint = shallowRef<{ x: number; y: number }>();
const menuProduct = shallowRef<(typeof products)[number]>();
const keyboardMenu = ref(false);
const menuContent = computed(() => {
  const entries: ContextMenuEntry[] = [];
  const product = menuProduct.value;
  if (product) {
    entries.push(
      { type: "heading", label: product.name },
      {
        id: "enter",
        label: product.available ? text.value.enter : text.value.development,
        disabled: !product.available,
      },
      { type: "separator" },
    );
  }
  entries.push(
    { type: "heading", label: text.value.displayGroup },
    { id: "theme", label: dark.value ? text.value.light : text.value.dark },
  );
  if (!reduced.value)
    entries.push({
      id: "motion",
      label: paused.value ? text.value.play : text.value.pause,
    });
  entries.push(
    { type: "separator" },
    { type: "heading", label: text.value.languageGroup },
    { id: "locale", label: text.value.switchLanguage },
  );
  return { entries, ariaLabel: product?.name ?? text.value.brand };
});

function showMenu(event: MouseEvent | KeyboardEvent) {
  const keyboard = event instanceof KeyboardEvent;
  if (
    keyboard &&
    event.key !== "ContextMenu" &&
    !(event.shiftKey && event.key === "F10")
  )
    return;
  const target = event.target;
  if (
    !(target instanceof Element) ||
    event.defaultPrevented ||
    target.closest('a, img, [role="menu"], .ui-scrollbar')
  )
    return;
  if (
    window.getSelection()?.type === "Range" ||
    (!keyboard && "pointerType" in event && event.pointerType === "touch")
  )
    return;

  event.preventDefault();
  const id = target.closest<HTMLElement>("[data-product]")?.dataset.product;
  menuProduct.value = products.find((product) => product.id === id);
  menuClick = undefined;
  keyboardMenu.value = keyboard;
  if (keyboard) {
    const rect = target.getBoundingClientRect();
    menuPoint.value = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  } else menuPoint.value = { x: event.clientX, y: event.clientY };
  menuOpen.value = true;
}

function selectMenuItem({ id }: ContextMenuItem) {
  if (id === "enter" && menuProduct.value)
    return enter(menuProduct.value, menuClick ?? menuPoint.value);
  if (id === "theme") toggleTheme();
  if (id === "motion") paused.value = !paused.value;
  if (id === "locale") return navigate();
}

const home = useTemplateRef("home");
onMounted(() => {
  const stop = attachLayoutSizeMotion(home.value!, {
    targets:
      ".brand, .summary strong, .summary .topics, .destination button, .colophon p",
    attributes: ["data-locale"],
    rootAttributesOnly: true,
  });
  window.addEventListener("keydown", showMenu);
  // Neoverse 跳过语言视图过渡时不会处理 ViewTransition.ready 的拒绝；只忽略这类中断。
  window.addEventListener("unhandledrejection", ignoreSkippedTransition);
  onBeforeUnmount(() => {
    window.removeEventListener("keydown", showMenu);
    window.removeEventListener("unhandledrejection", ignoreSkippedTransition);
    stop();
  });
});

function ignoreSkippedTransition(event: PromiseRejectionEvent) {
  const reason: unknown = event.reason;
  if (reason instanceof DOMException && reason.name === "AbortError")
    event.preventDefault();
}

// Keep the previous copy until Neoverse captures it, including on back/forward.
watch(requested, (next) =>
  animateAppearanceChange(
    async () => {
      if (next !== requested.value) return;
      locale.value = next;
      await nextTick();
    },
    { kind: "locale" },
  ),
);

useHead({
  htmlAttrs: { lang: locale, class: "scrollbar-immersive" },
  link: [
    { rel: "canonical", href: canonical },
    ...Object.entries(locales).map(([hreflang, { path }]) => ({
      rel: "alternate" as const,
      hreflang,
      href: origin + path,
    })),
    { rel: "alternate", hreflang: "x-default", href: `${origin}/` },
  ],
});
useSeoMeta({
  title: () => text.value.title,
  description: () => text.value.description,
  ogTitle: () => text.value.title,
  ogDescription: () => text.value.description,
  ogUrl: canonical,
  ogLocale: () => text.value.og,
  ogLocaleAlternate: () => [locales[other.value].og],
  ogType: "website",
  ogSiteName: () => text.value.brand,
  ogImage: `${origin}/brand/xca-banner-light.webp`,
  ogImageAlt: () => text.value.brand,
});
</script>

<template>
  <div
    ref="home"
    class="home"
    :data-locale="locale"
    :data-ready="ready || undefined"
    :data-playing="playing"
    @contextmenu="showMenu"
  >
    <header class="masthead nv-appear">
      <h1 class="brand">
        <img src="/brand/ca-mark.svg" alt="" width="36" height="36">
        <span>{{ text.brand }}</span>
      </h1>
      <nav
        :aria-label="
          locale === 'en' ? 'Links and preferences' : '链接与偏好设置'
        "
      >
        <UiIconButton
          as="a"
          :href="repository"
          tabindex="0"
          label="GitHub · XCA-Home"
          variant="ghost"
          surface="none"
        >
          <img
            class="octocat"
            src="/brand/github.svg"
            width="21"
            height="21"
            alt=""
          >
        </UiIconButton>
        <UiDivider decorative orientation="vertical" class="rule" />
        <UiIconButton
          as="a"
          :href="href"
          :hreflang="other"
          :lang="other"
          tabindex="0"
          :label="locales[other].language"
          :title="locales[other].language"
          variant="ghost"
          surface="none"
          @click="navigate"
        >
          <Languages />
        </UiIconButton>
        <UiIconButton
          :label="dark ? text.light : text.dark"
          variant="ghost"
          surface="none"
          @click="toggleTheme"
        >
          <span>
            <Sun class="in-dark" />
            <Moon class="in-light" />
          </span>
        </UiIconButton>
      </nav>
    </header>

    <main class="products">
      <section
        v-for="product in products"
        :key="product.id"
        class="product"
        :data-product="product.id"
        :data-accent="product.theme"
        :aria-labelledby="`${product.id}-title`"
        :aria-describedby="`${product.id}-summary ${product.id}-destination`"
        :tabindex="product.available ? undefined : 0"
      >
        <ProductScene :renderer="product.renderer" :playing="playing" />
        <div class="copy">
          <h2
            :id="`${product.id}-title`"
            lang="en"
            data-neoverse-motion="rise"
            class="text-display-md font-display leading-display-lg tracking-display-md nv-appear"
          >
            {{ product.name }}
          </h2>
          <div :id="`${product.id}-summary`" class="summary nv-appear">
            <strong>{{ product.subtitle[locale] }}</strong>
            <UiDivider decorative orientation="vertical" />
            <span class="topics">{{ product.description[locale] }}</span>
          </div>
          <div :id="`${product.id}-destination`" class="destination nv-appear">
            <UiButton
              v-if="product.available"
              class="enter"
              variant="secondary"
              surface="glass-subtle"
              :disabled="!ready"
              :aria-describedby="`${product.id}-title`"
              @click="enter(product, $event)"
            >
              {{ text.enter }}
              <template #trailing><ArrowUpRight /></template>
            </UiButton>
            <UiButton
              v-else
              disabled
              variant="secondary"
              surface="glass-subtle"
              >{{
                text.development
              }}</UiButton
            >
            <component
              :is="product.available ? 'a' : 'span'"
              class="domain"
              :class="{ 'ui-breadcrumb__link': product.available }"
              :href="product.available ? destination(product) : undefined"
              :tabindex="product.available ? 0 : undefined"
              @click="enter(product, $event)"
            >
              <Globe aria-hidden="true" />
              {{ product.url.slice(8) }}
            </component>
          </div>
        </div>
      </section>
    </main>

    <footer class="colophon nv-appear">
      <small lang="en">
        © {{ years }}
        <a
          class="ui-breadcrumb__link"
          :href="copyright.organizationUrl"
          target="_blank"
          rel="noopener noreferrer"
          tabindex="0"
          >{{
            copyright.organization
          }}</a
        >
        <span aria-hidden="true"> | </span>
        <a
          class="ui-breadcrumb__link"
          :href="copyright.authorUrl"
          target="_blank"
          rel="noopener noreferrer"
          tabindex="0"
          >{{
            copyright.author
          }}</a
        >
      </small>
      <p>{{ text.motto }}</p>
      <div class="footer-tools">
        <a
          class="registration ui-breadcrumb__link"
          lang="zh-CN"
          :href="copyright.registrationUrl"
          target="_blank"
          rel="noopener noreferrer"
          tabindex="0"
        >
          {{ copyright.registration }}
        </a>
        <UiIconButton
          class="motion"
          :label="paused ? text.play : text.pause"
          :title="paused ? text.play : text.pause"
          variant="ghost"
          surface="none"
          @click="paused = !paused"
        >
          <Play v-if="paused" />
          <Pause v-else />
        </UiIconButton>
      </div>
    </footer>
    <UiScrollbar v-if="ready && overlayScrollbar" />
    <UiContextMenu
      v-if="ready"
      v-model:open="menuOpen"
      v-bind="menuContent"
      :point="menuPoint"
      :auto-focus="keyboardMenu"
      data-neoverse-material="glass"
      @click.capture="captureMenuClick"
      @select="selectMenuItem"
    />
    <div class="portal-exit-frame" aria-hidden="true">
      <div ref="portalExit" class="portal-exit" />
    </div>
  </div>
</template>
