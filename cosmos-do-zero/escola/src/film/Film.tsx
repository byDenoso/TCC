import { memo, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { Icon } from '../journey/navigation';
import { book, sources, chapters, code } from '../journey/book';
import { record, useStudent } from '../lib/student';
import { compact } from '../lib/school';
import { summarize } from '../lib/records';
import { anchor, chapterStops, type Cut } from './cut';
import { drive } from './drive';

function Prediction({ cut }: { cut: Cut }) {
  const [choice, choose] = useState<number>();
  return (
    <div className="film-choices" role="group" aria-label={'Previsão da aula ' + cut.n}>
      {cut.options.map((label, i) => (
        <button type="button" key={label} aria-pressed={choice === i} onClick={() => choose(i)}>
          {label}
        </button>
      ))}
      <span role="status">
        {choice !== undefined &&
          (choice === cut.answer ? 'Sua previsão coincide com o modelo.' : 'Compare com o resultado a seguir.')}
      </span>
    </div>
  );
}
function Register({ c }: { c: Cut }) {
  const student = useStudent();
  const stats = summarize(student.entries);
  const complete = c.series ? stats.read.has(c.id) || stats.done.has(c.id) : stats.discoveries.has(c.id);
  const [busy, wait] = useState(false),
    [error, report] = useState('');
  const save = async () => {
    try {
      wait(true);
      report('');
      await record({ kind: 'open', lesson: c.id, value: '' });
      await record({ kind: c.series ? 'read' : 'discovery', lesson: c.id, value: c.series ? 'yes' : '' });
    } catch (e) {
      report((e as Error).message);
    } finally {
      wait(false);
    }
  };
  return (
    <>
      <button className="film-save" disabled={complete || busy || !student.loaded} onClick={save}>
        <Icon n={complete ? 'check' : 'plus'} />
        {complete ? 'Registrada' : busy ? 'Salvando…' : c.series ? 'Concluir leitura' : 'Registrar descoberta'}
      </button>
      <span role="status">{error || student.sync}</span>
    </>
  );
}
function Inspect({ c, handle }: { c: Cut; handle: MutableRefObject<Handle | null> }) {
  const [opened, show] = useState(false);
  const station = book.find((a) => a.id === c.group)!;
  const [source, url] = c.source ?? sources[station.source];
  const s = c.series;
  return (
    <details
      className="film-details"
      onToggle={(e) => {
        show(e.currentTarget.open);
        handle.current?.inspect();
      }}
    >
      <summary>Experimentar aqui</summary>
      {opened && (
        <>
          <label>
            Arraste para rever a mudança
            <input
              type="range"
              min={0}
              max={1000}
              defaultValue={1000}
              onInput={() => handle.current?.inspect()}
            />
          </label>
          {s?.caption && <p>{s.caption}</p>}
          {s ? (
            <dl>
              {s.labels.map((l, i) => (
                <div key={l}>
                  <dt>{l}</dt>
                  <dd>
                    {compact(s.points[s.from][i])} → {compact(s.points[s.to][i])}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <>
              <p>{station.like}</p>
              <p>{station.limit}</p>
              <p>{station.evidence}</p>
            </>
          )}
          <a href={url} target="_blank" rel="noopener noreferrer">
            {source} ↗
          </a>
        </>
      )}
    </details>
  );
}
const Story = memo(function Story({ cuts, handle }: { cuts: Cut[]; handle: MutableRefObject<Handle | null> }) {
  return (
    <div className="film-story" lang="pt-BR">
      {cuts.map((c) =>
        c.n ? (
          <article
            key={c.id}
            id={anchor(c)}
            className="film-item film-lesson"
            aria-labelledby={'film-q-' + c.n}
          >
            <div className="film-beat">
              <div>
                <p className="film-kicker">
                  {c.series ? 'Aula' : 'Estação'} {String(c.n).padStart(3, '0')} <i /> {chapters[c.ch - 1]}
                </p>
                <h2 id={'film-q-' + c.n}>{c.title}</h2>
                <p>{c.lead}</p>
                <Prediction cut={c} />
              </div>
            </div>
            <div className="film-beat film-outcome">
              <div>
                <p className="film-kicker">
                  Descoberta <i /> {String(c.n).padStart(3, '0')}
                </p>
                <p className="film-fact">{c.outcome}</p>
                <Inspect c={c} handle={handle} />
                <p>{c.bridge}</p>
                <div className="film-action">
                  <a className="film-go" href={c.href}>
                    {c.series ? 'Abrir aula completa' : 'Controlar a experiência'} <Icon n="arrow" />
                  </a>
                  <Register c={c} />
                </div>
              </div>
            </div>
          </article>
        ) : (
          <section key={c.id} id={anchor(c)} className="film-item film-title" aria-label={'Capítulo ' + c.ch}>
            <div>
              <p className="film-kicker">
                Capítulo {code(c.ch)} de {code(chapters.length)} <i />
              </p>
              <h2>{c.title}</h2>
              <p>{c.lead}</p>
            </div>
          </section>
        ),
      )}
    </div>
  );
});

export type Handle = ReturnType<typeof drive>;
export default function Film({ cuts, handle }: { cuts: Cut[]; handle: MutableRefObject<Handle | null> }) {
  const root = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [index, set] = useState(0),
    [playing, run] = useState(false),
    [rate, speed] = useState(1),
    [opened, open] = useState(false);
  const cut = cuts[index];
  const markers = useMemo(() => chapterStops(cuts), [cuts]);
  // Only scroll the panel, not the long document behind the dialog.
  useEffect(() => {
    const panel = dialog.current;
    if (!opened || !panel?.open) return;
    const current = panel.querySelector<HTMLElement>('a[aria-current="step"]');
    if (!current) return;
    const row = current.getBoundingClientRect();
    panel.scrollTop += row.top - panel.getBoundingClientRect().top -
      Math.max(80, (panel.clientHeight - row.height) / 2);
  }, [opened]);
  useEffect(() => {
    const engine = drive(root.current!, cuts, set, run);
    handle.current = engine;
    return () => {
      engine.destroy();
      handle.current = null;
    };
  }, [cuts, handle]);
  const go = (i: number) => handle.current?.seek(i, undefined, true);
  return (
    <section ref={root} className="film" aria-label="A viagem contínua" lang="pt-BR">
      <div className="film-screen">
        <canvas className="film-sky" aria-hidden="true" />
        <div className="film-plate" aria-hidden="true" />
        <canvas className="film-earth" aria-hidden="true" />
        <div className="film-sight" role="img" aria-label={cut.title}>
          <canvas className="film-scene" />
          <canvas className="film-graph" />
          <span className="film-measure" />
        </div>
        <a className="film-credit" href="/fontes/#cinema">
          Fontes e créditos
        </a>
      </div>
      <div className="film-dock">
        <div className="film-controls">
          <input
            aria-label="Percorrer as 118 aulas"
            type="range"
            className="film-scrub"
            min={0}
            max={1000}
            defaultValue={0}
            step="0.1"
            onChange={(e) => {
              const k = (Number(e.target.value) * cuts.length) / 1000;
              const i = Math.min(cuts.length - 1, Math.floor(k));
              handle.current?.seek(i, Math.min(0.94, Math.max(0.06, k - i)));
            }}
            onKeyDown={(e) => {
              if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
                e.preventDefault();
                go(
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? cuts.length - 1
                      : index + (['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : -1),
                );
              }
            }}
          />
          <div className="film-landmarks" aria-hidden="true">
            {markers.map(({ ch, at }) => (
              <i key={ch} style={{ left: at + '%' }} data-current={ch === cut.ch} />
            ))}
          </div>
          <button
            className="film-contents"
            aria-label={'Abrir capítulos. Capítulo ' + cut.ch + ' · ' + chapters[cut.ch - 1]}
            aria-haspopup="dialog"
            onClick={() => {
              handle.current?.stop();
              open(true);
              dialog.current?.showModal();
            }}
          >
            <Icon n="compass" />
            <span>
              {code(cut.ch)}
              <b> · {chapters[cut.ch - 1]}</b>
            </span>
            <Icon n="down" />
          </button>
          <span className="film-count" key={cut.id}>
            {cut.n ? 'Aula ' + cut.n + ' / 118' : 'Cap. ' + code(cut.ch) + ' / 10'}
          </span>
          <div className="film-keys">
            <button aria-label="Anterior" title="Anterior" onClick={() => go(index - 1)}>
              <Icon n="back" />
            </button>
            <button
              data-playing={playing}
              aria-label={playing ? 'Pausar viagem' : 'Reproduzir viagem'}
              title={playing ? 'Pausar viagem' : 'Avançar automaticamente'}
              onClick={() => handle.current?.toggle()}
            >
              <Icon n={playing ? 'pause' : 'play'} />
            </button>
            <button aria-label="Próxima" title="Próxima" onClick={() => go(index + 1)}>
              <Icon n="next" />
            </button>
            <button
              className="film-speed"
              title="Alterar velocidade"
              aria-label={'Velocidade de reprodução · ' + rate + ' vezes'}
              onClick={() => {
                const r = rate === 1 ? 1.5 : rate === 1.5 ? 2 : rate === 2 ? 0.75 : 1;
                speed(r);
                handle.current?.rate(r);
              }}
            >
              {String(rate).replace('.', ',')}×
            </button>
          </div>
        </div>
      </div>
      <Story cuts={cuts} handle={handle} />
      <dialog
        className="film-menu"
        ref={dialog}
        aria-labelledby="film-heading"
        onClose={() => open(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="film-scroll">
          <header>
            <h2 id="film-heading">Os dez capítulos</h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Fechar capítulos">
              <Icon n="close" />
            </button>
          </header>
          {opened &&
            markers.map(({ ch, first, last }) => (
              <details key={ch} open={ch === cut.ch}>
                <summary>
                  <span>{code(ch)} · {chapters[ch - 1]}</span>
                  <small>Aulas {first}–{last}</small>
                </summary>
                {cuts.map((c, i) =>
                  c.ch !== ch ? null : (
                    <a
                      key={c.id}
                      aria-current={i === index ? 'step' : undefined}
                      href={'#' + anchor(c)}
                      onClick={(e) => {
                        e.preventDefault();
                        dialog.current?.close();
                        go(i);
                      }}
                    >
                      <span>{c.n || '–'}</span>
                      {c.n ? c.title : 'Abertura do capítulo'}
                    </a>
                  ),
                )}
              </details>
            ))}
        </div>
      </dialog>
    </section>
  );
}
