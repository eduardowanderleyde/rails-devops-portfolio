(() => {
  // Indicador de status: consulta de verdade a rota /up desta aplicação.
  const pill = document.querySelector("[data-status]");
  const txt = document.querySelector("[data-status-texto]");
  const term = document.querySelector("[data-terminal-status]");
  if (pill && txt) {
    const t0 = performance.now();
    fetch("/up", { cache: "no-store" })
      .then((r) => {
        const ms = Math.round(performance.now() - t0);
        const ok = r.ok;
        pill.classList.add(ok ? "ok" : "erro");
        txt.textContent = ok ? `online · /up ${r.status} · ${ms} ms` : `/up ${r.status}`;
        if (term) term.textContent = `HTTP ${r.status} ${ok ? "OK" : ""} · ${ms} ms`.replace("  ", " ");
      })
      .catch(() => {
        pill.classList.add("erro");
        txt.textContent = "sem resposta de /up";
        if (term) term.textContent = "sem resposta";
      });
  }
  document.querySelectorAll("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
