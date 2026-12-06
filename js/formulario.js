{
  // Formulário de briefing: salva no navegador, mostra perguntas condicionais
  // e envia as respostas por e-mail (Web3Forms), sem mostrar o endereço no site.
  // ===== CONFIGURAÇÃO DO ENVIO =====
  // Crie a chave gratuita em https://web3forms.com com o e-mail que vai receber
  // os formulários e cole aqui. O e-mail não aparece no site.
  const WEB3FORMS_KEY = "";

  const form = document.getElementById("briefing");
  if (form) {
    const CHAVE = "me-briefing-v1";
    const NIVEIS = (a, b) => ["muito " + a, "mais " + a, "no meio", "mais " + b, "muito " + b];

    // ---------- salvar e restaurar ----------
    const salvar = () => {
      const dados = {};
      form.querySelectorAll("input, textarea").forEach(el => {
        if (!el.name) return;
        if (el.type === "radio") { if (el.checked) dados[el.name] = el.value; }
        else if (el.type === "checkbox") { (dados[el.name] = dados[el.name] || []); if (el.checked) dados[el.name].push(el.value); }
        else dados[el.name] = el.value;
      });
      try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (_) {}
    };
    const restaurar = () => {
      let dados = null;
      try { dados = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (_) {}
      if (!dados) return;
      form.querySelectorAll("input, textarea").forEach(el => {
        const v = dados[el.name];
        if (v === undefined) return;
        if (el.type === "radio") el.checked = el.value === v;
        else if (el.type === "checkbox") el.checked = Array.isArray(v) && v.includes(el.value);
        else el.value = v;
      });
    };

    // ---------- regras de exibição ----------
    const valorRadio = nome => { const r = form.querySelector('input[name="' + nome + '"]:checked'); return r ? r.value : ""; };
    const atualizar = () => {
      form.querySelectorAll("[data-if]").forEach(q => {
        const [nome, valor] = q.dataset.if.split("=");
        q.hidden = valorRadio(nome) !== valor;
      });
      const completo = valorRadio("pacote") === "Completo";
      document.querySelectorAll("[data-se-completo]").forEach(el => { el.hidden = !completo; });
      form.querySelectorAll(".q[data-max]").forEach(q => {
        const max = Number(q.dataset.max);
        const caixas = [...q.querySelectorAll('input[type="checkbox"]')];
        const n = caixas.filter(c => c.checked).length;
        caixas.forEach(c => { c.disabled = !c.checked && n >= max; });
        const conta = q.querySelector(".conta");
        if (conta) conta.textContent = n >= max ? "Pronto: " + max + " palavras escolhidas." : "Escolha até " + max + " (" + n + " de " + max + ").";
      });
    };

    // ---------- montar o texto ----------
    const resposta = q => {
      const t = q.dataset.tipo;
      const partes = [];
      q.querySelectorAll('input[type="text"], textarea').forEach(el => {
        const v = el.value.trim();
        if (!v) return;
        const rot = el.name.endsWith("o") ? "Outro: " : el.name.endsWith("t") ? "Por quê: " : "";
        partes.push(rot + v);
      });
      const marcados = [...q.querySelectorAll('input[type="radio"]:checked, input[type="checkbox"]:checked')].map(i => i.value);
      if (marcados.length) { if (t === "text+radio") partes.push(marcados.join(", ")); else partes.unshift(marcados.join(", ")); }
      const faixas = [...q.querySelectorAll('input[type="range"]')];
      if (t === "pares" && faixas.some(r => r.value !== "3")) {
        faixas.forEach(r => {
          partes.push(r.dataset.a + " ↔ " + r.dataset.b + ": " + NIVEIS(r.dataset.a, r.dataset.b)[Number(r.value) - 1]);
        });
      }
      return partes.join("\n");
    };
    const montarTexto = () => {
      const linhas = ["BRIEFING · MAÇÃ EXPLOSIVA"];
      form.querySelectorAll(".b-sec").forEach(sec => {
        if (sec.hidden) return;
        const bloco = [];
        sec.querySelectorAll(".q").forEach(q => {
          if (q.hidden) return;
          const r = resposta(q);
          if (!r) return;
          const num = /^\d+$/.test(q.dataset.q) ? q.dataset.q + ". " : "";
          bloco.push(num + q.dataset.label + "\n" + r);
        });
        if (bloco.length) linhas.push("", "", "· " + sec.dataset.titulo.toUpperCase() + " ·", "", bloco.join("\n\n"));
      });
      return linhas.join("\n");
    };

    // ---------- ações ----------
    const erro = document.getElementById("bErro");
    const ok = document.getElementById("bOk");
    const botao = document.getElementById("bEnviar");
    const campo = n => form.querySelector('[name="' + n + '"]').value.trim();
    const valido = () => {
      const faltando = ["qa", "qw", "q01"].find(n => !campo(n));
      const semPacote = !valorRadio("pacote");
      erro.hidden = !(faltando || semPacote);
      if (faltando) { form.querySelector('[name="' + faltando + '"]').focus(); return false; }
      if (semPacote) { form.querySelector('[name="pacote"]').focus(); return false; }
      return true;
    };

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!valido()) return;
      if (form.querySelector('[name="botcheck"]').checked) return;
      ok.hidden = false;
      if (!WEB3FORMS_KEY) {
        ok.textContent = "Modo de teste: o envio ainda não está configurado, então as respostas não foram enviadas.";
        return;
      }
      botao.disabled = true;
      botao.textContent = "Enviando…";
      ok.textContent = "";
      try {
        const resp = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: "Novo briefing: " + campo("q01") + " (" + valorRadio("pacote") + ")",
            from_name: "Site Maçã Explosiva",
            Nome: campo("qa"),
            WhatsApp: campo("qw"),
            Loja: campo("q01"),
            Pacote: valorRadio("pacote"),
            Respostas: montarTexto()
          })
        });
        const dados = await resp.json().catch(() => ({}));
        if (!resp.ok || dados.success === false) throw new Error("falha");
        try { localStorage.removeItem(CHAVE); } catch (_) {}
        const caixa = form.querySelector(".b-envio");
        caixa.classList.add("enviado");
        caixa.querySelector("h2").textContent = "Recebemos as suas respostas!";
        caixa.querySelector("p").textContent = "Obrigado, " + campo("qa").split(" ")[0] + ". O seu projeto já começou: vamos analisar tudo com cuidado e entrar em contato pelo WhatsApp para apresentar o esboço da sua nova identidade.";
        botao.hidden = true;
        ok.hidden = true;
        erro.hidden = true;
      } catch (_) {
        ok.textContent = "Não foi possível enviar agora. Suas respostas continuam salvas: tente de novo em alguns minutos.";
        botao.disabled = false;
        botao.textContent = "Enviar respostas";
      }
    });

    const limpar = document.getElementById("bLimpar");
    let confirmar = false;
    limpar.addEventListener("click", () => {
      if (!confirmar) { confirmar = true; limpar.textContent = "Clique de novo para apagar tudo"; setTimeout(() => { confirmar = false; limpar.textContent = "Apagar respostas e começar de novo"; }, 4000); return; }
      form.reset();
      try { localStorage.removeItem(CHAVE); } catch (_) {}
      confirmar = false; limpar.textContent = "Apagar respostas e começar de novo";
      ok.hidden = true; erro.hidden = true;
      atualizar();
      window.scrollTo({ top: 0 });
    });

    let t;
    form.addEventListener("input", () => { atualizar(); clearTimeout(t); t = setTimeout(salvar, 400); });
    form.addEventListener("change", () => { atualizar(); salvar(); });

    restaurar();
    atualizar();
  }
}
