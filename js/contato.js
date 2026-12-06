// Workroom — validação do formulário de contato

(() => {
  const form = document.getElementById("form-contato");
  const msg = document.getElementById("msg-contato");
  const emailDestino = ((window.WORKROOM_CONFIG || {}).emailContato || "").trim();

  // Mostra o e-mail de contato, se configurado
  if (emailDestino) {
    const link = document.getElementById("link-email");
    link.href = "mailto:" + emailDestino;
    link.textContent = emailDestino;
    document.getElementById("info-email").hidden = false;
  }

  // Pré-seleciona o assunto vindo da URL (ex.: contato.html?assunto=Parcerias)
  const assuntoUrl = new URLSearchParams(location.search).get("assunto");
  if (assuntoUrl) {
    const opcao = [...form.elements.assunto.options].find((o) => o.value === assuntoUrl);
    if (opcao) form.elements.assunto.value = opcao.value;
  }

  const regras = {
    nome: (v) => (v.length >= 2 ? "" : "Informe seu nome."),
    email: (v) => (emailValido(v) ? "" : "Informe um e-mail válido."),
    assunto: (v) => (v ? "" : "Escolha um assunto."),
    mensagem: (v) => (v.length >= 10 ? "" : "Escreva pelo menos 10 caracteres."),
  };

  function validarCampo(nome) {
    const campo = form.elements[nome];
    const erro = regras[nome](campo.value.trim());
    const wrapper = campo.closest(".campo");
    wrapper.classList.toggle("invalido", Boolean(erro));
    campo.setAttribute("aria-invalid", String(Boolean(erro)));
    campo.setAttribute("aria-describedby", `erro-${nome}`);
    document.getElementById(`erro-${nome}`).textContent = erro;
    return !erro;
  }

  Object.keys(regras).forEach((nome) => {
    const campo = form.elements[nome];
    campo.addEventListener("blur", () => validarCampo(nome));
    campo.addEventListener("input", () => {
      if (campo.closest(".campo").classList.contains("invalido")) validarCampo(nome);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nomes = Object.keys(regras);
    const validos = nomes.map(validarCampo);

    if (validos.includes(false)) {
      msg.textContent = "Confira os campos destacados.";
      msg.className = "msg-form erro";
      form.elements[nomes[validos.indexOf(false)]].focus();
      return;
    }

    const dados = Object.fromEntries(new FormData(form));
    const nome = dados.nome.trim();
    const email = dados.email.trim();

    if (emailDestino) {
      // Abre o programa de e-mail do visitante com a mensagem pronta.
      const assunto = `[Workroom] ${dados.assunto}: ${nome}`;
      const corpo = `${dados.mensagem.trim()}\n\n—\n${nome}\n${email}`;
      location.href =
        `mailto:${emailDestino}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
      msg.textContent = `Abrimos seu programa de e-mail com a mensagem pronta. Se nada abriu, escreva para ${emailDestino}.`;
    } else {
      // Sem e-mail configurado: guarda localmente e confirma ao usuário.
      const enviadas = lerJSON("workroom-mensagens", []);
      enviadas.push({ ...dados, data: new Date().toISOString() });
      localStorage.setItem("workroom-mensagens", JSON.stringify(enviadas));
      msg.textContent = `Obrigado, ${nome}! Recebemos sua mensagem e responderemos em ${email}.`;
    }
    msg.className = "msg-form sucesso";
    form.reset();
  });
})();
