/* Rolagem suave com Lenis no computador e nativa em toque ou movimento reduzido */
import Lenis from 'lenis';

let lenis = null;
let rafId = 0;

export function iniciarRolagem() {
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toque = window.matchMedia('(pointer: coarse)').matches;

  if (reduz || toque || lenis) return;

  lenis = new Lenis({
    duration: 1.05,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.95,
  });

  const loop = (time) => {
    lenis?.raf(time);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (lenis) {
      rafId = requestAnimationFrame(loop);
    }
  });
}

export function pausarRolagem(pausado) {
  if (!lenis) return;
  if (pausado) lenis.stop();
  else lenis.start();
}

export function irPara(alvo) {
  const el = typeof alvo === 'string' ? document.querySelector(alvo) : alvo;
  if (!el) return;
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (lenis && !reduz) {
    lenis.start();
    lenis.scrollTo(el, { offset: 0, force: true });
  } else {
    el.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
  }
}
