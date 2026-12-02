import { useState } from 'react';
import { useFrame, useInView, type Lang } from '../shared';

// A luz leva cerca de 8 min 20 s do Sol à Terra. Acelerado, o mesmo percurso dura 8,3 s (60 vezes mais rápido).
const REAL = 499;
const FAST = REAL / 60;
const SUN_X = 70;
const EARTH_X = 900;

export default function LuzDoSol({ lang }: { lang: Lang }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [off, setOff] = useState(false);
  const [realTime, setRealTime] = useState(false);
  const [progress, setProgress] = useState(0);
  const duration = realTime ? REAL : FAST;
  useFrame(inView && off && progress < 1, (dt) => setProgress((p) => Math.min(1, p + dt / duration)));
  const front = SUN_X + (EARTH_X - SUN_X) * progress;
  const arrived = progress >= 1;
  function toggle() {
    setProgress(0);
    setOff(!off);
  }
  const status = !off
    ? lang
      ? 'The Sun is shining. Its light streams towards Earth.'
      : 'O Sol está aceso. A luz dele flui em direção à Terra.'
    : arrived
      ? lang
        ? 'Now Earth goes dark. The last light has arrived.'
        : 'Agora a Terra escurece. A última luz chegou.'
      : lang
        ? 'The Sun is already out, but on Earth it is still daytime.'
        : 'O Sol já apagou, mas na Terra ainda é dia.';
  return (
    <div className="gx-toy gx-luz" ref={ref} data-off={off} data-arrived={arrived}>
      <svg viewBox="0 0 1000 260" role="img" aria-label={status}>
        <defs>
          <radialGradient id="gx-sun-glow">
            <stop offset="0" stopColor="#fff4cf" />
            <stop offset=".45" stopColor="#ffc35c" />
            <stop offset="1" stopColor="#ff8a1f" stopOpacity="0" />
          </radialGradient>
          <clipPath id="gx-light-clip">
            <rect x={off ? front : SUN_X} y="0" width={EARTH_X - (off ? front : SUN_X)} height="260" />
          </clipPath>
          <linearGradient id="gx-earth-day" x1="0" x2="1">
            <stop offset="0" stopColor="#7fb7ff" />
            <stop offset=".55" stopColor="#2f6fb7" />
            <stop offset="1" stopColor="#0d2240" />
          </linearGradient>
        </defs>
        <g clipPath="url(#gx-light-clip)" className="gx-rays">
          {[-60, -30, 0, 30, 60].map((dy, i) => (
            <line key={dy} x1={SUN_X} x2={EARTH_X} y1={130 + dy * 0.55} y2={130 + dy * 0.08} style={{ animationDelay: -i * 0.23 + 's' }} />
          ))}
        </g>
        <circle cx={SUN_X} cy="130" r="95" fill="url(#gx-sun-glow)" className="gx-sun-glow" />
        <circle cx={SUN_X} cy="130" r="46" className="gx-sun-disc" />
        {off && !arrived && <line x1={front} x2={front} y1="60" y2="200" className="gx-front" />}
        <circle cx={EARTH_X} cy="130" r="20" fill="url(#gx-earth-day)" className="gx-earth" />
        <text x={SUN_X} y="250" textAnchor="middle" className="gx-svg-label">{lang ? 'Sun' : 'Sol'}</text>
        <text x={EARTH_X} y="250" textAnchor="middle" className="gx-svg-label">{lang ? 'Earth' : 'Terra'}</text>
      </svg>
      <div className="gx-clock" aria-hidden="true">
        <span className="gx-cup">
          <i style={{ height: progress * 100 + '%' }} />
        </span>
        <span>{lang ? 'brewing a coffee…' : 'passando um café…'}</span>
      </div>
      <div className="gx-actions">
        <button type="button" className="gx-btn" onClick={toggle}>
          {off ? (lang ? 'Switch the Sun back on' : 'Acender o Sol de novo') : lang ? 'Switch off the Sun' : 'Apagar o Sol'}
        </button>
        <label className="gx-check">
          <input type="checkbox" checked={realTime} onChange={(e) => setRealTime(e.target.checked)} />
          {lang ? 'Real time (no speed-up)' : 'Em tempo real (sem acelerar)'}
        </label>
      </div>
      <p className="gx-status" aria-live="polite">{status}</p>
    </div>
  );
}
