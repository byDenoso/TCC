// Player do modo aula: uma única linha do tempo GSAP conduz cena, legenda, narração e pausas.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { instante, legenda, limpar, planejar, type Fala, type Parada, type Roteiro } from './roteiro';
import { Visual } from './Visuais';
import { Estrela } from './Estrela';
import { record, useStudent } from '../lib/student';
import { grade, type Question } from '../lib/school';

type Narracao = 'gravada' | 'navegador' | 'legendas';
const VELOCIDADES = [0.75, 1, 1.25, 1.5, 2];
const relogio = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function vozPt() {
  if (typeof speechSynthesis === 'undefined') return undefined;
  const vozes = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('pt'));
  return vozes.find((v) => /br/i.test(v.lang) && /google|luciana|francisca|female|feminina|maria/i.test(v.name)) ?? vozes.find((v) => /br/i.test(v.lang)) ?? vozes[0];
}

// Volume da voz (0 a 1) num instante da fala, lido da gravação.
function volume(n: string | undefined, s: number) {
  if (!n || s < 0) return 0;
  const i = Math.floor(s * 20);
  return (Number(n[i] ?? 0) + Number(n[i + 1] ?? 0)) / 18;
}

type Proxima = { slug: string; titulo: string } | null;
export default function Player({
  roteiro: r,
  exercicio,
  aula,
  proxima = null,
}: {
  roteiro: Roteiro;
  exercicio: Question;
  aula: string;
  proxima?: Proxima;
}) {
  const [escolhas, escolher] = useState<Record<number, number>>({});
  const [duracoes, medir] = useState<Record<string, number>>(() =>
    Object.fromEntries(Object.entries(r.gravacao ?? {}).map(([id, g]) => [id, g.d])),
  );
  const [t, setT] = useState(0);
  const [tocando, tocar] = useState(false);
  const [salto, saltar] = useState(0);
  const [velocidade, setVelocidade] = useState(1);
  const [narracao, setNarracao] = useState<Narracao>(r.audio_base ? 'gravada' : 'legendas');
  const [aberta, abrir] = useState<Parada | null>(null);
  const [fim, terminar] = useState(false);
  const [esperandoVoz, esperar] = useState(false);
  const plano = useMemo(() => planejar(r, escolhas, duracoes), [r, escolhas, duracoes]);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const relogioRef = useRef({ t: 0 });
  const falaAtual = useRef<string>('');
  const falando = useRef<{ fim: number } | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const abriuRegistro = useRef(false);
  const retomar = useRef(false);
  const esperandoRef = useRef(false);
  const student = useStudent();

  const comAudio = (f: Fala) => f.audio ?? (r.audio_base ? r.audio_base + f.id + '.mp3' : undefined);

  // A narração gravada só é oferecida quando há arquivos. Sem o voz.json, cada duração é medida aqui.
  useEffect(() => {
    if (!r.audio_base) {
      setNarracao(vozPt() ? 'navegador' : 'legendas');
      if (typeof speechSynthesis !== 'undefined')
        speechSynthesis.onvoiceschanged = () => setNarracao((n) => (n === 'legendas' && vozPt() ? 'navegador' : n));
      return;
    }
    const todas = r.cenas.flatMap((c) => [...c.falas, ...(c.pausa?.opcoes.flatMap((o) => o.falas) ?? []), ...(c.depois ?? [])]);
    for (const f of todas) {
      if (r.gravacao?.[f.id]) continue;
      const a = new Audio();
      a.preload = 'metadata';
      a.onloadedmetadata = () => medir((d) => ({ ...d, [f.id]: a.duration }));
      a.src = comAudio(f)!;
    }
  }, [r]);

  // Linha do tempo única: um contador linear de 0 ao total, com paradas nas perguntas ainda sem resposta.
  useEffect(() => {
    const antigo = tl.current,
      estava = antigo ? !antigo.paused() : false;
    antigo?.kill();
    const c = relogioRef.current;
    const anterior = c.t; // fromTo renderiza o início na criação e zeraria o contador
    const linha = gsap.timeline({ paused: true });
    linha.fromTo(c, { t: 0 }, {
      t: plano.total,
      duration: plano.total,
      ease: 'none',
      onUpdate: () => {
        setT(c.t);
        if (falando.current && c.t >= falando.current.fim - 0.03) {
          linha.pause();
          esperandoRef.current = true;
          esperar(true);
        }
      },
      onComplete: () => {
        tocar(false);
        terminar(true);
      },
    });
    for (const p of plano.paradas)
      if (p.escolha === undefined)
        linha.addPause(p.t, () => {
          abrir(p);
          tocar(false);
        });
    plano.capitulos.forEach((k, i) => linha.addLabel('cap' + i, k.t));
    linha.timeScale(velocidade);
    const posicao = Math.min(anterior, plano.total);
    linha.seek(posicao);
    c.t = posicao;
    tl.current = linha;
    if (estava || retomar.current) linha.play();
    retomar.current = false;
    return () => {
      linha.kill();
    };
  }, [plano]);

  useEffect(() => {
    tl.current?.timeScale(velocidade);
    if (audio.current) audio.current.playbackRate = velocidade;
  }, [velocidade]);

  const agora = instante(r, plano, t);
  const trecho = agora.trecho;

  const calar = useCallback(() => {
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
    audio.current?.pause();
    falando.current = null;
    esperandoRef.current = false;
    esperar(false);
  }, []);

  // Narração: uma fala começa quando o trecho dela fica ativo durante a reprodução.
  useEffect(() => {
    const id = trecho?.fala.id ?? '';
    if (id === falaAtual.current) return;
    falaAtual.current = id;
    calar();
    if (!trecho || !tocando) return;
    if (narracao === 'navegador' && typeof speechSynthesis !== 'undefined') {
      const u = new SpeechSynthesisUtterance(limpar(trecho.fala.texto));
      const voz = vozPt();
      if (voz) u.voice = voz;
      u.lang = voz?.lang ?? 'pt-BR';
      u.rate = Math.min(2, velocidade * 1.05);
      const fimDoTrecho = trecho.fim;
      falando.current = { fim: fimDoTrecho };
      u.onend = u.onerror = () => {
        if (falando.current?.fim !== fimDoTrecho) return;
        falando.current = null;
        if (esperandoRef.current) {
          esperandoRef.current = false;
          esperar(false);
          tl.current?.play();
        }
      };
      speechSynthesis.speak(u);
    }
    if (narracao === 'gravada') {
      const src = comAudio(trecho.fala);
      if (!src) return;
      const a = audio.current ?? (audio.current = new Audio());
      a.src = src;
      a.playbackRate = velocidade;
      a.currentTime = Math.max(0, relogioRef.current.t - trecho.inicio);
      const fimDoTrecho = trecho.fim;
      // Rede lenta: a cena espera a voz terminar. Sem áudio, a legenda segue sozinha.
      a.onplaying = () => {
        falando.current = { fim: fimDoTrecho };
      };
      a.onended = a.onerror = () => {
        if (falando.current && falando.current.fim !== fimDoTrecho) return;
        falando.current = null;
        if (esperandoRef.current) {
          esperandoRef.current = false;
          esperar(false);
          tl.current?.play();
        }
      };
      a.play().catch(() => undefined);
      const proxima = plano.trechos[plano.trechos.indexOf(trecho) + 1];
      const adiante = proxima && comAudio(proxima.fala);
      if (adiante) {
        const p = new Audio();
        p.preload = 'auto';
        p.src = adiante;
      }
    }
  }, [trecho?.fala.id, tocando, narracao, salto]);

  const play = () => {
    if (aberta) return;
    if (fim) {
      terminar(false);
      tl.current?.seek(0);
    }
    if (!abriuRegistro.current) {
      abriuRegistro.current = true;
      record({ kind: 'open', lesson: aula, value: '' }).catch(() => undefined);
    }
    falaAtual.current = '';
    // O iPhone só libera o som dentro do toque. Este começo mudo abre a porta para as falas seguintes.
    if (narracao === 'gravada' && !audio.current) {
      const a = (audio.current = new Audio(comAudio(plano.trechos[0].fala)));
      a.muted = true;
      a.play().catch(() => undefined);
      a.pause();
      a.muted = false;
    }
    tocar(true);
    tl.current?.play();
    if (esperandoVoz) calar();
  };
  const pause = () => {
    tocar(false);
    tl.current?.pause();
    calar();
  };
  // Avançar para além de uma pergunta sem resposta para nela: a aula não pula a previsão do aluno.
  const ir = (alvo: number) => {
    const barreira = plano.paradas.find((p) => p.escolha === undefined && p.t < alvo);
    const destino = Math.max(0, Math.min(barreira ? barreira.t : alvo, plano.total - 0.01));
    calar();
    falaAtual.current = '';
    terminar(false);
    tl.current?.seek(destino);
    relogioRef.current.t = destino;
    setT(destino);
    // sem isto, saltar para outro ponto da mesma fala deixava o resto dela mudo
    saltar((n) => n + 1);
    if (barreira) {
      tl.current?.pause();
      tocar(false);
      abrir(barreira);
    }
  };
  const responder = (i: number) => {
    if (!aberta) return;
    const pausa = aberta.pausa,
      op = pausa.opcoes[i];
    if (pausa.exercicio && op.valor)
      record({ kind: 'attempt', lesson: aula, value: op.valor, correct: grade(exercicio, op.valor) }).catch(() => undefined);
    abrir(null);
    escolher((e) => ({ ...e, [aberta.cena]: i }));
    falaAtual.current = '';
    tocar(true);
    // o plano é refeito com o ramo escolhido; o efeito da linha do tempo retoma a reprodução
    retomar.current = true;
  };

  // Fecho: a aula entra no Meu céu como leitura concluída.
  const [salvo, salvar] = useState('');
  useEffect(() => {
    if (!fim) return;
    record({ kind: 'read', lesson: aula, value: 'yes' })
      .then(() => salvar('Aula guardada no Meu céu.'))
      .catch((e) => salvar((e as Error).message));
  }, [fim]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, select, textarea')) return;
      if (aberta && /^[1-3]$/.test(e.key)) {
        const i = Number(e.key) - 1;
        if (aberta.pausa.opcoes[i]) responder(i);
        return;
      }
      if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        tocando ? pause() : play();
      }
      if (e.key === 'ArrowRight') ir(relogioRef.current.t + 5);
      if (e.key === 'ArrowLeft') ir(relogioRef.current.t - 5);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });
  useEffect(() => () => calar(), [calar]);

  const cena = r.cenas[agora.cena];
  const partes = trecho ? legenda(trecho.fala.texto) : [];
  const capitulo = [...plano.capitulos].reverse().find((k) => k.t <= t + 0.01);
  return (
    <div className="aula-player" data-tocando={tocando ? '1' : '0'}>
      <div className="aula-palco">
        <Visual tipo={cena.visual.tipo} params={cena.visual.params ?? {}} acao={agora.acao} desde={t === 0 ? 1 : agora.desdeAcao} local={agora.local} />
        <div className="aula-faixa">
        <div className="aula-legenda" aria-live="polite">
          {trecho && !aberta && !fim && (tocando || t > 0) && (
            <p key={trecho.fala.id}>
              {narracao === 'gravada' && (
                <Estrela volume={tocando ? volume(r.gravacao?.[trecho.fala.id]?.n, t - trecho.inicio) : 0} />
              )}
              {partes.map((p, i) =>
                p.destaque ? (
                  <mark key={i} style={{ ['--sub' as string]: Math.min(1, agora.progresso * 2.2) }}>
                    {p.texto}
                  </mark>
                ) : (
                  <span key={i}>{p.texto}</span>
                ),
              )}
            </p>
          )}
        </div>
        {!tocando && !aberta && !fim && (
          <div className="aula-comeco">
            <button className="aula-grande" onClick={play} aria-label={t > 0 ? 'Continuar a aula' : 'Começar a aula'}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              <span>{t > 0 ? 'Continuar' : 'Começar a aula'}</span>
            </button>
            {t === 0 && (
              <p>
                {Math.round(plano.total / 60)} minutos {r.audio_base && 'com a voz da ' + r.voz} e {plano.paradas.length} perguntas para você
              </p>
            )}
          </div>
        )}
        {aberta && (
          <div className="aula-pergunta" role="dialog" aria-modal="false" aria-label="Pergunta da aula">
            <p className="aula-kicker">Sua vez, arrisque</p>
            <h2>{aberta.pausa.pergunta}</h2>
            <div>
              {aberta.pausa.opcoes.map((o, i) => (
                <button key={o.texto} onClick={() => responder(i)}>
                  <kbd>{i + 1}</kbd> {o.texto}
                </button>
              ))}
            </div>
          </div>
        )}
        {fim && (
          <div className="aula-pergunta aula-fim">
            <p className="aula-kicker">Fim da aula</p>
            <h2>{r.titulo}</h2>
            <p role="status">{salvo || student.sync}</p>
            <div>
              {proxima && <a href={`/assistir/${proxima.slug}/`}>Próxima com a Leda: {proxima.titulo}</a>}
              <button onClick={play}>Rever</button>
              <a href={`/aulas/${aula}/`}>Aula escrita e exercício</a>
              <a href="/painel/">Meu céu</a>
            </div>
          </div>
        )}
        {esperandoVoz && tocando && narracao === 'navegador' && <span className="aula-espera">narrando…</span>}
        </div>
      </div>
      <div className="aula-controles">
        <button onClick={tocando ? pause : play} aria-label={tocando ? 'Pausar' : 'Reproduzir'} disabled={!!aberta}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{tocando ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M8 5v14l11-7z" />}</svg>
        </button>
        <span className="aula-tempo">{relogio(t)} / {relogio(plano.total)}</span>
        <div className="aula-barra">
          <input
            type="range"
            min={0}
            max={plano.total}
            step={0.1}
            value={t}
            aria-label="Posição na aula"
            onChange={(e) => ir(Number(e.target.value))}
          />
          {plano.capitulos.map((k) => (
            <i key={k.nome} className="aula-marca" style={{ left: (100 * k.t) / plano.total + '%' }} title={k.nome} />
          ))}
          {plano.paradas.map((p) => (
            <i key={p.cena} className={'aula-marca aula-marca-pergunta' + (p.escolha !== undefined ? ' feita' : '')} style={{ left: (100 * p.t) / plano.total + '%' }} title="Pergunta" />
          ))}
        </div>
        <label>
          <span className="sr-only">Capítulo</span>
          <select value={capitulo?.nome} onChange={(e) => ir(plano.capitulos.find((k) => k.nome === e.target.value)!.t)} aria-label="Capítulo">
            {plano.capitulos.map((k) => (
              <option key={k.nome}>{k.nome}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Velocidade</span>
          <select value={velocidade} onChange={(e) => setVelocidade(Number(e.target.value))} aria-label="Velocidade">
            {VELOCIDADES.map((v) => (
              <option key={v} value={v}>{String(v).replace('.', ',')}×</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Narração</span>
          <select
            value={narracao}
            aria-label="Narração"
            onChange={(e) => {
              calar();
              falaAtual.current = '';
              setNarracao(e.target.value as Narracao);
            }}
          >
            {r.audio_base ? (
              <option value="gravada">Voz da {r.voz}</option>
            ) : (
              <option value="navegador">Voz do navegador</option>
            )}
            <option value="legendas">Só legendas</option>
          </select>
        </label>
      </div>
      <p className="aula-refs">
        {r.referencias.map((x, i) => (
          <span key={i}>{x.url ? <a href={x.url}>{x.texto}</a> : x.texto}</span>
        ))}
      </p>
    </div>
  );
}
