<script setup lang="ts">
import { computed, ref } from 'vue';
import type { YearlyAmortization } from '@/domain';
import { formatCurrency } from '@/application/formatters';

/**
 * Stacked bar chart of principal and interest paid each year.
 * Bars are an SVG stretched to the available width (`preserveAspectRatio="none"`) and axis
 * labels are rendered in HTML so the text keeps its size on any screen.
 */
const props = defineProps<{ years: YearlyAmortization[] }>();

/** viewBox units per bar and total height (in %). */
const SLOT = 10;
const BAR_WIDTH = 6.4;
const HEIGHT = 100;
const TOP_GAP = 2;

const hovered = ref<number | null>(null);

const count = computed(() => Math.max(1, props.years.length));
const maxTotal = computed(() =>
  Math.max(1, ...props.years.map((year) => year.interest + year.principal)),
);

const bars = computed(() =>
  props.years.map((year, index) => {
    const scale = (HEIGHT - TOP_GAP) / maxTotal.value;
    const principalHeight = year.principal * scale;
    const interestHeight = year.interest * scale;
    return {
      year,
      x: index * SLOT + (SLOT - BAR_WIDTH) / 2,
      principal: { y: HEIGHT - principalHeight, height: principalHeight },
      interest: { y: HEIGHT - principalHeight - interestHeight, height: interestHeight },
    };
  }),
);

/** X-axis labels: one every N years, without crowding the last one. */
const labels = computed(() => {
  const total = props.years.length;
  const every = Math.max(1, Math.ceil(total / 8));
  return props.years
    .map((year, index) => ({ year: year.year, index }))
    .filter(({ index }) => {
      if (index % every === 0) return true;
      const isLast = index === total - 1;
      return isLast && index % every >= every / 2;
    })
    .map(({ year, index }) => ({ year, left: ((index + 0.5) / count.value) * 100 }));
});

const active = computed(() => (hovered.value === null ? null : props.years[hovered.value]));
const summary = computed(() => {
  const first = props.years[0];
  const last = props.years.at(-1);
  if (!first || !last) return 'Sin datos de amortización';
  return `Amortización en ${props.years.length} años. Año 1: ${formatCurrency(first.principal)} de capital y ${formatCurrency(first.interest)} de intereses. Último año: ${formatCurrency(last.principal)} de capital y ${formatCurrency(last.interest)} de intereses.`;
});
</script>

<template>
  <figure class="m-0">
    <div
      class="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300"
    >
      <span class="inline-flex items-center gap-1.5">
        <span class="size-2.5 rounded-sm bg-brand-500" aria-hidden="true" /> Capital amortizado
      </span>
      <span class="inline-flex items-center gap-1.5">
        <span class="size-2.5 rounded-sm bg-accent-400" aria-hidden="true" /> Intereses
      </span>
      <span
        class="min-h-4 w-full font-medium text-slate-700 tabular-nums sm:ml-auto sm:w-auto dark:text-slate-200"
        aria-live="polite"
      >
        <template v-if="active">
          Año {{ active.year }} · {{ formatCurrency(active.principal) }} capital ·
          {{ formatCurrency(active.interest) }} intereses · pendiente
          {{ formatCurrency(active.remaining) }}
        </template>
      </span>
    </div>
    <svg
      :viewBox="`0 0 ${count * SLOT} ${HEIGHT}`"
      preserveAspectRatio="none"
      class="block h-48 w-full sm:h-64"
      role="img"
      :aria-label="summary"
      @mouseleave="hovered = null"
    >
      <g v-for="(bar, index) in bars" :key="bar.year.year" @mouseenter="hovered = index">
        <rect
          :x="index * SLOT"
          y="0"
          :width="SLOT"
          :height="HEIGHT"
          :class="
            hovered === index ? 'fill-slate-200/60 dark:fill-slate-700/40' : 'fill-transparent'
          "
        />
        <rect
          :x="bar.x"
          :y="bar.principal.y"
          :width="BAR_WIDTH"
          :height="bar.principal.height"
          class="fill-brand-500 transition-all duration-500"
        />
        <rect
          :x="bar.x"
          :y="bar.interest.y"
          :width="BAR_WIDTH"
          :height="bar.interest.height"
          class="fill-accent-400 transition-all duration-500"
        />
      </g>
    </svg>
    <div
      class="relative mt-2 h-4 text-xs text-slate-500 tabular-nums dark:text-slate-400"
      aria-hidden="true"
    >
      <span
        v-for="label in labels"
        :key="label.year"
        class="absolute top-0 -translate-x-1/2"
        :style="{ left: `${label.left}%` }"
      >
        {{ label.year }}
      </span>
    </div>
    <figcaption class="mt-2 text-xs text-slate-500 dark:text-slate-400">
      Reparto anual de la cuota entre capital e intereses (eje horizontal: años).
    </figcaption>
  </figure>
</template>
