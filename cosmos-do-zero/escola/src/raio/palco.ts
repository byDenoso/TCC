import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { asset } from '../observatorio/assets';
import { criarBuracoNegro, atualizarBuracoNegro } from '../components/viagem/buracoNegro';
import * as ink from './tintas';
import { moonStart, moonUnit, type World } from './roteiro';

const { PI, sin, cos, min, max, sqrt, exp, log } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const step = (a: number, b: number, v: number) => ease((v - a) / (b - a));
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const place = (lat: number, lon: number) => {
  const a = (lat * PI) / 180,
    b = (lon * PI) / 180;
  return v3(cos(a) * sin(b), sin(a), cos(a) * cos(b));
};
function random(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
// O estado inteiro de um quadro. O mesmo estado sempre desenha a mesma imagem.
export type Frame = {
  world: World;
  beat: string;
  // Avanço do plano, posição do gesto e deslocamento do olhar, em -1..1.
  p: number;
  g: number;
  look: [number, number];
  time: number;
};
type Draw = (f: Frame) => void;
type Cut = { draw: Draw; heavy?: boolean };
export type Stage = {
  prepare: (world: World) => Promise<void>;
  draw: (f: Frame) => boolean;
  resize: () => void;
  dispose: () => void;
};

export function createStage(canvas: HTMLCanvasElement): Stage {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  gl.autoClear = false;
  gl.outputColorSpace = T.LinearSRGBColorSpace;
  gl.setClearColor(0x000000, 1);
  const camera = new T.PerspectiveCamera(50, 1, 0.005, 3000);
  const textures = new Map<string, Promise<T.Texture>>();
  const trash: { dispose: () => void }[] = [];
  const keep = <X extends { dispose: () => void }>(x: X) => (trash.push(x), x);
  const small = min(innerWidth, innerHeight) < 600;
  let width = 1,
    height = 1,
    dpr = 1,
    quality = 1,
    alive = true,
    slow = 0,
    last = 0;
  const portrait = () => height > width;

  function texture(path: string, repeat = true) {
    if (!textures.has(path))
      textures.set(
        path,
        new T.TextureLoader().loadAsync(asset(path)).then((t) => {
          t.wrapS = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping;
          t.anisotropy = min(8, gl.capabilities.getMaxAnisotropy());
          keep(t);
          return t;
        }),
      );
    return textures.get(path)!;
  }
  type Uniforms = Record<string, { value: unknown }>;
  function material(
    vertexShader: string,
    fragmentShader: string,
    uniforms: Uniforms,
    more: Partial<T.ShaderMaterialParameters> = {},
  ) {
    return keep(
      new T.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        defines: { OCT: small ? 4 : 5 },
        toneMapped: false,
        ...more,
      }),
    );
  }
  const light: Partial<T.ShaderMaterialParameters> = {
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  };
  // Cor já somada ao clarão; o alfa só apaga as estrelas atrás do corpo.
  const over: Partial<T.ShaderMaterialParameters> = {
    transparent: true,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
  };
  const sphere = keep(new T.SphereGeometry(1, 96, 64));
  const sheet = keep(new T.PlaneGeometry(2, 2));
  const screen = (fragment: string, uniforms: Uniforms, more: Partial<T.ShaderMaterialParameters> = {}) => {
    const mesh = new T.Mesh(sheet, material(ink.flat, fragment, uniforms, { depthTest: false, depthWrite: false, ...more }));
    mesh.frustumCulled = false;
    return mesh;
  };
  const eye = { value: camera.position };

  // Céu de fundo: 7 mil estrelas soltas e uma faixa mais densa, como a Via Láctea vista de dentro.
  const sky = (() => {
    const rand = random(1971),
      loose = small ? 3600 : 5200,
      band = small ? 6500 : 11000,
      n = loose + band;
    const position = new Float32Array(n * 3),
      seed = new Float32Array(n * 3);
    const tilt = new T.Euler(0.9, 0.3, 0.5);
    const v = v3();
    for (let i = 0; i < n; i++) {
      const a = rand() * 2 * PI,
        g = rand() + rand() + rand() - 1.5,
        y = i < loose ? rand() * 2 - 1 : clamp(g * 0.2 * (1 + 0.6 * cos(a)), -1, 1),
        s = sqrt(1 - y * y);
      v.set(s * cos(a), y, s * sin(a)).applyEuler(tilt).toArray(position, i * 3);
      // Poucas estrelas brilhantes e muitas fracas.
      const lum = i < loose ? 0.07 / (rand() + 0.016) ** 0.86 : 0.035 + 0.09 * rand();
      const hot = rand();
      seed.set([hot < 0.5 ? 3300 + 2600 * rand() : 5900 + 9000 * rand() ** 2, lum, clamp(lum * 0.35, 0, 1)], i * 3);
    }
    const geometry = keep(new T.BufferGeometry());
    geometry.setAttribute('position', new T.BufferAttribute(position, 3));
    geometry.setAttribute('seed', new T.BufferAttribute(seed, 3));
    const u = { beta: { value: 0 }, dpr: { value: 1 }, gain: { value: 1 }, show: { value: 0 }, axis: { value: v3(0, 0, -1) } };
    const points = new T.Points(geometry, material(ink.starsVertex, ink.starsFragment, u, { ...light, depthTest: true }));
    points.frustumCulled = false;
    points.renderOrder = -5;
    const scene = new T.Scene();
    scene.add(points);
    return {
      draw(gain = 1, beta = 0, axis?: T.Vector3, show = 0) {
        u.beta.value = beta;
        u.show.value = show;
        u.gain.value = gain;
        u.dpr.value = dpr * (small ? 0.8 : 1);
        if (axis) u.axis.value.copy(axis);
        gl.render(scene, camera);
      },
    };
  })();

  function glowSprite(tint: [number, number, number], core: number, depth = true) {
    const u = { tint: { value: v3(...tint) }, power: { value: 1 }, core: { value: core } };
    const mesh = new T.Mesh(
      sheet,
      material(
        'varying vec2 vUv;uniform float size;void main(){vUv=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*size;gl_Position=projectionMatrix*c;}',
        ink.glow,
        { ...u, size: { value: 1 } },
        { ...light, depthTest: depth },
      ),
    );
    mesh.frustumCulled = false;
    return {
      mesh,
      set(at: T.Vector3, size: number, power: number) {
        mesh.position.copy(at);
        const m = (mesh.material as T.ShaderMaterial).uniforms;
        m.size.value = size;
        m.power.value = power;
        mesh.visible = power > 0.001;
      },
    };
  }
  // Campo de visão medido no lado menor da tela, para o celular em pé não cortar a cena.
  function lens(fov: number, near = 0.005, fit = 0.86) {
    const a = width / height;
    camera.aspect = a;
    camera.near = near;
    camera.fov = a >= 1 ? fov : (2 * Math.atan(Math.tan((fov * PI) / 360) / Math.pow(a, fit)) * 180) / PI;
    camera.updateProjectionMatrix();
  }
  function aim(target: T.Vector3, look: [number, number], reach = 0.05) {
    camera.lookAt(target);
    camera.rotateY(-look[0] * reach);
    camera.rotateX(-look[1] * reach * 0.7);
    camera.updateMatrixWorld();
  }

  let clouds: T.WebGLRenderTarget | undefined;
  function cloudMap() {
    if (clouds) return clouds.texture;
    clouds = keep(
      new T.WebGLRenderTarget(small ? 1024 : 2048, small ? 512 : 1024, {
        wrapS: T.RepeatWrapping,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      }),
    );
    clouds.texture.anisotropy = 4;
    const scene = new T.Scene();
    const quad = screen(ink.cloudPaint, {});
    (quad.material as T.ShaderMaterial).defines.OCT = 6;
    scene.add(quad);
    gl.setRenderTarget(clouds);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    return clouds.texture;
  }
  async function makeEarth() {
    const map = await texture('/filme/terra.webp');
    const sun = { value: v3(0, 0, 1) },
      power = { value: 1 },
      drift = { value: 0 };
    const group = new T.Group();
    group.add(new T.Mesh(sphere, material(ink.ball, ink.earth, { map: { value: map }, clouds: { value: cloudMap() }, sun, eye, power, drift })));
    const halo = new T.Mesh(sphere, material(ink.ball, ink.air, { sun, eye, power }, { ...light, side: T.BackSide }));
    halo.scale.setScalar(1.028);
    group.add(halo);
    return { group, sun, power, drift };
  }
  async function makeMoon() {
    const [map, relief] = await Promise.all([texture('/filme/lua.webp'), texture('/filme/relevo.webp')]);
    const sun = { value: v3(0, 0, 1) },
      power = { value: 1 };
    const mesh = new T.Mesh(sphere, material(ink.ball, ink.moon, { map: { value: map }, relief: { value: relief }, sun, eye, power }));
    return { mesh, sun, power };
  }

  async function makeSaturn() {
    const [map, rings] = await Promise.all([texture('/filme/saturno.webp'), texture('/filme/aneis.webp', false)]);
    const sun = { value: v3(0.5, 0.42, 0.76).normalize() },
      power = { value: 1 };
    const body = new T.Mesh(sphere, material(ink.ball, ink.saturn, { map: { value: map }, rings: { value: rings }, sun, eye, power }));
    body.scale.set(1, 0.902, 1);
    const disc = keep(new T.RingGeometry(1.2, 2.33, 256, 1));
    disc.rotateX(-PI / 2);
    const ring = new T.Mesh(
      disc,
      material(ink.ball, ink.ringPaint, { rings: { value: rings }, sun, eye, power }, { side: T.DoubleSide, transparent: true, depthWrite: false }),
    );
    const group = new T.Group();
    group.add(body, ring);
    return { group, sun, power };
  }

  const builders: Record<World, () => Promise<Cut>> = {
    async terra() {
      const earth = await makeEarth();
      const scene = new T.Scene();
      const sun = glowSprite([1, 0.74, 0.4], 0.035);
      const flare = glowSprite([1, 0.6, 0.28], 0, false);
      scene.add(earth.group, sun.mesh, flare.mesh);
      // Costa do Brasil embaixo da câmera e o Sol surgindo a leste.
      const below = place(-16, -46),
        east = v3(below.z, 0, -below.x).normalize(),
        north = v3().crossVectors(below, east);
      const along = (deg: number, out: T.Vector3) =>
        out
          .copy(below)
          .multiplyScalar(-cos((deg * PI) / 180))
          .addScaledVector(east, sin((deg * PI) / 180));
      const S = v3(),
        A = v3(),
        B = v3();
      const noon = place(-6, -24);
      return {
        draw({ beat, p, g, look, time }) {
          const dawn = ['amanhecer', 'idade', 'apagar', 'salto', 'nasce', 'antiga'].includes(beat);
          earth.drift.value = time * 0.0006;
          let power = 1;
          if (dawn) {
            const rise =
              beat === 'amanhecer' ? mix(48.5, 56, ease(p))
              : beat === 'idade' ? mix(56, 60, p)
              : beat === 'apagar' ? 60 + 1.5 * g
              : beat === 'salto' ? 47
              : beat === 'nasce' ? mix(47, 57, ease(p))
              : mix(57, 66, p);
            if (beat === 'salto') power = 0;
            along(rise, S);
            const tall = 1.27 + (beat === 'antiga' ? 0.14 * ease(p) : 0);
            camera.position.copy(below).multiplyScalar(tall).addScaledVector(north, -0.02);
            camera.up.copy(below);
            lens(beat === 'apagar' ? mix(46, 34, ease(g)) : 46);
            along(mix(54, rise, beat === 'apagar' ? 0.25 + 0.6 * ease(g) : 0.2), A).addScaledVector(north, 0.0);
            aim(B.copy(camera.position).add(A), look, 0.09);
          } else {
            const away =
              beat === 'dia' ? mix(2.75, 2.95, ease(p))
              : beat === 'dia2' ? mix(2.95, 3.7, ease(p))
              : beat === 'dia3' ? mix(3.7, 5.2, ease(p))
              : beat === 'resta' ? mix(3.05, 2.85, p)
              : 2.85;
            if (beat === 'escurece') power = p < 0.12 ? 1 : 1 - step(0.12, 0.17, p);
            if (beat === 'soube' || beat === 'acender') power = 0;
            S.copy(noon);
            const side = place(-12, -52 + look[0] * 14);
            camera.position.copy(side).multiplyScalar(away);
            camera.position.y += look[1] * 0.35;
            camera.up.set(0, 1, 0);
            lens(42, 0.005, 1);
            const lift = portrait() ? 0 : 0.12;
            aim(A.set(0, -lift, 0), [0, 0]);
          }
          earth.sun.value.copy(S);
          earth.power.value = power;
          B.copy(camera.position).addScaledVector(S, 500);
          const nadir = Math.asin(1 / camera.position.length()),
            off = PI - camera.position.clone().normalize().angleTo(S);
          const seen = step(-0.02, 0.035, off - nadir) * power;
          sun.set(B, 150, power * (dawn ? 1 : 0));
          flare.set(B, 300, seen * 0.42 * (dawn ? 1 : 0));
          // De dia as estrelas somem no contraste. Quando o Sol se apaga elas voltam aos poucos.
          let stars = dawn ? mix(0.55, 0.16, seen) : 0.09;
          if (beat === 'escurece') stars = mix(0.09, 0.95, step(0.25, 1, p));
          if (beat === 'soube' || beat === 'acender' || beat === 'salto') stars = 1;
          if (beat === 'nasce') stars = mix(1, 0.2, step(0.3, 1, p));
          sky.draw(stars);
          gl.render(scene, camera);
        },
      };
    },
    async sol() {
      const power = { value: 1 },
        time = { value: 0 };
      const scene = new T.Scene();
      const body = new T.Mesh(sphere, material(ink.ball, ink.sunSurface, { power, time, eye, map: { value: null } }));
      const halo = glowSprite([1, 0.5, 0.16], 0);
      const front = { value: 1 };
      const wave = new T.Mesh(sphere, material(ink.ball, ink.shell, { eye, power: front }, { ...light, side: T.DoubleSide }));
      const home = glowSprite([0.35, 0.6, 1], 0.1);
      scene.add(body, halo.mesh, wave, home.mesh);
      const O = v3(),
        H = v3();
      return {
        draw({ beat, p, look, time: t }) {
          time.value = t;
          const near = beat === 'apaga';
          const dark = near ? step(0.42, 0.86, p) : 1;
          power.value = 1 - dark;
          const d = near ? mix(2.5, 3.1, ease(p)) : mix(3.1, 30, ease(p) ** 1.25);
          const turn = near ? -0.3 : mix(-0.3, 0.5, ease(p));
          camera.position.set(d * sin(turn), d * (near ? 0.12 : mix(0.12, 0.42, ease(p))), d * cos(turn));
          camera.up.set(0, 1, 0);
          lens(44, 0.005, 1);
          const tall = portrait();
          H.set(tall ? 6 : 21, tall ? 19 : -1.2, -9);
          aim(near ? O : O.set(tall ? 0 : mix(0, 6, ease(p)), tall ? mix(0, 5, ease(p)) : 0, 0), look);
          O.set(0, 0, 0);
          halo.set(O, 3.6, (1 - dark) * 0.9);
          wave.visible = !near;
          const r = 1.05 + 10.5 * p;
          wave.scale.setScalar(r);
          front.value = 0.95 * step(0, 0.06, p);
          home.set(H, 1.5, near ? 0 : 0.85 * step(0.3, 0.7, p));
          sky.draw(mix(0.18, 0.75, dark));
          gl.render(scene, camera);
        },
      };
    },
    async voo() {
      const axis = v3(0.12, 0.05, -1).normalize();
      const [moon, saturn] = await Promise.all([makeMoon(), makeSaturn()]);
      const left = new T.Scene(),
        right = new T.Scene();
      left.add(moon.mesh);
      right.add(saturn.group);
      moon.sun.value.set(0.72, 0.3, 0.62).normalize();
      moon.mesh.rotation.y = 0.3;
      return {
        draw({ beat, p, g, look, time }) {
          const speed =
            beat === 'parado' ? 0.93 * ease(g) ** 0.6
            : beat === 'junta' ? mix(0.93, 0.965, p)
            : beat === 'cores' ? 0.965
            : beat === 'freia' ? 0.965 * (1 - ease(p * 1.15))
            : 0;
          camera.position.set(0, 0, 0);
          camera.up.set(0, 1, 0);
          // O vermelho fica nas bordas: a câmera abre para ele caber no quadro.
          lens(beat === 'cores' ? mix(74, 96, ease(p * 2.2)) : beat === 'freia' ? mix(96, 74, ease(p * 1.4)) : 74, 0.005, 0.75);
          const tremble = speed * 0.0016;
          aim(v3().copy(axis).add(v3(sin(time * 31) * tremble, cos(time * 27) * tremble, 0)), look, 0.28);
          camera.rotateZ(time * 0.012);
          camera.updateMatrixWorld();
          const show = beat === 'junta' ? 0.35 * ease(p * 2 - 1) : beat === 'cores' ? mix(0.35, 1, ease(p * 2.2)) : beat === 'freia' ? 1 - ease(p * 1.4) : 0;
          sky.draw(1.25, speed, axis, show);
          // Os dois destinos aparecem antes da pergunta, na mesma ordem dos botões.
          const near = beat === 'freia' ? step(0.55, 1, p) : beat === 'escolha' ? 1 : 0;
          if (!near) return;
          const tall = portrait();
          lens(40, 0.005, 1);
          camera.rotation.set(-0.36, 0, 0);
          moon.power.value = near;
          camera.position.set(tall ? 1.1 : 3.1, tall ? -3.6 : -0.75, mix(17, 10.5, near) + look[0]).applyEuler(camera.rotation);
          camera.updateMatrixWorld();
          gl.render(left, camera);
          camera.position.set(tall ? -0.9 : -4.1, tall ? 0.2 : -0.9, mix(22, 14, near) - look[0]).applyEuler(camera.rotation);
          camera.updateMatrixWorld();
          saturn.power.value = near;
          gl.render(right, camera);
        },
      };
    },
    async eclipse() {
      const map = await texture('/filme/lua.webp');
      const u = {
        size: { value: new T.Vector2() },
        moon: { value: new T.Vector2() },
        time: { value: 0 },
        unit: { value: 0.18 },
        map: { value: map },
      };
      const scene = new T.Scene();
      scene.add(screen(ink.eclipse, u, over));
      return {
        draw({ beat, p, g, look, time }) {
          const x = beat === 'separados' ? 0 : beat === 'arrasta' ? g : 1;
          const q = 1 - x;
          u.size.value.set(width, height);
          const [mx, my] = moonStart(portrait());
          u.moon.value.set(-mx * q, my * q);
          if (beat === 'separados') u.moon.value.x -= 0.5 * (1 - ease(p * 1.6));
          u.time.value = time;
          u.unit.value =
            moonUnit(portrait()) * (beat === 'total' ? 1 + 0.12 * ease(p) : beat === 'coroa' ? 1.12 + 0.06 * p : 1);
          camera.position.set(0, 0, 0);
          camera.up.set(0, 1, 0);
          lens(40);
          aim(v3(0.3, 0.2, -1), look, 0.03);
          sky.draw(beat === 'total' || beat === 'coroa' ? 0.55 : 0.14 + 0.2 * step(0.9, 1, x));
          gl.render(scene, camera);
        },
      };
    },
    async saturno() {
      const saturn = await makeSaturn();
      const L = v3(-0.86, 0.36, -0.36).normalize();
      saturn.sun.value.copy(L);
      const scene = new T.Scene();
      const star = glowSprite([1, 0.9, 0.72], 0.03);
      scene.add(saturn.group, star.mesh);
      const at = v3();
      return {
        draw({ beat, p, g, look }) {
          const turn = beat === 'chega' ? 0 : beat === 'gira' ? g : 1;
          const end = beat === 'aneis' ? 0.5 * p : beat === 'claro' ? 0.5 + 0.5 * p : 0;
          const a = mix(0.86, 3.1, ease(turn)) + end * 0.45,
            h = mix(0.36, 0.17, turn) + 0.06 * sin(turn * PI),
            d = (beat === 'chega' ? mix(9, 5.6, ease(p)) : mix(5.6, 4.5, ease(turn)) - 0.4 * end) * (portrait() ? 1.22 : 1);
          camera.position.set(d * cos(h) * sin(a), d * sin(h), d * cos(h) * cos(a));
          camera.up.set(0, 1, 0);
          lens(44);
          aim(at.set(0, 0, 0), look);
          star.set(at.copy(L).multiplyScalar(400), 58, 0.95);
          sky.draw(0.5);
          gl.render(scene, camera);
        },
      };
    },
    async estrela() {
      const u = {
        size: { value: new T.Vector2() },
        at: { value: new T.Vector2() },
        at2: { value: new T.Vector2() },
        time: { value: 0 },
        R: { value: 0.3 },
        T: { value: 4300 },
        R2: { value: 0.1 },
        T2: { value: 20000 },
        core: { value: 0 },
        puff: { value: 0 },
        shellR: { value: 0.4 },
        flash: { value: 0 },
        shake: { value: 0 },
        dust: { value: 0 },
        second: { value: 0 },
        remnant: { value: 0 },
      };
      const scene = new T.Scene();
      scene.add(screen(ink.star, u, over));
      return {
        draw({ beat, p, g, look, time }) {
          const s = {
            at: [0, portrait() ? 0.12 : 0.03], at2: [0, 0],
            R: 0.27, T: 4300, R2: 0.2, T2: 21000, core: 0, puff: 0, shellR: 0.4, flash: 0, shake: 0, dust: 0, second: 0, remnant: 0,
          };
          const y = s.at[1];
          const wide = portrait() ? 0.235 : 0.42;
          if (beat === 'aceso') s.R = mix(0.24, 0.28, ease(p));
          if (beat === 'nucleo') {
            s.R = mix(0.28, 0.36, ease(p * 1.4));
            s.core = step(0.06, 0.3, p) * (1 - step(0.9, 1, p));
          }
          if (beat === 'envelhece') s.R = mix(0.36, 0.27, ease(p));
          const duo = beat === 'duas' ? ease(p * 1.5) : beat === 'massa' ? 1 : 0;
          if (duo) {
            s.at = [-wide * duo, y];
            s.R = mix(0.27, 0.085, duo);
            s.at2 = [wide * mix(1.8, 1, duo), y];
            s.R2 = 0.205;
            s.second = duo;
          }
          if (beat === 'incha') {
            s.R = mix(0.1, 0.4, step(0, 0.55, p)) * (1 + 0.025 * sin(p * 30));
            s.T = mix(4300, 2900, step(0.05, 0.5, p));
            const off = step(0.6, 1, p);
            s.puff = off * 0.85;
            s.shellR = mix(0.2, 0.42, off);
            s.dust = off;
          }
          if (beat === 'ana' || beat === 'futuro') {
            const k = beat === 'ana' ? p : 1 + p;
            s.dust = 1;
            s.puff = 0.95;
            s.shellR = 0.42 + 0.05 * k;
          }
          if (beat === 'outra') {
            s.dust = 1;
            s.puff = 0.95 * (1 - ease(p * 1.5));
            s.shellR = 0.52 + 0.08 * p;
            s.at2 = [0, y];
            s.second = ease((p - 0.4) * 2.2);
            s.R2 = 0.3;
            s.dust = 1;
          }
          if (beat === 'gasta') {
            s.R = mix(0.2, 0.44, step(0.1, 0.95, p));
            s.T = mix(21000, 2650, step(0.15, 0.9, p));
          }
          if (beat === 'cede') {
            s.T = mix(2650, 3500, g);
            s.shake = 0.15 + 1.4 * g;
            s.R = 0.44 * (1 + 0.012 * sin(time * 9) * g) * (1 - 0.72 * step(0.86, 1, g));
          }
          if (beat === 'explode' || beat === 'resto') {
            const k = beat === 'explode' ? p : 1;
            s.dust = 1;
            s.remnant = 1;
            s.flash = exp(-k * 13) * 1.6;
            s.shellR = 0.06 + 0.42 * (1 - exp(-k * 2.6)) + (beat === 'resto' ? 0.05 * p : 0);
            s.puff = mix(1.9, 0.85, ease(k)) * (beat === 'resto' ? 1 - 0.72 * ease(p) : 1);
          }
          for (const [k, v] of Object.entries(s)) {
            const slot = u[k as keyof typeof u] as { value: unknown };
            if (Array.isArray(v)) (slot.value as T.Vector2).set(v[0], v[1]);
            else slot.value = v;
          }
          u.size.value.set(width, height);
          u.time.value = time;
          camera.position.set(0, 0, 0);
          camera.up.set(0, 1, 0);
          lens(50);
          aim(v3(-0.4, 0.1, -1), look, 0.03);
          sky.draw(0.45);
          gl.render(scene, camera);
        },
      };
    },
    async buraco() {
      const response = await fetch(asset('/viagem/buraco-negro-m.glb'));
      if (!response.ok) throw Error('GLB');
      const model = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '');
      const map = (name: string) =>
        {
        const t = keep(((model.scene.getObjectByName(name) as T.Mesh).material as T.MeshStandardMaterial).emissiveMap!);
        // Sem níveis reduzidos: na emenda do disco eles deixavam um risco.
        t.generateMipmaps = false;
        t.minFilter = T.LinearFilter;
        return t;
      };
      const mesh = criarBuracoNegro(map('disco'), map('ceu'));
      const m = mesh.material as T.ShaderMaterial;
      keep(m);
      keep(mesh.geometry);
      m.uniforms.fundo.value = v3(0, 0, 0);
      const group = new T.Group(),
        scene = new T.Scene(),
        target = keep(new T.WebGLRenderTarget(16, 9));
      scene.add(mesh);
      const show = new T.Scene();
      show.add(screen('varying vec2 vUv;uniform sampler2D map;void main(){gl_FragColor=vec4(texture2D(map,vUv).rgb,1.);}', { map: { value: target.texture } }));
      const cam = new T.PerspectiveCamera(43, 1, 0.01, 200);
      return {
        heavy: true,
        draw({ beat, p, g, look, time }) {
          // Cada pixel integra até 360 passos de um raio. A cena é traçada menor e ampliada.
          const budget = (small ? 150000 : 330000) * quality;
          const k = min(1, sqrt(budget / (width * height)));
          const w = max(64, Math.round(width * k)),
            h = max(64, Math.round(height * k));
          if (target.width !== w || target.height !== h) target.setSize(w, h);
          const a = width / height;
          const tilt = beat === 'aproxima' ? 0 : beat === 'inclina' ? g : 1;
          const away = beat === 'aproxima' ? mix(46, 27, ease(p)) : beat === 'inclina' ? mix(27, 23, g) : beat === 'arco' ? mix(23, 20, ease(p)) : beat === 'atras' ? mix(20, 18.5, ease(p)) : mix(18.5, 21, ease(p));
          cam.aspect = a;
          cam.fov = a >= 1 ? 43 : (2 * Math.atan(Math.tan((43 * PI) / 360) / Math.pow(a, 0.8)) * 180) / PI;
          cam.position.set(0, 0, away);
          cam.rotation.set(0, 0, 0);
          cam.rotateY(-look[0] * 0.03);
          cam.rotateZ(-0.09);
          cam.updateProjectionMatrix();
          group.rotation.x = mix(0.98, 0.075, ease(tilt)) + look[1] * 0.03;
          m.uniforms.tempo.value = time * 3.2;
          m.uniforms.seguirFaixa.value = beat === 'atras' && p > 0.12 && p < 0.96;
          atualizarBuracoNegro(mesh, cam, group, 0, 0);
          gl.setRenderTarget(target);
          gl.render(scene, cam);
          gl.setRenderTarget(null);
          gl.render(show, camera);
        },
      };
    },
    async lente() {
      const u = {
        size: { value: new T.Vector2() },
        off: { value: new T.Vector2() },
        time: { value: 0 },
        mass: { value: 1 },
        unit: { value: 1 },
      };
      const scene = new T.Scene();
      scene.add(screen(ink.lens, u));
      return {
        draw({ beat, p, g }) {
          const q = beat === 'alinha' ? 1 - g : beat === 'anel' ? 0 : 1;
          u.size.value.set(width, height);
          const wave = 0.02 * q * sin(q * 5);
          if (portrait()) u.off.value.set(0.07 * q + wave, 0.17 * q);
          else u.off.value.set(0.17 * q, 0.075 * q + wave);
          u.unit.value = (portrait() ? 1.12 : 1.02) * (beat === 'repete' ? mix(0.9, 1, ease(p)) : beat === 'anel' ? 1 + 0.12 * ease(p) : 1);
          gl.render(scene, camera);
        },
      };
    },
    async tempo() {
      const web = makeWeb();
      const map = await texture('/luz/brilho-antigo.webp');
      const u = { map: { value: map }, fade: { value: 0 }, time: { value: 0 } };
      const wall = new T.Mesh(sphere, material(ink.ball, ink.ancient, u, { side: T.BackSide, transparent: true, depthTest: false, depthWrite: false }));
      wall.scale.setScalar(200);
      const scene = new T.Scene();
      scene.add(wall);
      const order = ['noticia', 'idade', 'olhar', 'rebobina', 'teia', 'desfaz', 'primeiras', 'neblina', 'antiga'];
      return {
        draw({ beat, p, g, look, time }) {
          const k = order.indexOf(beat);
          let grow = 1,
            first = 1,
            cool = 0,
            fog = 0,
            gain = 1;
          if (beat === 'rebobina') grow = 1 - 0.04 * g;
          if (beat === 'teia') grow = mix(0.96, 0.82, p);
          if (beat === 'desfaz') grow = mix(0.82, 0.42, p);
          if (beat === 'primeiras') {
            grow = mix(0.42, 0.14, p);
            first = 1 - step(0.25, 0.85, p);
            cool = 0.6 * p;
          }
          if (beat === 'neblina') {
            grow = mix(0.14, 0.03, p);
            first = 0;
            cool = 0.6;
            fog = step(0.04, 0.62, p);
            gain = 1 - 0.7 * fog;
          }
          if (beat === 'antiga') {
            grow = 0.03;
            first = 0;
            fog = 1;
            gain = 0;
          }
          const drift = min(3, k) + (k < 3 ? p : 0);
          const back = k > 3 ? k - 4 + p : 0;
          camera.position.set(sin(0.16 * drift) * 7, 0.8 + 0.2 * drift, 8.4 - 0.5 * drift - 0.3 * back);
          camera.up.set(0, 1, 0);
          lens(58);
          aim(v3(0, 0, 0), look, 0.1);
          camera.rotateY(fog * time * 0.006);
          camera.updateMatrixWorld();
          web.draw({ grow, first, cool, gain, fade: 1 });
          u.time.value = time;
          u.fade.value = fog;
          if (fog > 0) {
            wall.position.copy(camera.position);
            gl.render(scene, camera);
          }
        },
      };
    },
    async volta() {
      const web = makeWeb(),
        galaxy = makeGalaxy();
      const [earth, moon] = await Promise.all([makeEarth(), makeMoon()]);
      // Grupo Local: a Via Láctea, Andrômeda e algumas galáxias menores.
      const group = new T.Scene(),
        us = galaxy.copy(),
        them = galaxy.copy(1.32);
      them.position.set(-2.6, 1.05, -2.4);
      them.rotation.set(1.05, 0.5, -0.5);
      us.rotation.set(0.62, 0, 0.32);
      const third = galaxy.copy(0.4);
      third.position.set(-2.9, -0.9, -0.6);
      third.rotation.set(1.0, 0, 0.5);
      group.add(us, them, third);
      const alone = new T.Scene(),
        disk = galaxy.copy();
      alone.add(disk);
      const solar = makeSolar(keep, material, light, dprNow);
      const near = new T.Scene();
      near.add(moon.mesh);
      const far = new T.Scene();
      far.add(earth.group);
      const at = v3();
      const beats = ['v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6'];
      const L = place(-6, -24);
      function shot(i: number, p: number, fade: number, look: [number, number]) {
        camera.up.set(0, 1, 0);
        const zoom = ease(p) * 0.55 + p * 0.45;
        if (i === 0) {
          lens(56);
          camera.position.set(0.6, 0.6, mix(8.4, 2, zoom));
          aim(at.set(0, 0, 0), look, 0.05);
          web.draw({ grow: 1, first: 1, cool: 0, gain: 1, fade });
        } else if (i === 1) {
          lens(50);
          camera.position.set(0.4, 0.8, mix(6.2, 1.2, zoom));
          // Em pé, a câmera começa entre as duas galáxias e termina na nossa.
          at.set(portrait() ? mix(-0.85, 0, zoom) : 0, portrait() ? mix(0.35, 0, zoom) : 0, 0);
          aim(at, look, 0.05);
          galaxy.fade(fade);
          gl.render(group, camera);
        } else if (i === 2) {
          lens(50);
          const z = mix(1, 0.06, zoom);
          // O Sol fica a cerca de metade do raio do disco.
          at.set(0.46, 0, 0.16);
          camera.position.set(at.x * (1 - z), 1.25 * z, at.z * (1 - z) + 2.05 * z);
          aim(at.multiplyScalar(1 - z), look, 0.05);
          galaxy.fade(fade);
          gl.render(alone, camera);
        } else if (i === 3) {
          lens(50);
          const z = mix(1, 0.05, zoom);
          solar.target(at);
          camera.position.set(at.x * (1 - z) + 2 * z, 7.5 * z, at.z * (1 - z) + 11 * z);
          aim(at.multiplyScalar(1 - z), look, 0.05);
          solar.draw(gl, camera, fade);
        } else if (i === 4) {
          lens(44);
          sky.draw(0.4 * fade);
          moon.sun.value.set(0.75, 0.25, 0.6).normalize();
          moon.power.value = fade;
          moon.mesh.rotation.y = 0.35;
          camera.position.set(mix(0.2, 1.35, zoom), 0.25, mix(4.6, 1.3, zoom));
          aim(at.set(mix(0, 0.75, zoom), 0, mix(0, -2, zoom)), look, 0.05);
          gl.render(near, camera);
        } else {
          lens(42, 0.005, 1);
          const d = i === 5 ? mix(9, 4.1, zoom) : mix(4.1, 3.05, ease(p));
          sky.draw(0.25 * fade);
          earth.sun.value.copy(L);
          earth.power.value = fade;
          camera.position.copy(place(-12, -52 + look[0] * 14)).multiplyScalar(d);
          aim(at.set(0, portrait() ? 0 : -0.12, 0), [0, 0]);
          gl.render(far, camera);
        }
      }
      return {
        draw({ beat, p, look }) {
          const i = beats.indexOf(beat);
          // Cada escala se dissolve na seguinte, sem corte.
          const out = i < 6 ? step(0.74, 1, p) : 0;
          shot(i, i < 6 ? p * 0.92 : p, 1 - out, look);
          if (out > 0) {
            gl.clearDepth();
            if (i < 4) shot(i + 1, 0, out, look);
            else if (i === 4) shot(5, 0, out, look);
          }
        },
      };
    },
  };
  function dprNow() {
    return dpr;
  }
  let shared: ReturnType<typeof buildWeb> | undefined;
  function makeWeb() {
    return (shared ??= buildWeb());
  }
  function buildWeb() {
    const side = small ? 44 : 60,
      n = side ** 3,
      size = 13;
    const rand = random(2718);
    // Campo de deslocamento: soma de ondas com mais força nas escalas grandes.
    const waves = Array.from({ length: 84 }, () => {
      const y = rand() * 2 - 1,
        a = rand() * 2 * PI,
        s = sqrt(1 - y * y),
        k = 0.75 + 3.1 * rand() ** 1.5;
      const dir = [s * cos(a), y, s * sin(a)];
      return { dir, k, phase: rand() * 2 * PI, amp: 1 / k ** 1.75 };
    });
    // Força escolhida para que os filamentos se fechem quando o crescimento chega a 1.
    const spread = sqrt(waves.reduce((sum, w) => sum + (w.amp * w.k) ** 2 / 2, 0));
    for (const w of waves) w.amp *= 1.55 / spread;
    const position = new Float32Array(n * 3),
      push = new Float32Array(n * 3),
      seed = new Float32Array(n * 2);
    let i = 0;
    for (let a = 0; a < side; a++)
      for (let b = 0; b < side; b++)
        for (let c = 0; c < side; c++, i++) {
          const q = [a, b, c].map((x) => ((x + rand()) / side - 0.5) * size);
          let x = 0,
            y = 0,
            z = 0,
            dense = 0;
          for (const w of waves) {
            const f = w.k * (q[0] * w.dir[0] + q[1] * w.dir[1] + q[2] * w.dir[2]) + w.phase;
            const s = w.amp * sin(f);
            x += s * w.dir[0];
            y += s * w.dir[1];
            z += s * w.dir[2];
            dense -= w.amp * w.k * cos(f);
          }
          position.set(q, i * 3);
          push.set([x, y, z], i * 3);
          seed.set([clamp(0.3 + dense * 0.36, 0.03, 1.6), rand()], i * 2);
        }
    const geometry = keep(new T.BufferGeometry());
    geometry.setAttribute('position', new T.BufferAttribute(position, 3));
    geometry.setAttribute('push', new T.BufferAttribute(push, 3));
    geometry.setAttribute('seed', new T.BufferAttribute(seed, 2));
    const u = { grow: { value: 1 }, dpr: { value: 1 }, gain: { value: 1 }, cool: { value: 0 }, first: { value: 1 }, fade: { value: 1 } };
    const points = new T.Points(geometry, material(ink.webVertex, ink.dotFragment, u, { ...light, depthTest: false }));
    points.frustumCulled = false;
    const scene = new T.Scene();
    scene.add(points);
    return {
      draw(v: { grow: number; first: number; cool: number; gain: number; fade: number }) {
        for (const [k, x] of Object.entries(v)) u[k as keyof typeof u].value = x;
        u.dpr.value = dpr;
        if (v.gain * v.fade > 0.002) gl.render(scene, camera);
      },
    };
  }
  function makeGalaxy() {
    const rand = random(1919),
      n = small ? 20000 : 42000;
    const position = new Float32Array(n * 3),
      tint = new Float32Array(n * 3),
      big = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const bulge = rand() < 0.22;
      const r = bulge ? 0.2 * rand() ** 0.8 : 0.1 + 0.95 * sqrt(rand()) * rand() ** 0.28;
      const arm = i % 4;
      const wide = (rand() + rand() + rand() - 1.5) * (rand() < 0.72 ? 0.34 : 1.6);
      const a = bulge ? rand() * 2 * PI : (arm * PI) / 2 + log(1 + r * 9) * 2.5 + wide * (0.5 + 0.35 / (r + 0.25));
      const h = (rand() + rand() - 1) * (bulge ? 0.05 * exp(-r * 9) + 0.01 : 0.014);
      position.set([r * cos(a) * (bulge ? 1.5 : 1), h, r * sin(a) * (bulge ? 0.72 : 1)], i * 3);
      const pink = !bulge && Math.abs(wide) < 0.12 && rand() < 0.07;
      const c = bulge ? [1, 0.72, 0.42] : pink ? [1, 0.3, 0.46] : Math.abs(wide) < 0.3 ? [0.5, 0.7, 1] : [0.85, 0.74, 0.66];
      const k = (bulge ? 0.34 : pink ? 1.4 : 0.62) * (0.4 + 1.5 * rand() ** 3);
      tint.set(c.map((x) => x * k), i * 3);
      big[i] = pink ? 2.2 : 1.1 + 1.9 * rand() ** 6;
    }
    const geometry = keep(new T.BufferGeometry());
    geometry.setAttribute('position', new T.BufferAttribute(position, 3));
    geometry.setAttribute('tint', new T.BufferAttribute(tint, 3));
    geometry.setAttribute('big', new T.BufferAttribute(big, 1));
    const hearts: T.ShaderMaterial[] = [];
    const plate = keep(new T.PlaneGeometry(2.3, 2.3));
    plate.rotateX(-PI / 2);
    const thin = { value: 1 };
    const mist = material(ink.diskVertex, ink.disk, { fade: thin }, { ...light, side: T.DoubleSide, depthTest: false });
    const u = { dpr: { value: 1 }, scale: { value: 2.2 }, fade: { value: 1 } };
    const m = material(ink.galaxyVertex, ink.dotFragment, u, { ...light, depthTest: false });
    return {
      copy(scale = 1) {
        const part = keep(new T.BufferGeometry());
        for (const [k, v] of Object.entries(geometry.attributes)) part.setAttribute(k, v);
        // Uma galáxia menor mostra menos estrelas, e não as mesmas espremidas.
        part.setDrawRange(0, Math.round(n * min(1, scale ** 2)));
        const p = new T.Points(part, m);
        p.frustumCulled = false;
        const haze = new T.Mesh(plate, mist);
        haze.frustumCulled = false;
        p.add(haze);
        p.scale.setScalar(scale);
        // Brilho somado das estrelas do centro.
        const heart = glowSprite([1, 0.68, 0.36], 0, false);
        heart.set(v3(), 0.42 * scale, 0.4);
        hearts.push(heart.mesh.material as T.ShaderMaterial);
        p.add(heart.mesh);
        return p;
      },
      fade(v: number) {
        u.fade.value = thin.value = v;
        u.dpr.value = dpr;
        for (const h of hearts) h.uniforms.power.value = 0.4 * v;
      },
    };
  }

  const ready = new Map<World, Promise<Cut>>();
  const cuts = new Map<World, Cut>();
  const probe = { world: '' };
  function resize() {
    const box = canvas.getBoundingClientRect();
    width = max(2, Math.round(box.width || innerWidth));
    height = max(2, Math.round(box.height || innerHeight));
    dpr = min(devicePixelRatio || 1, small ? 2 : 1.75) * quality;
    gl.setPixelRatio(dpr);
    gl.setSize(width, height, false);
  }
  resize();
  return {
    prepare(world) {
      if (!ready.has(world))
        ready.set(
          world,
          builders[world]().then((cut) => {
            cuts.set(world, cut);
            return cut;
          }),
        );
      return ready.get(world)!.then(() => undefined);
    },
    draw(f) {
      const cut = cuts.get(f.world);
      if (!cut || !alive) return false;
      const now = performance.now();
      // Se o aparelho não acompanha, a imagem perde definição antes de perder ritmo.
      if (probe.world === f.world) {
        const gap = now - last;
        slow = gap > 42 && gap < 400 ? slow + 1 : max(0, slow - 0.34);
        if (slow > 9 && quality > 0.45) {
          quality = max(0.45, quality * 0.8);
          slow = 0;
          resize();
        }
      } else {
        probe.world = f.world;
        slow = 0;
      }
      last = now;
      gl.clear();
      cut.draw(f);
      return true;
    },
    resize,
    dispose() {
      alive = false;
      for (const x of trash) x.dispose();
      gl.dispose();
    },
  };
}

function makeSolar(
  keep: <X extends { dispose: () => void }>(x: X) => X,
  material: (v: string, f: string, u: Record<string, { value: unknown }>, more?: Partial<T.ShaderMaterialParameters>) => T.ShaderMaterial,
  light: Partial<T.ShaderMaterialParameters>,
  dpr: () => number,
) {
  // Distâncias comprimidas para caber no quadro. A ordem é a real.
  const worlds: [number, number, number[], number][] = [
    [0.7, 0.6, [0.7, 0.62, 0.55], 2.4],
    [1.05, 2.2, [1, 0.85, 0.6], 3.4],
    [1.5, 0.95, [0.4, 0.68, 1], 4],
    [1.95, 4.1, [1, 0.45, 0.25], 3],
    [3, 5.3, [0.95, 0.76, 0.55], 6.4],
    [4.1, 3.2, [0.95, 0.85, 0.6], 5.6],
    [5.2, 1.7, [0.55, 0.88, 0.95], 4.4],
    [6.2, 5.9, [0.35, 0.5, 1], 4.4],
  ];
  const spots: number[] = [0, 0, 0],
    tint: number[] = [5, 3.6, 1.9],
    big: number[] = [22];
  const lines: number[] = [],
    glowing: number[] = [];
  for (const [r, a, c, s] of worlds) {
    spots.push(r * cos(a), 0, r * sin(a));
    tint.push(...c.map((x) => x * 2.6));
    big.push(s * 1.9);
    for (let i = 0; i < 160; i++)
      for (const j of [i, i + 1]) {
        const b = a - (j / 160) * 2 * PI;
        lines.push(r * cos(b), 0, r * sin(b));
        glowing.push(1.1 * exp((-j / 160) * 2.6) + 0.13);
      }
  }
  const dots = keep(new T.BufferGeometry());
  dots.setAttribute('position', new T.Float32BufferAttribute(spots, 3));
  dots.setAttribute('tint', new T.Float32BufferAttribute(tint, 3));
  dots.setAttribute('big', new T.Float32BufferAttribute(big, 1));
  const u = { dpr: { value: 1 }, fade: { value: 1 } };
  const points = new T.Points(
    dots,
    material(
      'attribute vec3 tint;attribute float big;uniform float dpr;varying vec3 vC;void main(){vC=tint;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=dpr*big*clamp(9./-v.z,1.2,7.);gl_Position=projectionMatrix*v;}',
      ink.dotFragment,
      u,
      { ...light, depthTest: false },
    ),
  );
  const paths = keep(new T.BufferGeometry());
  paths.setAttribute('position', new T.Float32BufferAttribute(lines, 3));
  paths.setAttribute('glow', new T.Float32BufferAttribute(glowing, 1));
  const tracks = new T.LineSegments(
    paths,
    material(
      'attribute float glow;varying float vG;void main(){vG=glow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      'varying float vG;uniform float fade;void main(){gl_FragColor=vec4(vec3(.5,.68,1.)*vG*fade,1.);}',
      u,
      { ...light, depthTest: false },
    ),
  );
  points.frustumCulled = tracks.frustumCulled = false;
  const scene = new T.Scene();
  scene.add(tracks, points);
  return {
    target: (out: T.Vector3) => out.set(worlds[2][0] * cos(worlds[2][1]), 0, worlds[2][0] * sin(worlds[2][1])),
    draw(gl: T.WebGLRenderer, camera: T.Camera, fade: number) {
      u.fade.value = fade;
      u.dpr.value = dpr();
      gl.render(scene, camera);
    },
  };
}
