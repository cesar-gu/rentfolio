import { computed, reactive, toRaw, watch } from 'vue';
import {
  BracketIrpfProvider,
  completion,
  createDefaultDraft,
  createRentabilityService,
  draftAnnualRent,
  draftRentShareAnnual,
  findRegion,
  hasFinancing,
  isFilled,
  requiredFields,
  sectionsCompletion,
  validateDraft,
  type CalculatorDraft,
  type DraftField,
} from '@/domain';
import type { DraftRepository } from '../state/DraftRepository';

export interface UseCalculatorOptions {
  /** Repositories to restore the state from, in priority order. */
  sources?: DraftRepository[];
  /** Repository where changes are persisted automatically. */
  persistence?: DraftRepository;
  persistDelayMs?: number;
}

/**
 * Calculator state and presentation logic.
 * The view only consumes this composable; the calculation lives in the domain.
 */
export function useCalculator(options: UseCalculatorOptions = {}) {
  // A single IRPF provider shared with the service: the marginal rate shown next to the
  // salary and the one used in the calculation cannot diverge.
  const irpfProvider = new BracketIrpfProvider();
  const service = createRentabilityService({ irpfProvider });

  const draft = reactive<CalculatorDraft>(createDefaultDraft());
  const touched = reactive(new Set<DraftField>());

  const validation = computed(() => validateDraft(draft));
  const result = computed(() =>
    validation.value.valid ? service.calculate(validation.value.input) : null,
  );
  const progress = computed(() => completion(draft));
  const pendingRequired = computed(() =>
    requiredFields(draft).filter((field) => !isFilled(draft, field)),
  );
  /** Filled fields with invalid values: they block the calculation even if nothing is missing. */
  const invalidFields = computed(() =>
    (Object.keys(validation.value.errors) as DraftField[]).filter((field) =>
      isFilled(draft, field),
    ),
  );

  /** Visible errors: only for fields the user has already interacted with. */
  const visibleErrors = computed(() => {
    const errors: Partial<Record<DraftField, string>> = {};
    for (const [field, message] of Object.entries(validation.value.errors) as [
      DraftField,
      string,
    ][]) {
      if (touched.has(field)) errors[field] = message;
    }
    return errors;
  });

  const selectedRegion = computed(() => findRegion(draft.region));
  const financed = computed(() => hasFinancing(draft));
  const annualRent = computed(() => draftAnnualRent(draft));
  const rentShareAnnual = computed(() => ({
    maintenance: draftRentShareAnnual(draft.maintenance, annualRent.value),
    vacancy: draftRentShareAnnual(draft.vacancy, annualRent.value),
  }));
  const sectionComplete = computed(() => sectionsCompletion(draft, validation.value.errors));

  // An empty salary means no salary income: the lowest bracket applies.
  const marginalRate = computed(() => irpfProvider.getMarginalRate(draft.grossSalary ?? 0));

  function touch(field: DraftField): void {
    touched.add(field);
  }

  function replaceDraft(next: CalculatorDraft): void {
    Object.assign(draft, structuredClone(toRaw(next)));
  }

  function restore(): void {
    for (const source of options.sources ?? []) {
      const loaded = source.load();
      if (loaded) {
        replaceDraft(loaded);
        (Object.keys(draft) as DraftField[]).forEach((field) => {
          if (draft[field] !== null) touched.add(field);
        });
        return;
      }
    }
  }

  function reset(): void {
    replaceDraft(createDefaultDraft());
    touched.clear();
    options.sources?.forEach((source) => source.clear());
    options.persistence?.clear();
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  watch(
    draft,
    (value) => {
      if (!options.persistence) return;
      clearTimeout(timer);
      timer = setTimeout(
        () => options.persistence?.save(snapshot(value)),
        options.persistDelayMs ?? 300,
      );
    },
    { deep: true },
  );

  /** Plain copy (without reactive proxies) of the current draft. */
  function snapshot(value: CalculatorDraft = draft): CalculatorDraft {
    return structuredClone(toRaw(value));
  }

  return {
    draft,
    snapshot,
    result,
    progress,
    pendingRequired,
    invalidFields,
    visibleErrors,
    selectedRegion,
    financed,
    annualRent,
    rentShareAnnual,
    sectionComplete,
    marginalRate,
    touch,
    restore,
    reset,
  };
}

export type CalculatorState = ReturnType<typeof useCalculator>;
