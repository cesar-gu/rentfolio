<script setup lang="ts">
import { computed } from 'vue';
import { DEFAULT_CONSTRUCTION_PERCENT, MAX_TERM_YEARS, REGIONS } from '@/domain';
import { FIELD_LABELS } from '@/application/fieldLabels';
import { formatCurrency, formatPercent, toEditableString } from '@/application/formatters';
import FormSection from '../form/FormSection.vue';
import NumberField from '../form/NumberField.vue';
import PeriodAmountField from '../form/PeriodAmountField.vue';
import RentShareField from '../form/RentShareField.vue';
import SegmentedControl from '../form/SegmentedControl.vue';
import SelectField from '../form/SelectField.vue';
import SwitchField from '../form/SwitchField.vue';
import { useCalculatorContext } from './context';

const {
  draft,
  visibleErrors: errors,
  touch,
  selectedRegion,
  residenceRegion,
  financed,
  annualRent,
  rentShareAnnual,
  sectionComplete,
  marginalRate,
} = useCalculatorContext();

const L = FIELD_LABELS;
const regionOptions = REGIONS.map((region) => ({ value: region.id, label: region.name }));
const RATE_TYPES = [
  { value: 'fixed', label: 'Fijo' },
  { value: 'variable', label: 'Variable' },
] as const;

const itpPlaceholder = computed(() =>
  selectedRegion.value ? toEditableString(selectedRegion.value.itpRate * 100) : '—',
);

const itpHint = computed(() => {
  const region = selectedRegion.value;
  if (!region) return 'Selecciona la comunidad autónoma para autocompletarlo.';
  const base = `Tipo general de la comunidad: ${formatPercent(region.itpRate)}. Déjalo vacío para usarlo.`;
  return region.note ? `${base} ${region.note}` : base;
});

const residencePlaceholder = computed(() =>
  selectedRegion.value
    ? `Igual que la vivienda (${selectedRegion.value.name})`
    : 'Igual que la vivienda',
);

const residenceHint = computed(() => {
  const base = 'Donde vives y presentas la declaración de la renta: fija la escala de IRPF.';
  const note = residenceRegion.value?.irpfNote;
  return note ? `${base} ${note}` : base;
});

const salaryHint = computed(() => {
  const rate = marginalRate.value;
  const regionHint = 'Selecciona la comunidad autónoma para estimar tu tipo marginal de IRPF.';
  if (draft.grossSalary === null) {
    const base = 'Opcional. Déjalo vacío si no tienes salario.';
    return rate === null
      ? `${base} ${regionHint}`
      : `${base} Tipo marginal sin salario: ${formatPercent(rate)}.`;
  }
  if (rate === null) return regionHint;
  return `Tipo marginal estimado sobre la base liquidable aproximada de tu salario: ${formatPercent(rate)}. El alquiler puede hacerte subir de tramo.`;
});
</script>

<template>
  <form class="flex flex-col gap-5" novalidate aria-label="Datos de la inversión" @submit.prevent>
    <FormSection
      id="section-property"
      :index="1"
      title="Vivienda"
      description="Precio de compra y gastos de adquisición"
      icon="home"
      :complete="sectionComplete.property"
    >
      <NumberField
        id="price"
        v-model="draft.price"
        :label="L.price"
        suffix="€"
        placeholder="150.000"
        required
        :error="errors.price"
        @blur="touch('price')"
      />
      <SelectField
        id="region"
        v-model="draft.region"
        :label="L.region"
        placeholder="Selecciona…"
        :options="regionOptions"
        required
        :error="errors.region"
        @blur="touch('region')"
      />
      <NumberField
        id="itpPercent"
        v-model="draft.itpPercent"
        :label="L.itpPercent"
        suffix="%"
        :placeholder="itpPlaceholder"
        :hint="itpHint"
        :error="errors.itpPercent"
        class="sm:col-span-2"
        @blur="touch('itpPercent')"
      />
      <NumberField
        id="notaryFees"
        v-model="draft.notaryFees"
        :label="L.notaryFees"
        suffix="€"
        placeholder="0"
        hint="Escritura de compraventa."
        :error="errors.notaryFees"
        @blur="touch('notaryFees')"
      />
      <NumberField
        id="registryFees"
        v-model="draft.registryFees"
        :label="L.registryFees"
        suffix="€"
        placeholder="0"
        hint="Inscripción en el Registro de la Propiedad."
        :error="errors.registryFees"
        @blur="touch('registryFees')"
      />
      <NumberField
        id="renovation"
        v-model="draft.renovation"
        :label="L.renovation"
        suffix="€"
        placeholder="0"
        :error="errors.renovation"
        @blur="touch('renovation')"
      />
      <NumberField
        id="agencyFee"
        v-model="draft.agencyFee"
        :label="L.agencyFee"
        suffix="€"
        placeholder="0"
        :error="errors.agencyFee"
        @blur="touch('agencyFee')"
      />
    </FormSection>

    <FormSection
      id="section-mortgage-costs"
      :index="2"
      title="Gastos de hipoteca"
      description="Costes de formalizar el préstamo"
      icon="receipt"
      :complete="sectionComplete.mortgageCosts"
    >
      <NumberField
        id="managementFee"
        v-model="draft.managementFee"
        :label="L.managementFee"
        suffix="€"
        placeholder="0"
        :error="errors.managementFee"
        @blur="touch('managementFee')"
      />
      <NumberField
        id="appraisalFee"
        v-model="draft.appraisalFee"
        :label="L.appraisalFee"
        suffix="€"
        placeholder="0"
        :error="errors.appraisalFee"
        @blur="touch('appraisalFee')"
      />
      <div class="flex flex-col gap-4 sm:col-span-2">
        <SwitchField
          id="openingFeePaidByBank"
          v-model="draft.openingFeePaidByBank"
          label="La comisión de apertura la paga el banco"
          description="Actívalo si tu banco no cobra comisión de apertura."
        />
        <Transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="-translate-y-2 opacity-0"
          leave-active-class="transition duration-200 ease-in"
          leave-to-class="-translate-y-2 opacity-0"
        >
          <NumberField
            v-if="!draft.openingFeePaidByBank"
            id="openingFee"
            v-model="draft.openingFee"
            :label="L.openingFee"
            suffix="€"
            placeholder="0"
            :error="errors.openingFee"
            @blur="touch('openingFee')"
          />
        </Transition>
      </div>
    </FormSection>

    <FormSection
      id="section-rental"
      :index="3"
      title="Alquiler"
      description="Ingresos previstos"
      icon="key"
      :complete="sectionComplete.rental"
    >
      <NumberField
        id="monthlyRent"
        v-model="draft.monthlyRent"
        :label="L.monthlyRent"
        suffix="€/mes"
        placeholder="900"
        required
        :hint="annualRent ? `Renta anual: ${formatCurrency(annualRent)}` : undefined"
        :error="errors.monthlyRent"
        @blur="touch('monthlyRent')"
      />
    </FormSection>

    <FormSection
      id="section-expenses"
      :index="4"
      title="Estimación de gastos anuales"
      description="Comunidad, seguros, impuestos y previsiones"
      icon="wallet"
      :complete="sectionComplete.expenses"
    >
      <PeriodAmountField
        id="community"
        v-model="draft.community"
        :label="L.community"
        :error="errors.community"
        @blur="touch('community')"
      />
      <RentShareField
        id="maintenance"
        v-model="draft.maintenance"
        :label="L.maintenance"
        hint="Suele estimarse un 10 % de la renta anual."
        :annual-amount="rentShareAnnual.maintenance"
        :error="errors.maintenance"
        @blur="touch('maintenance')"
      />
      <PeriodAmountField
        id="homeInsurance"
        v-model="draft.homeInsurance"
        :label="L.homeInsurance"
        :error="errors.homeInsurance"
        @blur="touch('homeInsurance')"
      />
      <PeriodAmountField
        id="lifeInsurance"
        v-model="draft.lifeInsurance"
        :label="L.lifeInsurance"
        :error="errors.lifeInsurance"
        @blur="touch('lifeInsurance')"
      />
      <PeriodAmountField
        id="defaultInsurance"
        v-model="draft.defaultInsurance"
        :label="L.defaultInsurance"
        hint="Suele rondar el 5 % de la renta anual."
        :error="errors.defaultInsurance"
        @blur="touch('defaultInsurance')"
      />
      <NumberField
        id="ibi"
        v-model="draft.ibi"
        :label="L.ibi"
        suffix="€/año"
        placeholder="0"
        hint="Te lo indica la propiedad o la agencia."
        :error="errors.ibi"
        @blur="touch('ibi')"
      />
      <NumberField
        id="constructionPercent"
        v-model="draft.constructionPercent"
        :label="L.constructionPercent"
        suffix="%"
        :placeholder="toEditableString(DEFAULT_CONSTRUCTION_PERCENT)"
        :hint="`Valor catastral de la construcción ÷ valor catastral total, según tu recibo del IBI. Se usa para la amortización fiscal; si lo dejas vacío se aplica un ${toEditableString(DEFAULT_CONSTRUCTION_PERCENT)} %.`"
        :error="errors.constructionPercent"
        class="sm:col-span-2"
        @blur="touch('constructionPercent')"
      />
      <RentShareField
        id="vacancy"
        v-model="draft.vacancy"
        :label="L.vacancy"
        hint="Se suele estimar un 5 % de la renta anual."
        :annual-amount="rentShareAnnual.vacancy"
        :error="errors.vacancy"
        class="sm:col-span-2"
        @blur="touch('vacancy')"
      />
    </FormSection>

    <FormSection
      id="section-income"
      :index="5"
      title="Beneficio (antes de impuestos)"
      description="Para estimar el IRPF del alquiler"
      icon="coins"
      :complete="sectionComplete.income"
    >
      <NumberField
        id="grossSalary"
        v-model="draft.grossSalary"
        :label="L.grossSalary"
        suffix="€/año"
        placeholder="35.000"
        :hint="salaryHint"
        :error="errors.grossSalary"
        class="sm:col-span-2"
        @blur="touch('grossSalary')"
      />
      <SelectField
        id="residenceRegion"
        v-model="draft.residenceRegion"
        :label="L.residenceRegion"
        :placeholder="residencePlaceholder"
        placeholder-selectable
        :options="regionOptions"
        :hint="residenceHint"
        :error="errors.residenceRegion"
        class="sm:col-span-2"
        @blur="touch('residenceRegion')"
      />
    </FormSection>

    <FormSection
      id="section-financing"
      :index="6"
      title="Financiación"
      description="Préstamo hipotecario y condiciones"
      icon="bank"
      :complete="sectionComplete.financing"
    >
      <NumberField
        id="financedPercent"
        v-model="draft.financedPercent"
        :label="L.financedPercent"
        suffix="%"
        placeholder="80"
        required
        hint="Sobre el precio de compraventa. 0 % si compras sin hipoteca."
        :error="errors.financedPercent"
        @blur="touch('financedPercent')"
      />
      <NumberField
        v-if="financed"
        id="termYears"
        v-model="draft.termYears"
        :label="L.termYears"
        suffix="años"
        placeholder="30"
        required
        :hint="`Máximo ${MAX_TERM_YEARS} años.`"
        :error="errors.termYears"
        @blur="touch('termYears')"
      />
      <template v-if="financed">
        <div class="flex flex-col gap-1.5 sm:col-span-2">
          <span
            id="rateType-label"
            class="text-sm font-medium text-slate-700 dark:text-slate-200"
            >{{ L.rateType }}</span
          >
          <SegmentedControl
            v-model="draft.rateType"
            name="rateType"
            :label="L.rateType"
            :options="RATE_TYPES"
            size="md"
            class="self-start"
          />
        </div>
        <NumberField
          v-if="draft.rateType === 'fixed'"
          id="fixedRatePercent"
          v-model="draft.fixedRatePercent"
          :label="L.fixedRatePercent"
          suffix="%"
          placeholder="2,5"
          required
          :error="errors.fixedRatePercent"
          @blur="touch('fixedRatePercent')"
        />
        <template v-else>
          <NumberField
            id="spreadPercent"
            v-model="draft.spreadPercent"
            :label="L.spreadPercent"
            suffix="%"
            placeholder="0,99"
            required
            :error="errors.spreadPercent"
            @blur="touch('spreadPercent')"
          />
          <NumberField
            id="euriborPercent"
            v-model="draft.euriborPercent"
            :label="L.euriborPercent"
            suffix="%"
            placeholder="2,2"
            required
            allow-negative
            hint="Valor del Euríbor a 12 meses en la revisión."
            :error="errors.euriborPercent"
            @blur="touch('euriborPercent')"
          />
        </template>
      </template>
    </FormSection>
  </form>
</template>
