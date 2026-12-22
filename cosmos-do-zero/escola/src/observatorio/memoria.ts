import { useEffect, useState } from 'react';
import { bookmark as marker } from '../film/drive';
export const position = (n: number) => 'cosmos:gesto:' + n;
export const attemptKey = 'cosmos:experimentos:1';
export type Attempts = Record<number, { name: string; first: string; observation: string }>;
export const diary = 'cosmos:investigacao:1';
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}
export const savedKey = 'cosmos:salvas';
export const saved = () => read<number[]>(savedKey, []);
export const narrationKey = 'cosmos:narrado';
export function narrationPreference(fallback: boolean) {
  return read<boolean>(narrationKey, read<boolean>('cosmos:leda', fallback));
}
export function keep(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
export function useScene(places: readonly { key: string; number: number }[]) {
  const [n, set] = useState(0);
  useEffect(() => {
    const sync = () => {
      const key = read<string[]>(marker, [])[0];
      set(places.find((p) => p.key === key)?.number ?? 0);
    };
    sync();
    window.addEventListener('pageshow', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('pageshow', sync);
      window.removeEventListener('storage', sync);
    };
  }, [places]);
  return n;
}
export type Investigation = { eclipse?: boolean; transit?: boolean; tess?: boolean; camera?: boolean };
export function recordStep(step: keyof Investigation) {
  const log = read<Investigation>(diary, {});
  if (log[step]) return;
  keep(diary, { ...log, [step]: true });
  window.dispatchEvent(new CustomEvent('cosmos:passo', { detail: step }));
}
