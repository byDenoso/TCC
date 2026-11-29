/** Geometria didática da termodinâmica. A cena usa unidades de desenho, não metros. */
type Dot = [number, number, number];
type Segment = [number, number, number, number, number, number];
export type ThermoVisual = 'termo-gas' | 'termo-pistao';
export function isThermoVisual(id: string): id is ThermoVisual {
  return id === 'termo-gas' || id === 'termo-pistao';
}
const state = seedParticles(32);

function seedParticles(count: number) {
  let seed = 9823;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: count }, () => ({
    position: [rand() - 0.5, rand() - 0.5, rand() - 0.5] as Dot,
    velocity: [rand() - 0.5, rand() - 0.5, rand() - 0.5] as Dot,
  }));
}

const edge = (a: Dot, b: Dot): Segment => [...a, ...b];
function reflect(position: number, half: number) {
  const span = 2 * half;
  const s = (((position + half) % (2 * span)) + 2 * span) % (2 * span);
  return s < span ? s - half : 3 * half - s;
}

function box(center: number, half: number): Segment[] {
  const corners: Dot[] = [];
  for (const x of [-half, half]) for (const y of [-half, half]) for (const z of [-half, half]) {
    corners.push([center + x, y, z]);
  }
  return corners.flatMap((a, i) => corners.slice(i + 1).filter((b) => a.filter((v, j) => v !== b[j]).length === 1).map((b) => edge(a, b)));
}

function circle(cx: number, y: number, radius: number): Segment[] {
  const points: Dot[] = Array.from({ length: 33 }, (_, i) => {
    const a = 2 * Math.PI * i / 32;
    return [cx + radius * Math.cos(a), y, radius * Math.sin(a)];
  });
  return points.slice(1).map((p, i) => edge(points[i], p));
}

function piston(cx: number, top: number): Segment[] {
  const bottom = -0.8, radius = 0.62;
  const out = [...circle(cx, bottom, radius), ...circle(cx, 0.9, radius), ...circle(cx, top, radius)];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    const x = cx + radius * Math.cos(a), z = radius * Math.sin(a);
    out.push(edge([x, bottom, z], [x, 0.9, z]));
    out.push(edge([cx, top, 0], [x, top, z]));
  }
  out.push(edge([cx, top, 0], [cx, 1.18, 0]));
  return out;
}

export function thermoFrame(id: ThermoVisual, time: number): { dots: Dot[]; segments: Segment[]; caption: string; title: string } {
  const centers = [-1, 1];
  if (id === 'termo-gas') {
    const half = 0.66;
    // Reflexões elásticas em paredes fixas. Para a mesma massa, a escala de velocidade
    // molecular é proporcional a sqrt(T); ambas as caixas têm mesmo número e volume.
    const temperatures = [300, 450];
    const dots = centers.flatMap((cx, i) => state.map(({ position, velocity }) => {
      const speed = Math.sqrt(temperatures[i] / temperatures[0]);
      const p = position.map((v, k) => reflect(v * 2 * half + time * velocity[k] * speed, half - 0.035)) as Dot;
      return [p[0] + cx, p[1], p[2]] as Dot;
    }));
    return {
      dots,
      segments: centers.flatMap((cx) => box(cx, half)),
      title: 'Gás ideal em um recipiente rígido',
      caption: 'Dois recipientes fechados, com mesma quantidade de gás e volume. Na esquerda, 300 K e 100 kPa; na direita, 450 K e 150 kPa. A escala de velocidade molecular cresce com √T; as partículas e os tempos são ilustrativos.',
    };
  }
  // Dois estados ilustram a expansão contra um pistão móvel. Não se prescreve uma
  // trajetória termodinâmica ou uma pressão microscópica a partir destes pontos.
  const heights = [-0.08, 0.67];
  const dots = centers.flatMap((cx, i) => state.map(({ position }) => {
    const angle = (position[0] + 0.5) * 2 * Math.PI;
    const radius = 0.56 * Math.sqrt(position[1] + 0.5);
    return [cx + radius * Math.cos(angle), -0.76 + (position[2] + 0.5) * (heights[i] + 0.72), radius * Math.sin(angle)] as Dot;
  }));
  return {
    dots,
    segments: centers.flatMap((cx, i) => piston(cx, heights[i])),
    title: 'Expansão de um gás e trabalho de fronteira',
    caption: 'À esquerda, estado inicial; à direita, pistão deslocado e volume maior. No exercício, o gás recebe 250 J e realiza 90 J de trabalho: ΔU = 160 J. O desenho mostra os estados e o deslocamento; a trajetória entre eles depende do processo.',
  };
}
