import { Canvas } from '@react-three/fiber';
import { Universe, type SceneProps } from './ExpoSceneContent';
import { WorkerCanvas } from '../rendering/WorkerCanvas';
export type { SceneProps } from './ExpoSceneContent';
export default function ExpoScene({ onSelect, onFailure, onReady, ...props }: SceneProps) {
  const config = { orthographic: true, camera: {position: [0, 0, 9] as [number,number,number], near: 0.1, far: 30}, frameloop: 'demand' as const, dpr: [1, 1.6] as [number,number], gl: {antialias: true, alpha: true, powerPreference: 'low-power' as const} };
  return <WorkerCanvas kind="atlas" props={props} config={config} onFail={onFailure} label="Cena tridimensional do explorador" onMessage={message => {if (message.type === 'select') onSelect(message.index); if (message.type === 'scene-ready') onReady();}} fallback={<Canvas {...config} fallback="Mapa astronômico em três dimensões." aria-label="Cena tridimensional do explorador"><Universe {...props} onSelect={onSelect} onReady={onReady} onFailure={onFailure}/></Canvas>}/>;
}
