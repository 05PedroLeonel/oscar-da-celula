// Textos do menu de três linhas do Oscar: como funciona para o membro e dúvidas.
import type { DuvidaMenu } from "../ui/menuSite";

export const COMO_FUNCIONA = [
  "Entre pelo QR Code do telão, pelo link que o líder mandou ou em Entrar em sala, com o nome da célula e a senha.",
  "Coloque o seu nome e uma foto: é ela que aparece no telão.",
  "Quando a votação abrir, toque em quem você escolhe. Dá para trocar até o tempo acabar.",
  "Os vencedores aparecem no telão e no seu celular. Ganhou? Baixe o card para o story.",
];

export const DUVIDAS: DuvidaMenu[] = [
  { p: "Preciso de cadastro ou e-mail?", r: "Não. Só o seu nome e, se quiser, uma foto." },
  {
    p: "O voto é secreto?",
    r: "É. O voto vai criptografado e só os aparelhos dos líderes fazem a contagem. No telão aparecem só os números.",
  },
  { p: "Posso votar em mim?", r: "Não, a não ser que os líderes liberem." },
  { p: "E quem não tem celular?", r: "O líder adiciona a pessoa pelo painel: ela concorre, mas não vota." },
  {
    p: "Quero experimentar antes",
    r: "Toque em Testar o Oscar e abra o Telão da sala de teste, na página inicial.",
  },
  {
    p: "Sou líder: como faço o Oscar da minha célula?",
    r: "Em Criar sala, com a senha de líder que você recebeu. Monte as categorias, abra o telão no projetor (pelo link em Ajustes) e mostre o QR Code para a célula entrar.",
  },
];
