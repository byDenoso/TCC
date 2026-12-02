import { useEffect, useRef, useState } from 'react';
import { useFrame, useInView, type Lang } from '../shared';

// Distâncias médias ao Sol em unidades astronômicas; tamanhos em km. Tudo na mesma escala.
const AU_KM = 149597871;
const SUN_D = 1392700;
const bodies = [
  { id: 'mercurio', name: ['Mercúrio', 'Mercury'], au: 0.387, d: 4879, color: '#b9aea3', when: ['o tempo de escovar os dentes', 'about as long as brushing your teeth'] },
  { id: 'venus', name: ['Vênus', 'Venus'], au: 0.723, d: 12104, color: '#e6cf9c', when: ['uma música bem comprida', 'one very long song'] },
  { id: 'terra', name: ['Terra', 'Earth'], au: 1, d: 12742, color: '#6fa6e8', when: ['o tempo de passar um café', 'the time it takes to brew a coffee'] },
  { id: 'marte', name: ['Marte', 'Mars'], au: 1.524, d: 6779, color: '#d9784f', when: ['um banho demorado', 'a long shower'] },
  { id: 'jupiter', name: ['Júpiter', 'Jupiter'], au: 5.203, d: 139820, color: '#d8b48a', when: ['um episódio de série', 'one episode of a TV series'] },
  { id: 'saturno', name: ['Saturno', 'Saturn'], au: 9.537, d: 116460, color: '#e3d2a4', when: ['quase um jogo de futebol inteiro', 'almost a whole football match'] },
  { id: 'urano', name: ['Urano', 'Uranus'], au: 19.19, d: 50724, color: '#a8dce0', when: ['um filme bem longo', 'a very long film'] },
  { id: 'netuno', name: ['Netuno', 'Neptune'], au: 30.07, d: 49244, color: '#6f8fe8', when: ['uma tarde inteira', 'a whole afternoon'] },
] as const;
const END = 31;
// No modo acelerado, a viagem até Netuno dura 32 s (cerca de 470 vezes mais rápido que a luz real).
const TRIP_SECONDS = 32;

export default function RaioDeLuz({ lang }: { lang: Lang }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const track = useRef<HTMLDivElement>(null);
  const [au, setAu] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scale, setScale] = useState(240); // px por unidade astronômica
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth < 520 ? 150 : 240));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useFrame(inView && playing, (dt) => {
    setAu((a) => {
      const next = a + (dt * bodies[7].au) / TRIP_SECONDS;
      if (next >= bodies[7].au) {
        setPlaying(false);
        return bodies[7].au;
      }
      return next;
    });
  });
  useEffect(() => {
    const el = track.current;
    if (!el || !playing) return;
    el.scrollLeft = Math.max(0, 40 + au * scale - el.clientWidth * 0.35);
  }, [au, playing, scale]);
  const reached = bodies.filter((b) => au >= b.au);
  const last = reached[reached.length - 1];
  const kmPx = scale / AU_KM;
  function jump(target: number) {
    setPlaying(false);
    setAu(target);
    const el = track.current;
    if (el) el.scrollTo({ left: Math.max(0, 40 + target * scale - el.clientWidth * 0.35), behavior: 'smooth' });
  }
  return (
    <div className="gx-toy gx-raio" ref={ref}>
      <div className="gx-raio-track" ref={track} tabIndex={0} aria-label={lang ? 'The Solar System at true distances. Scroll sideways to explore.' : 'O Sistema Solar nas distâncias reais. Role para o lado para explorar.'}>
        <div className="gx-raio-inner" style={{ width: 80 + END * scale }}>
          <div className="gx-raio-sun" style={{ left: 40, width: Math.max(2, SUN_D * kmPx), height: Math.max(2, SUN_D * kmPx) }} />
          {bodies.map((b) => (
            <div key={b.id} className="gx-raio-body" data-reached={au >= b.au} style={{ left: 40 + b.au * scale }}>
              <i style={{ width: Math.max(1.5, b.d * kmPx), height: Math.max(1.5, b.d * kmPx), background: b.color }} />
              <span>{b.name[lang]}</span>
            </div>
          ))}
          <div className="gx-raio-beam" style={{ width: au * scale, left: 40 }} />
          <div className="gx-raio-photon" style={{ left: 40 + au * scale }} />
        </div>
      </div>
      <div className="gx-raio-map" aria-hidden="true">
        {bodies.map((b) => (
          <button key={b.id} type="button" tabIndex={-1} style={{ left: (b.au / END) * 100 + '%' }} onClick={() => jump(b.au)} data-reached={au >= b.au}>
            <span>{b.name[lang]}</span>
          </button>
        ))}
        <i style={{ left: (au / END) * 100 + '%' }} />
      </div>
      <div className="gx-actions">
        <button
          type="button"
          className="gx-btn"
          onClick={() => {
            if (au >= bodies[7].au) setAu(0);
            setPlaying(!playing);
          }}
        >
          {playing ? (lang ? 'Pause' : 'Pausar') : au === 0 ? (lang ? 'Leave the Sun' : 'Partir do Sol') : au >= bodies[7].au ? (lang ? 'Go again' : 'Ir de novo') : lang ? 'Keep going' : 'Continuar'}
        </button>
        <span className="gx-hint">{lang ? 'Sped up so the trip fits in half a minute.' : 'Acelerado para a viagem caber em meio minuto.'}</span>
      </div>
      <p className="gx-status" aria-live="polite">
        {last
          ? lang
            ? `Light reached ${last.name[1]}. In real life that takes ${last.when[1]}.`
            : `A luz chegou a ${last.name[0]}. Na vida real, isso leva ${last.when[0]}.`
          : lang
            ? 'The Sun is the dot on the left, at its true size. Every planet is a speck.'
            : 'O Sol é o pontinho à esquerda, no tamanho verdadeiro. Cada planeta é um grão.'}
      </p>
    </div>
  );
}
