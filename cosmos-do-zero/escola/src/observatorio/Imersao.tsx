import { Voo } from './Voo';
import { useEffect, useRef, useState } from 'react';
import { asset } from './assets';
import { read, keep, narrationKey, narrationPreference } from './memoria';
import { targets } from './missoes';

export const specials: Record<number, string> = {
  9: 'Apague o Sol',
  20: 'Quase à velocidade da luz',
  22: 'Enxergue o invisível',
  26: 'Desligue a gravidade',
  37: 'Dobre o espaço',
  47: 'Escolha o destino da estrela',
  50: 'Caia num buraco negro',
  68: 'Volte ao começo',
  79: 'Desligue a matéria escura',
  117: 'Descubra um planeta',
};
const skyKey = 'cosmos:estrelas:1';
export function light(n: number) {
  const sky = read<number[]>(skyKey, []);
  if (!sky.includes(n) && keep(skyKey, [...sky, n])) window.dispatchEvent(new Event('cosmos:estrela'));
}

export function Launch({ resume }: { resume: number }) {
  const [narrated, setVoice] = useState(true);
  useEffect(() => {
    const sync = () => setVoice(narrationPreference(true));
    sync();
    window.addEventListener('cosmos:voz', sync);
    return () => window.removeEventListener('cosmos:voz', sync);
  }, []);
  return (
    <section className="launch">
      <picture>
        <source media="(max-width:760px)" srcSet={asset('/luz/horizonte-m.webp')} />
        <img
          src={asset('/luz/horizonte.webp')}
          fetchPriority="high"
          alt="Ilustração do Sol nascendo sobre a Terra vista do espaço."
        />
      </picture>
      <Voo />
      <div className="departure">
        <span>Cosmos do Zero</span>
        <h1>
          Onde você está <em>agora?</em>
        </h1>
        <p>Saia da sua rua e descubra como ver a luz que vem de trás de um buraco negro.</p>
      </div>
      <div className="launch-actions">
        {resume > 0 && (
          <a className="ex-resume" href={'#aula-' + resume}>
            Continuar na aula {resume} →
          </a>
        )}
        <button data-screen="origem" data-narrated={narrated}>
          Assistir ao filme <span aria-hidden="true">→</span>
        </button>
        <label className="listen">
          <input
            type="checkbox"
            checked={narrated}
            onChange={(e) => {
              setVoice(e.target.checked);
              keep(narrationKey, e.target.checked);
            }}
          />{' '}
          Com narração
        </label>
        <div className="launch-links">
          <a href="#misterios">Escolher um mistério</a>
          <a href="#aula-1">Primeira aula ↓</a>
        </div>
      </div>
      <small>Terra · ilustração</small>
    </section>
  );
}
const icons = [
  'M12 2 3 21l9-4 9 4Z M12 2v15',
  'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 6 5 5',
  'M10 4q0 8 8 9-8 1-8 9-1-8-8-9 7-1 8-9Zm9-2v6m-3-3h6',
  'M19 15a8 8 0 1 1-10-10 M17 2v8m-4-4h8 M3 20 20 11',
];
export function Dock() {
  const dock = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = dock.current!;
    let last = scrollY;
    function scroll() {
      if (Math.abs(last - scrollY) < 12) return;
      nav.classList.toggle(
        'away',
        scrollY > innerHeight * 0.7 &&
          scrollY > last &&
          scrollY + innerHeight < document.body.scrollHeight - 50,
      );
      last = scrollY;
    }
    const activate = (e: Event) => {
      if (!e.isTrusted) return;
      const item = (e.target as Element).closest<HTMLElement>('[data-lesson]');
      if (!item) return;
      const el = e.target as Element,
        n = Number(item.dataset.lesson);
      if (
        !el.closest('.ex-window,.ex-tools,.takes button,.vary,.mission,.ex-rail,.state,.play-lab,.lightbox')
      )
        return;
      if (el.closest('.enlarge,.reset-lab,.adjust,.guide-start,.ex-control')) return;
      if (e.type === 'pointerup' && !el.closest('.ex-window')) return;
      if (e.type === 'input' && !el.matches('input[type=range]')) return;
      requestAnimationFrame(() => {
        const correct = !targets[n] || item.querySelector('.reached');
        if (n === 118 || n === 75 || n === 117 || !correct) return;
        light(n);
      });
    };
    const record = (e: Event) => {
      const n = ({ eclipse: 75, transit: 117, camera: 118 } as Record<string, number>)[
        (e as CustomEvent).detail
      ];
      if (n) light(n);
    };
    const events = ['input', 'click', 'pointerup'];
    events.forEach((t) => document.addEventListener(t, activate));
    window.addEventListener('cosmos:passo', record);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      events.forEach((t) => document.removeEventListener(t, activate));
      window.removeEventListener('cosmos:passo', record);
      window.removeEventListener('scroll', scroll);
    };
  }, []);
  const icon = (i: number) => (
    <svg
      width="22"
      height="22"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[i]} />
    </svg>
  );
  return (
    <nav className="travel-dock" ref={dock} aria-label="Viagem no celular">
      <a href="#guia-main">{icon(0)}Viajar</a>
      <button
        onClick={() => {
          const menu = document.querySelector<HTMLDetailsElement>('.ex header details')!;
          menu.open = true;
          menu.querySelector('input')?.focus({ preventScroll: true });
        }}
      >
        {icon(1)}Explorar
      </button>
      <button
        onClick={() => {
          const ns = Object.keys(specials);
          const choices = ns.filter((n) => !read<number[]>(skyKey, []).includes(+n));
          const pool = choices.length ? choices : ns;
          location.hash = 'aula-' + pool[Math.floor(Math.random() * pool.length)];
        }}
      >
        {icon(2)}Surpreenda-me
      </button>
      <a href="/painel/">{icon(3)}Meu espaço</a>
    </nav>
  );
}
const routes: Record<number, [string, string]> = {
  75: ['#aula-117', 'Atalho · encontrar um planeta na aula 117'],
  117: ['#tess', 'Ver dados do telescópio caçador de planetas (TESS)'],
  118: ['#diario', 'Abra seu diário de descobertas'],
};
const passage: Record<number, string> = {
  6: 'Você mediu uma torre sem subir nela. Agora a régua é a Terra, e o alvo é Júpiter.',
  11: 'Uma mensagem leva tempo para chegar. Ela também carrega pistas sobre quem a enviou.',
  25: 'Um ímã mudou a direção do feixe. Quem dobra o caminho de uma estação espacial?',
  39: 'A gravidade junta matéria. Como uma estrela aguenta o próprio peso?',
  40: 'O Sol se sustenta porque a pressão e a gravidade se equilibram. Experimente duas forças aqui no chão.',
  52: 'Perto de um buraco negro, testamos uma órbita. E se seguirmos o Sol pela galáxia inteira?',
  61: 'Você viu a teia de galáxias pronta. Agora vamos voltar no tempo para ver quando cada peça apareceu.',
  78: 'O gás revelou sua energia ao mover um peso. O que o movimento das estrelas revela sobre o que não vemos?',
  88: 'Para distinguir duas histórias do Universo, precisamos medir luz que viajou por bilhões de anos.',
  105: 'Você viu como dois erros podem se anular. O que fazer quando duas boas medidas ainda discordam?',
};
export function NextStep({ n, next }: { n: number; next?: string }) {
  const [href, text] = routes[n] || ['#aula-' + (n + 1), 'Próxima descoberta'];
  return (
    <>
      {passage[n] && <p className="chapter-bridge">{passage[n]}</p>}
      {n === 75 && (
        <a className="in-order" href="#aula-76">
          Continuar para a aula 76 →
        </a>
      )}
      <a
        href={href}
        onClick={
          n === 75
            ? () => {
                keep('cosmos:desvio', true);
                if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
                  window.dispatchEvent(new Event('cosmos:passagem'));
              }
            : undefined
        }
        className={'next-discovery' + (next && !routes[n] ? ' next-topic' : '')}
      >
        {next && !routes[n] ? (
          <span>
            <small>Próxima aula</small>
            {next}
          </span>
        ) : (
          <span>{text}</span>
        )}{' '}
        →
      </a>
    </>
  );
}

const starts = [1, 7, 12, 26, 40, 53, 62, 79, 89, 106, 119];
const names = [
  'Casa',
  'Escala',
  'Luz',
  'Gravidade',
  'Estrelas',
  'Galáxias',
  'Origem',
  'Invisível',
  'Pistas',
  'Fronteiras',
];
function chart(canvas: HTMLCanvasElement, found: number[], current: number, town: string) {
  const c = canvas.getContext('2d')!;
  const sky = c.createRadialGradient(300, 390, 0, 420, 535, 880);
  sky.addColorStop(0, '#0e3562');
  sky.addColorStop(1, '#020615');
  c.fillStyle = sky;
  c.fillRect(0, 0, 900, 1160);
  let seed = 4247;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = 'rgba(172,208,255,' + rnd() * 0.55 + ')';
    c.fillRect(900 * rnd(), 1160 * rnd(), 2, 2);
  }
  c.textAlign = 'center';
  c.fillStyle = '#ffcf86';
  c.font = 'bold 23px monospace';
  c.fillText('C O S M O S   D O   Z E R O', 450, 64);
  c.fillStyle = 'white';
  c.font = '600 45px Arial';
  c.fillText(town ? 'Meu céu · ' + town : 'Meu céu de descobertas', 450, 135, 820);
  names.forEach((name, k) => {
    const x = 235 + (k % 2) * 430,
      y = 235 + Math.floor(k / 2) * 179;
    const total = starts[k + 1] - starts[k];
    let lit = 0,
      prev = false;
    c.beginPath();
    for (let i = 0; i < total; i++) {
      const a = x + ((i + 0.35 * rnd()) / total - 0.46) * 355,
        b = y + (rnd() - 0.5) * 112;
      const on = found.includes(starts[k] + i);
      if (on) lit++;
      c.lineTo(a, b);
      c.strokeStyle = on && prev ? '#89ddff' : '#7698bc80';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = on ? '#ffedc0' : '#93a9c9';
      c.shadowColor = '#ffb139';
      c.shadowBlur = on ? 25 : 0;
      c.beginPath();
      c.arc(a, b, on ? 8 : 4, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.beginPath();
      c.moveTo(a, b);
      prev = on;
    }
    c.font = '600 28px Arial';
    c.fillStyle = current === k ? '#ffd389' : '#dfedff';
    c.fillText(name + '  ·  ' + lit + '/' + total, x, y + 98);
  });
  c.fillStyle = '#daecff';
  c.font = '25px Arial';
  c.fillText(found.length + ' de 118 descobertas     ✦     NEXO Research Institute', 450, 1110);
}
export function SkyMap({ panel = false }: { panel?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [found, set] = useState<number[]>([]);
  const [selected, choose] = useState(0);
  const [active, show] = useState(false);
  useEffect(() => {
    const sync = () => set(read<number[]>(skyKey, []));
    sync();
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          show(true);
          io.disconnect();
        }
      },
      { rootMargin: '240px' },
    );
    io.observe(ref.current!);
    addEventListener('cosmos:estrela', sync);
    addEventListener('storage', sync);
    return () => {
      io.disconnect();
      removeEventListener('cosmos:estrela', sync);
      removeEventListener('storage', sync);
    };
  }, []);
  useEffect(() => {
    if (active) chart(ref.current!, found, selected, read('cosmos:cidade', ''));
  }, [active, found, selected]);
  function download() {
    chart(ref.current!, found, selected, read('cosmos:cidade', ''));
    const a = document.createElement('a');
    a.download = 'Meu-ceu.png';
    a.href = ref.current!.toDataURL();
    a.click();
  }
  const next = Array.from(
    { length: starts[selected + 1] - starts[selected] },
    (_, i) => starts[selected] + i,
  ).find((n) => !found.includes(n));
  return (
    <section className="star-map" id="meu-ceu" tabIndex={-1}>
      <canvas
        ref={ref}
        width="900"
        height="1160"
        role="img"
        aria-label={'Seu mapa de dez constelações com ' + found.length + ' estrelas acesas'}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const row = Math.floor((((e.clientY - r.top) * 1160) / r.height - 156) / 179);
          if (row >= 0 && row < 5) choose(2 * row + Number(e.clientX - r.left > r.width / 2));
        }}
      />
      <div>
        <h2>Seu pedaço do céu</h2>
        <p>
          Resolva um desafio, explore uma cena livre ou termine um filme para acender uma estrela. Cada
          constelação reúne um capítulo.
        </p>
        <label>
          Escolha uma constelação
          <select value={selected} onChange={(e) => choose(+e.target.value)}>
            {names.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <a href={(panel ? '/' : '') + '#aula-' + (next || starts[selected])}>
          {next ? 'Acender a próxima estrela' : 'Rever a constelação'} →
        </a>
        <button onClick={download}>Salvar meu céu em imagem ↓</button>
        {!panel && <button data-screen="119">Voltar para casa →</button>}
        <small>Progresso salvo neste navegador.</small>
      </div>
    </section>
  );
}
