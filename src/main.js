/* Entrada principal: aguarda dois quadros + hero/fontes (ou 2,4 s) e inicia os módulos */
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

const esperarHero = () => {
  const img = document.querySelector('[data-hero-foto]');
  const promImg = img
    ? img.complete
      ? Promise.resolve()
      : new Promise((res) => {
          img.addEventListener('load', res, { once: true });
          img.addEventListener('error', res, { once: true });
        })
    : Promise.resolve();

  const promFontes = document.fonts?.ready || Promise.resolve();
  const limite = new Promise((res) => setTimeout(res, 2400));

  return Promise.race([Promise.all([promImg, promFontes]), limite]);
};

requestAnimationFrame(() => {
  requestAnimationFrame(async () => {
    document.documentElement.classList.add('assentou');

    const { definirAssunto } = iniciarContato();
    const { abrirArea } = iniciarFolha({ definirAssunto });

    iniciarRolagem();
    iniciarTopo();
    iniciarRevela();
    iniciarGruda();
    iniciarParalaxe();
    iniciarTrilho();
    iniciarInteracoes();

    await esperarHero();
    document.documentElement.classList.add('aberta');
    iniciarHero({ abrirArea });
  });
});
