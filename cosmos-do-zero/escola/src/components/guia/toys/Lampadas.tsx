import { useState } from 'react';
import type { Lang } from '../shared';

// Duas lâmpadas iguais. O brilho aparente cai com o quadrado da distância.
// O visitante afasta a lâmpada de referência até as duas parecerem iguais; aí a distância é a mesma.
const MIN = 1;
const MAX = 10;
const TOL = 0.06;

function glow(d: number) {
  // brilho aparente relativo a uma lâmpada na distância mínima
  const b = (MIN / d) ** 2;
  // a percepção de brilho é mais próxima da raiz do que do valor linear
  const p = Math.sqrt(b);
  return { opacity: 0.12 + 0.88 * p, scale: 0.35 + 0.65 * p };
}

function Bulb({ d, label }: { d: number; label: string }) {
  const g = glow(d);
  return (
    <figure className="gx-bulb">
      <div className="gx-bulb-light" style={{ opacity: g.opacity, transform: `scale(${g.scale})` }} />
      <i className="gx-bulb-core" style={{ opacity: 0.35 + 0.65 * g.opacity }} />
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export default function Lampadas({ lang }: { lang: Lang }) {
  const [mystery, setMystery] = useState(6.3);
  const [d, setD] = useState(1.6);
  const [round, setRound] = useState(0);
  const matched = Math.abs(d - mystery) / mystery < TOL;
  const status = matched
    ? lang
      ? 'They look the same! So both bulbs are the same distance away. You just measured a distance without travelling there.'
      : 'Parecem iguais! Então as duas lâmpadas estão à mesma distância. Você mediu uma distância sem ir até lá.'
    : d < mystery
      ? lang
        ? 'Your bulb still looks brighter. Move it further away.'
        : 'A sua lâmpada ainda parece mais forte. Afaste mais.'
      : lang
        ? 'Now yours looks fainter. Bring it a little closer.'
        : 'Agora a sua parece mais fraca. Traga um pouco mais perto.';
  const toPct = (v: number) => ((v - MIN) / (MAX - MIN)) * 100;
  return (
    <div className="gx-toy gx-lampadas" data-matched={matched}>
      <div className="gx-bulbs" role="img" aria-label={status}>
        <Bulb d={d} label={lang ? 'your bulb' : 'sua lâmpada'} />
        <Bulb d={mystery} label={lang ? 'mystery bulb' : 'lâmpada misteriosa'} />
      </div>
      <div className="gx-corridor" aria-hidden="true">
        <span className="gx-eye">{lang ? 'you' : 'você'}</span>
        <i className="gx-corridor-mine" style={{ left: toPct(d) + '%' }} />
        {matched && <i className="gx-corridor-mystery" style={{ left: toPct(mystery) + '%' }} />}
      </div>
      <label className="gx-range">
        <span>{lang ? 'Move your bulb away' : 'Afastar a sua lâmpada'}</span>
        <input
          type="range"
          min={MIN * 100}
          max={MAX * 100}
          value={Math.round(d * 100)}
          aria-valuetext={status}
          onChange={(e) => setD(Number(e.target.value) / 100)}
        />
      </label>
      <div className="gx-actions">
        <button
          type="button"
          className="gx-btn"
          disabled={!matched}
          onClick={() => {
            const next = round + 1;
            setRound(next);
            setMystery([3.4, 8.6, 5.1, 9.3, 2.5, 7.2][next % 6]);
            setD(MIN + 0.6);
          }}
        >
          {lang ? 'Another mystery bulb' : 'Outra lâmpada misteriosa'}
        </button>
        <span className="gx-hint">
          {lang ? 'The corridor below shows where your bulb is.' : 'O corredor embaixo mostra onde está a sua lâmpada.'}
        </span>
      </div>
      <p className="gx-status" aria-live="polite">{status}</p>
    </div>
  );
}
