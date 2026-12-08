// Peças da cerimônia usadas no celular e no telão: retrato em moldura de arco, contagem regressiva,
// quando começar a revelação neste aparelho e as barras de porcentagem.
import { useEffect, useRef, useState } from "react";
import { percentuais, type Resultado } from "../lib/oscar";
import type { Participante } from "../lib/visao";
import { corTexto, estilo, iniciais } from "./comum";

/** Nome de quem concorreu: da sala agora, ou o guardado no resultado (se a pessoa saiu). */
export function nomeDe(id: string, mapa: Map<string, Participante>, r?: Resultado | null): string {
  return mapa.get(id)?.nome ?? r?.nomes?.[id] ?? "Participante";
}

/** Retrato em moldura de arco (foto ou iniciais na cor da pessoa). */
export function Retrato({
  p,
  nome,
  tamanho = 120,
  selecionado,
  apagado,
  className = "",
}: {
  p?: Participante | null;
  /** nome quando a pessoa já não está na sala */
  nome?: string;
  tamanho?: number;
  selecionado?: boolean;
  apagado?: boolean;
  className?: string;
}) {
  const n = p?.nome ?? nome ?? "?";
  const cor = p?.cor ?? "#9CC0FF";
  return (
    <span
      className={`retrato ${selecionado ? "selecionado" : ""} ${apagado ? "apagado" : ""} ${className}`}
      style={estilo({ "--tam": tamanho > 0 ? `${tamanho}px` : undefined, "--cor": cor, "--cor-texto": corTexto(cor) })}
      role="img"
      aria-label={n}
    >
      {p?.foto ? (
        <img src={p.foto} alt="" draggable={false} />
      ) : (
        <span className="retrato-iniciais">{iniciais(n)}</span>
      )}
    </span>
  );
}

/** Estrela de quatro pontas: a marca do Oscar da célula. */
export function Estrela({ tamanho = 18, className = "" }: { tamanho?: number; className?: string }) {
  return (
    <svg className={`estrela ${className}`} width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Segundos que faltam até "fim" (relógio de quem abriu a rodada). Nunca passa da duração configurada:
 * um celular com o relógio atrasado não mostra tempo a mais.
 */
export function useRestante(fim: number | null, duracao: number): number {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (!fim) return;
    setAgora(Date.now());
    const t = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(t);
  }, [fim]);
  if (!fim) return 0;
  return Math.max(0, Math.min(duracao, Math.ceil((fim - agora) / 1000)));
}

export const formatarTempo = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Anel de contagem regressiva. */
export function AnelTempo({
  restante,
  duracao,
  tamanho = 120,
}: {
  restante: number;
  duracao: number;
  tamanho?: number;
}) {
  const p = duracao > 0 ? restante / duracao : 0;
  const r = 44;
  const c = 2 * Math.PI * r;
  return (
    <span
      className={`anel-tempo ${restante <= 5 ? "acabando" : ""}`}
      style={estilo({ "--tam": tamanho > 0 ? `${tamanho}px` : undefined })}
      role="timer"
      aria-label={`${restante} segundos`}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} className="anel-trilho" />
        <circle
          cx="50"
          cy="50"
          r={r}
          className="anel-progresso"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className="anel-numero">{restante}</span>
    </span>
  );
}

/**
 * Desfile dos indicados no tapete vermelho (telão e celulares usam os mesmos tempos, em ms):
 * o tapete desenrola, cada indicado entra como silhueta, os holofotes acham a pessoa e ela vai para o lado.
 */
export const DESFILE = { intro: 1300, passo: 3600, andar: 1800, saida: 3200 } as const;
/** Quando o indicado i aparece (holofote acende). */
export const momentoIndicado = (i: number) => DESFILE.intro + i * DESFILE.passo + DESFILE.andar;
/** Quando o desfile termina e todos ficam lado a lado. */
export const fimDesfile = (n: number) => DESFILE.intro + n * DESFILE.passo + 300;

const vistosLocal = new Map<string, number>();

/**
 * Quando este aparelho viu o momento "chave" pela primeira vez (ex.: a revelação de uma categoria).
 * A animação conta a partir daí, e não do relógio do líder. Se o momento já é antigo (a página abriu
 * depois), "atrasado" vem true e a animação pula direto para o final.
 */
export function useInicioLocal(chave: string | null, t: number): { inicio: number; atrasado: boolean } {
  const ref = useRef({ chave: "", inicio: 0, atrasado: false });
  if (chave && ref.current.chave !== chave) {
    const ja = vistosLocal.get(chave);
    const agora = Date.now();
    const inicio = ja ?? agora;
    if (!ja) vistosLocal.set(chave, agora);
    ref.current = { chave, inicio, atrasado: !ja && t > 0 && agora - t > 20_000 };
  }
  return { inicio: ref.current.inicio, atrasado: ref.current.atrasado };
}

/** Milissegundos desde "inicio" (atualiza sozinho até "ate"). */
export function useDecorrido(inicio: number, ate: number): number {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (Date.now() - inicio >= ate) {
      setAgora(Date.now());
      return;
    }
    const t = setInterval(() => {
      const n = Date.now();
      setAgora(n);
      if (n - inicio >= ate) clearInterval(t);
    }, 100);
    return () => clearInterval(t);
  }, [inicio, ate]);
  return agora - inicio;
}

/** Barras de porcentagem dos indicados (o vencedor em destaque). */
export function Porcentagens({ r, mapa, grande }: { r: Resultado; mapa: Map<string, Participante>; grande?: boolean }) {
  const pct = percentuais(r);
  const ordem = [...r.indicados].sort((a, b) => (r.votos[b] ?? 0) - (r.votos[a] ?? 0));
  return (
    <ul className={`porcentagens ${grande ? "grande" : ""}`}>
      {ordem.map((id) => {
        const venceu = r.vencedores.includes(id);
        const v = r.votos[id] ?? 0;
        return (
          <li key={id} className={venceu ? "venceu" : ""}>
            <span className="pct-nome">{nomeDe(id, mapa, r)}</span>
            <span className="pct-barra" aria-hidden="true">
              <span style={estilo({ "--p": `${pct[id] ?? 0}%` })} />
            </span>
            <span className="pct-valor">
              {pct[id] ?? 0}%{" "}
              <small>
                ({v} {v === 1 ? "voto" : "votos"})
              </small>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
