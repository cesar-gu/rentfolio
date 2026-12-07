import { inject, type InjectionKey } from 'vue';
import type { CalculatorState } from '@/application/composables/useCalculator';

export const CALCULATOR_KEY: InjectionKey<CalculatorState> = Symbol('calculator');

/** Access to the calculator state provided by `CalculatorApp`. */
export function useCalculatorContext(): CalculatorState {
  const state = inject(CALCULATOR_KEY);
  if (!state) throw new Error('useCalculatorContext must be used inside CalculatorApp');
  return state;
}
