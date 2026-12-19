import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { asset } from './assets';
import { mysteries, pauseKey, routeFor, type Checkpoint } from './misterios';
import { read } from './memoria';
import tess from './tess.json';
import captions from './escuta.json';

const run = tess.runs[1];
export const tasks = [
  {
    title: 'Onde está a massa?',
    ask: 'Procure o centro da curva dourada. Leve a mira até ele.',
    hint: 'O centro fica do lado de dentro do arco.',
    labels: ['À esquerda', 'No centro', 'À direita'],
    target: 1,
    note: 'O arco indica uma região que concentra massa.',
  },
  {
    title: 'De volta à sua rua',
    ask: 'Seu ponto é azul. Ajuste o tempo até o GPS encontrar você.',
    hint: 'Quanto mais tempo o sinal leva, maior a distância calculada.',
    labels: ['Menos tempo', 'Como estava', 'Mais tempo'],
    target: 0,
    note: 'Corrigi o tempo e o ponto do GPS voltou à minha rua.',
  },
  {
    title: 'Outra passagem · TESS',
    ask: 'É a mesma estrela em cinco instantes. Toque no brilho mais fraco.',
    hint: 'Compare o tamanho dos halos. Uma queda sutil também conta.',
    labels: ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto'],
    target: run.center,
    note: 'Achei a queda de brilho nos dados do TESS. Ainda é preciso testar outras explicações.',
  },
  {
    title: 'A última sombra',
    ask: 'O Sol acabou de apagar. Quando a última luz passa pela sua janela?',
    hint: 'A luz já tinha saído do Sol. Ela ainda precisa cruzar o espaço.',
    labels: ['Na hora', 'Um segundo', 'Cerca de 8 min'],
    target: 2,
    note: 'A última luz ainda viajou pouco mais de oito minutos até a Terra.',
  },
  {
    title: 'O código da estrela',
    ask: 'Arraste a faixa para a esquerda ou direita até as marcas coincidirem.',
    hint: 'Busque as duas linhas bem próximas, como na luz do sódio.',
    labels: ['Encurtar', 'Manter', 'Esticar'],
    target: 0,
    note: 'Reconheci o mesmo padrão de linhas, embora a luz tenha chegado mais vermelha.',
  },
];
export function Echo({
  id,
  phase,
  active,
  speed,
}: {
  id: number;
  phase: number;
  active: boolean;
  speed: number;
}) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, show] = useState(false);
  const [error, fail] = useState(false);
  const src = asset('/pistas/' + id + '-' + phase + '.mp3');
  const toggle = () => {
    const player = ref.current!;
    if (!player.paused) {
      player.pause();
      return;
    }
    player.playbackRate = speed;
    player.play().catch((e) => {
      if (e.name !== 'AbortError') fail(true);
    });
  };
  useEffect(() => {
    const audio = ref.current!;
    const stop = () => {
      if (document.hidden) audio.pause();
    };
    if (active && !document.hidden) toggle();
    document.addEventListener('visibilitychange', stop);
    return () => {
      audio.pause();
      document.removeEventListener('visibilitychange', stop);
    };
  }, [src, active]);
  return (
    <div className="echo">
      <audio
        src={src}
        ref={ref}
        preload="none"
        onEnded={() => show(false)}
        onPlay={() => {
          show(true);
          fail(false);
        }}
        onPause={() => show(false)}
      />
      <button type="button" aria-label="Narrado" aria-pressed={playing} onClick={toggle}>
        {playing ? 'Ⅱ  Narrado' : '▷  Narrado'}
      </button>
      <span>
        {error ? 'Áudio indisponível. ' : ''}
        {captions[id][phase]}
      </span>
    </div>
  );
}

export function EvidenceScene({
  id,
  choice,
  choose,
  town,
}: {
  id: number;
  choice: number;
  choose: (v: number) => void;
  town: string;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const ok = choice === tasks[id].target;
  const startX = useRef<number | null>(null);
  const [drag, move] = useState<number | null>(null);
  useEffect(() => {
    if (id === 2 || id === 3) return;
    const el = cv.current!;
    let live = true,
      frame = 0;
    import('./cenas').then(({ paint }) => {
      const start = performance.now();
      function draw() {
        if (!live) return;
        const t = matchMedia('(prefers-reduced-motion:reduce)').matches
          ? 1
          : Math.min(1, (performance.now() - start) / 820);
        const smooth = t * t * (3 - 2 * t);
        const c = el.getContext('2d')!;
        el.dataset.variant = id === 1 ? 'yes' : 'no';
        el.dataset.movie = 'no';
        let ready = true;
        if (id === 0) {
          el.dataset.take = ok ? '1' : '0';
          ready = paint(el, 111, 1);
          const x = choice < 0 ? 240 : [240, 479, 716][choice];
          c.save();
          c.strokeStyle = ok ? '#76ffd6' : '#fff';
          c.lineWidth = 4;
          c.beginPath();
          c.arc(x, 247, 35, 0, Math.PI * 2);
          c.stroke();
          for (const a of [0, 1, 2, 3]) {
            c.translate(x, 247);
            c.rotate((a * Math.PI) / 2);
            c.beginPath();
            c.moveTo(0, 20);
            c.lineTo(0, 50);
            c.stroke();
            c.rotate((-a * Math.PI) / 2);
            c.translate(-x, -247);
          }
          c.restore();
        } else if (id === 1) {
          ready = paint(el, 51, ok ? 0.72 * (1 - smooth) : choice === 2 ? 1 : 0.72);
        } else if (id === 4) {
          ready = paint(el, 67, drag ?? (ok ? 0.68 * (1 - smooth) : choice === 2 ? 1 : 0.68));
        }
        if ((!ready && performance.now() - start < 8000) || (ok && t < 1))
          frame = requestAnimationFrame(draw);
      }
      draw();
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [id, choice, ok, drag]);
  return (
    <div className={'evidence-scene scene-' + id + (ok ? ' aligned' : '')}>
      {id === 2 ? (
        <div className="tess-exhibit">
          <span>WASP-18　·　TESS / NASA</span>
          <div>
            {run.light.map((v, i) => (
              <button
                key={i}
                aria-label={
                  tasks[2].labels[i] +
                  ' momento, brilho relativo de ' +
                  (100 * v).toFixed(2).replace('.', ',') +
                  ' por cento'
                }
                aria-pressed={choice === i}
                onClick={() => choose(i)}
                disabled={ok}
              >
                <i style={{ opacity: Math.max(0.1, Math.min(0.98, 0.93 + 56 * (v - 1))) }} />
                {i + 1}
              </button>
            ))}
          </div>
          <small>Brilho realçado para comparação</small>
        </div>
      ) : id === 3 ? (
        <div className="last-day">
          <img src={asset('/luz/estacao.webp')} alt="Vista ilustrativa de uma cidade ao entardecer" />
          <span>{town || 'Da sua janela'} · ilustração</span>
          <strong>{ok ? 'Chegou o último raio' : 'Ainda é dia'}</strong>
        </div>
      ) : (
        <canvas
          ref={cv}
          style={{ touchAction: 'pan-y' }}
          onPointerDown={(e) => {
            if (ok) return;
            startX.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (id === 4 && startX.current != null)
              move(
                Math.min(
                  1,
                  Math.max(0, 0.68 + (3 * (e.clientX - startX.current)) / e.currentTarget.clientWidth),
                ),
              );
          }}
          onPointerCancel={() => {
            startX.current = null;
            move(null);
          }}
          onPointerUp={(e) => {
            if (ok || startX.current === null) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const dx = (e.clientX - startX.current) / rect.width;
            move(null);
            startX.current = null;
            if (id === 0)
              choose(Math.max(0, Math.min(2, Math.floor((3 * (e.clientX - rect.left)) / rect.width))));
            else if (Math.abs(dx) > 0.06) choose(dx < -0.16 ? 0 : dx > 0.06 ? 2 : 1);
          }}
          width="960"
          height="540"
          role="img"
          aria-label={ok ? tasks[id].note : tasks[id].ask}
        />
      )}
      {id === 1 && town && <strong className="town-flag">{town} · mapa ilustrativo</strong>}
      {id === 0 && ok && (
        <div className="arc-return">
          <img
            src={asset('/luz/queda-m.webp')}
            alt="A faixa de luz que vem da parte de trás do disco aparece acima da sombra."
          />
          <svg viewBox="0 0 960 540" aria-hidden="true">
            <path d="M191 296 C278 261 269 69 482 67 S678 268 778 296" pathLength="1" />
          </svg>
          <strong>Luz de trás do disco</strong>
        </div>
      )}
    </div>
  );
}

export function ReturnToStory() {
  const [id, set] = useState(-1);
  useEffect(() => {
    let observer: IntersectionObserver | undefined;
    const sync = () => {
      observer?.disconnect();
      set(-1);
      const index = read('cosmos:experiencia', -1);
      const lab = mysteries[index]?.lab;
      if (!lab || location.hash !== '#' + lab) return;
      const target = document.getElementById(lab);
      if (!target) return;
      observer = new IntersectionObserver(([entry]) => set(entry.isIntersecting ? index : -1));
      observer.observe(target);
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => {
      observer?.disconnect();
      window.removeEventListener('hashchange', sync);
    };
  }, []);
  const saved = id >= 0 ? read<Checkpoint | null>(pauseKey(id), null) : null;
  const target = id >= 0 ? document.getElementById(mysteries[id].lab) : null;
  if (!saved || !target) return null;
  return createPortal(
    <a className="back-to-clue" href={routeFor(id, saved.scene)}>
      ← Voltar à pista
    </a>,
    target,
  );
}
