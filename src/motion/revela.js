/* Entradas leves via IntersectionObserver (zero leitura de layout durante a rolagem) */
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

    const duracao = 950;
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
        const naTela = e.isIntersecting || e.boundingClientRect.top <= window.innerHeight + 90;
        if (!naTela) continue;
        revelar(e.target);
        obs.unobserve(e.target);
      }
    },
    { threshold: 0.01, rootMargin: '90px 0px -3% 0px' },
  );

  for (const el of alvos) obs.observe(el);

  /* Garante que elementos já acima do ponto atual apareçam após saltos de âncora */
  const conferirAcima = () => {
    const limite = window.innerHeight + 90;
    for (const el of alvos) {
      if (el.classList.contains('entrou')) continue;
      if (el.getBoundingClientRect().top <= limite) {
        revelar(el);
        obs.unobserve(el);
      }
    }
  };

  if ('onscrollend' in window) {
    window.addEventListener('scrollend', conferirAcima, { passive: true });
  }
  window.addEventListener('hashchange', conferirAcima, { passive: true });
}
