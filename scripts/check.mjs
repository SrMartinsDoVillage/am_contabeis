// Validação do site antes de publicar. Uso: npm run check
// Falha (exit 1) se algo quebrar a publicação ou fugir do padrão visual.
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const errors = [];
const fail = (m) => errors.push(m);

const html = read('index.html');
const app = read('assets/app.js');
const css = read('src/input.css');

// 1) HTML básico: doctype, idioma, título, descrição, canonical, imagem social
if (!/^<!doctype html>/i.test(html.trim())) fail('index.html precisa começar com <!doctype html>');
if (!/<html[^>]*\blang="pt-BR"/.test(html)) fail('index.html precisa de <html lang="pt-BR">');
if (!/<title>[^<]{10,}<\/title>/.test(html)) fail('index.html precisa de <title> descritivo');
if (!/<meta name="description" content="[^"]{50,}/.test(html)) fail('falta meta description (mín. 50 caracteres)');
if (!/<link rel="canonical"/.test(html)) fail('falta link canonical');
if (!/property="og:image"/.test(html)) fail('falta og:image');

// 2) Tudo que o HTML e o app referenciam localmente existe
const refs = new Set();
for (const m of html.matchAll(/(?:src|href)="([^"#?]+)"/g)) if (!/^(https?:|mailto:|tel:)/.test(m[1])) refs.add(m[1]);
for (const m of app.matchAll(/'(assets\/[^']+)'/g)) refs.add(m[1]);
for (const m of css.matchAll(/url\(([^)]+)\)/g)) refs.add('assets/' + m[1].replace(/['"]/g, ''));
for (const r of refs) if (!existsSync(join(root, r))) fail(`arquivo referenciado não existe: ${r}`);
for (const f of ['assets/styles.css', 'robots.txt', 'sitemap.xml', 'CNAME', '404.html']) if (!existsSync(join(root, f))) fail(`falta ${f}`);

// 3) Sintaxe do JavaScript
try { execFileSync(process.execPath, ['--check', join(root, 'assets/app.js')], { stdio: 'pipe' }); }
catch (e) { fail('assets/app.js com erro de sintaxe:\n' + String(e.stderr || e.message)); }

// 4) Sem dependência de CDNs externos (o site precisa abrir mesmo se um deles cair)
for (const m of html.matchAll(/<(?:script|link)[^>]+(?:src|href)="(https?:\/\/[^"]+)"/g)) {
  if (!/eusouanton\.com\.br/.test(m[1])) fail(`recurso externo no <head>: ${m[1]}`);
}

// 5) Paleta: nenhum amarelo/dourado/âmbar (matiz 20-70, saturação alta) no código-fonte
const hsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  if (!d) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360; return [h, s, l];
};
const isWarm = (r, g, b) => { const [h, s, l] = hsl(r, g, b); return h >= 20 && h <= 70 && s >= 0.35 && l >= 0.18 && l <= 0.9; };
for (const [name, src] of [['assets/app.js', app], ['src/input.css', css], ['index.html', html], ['tailwind.config.js', read('tailwind.config.js')]]) {
  const bad = new Set();
  for (const m of src.matchAll(/#([0-9a-fA-F]{6})\b/g)) { const n = parseInt(m[1], 16); if (isWarm(n >> 16, (n >> 8) & 255, n & 255)) bad.add('#' + m[1]); }
  for (const m of src.matchAll(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g)) if (isWarm(+m[1], +m[2], +m[3])) bad.add(m[0] + ')');
  for (const m of src.matchAll(/\b(?:amber|yellow|gold|orange)\b/gi)) bad.add(m[0]);
  if (bad.size) fail(`${name}: cor amarela/dourada encontrada: ${[...bad].join(', ')}`);
}

// 6) Peso: o HTML fica leve, imagens otimizadas
const kb = (p) => statSync(join(root, p)).size / 1024;
if (kb('index.html') > 150) fail(`index.html com ${kb('index.html').toFixed(0)} KB (máx. 150 KB): não embuta imagens/base64 no HTML`);
// versão estática do conteúdo (gerada por scripts/prerender.mjs): precisa estar presente e em dia
{ const h = read('index.html'); const a = h.indexOf('<!--prerender:start-->'), b = h.indexOf('<!--prerender:end-->');
  if (a < 0 || b < a) fail('index.html sem as marcas do prerender');
  else { const bloco = h.slice(a, b); if (!bloco.includes('<h1') || !bloco.includes('id="contato"')) fail('conteúdo estático ausente no index.html: rode npm run build'); } }
if (/base64,/.test(html + app)) fail('há imagem base64 embutida: use arquivos em assets/img');
for (const f of readdirSync(join(root, 'assets/img'))) if (kb('assets/img/' + f) > 150) fail(`imagem pesada: assets/img/${f} (${kb('assets/img/' + f).toFixed(0)} KB, máx. 150 KB)`);

// 7) Acessibilidade mínima no app
if (!/aria-expanded/.test(app)) fail('FAQ/menu sem aria-expanded');
if (!/prefers-reduced-motion/.test(css)) fail('falta tratamento de prefers-reduced-motion no CSS');

if (errors.length) {
  console.error('✗ check falhou:\n - ' + errors.join('\n - '));
  process.exit(1);
}
console.log(`✓ check ok · index.html ${kb('index.html').toFixed(1)} KB · app.js ${kb('assets/app.js').toFixed(0)} KB · styles.css ${kb('assets/styles.css').toFixed(0)} KB · ${refs.size} arquivos referenciados`);
