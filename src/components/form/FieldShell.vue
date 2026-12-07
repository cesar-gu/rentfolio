<script setup lang="ts">
/** Common field wrapper: accessible label, hint and error. */
defineProps<{
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  /** Uses <span> instead of <label> when the control is a group (radiogroup, switch). */
  asGroup?: boolean;
}>();
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <component
      :is="asGroup ? 'span' : 'label'"
      :id="`${id}-label`"
      :for="asGroup ? undefined : id"
      class="text-sm font-medium text-slate-700 dark:text-slate-200"
    >
      {{ label }}
      <span v-if="required" class="text-brand-600 dark:text-brand-400" aria-hidden="true">*</span>
      <span v-if="required" class="sr-only">(obligatorio)</span>
    </component>
    <slot />
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-y-1 opacity-0"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="-translate-y-1 opacity-0"
      mode="out-in"
    >
      <p
        v-if="error"
        :id="`${id}-error`"
        key="error"
        class="text-xs font-medium text-rose-600 dark:text-rose-400"
        role="alert"
      >
        {{ error }}
      </p>
      <p
        v-else-if="hint"
        :id="`${id}-hint`"
        key="hint"
        class="text-xs text-slate-500 dark:text-slate-400"
      >
        {{ hint }}
      </p>
    </Transition>
  </div>
</template>
