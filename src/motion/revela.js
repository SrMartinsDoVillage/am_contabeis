/* Entradas data-revela a 91% da tela e contagem tabular de números data-conta em 1,5 s */
export function iniciarRevela() {
  const alvos = [...document.querySelectorAll('[data-revela]')];
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animarNumero = (el) => {
    if (el.dataset.contado) return;
    el.dataset.contado = '1';
    const fim = Number(el.dataset.conta || 0);
    const prefixo = el.dataset.prefixo || '';
    const sufixo = el.dataset.sufixo || '';
    if (!fim || reduz) {
      el.textContent = `${prefixo}${fim}${sufixo}`;
      return;
    }

    const duracao = 1500;
    const inicio = performance.now();
    const passo = (agora) => {
      const p = Math.min((agora - inicio) / duracao, 1);
      const curva = 1 - Math.pow(1 - p, 3);
      const atual = Math.round(fim * curva);
      el.textContent = `${prefixo}${atual}${sufixo}`;
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  const revelar = (el) => {
    if (el.classList.contains('entrou')) return;
    el.classList.add('entrou');
    el.querySelectorAll('[data-conta]').forEach(animarNumero);
  };

  if (reduz || !('IntersectionObserver' in window)) {
    alvos.forEach(revelar);
    return;
  }

  const obs = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        revelar(e.target);
        obs.unobserve(e.target);
      }
    },
    { threshold: 0.01, rootMargin: '0px 0px -9% 0px' },
  );

  for (const el of alvos) obs.observe(el);
}
