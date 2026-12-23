/* 06 — Trilho horizontal dos 7 depoimentos: arraste com mouse, teclado, toque e paradas 01..04 */
export function iniciarTrilho() {
  const secao = document.querySelector('[data-trilho-secao]');
  if (!secao) return;

  const trilho = secao.querySelector('[data-trilho]');
  const btnAnt = secao.querySelector('[data-trilho-ant]');
  const btnProx = secao.querySelector('[data-trilho-prox]');
  const numEl = secao.querySelector('[data-trilho-num]');
  const totalEl = secao.querySelector('[data-trilho-total]');
  const tracoEl = secao.querySelector('[data-trilho-traco]');
  const statusEl = secao.querySelector('[data-trilho-status]');
  if (!trilho) return;

  const cartoes = [...trilho.children];
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paradaAnterior = 0;

  const obterPasso = () => {
    if (!cartoes.length) return 320;
    const estilo = getComputedStyle(trilho);
    const gap = parseFloat(estilo.columnGap || estilo.gap || '16') || 16;
    return cartoes[0].getBoundingClientRect().width + gap;
  };

  const obterTotalParadas = () => {
    const passo = obterPasso();
    const maxScroll = Math.max(0, trilho.scrollWidth - trilho.clientWidth);
    return Math.max(1, Math.round(maxScroll / passo) + 1);
  };

  const atualizarEstado = (anunciar = false) => {
    const maxScroll = Math.max(0, trilho.scrollWidth - trilho.clientWidth);
    const passo = obterPasso();
    const total = obterTotalParadas();
    const parada = maxScroll <= 2 ? 1 : Math.min(total, Math.round(trilho.scrollLeft / passo) + 1);

    if (numEl) numEl.textContent = String(parada).padStart(2, '0');
    if (totalEl) totalEl.textContent = String(total).padStart(2, '0');
    if (tracoEl) tracoEl.style.transform = `scaleX(${parada / total})`;

    const noInicio = trilho.scrollLeft <= 4;
    const noFim = trilho.scrollLeft >= maxScroll - 4;

    if (btnAnt) {
      const focado = document.activeElement === btnAnt;
      btnAnt.disabled = noInicio;
      if (noInicio && focado && btnProx) btnProx.focus();
    }
    if (btnProx) {
      const focado = document.activeElement === btnProx;
      btnProx.disabled = noFim;
      if (noFim && focado && btnAnt) btnAnt.focus();
    }

    if (anunciar && parada !== paradaAnterior && statusEl) {
      statusEl.textContent = `Página ${parada} de ${total} dos depoimentos`;
    }
    paradaAnterior = parada;
  };

  const irPasso = (direcao) => {
    const passo = obterPasso();
    trilho.scrollBy({
      left: direcao * passo,
      behavior: reduz ? 'auto' : 'smooth',
    });
  };

  btnAnt?.addEventListener('click', () => irPasso(-1));
  btnProx?.addEventListener('click', () => irPasso(1));

  trilho.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      irPasso(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      irPasso(-1);
    }
  });

  /* Arraste suave com mouse no desktop sem atrapalhar seleção de texto */
  let arrastando = false;
  let inicioX = 0;
  let inicioScroll = 0;

  trilho.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    arrastando = true;
    inicioX = e.clientX;
    inicioScroll = trilho.scrollLeft;
    trilho.style.scrollSnapType = 'none';
    trilho.style.scrollBehavior = 'auto';
  });

  window.addEventListener('pointermove', (e) => {
    if (!arrastando) return;
    trilho.scrollLeft = inicioScroll - (e.clientX - inicioX);
  });

  const soltar = () => {
    if (!arrastando) return;
    arrastando = false;
    trilho.style.scrollSnapType = '';
    trilho.style.scrollBehavior = '';
    atualizarEstado(true);
  };

  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);

  let rafScroll = 0;
  let fimTimer = 0;
  const temScrollend = 'onscrollend' in window;

  trilho.addEventListener('scroll', () => {
    if (!rafScroll) {
      rafScroll = requestAnimationFrame(() => {
        rafScroll = 0;
        atualizarEstado(false);
      });
    }
    if (!temScrollend) {
      clearTimeout(fimTimer);
      fimTimer = setTimeout(() => atualizarEstado(true), 120);
    }
  }, { passive: true });

  if (temScrollend) {
    trilho.addEventListener('scrollend', () => atualizarEstado(true));
  }

  window.addEventListener('resize', () => atualizarEstado(false), { passive: true });
  atualizarEstado(false);
}
