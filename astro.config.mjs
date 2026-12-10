import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { blogSanitizePlugin } from './src/lib/blog-sanitize.js';

export default defineConfig({
  integrations: [mdx(), sitemap(), react()],
  site: 'https://leorusso.dev',
  i18n: {
    defaultLocale: 'en',
    locales: [
      'en',
      { path: 'pt', codes: ['pt-BR', 'pt'] },
    ],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    // The blog collection is the only Markdown/MDX on the site. Astro 7 renders
    // it with Sätteri, so the allowlist is a hast plugin that runs rehype-sanitize.
    processor: satteri({
      features: { rawHtml: true },
      hastPlugins: [blogSanitizePlugin],
    }),
  },

  vite: {
    plugins: [tailwindcss()],
    assetsInclude: ['**/*.glb', '**/*.gltf'],
    optimizeDeps: {
      exclude: ['@dimforge/rapier3d-compat'],
      // Vite 8 serves raw CJS for this entry unless it is prebundled, and the
      // browser then cannot see the named createRoot export.
      include: ['react-dom/client'],
    },
  },
});
