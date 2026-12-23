/* Camadas gruda: seção coberta sobe suavemente e escurece enquanto a próxima passa por cima */
export function iniciarGruda() {
  const camadas = [...document.querySelectorAll('.gruda')];
  const rodape = document.querySelector('[data-rodape]');
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ajustarRodape = () => {
    if (!rodape) return;
    const cabe = rodape.offsetHeight <= window.innerHeight * 0.96;
    rodape.classList.toggle('rodape-solto', !cabe);
  };

  ajustarRodape();
  window.addEventListener('resize', ajustarRodape, { passive: true });

  if (reduz || !camadas.length) return;

  let pendente = false;

  const atualizar = () => {
    pendente = false;
    const vh = window.innerHeight || 800;

    for (let i = 0; i < camadas.length; i += 1) {
      const atual = camadas[i];
      const prox = camadas[i + 1];
      if (!prox) {
        atual.style.setProperty('--gruda-veu', '0');
        atual.style.setProperty('--gruda-sobe', '0');
        continue;
      }

      const rectProx = prox.getBoundingClientRect();
      const progresso = Math.min(Math.max((vh - rectProx.top) / vh, 0), 1);

      if (progresso <= 0) {
        atual.style.setProperty('--gruda-veu', '0');
        atual.style.setProperty('--gruda-sobe', '0');
        continue;
      }

      const isHero = atual.classList.contains('hero');
      const isEscura = atual.classList.contains('secao-escura');
      const maxVeu = isHero ? 0.6 : isEscura ? 0.5 : 0.26;
      const maxSobe = (isHero ? 0.075 : 0.05) * vh;

      atual.style.setProperty('--gruda-veu', (progresso * maxVeu).toFixed(3));
      atual.style.setProperty('--gruda-sobe', (progresso * maxSobe).toFixed(1));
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
