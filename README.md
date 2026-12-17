# Oscar da Célula

**Cada um coloca a foto, vota ao vivo pelo celular e o telão revela os vencedores.** Feito para a noite de Oscar de
qualquer célula: um projetor com o telão, o celular do líder como controle remoto e o celular de cada pessoa para votar.
Cada célula tem a sua sala, com o nome dela.

Site: https://05pedroleonel.github.io/oscar-da-celula/

## Cabeçalho e menu

Na página inicial, o cabeçalho é igual em todos os sites: **menu (três linhas)** e o **nome do site** de um lado,
**Sou líder** no outro canto. O menu tem **Sou líder**, **Área interativa** (uma pasta com todos os sites, para
navegar entre eles: `src/lib/sites.ts`), **Como funciona para o membro**, **Dúvidas** e **Sobre e privacidade**.
Site novo: um item a mais em `src/lib/sites.ts`, em cada um dos sites.

## Como funciona

**Participante**

1. Entra pelo QR Code do telão (ou pelo link), coloca o nome e uma **foto**. É ela que aparece no telão.
2. Fica no **tapete vermelho** até a cerimônia começar. O telão mostra quem vai chegando.
3. Em cada categoria, o celular abre a **votação** (cada um vota em 1 pessoa; os líderes podem mudar para até 3 nos
   Ajustes), com contagem regressiva. Com 2 ou mais indicados por categoria, antes tem a **indicação**. Cada toque já salva e dá para trocar até o tempo acabar. Ninguém vota em si mesmo (os líderes podem
   liberar) e o voto é secreto.
4. O resultado aparece no celular junto com o telão, lugar por lugar ("3º lugar", "2º lugar"…), e no fim a
   classificação completa. Quem aparece recebe o aviso "É você!"; quem ganha recebe confete. Quem fica no pódio
   (1º, 2º ou 3º) pode baixar o **card para o story** (1080 × 1920) com a medalha do lugar.

**Telão (projetor)**

- Abra pelo link em Ajustes (Telão) ou por "Este computador é o telão", na entrada da sala. Na página inicial, o
  **Telão da sala de teste** serve para experimentar.
- Um clique liga o som e a tela cheia. Depois, tudo é controlado pelo celular do líder; o telão só assiste.
- Mostra: tapete vermelho com as fotos e o QR, categoria (com a **imagem** dela, se tiver), contagem com "X de Y já
  votaram", o **desfile dos indicados** (o tapete vermelho desenrola, cada indicado entra como silhueta, os holofotes
  procuram, acham a pessoa com flashes de câmera e palmas, e ela vai para o lado), votação encerrada, **revelação
  por lugares** (do último até o 2º, cada um caminha no escuro pelo tapete, o holofote acende, aparece "3º lugar" com
  o nome e a medalha, e a pessoa vai para o lado; depois o rufar de tambores, o envelope do 1º lugar, flash, moldura,
  confete, fanfarra e aplausos; no fim todos sobem no **pódio** na ordem, com os votos de cada um), cronômetro do
  **discurso** e o **mural** dos vencedores. Até o 5º lugar é apresentado um por um; os de baixo e quem não teve voto
  aparecem no pódio final (quem não teve voto fica sem lugar).
- Nos celulares, os indicados aparecem junto com o telão (um por um), e quem foi indicado recebe o aviso.
- Os sons são gerados na hora, sem arquivos. A tela fica sempre acesa enquanto o telão estiver aberto.

**Líder (painel)**

- **Ao vivo**: um botão grande faz o próximo passo da categoria (mostrar, abrir indicação, abrir votação, revelar,
  discurso, próxima). A rodada fecha sozinha quando o tempo acaba ou quando todo mundo votou; também dá para encerrar,
  dar mais 15 s ou cancelar. Depois de fechada, o resultado fica só com os líderes (dá para espiar) até revelar.
  Empate: quem empatou divide o lugar; no 1º lugar, todos os empatados ganham juntos. Não tem desempate em lugar
  nenhum: com 1 indicado a votação já decide (sem segunda votação), e nos cortes de quem aparece os empatados entram
  ou ficam de fora juntos.
- Três jeitos de sair os indicados, por categoria: **o pessoal indica** (os mais indicados vão para a votação), **os
  líderes escolhem** ou **todo mundo concorre**.
- **Categorias**: começa com 15 e tem **100 prontas** para escolher; criar, editar, mudar a ordem e apagar. Cada uma
  pode ter uma **imagem** (reduzida no celular do líder), que aparece no telão e nos celulares.
- **Pessoas**: quem entrou pelo celular e quem os líderes adicionaram **sem celular** (com foto: concorre, mas não
  vota). Líder também pode entrar como participante e votar pela aba Ao vivo.
- **Resultados**: vencedores, votos, card de cada um, mostrar de novo no telão e refazer.
- **Ajustes**: link e QR da sala, link do telão, regras (tempos, em quantas pessoas cada um vota, voto em si mesmo,
  quantos indicados de 1 a 5,
  mostrar as categorias antes), sala fechada, nome, senhas de líder, apagar os resultados e backup.

## Salas e senhas

- O site é geral, para qualquer célula: fora de uma sala ele é o "Oscar da Célula", e o nome de cada célula aparece
  só dentro da sala dela.
- A página inicial tem **Testar o Oscar** e **Telão da sala de teste** (a **sala de teste**, `src/lib/padrao.ts`,
  aberta para quem quiser experimentar), **Entrar em sala**, **Criar sala** e **Sou líder** (painel da sala de teste).
  Não há atalho para sala nenhuma: cada sala só se acessa pelo QR Code dela ou pelo Entrar em sala.
- As **senhas de líder da sala de teste** liberam criar salas permanentes; a **senha geral** só cria salas temporárias
  (3 dias) e não abre painel nenhum. Toda sala criada tem a sua própria senha de líder (só ela abre o painel dela) e a
  senha da sala (dos participantes). Os cofres usam o mesmo sal: a conferência deriva a senha uma vez só.
- Sem servidor, as travas ficam no site: barram o uso normal, não alguém que monte as mensagens à mão.

## Sem servidor (no estilo do Dizisso)

O site é estático (GitHub Pages) e as mensagens passam por dois relays MQTT públicos, **EMQX** e **Mosquitto**,
sempre criptografadas (AES-GCM) e assinadas (ECDSA). Cada documento fica retido nos relays; se um relay perder as
mensagens, qualquer aparelho com uma cópia reenvia sozinho.

| Documento | Quem escreve | Quem lê |
| --- | --- | --- |
| configuração, categorias, pessoas sem celular, estado ao vivo, resultados revelados | líderes | toda a sala (e o telão) |
| resultado apurado antes de revelar | líderes | só líderes |
| perfil (nome, cor, foto) | o participante | toda a sala |
| votos | o participante | ele e os líderes (que contam) |

O telão só assiste: não tem participante nem chave de líder, não lê votos e não grava nada no navegador.

## Desenvolvimento

```bash
npm install
npm run dev          # http://127.0.0.1:4321
npm test             # testes do núcleo (Node 22.18+)
npm run build
```

- Teste da cerimônia inteira pelos relays: `node tests/rede.integracao.ts` (com brokers locais:
  `RELAYS=ws://127.0.0.1:18831/mqtt,ws://127.0.0.1:18832/mqtt node tests/rede.integracao.ts`).
- Em localhost dá para usar relays locais (`?relay=ws://127.0.0.1:18831/mqtt`), simular vários aparelhos
  (`?perfil=2`) e testar com outra sala de teste (`?padrao=<token>`). O telão é `#c=<token>&telao=1`.
- Criar uma célula: `node scripts/criar-celula.ts "Nome"`, com as senhas na entrada padrão (uma por linha; as que
  começam com `geral:` são senhas gerais). Grava a gênese em `public/celulas/<id>.json` e mostra o token.
- Publicação: a cada push na `main`, o GitHub Actions roda os testes, compila e publica no GitHub Pages.
