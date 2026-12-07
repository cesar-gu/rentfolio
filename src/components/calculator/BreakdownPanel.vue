<script setup lang="ts">
import { computed } from 'vue';
import { FIELD_LABELS as L } from '@/application/fieldLabels';
import { formatCurrency, formatPercent } from '@/application/formatters';
import type { IconName } from '@/lib/icons';
import Icon from '../ui/Icon.vue';
import AmortizationChart from './AmortizationChart.vue';
import { useCalculatorContext } from './context';

/** Breakdown of every computed value (the "non-blue" cells of the original spreadsheet). */
const { result } = useCalculatorContext();

interface Row {
  label: string;
  value: string;
  total?: boolean;
  negative?: boolean;
}

interface Group {
  id: string;
  title: string;
  icon: IconName;
  rows: Row[];
}

const eur = (value: number) => formatCurrency(value, true);

const groups = computed<Group[]>(() => {
  const r = result.value;
  if (!r) return [];
  const { purchase, mortgage, expenses, scenarios } = r;
  const tax = scenarios.prudent.tax;
  const hasLoan = purchase.loanAmount > 0;

  return [
    {
      id: 'investment',
      title: 'Inversión',
      icon: 'home',
      rows: [
        { label: L.price, value: eur(purchase.price) },
        { label: `ITP (${formatPercent(purchase.itpRate)})`, value: eur(purchase.itpAmount) },
        { label: 'Total vivienda', value: eur(purchase.propertyTotal), total: true },
        { label: 'Gastos de hipoteca', value: eur(purchase.mortgageCostsTotal) },
        { label: 'Precio de entrada total', value: eur(purchase.totalInvestment), total: true },
        { label: 'Préstamo hipotecario', value: eur(purchase.loanAmount) },
        { label: 'Capital propio', value: eur(purchase.ownCapital), total: true },
      ],
    },
    {
      id: 'mortgage',
      title: 'Hipoteca',
      icon: 'bank',
      rows: hasLoan
        ? [
            { label: 'Tipo de interés anual', value: formatPercent(mortgage.annualRate) },
            { label: 'Número de cuotas', value: String(mortgage.months) },
            { label: 'Cuota mensual', value: eur(mortgage.monthlyPayment), total: true },
            { label: 'Cuota anual', value: eur(mortgage.annualPayment) },
            { label: 'Intereses año 1', value: eur(mortgage.firstYearInterest) },
            { label: 'Devolución de capital año 1', value: eur(mortgage.firstYearPrincipal) },
            { label: 'Total intereses', value: eur(mortgage.totalInterest) },
            { label: 'Total a pagar', value: eur(mortgage.totalPaid), total: true },
          ]
        : [{ label: 'Sin financiación', value: '—' }],
    },
    {
      id: 'expenses',
      title: 'Gastos anuales',
      icon: 'wallet',
      rows: [
        { label: 'Renta anual', value: eur(expenses.annualRent), total: true },
        { label: L.community, value: eur(expenses.community) },
        { label: L.maintenance, value: eur(expenses.maintenance) },
        { label: L.homeInsurance, value: eur(expenses.homeInsurance) },
        { label: L.lifeInsurance, value: eur(expenses.lifeInsurance) },
        { label: L.defaultInsurance, value: eur(expenses.defaultInsurance) },
        { label: L.ibi, value: eur(expenses.ibi) },
        { label: 'Intereses hipoteca año 1 (deducibles)', value: eur(expenses.mortgageInterest) },
        { label: L.vacancy, value: eur(expenses.vacancy) },
        { label: 'Total gastos', value: eur(expenses.total), total: true },
        {
          label: 'Beneficio operativo (sin hipoteca ni impuestos)',
          value: eur(scenarios.prudent.operatingIncome),
          total: true,
          negative: scenarios.prudent.operatingIncome < 0,
        },
      ],
    },
    {
      id: 'tax',
      title: 'Beneficio e impuestos (prudente)',
      icon: 'coins',
      rows: [
        {
          label: 'Beneficio antes de impuestos',
          value: eur(tax.profitBeforeTax),
          total: true,
          negative: tax.profitBeforeTax < 0,
        },
        { label: '% de construcción aplicado', value: formatPercent(tax.constructionShare) },
        { label: 'Amortización fiscal anual', value: eur(tax.depreciation) },
        { label: 'Gastos de hipoteca deducibles', value: eur(tax.financingCostsDeduction) },
        {
          label: 'Rendimiento neto del alquiler (tributable)',
          value: eur(tax.netRentalIncome),
          negative: tax.netRentalIncome < 0,
        },
        { label: 'Base liquidable del salario (aprox.)', value: eur(tax.workTaxableBase) },
        { label: 'Tipo marginal IRPF', value: formatPercent(tax.marginalRate) },
        {
          label: tax.taxes < 0 ? 'Ahorro de IRPF (aprox.)' : 'Impuestos (aprox.)',
          value: eur(Math.abs(tax.taxes)),
        },
        {
          label: 'Beneficio después de impuestos',
          value: eur(tax.profitAfterTax),
          total: true,
          negative: tax.profitAfterTax < 0,
        },
        {
          label: 'Impuestos escenario optimista (aprox.)',
          value: eur(scenarios.optimistic.tax.taxes),
        },
      ],
    },
  ];
});
</script>

<template>
  <section v-if="result" id="desglose" aria-labelledby="breakdown-title" class="scroll-mt-24">
    <h2
      id="breakdown-title"
      class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
    >
      Desglose detallado
    </h2>
    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
      Todos los valores calculados a partir de tus datos.
    </p>

    <div class="mt-6 grid grid-cols-1 items-start gap-5 md:grid-cols-2">
      <article v-for="group in groups" :key="group.id" class="card p-5 sm:p-6">
        <h3
          class="flex items-center gap-2.5 text-base font-semibold text-slate-900 dark:text-white"
        >
          <span
            class="flex size-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300"
          >
            <Icon :name="group.icon" :size="16" />
          </span>
          {{ group.title }}
        </h3>
        <dl class="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
          <div
            v-for="row in group.rows"
            :key="row.label"
            class="flex items-baseline justify-between gap-4 py-2"
            :class="
              row.total
                ? 'font-semibold text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-300'
            "
          >
            <dt>{{ row.label }}</dt>
            <dd
              class="text-right tabular-nums"
              :class="row.negative ? 'text-rose-600 dark:text-rose-400' : ''"
            >
              {{ row.value }}
            </dd>
          </div>
        </dl>
      </article>

      <article v-if="result.mortgage.yearly.length" class="card p-5 sm:p-6 md:col-span-2">
        <h3
          class="mb-4 flex items-center gap-2.5 text-base font-semibold text-slate-900 dark:text-white"
        >
          <span
            class="flex size-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300"
          >
            <Icon name="chart" :size="16" />
          </span>
          Amortización de la hipoteca
        </h3>
        <AmortizationChart :years="result.mortgage.yearly" />
      </article>
    </div>
  </section>
</template>
