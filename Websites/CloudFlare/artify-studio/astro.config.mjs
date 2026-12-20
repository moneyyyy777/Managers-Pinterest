// astro.config.mjs
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';

const site = 'https://artifystudio.cv';

async function writeSearchFiles({ dir }) {
  const urls = new Set();
  for (const file of await readdir(dir, { recursive: true })) {
    if (basename(file) !== 'index.html') continue;

    const html = await readFile(join(fileURLToPath(dir), file), 'utf8');
    const $ = load(html.split('</head>', 1)[0]);
    const href = $('link[rel="canonical"]').attr('href');
    if (!href || $('meta[http-equiv="refresh" i]').length) continue;
    if (/\b(noindex|none)\b/i.test($('meta[name="robots" i]').attr('content'))) continue;

    const url = new URL(href, site);
    if (url.origin === site && !url.search && !url.hash) urls.add(url.href);
  }

  if (!urls.has(site + '/')) throw new Error('Missing homepage in sitemap');
  const entries = [...urls].sort().map(url =>
    '  <url><loc>' + url.replaceAll('&', '&amp;') + '</loc></url>'
  );
  await writeFile(new URL('sitemap.xml', dir), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n'));
  await writeFile(new URL('robots.txt', dir),
    `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
}

export default defineConfig({
  site,
  integrations: [{ name: 'search-files', hooks: { 'astro:build:done': writeSearchFiles } }],
  redirects: {
    '/christmas/christmas-mugs': '/christmas/laser-cut'
  },
  vite: {
    plugins: [tailwindcss()],
  }
});
