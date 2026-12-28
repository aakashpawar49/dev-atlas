import { copyFileSync, readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * GitHub Pages cannot send custom headers or rewrite paths (decision 0006).
 * The policy from vercel.json goes into a <meta> tag instead, and 404.html is a
 * copy of the app so that deep links load it.
 */
function githubPages(): Plugin {
  return {
    name: 'github-pages',
    transformIndexHtml() {
      const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
        headers: { headers: { key: string; value: string }[] }[];
      };
      const header = (key: string) => {
        const found = vercel.headers.flatMap((rule) => rule.headers).find((h) => h.key === key);
        if (!found) throw new Error(`vercel.json has no ${key} header`);
        return found.value;
      };
      // Browsers ignore frame-ancestors in a <meta> policy and log an error for it.
      const csp = header('Content-Security-Policy')
        .split(/;\s*/)
        .filter((directive) => directive && !directive.startsWith('frame-ancestors'))
        .join('; ');
      return [
        {
          tag: 'meta',
          attrs: { 'http-equiv': 'Content-Security-Policy', content: csp },
          injectTo: 'head-prepend',
        },
        {
          tag: 'meta',
          attrs: { name: 'referrer', content: header('Referrer-Policy') },
          injectTo: 'head-prepend',
        },
      ];
    },
    writeBundle({ dir = 'dist' }) {
      copyFileSync(`${dir}/index.html`, `${dir}/404.html`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const pages = mode === 'pages';
  return {
    base: pages ? '/dev-atlas/' : '/',
    plugins: [react(), pages && githubPages()],
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.test.{ts,tsx}'],
      setupFiles: ['tests/setup.ts'],
    },
  };
});
