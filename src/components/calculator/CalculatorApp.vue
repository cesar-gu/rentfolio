<script setup lang="ts">
import { onMounted, provide, ref } from 'vue';
import { useCalculator } from '@/application/composables/useCalculator';
import {
  LocalStorageDraftRepository,
  UrlDraftRepository,
} from '@/application/state/DraftRepository';
import Spinner from '../ui/Spinner.vue';
import Toast from '../ui/Toast.vue';
import BreakdownPanel from './BreakdownPanel.vue';
import InputsPanel from './InputsPanel.vue';
import MobileSummaryBar from './MobileSummaryBar.vue';
import ResultsPanel from './ResultsPanel.vue';
import { CALCULATOR_KEY } from './context';

/**
 * Calculator Vue island (composition root of the view).
 * Creates the browser repositories and shares the state with child components.
 */
const ready = ref(false);
const toast = ref<string | null>(null);

const urlRepository =
  typeof window === 'undefined' ? null : new UrlDraftRepository(window.location, window.history);
const localRepository = new LocalStorageDraftRepository(
  typeof window === 'undefined' ? null : window.localStorage,
);

const calculator = useCalculator({
  sources: urlRepository ? [urlRepository, localRepository] : [localRepository],
  persistence: localRepository,
});
provide(CALCULATOR_KEY, calculator);

onMounted(() => {
  calculator.restore();
  // Once restored, remove the URL parameter so the shared state does not get "frozen".
  urlRepository?.clear();
  ready.value = true;
});

let toastTimer: ReturnType<typeof setTimeout> | undefined;
function notify(message: string): void {
  toast.value = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.value = null), 2800);
}

async function share(): Promise<void> {
  if (!urlRepository) return;
  const url = urlRepository.buildUrl(calculator.snapshot());
  try {
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title: 'Mi cálculo de rentabilidad · Rentfolio', url });
      return;
    }
    await navigator.clipboard.writeText(url);
    notify('Enlace copiado al portapapeles');
  } catch (error) {
    if ((error as DOMException).name === 'AbortError') return;
    window.prompt('Copia este enlace para compartir tu cálculo:', url);
  }
}

function reset(): void {
  calculator.reset();
  notify('Formulario reiniciado');
  document.getElementById('price')?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
</script>

<template>
  <Spinner v-if="!ready" label="Preparando la calculadora…" />
  <div v-else class="animate-fade-in">
    <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
      <div class="min-w-0 lg:col-span-7">
        <InputsPanel />
      </div>
      <div class="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
        <ResultsPanel @share="share" @reset="reset" />
      </div>
    </div>
    <div class="mt-12">
      <BreakdownPanel />
    </div>
    <MobileSummaryBar />
    <Toast :message="toast" />
  </div>
</template>
