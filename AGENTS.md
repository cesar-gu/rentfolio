# AGENTS.md

Guía para agentes de IA (y personas) que trabajen en este repositorio.

## Proyecto

**Rentfolio** es una web estática (SSG) que calcula métricas de rentabilidad de una inversión
inmobiliaria en alquiler en España: rentabilidad bruta y neta, cashflow, ROCE, hipoteca e IRPF
estimado. Reproduce la lógica de una hoja de cálculo de referencia (ver `README.md`, sección
«Modelo de cálculo»). Se despliega en GitHub Pages en `https://cesar-gu.github.io/rentfolio/`.

## Stack

- Astro 7 (salida estática) + islas Vue 3.5 (solo la calculadora es interactiva).
- Tailwind CSS 4 vía `@tailwindcss/vite`. Tokens de tema en `src/styles/global.css` (`@theme`).
- TypeScript estricto (TypeScript 6.0: TS 7 aún no es compatible con `typescript-eslint` ni
  `@astrojs/check`).
- Vitest + jsdom para tests. ESLint 10 (flat config) + Prettier.

## Reglas de entorno

- **Ejecuta siempre `nvm use` antes de cualquier comando de Node/npm** (la versión está en `.nvmrc`).
- El `.npmrc` del proyecto fuerza el registro público de npm; no lo elimines.
- Comandos: `npm run dev`, `npm run build`, `npm run preview`, `npm test`, `npm run lint`,
  `npm run format`, `npm run check` y `npm run validate` (todo lo anterior salvo build).
- Antes de dar un trabajo por terminado: `nvm use && npm run validate && npm run build`.

## Arquitectura

```
src/
  domain/        Lógica de negocio pura (sin Vue/Astro/DOM). Calculadoras, tipos, datos fiscales.
  application/   Casos de uso para la UI: composable useCalculator, persistencia, formateadores.
  components/    Vista: form/ (campos), calculator/ (isla), ui/ (genéricos), astro/ (estáticos).
  layouts/       BaseLayout con SEO, JSON-LD, cabecera, pie y ClientRouter.
  integrations/  Integraciones de Astro que generan tras el build dist/sw.js y dist/splash/.
  lib/           Contenido del sitio, iconos, tema, helper withBase() y lógica PWA pura (lib/pwa).
  pages/         index, calculadora, preguntas-frecuentes, offline, 404 y manifest.webmanifest.
  service-worker/ Plantilla del service worker (JS plano; los placeholders los rellena el build).
tests/           Tests unitarios (domain/ y application/).
```

Principios (SOLID):

- **La lógica nunca va en componentes.** Cualquier fórmula va en `src/domain`, con test.
- Una calculadora por responsabilidad (`src/domain/calculators/*`), orquestadas por
  `RentabilityService`. Las dependencias (ITP, IRPF, reglas fiscales) se inyectan mediante
  interfaces (`ItpRateProvider`, `IrpfRegimeProvider`, `TaxRules`); `createRentabilityService()` es
  el composition root.
- El IRPF depende de la **comunidad de residencia** (no de la del inmueble) y cada régimen
  implementa `IrpfRegime` (`src/domain/calculators/irpf/`): común (`CommonIrpfRegime`, con
  `WorkIncomeRules`), País Vasco (`BasqueIrpfRegime`) y Navarra (`NavarreIrpfRegime`).
  `RegionalIrpfRegimeProvider` elige el régimen; la UI comparte la misma instancia con el servicio.
- El dominio trabaja con **fracciones** (0.1 = 10 %); el borrador del formulario
  (`CalculatorDraft`) usa **unidades humanas** (10 = 10 %) y `validateDraft()` hace la conversión.
- La persistencia se abstrae con `DraftRepository` (localStorage y URL). Los datos de origen
  externo se sanean siempre con `sanitizeDraft()`.
- Los componentes de la calculadora obtienen el estado con `useCalculatorContext()` (provide/inject).

## PWA

- La web es una PWA instalable (Android, iOS, escritorio) y funciona sin conexión. Detalles en
  `README.md` (sección «PWA»).
- No añadas ficheros a `public/` que deban funcionar offline sin comprobar que `shouldPrecache()`
  (`src/lib/pwa/precache.ts`) los incluye.
- Las pantallas de arranque de iOS se generan en el build desde `APPLE_DEVICES`
  (`src/lib/pwa/splash.ts`); revisa la lista (fecha y fuente en su comentario) cuando salgan
  iPhone/iPad con pantallas nuevas.
- Los elementos `fixed` pegados al borde inferior deben sumar `env(safe-area-inset-bottom)`.
- El service worker solo se registra en producción: pruébalo con `npm run build && npm run preview`.

## Datos fiscales

- `src/domain/data/regions.ts` (ITP por CCAA), `src/domain/data/irpfBrackets.ts` (escalas IRPF
  estatal, autonómicas y forales), `src/domain/data/foralIrpf.ts` (reglas forales del alquiler y
  del trabajo) y `src/domain/config/workIncomeRules.ts` (Seguridad Social y reducción por
  rendimientos del trabajo) deben llevar **fecha de revisión y fuente** en su comentario.
  Actualízalos anualmente.
- No inventes tipos impositivos: si no puedes verificarlo, no lo añadas.
- Los tests del caso de referencia del Excel inyectan sus propios tipos para no depender de las
  tablas actualizadas.

## Convenciones

- Interfaz en **español** (es-ES). Todo lo demás en **inglés**: código, identificadores,
  nombres de ficheros, comentarios, JSDoc, descripciones de tests (`describe`/`it`) y mensajes de
  error internos. Solo los textos que ve el usuario (etiquetas, avisos, validaciones) van en español.
- Rutas internas siempre con `withBase()` (el sitio vive bajo `/rentfolio`).
- Accesibilidad: etiquetas asociadas, `aria-*` en errores y controles, foco visible y respeto de
  `prefers-reduced-motion`. Verifica que no haya scroll horizontal a 375 px.
- SEO: cada página define `title` y `description` únicos; usa `structuredData` y `breadcrumbs`
  de `BaseLayout` para JSON-LD.
- Siempre visible el aviso de que **no se ofrecen consejos ni recomendaciones de inversión**.
- Formato con Prettier (incluye orden de clases de Tailwind). No desactives reglas de ESLint sin
  justificarlo.
