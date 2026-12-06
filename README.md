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
```

## Observações

- Os dados (tarefas, ciclos, inscrições e mensagens) ficam no `localStorage` do navegador. Não há servidor.
- Os formulários de novidades e de contato não enviam e-mails. Para receber as mensagens, ligue-os a um serviço como Formspree ou Netlify Forms.
- Os links das redes sociais (`href="#"`) e o e-mail de contato são provisórios: troque pelos reais.
