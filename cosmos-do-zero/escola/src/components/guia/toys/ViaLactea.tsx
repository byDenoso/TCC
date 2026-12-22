import { useState } from 'react';
import { useFrame, useInView, type Lang } from '../shared';

// Uma volta do Sol em torno do centro da Via Láctea leva cerca de 230 milhões de anos.
// Marcos (em frações de volta): fim dos dinossauros há 66 milhões de anos, gigantes do Jurássico há ~150 milhões,
// primeiros dinossauros há ~230 milhões.
const marks = [
  { at: 0, text: ['Hoje', 'Today'] },
  { at: 66 / 230, text: ['Um asteroide encerra a era dos dinossauros', 'An asteroid ends the age of dinosaurs'] },
  { at: 150 / 230, text: ['Dinossauros gigantes andam pela Terra', 'Giant dinosaurs roam the Earth'] },
  { at: 1, text: ['Surgem os primeiros dinossauros', 'The first dinosaurs appear'] },
] as const;

// Centro e órbita desenhados sobre a fotografia de NGC 1300 (proporção 1536 × 876).
const C = { x: 0.496, y: 0.531 };
const R = { x: 0.2, y: 0.2 * 0.62 * (1536 / 876) };
const START = 0.62 * Math.PI;

export default function ViaLactea({ lang }: { lang: Lang }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [turn, setTurn] = useState(0);
  const [playing, setPlaying] = useState(false);
  useFrame(inView && playing, (dt) =>
    setTurn((t) => {
      const next = t + dt / 9;
      if (next >= 1) {
        setPlaying(false);
        return 1;
      }
      return next;
    }),
  );
  // Voltar no tempo = andar para trás na órbita (sentido horário na imagem).
  const angle = START + turn * 2 * Math.PI;
  const sun = { x: C.x + R.x * Math.cos(angle), y: C.y - R.y * Math.sin(angle) };
  const mark = [...marks].reverse().find((m) => turn >= m.at - 0.004) ?? marks[0];
  const steps = Math.max(2, Math.ceil(turn * 90));
  const trail = Array.from({ length: steps }, (_, i) => {
    const a = START + (i / (steps - 1)) * turn * 2 * Math.PI;
    return `${(C.x + R.x * Math.cos(a)) * 100},${(C.y - R.y * Math.sin(a)) * 100}`;
  }).join(' ');
  return (
    <div className="gx-toy gx-via" ref={ref}>
      <div className="gx-via-stage">
        <img
          src="/museu/fotografias/galaxias.webp"
          srcSet="/museu/fotografias/galaxias-608.webp 608w, /museu/fotografias/galaxias.webp 1536w"
          sizes="(max-width: 800px) 92vw, 760px"
          width={1536}
          height={876}
          alt={lang ? 'Barred spiral galaxy NGC 1300, similar to the Milky Way.' : 'Galáxia espiral barrada NGC 1300, parecida com a Via Láctea.'}
          draggable={false}
        />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx={C.x * 100} cy={C.y * 100} rx={R.x * 100} ry={R.y * 100} className="gx-via-orbit" />
          {turn > 0 && <polyline points={trail} className="gx-via-trail" />}
        </svg>
        <span className="gx-via-sun" style={{ left: sun.x * 100 + '%', top: sun.y * 100 + '%' }}>
          <i />
          <b>{lang ? 'Sun' : 'Sol'}</b>
        </span>
        <span className="gx-via-center" style={{ left: C.x * 100 + '%', top: C.y * 100 + '%' }}>
          {lang ? 'centre' : 'centro'}
        </span>
      </div>
      <label className="gx-range">
        <span>{lang ? 'Go back in time' : 'Voltar no tempo'}</span>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(turn * 1000)}
          aria-valuetext={mark.text[lang]}
          onChange={(e) => {
            setPlaying(false);
            setTurn(Number(e.target.value) / 1000);
          }}
        />
      </label>
      <ol className="gx-marks" aria-hidden="true">
        {marks.map((m) => (
          <li key={m.at} style={{ left: m.at * 100 + '%' }} data-on={turn >= m.at - 0.004}>
            <span>{m.text[lang]}</span>
          </li>
        ))}
      </ol>
      <div className="gx-actions">
        <button
          type="button"
          className="gx-btn"
          onClick={() => {
            if (turn >= 1) setTurn(0);
            setPlaying(!playing);
          }}
        >
          {playing ? (lang ? 'Pause' : 'Pausar') : turn >= 1 ? (lang ? 'Back to today' : 'Voltar para hoje') : lang ? 'Rewind one full lap' : 'Voltar uma volta inteira'}
        </button>
      </div>
      <p className="gx-status" aria-live="polite">
        <strong>{mark.text[lang]}.</strong>{' '}
        {turn >= 1
          ? lang
            ? 'One full lap. The Sun is back where it started.'
            : 'Uma volta completa. O Sol voltou ao mesmo ponto.'
          : turn > 0
            ? lang
              ? 'The Sun keeps moving around the centre, carrying the whole Solar System.'
              : 'O Sol segue girando em torno do centro, levando o Sistema Solar inteiro.'
            : lang
              ? 'The Sun is drawn where it would be in a galaxy like ours.'
              : 'O Sol está desenhado onde estaria numa galáxia como a nossa.'}
      </p>
    </div>
  );
}
