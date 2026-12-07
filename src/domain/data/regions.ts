import type { Region, RegionId } from '../types';

/**
 * General ITP (property transfer tax) rate for second-hand homes by autonomous community.
 *
 * Review date: December 2026.
 * Sources: regional legislation compiled in 2026 comparison tables
 * (e.g. https://bm.consulting/es/insights/tipos-itp-comunidad-autonoma-2026/ and
 * https://www.inmofiscal.com/itp-comunidades-autonomas). The general or first-bracket rate is
 * used; there are reduced rates (young buyers, large families, main residence...) and higher
 * brackets for large amounts. Users can override the rate manually in the calculator.
 */
export const REGIONS: readonly Region[] = [
  { id: 'andalucia', name: 'Andalucía', itpRate: 0.07 },
  { id: 'aragon', name: 'Aragón', itpRate: 0.08 },
  { id: 'asturias', name: 'Asturias', itpRate: 0.08 },
  {
    id: 'baleares',
    name: 'Illes Balears',
    itpRate: 0.08,
    note: 'Escala progresiva hasta el 13 %.',
  },
  { id: 'canarias', name: 'Canarias', itpRate: 0.065 },
  { id: 'cantabria', name: 'Cantabria', itpRate: 0.09 },
  { id: 'castilla-la-mancha', name: 'Castilla-La Mancha', itpRate: 0.09 },
  {
    id: 'castilla-y-leon',
    name: 'Castilla y León',
    itpRate: 0.08,
    note: '10 % sobre el exceso de 250.000 €.',
  },
  {
    id: 'cataluna',
    name: 'Cataluña',
    itpRate: 0.1,
    note: 'Tipos del 11 % al 13 % por tramos a partir de 600.000 €.',
  },
  {
    id: 'ceuta',
    name: 'Ceuta',
    itpRate: 0.03,
    note: 'Tipo nominal del 6 % con bonificación del 50 %.',
    irpfNote: 'Incluye la deducción del 60 % de la cuota por residir en Ceuta.',
  },
  { id: 'madrid', name: 'Comunidad de Madrid', itpRate: 0.06 },
  {
    id: 'comunidad-valenciana',
    name: 'Comunitat Valenciana',
    itpRate: 0.09,
    note: '9 % desde el 1 de junio de 2026; 11 % por encima de 1 M€.',
  },
  { id: 'extremadura', name: 'Extremadura', itpRate: 0.08 },
  { id: 'galicia', name: 'Galicia', itpRate: 0.08 },
  { id: 'la-rioja', name: 'La Rioja', itpRate: 0.07 },
  {
    id: 'melilla',
    name: 'Melilla',
    itpRate: 0.03,
    note: 'Tipo nominal del 6 % con bonificación del 50 %.',
    irpfNote: 'Incluye la deducción del 60 % de la cuota por residir en Melilla.',
  },
  { id: 'murcia', name: 'Región de Murcia', itpRate: 0.0775 },
  {
    id: 'navarra',
    name: 'Navarra',
    itpRate: 0.06,
    irpfNote:
      'Régimen foral: el alquiler tributa en la base general sin reducción y sin poder generar pérdidas. Estimación orientativa: no se descuenta la amortización del inmueble (su porcentaje está pendiente de verificar) ni la deducción por trabajo.',
  },
  {
    id: 'pais-vasco',
    name: 'País Vasco',
    itpRate: 0.04,
    irpfNote:
      'Régimen foral: el alquiler de vivienda tributa en la base del ahorro con una bonificación del 30 % sobre la renta y solo se deducen intereses, gastos de financiación y el seguro de impago (máx. 300 €). Estimación orientativa: no contempla la bonificación del 35 % de Álava ni la del 70 % por renta limitada.',
  },
];

const REGIONS_BY_ID: ReadonlyMap<string, Region> = new Map(
  REGIONS.map((region) => [region.id, region]),
);

/** Returns the autonomous community with that id, if it exists. */
export function findRegion(id: string | null | undefined): Region | undefined {
  return id ? REGIONS_BY_ID.get(id) : undefined;
}

export function isRegionId(value: unknown): value is RegionId {
  return typeof value === 'string' && REGIONS_BY_ID.has(value);
}
