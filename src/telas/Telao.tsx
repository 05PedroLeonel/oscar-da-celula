// Telão (projetor): só assiste. Mostra o tapete com quem chegou e o QR Code, a categoria, a contagem
// da indicação e da votação, os indicados, a revelação com envelope, holofote e confete, o discurso
// e o mural. Quem controla é o celular do líder (aba Ao vivo).
import { Expand, LoaderCircle, Mic, Minimize, Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { maxEscolhas, type Categoria, type Estado, type Resultado } from "../lib/oscar";
import type { Participante } from "../lib/visao";
import {
  AnelTempo,
  Estrela,
  formatarTempo,
  nomeDe,
  Porcentagens,
  Retrato,
  useDecorrido,
  useInicioLocal,
  useRestante,
} from "../ui/cerimonia";
import { estilo } from "../ui/comum";
import {
  useAjustes,
  useCategorias,
  useEstado,
  useMapaParticipantes,
  useMotor,
  useNomeCelula,
  useParticipantes,
  useResultados,
  useVersao,
  useVotantes,
} from "../ui/contexto";
import { confete } from "../ui/efeitos";
import { linkDaCelula, QrCode } from "../ui/qr";
import * as Som from "../ui/sons";

const CORES_CONFETE = ["#FFFFFF", "#FFFFFF", "#DCE6F7", "#9CC0FF", "#5B8DEF", "#B9C7E2"];

export function Telao() {
  const m = useMotor();
  useVersao();
  const e = useEstado();
  const celula = useNomeCelula();
  const [iniciado, setIniciado] = useState(false);
  const [som, setSom] = useState(true);
  const [mexeu, setMexeu] = useState(true);
  const [cheia, setCheia] = useState(false);
  const timerMouse = useRef<ReturnType<typeof setTimeout> | null>(null);
  const comSom = iniciado && som;

  useEffect(() => {
    document.title = `Telão: Oscar da ${celula}`;
  }, [celula]);

  // Mostra os botões quando o mouse mexe; some depois de 3 segundos.
  useEffect(() => {
    const mostrar = () => {
      setMexeu(true);
      if (timerMouse.current) clearTimeout(timerMouse.current);
      timerMouse.current = setTimeout(() => setMexeu(false), 3000);
    };
    mostrar();
    window.addEventListener("mousemove", mostrar);
    window.addEventListener("touchstart", mostrar);
    return () => {
      window.removeEventListener("mousemove", mostrar);
      window.removeEventListener("touchstart", mostrar);
    };
  }, []);

  useEffect(() => {
    const f = () => setCheia(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);

  // Tela sempre acesa enquanto o telão estiver aberto.
  useEffect(() => {
    if (!iniciado) return;
    let trava: { release: () => Promise<void> } | null = null;
    const pedir = () => {
      const wl = (
        navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }
      ).wakeLock;
      if (document.visibilityState === "visible" && wl)
        void wl
          .request("screen")
          .then((t) => (trava = t))
          .catch(() => {});
    };
    pedir();
    document.addEventListener("visibilitychange", pedir);
    return () => {
      document.removeEventListener("visibilitychange", pedir);
      void trava?.release().catch(() => {});
    };
  }, [iniciado]);

  // Atalhos: F tela cheia, M som.
  useEffect(() => {
    const k = (ev: KeyboardEvent) => {
      if (ev.key === "f" || ev.key === "F") alternarTelaCheia();
      if (ev.key === "m" || ev.key === "M") setSom((s) => !s);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const comecar = (ligarSom: boolean) => {
    if (ligarSom) void Som.liberarSom();
    setSom(ligarSom);
    setIniciado(true);
    void document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const conectado = m.conexao.conectados > 0;
  return (
    <div className={`telao fase-${e.fase} ${mexeu ? "mexeu" : ""}`}>
      <div className="telao-holofotes" aria-hidden="true">
        <span className="feixe esquerda" />
        <span className="feixe direita" />
      </div>
      <div className="telao-palco">{m.temConfiguracao() ? <Cena e={e} som={comSom} /> : <Conectando />}</div>
      {!conectado && iniciado && (
        <p className="telao-offline">
          <LoaderCircle className="girar" size={16} /> Reconectando…
        </p>
      )}
      <div className="telao-controles">
        <button
          onClick={() => (som ? setSom(false) : (void Som.liberarSom(), setSom(true)))}
          aria-label={som ? "Desligar som" : "Ligar som"}
        >
          {som ? <Volume2 size={20} /> : <VolumeX size={20} />} {som ? "Som ligado" : "Som desligado"}
        </button>
        <button onClick={alternarTelaCheia} aria-label="Tela cheia">
          {cheia ? <Minimize size={20} /> : <Expand size={20} />} {cheia ? "Sair da tela cheia" : "Tela cheia"}
        </button>
      </div>
      {!iniciado && (
        <div className="telao-abertura">
          <Estrela tamanho={56} className="abertura-estrela" />
          <h1>Oscar da {celula}</h1>
          <p>Este é o telão. Deixe esta tela no projetor e controle tudo pelo celular do líder.</p>
          <button className="botao primario enorme" onClick={() => comecar(true)} autoFocus>
            <Volume2 size={22} /> Começar com som e tela cheia
          </button>
          <button className="link" onClick={() => comecar(false)}>
            Começar sem som
          </button>
          <button className="link" onClick={() => sairDoTelao(m.celula.token)}>
            Não é o telão? Voltar para a sala
          </button>
        </div>
      )}
    </div>
  );
}

function sairDoTelao(token: string) {
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#c=${token}`);
  window.location.reload();
}

function alternarTelaCheia() {
  if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {});
  else void document.documentElement.requestFullscreen?.().catch(() => {});
}

function Conectando() {
  return (
    <div className="cena cena-centro">
      <LoaderCircle className="girar" size={48} />
      <p className="cena-texto">Conectando ao Oscar da célula…</p>
    </div>
  );
}

function Cena({ e, som }: { e: Estado; som: boolean }) {
  const cats = useCategorias();
  const i = cats.findIndex((c) => c.id === e.cat);
  const cat = i >= 0 ? cats[i] : undefined;
  if (e.fase === "mural") return <CenaMural />;
  if (!cat || e.fase === "tapete") return <CenaTapete />;
  // Cada momento novo remonta a cena (e refaz a entrada). Mais tempo na rodada não conta como momento novo.
  const chave = `${e.fase}:${e.cat}:${e.rodada ?? ""}:${e.fase === "indicacao" || e.fase === "votacao" ? "" : e.t}`;
  let corpo: ReactNode;
  if (e.fase === "categoria") corpo = <CenaCategoria e={e} cat={cat} posicao={i + 1} total={cats.length} som={som} />;
  else if (e.fase === "indicacao" || e.fase === "votacao") corpo = <CenaRodada e={e} cat={cat} som={som} />;
  else if (e.fase === "indicados") corpo = <CenaIndicados e={e} cat={cat} som={som} />;
  else if (e.fase === "apuracao") corpo = <CenaApuracao e={e} cat={cat} />;
  else if (e.fase === "revelacao") corpo = <CenaRevelacao e={e} cat={cat} som={som} />;
  else corpo = <CenaDiscurso e={e} cat={cat} som={som} />;
  return (
    <div key={chave} className="cena-troca">
      {corpo}
    </div>
  );
}

/** Este momento começou agora, com o telão aberto? (Se a página abriu depois, sem sons nem efeitos.) */
function useAoVivo(chave: string, t: number): boolean {
  const { atrasado } = useInicioLocal(chave, t);
  return !atrasado;
}

// --------------------------------------------------------------------------- tapete vermelho

function CenaTapete() {
  const m = useMotor();
  const celula = useNomeCelula();
  const pessoas = useParticipantes();
  const link = linkDaCelula(m.celula.token);
  const vistos = useRef<Map<string, boolean> | null>(null);
  const [chegadas, setChegadas] = useState<Map<string, number>>(new Map());

  // Quem acabou de entrar (ou de pôr a foto) ganha um destaque por alguns segundos.
  useEffect(() => {
    const antes = vistos.current;
    const agora = new Map(pessoas.map((p) => [p.id, !!p.foto]));
    vistos.current = agora;
    if (!antes) return;
    const novas = pessoas.filter((p) => !antes.has(p.id) || (!antes.get(p.id) && p.foto)).map((p) => p.id);
    if (!novas.length) return;
    setChegadas((c) => {
      const n = new Map(c);
      for (const id of novas) n.set(id, Date.now());
      return n;
    });
    const t = setTimeout(() => {
      setChegadas((c) => {
        const n = new Map(c);
        for (const [id, quando] of n) if (Date.now() - quando > 7000) n.delete(id);
        return n;
      });
    }, 7500);
    return () => clearTimeout(t);
  }, [pessoas]);

  const ordem = useMemo(
    () => [...pessoas].sort((a, b) => (chegadas.get(b.id) ?? 0) - (chegadas.get(a.id) ?? 0) || b.criadoEm - a.criadoEm),
    [pessoas, chegadas],
  );
  const MAX = 40;
  const mostrar = ordem.slice(0, MAX);
  const densidade = mostrar.length <= 6 ? 0 : mostrar.length <= 12 ? 1 : mostrar.length <= 24 ? 2 : 3;
  const destaque = ordem.find((p) => chegadas.has(p.id));

  return (
    <div className="cena cena-tapete">
      <header className="tapete-topo">
        <Estrela tamanho={34} className="tapete-estrela" />
        <h1 className="tapete-titulo">Oscar da {celula}</h1>
        <p className="tapete-sub">
          {destaque ? `${destaque.nome} chegou ao tapete` : "Entre pelo celular e coloque a sua foto"}
        </p>
      </header>
      <div className="tapete-corpo">
        {pessoas.length === 0 ? (
          <p className="cena-texto tapete-vazio">Ninguém chegou ainda. Aponte a câmera para o QR Code.</p>
        ) : (
          <ul className={`tapete-grade n${densidade}`}>
            {mostrar.map((p) => (
              <li key={p.id} className={chegadas.has(p.id) ? "chegou" : ""}>
                <Retrato p={p} tamanho={0} />
                <span>{p.nome.split(/\s+/)[0]}</span>
              </li>
            ))}
            {ordem.length > MAX && <li className="tapete-mais">+{ordem.length - MAX}</li>}
          </ul>
        )}
        <aside className="tapete-qr">
          <QrCode texto={link} rotulo="QR Code para entrar no Oscar da célula" />
          <strong>Aponte a câmera</strong>
          <span>
            {pessoas.length} {pessoas.length === 1 ? "pessoa no tapete" : "pessoas no tapete"}
          </span>
        </aside>
      </div>
    </div>
  );
}

// --------------------------------------------------------------------------- categoria

function CenaCategoria({
  e,
  cat,
  posicao,
  total,
  som,
}: {
  e: Estado;
  cat: Categoria;
  posicao: number;
  total: number;
  som: boolean;
}) {
  const vivo = useAoVivo(`cat:${cat.id}:${e.t}`, e.t);
  useEffect(() => {
    if (som && vivo) Som.vuuush();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="cena cena-categoria">
      <p className="cena-sobre">
        Categoria {posicao} de {total}
      </p>
      <h1 className="categoria-titulo">{cat.titulo}</h1>
      {cat.descricao && <p className="categoria-descricao">{cat.descricao}</p>}
      <Estrela tamanho={28} className="categoria-estrela" />
    </div>
  );
}

// --------------------------------------------------------------------------- indicação e votação

function CenaRodada({ e, cat, som }: { e: Estado; cat: Categoria; som: boolean }) {
  const a = useAjustes();
  const votantes = useVotantes();
  const pessoas = useParticipantes();
  const mapa = useMapaParticipantes();
  const indicacao = e.fase === "indicacao";
  const duracao = e.seg ?? (indicacao ? a.segIndicacao : a.segVotacao);
  const restante = useRestante(e.fim, duracao);
  const total = pessoas.filter((p) => !p.extra).length;
  const ultimo = useRef(restante);
  const muitos = e.indicados.length > 8;

  useEffect(() => {
    if (som && restante !== ultimo.current && restante <= 5 && restante > 0) Som.tique();
    if (som && restante === 0 && ultimo.current > 0) Som.tique(true);
    ultimo.current = restante;
  }, [restante, som]);

  return (
    <div className="cena cena-rodada">
      <header className="cena-cabeca">
        <p className="cena-sobre">{indicacao ? "Indicação" : e.desempate ? "Desempate" : "Votação"}</p>
        <h1 className="cena-titulo">{cat.titulo}</h1>
      </header>
      <div className="rodada-meio">
        <AnelTempo restante={restante} duracao={duracao} tamanho={0} />
        <div className="rodada-info">
          <p className="rodada-chamada">
            {indicacao ? `Indiquem até ${maxEscolhas(e)} pessoas pelo celular` : "Votem pelo celular"}
          </p>
          <p className="rodada-contagem">
            <strong>{votantes}</strong> de {total} já {indicacao ? "indicaram" : "votaram"}
          </p>
          <span className="rodada-barra" aria-hidden="true">
            <span style={estilo({ "--p": `${total ? Math.min(100, (votantes / total) * 100) : 0}%` })} />
          </span>
        </div>
      </div>
      {!indicacao &&
        (muitos ? (
          <p className="cena-texto">Todo mundo concorre nesta categoria.</p>
        ) : (
          <ul className="fila-telao pequena">
            {e.indicados.map((id) => (
              <li key={id}>
                <Retrato p={mapa.get(id)} nome={nomeDe(id, mapa)} tamanho={0} />
                <span>{nomeDe(id, mapa)}</span>
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}

// --------------------------------------------------------------------------- indicados

function CenaIndicados({ e, cat, som }: { e: Estado; cat: Categoria; som: boolean }) {
  const mapa = useMapaParticipantes();
  const vivo = useAoVivo(`ind:${cat.id}:${e.t}`, e.t);
  const [visiveis, setVisiveis] = useState(vivo ? 0 : e.indicados.length);

  useEffect(() => {
    if (!vivo) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    e.indicados.forEach((_, i) => {
      timers.push(
        setTimeout(
          () => {
            setVisiveis(i + 1);
            if (som) Som.brilho();
          },
          900 + i * 750,
        ),
      );
    });
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const n = e.indicados.length;
  return (
    <div className="cena cena-indicados">
      <header className="cena-cabeca">
        <p className="cena-sobre">Os indicados para</p>
        <h1 className="cena-titulo">{cat.titulo}</h1>
      </header>
      {n === 0 ? (
        <p className="cena-texto">Aguardando os indicados…</p>
      ) : (
        <ul className={`fila-telao ${n <= 3 ? "grande" : n <= 5 ? "media" : ""}`}>
          {e.indicados.map((id, i) => (
            <li key={id} className={i < visiveis ? "visivel" : ""}>
              <Retrato p={mapa.get(id)} nome={nomeDe(id, mapa)} tamanho={0} />
              <span>{nomeDe(id, mapa)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// --------------------------------------------------------------------------- votação encerrada

function CenaApuracao({ e, cat }: { e: Estado; cat: Categoria }) {
  const mapa = useMapaParticipantes();
  return (
    <div className="cena cena-apuracao">
      <header className="cena-cabeca">
        <p className="cena-sobre">Votação encerrada</p>
        <h1 className="cena-titulo">{cat.titulo}</h1>
      </header>
      {e.indicados.length <= 8 && (
        <ul className="fila-telao pequena apagada">
          {e.indicados.map((id) => (
            <li key={id}>
              <Retrato p={mapa.get(id)} nome={nomeDe(id, mapa)} tamanho={0} />
              <span>{nomeDe(id, mapa)}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="apuracao-texto">E o prêmio vai para…</p>
    </div>
  );
}

// --------------------------------------------------------------------------- revelação

const T_ENVELOPE = 700;
const T_ABRE = 3900;
const T_VENCEDOR = 5200;
const T_NUMEROS = 11000;
type Etapa = "luzes" | "envelope" | "abre" | "vencedor" | "numeros";

function CenaRevelacao({ e, cat, som }: { e: Estado; cat: Categoria; som: boolean }) {
  const res = useResultados();
  const mapa = useMapaParticipantes();
  const r = e.cat ? res.get(e.cat) : undefined;
  const { inicio, atrasado } = useInicioLocal(`rev:${e.cat}:${e.t}`, e.t);
  const dt = useDecorrido(inicio, T_NUMEROS + 30_000);
  // Se o resultado ainda não chegou, o envelope espera por ele.
  const chegou = useRef<number | null>(null);
  if (r && chegou.current === null) chegou.current = Math.max(0, Date.now() - inicio);
  const espera = chegou.current === null ? 0 : Math.max(0, chegou.current + 400 - T_ABRE);
  const t = atrasado ? Number.POSITIVE_INFINITY : dt - espera;

  let etapa: Etapa;
  if (!r) etapa = dt < T_ENVELOPE && !atrasado ? "luzes" : "envelope";
  else if (t < T_ENVELOPE) etapa = "luzes";
  else if (t < T_ABRE) etapa = "envelope";
  else if (t < T_VENCEDOR) etapa = "abre";
  else if (t < T_NUMEROS || r.indicados.length < 2 || r.total === 0) etapa = "vencedor";
  else etapa = "numeros";

  const anterior = useRef<Etapa | null>(null);
  useEffect(() => {
    const antes = anterior.current;
    anterior.current = etapa;
    if (atrasado || antes === etapa) return;
    if (etapa === "envelope" && som) Som.rufar((T_VENCEDOR - T_ENVELOPE) / 1000);
    if (etapa === "vencedor" && antes !== "numeros") {
      if (som) {
        Som.prato();
        Som.fanfarra();
        Som.aplausos(7);
      }
      if (r && r.vencedores.length) {
        confete({ cores: CORES_CONFETE, quantidade: 320, origemY: 0.32 });
        setTimeout(() => confete({ cores: CORES_CONFETE, quantidade: 220, origemY: 0.5 }), 1100);
      }
    }
  }, [etapa, atrasado, som, r]);

  const vencedores = r?.vencedores ?? [];
  const empate = vencedores.length > 1;
  const mostrandoVencedor = etapa === "vencedor" || etapa === "numeros";

  return (
    <div className={`cena cena-revelacao etapa-${etapa} ${empate ? "empate" : ""}`}>
      <div className="revelacao-escuro" aria-hidden="true" />
      <header className="revelacao-cabeca">
        <p className="cena-sobre">
          {mostrandoVencedor ? (empate ? "Empate no Oscar de" : "Oscar de") : "E o Oscar de"}
        </p>
        <h1 className="cena-titulo">{cat.titulo}</h1>
      </header>

      {!mostrandoVencedor && (
        <div className="envelope" aria-hidden="true">
          <div className="envelope-fundo" />
          <div className="envelope-cartao">
            <Estrela tamanho={18} />
            <span>vai para…</span>
          </div>
          <div className="envelope-frente" />
          <div className="envelope-aba">
            <span className="envelope-selo">
              <Estrela tamanho={22} />
            </span>
          </div>
        </div>
      )}

      {mostrandoVencedor && r && (
        <>
          <div className="revelacao-flash" aria-hidden="true" />
          <div className="revelacao-foco" aria-hidden="true" />
          {vencedores.length === 0 ? (
            <p className="revelacao-ninguem">Ninguém votou nesta categoria.</p>
          ) : (
            <div className="revelacao-vencedores">
              {vencedores.map((id) => (
                <Vencedor key={id} id={id} r={r} mapa={mapa} />
              ))}
            </div>
          )}
          {etapa === "numeros" && (
            <div className="revelacao-numeros">
              <Porcentagens r={r} mapa={mapa} grande />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Vencedor({ id, r, mapa }: { id: string; r: Resultado; mapa: Map<string, Participante> }) {
  return (
    <figure className="vencedor">
      <span className="vencedor-moldura">
        <Retrato p={mapa.get(id)} nome={nomeDe(id, mapa, r)} tamanho={0} />
      </span>
      <figcaption>{nomeDe(id, mapa, r)}</figcaption>
    </figure>
  );
}

// --------------------------------------------------------------------------- discurso

function CenaDiscurso({ e, cat, som }: { e: Estado; cat: Categoria; som: boolean }) {
  const a = useAjustes();
  const res = useResultados();
  const mapa = useMapaParticipantes();
  const r = res.get(cat.id);
  const duracao = e.seg ?? a.segDiscurso;
  const restante = useRestante(e.fim, duracao);
  const ultimo = useRef(restante);
  const vivo = useAoVivo(`disc:${cat.id}:${e.t}`, e.t);

  useEffect(() => {
    if (som && vivo && restante === 0 && ultimo.current > 0) Som.sino();
    else if (som && vivo && restante !== ultimo.current && restante <= 5 && restante > 0) Som.tique();
    ultimo.current = restante;
  }, [restante, som, vivo]);

  const vencedores = r?.vencedores ?? [];
  return (
    <div className={`cena cena-discurso ${restante === 0 ? "acabou" : ""}`}>
      <div className="discurso-quem">
        <div className="discurso-retratos">
          {vencedores.map((id) => (
            <Retrato key={id} p={mapa.get(id)} nome={nomeDe(id, mapa, r)} tamanho={0} />
          ))}
        </div>
        <p className="cena-sobre">{cat.titulo}</p>
        <h1 className="cena-titulo">{r ? vencedores.map((id) => nomeDe(id, mapa, r)).join(" e ") : ""}</h1>
      </div>
      <div className="discurso-tempo">
        <Mic className="discurso-mic" aria-hidden="true" />
        <p className="discurso-rotulo">Discurso</p>
        <p className="discurso-relogio" role="timer">
          {restante > 0 ? formatarTempo(restante) : "Tempo!"}
        </p>
      </div>
    </div>
  );
}

// --------------------------------------------------------------------------- mural

function CenaMural() {
  const cats = useCategorias();
  const res = useResultados();
  const mapa = useMapaParticipantes();
  const celula = useNomeCelula();
  const lista = cats.filter((c) => res.has(c.id));
  const POR_PAGINA = 15;
  const paginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const [pagina, setPagina] = useState(0);
  useEffect(() => {
    if (paginas < 2) return;
    const t = setInterval(() => setPagina((p) => (p + 1) % paginas), 12000);
    return () => clearInterval(t);
  }, [paginas]);
  const atual = lista.slice((pagina % paginas) * POR_PAGINA, (pagina % paginas) * POR_PAGINA + POR_PAGINA);
  return (
    <div className="cena cena-mural">
      <header className="cena-cabeca">
        <p className="cena-sobre">Oscar da {celula}</p>
        <h1 className="cena-titulo">Os vencedores da noite</h1>
      </header>
      {lista.length === 0 ? (
        <p className="cena-texto">Os vencedores aparecem aqui.</p>
      ) : (
        <ul
          key={pagina}
          className={`mural-grade ${atual.length <= 3 ? "poucos" : atual.length <= 8 ? "medio" : "muitos"}`}
        >
          {atual.map((c) => {
            const r = res.get(c.id)!;
            return (
              <li key={c.id}>
                <div className="mural-retratos">
                  {r.vencedores.slice(0, 2).map((id) => (
                    <Retrato key={id} p={mapa.get(id)} nome={nomeDe(id, mapa, r)} tamanho={0} />
                  ))}
                </div>
                <strong>{r.vencedores.map((id) => nomeDe(id, mapa, r)).join(" e ") || "Sem votos"}</strong>
                <span>{c.titulo}</span>
              </li>
            );
          })}
        </ul>
      )}
      {paginas > 1 && (
        <p className="mural-pagina">
          {(pagina % paginas) + 1} de {paginas}
        </p>
      )}
    </div>
  );
}
