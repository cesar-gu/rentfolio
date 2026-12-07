<script setup lang="ts" generic="T extends string">
/** Group of mutually exclusive options (radio) styled as a segmented control. */
defineProps<{
  name: string;
  label: string;
  options: readonly { value: T; label: string }[];
  size?: 'sm' | 'md';
}>();

const model = defineModel<T>({ required: true });
</script>

<template>
  <div
    role="radiogroup"
    :aria-label="label"
    class="inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
  >
    <label
      v-for="option in options"
      :key="option.value"
      class="relative cursor-pointer rounded-md font-medium transition duration-200 select-none has-focus-visible:outline-2 has-focus-visible:outline-brand-500"
      :class="[
        size === 'md' ? 'px-3.5 py-2 text-sm' : 'px-2.5 py-1 text-xs',
        model === option.value
          ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-950 dark:text-brand-300'
          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100',
      ]"
    >
      <input v-model="model" class="sr-only" type="radio" :name="name" :value="option.value" />
      {{ option.label }}
    </label>
  </div>
</template>
