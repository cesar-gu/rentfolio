<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { formatCurrency, formatPercent } from '@/application/formatters';
import Icon from '../ui/Icon.vue';
import { useCalculatorContext } from './context';

/**
 * Fixed bottom bar on mobile with the results summary.
 * Hidden while the results panel is visible so it does not cover its actions.
 * It is teleported to `<body>`: the island wrapper keeps a filled opacity animation, which
 * creates a stacking context that would let later page sections paint over the bar.
 */
const { result } = useCalculatorContext();
const mounted = ref(false);
const resultsVisible = ref(false);
/** Whether the results panel is above the viewport (the user scrolled past it). */
const resultsAbove = ref(false);
let observer: IntersectionObserver | undefined;

onMounted(() => {
  mounted.value = true;
  const panel = document.getElementById('resultados');
  if (!panel || !('IntersectionObserver' in window)) return;
  observer = new IntersectionObserver(([entry]) => {
    if (!entry) return;
    resultsVisible.value = entry.isIntersecting;
    resultsAbove.value = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
  });
  observer.observe(panel);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <Teleport v-if="mounted" to="body">
    <Transition
      enter-active-class="transition duration-500 ease-out"
      enter-from-class="translate-y-full"
      leave-active-class="transition duration-300 ease-in"
      leave-to-class="translate-y-full"
    >
      <div
        v-if="result && !resultsVisible"
        class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/90 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.25)] backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/90"
      >
        <div class="mx-auto flex max-w-xl items-center justify-between gap-3">
          <dl class="flex gap-5 text-sm">
            <div>
              <dt class="text-xs text-slate-500 dark:text-slate-400">Rent. neta</dt>
              <dd class="font-bold text-brand-700 tabular-nums dark:text-brand-400">
                {{ formatPercent(result.scenarios.prudent.netYield) }}
              </dd>
            </div>
            <div>
              <dt class="text-xs text-slate-500 dark:text-slate-400">Cashflow/mes</dt>
              <dd class="font-bold text-slate-900 tabular-nums dark:text-white">
                {{ formatCurrency(result.scenarios.prudent.monthlyCashflow) }}
              </dd>
            </div>
          </dl>
          <a href="#resultados" class="btn-primary px-4 py-2.5">
            Ver resultados <Icon :name="resultsAbove ? 'arrowUp' : 'arrowDown'" :size="16" />
          </a>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
