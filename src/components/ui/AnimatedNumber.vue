<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

/** Number that smoothly animates towards its new value. */
const props = withDefaults(
  defineProps<{ value: number; format: (value: number) => string; duration?: number }>(),
  { duration: 600 },
);

const displayed = ref(props.value);
let frame = 0;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function animate(from: number, to: number): void {
  cancelAnimationFrame(frame);
  if (prefersReducedMotion() || from === to) {
    displayed.value = to;
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const progress = Math.min(1, (now - start) / props.duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    displayed.value = from + (to - from) * eased;
    if (progress < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

onMounted(() => animate(0, props.value));
watch(
  () => props.value,
  (to) => animate(displayed.value, to),
);
onBeforeUnmount(() => cancelAnimationFrame(frame));
</script>

<template>
  <span class="tabular-nums">{{ format(displayed) }}</span>
</template>
