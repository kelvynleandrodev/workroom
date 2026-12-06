# Workroom

Sala de trabalho on-line: organize tarefas, trabalhe em ciclos Pomodoro e ouça música para focar, tudo no mesmo lugar.

## Páginas

| Página | O que faz |
| --- | --- |
| `index.html` | Apresentação e cadastro para receber novidades |
| `tarefas.html` | Lista de tarefas com projetos, filtros, edição, barra de progresso e timer Pomodoro |
| `musicas.html` | Estações de lo-fi/synthwave incorporadas, atalhos para rock, jazz e clássica no YouTube e no Spotify, campo para tocar qualquer link do YouTube e sons ambientes (chuva, mar, vento, ruído branco) gerados no navegador |
| `sobre.html` | Proposta e passo a passo de uso |
| `contato.html` | Formulário de contato com validação e perguntas frequentes |
| `anuncie.html` | Página de vendas do espaço publicitário |
| `privacidade.html` | Política de privacidade (cookies, anúncios, LGPD) |

## Como rodar

É um site estático, sem build. Abra `index.html` no navegador ou sirva a pasta:

```bash
python3 -m http.server 8000
```

## Estrutura

```
index.html  tarefas.html  musicas.html  sobre.html  contato.html
css/style.css     estilos de todas as páginas
js/main.js        menu mobile, link ativo, formulário de novidades
js/tarefas.js     lista de tarefas + Pomodoro
js/musicas.js     estações e sons ambientes
js/contato.js     validação do formulário de contato
js/config.js      configuração de monetização (e-mail, AdSense, patrocinador, Pix)
js/anuncios.js    espaços de anúncio, aviso de cookies e bloco de apoio
```

## Como ganhar dinheiro com o site

Tudo se configura em `js/config.js`. Campos vazios desligam o recurso.

1. **E-mail de contato** (`emailContato`): faça isso primeiro. O formulário de contato passa a abrir o programa de e-mail do visitante com a mensagem pronta para você. É por ele que os anunciantes vão chegar.
2. **Venda direta do espaço**: enquanto não houver anunciante, a home e a página de músicas mostram "Seu anúncio aqui", que leva para `anuncie.html`. Ao fechar um negócio, preencha `patrocinador` (nome, texto, link e, se quiser, imagem) e mude `ativo` para `true`. O patrocinador tem prioridade sobre o AdSense.
3. **Apoio do público** (`apoio`): com uma chave Pix e/ou um link (Ko-fi, Buy Me a Coffee, Apoia.se), aparece na home o bloco "Curtiu a Workroom?" com botão de copiar a chave.
4. **Google AdSense**:
   1. Crie a conta em https://adsense.google.com e cadastre o endereço do site.
   2. Para o Google verificar o site, adicione no `<head>` de `index.html` a linha `<meta name="google-adsense-account" content="ca-pub-SEU_ID">`.
   3. Crie na raiz do projeto um arquivo `ads.txt` com a linha `google.com, pub-SEU_ID, DIRECT, f08c47fec0942fa0` (o número depois de `pub-` é o mesmo do `ca-pub-`).
   4. Depois da aprovação, crie dois blocos de anúncio no painel e preencha `adsense.cliente` e `adsense.blocos` em `js/config.js`.
   5. O aviso de cookies passa a aparecer sozinho. Os anúncios só carregam depois que o visitante escolhe entre personalizados e genéricos.

   O AdSense costuma recusar sites novos com pouco conteúdo e às vezes exige domínio próprio. Por isso a venda direta e o Pix são os caminhos mais rápidos para começar.


## Observações

- Os dados (tarefas, ciclos, inscrições e mensagens) ficam no `localStorage` do navegador. Não há servidor.
- Os formulários de novidades e de contato não enviam e-mails. Para receber as mensagens, ligue-os a um serviço como Formspree ou Netlify Forms.
- Os links das redes sociais (`href="#"`) e o e-mail de contato são provisórios: troque pelos reais.
