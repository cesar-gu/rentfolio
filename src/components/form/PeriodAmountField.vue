<script setup lang="ts">
import type { DraftPeriodic } from '@/domain';
import NumberField from './NumberField.vue';
import SegmentedControl from './SegmentedControl.vue';

/** Amount with a "per month" / "per year" selector. */
defineProps<{ id: string; label: string; hint?: string; error?: string }>();
defineEmits<{ blur: [] }>();
const model = defineModel<DraftPeriodic>({ required: true });

const PERIODS = [
  { value: 'monthly', label: '€/mes' },
  { value: 'yearly', label: '€/año' },
] as const;
</script>

<template>
  <NumberField
    :id="id"
    v-model="model.amount"
    :label="label"
    :hint="hint"
    :error="error"
    placeholder="0"
    @blur="$emit('blur')"
  >
    <template #addon>
      <div class="flex shrink-0 items-center pr-1.5">
        <SegmentedControl
          v-model="model.period"
          :name="`${id}-period`"
          :label="`Periodicidad de ${label}`"
          :options="PERIODS"
        />
      </div>
    </template>
  </NumberField>
</template>
