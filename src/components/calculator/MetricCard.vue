<script setup lang="ts">
import { computed } from 'vue';
import type { IconName } from '@/lib/icons';
import AnimatedNumber from '../ui/AnimatedNumber.vue';
import Icon from '../ui/Icon.vue';

const props = defineProps<{
  label: string;
  value: number | null;
  format: (value: number) => string;
  icon: IconName;
  description: string;
  secondary?: string;
  highlight?: boolean;
}>();

const tone = computed(() => {
  if (props.value === null) return 'text-slate-400';
  return props.value < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white';
});
</script>

<template>
  <article
    class="group relative overflow-hidden rounded-2xl border p-4 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
    :class="
      highlight
        ? 'border-brand-200 bg-linear-to-br from-brand-50 to-white dark:border-brand-900 dark:from-brand-950/60 dark:to-slate-900'
        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
    "
  >
    <div class="flex items-center justify-between gap-2">
      <h3 class="text-sm font-medium text-slate-600 dark:text-slate-300">{{ label }}</h3>
      <span
        class="flex size-8 items-center justify-center rounded-lg bg-brand-100 text-brand-700 transition-transform duration-300 group-hover:scale-110 dark:bg-brand-900/60 dark:text-brand-300"
      >
        <Icon :name="icon" :size="16" />
      </span>
    </div>
    <p class="mt-2 text-2xl font-bold tracking-tight" :class="tone">
      <AnimatedNumber v-if="value !== null" :value="value" :format="format" />
      <span v-else>—</span>
    </p>
    <p v-if="secondary" class="text-xs font-medium text-slate-500 dark:text-slate-400">
      {{ secondary }}
    </p>
    <p class="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{{ description }}</p>
  </article>
</template>
