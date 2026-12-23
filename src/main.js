/* Entrada principal imediata sem bloquear a exibição do hero nem a rolagem nativa */
import { iniciarRolagem } from './motion/rolagem.js';
import { iniciarRevela } from './motion/revela.js';
import { iniciarGruda } from './motion/gruda.js';
import { iniciarParalaxe } from './motion/paralaxe.js';
import { iniciarTopo } from './motion/topo.js';
import { iniciarHero } from './motion/hero.js';
import { iniciarTrilho } from './motion/trilho.js';
import { iniciarContato } from './motion/contato.js';
import { iniciarFolha } from './motion/folha.js';
import { iniciarInteracoes } from './motion/interacoes.js';

requestAnimationFrame(() => {
  const root = document.documentElement;
  root.classList.add('assentou', 'aberta');

  const { definirAssunto } = iniciarContato();
  const { abrirArea } = iniciarFolha({ definirAssunto });

  iniciarRolagem();
  iniciarTopo();
  iniciarRevela();
  iniciarGruda();
  iniciarParalaxe();
  iniciarTrilho();
  iniciarInteracoes();
  iniciarHero({ abrirArea });
});
