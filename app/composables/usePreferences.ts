export function usePreferences() {
  const ready = ref(false);
  const dark = ref(false);
  const reduced = ref(false);
  const hidden = ref(false);
  const paused = ref(false);
  const playing = computed(
    () => ready.value && !hidden.value && !reduced.value && !paused.value,
  );

  function toggleTheme() {
    dark.value = !dark.value;
    const theme = dark.value ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("xca-theme", theme);
    } catch {
      // Private browsing can restrict storage. Keep the current document usable.
    }
  }

  onMounted(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updateMotion() {
      reduced.value = motion.matches;
      hidden.value = document.hidden;
    }
    dark.value = document.documentElement.dataset.theme === "dark";
    updateMotion();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateMotion);
    ready.value = true;
    onBeforeUnmount(() => {
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateMotion);
    });
  });

  return { ready, dark, paused, playing, reduced, toggleTheme };
}
