# Desert Highway — Render deployment

## Deploy gratuito no Render

1. Crie um repositório no GitHub e envie **o conteúdo desta pasta** para a raiz do repositório.
   `render.yaml`, `package.json`, `index.html`, `main.js`, `style.css`, `js/` e `server/`
   devem ficar todos na raiz (não coloque tudo dentro de outra pasta).
2. Entre em https://render.com/ e conecte sua conta do GitHub.
3. No painel do Render, escolha **New + → Blueprint** e selecione o repositório.
4. O Render detectará `render.yaml`. Confirme a criação do serviço `desert-highway`.
5. Aguarde o build e o deploy. Abra a URL `https://...onrender.com` exibida no painel.

## O que foi configurado

- Node.js com `npm install` e `npm start`.
- Servidor HTTP servindo o jogo e Socket.IO no mesmo domínio.
- Porta lida de `process.env.PORT` e bind em `0.0.0.0`.
- Endpoint `/health` para health check do Render.
- Configuração Blueprint em `render.yaml`.
- O campo de servidor multiplayer fica vazio por padrão: o jogo conecta automaticamente
  ao mesmo domínio, sem precisar digitar `localhost`.

## Observações

- O plano gratuito do Render pode suspender o serviço após um período sem tráfego.
  O primeiro acesso depois da suspensão pode demorar enquanto o serviço volta.
- O plano gratuito tem limites de CPU, memória e horas disponíveis; não é indicado
  para um servidor de jogo com muitos jogadores ou disponibilidade garantida.
- Three.js é importado de um CDN externo pelo `index.html`, portanto o navegador precisa
  de acesso à internet para carregar essa biblioteca.
- O deploy só acontece depois que você conectar o repositório GitHub e autorizar a criação
  do serviço na sua conta Render. Este pacote está preparado, mas ainda não está publicado.
