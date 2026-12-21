import {
  startViewTransition,
  stopViewTransition,
  type PageTransitionOrigin,
} from "@neoverse-ui/motion";
import type { products } from "~/data/home";

type Product = (typeof products)[number];

export function useProductNavigation(
  playing: Readonly<Ref<boolean>>,
  dark: Readonly<Ref<boolean>>,
) {
  const route = useRoute();
  const cover = useTemplateRef<HTMLElement>("portalExit");
  let departure: AbortController | undefined;

  function destination(product: Product) {
    if (
      import.meta.dev &&
      route.query.portal === "local" &&
      product.id === "portal"
    )
      return "http://localhost:4100";
    return product.url;
  }

  function reset() {
    if (!departure) return;
    departure.abort();
    departure = undefined;
    stopViewTransition();
    if (cover.value) delete cover.value.dataset.tone;
  }

  onBeforeUnmount(reset);
  watch(playing, (enabled) => {
    if (!enabled && departure) stopViewTransition();
  });

  async function enter(
    product: Product,
    source?: MouseEvent | PageTransitionOrigin,
  ) {
    if (!product.available) return;
    const layer = cover.value;
    const url = destination(product);
    const animated =
      playing.value && !matchMedia("(forced-colors: active)").matches;
    let origin: PageTransitionOrigin | undefined;
    if (source instanceof MouseEvent) {
      if (
        source.defaultPrevented ||
        source.button !== 0 ||
        source.metaKey ||
        source.ctrlKey ||
        source.shiftKey ||
        source.altKey
      )
        return;
      const target = source.currentTarget;
      if (target instanceof HTMLAnchorElement) {
        if (!animated || target.target || target.hasAttribute("download"))
          return;
        source.preventDefault();
      }
      origin =
        source.detail === 0 && target instanceof Element
          ? target
          : { x: source.clientX, y: source.clientY };
    } else origin = source;
    if (departure) return;
    if (!animated || !layer) {
      window.location.assign(url);
      return;
    }

    departure = new AbortController();
    const { signal } = departure;
    window.addEventListener("pagehide", reset, { signal });
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") reset();
      },
      { signal },
    );
    const tone = dark.value ? "dark" : "light";
    try {
      await startViewTransition(
        () => {
          layer.dataset.tone = tone;
          // Neoverse creates the iris after this update. Retiming it before paint keeps the first circle small.
          requestAnimationFrame(() => {
            if (!signal.aborted)
              layer
                .getAnimations()[0]
                ?.effect?.updateTiming({ easing: "ease-in-out" });
          });
        },
        { variant: "iris", origin, target: layer, nativeSnapshot: false },
      );
    } finally {
      if (!signal.aborted) {
        // A stopped request or HTTP 204 leaves the source document in place.
        const recovery = window.setTimeout(reset, 4000);
        signal.addEventListener("abort", () => window.clearTimeout(recovery), {
          once: true,
        });
        window.location.assign(
          playing.value ? `${url}/#xca-home-${tone}` : url,
        );
      }
    }
  }

  return { destination, enter };
}
