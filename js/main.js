{
  // ===== CONFIGURAÇÃO =====
  // Troque pelo número real (código do país + DDD + número, só dígitos).
  const WHATSAPP = "5562996653913";
  window.ME_WHATSAPP = WHATSAPP;
  const MENSAGEM = "Oi! Vim pelo site da Maçã Explosiva e quero conversar sobre identidade visual.";

  // Cada botão pode ter a própria mensagem no atributo data-msg
  document.querySelectorAll(".js-zap").forEach(a => {
    a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(a.dataset.msg || MENSAGEM);
    a.target = "_blank";
    a.rel = "noopener";
  });

  // Barra ganha um fio ao rolar
  const topo = document.getElementById("topo");
  const marcaRolagem = () => topo && topo.classList.toggle("rolou", window.scrollY > 8);
  window.addEventListener("scroll", marcaRolagem, { passive: true });
  marcaRolagem();

  // Menu no celular
  const btn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const aberto = nav.classList.toggle("aberto");
      btn.setAttribute("aria-expanded", String(aberto));
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      nav.classList.remove("aberto");
      btn.setAttribute("aria-expanded", "false");
    }));
  }


  // ===== Orçamento =====
  const form = document.getElementById("orcForm");
  // Botões dos pacotes já marcam o pacote no formulário
  document.querySelectorAll("[data-pacote]").forEach(b => b.addEventListener("click", () => {
    if (!form) return;
    const r = form.querySelector('input[name="pacote"][value="' + b.dataset.pacote + '"]');
    if (r) r.checked = true;
  }));
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const d = new FormData(form);
      const v = k => String(d.get(k) || "").trim();
      const erro = document.getElementById("orcErro");
      if (!v("nome") || !v("loja")) { erro.hidden = false; return; }
      erro.hidden = true;
      const linhas = ["Olá! Vim pelo site da Maçã Explosiva e gostaria de um orçamento.", "", "Nome: " + v("nome"), "Loja: " + v("loja")];
      if (v("segmento")) linhas.push("Segmento: " + v("segmento"));
      if (v("link")) linhas.push("Link: " + v("link"));
      linhas.push("Pacote de interesse: " + v("pacote"));
      if (v("mensagem")) linhas.push("", "Sobre o negócio: " + v("mensagem"));
      const url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(linhas.join("\n"));
      const link = document.getElementById("orcLink");
      link.href = url;
      document.getElementById("orcOk").hidden = false;
      try { window.open(url, "_blank", "noopener"); } catch (_) {}
    });
  }

  // Ano no rodapé
  document.querySelectorAll(".ano").forEach(el => { el.textContent = String(new Date().getFullYear()); });
}
