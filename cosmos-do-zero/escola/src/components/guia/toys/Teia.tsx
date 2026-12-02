import { useEffect, useMemo, useRef, useState } from 'react';
import { fitCanvas, useFrame, useInView, type Lang } from '../shared';

// Aproximação de Zel'dovich: cada partícula anda em linha reta a partir da posição inicial,
// x = q + D·ψ(q), com ψ tirado de um campo aleatório gaussiano. Quando as trajetórias se cruzam,
// aparecem paredes e filamentos, como na teia cósmica.
const N = 256;

function fft(re: Float64Array, im: Float64Array, inverse: boolean) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((inverse ? 2 : -2) * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k + len / 2] = re[i + k] - ar;
        im[i + k + len / 2] = im[i + k] - ai;
        re[i + k] += ar;
        im[i + k] += ai;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}

function fft2(re: Float64Array, im: Float64Array, inverse: boolean) {
  const r = new Float64Array(N);
  const i = new Float64Array(N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) (r[x] = re[y * N + x]), (i[x] = im[y * N + x]);
    fft(r, i, inverse);
    for (let x = 0; x < N; x++) (re[y * N + x] = r[x]), (im[y * N + x] = i[x]);
  }
  for (let x = 0; x < N; x++) {
    for (let y = 0; y < N; y++) (r[y] = re[y * N + x]), (i[y] = im[y * N + x]);
    fft(r, i, inverse);
    for (let y = 0; y < N; y++) (re[y * N + x] = r[y]), (im[y * N + x] = i[y]);
  }
}

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deslocamentos ψ normalizados para que o primeiro cruzamento ocorra perto de D = 1. */
function displacement(seed: number) {
  const rnd = mulberry(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const pr = new Float64Array(N * N);
  const pi = new Float64Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const kx = x <= N / 2 ? x : x - N;
      const ky = y <= N / 2 ? y : y - N;
      const k = Math.hypot(kx, ky);
      if (k === 0) continue;
      // espectro de potência do potencial: cai depressa nas escalas pequenas
      const amp = Math.pow(k, -2.6) * Math.exp(-(k * k) / (2 * 18 * 18));
      pr[y * N + x] = gauss() * amp;
      pi[y * N + x] = gauss() * amp;
    }
  const make = (axis: 0 | 1) => {
    const re = new Float64Array(N * N);
    const im = new Float64Array(N * N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const kx = x <= N / 2 ? x : x - N;
        const ky = y <= N / 2 ? y : y - N;
        const k = axis ? ky : kx;
        // ψ = -∇φ  →  ψ_k = -i k φ_k
        re[y * N + x] = k * pi[y * N + x];
        im[y * N + x] = -k * pr[y * N + x];
      }
    fft2(re, im, true);
    return re;
  };
  const dx = make(0);
  const dy = make(1);
  // normaliza pelo maior gradiente de ψ (onde as trajetórias se cruzam primeiro)
  let maxGrad = 0;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const gx = dx[y * N + ((x + 1) % N)] - dx[y * N + x];
      const gy = dy[((y + 1) % N) * N + x] - dy[y * N + x];
      maxGrad = Math.max(maxGrad, -gx, -gy);
    }
  const s = 1 / (maxGrad || 1);
  for (let i = 0; i < N * N; i++) (dx[i] *= s), (dy[i] *= s);
  return { dx, dy };
}

export default function Teia({ lang }: { lang: Lang }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(7);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (inView) setArmed(true);
  }, [inView]);
  const field = useMemo(() => (armed ? displacement(seed) : null), [armed, seed]);
  useFrame(inView && playing, (dt) =>
    setTime((t) => {
      const next = t + dt / 7;
      if (next >= 1) {
        setPlaying(false);
        return 1;
      }
      return next;
    }),
  );
  const buffer = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c || !field) return;
    const { ctx, width, height } = fitCanvas(c, 16 / 9);
    // Densidade numa grade do tamanho da simulação (uma partícula por pixel no início),
    // depois ampliada com suavização para a tela.
    const rows = Math.round((N * 9) / 16);
    const top = Math.floor((N - rows) / 2);
    const dens = new Float32Array(N * N);
    // D cresce até passar do primeiro cruzamento, para os filamentos ficarem nítidos
    const D = 0.3 + 2.1 * time * time;
    // Cada partícula é repartida entre as quatro células vizinhas (nuvem na célula),
    // para o começo quase uniforme não virar um padrão de listras.
    const wrap = (v: number) => ((v % N) + N) % N;
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        const fx = x + D * field.dx[i];
        const fy = y + D * field.dy[i];
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        const ax = fx - ix;
        const ay = fy - iy;
        const x0 = wrap(ix);
        const x1 = wrap(ix + 1);
        const y0 = wrap(iy) * N;
        const y1 = wrap(iy + 1) * N;
        dens[y0 + x0] += (1 - ax) * (1 - ay);
        dens[y0 + x1] += ax * (1 - ay);
        dens[y1 + x0] += (1 - ax) * ay;
        dens[y1 + x1] += ax * ay;
      }
    // Um passe de suavização [1 2 1] em cada eixo apaga a malha das partículas nos vazios.
    const tmp = new Float32Array(N * N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++)
        tmp[y * N + x] = (dens[y * N + ((x + N - 1) % N)] + 2 * dens[y * N + x] + dens[y * N + ((x + 1) % N)]) / 4;
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++)
        dens[y * N + x] = (tmp[((y + N - 1) % N) * N + x] + 2 * tmp[y * N + x] + tmp[((y + 1) % N) * N + x]) / 4;
    const buf = (buffer.current ??= document.createElement('canvas'));
    buf.width = N;
    buf.height = rows;
    const bctx = buf.getContext('2d')!;
    const img = bctx.createImageData(N, rows);
    const norm = 1 / Math.log1p(24);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < N; x++) {
        const d = dens[(y + top) * N + x];
        const v = Math.min(1, Math.log1p(d) * norm);
        const o = (y * N + x) * 4;
        img.data[o] = 255 * Math.min(1, v * 1.1);
        img.data[o + 1] = 226 * v;
        img.data[o + 2] = 178 * v * v;
        img.data[o + 3] = 255;
      }
    bctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(buf, 0, 0, width, height);
  }, [field, time]);
  const status =
    time < 0.05
      ? lang ? 'Matter is spread almost evenly. Look closely: some places have a tiny bit more.' : 'A matéria está espalhada quase por igual. Olhe de perto: alguns lugares têm um pouquinho mais.'
      : time < 0.55
        ? lang ? 'Gravity pulls matter towards the slightly denser places.' : 'A gravidade puxa a matéria para os lugares um pouco mais cheios.'
        : time < 0.95
          ? lang ? 'Walls and threads form, and voids open up between them.' : 'Formam-se paredes e fios, e entre eles se abrem vazios.'
          : lang ? 'A web: knots where galaxy clusters will live, threads between them, empty voids in the middle.' : 'Uma teia: nós onde vão morar os aglomerados de galáxias, fios entre eles e vazios no meio.';
  return (
    <div className="gx-toy gx-teia" ref={ref}>
      <canvas ref={canvas} className="gx-canvas" role="img" aria-label={status} />
      <label className="gx-range">
        <span>{lang ? 'Time' : 'Tempo'}</span>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(time * 1000)}
          aria-valuetext={status}
          onChange={(e) => {
            setPlaying(false);
            setTime(Number(e.target.value) / 1000);
          }}
        />
      </label>
      <div className="gx-actions">
        <button
          type="button"
          className="gx-btn"
          onClick={() => {
            if (time >= 1) setTime(0);
            setPlaying(!playing);
          }}
        >
          {playing ? (lang ? 'Pause' : 'Pausar') : time >= 1 ? (lang ? 'Start over' : 'Recomeçar') : lang ? 'Switch on gravity' : 'Ligar a gravidade'}
        </button>
        <button
          type="button"
          className="gx-btn gx-btn-quiet"
          onClick={() => {
            setPlaying(false);
            setTime(0);
            setSeed((s) => s + 1);
          }}
        >
          {lang ? 'Another universe' : 'Outro universo'}
        </button>
      </div>
      <p className="gx-status" aria-live="polite">{status}</p>
    </div>
  );
}
