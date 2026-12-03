// Writes one HTML file per public route into dist/, with the server-rendered markup and head tags.
// Run after `vite build` and the SSR build (`vite build --ssr src/entry-server.jsx --outDir dist-ssr`).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE_URL = (process.env.VITE_SITE_URL || 'https://www.sarvodayacollege.org').replace(/\/$/, '');
const SITE_NAME = 'Sarvodaya College';
const NOINDEX_ALL = process.env.VITE_NOINDEX === 'true';

const { getPages, renderPage } = await import(pathToFileURL(join(process.cwd(), 'dist-ssr/entry-server.js')).href);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function headTags(page) {
  const title = page.title === SITE_NAME ? SITE_NAME : `${page.title} | ${SITE_NAME}`;
  const url = `${SITE_URL}${page.path === '/' ? '/' : page.path}`;
  const robots = page.noindex || NOINDEX_ALL ? 'noindex, nofollow' : 'index, follow';
  const tags = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta property="og:image" content="${SITE_URL}/logo.png" />`,
  ];
  if (page.jsonLd) {
    tags.push(`<script type="application/ld+json" id="jsonld">${JSON.stringify(page.jsonLd)}</script>`);
  }
  return tags.join('\n    ');
}

const template = readFileSync('dist/index.html', 'utf8')
  .replace(/<title>[\s\S]*?<\/title>/, '')
  .replace(/<meta name="description"[^>]*>/, '');

const pages = getPages();
for (const page of pages) {
  const markup = await renderPage(page.path);
  const html = template
    .replace('<div id="root"></div>', `<div id="root">${markup}</div>`)
    .replace('</head>', `    ${headTags(page)}\n  </head>`);
  const outFile = page.path === '/' ? 'dist/index.html' : join('dist', page.path, 'index.html');
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
}
if (NOINDEX_ALL) {
  writeFileSync('dist/robots.txt', 'User-agent: *\nDisallow: /\n');
  console.log('[prerender] noindex mode: robots.txt disallows all crawling');
}
console.log(`[prerender] ${pages.length} pages written to dist/`);
