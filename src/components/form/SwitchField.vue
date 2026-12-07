<script setup lang="ts">
defineProps<{ id: string; label: string; description?: string }>();
const model = defineModel<boolean>({ required: true });
</script>

<template>
  <div
    class="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-3.5 py-3 dark:bg-slate-800/50"
  >
    <span class="flex flex-col">
      <span :id="`${id}-label`" class="text-sm font-medium text-slate-700 dark:text-slate-200">{{
        label
      }}</span>
      <span
        v-if="description"
        :id="`${id}-desc`"
        class="text-xs text-slate-500 dark:text-slate-400"
      >
        {{ description }}
      </span>
    </span>
    <button
      :id="id"
      type="button"
      role="switch"
      :aria-checked="model"
      :aria-labelledby="`${id}-label`"
      :aria-describedby="description ? `${id}-desc` : undefined"
      class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-300"
      :class="model ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-600'"
      @click="model = !model"
    >
      <span
        class="inline-block size-5 rounded-full bg-white shadow-md transition-transform duration-300 ease-out"
        :class="model ? 'translate-x-5.5' : 'translate-x-0.5'"
      />
    </button>
  </div>
</template>
