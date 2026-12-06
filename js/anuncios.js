// Workroom — espaços de anúncio, consentimento de cookies e apoio

(() => {
  const config = window.WORKROOM_CONFIG || {};
  const adsense = config.adsense || {};
  const patrocinador = config.patrocinador || {};
  const apoio = config.apoio || {};
  const CHAVE_CONSENTIMENTO = "workroom-consentimento";

  const temAdsense = Boolean(adsense.cliente);

  // ───────────────────── Espaços de anúncio ─────────────────────
  function rotulo() {
    const span = document.createElement("span");
    span.className = "anuncio-rotulo";
    span.textContent = "Publicidade";
    return span;
  }

  function linkSeguro(url) {
    if (!url || typeof url !== "string") return null;
    try {
      const u = new URL(url, location.href);
      return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
    } catch {
      return null;
    }
  }

  function renderPatrocinador(slot) {
    const href = linkSeguro(patrocinador.link);
    const el = document.createElement(href ? "a" : "div");
    el.className = "anuncio-conteudo";
    if (href) {
      el.href = href;
      el.target = "_blank";
      el.rel = "sponsored noopener";
    }
    if (patrocinador.imagem) {
      const img = document.createElement("img");
      img.src = patrocinador.imagem;
      img.alt = patrocinador.nome || "Patrocinador";
      img.loading = "lazy";
      el.append(img);
    }
    const texto = document.createElement("div");
    const nome = document.createElement("strong");
    nome.textContent = patrocinador.nome;
    const desc = document.createElement("span");
    desc.textContent = patrocinador.texto;
    texto.append(nome, desc);
    el.append(texto);
    slot.replaceChildren(rotulo(), el);
  }

  function renderCasa(slot) {
    // Anúncio da própria casa: vende o espaço enquanto não há anunciante.
    const a = document.createElement("a");
    a.className = "anuncio-conteudo anuncio-casa";
    a.href = "anuncie.html";
    a.innerHTML =
      '<i class="fas fa-bullhorn" aria-hidden="true"></i>' +
      "<div><strong>Seu anúncio aqui</strong>" +
      "<span>Apareça para quem está focado em trabalhar e estudar. Saiba como anunciar →</span></div>";
    slot.replaceChildren(rotulo(), a);
  }

  let scriptAdsense = null;
  function carregarAdsense(personalizado) {
    if (scriptAdsense) return;
    window.adsbygoogle = window.adsbygoogle || [];
    if (!personalizado) window.adsbygoogle.requestNonPersonalizedAds = 1;
    scriptAdsense = document.createElement("script");
    scriptAdsense.async = true;
    scriptAdsense.crossOrigin = "anonymous";
    scriptAdsense.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      encodeURIComponent(adsense.cliente);
    document.head.append(scriptAdsense);
  }

  function renderAdsense(slot, idBloco) {
    const ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.dataset.adClient = adsense.cliente;
    ins.dataset.adSlot = idBloco;
    ins.dataset.adFormat = "auto";
    ins.dataset.fullWidthResponsive = "true";
    slot.replaceChildren(rotulo(), ins);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      renderCasa(slot);
    }
  }

  function preencherEspacos() {
    const consentimento = localStorage.getItem(CHAVE_CONSENTIMENTO);
    document.querySelectorAll("[data-anuncio]").forEach((slot) => {
      const idBloco = (adsense.blocos || {})[slot.dataset.anuncio];
      if (patrocinador.ativo && patrocinador.nome) {
        renderPatrocinador(slot);
      } else if (temAdsense && idBloco && consentimento) {
        carregarAdsense(consentimento === "aceito");
        renderAdsense(slot, idBloco);
      } else {
        renderCasa(slot);
      }
    });
  }

  // ───────────────────── Aviso de cookies ─────────────────────
  // Só aparece quando há AdSense configurado (é ele quem usa cookies de terceiros).
  function avisoCookies() {
    if (!temAdsense || localStorage.getItem(CHAVE_CONSENTIMENTO)) return;

    const aviso = document.createElement("div");
    aviso.className = "aviso-cookies";
    aviso.setAttribute("role", "dialog");
    aviso.setAttribute("aria-label", "Aviso de cookies");
    aviso.innerHTML = `
      <p>Usamos cookies do Google AdSense para exibir anúncios que mantêm a Workroom gratuita.
      Você pode aceitar anúncios personalizados ou ver apenas anúncios genéricos.
      <a href="privacidade.html">Saiba mais</a>.</p>
      <div class="aviso-botoes">
        <button type="button" class="btn-secundario" data-escolha="recusado">Só genéricos</button>
        <button type="button" data-escolha="aceito">Aceitar</button>
      </div>`;
    aviso.querySelectorAll("[data-escolha]").forEach((b) =>
      b.addEventListener("click", () => {
        localStorage.setItem(CHAVE_CONSENTIMENTO, b.dataset.escolha);
        aviso.remove();
        preencherEspacos();
      })
    );
    document.body.append(aviso);
  }

  // Link no rodapé para rever a escolha
  document.querySelectorAll("[data-rever-cookies]").forEach((link) => {
    if (!temAdsense) {
      link.hidden = true;
      return;
    }
    link.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.removeItem(CHAVE_CONSENTIMENTO);
      location.reload();
    });
  });

  // ───────────────────── Apoio (Pix / link) ─────────────────────
  function blocoApoio() {
    document.querySelectorAll("[data-apoio]").forEach((secao) => {
      const temPix = Boolean(apoio.chavePix);
      const href = linkSeguro(apoio.link);
      if (!temPix && !href) {
        secao.hidden = true;
        return;
      }
      secao.hidden = false;
      const acoes = secao.querySelector(".apoio-acoes");
      acoes.innerHTML = "";

      if (temPix) {
        const caixa = document.createElement("div");
        caixa.className = "pix";
        const info = document.createElement("div");
        info.innerHTML = '<span class="pix-rotulo"><i class="fas fa-qrcode" aria-hidden="true"></i> Chave Pix</span>';
        const chave = document.createElement("code");
        chave.textContent = apoio.chavePix;
        info.append(chave);
        if (apoio.nomePix) {
          const nome = document.createElement("small");
          nome.textContent = apoio.nomePix;
          info.append(nome);
        }
        const btn = document.createElement("button");
        btn.type = "button";
        btn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i> Copiar chave';
        btn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(apoio.chavePix);
            btn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Copiada!';
          } catch {
            btn.textContent = "Copie a chave acima";
          }
          setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-copy" aria-hidden="true"></i> Copiar chave';
          }, 2500);
        });
        caixa.append(info, btn);
        acoes.append(caixa);
      }

      if (href) {
        const a = document.createElement("a");
        a.className = "btn btn-secundario";
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener";
        a.innerHTML = '<i class="fas fa-mug-hot" aria-hidden="true"></i> Pague um café';
        acoes.append(a);
      }
    });
  }

  preencherEspacos();
  avisoCookies();
  blocoApoio();
})();
