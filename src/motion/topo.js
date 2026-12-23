/* Topo: transparente sobre o hero, vira barra escura de 54px ao passar, some descendo e volta subindo */
export function iniciarTopo() {
  const topo = document.querySelector('[data-topo]');
  const hero = document.querySelector('[data-hero]');
  const capsula = document.querySelector('[data-capsula]');
  const realce = document.querySelector('[data-realce]');
  if (!topo) return;

  const links = [...topo.querySelectorAll('[data-nav]')];
  const secoes = links
    .map((a) => ({ a, sec: document.getElementById(a.dataset.nav) }))
    .filter((item) => item.sec);

  const moverRealce = (link) => {
    if (!capsula || !realce || !link || capsula.offsetParent === null) return;
    const rc = capsula.getBoundingClientRect();
    const rl = link.getBoundingClientRect();
    realce.style.width = `${rl.width}px`;
    realce.style.transform = `translate3d(${rl.left - rc.left}px, 0, 0)`;
    realce.classList.add('ativo');
  };

  let ativoId = '';
  const definirAtivo = (id) => {
    if (ativoId === id) return;
    ativoId = id;
    let alvo = null;
    for (const { a } of links.map((l) => ({ a: l }))) {
      const match = a.dataset.nav === id;
      a.classList.toggle('ativo', match);
      if (match) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
      if (match) alvo = a;
    }
    if (alvo) moverRealce(alvo);
    else if (realce) realce.classList.remove('ativo');
  };

  if ('IntersectionObserver' in window && secoes.length) {
    const obsSec = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) definirAtivo(e.target.id);
        }
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0.01 },
    );
    for (const { sec } of secoes) obsSec.observe(sec);
  }

  let ultimoY = window.scrollY;
  const atualizarTopo = () => {
    const y = window.scrollY;
    const limiteHero = hero ? hero.offsetHeight * 0.72 : 420;
    const passouHero = y > limiteHero;

    topo.classList.toggle('topo-barra', passouHero);
    topo.classList.toggle('topo-sobre-hero', !passouHero);

    if (!passouHero) {
      topo.classList.remove('topo-oculto');
      if (y < limiteHero * 0.4) definirAtivo('');
    } else if (y > ultimoY + 8) {
      topo.classList.add('topo-oculto');
    } else if (y < ultimoY - 8) {
      topo.classList.remove('topo-oculto');
    }
    ultimoY = y;
  };

  window.addEventListener('scroll', atualizarTopo, { passive: true });
  window.addEventListener('resize', () => {
    const ativo = links.find((l) => l.dataset.nav === ativoId);
    if (ativo) moverRealce(ativo);
  }, { passive: true });
  atualizarTopo();
}
