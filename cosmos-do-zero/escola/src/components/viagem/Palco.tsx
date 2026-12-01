import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { estacoes } from './estacoes';
import { Conteudo, type PalcoProps } from './PalcoContent';
import { WorkerCanvas } from '../rendering/WorkerCanvas';
export type { PalcoProps } from './PalcoContent';
export default function Palco({id, valor, movimento, deslocamento, onPronto, ativo, tracadoEstatico}: PalcoProps) {
  const i = estacoes.findIndex(e => e.id === id);
  const vizinhos = useMemo(() => [estacoes[i + 1]?.id].filter(Boolean) as string[], [i]);
  const props = {id, valor, movimento, deslocamento, ativo, vizinhos, tracadoEstatico};
  const config = {dpr: [1, 2] as [number,number], gl: {antialias: true, alpha: true, toneMapping: THREE.AgXToneMapping, powerPreference: 'high-performance' as const}, camera: {fov: 40, position: [0, 0, 10] as [number,number,number]}, frameloop: 'demand' as const};
  return <WorkerCanvas kind="journey" props={props} config={config} onMessage={message => {if(message.type === 'station-ready') onPronto(message.id);}} fallback={<Canvas {...config} onCreated={({gl}) => gl.setClearColor(0x000000, 0)}><Conteudo {...props} onPronto={onPronto}/></Canvas>}/>;
}
