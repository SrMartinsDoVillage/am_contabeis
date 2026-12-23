/* Painel de leitura (áreas e artigos) e menu lateral sobre <dialog> nativo */
import { irPara, pausarRolagem } from './rolagem.js';

const AREAS_DETALHE = {
  planejamento: {
    rotulo: 'Área de atuação · 01',
    titulo: 'Planejamento Tributário',
    assunto: 'Planejamento Tributário e Fator R',
    foto: './img/area-planejamento-960.webp',
    alt: 'Mesa de planejamento tributário com relatórios',
    resumo: 'Comparo Simples Nacional (Anexos I a V), Lucro Presumido e impacto do Fator R com os seus números reais antes de qualquer troca.',
    itens: [
      'Comparativo anual com alíquotas efetivas por anexo e faixa de faturamento',
      'Cálculo do Fator R (folha + pró-labore a partir de 28% para ir ao Anexo III)',
      'Projeção de encargos sobre pró-labore (INSS e IRPF) para conferir o ganho líquido',
      'Mapeamento de impactos da transição tributária (IBS e CBS) no seu ramo',
      'Memória de cálculo entregue aberta para conferência sem compromisso',
    ],
    responsavel: 'Antônio Marcos · Assessoria empresarial e contábil (com 3 CRCs ativos na retaguarda)',
  },
  mei: {
    rotulo: 'Área de atuação · 02',
    titulo: 'MEI para ME sem susto',
    assunto: 'Migração de MEI para ME',
    foto: './img/area-mei-960.webp',
    alt: 'Mesa organizada para gestão de pequeno negócio',
    resumo: 'Acompanho a evolução do seu faturamento frente ao teto de R$ 81 mil ao ano para evitar o desenquadramento retroativo com multa.',
    itens: [
      'Monitoramento mensal da proximidade do limite de R$ 81 mil/ano (R$ 6.750/mês)',
      'Planejamento da saída voluntária antes de passar da tolerância de 20% (R$ 97.200)',
      'Definição do CNAE, porte e anexo inicial mais econômico no Simples Nacional',
      'Ajuste do contrato social, alvará, emissão de notas e certificado digital',
      'Regularização de excesso de faturamento ou guias pendentes já existentes',
    ],
    responsavel: 'Antônio Marcos · Assessoria empresarial e contábil',
  },
  bpo: {
    rotulo: 'Área de atuação · 03',
    titulo: 'BPO Financeiro',
    assunto: 'BPO Financeiro e Margem',
    foto: './img/area-bpo-960.webp',
    alt: 'Arquitetura corporativa em vidro e bronze',
    resumo: 'Organizo a rotina financeira para separar caixa pessoal de caixa da empresa e mostrar a margem real todo mês.',
    itens: [
      'Conciliação bancária periódica e classificação clara de entradas e saídas',
      'Controle de contas a pagar, receber e previsão de fluxo de caixa',
      'Apuração mensal de margem líquida e peso dos impostos no resultado',
      'Relatórios objetivos em linguagem simples, sem planilhas confusas',
      'Integração limpa dos documentos financeiros com o fechamento contábil',
    ],
    responsavel: 'Equipe Técnica CRC · 3 contadores com CRC ativo',
  },
  abertura: {
    rotulo: 'Área de atuação · 04',
    titulo: 'Abertura e Regularização',
    assunto: 'Abertura e Regularização de Empresa',
    foto: './img/area-abertura-960.webp',
    alt: 'Portas em madeira escura e puxadores de bronze',
    resumo: 'Cuido da Junta Comercial, Receita Federal, alvará e certificado digital, informando cada andamento direto pelo WhatsApp.',
    itens: [
      'Estudo prévio de CNAE, natureza jurídica (SLU/LTDA) e regime tributário inicial',
      'Protocolo na Junta Comercial e emissão do CNPJ na Receita Federal',
      'Inscrição municipal ou estadual e encaminhamento de alvará de funcionamento',
      'Orientação para certificado digital e primeiros passos na emissão de notas',
      'Alterações contratuais, atualização de sócios/endereço e regularização fiscal',
    ],
    responsavel: 'Antônio Marcos · Assessoria empresarial e contábil',
  },
  dp: {
    rotulo: 'Área de atuação · 05',
    titulo: 'Departamento Pessoal',
    assunto: 'Departamento Pessoal e eSocial',
    foto: './img/area-dp-960.webp',
    alt: 'Ambiente corporativo claro em madeira e pedra',
    resumo: 'Folha, pró-labore, férias, rescisões e eSocial em dia, com assinatura técnica de contadores com CRC ativo.',
    itens: [
      'Folha mensal de pagamento, recibos de pró-labore e guias de INSS e FGTS',
      'Admissões, programação de férias, 13º salário e cálculos rescisórios',
      'Transmissão e conferência periódica de eventos no eSocial e DCTFWeb',
      'Ajuste técnico do pró-labore em sintonia com a meta de 28% do Fator R',
      'Acompanhamento de rotina trabalhista sem linguagem obscura',
    ],
    responsavel: 'Equipe Técnica CRC · 3 contadores com CRC ativo',
  },
  revisao: {
    rotulo: 'Área de atuação · 06',
    titulo: 'Revisão Tributária de 5 Anos',
    assunto: 'Revisão Tributária de 5 Anos',
    foto: './img/area-revisao-960.webp',
    alt: 'Pastas arquivísticas para auditoria de documentos fiscais',
    resumo: 'Audito até 60 meses de pagamentos e notas fiscais para identificar valores recolhidos a maior e verificar se há crédito real.',
    itens: [
      'Conferência de notas de saída por NCM para produtos monofásicos de PIS/COFINS',
      'Auditoria de apurações do Simples Nacional (PGDAS-D) e retenções na fonte',
      'Levantamento documentado dos últimos 60 meses antes de qualquer protocolo',
      'Análise de viabilidade de restituição ou compensação administrativa',
      'Parecer franco indicando se vale ou não avançar com o pedido',
    ],
    responsavel: 'Equipe Técnica CRC · 3 contadores com CRC ativo',
  },
};

const ARTIGOS_META = {
  'fator-r': {
    rotulo: 'Simples Nacional · Fator R',
    titulo: 'Como o Fator R de 28% derruba a alíquota inicial de 15,5% para 6%',
    foto: './img/artigo-fator-r-1280.webp',
    alt: 'Papéis e caneta de planejamento tributário',
    assunto: 'Fator R e Anexo III',
  },
  mei: {
    rotulo: 'MEI · Desenquadramento',
    titulo: 'Passou de R$ 81 mil no ano? Quando a saída do MEI evita cobrança retroativa',
    foto: './img/artigo-mei-1280.webp',
    alt: 'Mesa de trabalho de pequeno empreendedor',
    assunto: 'Limite do MEI e migração para ME',
  },
  regime: {
    rotulo: 'Regime Tributário',
    titulo: 'Simples ou Lucro Presumido: por que manter o regime da abertura custa caro',
    foto: './img/artigo-regime-1280.webp',
    alt: 'Sala executiva com vista da cidade',
    assunto: 'Comparativo Simples vs Presumido',
  },
  revisao: {
    rotulo: 'Revisão de 5 anos',
    titulo: 'Quando empresas do comércio pagam PIS e COFINS em dobro sem perceber',
    foto: './img/artigo-revisao-1280.webp',
    alt: 'Pastas arquivísticas de revisão fiscal',
    assunto: 'Revisão tributária de 5 anos',
  },
};

let supportsDisplayTransition;
function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    supportsDisplayTransition = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function fecharDialogComTransicao(dialog) {
  if (!dialog?.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const anims = dialog.getAnimations({ subtree: true });
    if (anims.length > 0) {
      await Promise.race([
        Promise.allSettled(anims.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 450)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  dialog.close();
}

function adicionarLightDismissFallback(dialog) {
  if ('closedBy' in HTMLDialogElement.prototype || !dialog) return;
  const fora = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressionouFora = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressionouFora = fora(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressionouFora && fora(e)) fecharDialogComTransicao(dialog);
  });
}

export function iniciarFolha({ definirAssunto }) {
  const painel = document.getElementById('painel-leitura');
  const menu = document.getElementById('menu-lateral');
  const btnMenuAbrir = document.querySelector('[data-menu-abrir]');
  const btnMenuFechar = document.querySelector('[data-menu-fechar]');

  const rotuloEl = painel?.querySelector('[data-painel-rotulo]');
  const fotoEl = painel?.querySelector('[data-painel-foto]');
  const tituloEl = painel?.querySelector('[data-painel-titulo]');
  const conteudoEl = painel?.querySelector('[data-painel-conteudo]');
  const btnFecharPainel = painel?.querySelector('[data-painel-fechar]');
  const btnCtaPainel = painel?.querySelector('[data-painel-cta]');
  const ctaTextoEl = painel?.querySelector('[data-painel-cta-texto]');

  let assuntoAtual = '';

  const prepararDialog = (dlg, onCloseExtra) => {
    if (!dlg) return;
    adicionarLightDismissFallback(dlg);
    dlg.addEventListener('cancel', (e) => {
      if (!supportsTopLayerExit()) {
        e.preventDefault();
        fecharDialogComTransicao(dlg);
      }
    });
    dlg.addEventListener('close', () => {
      dlg.removeAttribute('data-closing');
      pausarRolagem(false);
      onCloseExtra?.();
    });
  };

  prepararDialog(painel);
  prepararDialog(menu, () => btnMenuAbrir?.setAttribute('aria-expanded', 'false'));

  const abrirArea = (id) => {
    const dado = AREAS_DETALHE[id];
    if (!dado || !painel) return;
    assuntoAtual = dado.assunto;
    if (rotuloEl) rotuloEl.textContent = dado.rotulo;
    if (tituloEl) tituloEl.textContent = dado.titulo;
    if (fotoEl) {
      fotoEl.src = dado.foto;
      fotoEl.alt = dado.alt;
    }
    if (conteudoEl) {
      conteudoEl.replaceChildren();
      const p = document.createElement('p');
      p.textContent = dado.resumo;
      const h2 = document.createElement('h2');
      h2.textContent = 'O que cuidamos nesta frente';
      const ul = document.createElement('ul');
      ul.className = 'painel-lista';
      for (const item of dado.itens) {
        const li = document.createElement('li');
        li.textContent = item;
        ul.appendChild(li);
      }
      const boxResp = document.createElement('div');
      boxResp.className = 'painel-responsavel';
      const spanResp = document.createElement('span');
      spanResp.textContent = 'Responsável';
      boxResp.append(spanResp, document.createTextNode(dado.responsavel));
      conteudoEl.append(p, h2, ul, boxResp);
    }
    if (ctaTextoEl) ctaTextoEl.textContent = 'Falar sobre esta área';
    painel.scrollTop = 0;
    pausarRolagem(true);
    painel.showModal();
  };

  const abrirArtigo = (id) => {
    const meta = ARTIGOS_META[id];
    const tpl = document.getElementById(`artigo-${id}`);
    if (!meta || !tpl || !painel) return;
    assuntoAtual = meta.assunto;
    if (rotuloEl) rotuloEl.textContent = meta.rotulo;
    if (tituloEl) tituloEl.textContent = meta.titulo;
    if (fotoEl) {
      fotoEl.src = meta.foto;
      fotoEl.alt = meta.alt;
    }
    if (conteudoEl) {
      conteudoEl.replaceChildren(tpl.content.cloneNode(true));
    }
    if (ctaTextoEl) ctaTextoEl.textContent = 'Analisar esse ponto na minha empresa';
    painel.scrollTop = 0;
    pausarRolagem(true);
    painel.showModal();
  };

  btnFecharPainel?.addEventListener('click', () => fecharDialogComTransicao(painel));
  btnCtaPainel?.addEventListener('click', async () => {
    await fecharDialogComTransicao(painel);
    pausarRolagem(false);
    if (assuntoAtual) definirAssunto?.(assuntoAtual);
    irPara('#contato');
  });

  document.querySelectorAll('[data-painel-area]').forEach((el) => {
    el.addEventListener('click', () => abrirArea(el.dataset.painelArea));
  });

  document.querySelectorAll('[data-painel-artigo]').forEach((el) => {
    el.addEventListener('click', () => abrirArtigo(el.dataset.painelArtigo));
  });

  btnMenuAbrir?.addEventListener('click', () => {
    if (!menu || menu.open) return;
    pausarRolagem(true);
    btnMenuAbrir.setAttribute('aria-expanded', 'true');
    menu.showModal();
  });

  btnMenuFechar?.addEventListener('click', () => fecharDialogComTransicao(menu));

  menu?.querySelectorAll('[data-menu-link]').forEach((link) => {
    link.addEventListener('click', async (e) => {
      const href = link.getAttribute('href') || '';
      await fecharDialogComTransicao(menu);
      if (href.startsWith('#')) {
        e.preventDefault();
        irPara(href);
      }
    });
  });

  return { abrirArea, abrirArtigo };
}
