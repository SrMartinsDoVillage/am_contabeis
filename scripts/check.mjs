// Validação do build Vite em dist/ antes da publicação. Uso: npm run check
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const errors = [];
const fail = (m) => errors.push(m);

if (!existsSync(dist)) {
  console.error('✗ dist/ não existe. Rode npm run build primeiro.');
  process.exit(1);
}

const readDist = (p) => readFileSync(join(dist, p), 'utf8');
const html = readDist('index.html');

// 1) HTML básico: doctype, idioma, título, descrição, canonical, imagem social
if (!/^<!doctype html>/i.test(html.trim())) fail('dist/index.html precisa começar com <!doctype html>');
if (!/<html[^>]*\blang="pt-BR"/.test(html)) fail('dist/index.html precisa de <html lang="pt-BR">');
if (!/<title>[^<]{10,}<\/title>/.test(html)) fail('dist/index.html precisa de <title> descritivo');
if (!/<meta name="description" content="[^"]{50,}/.test(html)) fail('falta meta description (mín. 50 caracteres)');
if (!/<link rel="canonical"/.test(html)) fail('falta link canonical');
if (!/property="og:image"/.test(html)) fail('falta og:image');

// 2) Seções expandidas pelo plugin secoes (nenhum @secao restante)
if (/<!--\s*@secao\s+/.test(html)) fail('ainda há marcador <!-- @secao ... --> não expandido em dist/index.html');
for (const id of ['inicio', 'sobre', 'areas', 'destaque', 'equipe', 'depoimentos', 'conteudo', 'contato']) {
  if (!html.includes(`id="${id}"`)) fail(`seção #${id} ausente em dist/index.html`);
}

// 3) Todos os arquivos locais referenciados existem em dist/
const refs = new Set();
for (const m of html.matchAll(/(?:src|href)="([^"#?]+)"/g)) {
  const val = m[1];
  if (/^(https?:|mailto:|tel:)/.test(val)) continue;
  refs.add(val.replace(/^\.\//, ''));
}
for (const m of html.matchAll(/((?:assets|img)\/[A-Za-z0-9._-]+)/g)) {
  refs.add(m[1]);
}
for (const r of refs) {
  if (!existsSync(join(dist, r))) fail(`arquivo referenciado não existe em dist/: ${r}`);
}
for (const f of ['favicon.svg', 'marca.svg', 'apple-touch-icon.png', 'robots.txt', 'sitemap.xml', 'CNAME', '404.html']) {
  if (!existsSync(join(dist, f))) fail(`falta dist/${f}`);
}

// 4) Sem dependência de CDNs externos no HTML
for (const m of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="(https?:\/\/[^"]+)"/g)) {
  if (!/eusouanton\.com\.br/.test(m[1])) fail(`recurso externo no HTML: ${m[1]}`);
}

// 5) Imagens em dist/img/ abaixo de 150 KB e sem base64
if (/base64,/.test(html)) fail('há imagem base64 embutida no HTML');
const kb = (p) => statSync(p).size / 1024;
if (kb(join(dist, 'index.html')) > 150) fail(`dist/index.html com ${kb(join(dist, 'index.html')).toFixed(0)} KB (máx. 150 KB)`);

const imgs = readdirSync(join(dist, 'img'));
for (const f of imgs) {
  const size = kb(join(dist, 'img', f));
  if (size > 150) fail(`imagem pesada: dist/img/${f} (${size.toFixed(0)} KB, máx. 150 KB)`);
}

// 6) Fontes e CSS em dist/assets/
const assetFiles = readdirSync(join(dist, 'assets'));
const cssFiles = assetFiles.filter((f) => f.endsWith('.css'));
const jsFiles = assetFiles.filter((f) => f.endsWith('.js'));
const woffFiles = assetFiles.filter((f) => /\.woff2?$/i.test(f));
if (!cssFiles.length) fail('nenhum CSS gerado em dist/assets/');
if (!jsFiles.length) fail('nenhum JS gerado em dist/assets/');
if (!woffFiles.length) fail('nenhuma fonte .woff2 empacotada em dist/assets/');

const cssAll = cssFiles.map((f) => readDist(`assets/${f}`)).join('\n');
if (!/prefers-reduced-motion/.test(cssAll)) fail('falta tratamento de prefers-reduced-motion no CSS');
if (!/aria-expanded/.test(html)) fail('menu sem aria-expanded');

if (errors.length) {
  console.error('✗ check falhou:\n - ' + errors.join('\n - '));
  process.exit(1);
}

console.log(
  `✓ check ok · dist/index.html ${kb(join(dist, 'index.html')).toFixed(1)} KB · ` +
    `${cssFiles.length} CSS · ${jsFiles.length} JS · ${woffFiles.length} fontes · ` +
    `${imgs.length} imagens · ${refs.size} refs verificadas`,
);
