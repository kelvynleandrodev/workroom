// Workroom — validação do formulário de contato

(() => {
  const form = document.getElementById("form-contato");
  const msg = document.getElementById("msg-contato");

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

    // Sem servidor: guardamos a mensagem localmente e confirmamos ao usuário.
    // Para receber de verdade, ligue este formulário a um serviço como Formspree ou Netlify Forms.
    const dados = Object.fromEntries(new FormData(form));
    const enviadas = lerJSON("workroom-mensagens", []);
    enviadas.push({ ...dados, data: new Date().toISOString() });
    localStorage.setItem("workroom-mensagens", JSON.stringify(enviadas));

    msg.textContent = `Obrigado, ${dados.nome.trim()}! Recebemos sua mensagem e responderemos em ${dados.email.trim()}.`;
    msg.className = "msg-form sucesso";
    form.reset();
  });
})();
