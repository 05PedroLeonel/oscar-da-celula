// Célula padrão: é a opção "Entrar no Oscar" da página inicial.
// As senhas de líder pessoais dela também valem no "Sou líder" da página inicial e liberam o
// "Criar sala" (salas permanentes). A senha geral dela cria só salas temporárias (3 dias).
// ATENÇÃO: este token é a chave da célula. Quem abrir o site vê o botão e entra nela.
// Sem esta constante (null), somem "Entrar no Oscar", "Sou líder" e "Criar sala" da página inicial.
export const CELULA_PADRAO: { nome: string; token: string } | null = {
  nome: "Célula Soma",
  token: "nzygK-25Z5Jn1U3v1io-0-0C7PjZhB-Mh1ThCAfO9c8.5xIsYE6z11uZKspkuurf8w",
};
