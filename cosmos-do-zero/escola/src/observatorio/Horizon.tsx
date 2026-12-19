import { asset } from './assets';
import { useRef, useEffect } from 'react';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { criarBuracoNegro, atualizarBuracoNegro } from '../components/viagem/buracoNegro';
export default function Horizon({ fail }: { fail: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let alive = true,
      dispose = () => {};
    const abort = new AbortController();
    async function start() {
      const lens = await makeLens(canvas, abort.signal);
      if (!lens) return;
      if (!alive) {
        lens.dispose();
        return;
      }
      const [slider, distance] = canvas.closest('figure')!.querySelectorAll('input');
      let active = -1,
        initial = 0,
        value = 0,
        raf = 0;
      canvas.onpointerdown = (e) => {
        active = e.pointerId;
        initial = e.clientX;
        value = +slider.value;
        canvas.setPointerCapture(active);
      };
      canvas.onpointermove = (e) => {
        if (active !== e.pointerId) return;
        slider.value = String(value + ((e.clientX - initial) * 180) / canvas.clientWidth);
        schedule();
      };
      canvas.onpointercancel = canvas.onpointerup = () => {
        active = -1;
      };
      function schedule() {
        if (!raf) raf = requestAnimationFrame(draw);
      }
      function draw() {
        raf = 0;
        const trace =
          canvas.closest('figure')?.querySelector('.mission')?.getAttribute('aria-pressed') === 'true';
        lens?.draw(+distance.value, (Number(slider.value) * Math.PI) / 180, 0, trace);
      }
      const figure = canvas.closest('figure')!;
      figure.addEventListener('trace', schedule);
      distance.oninput = slider.oninput = schedule;
      draw();
      canvas.style.opacity = '1';
      dispose = () => {
        figure.removeEventListener('trace', schedule);
        cancelAnimationFrame(raf);
        distance.oninput = slider.oninput = null;
        lens.dispose();
      };
    }
    start().catch(() => {
      if (alive) fail();
    });
    return () => {
      alive = false;
      abort.abort();
      dispose();
    };
  }, [fail]);
  return <canvas ref={ref} aria-label="Disco de acreção visto na inclinação escolhida" />;
}

// O filme e o experimento compartilham os raios e as texturas do mesmo modelo.
export async function makeLens(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const response = await fetch(asset('/viagem/buraco-negro-m.glb'), { signal: signal });
  if (!response.ok) throw Error('GLB');
  const gltf = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '');
  const map = (name: string) =>
    ((gltf.scene.getObjectByName(name) as T.Mesh).material as T.MeshStandardMaterial).emissiveMap!;
  const disc = map('disco'),
    sky = map('ceu');
  if (signal.aborted) {
    disc.dispose();
    sky.dispose();
    return;
  }
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
  renderer.setSize(640, 360, false);
  const camera = new T.PerspectiveCamera(43, 16 / 9, 0.01, 100);
  camera.position.z = 18;
  const mesh = criarBuracoNegro(disc, sky),
    group = new T.Group(),
    scene = new T.Scene();
  scene.add(mesh);

  return {
    draw(z: number, angle: number, time: number, trace = false) {
      mesh.material.uniforms.seguirFaixa.value = trace;
      camera.position.z = z;
      group.rotation.x = angle;
      mesh.material.uniforms.tempo.value = time;
      atualizarBuracoNegro(mesh, camera, group, 0, 0);
      renderer.render(scene, camera);
    },
    dispose() {
      mesh.material.dispose();
      mesh.geometry.dispose();
      disc.dispose();
      sky.dispose();
      renderer.dispose();
    },
  };
}
