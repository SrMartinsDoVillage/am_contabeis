/* Paralaxe leve nas fotos dentro da moldura e na marca d'água do selo */
export function iniciarParalaxe() {
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toque = window.matchMedia('(pointer: coarse)').matches;
  if (reduz || toque) return;

  const fotos = [...document.querySelectorAll('[data-paralaxe]')];
  const selos = [...document.querySelectorAll('[data-paralaxe-selo]')];
  if (!fotos.length && !selos.length) return;

  let pendente = false;

  const atualizar = () => {
    pendente = false;
    const vh = window.innerHeight || 800;

    for (const f of fotos) {
      const r = f.getBoundingClientRect();
      if (r.bottom < -60 || r.top > vh + 60) continue;
      const centro = (r.top + r.height * 0.5 - vh * 0.5) / vh;
      const desloca = Math.max(-5.5, Math.min(5.5, centro * -6.5));
      f.style.setProperty('--paralaxe-y', `${desloca.toFixed(2)}%`);
    }

    for (const s of selos) {
      const r = s.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh + 80) continue;
      const centro = (r.top + r.height * 0.5 - vh * 0.5) / vh;
      const px = Math.max(-42, Math.min(42, centro * -40));
      s.style.setProperty('--paralaxe-selo', `${px.toFixed(1)}px`);
    }
  };

  const agendar = () => {
    if (pendente) return;
    pendente = true;
    requestAnimationFrame(atualizar);
  };

  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar, { passive: true });
  atualizar();
}
