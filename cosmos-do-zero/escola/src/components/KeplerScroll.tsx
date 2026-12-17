import { useEffect, useRef } from 'react';
import { keplerFrame, outerPeriod, percent } from '../lib/kepler-clock';
import styles from './KeplerScroll.module.css';

const finish = keplerFrame(1);

export default function KeplerScroll() {
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = panel.current;
    if (!node || !window.matchMedia || !window.IntersectionObserver) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let near = false;
    let disposed = false;
    let generation = 0;
    let stop: (() => void) | undefined;
    function clear() {
      generation++;
      stop?.();
      stop = undefined;
    }
    const sync = () => {
      clear();
      if (disposed || !near || reduced.matches || document.hidden) return;
      const ticket = generation;
      void import('./kepler-motion').then(({ mountKepler }) => {
        if (ticket === generation) stop = mountKepler(node);
      }).catch(() => {
        // The final frame and the full explanation were already rendered on the server.
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting !== near) {
        near = entry.isIntersecting;
        sync();
      }
    }, { rootMargin: '320px 0px' });
    observer.observe(node);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true;
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      clear();
    };
  }, []);

  return (
    <figure ref={panel} data-kepler="" className={styles.panel}>
      <div className={styles.chart} aria-hidden="true">
        <svg viewBox="-138 -136 276 272" focusable="false">
          <path d="M0-119V-12 M-114 0H-104 M114 0H104 M0 114V104" className={styles.guides} />
          <text y="-124" textAnchor="middle" className={styles.start}>PARTIDA</text>
          <circle r="13" fill="none" stroke="currentColor" opacity=".3" />
          <circle r="7" fill="currentColor" />
          {([['inner', 54], ['outer', 108]] as const).map(([name, r]) => (
            <g key={name} className={styles[name]}>
              <circle r={r} fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".25" />
              <circle r={r} data-arc={name} fill="none" stroke="currentColor" strokeWidth="2"
                pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - finish[name]} transform="rotate(-90)" />
              <g data-body={name} transform={'rotate(' + 360 * finish[name] + ')'}>
                <g transform={'translate(0 ' + -r + ')'} fill="currentColor">
                  {name === 'inner'
                    ? <path d="M0-7 7 0 0 7 -7 0Z" />
                    : <circle r="6" />}
                </g>
              </g>
            </g>
          ))}
        </svg>
        <div className={styles.readings}>
          <span className={styles.inner}>◆ 1 ua <b data-read="inner">{percent(finish.inner)}</b></span>
          <span className={styles.outer}>● 2 ua <b data-read="outer">{percent(finish.outer)}</b></span>
        </div>
      </div>
      <figcaption className={styles.caption}>
        <span className={styles.eyebrow}>Terceira lei de Kepler</span>
        <strong>Um ano aqui. E ali?</strong>
        <p>Os dois planetas partem alinhados. Quando o de dentro completa uma volta, o de fora
          percorreu só <b>{percent(finish.outer)}</b> da sua.</p>
        <p>Dobrar o raio de 1 para 2 unidades astronômicas (ua) faz o ano passar de
          1 para cerca de <b>{outerPeriod.toFixed(2).replace('.', ',')} anos terrestres</b>.</p>
        <p className={styles.note}>Órbitas circulares em torno da mesma estrela de uma massa solar.
          Massas planetárias desprezíveis. Marcadores ampliados.</p>
        <p className={styles.hint}>O quadro final mostra um ano terrestre. Com animação,
          role para avançar ou voltar no tempo. A rolagem representa tempo, não distância.</p>
      </figcaption>
    </figure>
  );
}
