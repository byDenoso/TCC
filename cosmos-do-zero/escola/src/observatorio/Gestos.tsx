import { useRef, useState, useEffect } from 'react';
// O estado extra representa uma grandeza independente do controle principal.
type Step = [string, number?, string?];
export const options: Record<number, Step[]> = {
  3: [['Comparar as batidas', 100]],
  4: [
    ['Marcar parada', 0, 'Toque na pista de baixo e depois freie.'],
    ['Frear', 100, 'A marca branca é seu palpite.'],
  ],
  5: [['Vista de cima'], ['Do quintal']],
  7: [['Completar a fila', 100]],
  8: [
    ['Lanterna', 0],
    ['Sol', 100],
  ],
  9: [
    ['Apagar o Sol', 0, 'Por que ainda é dia?'],
    ['Seguir a luz', 100, 'A viagem dura pouco mais de oito minutos.'],
  ],
  11: [
    ['Enviar', 50, 'A espera foi encurtada. O sinal já chegou à sonda.'],
    ['Aguardar a resposta', 100, 'O tempo inclui ida e volta.'],
  ],
  13: [
    ['Vermelha', 0, 'É a mais fria das duas.'],
    ['Azul', 100, 'A azul tem a superfície mais quente.'],
  ],
  16: [['Ouvir o efeito', undefined, 'Mova a fase. O som diminui no microfone.']],
  18: [['Tocar a corda', undefined, 'Os pontos acesos ficam parados.']],
  19: [['Ouvir passagem', 100, 'Recriação com volume constante.']],
  23: [['Pouca luz'], ['Muita luz', undefined, 'Tente vermelho intenso e depois violeta fraco.']],
  25: [['Inverter polos'], ['Restaurar polos']],
  26: [
    ['Queda', 18],
    ['Órbita', 100],
    ['Escape', 100, 'O impulso agora supera o necessário para escapar.'],
  ],
  28: [['Soltar juntos', 100]],
  30: [
    ['Volta', 0],
    ['Escape', 100],
  ],
  33: [
    ['Costa próxima', 0],
    ['Costa oposta', 100],
  ],
  39: [['Caminhar', 100]],
  40: [
    ['Atravessar o Sol', 100],
    ['Sair do núcleo', 0],
  ],
  41: [['Equilibrar', 74]],
  42: [['Até deslizar', 58]],
  43: [['Segure'], ['Empurrão curto', 25], ['Longo', 100]],
  51: [['Corrigir relógios', 0]],
  52: [
    ['Última órbita', 63],
    ['Soltar', 100],
    ['Tentar mais longe', 17],
  ],
  55: [
    ['Dar palpite', 0, 'Toque na órbita onde a estrela deve chegar.'],
    ['Revelar posição', 100],
  ],
  56: [['Estrelas'], ['Gás'], ['Juntos']],
  58: [
    ['Entrar no vazio', 100],
    ['Recuar', 0],
  ],
  62: [
    ['Dezembro', 94],
    ['Último dia', 99],
    ['Segundos finais', 100],
  ],
  68: [
    ['Voltar no tempo', 0],
    ['Avançar', 100],
  ],
  71: [
    ['Procurar', 30],
    ['Revelar', 85],
  ],
  72: [['Do chão'], ['Do múon']],
  74: [['Abrir a névoa', 100]],
  77: [
    ['Quase uniforme', 0],
    ['Realçar cores', 100],
  ],
  81: [
    ['Prever brilho', undefined, 'Ajuste a luz com o dedo.'],
    ['Ver a observação', undefined, 'O círculo guarda sua previsão.'],
  ],
  82: [
    ['Radiação', 0],
    ['Matéria', 50],
    ['Energia escura', 100],
  ],
  85: [
    ['Escolher nuvem', 0, 'Toque em um ponto da cena.'],
    ['Acompanhar', 100],
  ],
  87: [['Soltar nuvens', 100]],
  89: [['Abrir espelho', 100]],
  90: [
    ['Duas', 100, 'A largura e a altura dobram. Compare os quatro setores.'],
    ['Quatro', 100, 'Isso! São quatro áreas iguais à inicial.'],
  ],
  93: [
    ['Estrela A', 0, 'O salto maior indica a estrela mais próxima.'],
    ['Estrela B', 100, 'A mesma base produz um salto menor.'],
  ],
  94: [
    ['Trocar lâmpada', 100, 'Uma potência maior pode compensar a distância.'],
    ['Mesma potência', 100],
  ],
  96: [['Ouvir pulso', 100, 'Som recriado. A marca vem da contagem de pares.']],
  97: [['Congelar a marca', 100, 'O anel representa um excesso estatístico de pares.']],
  99: [['Medir de novo', undefined, 'Compare a nova marca com as anteriores.'], ['Conferir o zero']],
  102: [
    ['Bruta', 0],
    ['Fundo', 50],
    ['Resultado', 100],
  ],
  105: [
    ['Só a mala', 0],
    ['Pôr livro', 0, 'Quanto pesa apenas o livro?'],
    ['Desregular', 100, 'O desvio é igual nas duas balanças. A diferença continua em um quilo.'],
  ],
  106: [
    ['Estrelas próximas', 100, 'Calibram distâncias e indicam uma expansão mais rápida.'],
    ['Luz antiga', 0, 'Com o modelo padrão, aponta para uma expansão mais lenta.'],
    ['Reunir', 50, 'A diferença persiste. Ainda investigamos a causa.'],
  ],
  108: [
    ['Ver de longe', 0],
    ['Chegar ao Grupo Local', 100],
  ],
  109: [
    ['Mudar a régua'],
    ['Ajustar distância', undefined, 'Arraste até as pontas da régua tocarem o feixe.'],
  ],
  111: [
    ['Marcar massa', 58, 'Toque onde imagina estar a massa.'],
    ['Ver estimativa', 100, 'O contorno pontilhado mostra uma incerteza ilustrativa.'],
  ],
  112: [
    ['Hoje', 0],
    ['Dois cenários', 100],
  ],
  113: [
    ['Matéria', 0],
    ['Luz', 50],
    ['Vácuo', 100],
  ],
  114: [
    ['Chegada', 100],
    ['Rebobinar', 0],
  ],
  115: [
    ['Sair antes', 0],
    ['Crescer rápido', 100],
  ],
  116: [
    ['Perto', 100, 'O primeiro vizinho já recebeu a luz.'],
    ['Mais distante', 100, 'O último vizinho ainda está fora do alcance.'],
  ],
};
// Só as cenas com opções registram uma função de restauração.
const resets = new WeakMap<Element, () => void>();
export function clearTake(figure: HTMLElement) {
  resets.get(figure)?.();
}
export function Gestos({ n }: { n: number }) {
  const [picked, pick] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = ref.current?.closest('figure');
    if (!f) return;
    resets.set(f, () => pick(-1));
    return () => { resets.delete(f); };
  }, []);
  if (!options[n]) return null;
  function press(i: number, hold = false) {
    pick(i);
    ref.current?.closest('figure')?.dispatchEvent(new CustomEvent('take', { detail: { i, hold } }));
  }
  return (
    <div ref={ref} className="takes">
      {options[n].map(([label], i) =>
        n === 11 && i !== (picked === 0 ? 1 : 0) ? null : (
          <button
            key={label}
            aria-pressed={picked === i}
            onPointerDown={(e) => {
              if (n === 43 && i === 0) {
                e.currentTarget.setPointerCapture(e.pointerId);
                press(i, true);
              }
            }}
            onPointerCancel={() => {
              if (n === 43) ref.current?.closest('figure')?.dispatchEvent(new Event('release'));
            }}
            onClick={() => press(i)}
          >
            {label}
          </button>
        ),
      )}
      <span role="status">{options[n][picked]?.[2]}</span>
    </div>
  );
}
let audio: AudioContext | undefined;
export function tone(n: number, t: number) {
  const ctx = (audio ??= new AudioContext());
  void ctx.resume();
  const s = ctx.createOscillator(),
    g = ctx.createGain(),
    at = ctx.currentTime;
  if (n === 10 || n === 28 || n === 95) {
    const pulses = n === 10 ? [0, 1.5, 3] : n === 28 ? [0, 2.46, 3] : [0, 0.35, 0.7, 1.05, 1.5, 2.15, 2.8];
    s.connect(g).connect(ctx.destination);
    g.gain.value = 0;
    pulses.forEach((delay, i) => {
      const t = at + delay;
      s.frequency.setValueAtTime(n === 95 ? 528 : [400, 620, 480][i], t);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.043, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    });
    s.start();
    s.stop(at + 3.25);
    return {
      volume(_x: number) {},
      stop() {
        g.gain.cancelScheduledValues(ctx.currentTime);
        g.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      },
    };
  }
  const duration = n === 19 ? 2.4 : n === 16 ? 4 : 1.15;
  s.frequency.value = n === 19 ? 690 : n === 96 ? 130 : n === 16 ? 320 : 164.81 * (1 + Math.round(t * 5));
  if (n === 19) {
    s.frequency.setValueAtTime(690, at + 1);
    s.frequency.exponentialRampToValueAtTime(440, at + 1.4);
  }
  if (n === 96) s.frequency.exponentialRampToValueAtTime(49, at + duration);
  g.gain.value = 0;
  const volume = (x: number) => {
    if (ctx.currentTime < at + duration - 0.18)
      g.gain.setTargetAtTime(0.065 * (n === 16 ? Math.cos((x * Math.PI) / 2) : 1), ctx.currentTime, 0.018);
  };
  volume(t);
  g.gain.setTargetAtTime(0, at + duration - 0.18, 0.033);
  s.connect(g).connect(ctx.destination);
  s.start();
  s.stop(at + duration);
  return {
    volume,
    stop: () => {
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
    },
  };
}
