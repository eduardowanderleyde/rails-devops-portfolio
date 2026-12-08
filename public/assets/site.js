(() => {
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Revelar ao rolar
  const itens = document.querySelectorAll(".rev");
  if ("IntersectionObserver" in window && !reduzir) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    itens.forEach((el) => io.observe(el));
  } else itens.forEach((el) => el.classList.add("visto"));

  // Esteira infinita: duplica os cards até o grupo ser maior que a tela,
  // e o grupo B (cópia) faz o loop sem emenda (translateX -50%).
  const esteira = document.querySelector(".esteira");
  if (esteira && !reduzir) {
    const pista = esteira.querySelector(".esteira-pista");
    const [a, b] = pista.querySelectorAll(".esteira-grupo");
    const base = Array.from(a.children);
    const montar = () => {
      // volta ao estado original
      while (a.children.length > base.length) a.lastElementChild.remove();
      while (b.firstChild) b.firstChild.remove();
      let guard = 0;
      while (a.scrollWidth < innerWidth * 1.15 && guard++ < 6) {
        base.forEach((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.tabIndex = -1; a.appendChild(k); });
      }
      Array.from(a.children).forEach((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.tabIndex = -1; b.appendChild(k); });
      pista.style.setProperty("--dur", Math.max(25, a.scrollWidth / 55).toFixed(1) + "s");
    };
    montar();
    let t, w = innerWidth;
    addEventListener("resize", () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(montar, 250); });
  }

  document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
