// @ts-check

import { rehypeHeadingIds } from '@astrojs/markdown-remark';
import node from '@astrojs/node';
import icon from 'astro-icon';
import AstroPureIntegration from 'astro-pure';
import { defineConfig } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import UnoCSS from 'unocss/astro';

// Local integrations
import { outputCopier } from './src/plugins/output-copier.ts';
// Local rehype & remark plugins
import rehypeAutolinkHeadings from './src/plugins/rehype-auto-link-headings.ts';
import { remarkAnnotation } from './src/plugins/remark-annotation.ts';
import { remarkAttachment } from './src/plugins/remark-attachment.ts';
import { remarkGithubCard } from './src/plugins/remark-github-card.ts';
import { remarkImageCaption } from './src/plugins/remark-image-caption.ts';
import { remarkThemeImages } from './src/plugins/remark-theme-images.ts';
// Shiki
import { customShikiLanguages } from './src/plugins/shiki-languages.ts';
import { addCopyButton, addLanguage, addTitle, transformerNotationDiff, transformerNotationHighlight, updateStyle } from './src/plugins/shiki-transformers.ts';
import config from './src/site.config.ts';

const cdnOrigin = (process.env.PUBLIC_CDN_URL || '').trim().replace(/\/$/, '');
const cdnHostname = cdnOrigin ? new URL(cdnOrigin).hostname : '';

// https://astro.build/config
export default defineConfig({
  // Top-Level Options
  site: 'https://norb.space',
  // base: '/docs',
  trailingSlash: 'never',
  ...(cdnOrigin ? { build: { assetsPrefix: cdnOrigin } } : {}),

  // Adapter
  // https://docs.astro.build/en/guides/deploy/
  // 1. Vercel (serverless)
  // adapter: vercel(),
  // output: 'server',
  // 2. Vercel (static)
  // adapter: vercelStatic(),
  // 3. Local (standalone)
  adapter: node({ mode: 'standalone' }),
  output: 'server',
  // ---

  image: {
    ...(cdnHostname ? { domains: [cdnHostname] } : {}),
    service: {
      entrypoint: 'astro/assets/services/sharp'
    }
  },

  integrations: [
    // astro-pure will automatically add sitemap, mdx & tailwind
    // sitemap(),
    // mdx(),
    UnoCSS({
      injectReset: true,
      safelist: ['hidden', 'dark:hidden', 'dark:block', 'dark:inline-block'],
    }),
    AstroPureIntegration(config), // (await import('@playform/compress')).default({
    //   SVG: false,
    //   Exclude: ['index.*.js']
    // }),

    // Temporary fix vercel adapter
    // static build method is not needed
    outputCopier({
      integ: ['sitemap', 'pagefind']
    }),
    icon()
  ],
  // root: './my-project-directory',

  // Prefetch Options
  prefetch: {
    defaultStrategy: 'viewport'
  },
  // Server Options
  server: {
    host: true
  },
  // Markdown Options
  markdown: {
    remarkPlugins: [remarkMath, remarkAnnotation, remarkThemeImages, remarkAttachment, remarkGithubCard, remarkImageCaption],
    rehypePlugins: [
      [rehypeKatex, {}],
      rehypeHeadingIds,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          properties: { className: ['anchor'] },
          content: { type: 'text', value: '#' }
        }
      ]
    ],
    // https://docs.astro.build/en/guides/syntax-highlighting/
    shikiConfig: {
      langs: customShikiLanguages,
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      },
      transformers: [
        transformerNotationDiff(),
        transformerNotationHighlight(),
        updateStyle(),
        addTitle(),
        addLanguage(),
        addCopyButton(2000)
      ]
    }
  },
  experimental: {
    contentIntellisense: true
  }
})