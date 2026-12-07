/** Shared site configuration and content. */
export const SITE = {
  name: 'Rentfolio',
  title: 'Calculadora de rentabilidad inmobiliaria gratis · Rentfolio',
  description:
    'Calcula gratis la rentabilidad bruta, neta, cashflow y ROCE de tu inversión inmobiliaria en alquiler, con ITP por comunidad autónoma, hipoteca e IRPF estimado.',
  tagline: 'Calculadora de rentabilidad para inversión inmobiliaria en alquiler.',
  locale: 'es_ES',
  lang: 'es-ES',
  author: 'cesargú',
  authorUrl: 'https://cesar-gu.github.io/portfolio/',
  themeColor: '#059669',
  themeColorDark: '#020617',
  disclaimer:
    'Rentfolio es una herramienta orientativa con fines informativos y educativos. No ofrece consejos ni recomendaciones de inversión, ni asesoramiento fiscal o financiero.',
} as const;

/** Screen reader hint appended to links that open in a new tab. */
export const NEW_TAB_HINT = '(se abre en una pestaña nueva)';

export const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/cesargupe/', icon: 'linkedin' },
  { label: 'GitHub', href: 'https://github.com/cesar-gu', icon: 'github' },
  { label: 'GitLab', href: 'https://gitlab.com/users/cesargupe/groups', icon: 'gitlab' },
  { label: 'Email', href: 'mailto:cesargupe95@gmail.com', icon: 'mail' },
] as const;

export const NAV_LINKS = [
  { label: 'Inicio', path: '/' },
  { label: 'Calculadora', path: '/calculadora/' },
  { label: 'Preguntas frecuentes', path: '/preguntas-frecuentes/' },
] as const;

/** Prefixes an internal path with the `base` configured in Astro (GitHub Pages). */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}
