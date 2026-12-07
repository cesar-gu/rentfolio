<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: 'Cargando…' });
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-3 py-16"
    role="status"
    aria-live="polite"
  >
    <span
      class="size-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600 dark:border-brand-900 dark:border-t-brand-400"
      aria-hidden="true"
    />
    <span class="text-sm text-slate-500 dark:text-slate-400">{{ label }}</span>
  </div>
</template>
