import {
  financingFields,
  hasFinancing,
  isFilled,
  type CalculatorDraft,
  type DraftField,
  type ValidationErrors,
} from './draft';

/** Calculator form sections, in order. */
export const FORM_SECTIONS = [
  'property',
  'mortgageCosts',
  'rental',
  'expenses',
  'income',
  'financing',
] as const;

export type FormSectionId = (typeof FORM_SECTIONS)[number];

/**
 * Fields that must be filled and error-free for a section to be complete.
 * Mortgage costs only count when there is financing.
 */
const SECTION_COMPLETION_FIELDS: Record<FormSectionId, (draft: CalculatorDraft) => DraftField[]> = {
  property: () => ['price', 'region'],
  mortgageCosts: (draft) => (hasFinancing(draft) ? ['managementFee', 'appraisalFee'] : []),
  rental: () => ['monthlyRent'],
  expenses: () => ['community', 'homeInsurance', 'ibi'],
  // The salary is optional: without it the lowest IRPF bracket applies.
  income: () => [],
  financing: (draft) => ['financedPercent', ...financingFields(draft)],
};

export function isSectionComplete(
  section: FormSectionId,
  draft: CalculatorDraft,
  errors: ValidationErrors,
): boolean {
  return SECTION_COMPLETION_FIELDS[section](draft).every(
    (field) => isFilled(draft, field) && errors[field] === undefined,
  );
}

/** Completion status of every section. */
export function sectionsCompletion(
  draft: CalculatorDraft,
  errors: ValidationErrors,
): Record<FormSectionId, boolean> {
  return Object.fromEntries(
    FORM_SECTIONS.map((section) => [section, isSectionComplete(section, draft, errors)]),
  ) as Record<FormSectionId, boolean>;
}
