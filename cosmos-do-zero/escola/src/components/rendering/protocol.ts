import type { RenderProps } from '@react-three/fiber';
import type { Geo } from '../Scene3DContent';
import type { SceneProps } from '../explorer/ExpoSceneContent';
import type { PalcoProps } from '../viagem/PalcoContent';
import type { SceneEnvironment } from './runtime';
export type SceneKind = 'lab' | 'atlas' | 'journey';
export interface ScenePropsMap {
  lab: Geo & {ambient:boolean; running:boolean; active:boolean};
  atlas: Omit<SceneProps,'onSelect'|'onFailure'|'onReady'>;
  journey: Omit<PalcoProps,'onPronto'> & {vizinhos:string[]};
}
export type SceneConfig = Pick<RenderProps<OffscreenCanvas>, 'camera'|'gl'|'orthographic'|'dpr'|'frameloop'>;
export type Input = { type:string; inside:boolean; properties: Record<string, string|number|boolean> };
export type WorkerInput = {type:'init'; revision:number; kind:SceneKind; canvas:OffscreenCanvas; props:ScenePropsMap[SceneKind]; config:SceneConfig; environment:SceneEnvironment}
 | {type:'update'; revision:number; props:ScenePropsMap[SceneKind]; config?:SceneConfig; environment:SceneEnvironment}
 | {type:'input'; input:Input};
export type WorkerOutput = {type:'ready'|'slow'|'scene-ready'|'failed'} | {type:'ack';revision:number;frameloop:string;visible:boolean} | {type:'painted'; revision:number} | {type:'station-ready'; id:string} | {type:'select'; index:number} | {type:'error'; error:string};
