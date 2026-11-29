export type SceneEnvironment = {
  width: number; height: number; left: number; top: number; viewportWidth: number; dpr: number;
  coarse: boolean; hidden: boolean; visible: boolean; memory: number; saveData: boolean; effectiveType?: string;
};
const browser = (globalThis as unknown as {window?: Window}).window;
let env: SceneEnvironment | undefined;
const media = new EventTarget();
export function setSceneEnvironment(next: SceneEnvironment) {
  const previous = env;
  env = next;
  if (previous && previous.hidden !== next.hidden) globalThis.dispatchEvent(new Event('visibilitychange'));
  if (previous && (previous.coarse !== next.coarse || previous.viewportWidth !== next.viewportWidth || previous.dpr !== next.dpr)) media.dispatchEvent(new Event('change'));
}
export function sceneBrowser() { return !!browser || !!env; }
export function sceneWindow() { return (!!browser ? browser : globalThis) as unknown as Window; }
export function sceneDocument() { return (typeof document !== 'undefined' ? document : globalThis) as unknown as Document; }
export function sceneHidden() { return typeof document !== 'undefined' ? document.hidden : !!env?.hidden; }
export function sceneDpr() { return !!browser ? browser!.devicePixelRatio || 1 : env?.dpr ?? 1; }
export function sceneCoarse() { return !!browser ? browser!.matchMedia('(pointer: coarse)').matches : !!env?.coarse; }
export function sceneMemory() { return !!browser ? ((navigator as Navigator & {deviceMemory?: number}).deviceMemory ?? 8) : env?.memory ?? 8; }
export function sceneConnection() { return !!browser ? (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection : {saveData:env?.saveData, effectiveType:env?.effectiveType}; }
export function sceneMedia(query: string): MediaQueryList {
  if (!!browser) return browser!.matchMedia(query);
  const limit = Number(query.match(/max-width:\s*(\d+)px/)?.[1]);
  return {
    get matches() {return (!!env && Number.isFinite(limit) && env.viewportWidth <= limit) || (query.includes('pointer: coarse') && !!env?.coarse);},
    media:query, onchange:null,
    addEventListener: media.addEventListener.bind(media), removeEventListener: media.removeEventListener.bind(media),
    addListener: () => {}, removeListener: () => {}, dispatchEvent:media.dispatchEvent.bind(media),
  } as MediaQueryList;
}
export function sceneCanvas(): HTMLCanvasElement {
  // CanvasTexture accepts OffscreenCanvas at runtime. Only the compatible 2D APIs are used here.
  return typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(1,1) as unknown as HTMLCanvasElement;
}
