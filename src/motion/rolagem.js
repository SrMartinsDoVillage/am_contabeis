/* Rolagem 100% nativa (sem sequestro da roda do mouse) com navegação suave por âncoras */
export function iniciarRolagem() {}

export function pausarRolagem(pausado) {
  document.documentElement.style.overflow = pausado ? 'hidden' : '';
}

export function irPara(alvo) {
  const el = typeof alvo === 'string' ? document.querySelector(alvo) : alvo;
  if (!el) return;
  document.documentElement.style.overflow = '';
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
}
