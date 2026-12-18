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
      const response = await fetch(asset('/viagem/buraco-negro-m.glb'), { signal: abort.signal });
      if (!response.ok) throw Error('GLB');
      const gltf = await new GLTFLoader().parseAsync(await response.arrayBuffer(), '');
      const map = (name: string) =>
        ((gltf.scene.getObjectByName(name) as T.Mesh).material as T.MeshStandardMaterial).emissiveMap!;
      const disc = map('disco'),
        sky = map('ceu');
      if (!alive) {
        disc.dispose();
        sky.dispose();
        return;
      }
      const renderer = new T.WebGLRenderer({ canvas, antialias: false });
      renderer.setSize(640, 360, false);
      const camera = new T.PerspectiveCamera(43, 16 / 9, 0.01, 100);
      camera.position.z = 18;
      const mesh = criarBuracoNegro(disc, sky),
        group = new T.Group(),
        scene = new T.Scene();
      scene.add(mesh);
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
        camera.position.z = +distance.value;
        group.rotation.x = (Number(slider.value) * Math.PI) / 180;
        atualizarBuracoNegro(mesh, camera, group, 0, 0);
        renderer.render(scene, camera);
      }
      distance.oninput = slider.oninput = schedule;
      draw();
      canvas.style.opacity = '1';
      dispose = () => {
        cancelAnimationFrame(raf);
        distance.oninput = slider.oninput = null;
        mesh.material.dispose();
        mesh.geometry.dispose();
        disc.dispose();
        sky.dispose();
        renderer.dispose();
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
