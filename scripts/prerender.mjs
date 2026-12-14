// Gera a versão estática do conteúdo dentro do index.html.
//
// O site é montado pelo navegador (React). Quem não executa JavaScript (alguns
// buscadores, leitores de tela antigos, prévias de links) enxergaria uma página
// vazia. Este script roda o próprio site em um navegador simulado (jsdom),
// copia o HTML que ele produz e grava entre as marcas <!--prerender:start--> e
// <!--prerender:end--> do index.html. Quando o JavaScript carrega, o React
// substitui essa cópia pelo site interativo, então o visitante comum não nota.
//
// Uso: npm run build (roda junto com o CSS). Nunca edite o trecho entre as marcas à mão.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const START = '<!--prerender:start-->';
const END = '<!--prerender:end-->';

let html = read('index.html');
if (!html.includes(START) || !html.includes(END)) {
  throw new Error('index.html precisa das marcas <!--prerender:start--> e <!--prerender:end--> dentro de #root');
}
// parte do HTML sem a cópia anterior, para o React montar em um #root limpo
const limpo = html.slice(0, html.indexOf(START) + START.length) + html.slice(html.indexOf(END));

const dom = new JSDOM(limpo, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://eusouanton.com.br/' });
const { window } = dom;

// APIs que o jsdom não traz e que o site usa apenas depois do carregamento
window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
window.scrollTo = () => {};
window.Element.prototype.scrollIntoView = () => {};

const erros = [];
window.addEventListener('error', (e) => erros.push(e.message));
window.console.error = (...a) => erros.push(a.join(' '));

window.eval(read('assets/vendor/react.production.min.js'));
window.eval(read('assets/vendor/react-dom.production.min.js'));
window.eval(read('assets/app.js'));

// o React monta de forma assíncrona; espera os efeitos (revelar seções etc.) terminarem
await new Promise((r) => setTimeout(r, 1200));

const rootEl = window.document.getElementById('root');
const conteudo = rootEl.innerHTML.trim();
window.close();

if (erros.length) throw new Error('erro ao renderizar o site:\n' + erros.join('\n'));
if (!conteudo.includes('<h1') || !conteudo.includes('id="contato"')) {
  throw new Error('a renderização estática saiu incompleta (sem <h1> ou sem a seção de contato)');
}

const novo = html.slice(0, html.indexOf(START) + START.length) + '\n' + conteudo + '\n' + html.slice(html.indexOf(END));
if (novo !== html) writeFileSync(join(root, 'index.html'), novo);
console.log(`prerender ok · ${(conteudo.length / 1024).toFixed(0)} KB de conteúdo estático`);
