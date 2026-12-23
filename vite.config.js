import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { defineConfig } from 'vite';

/**
 * Plugin que resolve marcadores `<!-- @secao nome -->` substituindo pelo
 * conteúdo de `src/sections/nome.html` de forma recursiva (permitindo que uma
 * seção inclua parciais como `selo`, `icones` e `seta`).
 */
function secoesPlugin() {
  const sectionsDir = resolve('src/sections');
  const includePattern = /<!--\s*@secao\s+([a-z0-9_-]+)\s*-->/gi;

  const expand = (html, seen = new Set()) =>
    html.replace(includePattern, (match, name) => {
      if (seen.has(name)) return match;
      const nextSeen = new Set(seen);
      nextSeen.add(name);
      const filePath = join(sectionsDir, `${name}.html`);
      const content = readFileSync(filePath, 'utf8');
      return expand(content, nextSeen);
    });

  return {
    name: 'secoes',
    transformIndexHtml(html) {
      return expand(html);
    },
    configureServer(server) {
      server.watcher.add(sectionsDir);
      server.watcher.on('change', (file) => {
        if (file.startsWith(sectionsDir)) {
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [secoesPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
  },
});
