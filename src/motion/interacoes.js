/* Âncoras internas com rolagem suave controlada pelo Lenis */
import { irPara } from './rolagem.js';

export function iniciarInteracoes() {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    if (link.hasAttribute('data-menu-link')) return;
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const alvo = document.querySelector(href);
      if (!alvo) return;
      e.preventDefault();
      irPara(alvo);
      if (href === '#conteudo-principal') alvo.focus({ preventScroll: true });
    });
  });
}
