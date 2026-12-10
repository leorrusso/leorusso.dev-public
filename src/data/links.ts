/**
 * Link-in-bio: /links (English) and /pt/links (pt-BR).
 *
 * Edite neste arquivo o texto de posicionamento e a lista de links.
 * O posicionamento também é a meta description e o og:description.
 * O primeiro item de `links` é o botão principal.
 * Preencha `label.pt` só quando o rótulo em português for diferente do inglês.
 * URLs http(s) abrem em nova aba. O botão Blog continua em /blog/
 * (índice em inglês). Posts em português ficam em /pt/blog/.
 * A foto servida localmente é public/images/leonardo-russo.jpg.
 */

export type LinkLocale = 'en' | 'pt';

export type LocalizedText = {
  en: string;
  pt?: string;
};

export type LinkItem = {
  label: LocalizedText;
  href: string;
};

export function textFor(copy: LocalizedText, locale: LinkLocale): string {
  if (locale === 'pt' && copy.pt) return copy.pt;
  return copy.en;
}

export const linksPage = {
  name: 'Leonardo Russo',
  title: {
    en: 'Leonardo Russo — Links',
    pt: 'Leonardo Russo — Links',
  },
  positioning: {
    en: 'AI and Microsoft Copilot for real work — no hype.',
    pt: 'IA e Microsoft Copilot no trabalho real, sem hype.',
  },
  photo: {
    src: '/images/leonardo-russo.jpg',
    width: 512,
    height: 512,
    alt: {
      en: 'Photo of Leonardo Russo',
      pt: 'Foto de Leonardo Russo',
    },
  },
  links: [
    {
      label: { en: 'Book a consultation', pt: 'Solicitar Consultoria' },
      href: 'https://forms.office.com/r/vs3E51fGEW',
    },
    {
      label: { en: 'Instagram' },
      href: 'https://www.instagram.com/leorusso.ia/',
    },
    {
      label: { en: 'YouTube' },
      href: 'https://www.youtube.com/@Leo_Russo',
    },
    {
      label: { en: 'Blog' },
      href: '/blog/',
    },
    {
      label: { en: 'LinkedIn' },
      href: 'https://www.linkedin.com/in/leonardorrusso',
    },
    {
      label: { en: 'GitHub' },
      href: 'https://github.com/leorrusso',
    },
    {
      label: { en: 'Power Apps Tools' },
      href: 'https://www.powerappstools.com',
    },
    {
      label: { en: 'VS Code Power FX Extension' },
      href: 'https://marketplace.visualstudio.com/items?itemName=PowerAppsTools.powerfx',
    },
  ] satisfies LinkItem[],
};
