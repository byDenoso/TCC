import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Vector2, MathUtils, Matrix4, type Group, type InstancedMesh } from 'three';
import styles from './ScaleScene.module.css';

const names = {
  cidade: ['Malha urbana com um trajeto reto de dez quilômetros', 'City grid with a ten-kilometre straight route'],
  terra: ['Terra com equador e meridianos de referência', 'Earth with its equator and reference meridians'],
  'ano-luz': ['Quatro frentes esféricas de luz após um quarto, meio, três quartos e um ano', 'Four spherical light fronts after a quarter, half, three quarters and one year'],
  humano: ['Silhueta de 1,7 metro', 'A 1.7-metre silhouette'],
  celula: ['Forma bicôncava de uma hemácia', 'The biconcave shape of a red blood cell'],
  atomo: ['Núcleo e nuvem eletrônica esquemática', 'Schematic nucleus and electron cloud'],
  proton: ['Esquema dos três quarks de valência do próton', 'Schematic of the three valence quarks in a proton'],
  'proxima-centauri': ['Distância do Sol a Proxima Centauri, com estrelas ampliadas', 'Distance from the Sun to Proxima Centauri, with enlarged stars'],
  'via-lactea': ['Disco espiral esquemático da Via Láctea', 'Schematic spiral disc of the Milky Way'],
} as const;

type Scene = keyof typeof names;
type View = { yaw: number; pitch: number };

const starting = { yaw: -.27, pitch: .18 };
const limbColour = '#e9bb7b';

function Orb({ position, radius, colour }: {
  position: [number, number, number];
  radius: number;
  colour: string;
}) {
  return <mesh position={position}>
    <sphereGeometry args={[radius, 20, 12]} />
    <meshStandardMaterial color={colour} roughness={.85} />
  </mesh>;
}

function Human() {
  return <group>
    <Orb position={[0, .7, 0]} radius={.15} colour={limbColour} />
    <mesh position={[0, .21, 0]}>
      <capsuleGeometry args={[.18, .46, 6, 16]} /><meshStandardMaterial color={limbColour} />
    </mesh>
    {[-1, 1].map(side => <group key={side}>
      <mesh position={[side * .245, .14, 0]} rotation={[0, 0, side * .2]}>
        <capsuleGeometry args={[.06, .48, 5, 12]} /><meshStandardMaterial color={limbColour} />
      </mesh>
      <mesh position={[side * .105, -.48, 0]}>
        <capsuleGeometry args={[.08, .56, 5, 12]} /><meshStandardMaterial color={limbColour} />
      </mesh>
      <mesh position={[side * .105, -.81, .052]} scale={[1, .55, 1.7]}>
        <sphereGeometry args={[.073, 16, 10]} /><meshStandardMaterial color={limbColour} />
      </mesh>
    </group>)}
    <mesh position={[.63, 0, 0]}>
      <boxGeometry args={[.018, 1.7, .02]} /><meshBasicMaterial color="#ffd9a4" />
    </mesh>
    {[-.85, .85].map(y => <mesh key={y} position={[.63, y, 0]}>
      <boxGeometry args={[.15, .018, .02]} /><meshBasicMaterial color="#ffd9a4" />
    </mesh>)}
  </group>;
}

function Cell() {
  const profile = useMemo(() => [
    [0, -.14], [.32, -.16], [.58, -.24], [.79, -.22], [.9, -.12], [.93, 0],
    [.9, .12], [.79, .22], [.58, .24], [.32, .16], [0, .14],
  ].map(([x, y]) => new Vector2(x, y)), []);
  return <mesh rotation={[.57, 0, -.2]}>
    <latheGeometry args={[profile, 64]} />
    <meshStandardMaterial color="#b62b48" roughness={.64} side={2} />
  </mesh>;
}

function Atom() {
  return <>
    <Orb position={[0, 0, 0]} radius={.13} colour="#ffdc9a" />
    {[.42, .58, .77, .94].map((radius, i) => <mesh key={radius}>
      <sphereGeometry args={[radius, 32, 20]} />
      <meshBasicMaterial color="#88aadf" transparent opacity={.12 - i * .02} depthWrite={false} />
    </mesh>)}
  </>;
}

function Proton() {
  return <>
    <Orb position={[-.3, .25, .12]} radius={.32} colour="#ec9d8b" />
    <Orb position={[.31, .17, -.1]} radius={.32} colour="#89b6fb" />
    <Orb position={[.01, -.34, .04]} radius={.32} colour="#d9bc70" />
    <mesh>
      <sphereGeometry args={[.89, 30, 18]} />
      <meshBasicMaterial color="#aebcd2" transparent opacity={.15} wireframe depthWrite={false} />
    </mesh>
  </>;
}

function City() {
  const buildings = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = buildings.current;
    if (!mesh) return;
    const matrix = new Matrix4();
    [-.54, -.30, .30, .54].forEach((z, row) => {
      for (let column = 0; column < 10; column++) {
        const height = .09 + .06 * ((row + 3 * column) % 5);
        matrix.makeScale(.14, height, .16).setPosition(-.9 + .2 * column, -.08 + height / 2, z);
        mesh.setMatrixAt(row * 10 + column, matrix);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);
  return <group rotation={[.43, .1, 0]}>
    <mesh position={[0, -.13, 0]}>
      <boxGeometry args={[2.2, .1, 1.38]} /><meshStandardMaterial color="#37404b" />
    </mesh>
    <instancedMesh ref={buildings} args={[undefined, undefined, 40]}>
      <boxGeometry/><meshStandardMaterial color="#797f88"/>
    </instancedMesh>
    <mesh position={[0, -.05, 0]}>
      <boxGeometry args={[2, .023, .028]}/><meshBasicMaterial color="#f8d79c"/>
    </mesh>
    {[-1,1].map(x=><Orb key={x} position={[x,-.04,0]} radius={.045} colour="#fff1c8"/>)}
  </group>;
}

function Earth() {
  return <group scale={[1, .99665, 1]} rotation={[0, 0, -.22]}>
    <Orb position={[0,0,0]} radius={.84} colour="#497a95"/>
    {[0, Math.PI / 3, 2 * Math.PI / 3].map(angle => <mesh key={angle} rotation={[0, angle, 0]}>
      <torusGeometry args={[.847,.007,4,48]}/><meshBasicMaterial color="#a0bdc3"/>
    </mesh>)}
    <mesh rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[.854,.012,5,64]}/><meshBasicMaterial color="#f8d79c"/>
    </mesh>
  </group>;
}

function LightFronts() {
  return <>
    <Orb position={[0,0,0]} radius={.045} colour="#fff8cd"/>
    {[.24,.48,.72,.96].map((radius,i) => <mesh key={radius}>
      <sphereGeometry args={[radius, 14, 8]}/>
      <meshBasicMaterial color={i===3 ? '#f8d79c' : '#a9c3d2'} wireframe transparent opacity={i===3 ? .38 : .24} depthWrite={false}/>
    </mesh>)}
  </>;
}

function Neighbours() {
  return <>
    <Orb position={[-.91, 0, 0]} radius={.21} colour="#ffdb9a" />
    <Orb position={[.91, 0, 0]} radius={.115} colour="#dc755e" />
    <mesh>
      <boxGeometry args={[1.82, .012, .012]} /><meshBasicMaterial color="#949eb5" />
    </mesh>
    {[-.65, -.32, 0, .32, .65].map(x => <mesh key={x} position={[x, 0, 0]}>
      <boxGeometry args={[.009, .067, .009]} /><meshBasicMaterial color="#949eb5" />
    </mesh>)}
  </>;
}

function Galaxy() {
  const points = useMemo(() => {
    const positions = new Float32Array(4 * 280 * 3);
    let seed = 159;
    const random = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    for (let i = 0; i < positions.length; i += 3) {
      const arm = (i / 3) % 4;
      const radius = .074 + .98 * random() ** 1.3;
      const angle = arm * Math.PI / 2 + 2.8 * radius + .34 * (random() - .5);
      positions[i] = radius * Math.cos(angle);
      positions[i + 1] = (.055 + .18 * Math.exp(-9 * radius)) * (random() - .5);
      positions[i + 2] = radius * Math.sin(angle);
    }
    return positions;
  }, []);
  return <group rotation={[.6, 0, -.25]}>
    <mesh rotation={[0, 0, -.34]} scale={[.24, .085, .087]}>
      <sphereGeometry args={[1, 20, 12]} /><meshBasicMaterial color="#ddbb90" />
    </mesh>
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[points, 3]} /></bufferGeometry>
      <pointsMaterial size={.027} color="#b4cdff" transparent opacity={.88} />
    </points>
    <Orb position={[.66, 0, .077]} radius={.041} colour="#ffd688" />
  </group>;
}

const models = { cidade: City, terra: Earth, 'ano-luz': LightFronts, humano: Human, celula: Cell, atomo: Atom, proton: Proton, 'proxima-centauri': Neighbours, 'via-lactea': Galaxy };

function Model({ id, view, motion, onReady }: { id: Scene; view: View; motion: boolean; onReady: () => void }) {
  const group = useRef<Group>(null);
  const painted = useRef(false);
  const Shape = models[id];

  useFrame(({ invalidate }, delta) => {
    const current = group.current;
    if (!current) return;
    if (!painted.current) {
      painted.current = true;
      onReady();
    }
    current.rotation.y = motion ? MathUtils.damp(current.rotation.y, view.yaw, 16, delta) : view.yaw;
    current.rotation.x = motion ? MathUtils.damp(current.rotation.x, view.pitch, 16, delta) : view.pitch;
    if (Math.abs(current.rotation.y - view.yaw) + Math.abs(current.rotation.x - view.pitch) > .002) invalidate();
  });

  return <group ref={group} rotation={[starting.pitch, starting.yaw, 0]}><Shape /></group>;
}

function moved(view: View, dx: number, dy: number): View {
  return { yaw: view.yaw + dx, pitch: MathUtils.clamp(view.pitch + dy, -1.2, 1.2) };
}

export default function ScaleScene({ id, lang, motion, onReady }: {
  id: string; lang: 0 | 1; motion: boolean; onReady: () => void;
}) {
  const [view, setView] = useState(starting);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const scene = id as Scene;
  const name = names[scene];
  if (!name) return null;

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const point = drag.current;
    if (!point || point.id !== event.pointerId) return;
    const dx = (event.clientX - point.x) * .012;
    const dy = (event.clientY - point.y) * .012;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setView(current => moved(current, dx, dy));
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    const change = {
      ArrowLeft: [-.17, 0], ArrowRight: [.17, 0], ArrowUp: [0, -.17], ArrowDown: [0, .17],
    }[event.key];
    if (event.key !== 'Home' && !change) return;
    event.preventDefault();
    event.stopPropagation();
    if (change) setView(current => moved(current, change[0] ?? 0, change[1] ?? 0));
    else setView(starting);
  }

  return <div className={styles.model} tabIndex={0} role="group"
    aria-label={name[lang] + (lang ? '. Rotate with the arrow keys or drag.' : '. Gire com as setas ou arraste.')}
    onKeyDown={keyboard} onPointerDown={pointerDown} onPointerMove={pointerMove}
    onLostPointerCapture={() => { drag.current = null; }}>
    <Canvas aria-hidden="true" orthographic dpr={[1, 1.5]} camera={{zoom: 98, position: [0, 0, 5]}}
      frameloop="demand" gl={{ alpha: false, powerPreference: 'low-power', antialias: true }}>
      <color attach="background" args={['#080b11']} />
      <ambientLight intensity={.62} />
      <directionalLight position={[3, 2, 6]} intensity={2.4} />
      <Model id={scene} view={view} motion={motion} onReady={onReady} />
    </Canvas>
    <span className={styles.caption}>{lang ? 'Schematic 3D model' : 'Modelo esquemático em 3D'}</span>
  </div>;
}
