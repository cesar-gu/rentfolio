<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { formatNumber, parseLocaleNumber, toEditableString } from '@/application/formatters';
import FieldShell from './FieldShell.vue';

const props = defineProps<{
  id: string;
  label: string;
  suffix?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  /** Allows negative values (e.g. Euribor). */
  allowNegative?: boolean;
}>();

const model = defineModel<number | null>({ required: true });
const emit = defineEmits<{ blur: [] }>();

const focused = ref(false);
const text = ref(display(model.value));

function display(value: number | null): string {
  return value === null ? '' : formatNumber(value);
}

// Sync external changes (restore, reset) while the user is not typing.
watch(model, (value) => {
  if (!focused.value) text.value = display(value);
});

function onInput(event: Event): void {
  const raw = (event.target as HTMLInputElement).value;
  text.value = raw;
  const parsed = parseLocaleNumber(raw);
  model.value = parsed !== null && !props.allowNegative && parsed < 0 ? Math.abs(parsed) : parsed;
}

function onFocus(): void {
  focused.value = true;
  text.value = toEditableString(model.value);
}

function onBlur(): void {
  focused.value = false;
  text.value = display(model.value);
  emit('blur');
}

const describedBy = computed(() => {
  if (props.error) return `${props.id}-error`;
  return props.hint ? `${props.id}-hint` : undefined;
});
</script>

<template>
  <FieldShell :id="id" :label="label" :hint="hint" :error="error" :required="required">
    <div
      class="group relative flex items-stretch overflow-hidden rounded-xl border bg-white transition duration-200 focus-within:ring-4 dark:bg-slate-950/60"
      :class="
        error
          ? 'border-rose-400 focus-within:ring-rose-500/15 dark:border-rose-500/70'
          : 'border-slate-300 focus-within:border-brand-500 focus-within:ring-brand-500/15 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
      "
    >
      <input
        :id="id"
        :value="text"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        :placeholder="placeholder"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="describedBy"
        :aria-required="required ? 'true' : undefined"
        class="w-full min-w-0 bg-transparent px-3.5 py-2.5 text-base text-slate-900 tabular-nums placeholder:text-slate-400 focus:outline-none sm:text-sm dark:text-slate-100 dark:placeholder:text-slate-500"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />
      <slot name="addon">
        <span
          v-if="suffix"
          class="flex shrink-0 items-center pr-3.5 text-sm font-medium text-slate-500 select-none dark:text-slate-400"
          aria-hidden="true"
        >
          {{ suffix }}
        </span>
      </slot>
    </div>
  </FieldShell>
</template>
