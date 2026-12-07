# Rentfolio

Calculadora web gratuita de **rentabilidad para inversión inmobiliaria en alquiler** en España.
Introduce los datos de la vivienda, los gastos de compra y de hipoteca, la renta, los gastos
anuales, tu salario y la financiación, y obtén al instante:

- Rentabilidad bruta y neta (escenarios prudente y optimista)
- Cashflow anual y mensual
- ROCE (retorno sobre el capital propio)
- Cuota, intereses y gráfico de amortización de la hipoteca (fija o variable)
- Impuestos (IRPF) estimados del alquiler
- Desglose completo de costes, gastos y beneficio

🔗 **Web:** <https://cesar-gu.github.io/rentfolio/>

> ⚠️ Rentfolio es una herramienta orientativa con fines informativos y educativos. **No ofrece
> consejos ni recomendaciones de inversión**, ni asesoramiento fiscal o financiero.

## Características

- Sitio estático (SSG) con Astro; solo la calculadora se hidrata como isla Vue.
- Resultados en tiempo real, barra de progreso de campos obligatorios y validación accesible.
- Importes al mes o al año, gastos como % de la renta o en €, ITP autocompletado por comunidad.
- Guardado automático en `localStorage` y enlace para compartir el cálculo (datos en la URL).
- Modo claro/oscuro, animaciones suaves (respetando `prefers-reduced-motion`) y diseño responsive.
- SEO: metadatos únicos, Open Graph/Twitter, canonical, sitemap, robots, JSON-LD (`WebSite`,
  `WebApplication`, `FAQPage`, `BreadcrumbList`).
- Privacidad: todo se calcula en el navegador.
- PWA instalable en Android, iOS/iPadOS y escritorio, con funcionamiento sin conexión (ver
  [PWA](#pwa)).

## Stack

| Herramienta      | Versión |
| ---------------- | ------- |
| Node (`.nvmrc`)  | 26 LTS  |
| Astro            | 7       |
| Vue              | 3.5     |
| Tailwind CSS     | 4       |
| TypeScript       | 6.0     |
| Vitest           | 5       |
| ESLint, Prettier | 10, 3   |

## Puesta en marcha

```bash
nvm use          # usa la versión de Node de .nvmrc (ejecútalo siempre antes de npm)
npm ci
npm run dev      # http://localhost:4321/rentfolio/
```

> El proyecto incluye un `.npmrc` que fuerza el registro público de npm.

### Scripts

| Script                                    | Descripción                         |
| ----------------------------------------- | ----------------------------------- |
| `npm run dev`                             | Servidor de desarrollo              |
| `npm run build`                           | Genera el sitio estático en `dist/` |
| `npm run preview`                         | Sirve `dist/` localmente            |
| `npm test` / `npm run test:watch`         | Tests unitarios (Vitest)            |
| `npm run lint` / `npm run lint:fix`       | ESLint                              |
| `npm run format` / `npm run format:check` | Prettier                            |
| `npm run check`                           | Tipos (`astro check` + `vue-tsc`)   |
| `npm run validate`                        | lint + formato + tipos + tests      |

## Arquitectura

```
src/
  domain/        Lógica pura: tipos, calculadoras, datos fiscales, validación
  application/   Composable useCalculator, persistencia (localStorage/URL), formateadores
  components/    Vista (Vue: formulario y resultados · Astro: cabecera, pie, SEO…)
  layouts/       Layout base
  integrations/  Integraciones de Astro: service worker y pantallas de arranque de iOS
  lib/           Contenido, iconos, tema, utilidades del sitio y lógica PWA (lib/pwa)
  pages/         /, /calculadora, /preguntas-frecuentes, /offline, 404 y manifest
  service-worker/ Plantilla del service worker
tests/           Tests de dominio, de aplicación y de lib
```

La lógica está separada de la vista y sigue los principios SOLID: cada bloque de cálculo es una
clase con una única responsabilidad, las fuentes de datos fiscales se inyectan mediante interfaces
y la vista solo consume el composable `useCalculator`. Más detalles en [`AGENTS.md`](AGENTS.md).

## PWA

- **Manifest** generado en `src/pages/manifest.webmanifest.ts` (usa `withBase`, así que sigue a
  `base`). Iconos `any` y `maskable` (Android) y `apple-touch-icon` opaco (iOS).
- **Service worker** (`src/service-worker/sw.js`): la integración `src/integrations/serviceWorker.ts`
  lo escribe en `dist/sw.js` tras el build con la lista de ficheros a precachear y una versión
  derivada de su contenido. Páginas: red primero (timeout 4 s) con caché y página `/offline` de
  respaldo; assets con hash: caché primero. No se registra en `npm run dev` (usa
  `npm run build && npm run preview` para probarlo).
- **Actualizaciones**: la nueva versión espera hasta que el usuario pulsa «Actualizar» en el aviso.
- **Instalación**: en Chromium (Android/escritorio) se muestra un aviso propio con
  `beforeinstallprompt`; en iOS/iPadOS, que no tiene API de instalación, se explica
  «Compartir → Añadir a pantalla de inicio». Si se descarta no vuelve a aparecer en 30 días.
- **iOS**: `viewport-fit=cover` con márgenes `env(safe-area-inset-*)`, metas
  `apple-mobile-web-app-*` y `format-detection` para que los importes no se conviertan en enlaces.
- **Pantallas de arranque de iOS** (`apple-touch-startup-image`): la integración
  `src/integrations/appleSplashScreens.ts` las genera con `sharp` en `dist/splash/` (no están en el
  repo) para cada iPhone/iPad de `src/lib/pwa/splash.ts`, en vertical y horizontal y en modo claro
  y oscuro. Cuando Apple saque pantallas nuevas, añade el dispositivo a `APPLE_DEVICES`. iOS solo
  las lee al instalar: tras cambiarlas hay que reinstalar la app para verlas.
- Los iconos se generan desde `assets-src/` con `rsvg-convert`, p. ej.
  `rsvg-convert -w 512 -h 512 assets-src/icon-maskable.svg -o public/icon-maskable-512.png`.

## Modelo de cálculo

Basado en una hoja de cálculo de referencia; los tests reproducen su caso de ejemplo.

| Concepto                | Fórmula                                                                                      |
| ----------------------- | -------------------------------------------------------------------------------------------- |
| ITP                     | precio × tipo ITP de la comunidad (editable)                                                 |
| Total vivienda          | precio + ITP + notaría + registro + reforma + agencia                                        |
| Gastos hipoteca         | gestoría + tasación + comisión de apertura (0 si la paga el banco)                           |
| Precio de entrada total | total vivienda + gastos hipoteca                                                             |
| Préstamo                | precio × % de financiación                                                                   |
| Capital propio          | precio de entrada total − préstamo                                                           |
| Cuota                   | sistema francés, tipo fijo o diferencial + Euríbor                                           |
| Gastos anuales          | comunidad + mantenimiento + seguros (hogar, vida, impago) + IBI + intereses año 1 + vacantes |
| Beneficio operativo     | renta anual − gastos anuales sin intereses ni seguro de vida (sin hipoteca ni impuestos)     |
| Beneficio antes de imp. | renta anual − gastos anuales                                                                 |
| % construcción          | valor catastral de la construcción / valor catastral total (recibo del IBI); 30 % si vacío   |
| Amortización fiscal     | 3 % × % construcción × (precio + ITP + notaría + registro + agencia) + 3 % × reforma         |
| Gastos hipoteca deduc.  | (gestoría + tasación + comisión de apertura) / plazo en años                                 |
| Rendimiento neto        | beneficio − amortización − gastos hipoteca deducibles (+ exceso no deducible, ver abajo)     |
| Rendimiento tributable  | rendimiento neto × (1 − 50 %) si es positivo; si es negativo, resta de la base general       |
| Base liquidable salario | bruto − Seg. Social (6,5 %, con base máxima) − 2.000 € − reducción art. 20 LIRPF             |
| Impuestos               | cuota(base salario + rendimiento tributable) − cuota(base salario)                           |
| Rentabilidad bruta      | renta anual / precio de entrada total                                                        |
| Rentabilidad neta       | beneficio operativo / total vivienda (sin gastos de hipoteca: sin financiación)              |
| Cashflow                | beneficio después de impuestos − capital devuelto en el año 1                                |
| ROCE                    | cashflow / capital propio                                                                    |

El **escenario optimista** suma al beneficio los gastos de mantenimiento y periodos vacantes y
recalcula el IRPF con ese beneficio. Los supuestos fiscales son configurables en
`src/domain/config/taxRules.ts` y `src/domain/config/workIncomeRules.ts`.

El IRPF usa las reglas de la **comunidad de residencia** (por defecto, la del inmueble):

- **Régimen común**: intereses, gastos de financiación y reparaciones no pueden superar la renta
  cobrada (art. 23.1.a.1º LIRPF; el exceso no se arrastra a años siguientes en el modelo). La
  reducción del 50 % solo se aplica al rendimiento positivo (contratos firmados entre el 26/05/2023
  y el 01/12/2026; el RDL 29/2026 fija otros porcentajes para contratos nuevos). El límite de
  6.500 € de otras rentas de la reducción por trabajo se mide antes de esa reducción.
- **País Vasco**: el alquiler de vivienda tributa en la base del ahorro, con una bonificación del
  30 % sobre la renta y solo intereses, gastos de financiación y seguro de impago (máx. 300 €)
  como gastos; sin amortización ni pérdidas. Salario: bruto − Seg. Social − bonificación del
  art. 23.
- **Navarra**: base general sin reducción y sin pérdidas; salario: bruto − Seg. Social. No se
  descuenta la amortización porque su porcentaje en el reglamento foral no se ha podido verificar.
- **Ceuta y Melilla**: deducción del 60 % de la cuota.

### Datos fiscales

- **ITP** por comunidad autónoma: tipo general de vivienda usada en 2026 (`src/domain/data/regions.ts`).
- **IRPF**: escala estatal y autonómica de cada comunidad en 2026, escalas forales de Navarra y
  País Vasco (común a Bizkaia, Gipuzkoa y Álava) y deducción del 60 % de Ceuta y Melilla
  (`src/domain/data/irpfBrackets.ts`).
- **Reglas forales** del alquiler y del trabajo (`src/domain/data/foralIrpf.ts`).
- **Rendimientos del trabajo**: cotización a la Seguridad Social, base máxima, otros gastos y
  reducción del art. 20 LIRPF en 2026 (`src/domain/config/workIncomeRules.ts`).

Ambos son aproximaciones (existen tipos reducidos, tramos y escalas autonómicas/forales) y deben
revisarse anualmente.

## Despliegue en GitHub Pages

El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) valida y construye el
sitio en cada PR y lo despliega en cada push a `main`.

1. En el repositorio de GitHub ve a **Settings → Pages**.
2. En **Build and deployment → Source** selecciona **GitHub Actions**.
3. Haz push a `main`.

La URL base se configura en `astro.config.mjs` (`site` y `base: '/rentfolio'`). Si cambias el
nombre del repositorio, actualiza también `base` y `public/robots.txt` (el manifest y el service worker
se adaptan solos).

## Licencia y autoría

Hecho por [cesargú](https://cesar-gu.github.io/portfolio/).
