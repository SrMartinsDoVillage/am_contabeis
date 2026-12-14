# AM Contábeis — site

Site estático publicado no **GitHub Pages** em https://eusouanton.com.br (domínio no `CNAME`).
Cada push na `main` publica automaticamente.

## Estrutura

| Caminho | O que é |
| --- | --- |
| `index.html` | Página base: meta tags, SEO, dados estruturados e carregamento dos scripts |
| `assets/app.js` | Aplicação React (calculadora, seções, FAQ). É aqui que se mudam textos e cálculos |
| `src/input.css` + `tailwind.config.js` | Fonte do CSS (cores, fontes, animações) |
| `assets/styles.css` | CSS compilado (**gerado**, não edite à mão) |
| `index.html` (trecho entre `<!--prerender:start-->` e `<!--prerender:end-->`) | Cópia estática do site para buscadores e quem não usa JavaScript (**gerada** por `scripts/prerender.mjs`; não edite à mão) |
| `assets/vendor`, `assets/fonts` | React e fontes hospedados no próprio site (**gerados** pelo build) |
| `assets/img` | Fotos (WebP) e imagem de compartilhamento (`og.jpg`, 1200x630) |
| `robots.txt`, `sitemap.xml`, `404.html` | SEO e página de erro |

## Como alterar

```bash
npm ci            # uma vez
# edite assets/app.js ou src/input.css
npm run build     # recompila o CSS, atualiza assets/ e regenera o conteúdo estático do index.html
npm run check     # valida (sem amarelo, sem CDN externo, peso, acessibilidade mínima)
npx serve .       # opcional: ver localmente
git add -A && git commit -m "..." && git push
```

O workflow `Validar site` (`.github/workflows/check.yml`) repete o build e o check a cada push;
se o `assets/styles.css` commitado não bater com o código, ele falha.

## Padrões do projeto

- **Paleta:** azul navy das fotos. Não usar amarelo/dourado (o `check` bloqueia).
- **Sem CDN:** React, fontes e CSS são arquivos locais, então o site abre mesmo se um serviço externo cair.
- **Fotos:** só em `assets/img` (WebP, até 150 KB cada). Nunca em base64 dentro do HTML.
- **Acessibilidade:** botões com rótulo, `aria-expanded` no FAQ/menu, foco visível, `prefers-reduced-motion`.
