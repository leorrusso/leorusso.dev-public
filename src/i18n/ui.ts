export const languages = {
  en: 'English',
  pt: 'Português',
} as const;

export const defaultLang = 'en' as const;

const en = {
  'nav.home': 'Home',
  'nav.about': 'About',
  'nav.work': 'Work',
  'nav.blog': 'Blog',
  'nav.contact': 'Contact',
  'nav.lang.en': 'EN',
  'nav.lang.pt': 'PT',
  'nav.lang.label': 'Language',

  'meta.title': 'Leonardo Russo — AI Engineer',
  'meta.description': 'AI Engineer',

  'hero.badge': 'AI ENGINEER',
  'hero.avatarAlt': 'Leonardo Russo',
  'hero.name1': 'LEONARDO',
  'hero.name2': 'RUSSO',
  'hero.subtitle': 'Senior Power Platform Developer & AI Engineer',
  'hero.lead':
    'Engineering intelligent, autonomous agents that bridge enterprise data and actionable insights. I architect scalable AI solutions across the Microsoft ecosystem, blending rapid low-code deployment with robust, pro-code algorithmic extensions.',

  'about.heading': 'THE MISSION',
  'about.imageAlt': 'AI Engineer Role',
  'about.beforeAgents': 'I architect and deploy ',
  'about.agents': 'cognitive agents',
  'about.beforeFoundry':
    ' that drive innovation across both enterprise operations and experimental R&D. My engineering approach fuses strategic AI integration with robust pro-code architecture, pushing the boundaries of what is possible with ',
  'about.foundry': 'Azure AI Foundry',
  'about.after':
    'Beyond building systems, I establish robust engineering standards, design scalable and reusable architectures, and mentor development teams to execute at the forefront of the AI frontier.',

  'work.heading': 'CURRENT FOCUS',
  'work.card1.alt': 'Copilot Studio Agents',
  'work.card1.title': 'Intelligent Agents',
  'work.card1.body':
    'Architecting specialized cognitive agents that seamlessly integrate with enterprise ecosystems, driving automation and intelligent decision-making at scale.',
  'work.card2.alt': 'Pro-Code Extensions',
  'work.card2.title': 'Advanced AI Engineering',
  'work.card2.body':
    'Engineering scalable, high-performance extensions using Python, C#, and TypeScript to bypass platform limitations and unlock advanced AI capabilities.',
  'work.card3.alt': 'Team Enablement & R&D',
  'work.card3.title': 'R&D & Architecture',
  'work.card3.body':
    'Pioneering research into emerging AI paradigms, establishing engineering standards, and elevating technical capabilities across distributed development teams.',

  'stack.heading': 'STACK',

  'contact.kicker': 'GLOBAL ROLE',
  'contact.title': 'AI Engineer',
  'contact.availability': 'Available for collaboration in IST and CEST/CET time zones.',
  'contact.languages': 'Fluent in English, Spanish, and Portuguese.',
  'contact.email': 'me@leorusso.dev',

  'home.footer.line1': 'AI Engineer • Copilot Studio • Power Platform • Microsoft AI',
  'home.footer.line2': 'SÃO PAULO, BR • GLOBAL (IST / CEST)',
} as const;

const pt = {
  'nav.home': 'Início',
  'nav.about': 'Sobre',
  'nav.work': 'Trabalho',
  'nav.blog': 'Blog',
  'nav.contact': 'Contato',
  'nav.lang.en': 'EN',
  'nav.lang.pt': 'PT',
  'nav.lang.label': 'Idioma',

  'meta.title': 'Leonardo Russo — Engenheiro de IA',
  'meta.description': 'Engenheiro de IA',

  'hero.badge': 'ENGENHEIRO DE IA',
  'hero.avatarAlt': 'Leonardo Russo',
  'hero.name1': 'LEONARDO',
  'hero.name2': 'RUSSO',
  'hero.subtitle': 'Desenvolvedor Sênior de Power Platform e Engenheiro de IA',
  'hero.lead':
    'Engenharia de agentes inteligentes e autônomos que fazem a ponte entre dados corporativos e insights acionáveis. Arquiteto soluções de IA escaláveis no ecossistema Microsoft, combinando implantação rápida em low-code com extensões algorítmicas robustas em pro-code.',

  'about.heading': 'A MISSÃO',
  'about.imageAlt': 'Atuação de engenheiro de IA',
  'about.beforeAgents': 'Arquiteto e implanto ',
  'about.agents': 'agentes cognitivos',
  'about.beforeFoundry':
    ' que impulsionam a inovação tanto nas operações corporativas quanto em P&D experimental. Minha abordagem de engenharia une a integração estratégica de IA a uma arquitetura pro-code robusta, expandindo os limites do que é possível com o ',
  'about.foundry': 'Azure AI Foundry',
  'about.after':
    'Além de construir sistemas, estabeleço padrões de engenharia robustos, desenho arquiteturas escaláveis e reutilizáveis e oriento equipes de desenvolvimento a atuar na fronteira da IA.',

  'work.heading': 'FOCO ATUAL',
  'work.card1.alt': 'Agentes do Copilot Studio',
  'work.card1.title': 'Agentes inteligentes',
  'work.card1.body':
    'Arquitetura de agentes cognitivos especializados que se integram de forma contínua a ecossistemas corporativos, impulsionando automação e tomada de decisão inteligente em escala.',
  'work.card2.alt': 'Extensões pro-code',
  'work.card2.title': 'Engenharia de IA avançada',
  'work.card2.body':
    'Engenharia de extensões escaláveis e de alto desempenho em Python, C# e TypeScript para contornar limitações da plataforma e liberar capacidades avançadas de IA.',
  'work.card3.alt': 'Capacitação de equipes e P&D',
  'work.card3.title': 'P&D e arquitetura',
  'work.card3.body':
    'Pesquisa pioneira em paradigmas emergentes de IA, estabelecimento de padrões de engenharia e elevação da capacidade técnica em equipes de desenvolvimento distribuídas.',

  'stack.heading': 'STACK',

  'contact.kicker': 'FUNÇÃO GLOBAL',
  'contact.title': 'Engenheiro de IA',
  'contact.availability': 'Disponível para colaboração nos fusos IST e CEST/CET.',
  'contact.languages': 'Fluente em inglês, espanhol e português.',
  'contact.email': 'me@leorusso.dev',

  'home.footer.line1': 'Engenheiro de IA • Copilot Studio • Power Platform • Microsoft AI',
  'home.footer.line2': 'SÃO PAULO, BR • GLOBAL (IST / CEST)',
} as const satisfies { [K in keyof typeof en]: string };

export const ui = { en, pt };
export type Lang = keyof typeof ui;
export type UiKey = keyof typeof en;
