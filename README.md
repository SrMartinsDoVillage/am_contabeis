# AM Contábeis — site

Site institucional estático publicado no **GitHub Pages** em [eusouanton.com.br](https://eusouanton.com.br) (domínio configurado em `public/CNAME` e publicado via GitHub Actions a cada push na `main`).

## Estrutura

| Caminho | O que é |
| --- | --- |
| `index.html` | Página base: meta tags, SEO, JSON-LD, escolha de tema (`?tema=marinho` / `?tema=oliva`), trava anti-flash e artigos em `<template>` |
| `vite.config.js` | Configuração Vite (`base: './'`) com o plugin `secoes` que expande `<!-- @secao nome -->` |
| `src/styles/` | `tokens.css` (paletas e curvas), `base.css` (tipografia, camadas `.gruda` e `[data-revela]`), `pecas.css` (botões, vidros e `<dialog>`) e `site.css` |
| `src/sections/` | 12 seções (`topo`, `hero`, `sobre`, `areas`, `destaque`, `equipe`, `depoimentos`, `conteudo`, `contato`, `rodape`, `menu`, `painel`) e 3 parciais (`icones`, `selo`, `seta`) |
| `src/motion/` | 10 módulos JS (`rolagem`, `revela`, `gruda`, `paralaxe`, `topo`, `hero`, `trilho`, `contato`, `folha`, `interacoes`) |
| `public/` | `favicon.svg`, `marca.svg`, `apple-touch-icon.png`, `CNAME`, `robots.txt`, `sitemap.xml`, `404.html` e imagens WebP otimizadas em `public/img/` |
| `scripts/check.mjs` | Validação automática do `dist/` gerado pelo build |

## Comandos

```bash
npm install
npm run dev       # servidor local de desenvolvimento
npm run build     # gera o build estático em dist/
npm run check     # valida dist/ (HTML, assets, fontes, imagens <= 150 KB e acessibilidade)
npm run preview   # pré-visualização local do build
```
