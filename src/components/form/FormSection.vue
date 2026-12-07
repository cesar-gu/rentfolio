<script setup lang="ts">
import { ref } from 'vue';
import type { IconName } from '@/lib/icons';
import Icon from '../ui/Icon.vue';

/** Collapsible form section. */
const props = withDefaults(
  defineProps<{
    id: string;
    index: number;
    title: string;
    description?: string;
    icon: IconName;
    complete?: boolean;
    defaultOpen?: boolean;
  }>(),
  { defaultOpen: true, complete: false, description: undefined },
);

const open = ref(props.defaultOpen);
</script>

<template>
  <section
    :aria-labelledby="`${id}-title`"
    class="card overflow-hidden transition-shadow duration-300 hover:shadow-md"
  >
    <h2 :id="`${id}-title`" class="m-0">
      <button
        type="button"
        class="flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6"
        :aria-expanded="open"
        :aria-controls="`${id}-panel`"
        @click="open = !open"
      >
        <span
          class="flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-300"
          :class="
            complete
              ? 'bg-brand-600 text-white'
              : 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
          "
        >
          <Transition
            mode="out-in"
            enter-from-class="scale-50 opacity-0"
            enter-active-class="transition duration-300"
          >
            <Icon v-if="complete" key="done" name="check" :size="20" :stroke-width="2.5" />
            <Icon v-else key="icon" :name="icon" :size="20" />
          </Transition>
        </span>
        <span class="flex min-w-0 flex-1 flex-col">
          <span
            class="text-xs font-semibold tracking-wider text-brand-700 uppercase dark:text-brand-400"
          >
            Paso {{ index }}
          </span>
          <span class="text-base font-semibold text-slate-900 dark:text-white">{{ title }}</span>
          <span v-if="description" class="truncate text-xs text-slate-500 dark:text-slate-400">
            {{ description }}
          </span>
        </span>
        <Icon
          name="chevronDown"
          class="shrink-0 text-slate-400 transition-transform duration-300"
          :class="open ? 'rotate-180' : ''"
        />
      </button>
    </h2>
    <div
      :id="`${id}-panel`"
      class="grid transition-[grid-template-rows] duration-400 ease-out"
      :class="open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
      :inert="!open"
    >
      <div class="overflow-hidden">
        <div
          class="grid grid-cols-1 gap-4 border-t border-slate-100 px-5 pt-4 pb-5 sm:grid-cols-2 sm:px-6 dark:border-slate-800"
        >
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>
