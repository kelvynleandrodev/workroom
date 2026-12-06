// Workroom — scripts comuns a todas as páginas

document.addEventListener("DOMContentLoaded", () => {
  // Marca o link da página atual no menu
  const paginaAtual = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("ul.nav-links a").forEach((link) => {
    if (link.getAttribute("href") === paginaAtual) {
      link.classList.add("ativo");
      link.setAttribute("aria-current", "page");
    }
  });

  // Menu mobile
  const toggle = document.querySelector(".menu-toggle");
  const links = document.querySelector("ul.nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const aberto = links.classList.toggle("aberto");
      toggle.setAttribute("aria-expanded", String(aberto));
      toggle.innerHTML = aberto
        ? '<i class="fas fa-xmark"></i>'
        : '<i class="fas fa-bars"></i>';
    });
  }

  // Ano no rodapé
  document.querySelectorAll("[data-ano]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Formulário de novidades (home)
  const formNovidades = document.querySelector("#form-novidades");
  if (formNovidades) {
    formNovidades.addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = formNovidades.nome.value.trim();
      const email = formNovidades.email.value.trim();
      const msg = formNovidades.querySelector(".msg-form");

      if (!nome || !emailValido(email)) {
        msg.textContent = "Preencha seu nome e um e-mail válido.";
        msg.className = "msg-form erro";
        return;
      }

      const inscritos = lerJSON("workroom-inscritos", []);
      if (!inscritos.some((i) => i.email === email)) {
        inscritos.push({ nome, email, data: new Date().toISOString() });
        localStorage.setItem("workroom-inscritos", JSON.stringify(inscritos));
      }

      msg.textContent = `Obrigado, ${nome}! Você vai receber as novidades em ${email}.`;
      msg.className = "msg-form sucesso";
      formNovidades.reset();
    });
  }
});

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function lerJSON(chave, padrao) {
  try {
    const valor = JSON.parse(localStorage.getItem(chave));
    return valor ?? padrao;
  } catch {
    return padrao;
  }
}
