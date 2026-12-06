// Workroom — lista de tarefas + Pomodoro

(() => {
  const CHAVE_TAREFAS = "workroom-tarefas";

  const form = document.getElementById("form-tarefa");
  const inputTexto = document.getElementById("nova-tarefa");
  const inputProjeto = document.getElementById("projeto-tarefa");
  const datalist = document.getElementById("lista-projetos");
  const lista = document.getElementById("lista-tarefas");
  const vazio = document.getElementById("vazio");
  const contador = document.getElementById("contador");
  const progresso = document.getElementById("progresso");
  const barra = progresso.parentElement;
  const filtrosProjeto = document.getElementById("filtros-projeto");
  const btnLimpar = document.getElementById("limpar-concluidas");

  let tarefas = lerJSON(CHAVE_TAREFAS, []);
  let filtro = "todas";
  let filtroProjeto = null;

  const salvar = () => localStorage.setItem(CHAVE_TAREFAS, JSON.stringify(tarefas));
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function projetos() {
    return [...new Set(tarefas.map((t) => t.projeto).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "pt-BR")
    );
  }

  function render() {
    const listaProjetos = projetos();
    if (filtroProjeto && !listaProjetos.includes(filtroProjeto)) filtroProjeto = null;

    // Datalist para autocompletar projetos
    datalist.innerHTML = "";
    listaProjetos.forEach((p) => datalist.append(new Option(p)));

    // Filtros por projeto
    filtrosProjeto.innerHTML = "";
    filtrosProjeto.hidden = listaProjetos.length === 0;
    if (listaProjetos.length) {
      [null, ...listaProjetos].forEach((p) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-secundario" + (p === filtroProjeto ? " ativo" : "");
        b.textContent = p ?? "Todos os projetos";
        b.setAttribute("aria-pressed", String(p === filtroProjeto));
        b.addEventListener("click", () => {
          filtroProjeto = p;
          render();
        });
        filtrosProjeto.append(b);
      });
    }

    // Lista
    const visiveis = tarefas.filter((t) => {
      if (filtro === "pendentes" && t.feita) return false;
      if (filtro === "concluidas" && !t.feita) return false;
      if (filtroProjeto && t.projeto !== filtroProjeto) return false;
      return true;
    });

    lista.innerHTML = "";
    visiveis.forEach((t) => lista.append(criarItem(t)));
    vazio.hidden = visiveis.length > 0;
    vazio.textContent = tarefas.length
      ? "Nenhuma tarefa neste filtro."
      : "Nenhuma tarefa por aqui. Que tal adicionar a primeira?";

    // Contador e progresso
    const pendentes = tarefas.filter((t) => !t.feita).length;
    const feitas = tarefas.length - pendentes;
    contador.textContent = `${pendentes} ${pendentes === 1 ? "tarefa pendente" : "tarefas pendentes"}`;
    const pct = tarefas.length ? Math.round((feitas / tarefas.length) * 100) : 0;
    progresso.style.width = pct + "%";
    barra.setAttribute("aria-valuenow", String(pct));
    btnLimpar.hidden = feitas === 0;
  }

  function criarItem(t) {
    const li = document.createElement("li");
    li.className = "tarefa" + (t.feita ? " feita" : "");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = t.feita;
    check.setAttribute("aria-label", `Marcar "${t.texto}" como concluída`);
    check.addEventListener("change", () => {
      t.feita = check.checked;
      salvar();
      render();
    });

    const texto = document.createElement("span");
    texto.className = "texto";
    texto.textContent = t.texto;
    texto.title = "Clique duas vezes para editar";
    texto.addEventListener("dblclick", () => editar(li, t, texto));

    li.append(check, texto);

    if (t.projeto) {
      const tag = document.createElement("span");
      tag.className = "tag-projeto";
      tag.textContent = t.projeto;
      li.append(tag);
    }

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "icone-btn";
    btnEditar.innerHTML = '<i class="fas fa-pen"></i>';
    btnEditar.setAttribute("aria-label", `Editar "${t.texto}"`);
    btnEditar.addEventListener("click", () => editar(li, t, texto));

    const btnExcluir = document.createElement("button");
    btnExcluir.type = "button";
    btnExcluir.className = "icone-btn";
    btnExcluir.innerHTML = '<i class="fas fa-trash"></i>';
    btnExcluir.setAttribute("aria-label", `Excluir "${t.texto}"`);
    btnExcluir.addEventListener("click", () => {
      tarefas = tarefas.filter((x) => x.id !== t.id);
      salvar();
      render();
    });

    li.append(btnEditar, btnExcluir);
    return li;
  }

  function editar(li, t, spanTexto) {
    if (li.querySelector(".editar-input")) return;
    const input = document.createElement("input");
    input.type = "text";
    input.className = "editar-input";
    input.value = t.texto;
    input.maxLength = 200;
    input.setAttribute("aria-label", "Editar tarefa");
    spanTexto.replaceWith(input);
    input.focus();
    input.select();

    let finalizado = false;
    const concluir = (salvarAlteracao) => {
      if (finalizado) return;
      finalizado = true;
      const novo = input.value.trim();
      if (salvarAlteracao && novo) {
        t.texto = novo;
        salvar();
      }
      render();
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") concluir(true);
      if (e.key === "Escape") concluir(false);
    });
    input.addEventListener("blur", () => concluir(true));
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = inputTexto.value.trim();
    if (!texto) return;
    tarefas.unshift({
      id: novoId(),
      texto,
      projeto: inputProjeto.value.trim(),
      feita: false,
      criadaEm: new Date().toISOString(),
    });
    salvar();
    inputTexto.value = "";
    inputTexto.focus();
    render();
  });

  document.querySelectorAll("[data-filtro]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.filtro === filtro));
    btn.addEventListener("click", () => {
      filtro = btn.dataset.filtro;
      document.querySelectorAll("[data-filtro]").forEach((b) => {
        b.classList.toggle("ativo", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      render();
    });
  });

  btnLimpar.addEventListener("click", () => {
    const qtd = tarefas.filter((t) => t.feita).length;
    if (!confirm(`Remover ${qtd} ${qtd === 1 ? "tarefa concluída" : "tarefas concluídas"}?`)) return;
    tarefas = tarefas.filter((t) => !t.feita);
    salvar();
    render();
  });

  // Mantém várias abas sincronizadas
  window.addEventListener("storage", (e) => {
    if (e.key === CHAVE_TAREFAS) {
      tarefas = lerJSON(CHAVE_TAREFAS, []);
      render();
    }
  });

  render();

  // ───────────────────────── Pomodoro ─────────────────────────
  const MODOS = { foco: 25 * 60, curta: 5 * 60, longa: 15 * 60 };
  const NOMES = { foco: "Foco", curta: "Pausa curta", longa: "Pausa longa" };
  const CHAVE_CICLOS = "workroom-ciclos";

  const relogio = document.getElementById("relogio");
  const btnIniciar = document.getElementById("btn-iniciar");
  const btnResetar = document.getElementById("btn-resetar");
  const textoCiclos = document.getElementById("ciclos");
  const aviso = document.getElementById("aviso-timer");
  const tituloOriginal = document.title;

  let modo = "foco";
  let restante = MODOS[modo];
  let fim = null;
  let intervalo = null;

  const hoje = () => new Date().toISOString().slice(0, 10);

  function lerCiclos() {
    const dados = lerJSON(CHAVE_CICLOS, {});
    return dados.data === hoje() ? dados.total : 0;
  }

  function somarCiclo() {
    const total = lerCiclos() + 1;
    localStorage.setItem(CHAVE_CICLOS, JSON.stringify({ data: hoje(), total }));
    return total;
  }

  function mostrarCiclos() {
    const n = lerCiclos();
    textoCiclos.textContent = `${n} ${n === 1 ? "ciclo" : "ciclos"} de foco hoje`;
  }

  const formatar = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  function atualizarRelogio() {
    relogio.textContent = formatar(restante);
    document.title = intervalo ? `${formatar(restante)} · ${NOMES[modo]}` : tituloOriginal;
  }

  function botaoIniciar(rodando) {
    btnIniciar.innerHTML = rodando
      ? '<i class="fas fa-pause"></i> Pausar'
      : '<i class="fas fa-play"></i> ' + (restante < MODOS[modo] ? "Continuar" : "Iniciar");
  }

  function tick() {
    restante = Math.max(0, Math.round((fim - Date.now()) / 1000));
    atualizarRelogio();
    if (restante === 0) terminar();
  }

  function iniciar() {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    fim = Date.now() + restante * 1000;
    intervalo = setInterval(tick, 250);
    botaoIniciar(true);
    atualizarRelogio();
  }

  function pausar() {
    clearInterval(intervalo);
    intervalo = null;
    botaoIniciar(false);
    atualizarRelogio();
  }

  function trocarModo(novo) {
    pausar();
    modo = novo;
    restante = MODOS[modo];
    document.querySelectorAll("[data-modo]").forEach((b) => {
      b.classList.toggle("ativo", b.dataset.modo === modo);
      b.setAttribute("aria-pressed", String(b.dataset.modo === modo));
    });
    botaoIniciar(false);
    atualizarRelogio();
  }

  function terminar() {
    pausar();
    tocarAlarme();
    let mensagem;
    let proximo;
    if (modo === "foco") {
      const total = somarCiclo();
      mostrarCiclos();
      proximo = total % 4 === 0 ? "longa" : "curta";
      mensagem = "Bloco de foco concluído! Hora de uma pausa.";
    } else {
      proximo = "foco";
      mensagem = "Pausa encerrada. Bora voltar ao foco!";
    }
    aviso.textContent = mensagem;
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Workroom", { body: mensagem });
    }
    trocarModo(proximo);
  }

  function tocarAlarme() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.25, 0.5].forEach((t) => {
        const osc = ctx.createOscillator();
        const ganho = ctx.createGain();
        osc.frequency.value = 880;
        ganho.gain.setValueAtTime(0.0001, ctx.currentTime + t);
        ganho.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + t + 0.02);
        ganho.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.2);
        osc.connect(ganho).connect(ctx.destination);
        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + 0.22);
      });
      setTimeout(() => ctx.close(), 1500);
    } catch {
      /* navegador sem Web Audio */
    }
  }

  btnIniciar.addEventListener("click", () => (intervalo ? pausar() : iniciar()));
  btnResetar.addEventListener("click", () => trocarModo(modo));
  document.querySelectorAll("[data-modo]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.modo === modo));
    b.addEventListener("click", () => trocarModo(b.dataset.modo));
  });

  mostrarCiclos();
  atualizarRelogio();
})();
