export type Locale = 'en' | 'pt'
export type DestinationId = 'about' | 'work' | 'stack' | 'contact' | 'blog' | 'links'
export type LandmarkKind = 'house' | 'office' | 'garage' | 'phone' | 'stand' | 'billboard'

export interface Destination {
  id: DestinationId
  kind: LandmarkKind
  /** Ground-center of the landmark, Y ignored (kept at 0). */
  position: [number, number, number]
  /** Yaw that points the front (+Z) toward the street. */
  rotation: number
  /** Full width, height, depth in local space. */
  size: [number, number, number]
  color: string
  neon: string
  label: Record<Locale, string>
  blurb: Record<Locale, string>
  href: (locale: Locale) => string
}

/** Opening shot: Leo stands in the street facing the camera, ocean behind him. */
export const SPAWN = { x: 0.05, y: 0.15, z: 1.35 }

export function homeHref(locale: Locale): string {
  return locale === 'pt' ? '/pt/' : '/'
}

export function worldPageHref(locale: Locale): string {
  return locale === 'pt' ? '/pt/3d/' : '/3d/'
}

function sectionHref(locale: Locale, id: string): string {
  return `${homeHref(locale)}#${id}`
}

function blogHref(locale: Locale): string {
  return locale === 'pt' ? '/pt/blog/' : '/blog/'
}

function linksHref(locale: Locale): string {
  return locale === 'pt' ? '/pt/links/' : '/links/'
}

export const destinations: Destination[] = [
  {
    id: 'about',
    kind: 'house',
    position: [-10.52, 0.18, 3.5],
    rotation: Math.PI / 2,
    size: [3.93, 4.7, 3.84],
    color: '#f0a4c4',
    neon: '#ff4ad4',
    label: { en: 'ABOUT', pt: 'SOBRE' },
    blurb: {
      en: 'The beach house. Cognitive agents, Azure AI Foundry, and the mission behind the work.',
      pt: 'A casa na praia. Agentes cognitivos, Azure AI Foundry e a missão por trás do trabalho.',
    },
    href: (locale) => sectionHref(locale, 'about'),
  },
  {
    id: 'work',
    kind: 'office',
    position: [-11.83, 0.18, -7.5],
    rotation: Math.PI / 2,
    size: [5.96, 7.6, 6.45],
    color: '#e7eef2',
    neon: '#49e7ff',
    label: { en: 'WORK', pt: 'TRABALHO' },
    blurb: {
      en: 'The office. Intelligent agents, pro-code extensions, and the current R&D focus.',
      pt: 'O escritório. Agentes inteligentes, extensões pro-code e o foco atual de P&D.',
    },
    href: (locale) => sectionHref(locale, 'work'),
  },
  {
    id: 'stack',
    kind: 'garage',
    position: [10.31, 0.18, 0.2],
    rotation: -Math.PI / 2,
    size: [4.6, 4.06, 3.42],
    color: '#d5c6e4',
    neon: '#ff4ad8',
    label: { en: 'STACK', pt: 'STACK' },
    blurb: {
      en: 'The garage. Copilot Studio, Power Platform, Python, TypeScript, and Azure in the bay.',
      pt: 'A garagem. Copilot Studio, Power Platform, Python, TypeScript e Azure na baia.',
    },
    href: (locale) => sectionHref(locale, 'stack'),
  },
  {
    id: 'contact',
    kind: 'phone',
    position: [4.9, 0.18, 4.4],
    rotation: -Math.PI / 2,
    size: [0.75, 1.9, 0.9],
    color: '#14383f',
    neon: '#00e5ff',
    label: { en: 'CONTACT', pt: 'CONTATO' },
    blurb: {
      en: 'The payphone. IST and CEST, three languages, and me@leorusso.dev.',
      pt: 'O orelhão. IST e CEST, três idiomas e me@leorusso.dev.',
    },
    href: (locale) => sectionHref(locale, 'contact'),
  },
  {
    id: 'blog',
    kind: 'stand',
    position: [9.45, 0.18, -12.2],
    rotation: -Math.PI / 2,
    size: [2.24, 2.35, 1.7],
    color: '#fff4e4',
    neon: '#ff2d95',
    label: { en: 'BLOG', pt: 'BLOG' },
    blurb: {
      en: 'The newsstand. Notes on agents, harnesses, and systems that actually ship.',
      pt: 'A banca. Notas sobre agentes, harnesses e sistemas que vão para produção.',
    },
    href: (locale) => blogHref(locale),
  },
  {
    id: 'links',
    kind: 'billboard',
    position: [12.5, 0, -5.2],
    rotation: -Math.PI / 2,
    size: [4.8, 6.2, 2.4],
    color: '#d7dde6',
    neon: '#3de9ff',
    label: { en: 'LINKS', pt: 'LINKS' },
    blurb: {
      en: 'The billboard. The other places Leo shows up.',
      pt: 'O outdoor. Os outros lugares onde o Leo aparece.',
    },
    href: (locale) => linksHref(locale),
  },
]

export const copy = {
  en: {
    metaTitle: 'Grok City — Leonardo Russo',
    metaDescription: 'Walk an Ocean Drive diorama to the sections of leorusso.dev.',
    bootKicker: 'LEO · GROK',
    bootTitle: 'Grok City',
    bootBody: 'Loading the shore…',
    back: 'Classic site',
    open: 'Open',
    close: 'Close',
    arrived: 'You arrived',
    hint: 'WASD or arrows to walk. Click the ground to head there.',
    hintTouch: 'Tap the street to walk, or use the pad.',
    fallbackTitle: 'This browser can’t show the 3D map.',
    fallbackBody: 'The same doors, as links.',
    loading: 'Tuning the sunset',
    dpad: {
      f: 'Walk forward',
      b: 'Walk back',
      l: 'Walk left',
      r: 'Walk right',
    },
    soundOn: 'Gulls on',
    soundOff: 'Gulls off',
  },
  pt: {
    metaTitle: 'Grok City — Leonardo Russo',
    metaDescription: 'Ande por um diorama da orla até as seções de leorusso.dev.',
    bootKicker: 'LEO · GROK',
    bootTitle: 'Grok City',
    bootBody: 'Carregando a orla…',
    back: 'Site clássico',
    open: 'Abrir',
    close: 'Fechar',
    arrived: 'Você chegou',
    hint: 'WASD ou setas para andar. Clique no chão para ir até lá.',
    hintTouch: 'Toque na rua para andar, ou use o direcional.',
    fallbackTitle: 'Este navegador não mostra o mapa 3D.',
    fallbackBody: 'As mesmas portas, em links.',
    loading: 'Ajustando o pôr do sol',
    dpad: {
      f: 'Andar para a frente',
      b: 'Andar para trás',
      l: 'Andar para a esquerda',
      r: 'Andar para a direita',
    },
    soundOn: 'Gaivotas ligadas',
    soundOff: 'Gaivotas mudas',
  },
} as const
