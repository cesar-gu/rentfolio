<script setup lang="ts">
import { computed } from 'vue';
import { FIELD_LABELS } from '@/application/fieldLabels';
import { useCalculatorContext } from './context';

const { progress, pendingRequired } = useCalculatorContext();
const percent = computed(() => Math.round(progress.value * 100));
</script>

<template>
  <div>
    <div class="flex items-center justify-between text-sm">
      <span id="progress-label" class="font-medium text-slate-700 dark:text-slate-200"
        >Datos obligatorios</span
      >
      <span class="font-semibold text-brand-700 tabular-nums dark:text-brand-400"
        >{{ percent }} %</span
      >
    </div>
    <div
      class="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      role="progressbar"
      aria-labelledby="progress-label"
      :aria-valuenow="percent"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div
        class="h-full rounded-full bg-linear-to-r from-brand-500 to-teal-400 transition-[width] duration-700 ease-out"
        :style="{ width: `${percent}%` }"
      />
    </div>
    <p v-if="pendingRequired.length" class="mt-3 text-xs text-slate-500 dark:text-slate-400">
      Pendiente:
      <span class="font-medium text-slate-700 dark:text-slate-300">
        {{ pendingRequired.map((field) => FIELD_LABELS[field]).join(', ') }}
      </span>
    </p>
  </div>
</template>
