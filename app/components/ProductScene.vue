<script setup lang="ts">
import type { Renderer } from "~/data/home";
import { renderOrbits, renderLattice } from "~/graphics/fields";

const props = defineProps<{ renderer: Renderer; playing: boolean }>();
const canvas = useTemplateRef("field");
const scene = useTemplateRef("scene");

onMounted(() => {
  const element = scene.value!;
  const field = canvas.value!;
  const ctx = field.getContext("2d");
  if (!ctx) return;
  const draw = props.renderer === "orbits" ? renderOrbits : renderLattice;
  const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let time = 0;
  let last = 0;
  let frame = 0;
  let visible = false;
  let x = 0;
  let y = 0;
  let targetX = 0;
  let targetY = 0;

  const paint = () => {
    ctx.clearRect(-400, -210, 800, 420);
    draw(ctx, time, x, y);
  };

  function tick(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    time += dt;
    const ease = 1 - Math.exp(-6 * dt);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.001) {
      element.style.setProperty(
        "--drift",
        `translate3d(${x * 13}px,${y * 8}px,0)`,
      );
    }
    paint();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    const active = props.playing && visible;
    element.toggleAttribute("data-animated", active);
    if (active) frame = requestAnimationFrame(tick);
  }

  function aim(event: PointerEvent) {
    if (!props.playing || !pointer.matches || event.pointerType === "touch")
      return;
    targetX = (event.clientX * 2) / window.innerWidth - 1;
    targetY = (event.clientY * 2) / window.innerHeight - 1;
  }
  function reset() {
    targetX = targetY = 0;
  }

  const fit = () => {
    // The shapes are vectors. Bound the resolution of the moving particle layer only.
    const width = Math.min(
      1600,
      Math.round(element.clientWidth * devicePixelRatio),
    );
    const height = Math.round((width * 420) / 800);
    if (field.width === width && field.height === height) return;
    field.width = width;
    field.height = height;
    ctx.setTransform(width / 800, 0, 0, height / 420, width / 2, height / 2);
    paint();
  };
  fit();
  const resize = new ResizeObserver(fit);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    sync();
  });
  resize.observe(element);
  visibility.observe(element);
  watch(() => props.playing, sync);
  window.addEventListener("pointermove", aim, { passive: true });
  document.documentElement.addEventListener("pointerleave", reset);
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    visibility.disconnect();
    resize.disconnect();
    window.removeEventListener("pointermove", aim);
    document.documentElement.removeEventListener("pointerleave", reset);
  });
});
</script>

<template>
  <div
    ref="scene"
    class="scene nv-appear"
    data-neoverse-motion="pop"
    aria-hidden="true"
  >
    <canvas ref="field" />
    <div class="sculpture">
      <OrbitSphere v-if="renderer === 'orbits'" />
      <JudgeScene v-else />
    </div>
  </div>
</template>
