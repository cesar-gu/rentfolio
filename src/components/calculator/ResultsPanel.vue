<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ScenarioId } from '@/domain';
import { FIELD_LABELS } from '@/application/fieldLabels';
import { formatCurrency, formatPercent } from '@/application/formatters';
import SegmentedControl from '../form/SegmentedControl.vue';
import Icon from '../ui/Icon.vue';
import CompletionProgress from './CompletionProgress.vue';
import MetricCard from './MetricCard.vue';
import { useCalculatorContext } from './context';

defineEmits<{ share: []; reset: [] }>();

const { result, progress, invalidFields } = useCalculatorContext();

/** Once all required fields are filled, explains which values block the calculation. */
const invalidLabels = computed(() =>
  progress.value === 1 ? invalidFields.value.map((field) => FIELD_LABELS[field]) : [],
);

const scenario = ref<ScenarioId>('prudent');
const SCENARIOS = [
  { value: 'prudent', label: 'Prudente' },
  { value: 'optimistic', label: 'Optimista' },
] as const;

const metrics = computed(() => result.value?.scenarios[scenario.value] ?? null);
const fmtPercent = (value: number) => formatPercent(value);
const fmtCurrency = (value: number) => formatCurrency(value);
</script>

<template>
  <section id="resultados" aria-labelledby="results-title" class="card scroll-mt-24 p-5 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 id="results-title" class="text-lg font-bold text-slate-900 dark:text-white">
        Resultados
      </h2>
      <SegmentedControl
        v-if="result"
        v-model="scenario"
        name="scenario"
        label="Escenario"
        :options="SCENARIOS"
        size="md"
      />
    </div>

    <div v-if="progress < 1" class="mt-4">
      <CompletionProgress />
    </div>

    <Transition
      mode="out-in"
      enter-active-class="transition duration-500 ease-out"
      enter-from-class="translate-y-3 opacity-0"
      leave-active-class="transition duration-200 ease-in"
      leave-to-class="opacity-0"
    >
      <div v-if="result && metrics" key="results" class="mt-5">
        <p
          class="mb-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400"
          aria-live="polite"
        >
          <template v-if="scenario === 'prudent'">
            Escenario
            <strong class="font-semibold text-slate-700 dark:text-slate-200">prudente</strong>:
            incluye todos los gastos estimados.
          </template>
          <template v-else>
            Escenario
            <strong class="font-semibold text-slate-700 dark:text-slate-200">optimista</strong>: sin
            gastos de mantenimiento ni periodos vacantes.
          </template>
        </p>
        <div class="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          <MetricCard
            label="Rentabilidad bruta"
            icon="percent"
            :value="metrics.grossYield"
            :format="fmtPercent"
            description="Renta anual / precio de entrada total."
          />
          <MetricCard
            label="Rentabilidad neta"
            icon="trending"
            :value="metrics.netYield"
            :format="fmtPercent"
            description="Beneficio sin hipoteca ni impuestos / precio de entrada total."
            highlight
          />
          <MetricCard
            label="Cashflow anual"
            icon="wallet"
            :value="metrics.annualCashflow"
            :format="fmtCurrency"
            :secondary="`${formatCurrency(metrics.monthlyCashflow)} al mes`"
            description="Dinero que te queda tras pagar gastos, impuestos y la hipoteca."
          />
          <MetricCard
            label="ROCE"
            icon="chart"
            :value="metrics.roce"
            :format="fmtPercent"
            description="Cashflow anual / capital propio aportado."
            highlight
          />
        </div>

        <dl
          class="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/50"
        >
          <div>
            <dt class="text-xs text-slate-500 dark:text-slate-400">Capital propio</dt>
            <dd class="font-semibold text-slate-900 tabular-nums dark:text-white">
              {{ formatCurrency(result.purchase.ownCapital) }}
            </dd>
          </div>
          <div>
            <dt class="text-xs text-slate-500 dark:text-slate-400">Cuota hipoteca</dt>
            <dd class="font-semibold text-slate-900 tabular-nums dark:text-white">
              {{ formatCurrency(result.mortgage.monthlyPayment, true) }}/mes
            </dd>
          </div>
        </dl>

        <div class="mt-5 flex flex-wrap gap-2">
          <button type="button" class="btn-primary flex-1" @click="$emit('share')">
            <Icon name="share" :size="18" /> Compartir cálculo
          </button>
          <button type="button" class="btn-secondary" @click="$emit('reset')">
            <Icon name="reset" :size="18" /> Limpiar
          </button>
        </div>
        <a
          href="#desglose"
          class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-400"
        >
          Ver desglose completo <Icon name="arrowDown" :size="16" />
        </a>
      </div>

      <div v-else key="empty" class="mt-6 flex flex-col items-center gap-3 py-6 text-center">
        <span
          class="flex size-14 animate-float items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400"
        >
          <Icon name="calculator" :size="28" />
        </span>
        <p
          v-if="invalidLabels.length > 0"
          class="max-w-xs text-sm text-amber-700 dark:text-amber-400"
          role="status"
        >
          Revisa estos campos: {{ invalidLabels.join(', ') }}.
        </p>
        <p v-else class="max-w-xs text-sm text-slate-500 dark:text-slate-400">
          Completa los datos obligatorios y verás aquí las métricas de rentabilidad al instante.
        </p>
        <button
          v-if="progress > 0.25"
          type="button"
          class="btn-ghost text-xs"
          @click="$emit('reset')"
        >
          <Icon name="reset" :size="16" /> Limpiar formulario
        </button>
      </div>
    </Transition>
  </section>
</template>
