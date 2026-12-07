<script setup lang="ts">
import Icon from './Icon.vue';

defineProps<{ message: string | null }>();
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-0 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 lg:bottom-8"
    aria-live="polite"
  >
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-y-4 scale-95 opacity-0"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="translate-y-2 opacity-0"
    >
      <p
        v-if="message"
        class="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl dark:bg-white dark:text-slate-900"
      >
        <Icon name="check" :size="18" class="text-brand-400 dark:text-brand-600" />
        {{ message }}
      </p>
    </Transition>
  </div>
</template>
