// Workroom — estações de música e sons ambientes

(() => {
  // Estações com "id" tocam incorporadas; as demais abrem a busca no YouTube/Spotify.
  const ESTACOES = [
    {
      nome: "Lo-fi para estudar",
      descricao: "Batidas tranquilas, ao vivo, 24 horas por dia.",
      icone: "fas fa-mug-hot",
      id: "jfKfPfyJRdk",
      busca: "lofi hip hop beats to study",
    },
    {
      nome: "Lo-fi para relaxar",
      descricao: "Ainda mais calmo, para o fim do expediente.",
      icone: "fas fa-moon",
      id: "rUxyKA_-grg",
      busca: "lofi beats to sleep chill",
    },
    {
      nome: "Synthwave",
      descricao: "Sintetizadores retrô para ganhar ritmo.",
      icone: "fas fa-wave-square",
      id: "4xDzrJKXOOY",
      busca: "synthwave radio",
    },
    {
      nome: "Rock relaxante",
      descricao: "Acústicos e baladas de rock para trabalhar sem pressa.",
      icone: "fas fa-guitar",
      busca: "rock relaxante acústico",
    },
    {
      nome: "Jazz instrumental",
      descricao: "Piano, contrabaixo e café.",
      icone: "fas fa-music",
      busca: "jazz instrumental para trabalhar",
    },
    {
      nome: "Clássica para foco",
      descricao: "Bach, Debussy e companhia.",
      icone: "fas fa-feather",
      busca: "música clássica para concentração",
    },
  ];

  const containerEstacoes = document.getElementById("estacoes");
  const frame = document.getElementById("player-frame");
  const tocando = document.getElementById("tocando-agora");
  const linksExternos = document.getElementById("links-externos");
  const formLink = document.getElementById("form-link");
  const inputLink = document.getElementById("link-youtube");
  const msgLink = document.getElementById("msg-link");

  const urlYoutube = (termo) =>
    "https://www.youtube.com/results?search_query=" + encodeURIComponent(termo);
  const urlSpotify = (termo) => "https://open.spotify.com/search/" + encodeURIComponent(termo);

  function linkExterno(href, icone, texto) {
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.className = "btn btn-secundario";
    a.innerHTML = `<i class="${icone}"></i> `;
    a.append(texto);
    return a;
  }

  function embed(videoId, titulo) {
    frame.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
    iframe.title = titulo;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;
    frame.append(iframe);
  }

  function marcarAtiva(botao) {
    containerEstacoes.querySelectorAll(".estacao").forEach((b) => {
      b.classList.toggle("ativo", b === botao);
      b.setAttribute("aria-pressed", String(b === botao));
    });
  }

  function tocar(estacao, botao) {
    marcarAtiva(botao);
    linksExternos.innerHTML = "";

    if (estacao.id) {
      embed(estacao.id, estacao.nome);
      tocando.innerHTML = "Tocando agora: <strong></strong>";
      tocando.querySelector("strong").textContent = estacao.nome;
      linksExternos.append(
        linkExterno(`https://www.youtube.com/watch?v=${estacao.id}`, "fab fa-youtube", "Abrir no YouTube")
      );
    } else {
      frame.innerHTML = "";
      const aviso = document.createElement("span");
      aviso.textContent = `${estacao.nome}: escolha onde ouvir pelos botões abaixo.`;
      frame.append(aviso);
      tocando.innerHTML = "Estação: <strong></strong>";
      tocando.querySelector("strong").textContent = estacao.nome;
      linksExternos.append(
        linkExterno(urlYoutube(estacao.busca), "fab fa-youtube", "Ouvir no YouTube")
      );
    }
    linksExternos.append(linkExterno(urlSpotify(estacao.busca), "fab fa-spotify", "Ouvir no Spotify"));
    localStorage.setItem("workroom-ultima-estacao", estacao.nome);
  }

  ESTACOES.forEach((estacao) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "estacao";
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<i class="${estacao.icone}"></i><strong></strong><span></span>`;
    b.querySelector("strong").textContent = estacao.nome;
    b.querySelector("span").textContent = estacao.descricao;
    b.addEventListener("click", () => tocar(estacao, b));
    containerEstacoes.append(b);
  });

  // Mostra a última estação escolhida como sugestão (sem dar autoplay)
  const ultima = localStorage.getItem("workroom-ultima-estacao");
  if (ultima && ESTACOES.some((e) => e.nome === ultima)) {
    tocando.textContent = `Última estação ouvida: ${ultima}.`;
  }

  // Tocar um link qualquer do YouTube
  function extrairIdYoutube(texto) {
    try {
      const url = new URL(texto.trim());
      const host = url.hostname.replace(/^www\.|^m\./, "");
      if (host === "youtu.be") return url.pathname.slice(1, 12);
      if (host === "youtube.com" || host === "music.youtube.com") {
        if (url.searchParams.get("v")) return url.searchParams.get("v");
        const partes = url.pathname.split("/").filter(Boolean);
        if (["embed", "live", "shorts"].includes(partes[0])) return partes[1];
      }
    } catch {
      /* não é uma URL */
    }
    return null;
  }

  formLink.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = extrairIdYoutube(inputLink.value);
    if (!id || !/^[\w-]{11}$/.test(id)) {
      msgLink.textContent = "Esse link não parece ser de um vídeo do YouTube.";
      msgLink.className = "msg-form erro";
      return;
    }
    msgLink.textContent = "";
    marcarAtiva(null);
    embed(id, "Vídeo do YouTube");
    tocando.textContent = "Tocando o seu link.";
    linksExternos.innerHTML = "";
    linksExternos.append(
      linkExterno(`https://www.youtube.com/watch?v=${id}`, "fab fa-youtube", "Abrir no YouTube")
    );
    inputLink.value = "";
  });

  // ───────────────────── Sons ambientes (Web Audio) ─────────────────────
  const SONS = [
    { chave: "chuva", nome: "Chuva", icone: "fas fa-cloud-rain" },
    { chave: "mar", nome: "Ondas do mar", icone: "fas fa-water" },
    { chave: "vento", nome: "Vento", icone: "fas fa-wind" },
    { chave: "ruido", nome: "Ruído branco", icone: "fas fa-signal" },
  ];

  let ctx = null;
  const ativos = {};

  function contexto() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function bufferRuido(ac, tipo) {
    const tamanho = ac.sampleRate * 4;
    const buffer = ac.createBuffer(2, tamanho, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const dados = buffer.getChannelData(c);
      let ultimo = 0;
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < tamanho; i++) {
        const branco = Math.random() * 2 - 1;
        if (tipo === "marrom") {
          ultimo = (ultimo + 0.02 * branco) / 1.02;
          dados[i] = ultimo * 3.5;
        } else if (tipo === "rosa") {
          b0 = 0.99886 * b0 + branco * 0.0555179;
          b1 = 0.99332 * b1 + branco * 0.0750759;
          b2 = 0.969 * b2 + branco * 0.153852;
          b3 = 0.8665 * b3 + branco * 0.3104856;
          b4 = 0.55 * b4 + branco * 0.5329522;
          b5 = -0.7616 * b5 - branco * 0.016898;
          dados[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + branco * 0.5362) * 0.11;
          b6 = branco * 0.115926;
        } else {
          dados[i] = branco * 0.5;
        }
      }
    }
    return buffer;
  }

  function criarSom(chave, volume) {
    const ac = contexto();
    const saida = ac.createGain();
    saida.gain.value = volume;
    saida.connect(ac.destination);

    const fonte = ac.createBufferSource();
    fonte.loop = true;
    const extras = [];

    if (chave === "chuva") {
      fonte.buffer = bufferRuido(ac, "rosa");
      const passaAlta = ac.createBiquadFilter();
      passaAlta.type = "highpass";
      passaAlta.frequency.value = 400;
      const passaBaixa = ac.createBiquadFilter();
      passaBaixa.type = "lowpass";
      passaBaixa.frequency.value = 7000;
      fonte.connect(passaAlta).connect(passaBaixa).connect(saida);
    } else if (chave === "mar") {
      fonte.buffer = bufferRuido(ac, "marrom");
      const filtro = ac.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.value = 600;
      const onda = ac.createGain();
      onda.gain.value = 0.5;
      const lfo = ac.createOscillator();
      lfo.frequency.value = 0.08; // uma onda a cada ~12 s
      const lfoGanho = ac.createGain();
      lfoGanho.gain.value = 0.45;
      lfo.connect(lfoGanho).connect(onda.gain);
      lfo.start();
      extras.push(lfo);
      fonte.connect(filtro).connect(onda).connect(saida);
    } else if (chave === "vento") {
      fonte.buffer = bufferRuido(ac, "rosa");
      const filtro = ac.createBiquadFilter();
      filtro.type = "bandpass";
      filtro.frequency.value = 500;
      filtro.Q.value = 0.8;
      const lfo = ac.createOscillator();
      lfo.frequency.value = 0.15;
      const lfoGanho = ac.createGain();
      lfoGanho.gain.value = 300;
      lfo.connect(lfoGanho).connect(filtro.frequency);
      lfo.start();
      extras.push(lfo);
      fonte.connect(filtro).connect(saida);
    } else {
      fonte.buffer = bufferRuido(ac, "branco");
      const filtro = ac.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.value = 9000;
      fonte.connect(filtro).connect(saida);
      saida.gain.value = volume * 0.6;
    }

    fonte.start();
    return {
      saida,
      fator: chave === "ruido" ? 0.6 : 1,
      parar() {
        fonte.stop();
        extras.forEach((n) => n.stop());
        saida.disconnect();
      },
    };
  }

  const containerSons = document.getElementById("sons");

  SONS.forEach((som) => {
    const card = document.createElement("div");
    card.className = "som";
    card.innerHTML = `
      <div class="som-topo">
        <strong><i class="${som.icone}"></i> <span></span></strong>
        <button type="button" class="btn-secundario" aria-pressed="false">Ligar</button>
      </div>
      <label class="sr-only" for="vol-${som.chave}">Volume</label>
      <input type="range" id="vol-${som.chave}" min="0" max="1" step="0.01" value="0.5">`;
    card.querySelector("strong span").textContent = som.nome;

    const btn = card.querySelector("button");
    const volume = card.querySelector("input");
    volume.setAttribute("aria-label", `Volume de ${som.nome}`);

    btn.addEventListener("click", () => {
      if (ativos[som.chave]) {
        ativos[som.chave].parar();
        delete ativos[som.chave];
        btn.textContent = "Ligar";
        btn.classList.remove("ativo");
        btn.setAttribute("aria-pressed", "false");
      } else {
        try {
          ativos[som.chave] = criarSom(som.chave, Number(volume.value));
          btn.textContent = "Desligar";
          btn.classList.add("ativo");
          btn.setAttribute("aria-pressed", "true");
        } catch {
          btn.textContent = "Indisponível";
          btn.disabled = true;
        }
      }
    });

    volume.addEventListener("input", () => {
      const ativo = ativos[som.chave];
      if (ativo) ativo.saida.gain.setTargetAtTime(Number(volume.value) * ativo.fator, ctx.currentTime, 0.05);
    });

    containerSons.append(card);
  });
})();
