import { useEffect, useRef, useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { LabContent, type Geo } from './Scene3DContent';
import { VISUAL } from './cenaVisual';
import { WorkerCanvas } from './rendering/WorkerCanvas';
const ANIMADOS = new Set(['rotacao', 'buracos-negros']);
export default function Scene3D({ onFail, running = false, ...scene }: Geo & { onFail: () => void; running?: boolean }) {
  const zoom = VISUAL[scene.lab]?.zoom ?? 1;
  const frame = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [foreground, setForeground] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 767px), (pointer: coarse)').matches);
  // Once downgraded, retain 1x across every simulation tick instead of restoring DPR on re-render.
  const [adaptiveLow, setAdaptiveLow] = useState(false);
  const onSlow = useCallback(() => setAdaptiveLow(true), []);
  useEffect(() => {
    const el = frame.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const small = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const sync = () => {
      setForeground(!document.hidden);
      setReducedMotion(motion.matches);
      setMobile(small.matches);
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    small.addEventListener('change', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      small.removeEventListener('change', sync);
    };
  }, []);
  const active = visible && foreground;
  const ambient = active && !reducedMotion && ANIMADOS.has(scene.lab);

  useEffect(() => {
    const wrap = frame.current;
    function onLoss(e: Event) {
      e.preventDefault();
      onFail();
    }
    wrap?.addEventListener('webglcontextlost', onLoss, true);
    return () => wrap?.removeEventListener('webglcontextlost', onLoss, true);
  }, [onFail]);
  const renderProps = { ...scene, ambient, running, active };
  const config = {
    frameloop: active ? 'demand' as const : 'never' as const,
    dpr: adaptiveLow ? 1 : mobile ? [1, scene.lab === 'buracos-negros' ? 1.25 : 1.5] as [number, number] : [1, 2] as [number, number],
    orthographic: scene.orbital,
    camera: scene.orbital
      ? { position: [0.7, -2.1, 4.6] as [number, number, number], near: 0.1, far: 60, manual: true }
      : { position: [2.1 * zoom, 1.7 * zoom, 4.2 * zoom] as [number, number, number], fov: 40 },
    gl: { antialias: true, alpha: false, toneMapping: THREE.AgXToneMapping },
  };
  return (
    <div ref={frame} className="lab-webgl">
      <WorkerCanvas kind="lab" props={renderProps} config={config} onFail={onFail} onMessage={message => { if (message.type === 'slow') onSlow(); }} fallback={<Canvas {...config}><LabContent {...renderProps} onSlow={onSlow}/></Canvas>} />
    </div>
  );
}
