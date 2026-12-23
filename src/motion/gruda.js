/* Ajuste leve do rodapé sem recálculo de layout nem invalidar estilos durante a rolagem */
export function iniciarGruda() {
  const rodape = document.querySelector('[data-rodape]');
  if (!rodape) return;

  const ajustarRodape = () => {
    const cabe = rodape.offsetHeight <= window.innerHeight * 0.72;
    rodape.classList.toggle('rodape-solto', !cabe);
  };

  ajustarRodape();
  window.addEventListener('resize', ajustarRodape, { passive: true });
}
