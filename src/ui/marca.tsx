// Identidade visual: preto, vermelho e dourado, com dois holofotes dourados e a estrela de quatro pontas.
// Também o selo "Ao vivo" da conexão com os relays.
import { Wifi, WifiOff } from "lucide-react";
import { Estrela } from "./cerimonia";
import { useMotor, useVersao } from "./contexto";

/** Fundo decorativo: dois feixes de luz vindos de cima (atrás do conteúdo, sem interação). */
export function Faixas({ compacto }: { compacto?: boolean }) {
  return (
    <div className={`holofotes ${compacto ? "compacto" : ""}`} aria-hidden="true">
      <span className="feixe esquerda" />
      <span className="feixe direita" />
    </div>
  );
}

/** O nome do site. Nas barras de dentro da sala (pequena), só "Oscar", para caber. */
export function Marca({ pequena }: { pequena?: boolean }) {
  return (
    <span className={`marca ${pequena ? "pequena" : ""}`} aria-label="Oscar da Célula">
      <Estrela tamanho={pequena ? 14 : 16} className="marca-estrela" />
      {pequena ? "Oscar" : "Oscar da Célula"}
    </span>
  );
}

export function StatusConexao({ compacto }: { compacto?: boolean }) {
  const m = useMotor();
  useVersao();
  const { conectados, total } = m.conexao;
  const ok = conectados > 0;
  if (compacto)
    return (
      <span
        className={`status-conexao compacto ${ok ? "ok" : "off"}`}
        role="img"
        aria-label={ok ? "Ao vivo" : "Conectando"}
        title={ok ? `Ao vivo (${conectados} de ${total} relays)` : "Conectando…"}
      />
    );
  return (
    <span className={`status-conexao ${ok ? "ok" : "off"}`} title={`${conectados} de ${total} relays conectados`}>
      {ok ? <Wifi size={14} /> : <WifiOff size={14} />}
      {ok ? "Ao vivo" : "Conectando…"}
    </span>
  );
}
