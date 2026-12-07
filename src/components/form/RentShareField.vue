<script setup lang="ts">
import { computed } from 'vue';
import type { DraftRentShare } from '@/domain';
import { formatCurrency } from '@/application/formatters';
import NumberField from './NumberField.vue';
import SegmentedControl from './SegmentedControl.vue';

/** Expense expressed as a % of the annual rent or as a fixed annual amount. */
const props = defineProps<{
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Estimated annual amount (computed in the domain), or `null` when data is missing. */
  annualAmount: number | null;
}>();
defineEmits<{ blur: [] }>();
const model = defineModel<DraftRentShare>({ required: true });

const MODES = [
  { value: 'percent', label: '% renta' },
  { value: 'amount', label: '€/año' },
] as const;

const computedHint = computed(() => {
  if (model.value.mode === 'percent' && props.annualAmount !== null) {
    return `≈ ${formatCurrency(props.annualAmount)} al año. ${props.hint ?? ''}`;
  }
  return props.hint;
});
</script>

<template>
  <NumberField
    :id="id"
    v-model="model.value"
    :label="label"
    :hint="computedHint"
    :error="error"
    placeholder="0"
    @blur="$emit('blur')"
  >
    <template #addon>
      <div class="flex shrink-0 items-center pr-1.5">
        <SegmentedControl
          v-model="model.mode"
          :name="`${id}-mode`"
          :label="`Unidad de ${label}`"
          :options="MODES"
        />
      </div>
    </template>
  </NumberField>
</template>
