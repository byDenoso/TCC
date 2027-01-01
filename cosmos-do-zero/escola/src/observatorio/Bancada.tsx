import { actions, mode, positions, prompts } from './modos';
import { useRef } from 'react';
export function Switches({ n, act }: { n: number; act: string[] }) {
  const kind = mode(n);
  const handle = useRef<HTMLDivElement>(null);
  function update(key: string, value?: string) {
    handle
      .current!.closest('.ex-tools')!
      .dispatchEvent(new CustomEvent('experiment', { detail: { key, value } }));
  }
  const labels = actions[n] || act.slice(1, 3);
  if (kind === 'rail' || kind === 'time' || kind === 'launch') return null;
  return (
    <div className="alternates" ref={handle}>
      {kind === 'steps' ? (
        <>
          <button aria-label="Diminuir" onClick={() => update('less')}>
            −
          </button>
          <strong>{act[0]}</strong>
          <button aria-label="Aumentar" onClick={() => update('more')}>
            +
          </button>
        </>
      ) : kind === 'pair' || actions[n] ? (
        labels.map((t, i) => {
          const v = positions[n]?.[i] ?? i * 100;
          return (
            <button key={i} className="state" data-position={v} onClick={() => update('set', String(v))}>
              {t}
            </button>
          );
        })
      ) : (
        <button className="direct" onClick={() => update('next')}>
          {prompts[n] || act[0]} <span>↔</span>
        </button>
      )}
    </div>
  );
}
export function Extras({ n }: { n: number }) {
  if (![20, 26, 30, 45, 51, 53, 65, 75, 105, 117, 118].includes(n)) return null;
  const labels: Record<number, string[]> = {
    20: ['Vista da nave', 'Vista do solo'],
    75: ['Ver de lado', 'Voltar ao eclipse'],
    26: ['Lançar com este impulso'],
    30: ['Lançar com esta velocidade'],
    45: ['Comprimir devagar', 'Comprimir depressa'],
    105: ['Pesar só o livro', 'Pesar por diferença'],
    51: ['Comparar os relógios', 'Ver erro no mapa'],
    53: ['Olhar de perfil', 'Olhar de frente'],
    65: ['Mudar de galáxia'],
    117: ['Planeta maior', 'Planeta menor'],
    118: ['Deslocar a câmera', 'Retornar a câmera'],
  };
  return (
    <div className="variation">
      <button className="vary" data-first={labels[n][0]} data-second={labels[n][1]}>
        {labels[n][0]}
      </button>
      <span role="status" className="outcome" />
    </div>
  );
}

export function bindExperiment(
  n: number,
  display: HTMLElement,
  tools: HTMLElement,
  bar: HTMLInputElement,
  stop: () => void,
  draw: () => void,
  set: (v: number) => void,
  onVariant: (second: boolean) => void,
) {
  const extra = display.closest('figure')!.querySelector<HTMLButtonElement>('.vary');
  const outcome = display.closest('figure')!.querySelector<HTMLElement>('.outcome');
  let timer = 0,
    second = n === 51;
  const launch = n === 26 || n === 30;
  const tell = (text: string) => {
    if (outcome && outcome.textContent !== text) outcome.textContent = text;
  };
  function abort() {
    cancelAnimationFrame(timer);
    timer = 0;
  }
  function reset() {
    abort();
    second = n === 51;
    if (extra) extra.textContent = extra.dataset.first!;
    tell('');
    if (n === 105) onVariant(false);
    display.dataset.variant = second ? 'yes' : 'no';
    display.closest('figure')!.dispatchEvent(new Event('reset-camera'));
    delete display.dataset.fly;
    delete display.dataset.home;
  }
  if (n === 51) reset();
  function fly() {
    abort();
    const start = performance.now();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (time: number) => {
      const t = reduce ? 1 : Math.min(1, (time - start) / 3200);
      display.dataset.fly = String(t);
      draw();
      if (t < 1) timer = requestAnimationFrame(tick);
      else timer = 0;
    };
    tick(start);
    const speed = +bar.value / 100;
    if (n === 26 && display.dataset.take === '2') tell('Escape. A trajetória já não se fecha.');
    else if (n === 26)
      tell(
        speed >= 0.99
          ? 'Órbita quase circular. A estação continua caindo.'
          : speed < 0.818
            ? 'O caminho encontra o chão. Tente dar mais velocidade de lado.'
            : 'Uma elipse. A estação passa perto da superfície e volta a subir.',
      );
    else
      tell(
        1.04 + 0.45 * speed >= Math.SQRT2
          ? 'A sonda tem energia para escapar.'
          : 'Ainda há uma volta, mesmo que o caminho saia da tela.',
      );
  }
  function changeHome(x: number, y: number) {
    const pts = locations(+bar.value / 100, Number(display.dataset.home || 0));
    const pick = pts.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b));
    display.dataset.home = String(pick.i);
    draw();
    tell('Agora você está na galáxia marcada. Afaste as outras novamente.');
  }
  function variation() {
    stop();
    if (launch) {
      set(+bar.value);
      fly();
      return;
    }
    if (n === 65) {
      display.dataset.home = String((+String(display.dataset.home || 0) + 1) % 6);
      set(10);
      tell('Novo ponto de vista. Toque em Afastadas.');
      return;
    }
    second = !second;
    onVariant(second);
    display.dataset.variant = second ? 'yes' : 'no';
    if (extra)
      extra.textContent = (n === 51 ? !second : second) ? extra.dataset.second! : extra.dataset.first!;
    if (n === 51)
      tell(
        second
          ? 'O relógio adiantado distorce a distância calculada. Desvio ampliado e ilustrativo.'
          : 'Em altitude, a gravidade mais fraca adianta o relógio. Aqui isolamos esse efeito.',
      );
    if (n === 45)
      tell(second ? 'Devagar, o ar tem tempo de perder calor para o ambiente.' : 'Depressa, o ar esquenta mais antes de ceder calor.');
    if (n === 105)
      tell(second ? 'Mude o zero. Quanto a balança indica para o livro sozinho?' : 'Subtraia as leituras. O desvio do zero sumiu?');
    if (n === 53)
      tell(
        second
          ? 'De perfil, o disco é muito mais fino do que largo.'
          : 'Acompanhe o ponto laranja em torno do centro.',
      );
    if (n === 117)
      tell(
        second
          ? 'Mais superfície coberta, menos luz recebida.'
          : 'O planeta cobre uma área menor da estrela.',
      );
    if (n === 118) {
      display.closest('figure')!.dispatchEvent(new Event(second ? 'move-camera' : 'reset-camera'));
      tell(
        second
          ? 'Compare a nova posição com o círculo tracejado.'
          : 'Compare os dois pontos quando mover a câmera.',
      );
    }
    set(n === 117 ? 50 : n === 118 ? 100 : n === 51 ? 90 : +bar.value);
  }
  function action(e: Event) {
    const { key, value } = (e as CustomEvent).detail;
    stop();
    const step = n === 18 ? 20 : n === 7 ? 10 : 12;
    set(
      key === 'set'
        ? Number(value)
        : key === 'less'
          ? +bar.value - step
          : key === 'more'
            ? +bar.value + step
            : +bar.value > 80
              ? 0
              : +bar.value + 25,
    );
    if (launch) fly();
  }
  if (extra) extra.onclick = variation;
  tools.addEventListener('experiment', action);
  const toggle = tools.querySelector<HTMLButtonElement>('.adjust');
  // Mantenha o ajuste aberto ao mover o foco do controle para Restaurar.
  if (toggle)
    bar.onfocus = () => {
      tools.classList.add('fine');
      toggle.setAttribute('aria-expanded', 'true');
    };
  if (toggle)
    toggle.onclick = () => {
      const shown = tools.classList.toggle('fine');
      toggle.setAttribute('aria-expanded', String(shown));
      if (shown) bar.focus({ preventScroll: true });
    };
  return {
    reset,
    fly,
    abort,
    changeHome,
    launch,
    dispose() {
      abort();
      if (extra) extra.onclick = null;
      if (toggle) toggle.onclick = null;
      bar.onfocus = null;
      tools.removeEventListener('experiment', action);
    },
  };
}

// Posições comóveis no plano. A câmera acompanha a galáxia escolhida.
export function locations(t: number, home: number) {
  const places = [
    [0, 0],
    [135, -73],
    [-145, 51],
    [-60, -108],
    [62, 113],
    [174, 55],
    [-234, -66],
    [294, -38],
    [-301, 130],
    [5, 193],
    [52, -210],
    [350, 118],
    [-348, -167],
    [387, -174],
    [-372, 15],
    [-42, -268],
    [230, -245],
    [236, 262],
    [-211, -300],
  ];
  const [x, y] = places[home] || places[0];
  return places.map(([a, b], i) => ({
    i,
    x: 480 + (a - x) * (0.93 + t * 0.86),
    y: 270 + (b - y) * (0.93 + t * 0.86),
  }));
}
