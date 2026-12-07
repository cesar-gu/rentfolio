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
  lib/           Contenido, iconos, tema y utilidades del sitio
  pages/         /, /calculadora, /preguntas-frecuentes, 404
tests/           Tests de dominio y de aplicación
```

La lógica está separada de la vista y sigue los principios SOLID: cada bloque de cálculo es una
clase con una única responsabilidad, las fuentes de datos fiscales se inyectan mediante interfaces
y la vista solo consume el composable `useCalculator`. Más detalles en [`AGENTS.md`](AGENTS.md).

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
| Beneficio antes de imp. | renta anual − gastos anuales                                                                 |
| Amortización fiscal     | 3 % × (30 % del precio + 50 % de ITP, notaría, registro y agencia + reforma)                 |
| Impuestos               | máx(0, (beneficio − amortización) × (1 − 50 %)) × tipo marginal IRPF                         |
| Rentabilidad bruta      | renta anual / precio de entrada total                                                        |
| Rentabilidad neta       | beneficio después de impuestos / precio de entrada total                                     |
| Cashflow                | beneficio después de impuestos − capital devuelto en el año 1                                |
| ROCE                    | cashflow / capital propio                                                                    |

El **escenario optimista** suma al beneficio los gastos de mantenimiento y periodos vacantes.
Los supuestos fiscales son configurables en `src/domain/config/taxRules.ts`.

### Datos fiscales

- **ITP** por comunidad autónoma: tipo general de vivienda usada en 2026 (`src/domain/data/regions.ts`).
- **IRPF**: escala general de referencia 2026 (19 %–47 %) (`src/domain/data/irpfBrackets.ts`).

Ambos son aproximaciones (existen tipos reducidos, tramos y escalas autonómicas/forales) y deben
revisarse anualmente.

## Despliegue en GitHub Pages

El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) valida y construye el
sitio en cada PR y lo despliega en cada push a `main`.

1. En el repositorio de GitHub ve a **Settings → Pages**.
2. En **Build and deployment → Source** selecciona **GitHub Actions**.
3. Haz push a `main`.

La URL base se configura en `astro.config.mjs` (`site` y `base: '/rentfolio'`). Si cambias el
nombre del repositorio, actualiza también `base`, `public/robots.txt` y `public/manifest.webmanifest`.

## Licencia y autoría

Hecho por [cesargú](https://cesar-gu.github.io/portfolio/).
