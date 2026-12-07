<script setup lang="ts" generic="T extends string">
import { computed } from 'vue';
import Icon from '../ui/Icon.vue';
import FieldShell from './FieldShell.vue';

const props = defineProps<{
  id: string;
  label: string;
  options: readonly { value: T; label: string }[];
  placeholder?: string;
  /** Lets the user pick the placeholder option again (an empty value is meaningful). */
  placeholderSelectable?: boolean;
  hint?: string;
  error?: string;
  required?: boolean;
}>();
defineEmits<{ blur: [] }>();
const model = defineModel<T | null>({ required: true });

const describedBy = computed(() => {
  if (props.error) return `${props.id}-error`;
  return props.hint ? `${props.id}-hint` : undefined;
});
</script>

<template>
  <FieldShell :id="id" :label="label" :hint="hint" :error="error" :required="required">
    <div class="relative">
      <select
        :id="id"
        v-model="model"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        :aria-required="required ? 'true' : undefined"
        class="w-full cursor-pointer appearance-none rounded-xl border bg-white py-2.5 pr-10 pl-3.5 text-base text-slate-900 transition duration-200 focus:ring-4 focus:outline-none sm:text-sm dark:bg-slate-950/60 dark:text-slate-100"
        :class="
          error
            ? 'border-rose-400 focus:ring-rose-500/15 dark:border-rose-500/70'
            : 'border-slate-300 hover:border-slate-400 focus:border-brand-500 focus:ring-brand-500/15 dark:border-slate-700 dark:hover:border-slate-600'
        "
        @blur="$emit('blur')"
      >
        <option v-if="placeholder" :value="null" :disabled="!placeholderSelectable">
          {{ placeholder }}
        </option>
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <Icon
        name="chevronDown"
        :size="18"
        class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
      />
    </div>
  </FieldShell>
</template>
