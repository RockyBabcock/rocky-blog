import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { unified } from '@astrojs/markdown-remark';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import yaml from '@rollup/plugin-yaml';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import icon from 'astro-icon';
import pagefind from 'astro-pagefind';
import robotsTxt from 'astro-robots-txt';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import remarkDirective from 'remark-directive';
import remarkMath from 'remark-math';
import Sonda from 'sonda/vite';
import { loadEnv } from 'vite';
import svgr from 'vite-plugin-svgr';
import YAML from 'yaml';
import { normalizeContentConfig } from './src/lib/config/content.ts';
import { BUNDLED_ICON_SETS } from './src/lib/config/icon-sets.ts';
import { uiIcons } from './src/lib/config/ui-icons.mjs';
import { lazyMermaid } from './src/lib/markdown/lazy-mermaid.ts';
import { mermaidThemeCSS } from './src/lib/markdown/mermaid-theme.ts';
import { rehypeEncryptedBlock } from './src/lib/markdown/rehype-encrypted-block.ts';
import { rehypeEncryptedPost } from './src/lib/markdown/rehype-encrypted-post.ts';
import { rehypeImagePlaceholder } from './src/lib/markdown/rehype-image-placeholder.ts';
import { rehypeParagraphFolds } from './src/lib/markdown/rehype-paragraph-folds.ts';
import { rehypeShokaAttrs } from './src/lib/markdown/rehype-shoka-attrs.ts';
import { rehypeTableScroll } from './src/lib/markdown/rehype-table-scroll.ts';
import { rehypeTaskLabels } from './src/lib/markdown/rehype-task-labels.ts';
import { remarkEncryptedDirective } from './src/lib/markdown/remark-encrypted-directive.ts';
import { remarkLiteralDirectives } from './src/lib/markdown/remark-literal-directives.ts';
import { remarkIns, remarkMark } from './src/lib/markdown/remark-shoka-effects.ts';
import { remarkShokaPreprocess } from './src/lib/markdown/remark-shoka-preprocess.ts';
import { remarkShokaRuby } from './src/lib/markdown/remark-shoka-ruby.ts';
import { remarkShokaSpoiler } from './src/lib/markdown/remark-shoka-spoiler.ts';
import { collapsibleCodeTransformer } from './src/lib/markdown/shiki-collapsible-transformer.ts';
import { shokaMetaTransformer } from './src/lib/markdown/shiki-meta-transformer.ts';
import { paperContrast, SHIKI_THEMES } from './src/lib/markdown/shiki-themes.ts';

// Load YAML config directly with Node.js (before Vite plugins are available)
// This is only used in astro.config.mjs - other files use @rollup/plugin-yaml
function loadConfigForAstro() {
  const configPath = path.join(process.cwd(), 'config', 'site.yaml');
  const content = fs.readFileSync(configPath, 'utf8');
  return YAML.parse(content);
}

const yamlConfig = loadConfigForAstro();

// Bundle analysis mode: ANALYZE=true pnpm build
// Use loadEnv to read .env file (astro.config.mjs runs before Vite loads .env)
const env = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), '');
const { ANALYZE } = env;
const isAnalyze = ANALYZE === 'true';
// Get robots.txt config from YAML
const robotsConfig = yamlConfig.seo?.robots;

// i18n configuration from YAML
const i18nYaml = yamlConfig.i18n;
const i18nDefaultLocale = i18nYaml?.defaultLocale ?? 'zh';
const i18nLocales = (i18nYaml?.locales ?? [{ code: 'zh' }]).map((l) => l.code);
const hasMultipleLocales = i18nLocales.length > 1;

// Build conditional plugin lists based on content config
const contentConfig = normalizeContentConfig(yamlConfig.content);

// KaTeX's browser parser needs DOMParser; its official worker/default entry uses the same DOM-free parser as builds.
const configRequire = createRequire(import.meta.url);
const katexRequire = createRequire(configRequire.resolve('rehype-katex'));
const katexHtmlParser = katexRequire.resolve('hast-util-from-html-isomorphic');
const markdownRequire = createRequire(configRequire.resolve('remark-parse'));
const markdownEntities = markdownRequire.resolve('decode-named-character-reference');

// Remark plugins — order matters
// remarkShokaPreprocess MUST be first: it re-parses raw text to fix GFM/remark conflicts
// (+++, ~sub~ etc.) before any AST-level plugin runs.
const remarkPlugins = [];
if (contentConfig.enableShokaContainers || contentConfig.enableShokaEffects) {
  remarkPlugins.push([
    remarkShokaPreprocess,
    {
      enableContainers: contentConfig.enableShokaContainers,
      // The plugin option is named after what it parses (super/subscript);
      // `enableShokaEffects` gates the whole ++ins++/==mark==/~sub~/^sup^ family.
      enableSuperSub: contentConfig.enableShokaEffects,
      enableMath: contentConfig.enableMath,
      enableEncryptedBlock: contentConfig.enableEncryptedBlock,
    },
  ]);
}
// remarkMath must run BEFORE ruby/spoiler/effects so that $...$ content
// is already parsed into inlineMath/math nodes and won't be touched by text-scanning plugins.
if (contentConfig.enableMath) remarkPlugins.push(remarkMath);
if (contentConfig.enableShokaSpoiler) remarkPlugins.push(remarkShokaSpoiler);
if (contentConfig.enableShokaRuby) remarkPlugins.push(remarkShokaRuby);
if (contentConfig.enableShokaEffects) {
  remarkPlugins.push(remarkIns, remarkMark);
}
// Encrypted block: remarkDirective is registered in BOTH places —
// here for the main Astro pipeline (when remarkShokaPreprocess skips re-parse),
// and inside remarkShokaPreprocess's re-parse pipeline (when it does re-parse).
if (contentConfig.enableEncryptedBlock) {
  remarkPlugins.push(remarkDirective, remarkLiteralDirectives, remarkEncryptedDirective);
}

// Rehype plugins — order matters
const rehypePlugins = [
  rehypeSlug,
  [
    rehypeAutolinkHeadings,
    {
      behavior: 'append',
      properties: {
        className: ['anchor-link'],
        ariaLabel: 'Link to this section',
      },
    },
  ],
];
if (contentConfig.enableShokaAttrs) rehypePlugins.push(rehypeShokaAttrs);
rehypePlugins.push(rehypeImagePlaceholder, rehypeTableScroll, rehypeTaskLabels);
if (contentConfig.enableMath) rehypePlugins.push(rehypeKatex);
rehypePlugins.push(rehypeParagraphFolds);
// Encrypted block/post MUST be last rehype plugins — encrypt fully-rendered children
if (contentConfig.enableEncryptedBlock) {
  rehypePlugins.push(rehypeEncryptedBlock);
  rehypePlugins.push(rehypeEncryptedPost);
}

// Shiki transformers
const shikiTransformers = [paperContrast];
if (contentConfig.enableCodeMeta) shikiTransformers.push(shokaMetaTransformer());
if (contentConfig.enhanceCodeBlock) shikiTransformers.push(collapsibleCodeTransformer());

const blogPort = Number.parseInt(env.BLOG_PORT || '', 10);

// https://astro.build/config
export default defineConfig({
  site: yamlConfig.site.url,
  output: 'static',
  compressHTML: true,
  server: {
    port: Number.isInteger(blogPort) && blogPort >= 1 && blogPort <= 65535 ? blogPort : 3000,
    host: true,
    allowedHosts: true,
  },
  markdown: {
    processor: unified({
      gfm: true,
      remarkPlugins,
      rehypePlugins,
    }),
    syntaxHighlight: {
      type: 'shiki',
      excludeLangs: ['mermaid'],
    },
    shikiConfig: {
      themes: SHIKI_THEMES,
      transformers: shikiTransformers,
    },
  },
  integrations: [
    {
      name: 'content-hydration',
      hooks: {
        'astro:config:setup': ({ addClientDirective }) => {
          addClientDirective({ name: 'content', entrypoint: path.resolve('src/lib/markdown/client-content.ts') });
        },
      },
    },
    react(),
    sitemap(),
    icon({
      include: Object.fromEntries(BUNDLED_ICON_SETS.map((set) => [set, ['*']])),
    }),
    pagefind(),
    lazyMermaid({
      autoTheme: true,
      mermaidConfig: { themeCSS: mermaidThemeCSS },
    }),
    robotsTxt(robotsConfig || {}),
  ],
  devToolbar: {
    enabled: true,
  },
  vite: {
    define: { __ROCKY_UI_ICONS__: JSON.stringify(uiIcons(BUNDLED_ICON_SETS, yamlConfig)) },
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              codeSplitting: {
                // Shared React imports should not add separate network round trips to island hydration.
                groups: [
                  { name: 'react-runtime', test: /node_modules[/]\b(?:react|react-dom|scheduler)[/]/ },
                  {
                    name: 'motion-runtime',
                    test: /node_modules[/](?:motion|framer-motion|motion-dom|motion-utils)[/]/,
                    minShareCount: 2,
                    entriesAware: true,
                    entriesAwareMergeThreshold: 8 * 1024,
                  },
                ],
              },
            },
          },
        },
      },
    },
    worker: { format: 'es' },
    build: {
      // Inline small style sheets without changing caching for images or larger assets.
      assetsInlineLimit: (filePath, content) => (filePath.endsWith('.css') ? content.length < 8192 : undefined),
      // Enable sourcemap for Sonda bundle analysis
      sourcemap: isAnalyze,
      // Astro builds for "esnext", which leaves the CSS minifier (lightningcss) without browser
      // targets; it then folds `animation-timeline` into the `animation` shorthand, which browsers
      // reject, dropping every scroll-driven animation. Minify for Tailwind v4's browser floor.
      cssTarget: ['chrome111', 'edge111', 'firefox128', 'safari16.4'],
    },
    plugins: [...(isAnalyze ? [Sonda({ open: false })] : []), yaml(), svgr(), tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        'hast-util-from-html-isomorphic': katexHtmlParser,
        'decode-named-character-reference': markdownEntities,
      },
    },
    optimizeDeps: {
      // Lock pre-bundling to the explicit client dependency list below so Vite uses a single
      // deterministic browserHash and never re-optimizes mid-session (which would load a second
      // copy of React on lazy client:visible islands when HMR is disabled).
      noDiscovery: true,
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        '@astrojs/react/client.js',
        '@antv/infographic',
        '@floating-ui/react',
        '@iconify/react',
        '@nanostores/react',
        '@radix-ui/react-dialog',
        '@radix-ui/react-slot',
        '@radix-ui/react-switch',
        'astro > aria-query',
        'astro > axobject-query',
        'astro > html-escaper',
        'astro/runtime/client/dev-toolbar/entrypoint.js',
        'astro/virtual-modules/transitions-events.js',
        'astro/virtual-modules/transitions-router.js',
        'astro/virtual-modules/transitions-swap-functions.js',
        'astro/virtual-modules/transitions-types.js',
        'class-variance-authority',
        'clsx',
        'date-fns-tz',
        'es-toolkit',
        'mermaid',
        'motion/react',
        'nanostores',
        'react-error-boundary',
        'sonner',
        'spoilerjs/spoiler-span',
        'tailwind-merge',
      ],
    },
  },
  // Only enable Astro i18n routing when multiple locales are configured.
  // Single-locale sites skip this entirely — no /[lang]/ routes are generated.
  ...(hasMultipleLocales && {
    i18n: {
      defaultLocale: i18nDefaultLocale,
      locales: i18nLocales,
      routing: {
        prefixDefaultLocale: false,
      },
    },
  }),
  prefetch: {
    prefetchAll: true,
    // Visible-link prefetch competes with the current page's cold load.
    defaultStrategy: 'hover',
  },
  trailingSlash: 'ignore',
});
