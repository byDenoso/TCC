import { opening } from './roteiro';
export const progressKey = 'cosmos:raio:1';
export type Progress = { scene: string; path: string[]; done?: boolean };
export const inProgress = (p: Progress | null) => !!p && !p.done && p.scene !== opening;
