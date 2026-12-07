import { resolveRentShare } from './calculators/AnnualExpensesCalculator';
import { DEFAULT_TAX_RULES } from './config/taxRules';
import { isRegionId } from './data/regions';
import type {
  Period,
  RateType,
  RegionId,
  RentabilityInput,
  RentShareAmount,
  RentShareMode,
} from './types';

/**
 * Form draft exactly as entered by the user:
 * optional numbers (`null` = empty) and percentages in human units (10 = 10 %).
 */
export interface CalculatorDraft {
  price: number | null;
  region: RegionId | null;
  itpPercent: number | null;
  notaryFees: number | null;
  registryFees: number | null;
  renovation: number | null;
  agencyFee: number | null;

  managementFee: number | null;
  appraisalFee: number | null;
  openingFeePaidByBank: boolean;
  openingFee: number | null;

  monthlyRent: number | null;

  community: DraftPeriodic;
  maintenance: DraftRentShare;
  homeInsurance: DraftPeriodic;
  lifeInsurance: DraftPeriodic;
  defaultInsurance: DraftPeriodic;
  ibi: number | null;
  /** Building share of the cadastral value (IBI receipt), in %. Empty = default share. */
  constructionPercent: number | null;
  vacancy: DraftRentShare;

  grossSalary: number | null;
  /** Autonomous community of tax residence. Empty = the region of the property. */
  residenceRegion: RegionId | null;

  financedPercent: number | null;
  termYears: number | null;
  rateType: RateType;
  fixedRatePercent: number | null;
  spreadPercent: number | null;
  euriborPercent: number | null;
}

export interface DraftPeriodic {
  amount: number | null;
  period: Period;
}

export interface DraftRentShare {
  mode: RentShareMode;
  value: number | null;
}

export type DraftField = keyof CalculatorDraft;

/** Plain numeric fields of the draft. */
export const NUMERIC_FIELDS = [
  'price',
  'itpPercent',
  'notaryFees',
  'registryFees',
  'renovation',
  'agencyFee',
  'managementFee',
  'appraisalFee',
  'openingFee',
  'monthlyRent',
  'ibi',
  'constructionPercent',
  'grossSalary',
  'financedPercent',
  'termYears',
  'fixedRatePercent',
  'spreadPercent',
  'euriborPercent',
] as const satisfies readonly DraftField[];

/** Amounts that can be entered per month or per year. */
export const PERIODIC_FIELDS = [
  'community',
  'homeInsurance',
  'lifeInsurance',
  'defaultInsurance',
] as const satisfies readonly DraftField[];

/** Expenses that can be expressed as a % of the rent or in €/year. */
export const RENT_SHARE_FIELDS = [
  'maintenance',
  'vacancy',
] as const satisfies readonly DraftField[];

export const MAX_TERM_YEARS = 40;

export function createDefaultDraft(): CalculatorDraft {
  return {
    price: null,
    region: null,
    itpPercent: null,
    notaryFees: null,
    registryFees: null,
    renovation: null,
    agencyFee: null,
    managementFee: null,
    appraisalFee: null,
    openingFeePaidByBank: false,
    openingFee: null,
    monthlyRent: null,
    community: { amount: null, period: 'monthly' },
    maintenance: { mode: 'percent', value: 10 },
    homeInsurance: { amount: null, period: 'yearly' },
    lifeInsurance: { amount: null, period: 'yearly' },
    defaultInsurance: { amount: null, period: 'yearly' },
    ibi: null,
    constructionPercent: null,
    vacancy: { mode: 'percent', value: 5 },
    grossSalary: null,
    residenceRegion: null,
    financedPercent: 80,
    termYears: 30,
    rateType: 'fixed',
    fixedRatePercent: null,
    spreadPercent: null,
    euriborPercent: null,
  };
}

/** Building share used when the IBI receipt one is not provided, in form units (%). */
export const DEFAULT_CONSTRUCTION_PERCENT = DEFAULT_TAX_RULES.defaultConstructionShare * 100;

/** Autonomous community whose IRPF rules apply: the residence one, or the property one. */
export function draftResidenceRegion(draft: CalculatorDraft): RegionId | null {
  return draft.residenceRegion ?? draft.region;
}

export type ValidationErrors = Partial<Record<DraftField, string>>;

export type ValidationResult =
  | { valid: true; input: RentabilityInput; errors: ValidationErrors }
  | { valid: false; errors: ValidationErrors };

/** Whether the purchase is financed with a mortgage. */
export function hasFinancing(draft: CalculatorDraft): boolean {
  return (draft.financedPercent ?? 0) > 0;
}

/** Mortgage terms required for the rate type (empty when there is no financing). */
export function financingFields(draft: CalculatorDraft): DraftField[] {
  if (!hasFinancing(draft)) return [];
  const rateFields: DraftField[] =
    draft.rateType === 'fixed' ? ['fixedRatePercent'] : ['spreadPercent', 'euriborPercent'];
  return ['termYears', ...rateFields];
}

/** Fields required to calculate. They depend on the mortgage type. */
export function requiredFields(draft: CalculatorDraft): DraftField[] {
  return ['price', 'region', 'monthlyRent', 'financedPercent', ...financingFields(draft)];
}

/** Annual rent of the draft, or `null` if the monthly rent has not been entered yet. */
export function draftAnnualRent(draft: CalculatorDraft): number | null {
  return draft.monthlyRent === null ? null : draft.monthlyRent * 12;
}

/** Converts a draft expense (human percentage or €) into the domain unit. */
export function toRentShareAmount({ mode, value }: DraftRentShare): RentShareAmount {
  return { mode, value: mode === 'percent' ? pct(value) : num(value) };
}

/** Estimated annual amount of a %rent/€ expense, or `null` when data is missing. */
export function draftRentShareAnnual(
  share: DraftRentShare,
  annualRent: number | null,
): number | null {
  if (share.value === null || annualRent === null) return null;
  return resolveRentShare(toRentShareAmount(share), annualRent);
}

export function isFilled(draft: CalculatorDraft, field: DraftField): boolean {
  const value = draft[field];
  if (value === null || value === undefined) return false;
  if (typeof value === 'object' && 'amount' in value) return value.amount !== null;
  if (typeof value === 'object' && 'value' in value) return value.value !== null;
  return true;
}

/** Fraction (0..1) of required fields that are filled. */
export function completion(draft: CalculatorDraft): number {
  const fields = requiredFields(draft);
  const filled = fields.filter((field) => isFilled(draft, field)).length;
  return fields.length === 0 ? 1 : filled / fields.length;
}

const REQUIRED_MESSAGE = 'Este campo es obligatorio';

/** Validates the draft and, if valid, maps it to the domain input. */
export function validateDraft(draft: CalculatorDraft): ValidationResult {
  const errors: ValidationErrors = {};

  for (const field of requiredFields(draft)) {
    if (!isFilled(draft, field)) errors[field] = REQUIRED_MESSAGE;
  }

  const signedFields: readonly DraftField[] = ['euriborPercent'];
  for (const field of NUMERIC_FIELDS) {
    const value = draft[field];
    if (!signedFields.includes(field) && value !== null && value < 0)
      errors[field] = 'No puede ser negativo';
  }

  for (const field of PERIODIC_FIELDS) {
    if ((draft[field].amount ?? 0) < 0) errors[field] = 'No puede ser negativo';
  }
  for (const field of RENT_SHARE_FIELDS) {
    const { mode, value } = draft[field];
    if ((value ?? 0) < 0) errors[field] = 'No puede ser negativo';
    else if (mode === 'percent' && (value ?? 0) > 100) errors[field] = 'Debe estar entre 0 y 100 %';
  }

  if (draft.price !== null && draft.price <= 0) errors.price = 'Introduce un precio mayor que 0';
  if (draft.monthlyRent !== null && draft.monthlyRent <= 0)
    errors.monthlyRent = 'Introduce una renta mayor que 0';
  if (draft.itpPercent !== null && draft.itpPercent > 100)
    errors.itpPercent = 'Debe estar entre 0 y 100 %';
  if (
    draft.constructionPercent !== null &&
    (draft.constructionPercent <= 0 || draft.constructionPercent > 100)
  )
    errors.constructionPercent = 'Debe ser mayor que 0 y como máximo 100 %';
  if (draft.region !== null && !isRegionId(draft.region))
    errors.region = 'Selecciona una comunidad autónoma válida';
  if (draft.residenceRegion !== null && !isRegionId(draft.residenceRegion))
    errors.residenceRegion = 'Selecciona una comunidad autónoma válida';
  if (draft.financedPercent !== null && (draft.financedPercent < 0 || draft.financedPercent > 100))
    errors.financedPercent = 'Debe estar entre 0 y 100 %';
  if (
    draft.termYears !== null &&
    (draft.termYears < 1 || draft.termYears > MAX_TERM_YEARS || !Number.isInteger(draft.termYears))
  )
    errors.termYears = `Introduce un plazo entero entre 1 y ${MAX_TERM_YEARS} años`;
  if (draft.euriborPercent !== null && Math.abs(draft.euriborPercent) > 20)
    errors.euriborPercent = 'Introduce un Euríbor realista (entre -20 % y 20 %)';

  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return { valid: true, input: toInput(draft), errors };
}

function pct(value: number | null): number {
  return (value ?? 0) / 100;
}

function num(value: number | null): number {
  return value ?? 0;
}

function toInput(draft: CalculatorDraft): RentabilityInput {
  const periodic = ({ amount, period }: DraftPeriodic) => ({ amount: num(amount), period });

  return {
    property: {
      price: num(draft.price),
      region: draft.region as RegionId,
      itpRateOverride: draft.itpPercent === null ? null : pct(draft.itpPercent),
      notaryFees: num(draft.notaryFees),
      registryFees: num(draft.registryFees),
      renovation: num(draft.renovation),
      agencyFee: num(draft.agencyFee),
      constructionShare: draft.constructionPercent === null ? null : pct(draft.constructionPercent),
    },
    mortgageCosts: {
      managementFee: num(draft.managementFee),
      appraisalFee: num(draft.appraisalFee),
      openingFeePaidByBank: draft.openingFeePaidByBank,
      openingFee: num(draft.openingFee),
    },
    rental: { monthlyRent: num(draft.monthlyRent) },
    expenses: {
      community: periodic(draft.community),
      maintenance: toRentShareAmount(draft.maintenance),
      homeInsurance: periodic(draft.homeInsurance),
      lifeInsurance: periodic(draft.lifeInsurance),
      defaultInsurance: periodic(draft.defaultInsurance),
      ibi: num(draft.ibi),
      vacancy: toRentShareAmount(draft.vacancy),
    },
    income: {
      grossAnnualSalary: num(draft.grossSalary),
      residenceRegion: draftResidenceRegion(draft) as RegionId,
    },
    financing: {
      financedShare: pct(draft.financedPercent),
      termYears: num(draft.termYears),
      rateType: draft.rateType,
      fixedRate: pct(draft.fixedRatePercent),
      spread: pct(draft.spreadPercent),
      euribor: pct(draft.euriborPercent),
    },
  };
}
