/* 08 — Contato: gerencia o assunto selecionado e atualiza os links de WhatsApp e e-mail */
const WA_BASE = 'https://api.whatsapp.com/send?phone=5531971743868&text=';
const EMAIL_BASE = 'mailto:amintegratedsolutions2@gmail.com?subject=';

export function iniciarContato() {
  const box = document.querySelector('[data-assunto-box]');
  const nomeEl = document.querySelector('[data-assunto-nome]');
  const limparBtn = document.querySelector('[data-assunto-limpar]');
  const waLink = document.querySelector('[data-contato-wa]');
  const mailLink = document.querySelector('[data-contato-email]');

  const atualizarLinks = (assunto) => {
    if (waLink) {
      const msg = assunto
        ? `Olá Antônio! Vim pelo site da AM Contábeis com dúvida sobre: ${assunto}.`
        : 'Olá Antônio! Vim pelo site da AM Contábeis e quero conversar sobre a minha empresa.';
      waLink.href = WA_BASE + encodeURIComponent(msg);
    }
    if (mailLink) {
      const subj = assunto ? `AM Contábeis — ${assunto}` : 'Contato pelo site AM Contábeis';
      const body = assunto
        ? `Olá Antônio,\n\nGostaria de conversar sobre: ${assunto}.\n\n`
        : 'Olá Antônio,\n\n';
      mailLink.href = `${EMAIL_BASE}${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    }
  };

  const definirAssunto = (assunto) => {
    if (!box || !nomeEl) return;
    if (assunto) {
      nomeEl.textContent = assunto;
      box.hidden = false;
    } else {
      nomeEl.textContent = '';
      box.hidden = true;
    }
    atualizarLinks(assunto);
  };

  limparBtn?.addEventListener('click', () => definirAssunto(''));

  document.querySelectorAll('[data-assunto-link]').forEach((link) => {
    link.addEventListener('click', () => {
      definirAssunto(link.dataset.assuntoLink || '');
    });
  });

  return { definirAssunto };
}
