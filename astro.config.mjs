import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeMathjax from 'rehype-mathjax/chtml';

export default defineConfig({
  site: 'https://ryan-gwo.github.io',
  integrations: [
    {
      name: 'isolated-optimizer-cache',
      hooks: {
        'astro:config:setup': ({ command, config, updateConfig }) => {
          // A check/build must not replace a running dev server's optimized modules.
          updateConfig({ vite: { cacheDir: fileURLToPath(new URL(`node_modules/.vite/${command}/`, config.root)) } });
        },
      },
    },
    sitemap({
      filter: (page) => !/\/(?:publications|writings|writing\/metric)\/?$/.test(new URL(page).pathname),
    }),
  ],
  i18n: {
    locales: ['en', 'zh-cn', 'zh-hk'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [[rehypeMathjax, {
      tex: {
        tags: 'ams',
        processRefs: true,
      },
      chtml: {
        fontURL: 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/output/chtml/fonts/woff-v2',
      },
    }]],
  },
});
