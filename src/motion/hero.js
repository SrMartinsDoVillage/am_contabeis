/* 01 — Carrossel do Hero: 6 áreas a cada 5,6 s, troca de frase e sócio/equipe responsável */
const AREAS_HERO = [
  {
    id: 'planejamento',
    frase: 'Comparo os regimes com os seus números e mostro onde sua empresa paga menos imposto dentro da lei.',
    nome: 'Antônio Marcos',
    cargo: 'Assessor empresarial e contábil',
    dado: '15+ CNPJs sob gestão direta',
    retrato: './img/retrato-1-320.webp',
  },
  {
    id: 'mei',
    frase: 'Acompanho o limite de R$ 81 mil no ano e planejo a migração para Microempresa antes de virar multa.',
    nome: 'Antônio Marcos',
    cargo: 'Assessor empresarial e contábil',
    dado: 'Transição segura sem cobrança retroativa',
    retrato: './img/retrato-1-320.webp',
  },
  {
    id: 'bpo',
    frase: 'Concilio suas contas, organizo o fluxo de caixa e entrego indicadores mensais de margem.',
    nome: 'Adriana Souza Contabilidade',
    cargo: 'Contabilidade responsável',
    dado: 'Rotina financeira integrada à contabilidade',
    retrato: './img/retrato-2-320.webp',
  },
  {
    id: 'abertura',
    frase: 'Do contrato social ao CNPJ ativo, alvará e certificado digital, com cada etapa acompanhada no WhatsApp.',
    nome: 'Antônio Marcos',
    cargo: 'Assessor empresarial e contábil',
    dado: 'Atendimento direto em BH e todo o Brasil',
    retrato: './img/retrato-1-320.webp',
  },
  {
    id: 'dp',
    frase: 'Folha, pró-labore, férias, rescisões e eSocial em dia com responsabilidade técnica contábil.',
    nome: 'Adriana Souza Contabilidade',
    cargo: 'Contabilidade responsável',
    dado: 'Folha alinhada ao cálculo do Fator R',
    retrato: './img/retrato-2-320.webp',
  },
  {
    id: 'revisao',
    frase: 'Reviso até 5 anos de guias pagas para identificar tributos recolhidos a maior e verificar recuperação.',
    nome: 'Adriana Souza Contabilidade',
    cargo: 'Contabilidade responsável',
    dado: 'Auditoria documental dos últimos 60 meses',
    retrato: './img/retrato-2-320.webp',
  },
];

const DURACAO_MS = 5600;

export function iniciarHero({ abrirArea }) {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;

  const palco = hero.querySelector('[data-hero-palco]');
  const pilulas = [...hero.querySelectorAll('[data-area-idx]')];
  const btnAnt = hero.querySelector('[data-hero-ant]');
  const btnProx = hero.querySelector('[data-hero-prox]');
  const btnPausa = hero.querySelector('[data-hero-pausa]');
  const icoPausa = hero.querySelector('[data-hero-pausa-ico]');
  const numEl = hero.querySelector('[data-hero-num]');
  const tracoEl = hero.querySelector('[data-hero-traco]');
  const barraTempo = hero.querySelector('[data-hero-tempo]');
  const retratoEl = hero.querySelector('[data-hero-retrato]');
  const nomeEl = hero.querySelector('[data-hero-resp-nome]');
  const cargoEl = hero.querySelector('[data-hero-resp-cargo]');
  const dadoEl = hero.querySelector('[data-hero-resp-dado]');
  const btnAbrir = hero.querySelector('[data-hero-abrir]');

  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let indice = 0;
  let pausadoUsuario = reduz;
  let visivelTela = true;
  let inicioCiclo = performance.now();
  let decorridoPausa = 0;
  let rafId = 0;
  let retratoTimer = 0;

  const trocarFrase = (texto) => {
    if (!palco) return;
    const anterior = palco.querySelector('.hero-frase.ativo');
    if (anterior) {
      anterior.classList.remove('ativo');
      anterior.classList.add('saindo');
      setTimeout(() => anterior.remove(), 420);
    }
    const nova = document.createElement('p');
    nova.className = 'hero-frase entrando';
    nova.textContent = texto;
    palco.appendChild(nova);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        nova.classList.remove('entrando');
        nova.classList.add('ativo');
      });
    });
  };

  const aplicarArea = (novoIdx, manual = false) => {
    indice = (novoIdx + AREAS_HERO.length) % AREAS_HERO.length;
    const item = AREAS_HERO[indice];

    pilulas.forEach((btn, i) => {
      const ativo = i === indice;
      btn.classList.toggle('ativo', ativo);
      btn.setAttribute('aria-selected', ativo ? 'true' : 'false');
      if (manual && ativo && window.matchMedia('(max-width: 900px)').matches) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    trocarFrase(item.frase);

    if (numEl) numEl.textContent = String(indice + 1).padStart(2, '0');
    if (tracoEl) tracoEl.style.transform = `scaleX(${(indice + 1) / AREAS_HERO.length})`;

    if (nomeEl && nomeEl.textContent !== item.nome) {
      if (retratoEl) {
        clearTimeout(retratoTimer);
        retratoEl.style.opacity = '0.25';
        retratoTimer = setTimeout(() => {
          retratoEl.src = item.retrato;
          retratoEl.alt = item.nome;
          retratoEl.style.opacity = '1';
        }, 160);
      }
    }
    if (nomeEl) nomeEl.textContent = item.nome;
    if (cargoEl) cargoEl.textContent = item.cargo;
    if (dadoEl) dadoEl.textContent = item.dado;

    decorridoPausa = 0;
    inicioCiclo = performance.now();
    if (barraTempo) barraTempo.style.transform = 'scaleX(0)';
  };

  const ativoAgora = () => !pausadoUsuario && visivelTela && !document.hidden;

  /* Pré-carrega e decodifica o retrato secundário para troca instantânea no card */
  const retratoSec = new Image();
  retratoSec.src = './img/retrato-2-320.webp';
  retratoSec.decode?.().catch(() => {});

  const agendarProximoQuadro = () => {
    if (rafId || !ativoAgora()) return;
    rafId = requestAnimationFrame(tick);
  };

  const pararQuadro = () => {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  };

  const tick = (agora) => {
    rafId = 0;
    if (!ativoAgora()) return;
    const decorrido = agora - inicioCiclo;
    const frac = Math.min(decorrido / DURACAO_MS, 1);
    if (barraTempo) barraTempo.style.transform = `scaleX(${frac.toFixed(4)})`;
    if (decorrido >= DURACAO_MS) {
      aplicarArea(indice + 1);
    }
    agendarProximoQuadro();
  };

  pilulas.forEach((btn, i) => {
    btn.addEventListener('click', () => aplicarArea(i, true));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (i + 1) % AREAS_HERO.length;
        aplicarArea(next, true);
        pilulas[next].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (i - 1 + AREAS_HERO.length) % AREAS_HERO.length;
        aplicarArea(prev, true);
        pilulas[prev].focus();
      }
    });
  });

  btnAnt?.addEventListener('click', () => aplicarArea(indice - 1, true));
  btnProx?.addEventListener('click', () => aplicarArea(indice + 1, true));
  btnAbrir?.addEventListener('click', () => abrirArea?.(AREAS_HERO[indice].id));

  btnPausa?.addEventListener('click', () => {
    pausadoUsuario = !pausadoUsuario;
    if (pausadoUsuario) {
      decorridoPausa = performance.now() - inicioCiclo;
      pararQuadro();
      btnPausa.setAttribute('aria-label', 'Retomar rotação automática das áreas');
      if (icoPausa) icoPausa.textContent = '▶';
    } else {
      inicioCiclo = performance.now() - decorridoPausa;
      btnPausa.setAttribute('aria-label', 'Pausar rotação automática das áreas');
      if (icoPausa) icoPausa.textContent = '❚❚';
      agendarProximoQuadro();
    }
  });

  if (reduz && btnPausa) {
    btnPausa.setAttribute('aria-label', 'Retomar rotação automática das áreas');
    if (icoPausa) icoPausa.textContent = '▶';
  }

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entradas) => {
        const vis = entradas[0]?.isIntersecting ?? true;
        if (vis && !visivelTela) {
          inicioCiclo = performance.now() - decorridoPausa;
          visivelTela = true;
          agendarProximoQuadro();
        } else if (!vis && visivelTela) {
          decorridoPausa = performance.now() - inicioCiclo;
          visivelTela = false;
          pararQuadro();
        }
      },
      { threshold: 0.05 },
    );
    obs.observe(hero);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      decorridoPausa = performance.now() - inicioCiclo;
      pararQuadro();
    } else {
      inicioCiclo = performance.now() - decorridoPausa;
      agendarProximoQuadro();
    }
  });

  agendarProximoQuadro();
  return () => pararQuadro();
}
