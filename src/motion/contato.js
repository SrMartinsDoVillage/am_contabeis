/* 08 — Contato: assunto selecionado, chips rápidos, copiar e links de WhatsApp, mailto e Gmail */
const EMAIL = 'eusouanton@gmail.com';
const WA_BASE = 'https://api.whatsapp.com/send?phone=5531971743868&text=';
const EMAIL_BASE = `mailto:${EMAIL}?subject=`;
const GMAIL_BASE = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(EMAIL)}&su=`;

export function iniciarContato() {
  const box = document.querySelector('[data-assunto-box]');
  const nomeEl = document.querySelector('[data-assunto-nome]');
  const limparBtn = document.querySelector('[data-assunto-limpar]');
  const waLink = document.querySelector('[data-contato-wa]');
  const mailLink = document.querySelector('[data-contato-email]');
  const gmailLink = document.querySelector('[data-contato-gmail]');
  const retornoBox = document.querySelector('[data-contato-retorno]');
  const retornoTexto = document.querySelector('[data-contato-retorno-texto]');
  const chips = [...document.querySelectorAll('[data-assunto-chip]')];
  const copiarBtns = [...document.querySelectorAll('[data-copiar]')];

  let assuntoAtual = '';

  const atualizarLinks = (assunto) => {
    const subj = assunto ? `AM Contábeis — ${assunto}` : 'Contato pelo site AM Contábeis';
    const body = assunto
      ? `Olá Antônio,\n\nGostaria de conversar sobre: ${assunto}.\n\n`
      : 'Olá Antônio,\n\n';

    if (waLink) {
      const msg = assunto
        ? `Olá Antônio! Vim pelo site da AM Contábeis com dúvida sobre: ${assunto}.`
        : 'Olá Antônio! Vim pelo site da AM Contábeis e quero conversar sobre a minha empresa.';
      waLink.href = WA_BASE + encodeURIComponent(msg);
    }
    if (mailLink) {
      mailLink.href = `${EMAIL_BASE}${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    }
    if (gmailLink) {
      gmailLink.href = `${GMAIL_BASE}${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    }
  };

  const definirAssunto = (assunto) => {
    assuntoAtual = assunto || '';
    if (box && nomeEl) {
      if (assuntoAtual) {
        nomeEl.textContent = assuntoAtual;
        box.hidden = false;
      } else {
        nomeEl.textContent = '';
        box.hidden = true;
      }
    }
    chips.forEach((chip) => {
      const ativo = chip.dataset.assuntoChip === assuntoAtual;
      chip.classList.toggle('ativo', ativo);
      chip.setAttribute('aria-pressed', ativo ? 'true' : 'false');
    });
    atualizarLinks(assuntoAtual);
  };

  const mostrarRetorno = (msg, comGmail = false) => {
    if (!retornoBox || !retornoTexto) return;
    retornoTexto.textContent = msg;
    if (gmailLink) gmailLink.hidden = !comGmail;
    retornoBox.hidden = false;
  };

  const copiarTexto = async (valor) => {
    try {
      await navigator.clipboard?.writeText(valor);
      return true;
    } catch {
      return false;
    }
  };

  limparBtn?.addEventListener('click', () => definirAssunto(''));

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const valor = chip.dataset.assuntoChip || '';
      definirAssunto(assuntoAtual === valor ? '' : valor);
    });
  });

  document.querySelectorAll('[data-assunto-link]').forEach((link) => {
    link.addEventListener('click', () => {
      definirAssunto(link.dataset.assuntoLink || '');
    });
  });

  copiarBtns.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const valor = btn.dataset.copiar || '';
      const ok = await copiarTexto(valor);
      const original = btn.textContent;
      btn.textContent = ok ? 'Copiado' : 'Selecionar';
      mostrarRetorno(
        ok ? `Copiado: ${valor}` : `Endereço: ${valor}`,
        valor.includes('@'),
      );
      setTimeout(() => {
        btn.textContent = original;
      }, 2200);
    });
  });

  mailLink?.addEventListener('click', async () => {
    const ok = await copiarTexto(EMAIL);
    mostrarRetorno(
      ok
        ? `E-mail ${EMAIL} copiado. Se não abrir um aplicativo de e-mail, use o link ao lado:`
        : `E-mail para contato: ${EMAIL}`,
      true,
    );
  });

  try {
    const assuntoUrl = new URLSearchParams(window.location.search).get('assunto');
    if (assuntoUrl) definirAssunto(assuntoUrl);
  } catch {
    /* URL sem query válida */
  }

  return { definirAssunto };
}
