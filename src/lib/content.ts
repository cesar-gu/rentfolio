import type { IconName } from './icons';

export interface Feature {
  icon: IconName;
  title: string;
  description: string;
}

export const BENEFITS: Feature[] = [
  {
    icon: 'zap',
    title: 'Resultados al instante',
    description:
      'Las métricas se recalculan en tiempo real mientras escribes. Sin registros, sin esperas y sin hojas de cálculo.',
  },
  {
    icon: 'map',
    title: 'Adaptada a España',
    description:
      'ITP por comunidad autónoma, hipoteca fija o variable y una estimación del IRPF del alquiler según tu salario.',
  },
  {
    icon: 'lock',
    title: 'Privacidad total',
    description:
      'Todo se calcula en tu navegador. Tus datos no se envían a ningún servidor; solo se guardan en tu dispositivo.',
  },
];

export const METRICS: Feature[] = [
  {
    icon: 'percent',
    title: 'Rentabilidad bruta',
    description:
      'Relación entre la renta anual y la inversión total, incluidos impuestos y gastos de compra.',
  },
  {
    icon: 'trending',
    title: 'Rentabilidad neta',
    description:
      'Lo que realmente rinde la inversión tras descontar gastos anuales, intereses e impuestos.',
  },
  {
    icon: 'wallet',
    title: 'Cashflow',
    description:
      'El dinero que te queda cada año y cada mes después de pagar todos los gastos y la hipoteca.',
  },
  {
    icon: 'chart',
    title: 'ROCE',
    description:
      'Retorno sobre el capital propio aportado: mide el efecto del apalancamiento con hipoteca.',
  },
  {
    icon: 'bank',
    title: 'Cuota e intereses',
    description:
      'Cuota mensual, intereses totales y gráfico de amortización de tu hipoteca fija o variable.',
  },
  {
    icon: 'receipt',
    title: 'Impuestos estimados',
    description:
      'Estimación del IRPF del alquiler con amortización del inmueble y reducción por vivienda.',
  },
];

export interface FaqItem {
  question: string;
  /** Answer paragraphs as plain text. */
  answer: string[];
}

export const FAQ: FaqItem[] = [
  {
    question: '¿Qué es Rentfolio?',
    answer: [
      'Rentfolio es una calculadora gratuita que estima la rentabilidad de comprar una vivienda para alquilarla. A partir del precio, los gastos de compra, la hipoteca, la renta y los gastos anuales calcula la rentabilidad bruta, la rentabilidad neta, el cashflow y el ROCE.',
    ],
  },
  {
    question: '¿Qué diferencia hay entre rentabilidad bruta y neta?',
    answer: [
      'La rentabilidad bruta divide la renta anual entre el precio de entrada total (precio de compra más impuestos y gastos). Es útil para comparar inmuebles rápidamente, pero no tiene en cuenta los gastos.',
      'La rentabilidad neta divide el beneficio después de gastos anuales, intereses de la hipoteca e impuestos entre el precio de entrada total. Es una medida mucho más realista de lo que rinde la inversión.',
    ],
  },
  {
    question: '¿Qué es el cashflow?',
    answer: [
      'Es el dinero que te queda cada año después de pagar todos los gastos, los impuestos y la cuota completa de la hipoteca (intereses y devolución de capital). Un cashflow positivo significa que la vivienda se paga sola y además genera ingresos.',
    ],
  },
  {
    question: '¿Qué es el ROCE y por qué es importante?',
    answer: [
      'El ROCE (Return on Capital Employed) divide el cashflow anual entre el capital propio que has aportado (entrada más gastos). Mide la rentabilidad de tu dinero: gracias al apalancamiento de la hipoteca puede ser mucho mayor que la rentabilidad neta.',
    ],
  },
  {
    question: '¿Qué diferencia hay entre el escenario prudente y el optimista?',
    answer: [
      'El escenario prudente incluye todos los gastos estimados. El optimista supone que no hay periodos sin inquilino ni gastos de mantenimiento durante el año, por lo que suma esos importes al beneficio. La realidad suele estar entre ambos.',
    ],
  },
  {
    question: '¿De dónde salen los tipos de ITP y de IRPF?',
    answer: [
      'El ITP es el tipo general para vivienda de segunda mano de cada comunidad autónoma en 2026. Muchas comunidades aplican tipos reducidos (jóvenes, familias numerosas, vivienda habitual) o tramos superiores para importes altos, por lo que puedes ajustar el porcentaje manualmente.',
      'El tipo de IRPF es el marginal de la escala general de referencia (19 %, 24 %, 30 %, 37 %, 45 % y 47 %) según tu salario bruto. Cada comunidad tiene su propia escala autonómica y País Vasco y Navarra tienen escalas forales, por lo que es una aproximación.',
    ],
  },
  {
    question: '¿Cómo se estiman los impuestos del alquiler?',
    answer: [
      'Al beneficio antes de impuestos (renta menos gastos deducibles, incluidos los intereses de la hipoteca) se le resta la amortización fiscal del inmueble: un 3 % anual sobre el 30 % del precio de compra, el 50 % de los gastos de adquisición y el importe de la reforma.',
      'Al resultado se le aplica una reducción del 50 % por alquiler de vivienda y se multiplica por tu tipo marginal de IRPF. Si el resultado es negativo, se consideran 0 € de impuestos. Es un modelo simplificado: la fiscalidad real depende de tu situación personal.',
    ],
  },
  {
    question: '¿Por qué se incluyen los intereses de la hipoteca como gasto?',
    answer: [
      'Porque los intereses son un gasto deducible del rendimiento del alquiler y reducen el beneficio. La parte de la cuota que devuelve capital no es un gasto (aumenta tu patrimonio), pero sí reduce el cashflow, por eso se descuenta solo en esa métrica.',
    ],
  },
  {
    question: '¿Se almacenan mis datos?',
    answer: [
      'No. Todos los cálculos se hacen en tu navegador y no se envía nada a ningún servidor. Para tu comodidad, los últimos valores introducidos se guardan en el almacenamiento local de tu dispositivo; puedes borrarlos con el botón «Limpiar».',
    ],
  },
  {
    question: '¿Cómo comparto un cálculo?',
    answer: [
      'Pulsa «Compartir cálculo» en el panel de resultados. Se generará un enlace con tus datos codificados en la URL que podrás enviar a quien quieras. Al abrirlo, la calculadora se rellenará con esos valores.',
    ],
  },
  {
    question: '¿Rentfolio ofrece asesoramiento o recomendaciones de inversión?',
    answer: [
      'No. Rentfolio es una herramienta orientativa con fines informativos y educativos. No ofrece consejos ni recomendaciones de inversión, ni asesoramiento fiscal o financiero. Antes de tomar cualquier decisión consulta con profesionales cualificados.',
    ],
  },
  {
    question: '¿Tiene algún coste?',
    answer: ['No. Rentfolio es gratuito, no requiere registro y no tiene publicidad.'],
  },
];

export interface GuideStep {
  title: string;
  description: string;
}

/** Steps to use the calculator, shown as static (indexable) content on its page. */
export const CALCULATOR_STEPS: GuideStep[] = [
  {
    title: 'Datos de la compra',
    description:
      'Indica el precio de compraventa y la comunidad autónoma para aplicar su ITP. Añade notaría, registro, reforma y comisión de agencia si los conoces.',
  },
  {
    title: 'Gastos de la hipoteca',
    description:
      'Si vas a financiar la compra, introduce la gestoría, la tasación y la comisión de apertura, o marca que la paga el banco.',
  },
  {
    title: 'Alquiler y gastos anuales',
    description:
      'Escribe la renta mensual y los gastos recurrentes: comunidad, IBI, seguros de hogar, vida e impago, mantenimiento y periodos vacantes.',
  },
  {
    title: 'Ingresos y financiación',
    description:
      'Tu salario bruto anual permite estimar el tipo marginal de IRPF. Después elige el porcentaje financiado, el plazo y si el tipo es fijo o variable (diferencial + Euríbor).',
  },
];

export interface Formula {
  term: string;
  formula: string;
}

/** Simplified formulas of the calculation model (see README, «Modelo de cálculo»). */
export const FORMULAS: Formula[] = [
  {
    term: 'Precio de entrada total',
    formula:
      'Precio + ITP + notaría + registro + reforma + agencia + gastos de la hipoteca (gestoría, tasación y comisión de apertura).',
  },
  {
    term: 'Capital propio',
    formula: 'Precio de entrada total − importe del préstamo hipotecario.',
  },
  {
    term: 'Rentabilidad bruta',
    formula: 'Renta anual ÷ precio de entrada total.',
  },
  {
    term: 'Rentabilidad neta',
    formula:
      'Beneficio después de impuestos ÷ precio de entrada total. Los gastos anuales incluyen los intereses de la hipoteca del primer año.',
  },
  {
    term: 'Cashflow',
    formula: 'Beneficio después de impuestos − capital de la hipoteca devuelto en el primer año.',
  },
  {
    term: 'ROCE',
    formula: 'Cashflow anual ÷ capital propio aportado.',
  },
];
