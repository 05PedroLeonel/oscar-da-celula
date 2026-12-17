// Participantes vistos de qualquer aparelho: membros (perfil público) e pessoas sem celular.
import { valor, type Doc } from "./doc.ts";
import type { PessoaExtra } from "./oscar.ts";

/** Cores antigas (os azuis de antes do preto, vermelho e dourado) aparecem no tom novo, sem mexer no que está guardado. */
const CORES_ANTIGAS: Record<string, string> = {
  "#9CC0FF": "#E3B955",
  "#5B8DEF": "#C8102E",
  "#2F5FD0": "#8E0B1F",
  "#B9C7E2": "#EAD39A",
  "#7FD1E8": "#CD7F32",
  "#C9B8FF": "#E58A6B",
  "#8EE3C8": "#C0C4CC",
};

export const corVisivel = (cor: string): string => CORES_ANTIGAS[cor.toUpperCase()] ?? cor;

export interface PerfilPublico {
  nome: string;
  cor: string;
  criadoEm: number;
}

export interface Participante {
  id: string;
  nome: string;
  cor: string;
  foto: string | null;
  /** adicionado pelos líderes (não tem celular na sala: concorre, mas não vota) */
  extra: boolean;
  criadoEm: number;
  visto?: number;
}

export function fotoValida(x: unknown): string | null {
  return typeof x === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) && x.length < 60_000
    ? x
    : null;
}

export function membroDe(pid: string, perfil: Doc | undefined): Participante {
  const p = valor<PerfilPublico>(perfil, "p");
  return {
    id: pid,
    nome: typeof p?.nome === "string" && p.nome.trim() ? p.nome : "Participante",
    cor: typeof p?.cor === "string" ? corVisivel(p.cor) : "#C8102E",
    foto: fotoValida(valor(perfil, "foto")),
    extra: false,
    criadoEm: typeof p?.criadoEm === "number" ? p.criadoEm : 0,
    visto: valor<number>(perfil, "visto"),
  };
}

export function extraDe(p: PessoaExtra, foto: string | null): Participante {
  return { id: p.id, nome: p.nome, cor: corVisivel(p.cor), foto: fotoValida(foto), extra: true, criadoEm: p.criadoEm };
}

export const porNome = (a: Participante, b: Participante) => a.nome.localeCompare(b.nome, "pt-BR");
