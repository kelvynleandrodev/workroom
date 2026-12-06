// ==========================================================
//  Workroom — configuração de monetização
//  Preencha os campos abaixo. Campos vazios desligam o recurso.
// ==========================================================

window.WORKROOM_CONFIG = {
  // E-mail que recebe as mensagens do formulário de contato e de anunciantes.
  // Vazio: o formulário só mostra a confirmação na tela.
  emailContato: "kelvyn.coprodutor@gmail.com",

  // ── Google AdSense ──
  // Depois de aprovado no AdSense, cole aqui o seu ID de editor (ca-pub-...)
  // e o ID do bloco de anúncio criado no painel do AdSense.
  // Lembre de também atualizar o arquivo ads.txt (veja o README).
  adsense: {
    cliente: "", // ex.: "ca-pub-1234567890123456"
    blocos: {
      home: "", // ex.: "1234567890"
      musicas: "",
    },
  },

  // ── Patrocinador direto ──
  // Quando você vender o espaço para alguém, preencha aqui.
  // Ele tem prioridade sobre o AdSense.
  patrocinador: {
    ativo: false,
    nome: "",
    texto: "",
    link: "",
    imagem: "", // opcional: caminho ou URL de uma imagem (ex.: "img/patrocinador.png")
  },

  // ── Apoio do público ──
  apoio: {
    chavePix: "", // sua chave Pix (e-mail, telefone, CPF/CNPJ ou chave aleatória)
    nomePix: "", // nome que aparece para quem vai pagar
    link: "", // opcional: link do Ko-fi, Buy Me a Coffee, Apoia.se, etc.
  },
};
