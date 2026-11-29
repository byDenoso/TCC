import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Input, SceneConfig, SceneKind, ScenePropsMap, WorkerInput, WorkerOutput } from './protocol';
import type { SceneEnvironment } from './runtime';

type Props<K extends SceneKind> = {kind:K; props:ScenePropsMap[K]; config:SceneConfig; fallback:ReactNode; onFail?:()=>void; onMessage:(message:WorkerOutput)=>void; label?:string;};
// The React/DOM controls remain authoritative. A worker receives only serializable scene
// inputs and pointer data, with at most one unsettled props snapshot and the latest state queued.
export function WorkerCanvas<K extends SceneKind>(props:Props<K>) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props); latest.current = props;
  const flush = useRef(()=>{});
  const [fallback, setFallback] = useState(false);
  const [fallbackReason, setFallbackReason] = useState('');
  useLayoutEffect(() => { flush.current(); });
  useEffect(() => {
    if (fallback || !host.current) return;
    const target = host.current;
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof HTMLCanvasElement.prototype.transferControlToOffscreen !== 'function') {setFallback(true); return;}
    const canvas = document.createElement('canvas');
    Object.assign(canvas.style, {display:'block',width:'100%',height:'100%',touchAction:'pan-y'});
    if (latest.current.label) canvas.setAttribute('aria-label',latest.current.label);
    target.appendChild(canvas);
    let worker:Worker;
    try {worker = new Worker(new URL('./scene-worker.tsx', import.meta.url), {type:'module'});}
    catch {canvas.remove();setFallback(true);return;}
    let revision=0;target.dataset.requestedRevision='0';target.dataset.sentRevision='0';
    let sentRevision=0;
    let dead=false, ready=false, pending=true, queued=false, visible=true, raf=0, timer=0, lastConfig='';
    let r = target.getBoundingClientRect();
    const dimensions = (): SceneEnvironment => {
      const net = navigator as Navigator & {deviceMemory?:number; connection?: {saveData?:boolean;effectiveType?:string}};
      return {width:Math.max(1,r.width),height:Math.max(1,r.height),left:r.left,top:r.top,viewportWidth:window.innerWidth,dpr:window.devicePixelRatio||1,coarse:window.matchMedia('(pointer: coarse)').matches,hidden:document.hidden,visible,memory:net.deviceMemory??8,saveData:!!net.connection?.saveData,effectiveType:net.connection?.effectiveType};
    };
    const fail = () => {if(!dead) setFallback(true);};
    const send = (message:WorkerInput, transfer:Transferable[] = []) => {if(!dead) {try {worker.postMessage(message,transfer);} catch {fail();}}};
    const deliverQueued = () => {if(!ready||pending||raf||dead||!queued)return;raf=requestAnimationFrame(()=>{raf=0;if(!queued||pending||dead)return;queued=false;pending=true;sentRevision=revision;target.dataset.sentRevision=String(sentRevision);const p=latest.current;const signature=JSON.stringify(p.config);const config=signature===lastConfig?undefined:p.config;lastConfig=signature;send({type:'update',revision,props:p.props,config,environment:dimensions()});});};
    const schedule = () => {target.dataset.requestedRevision=String(++revision);queued=true;deliverQueued();};
    flush.current=schedule;
    worker.onmessage = e => {
      if(dead)return;
      const message=e.data as WorkerOutput;
      if(message.type==='ready'){ready=true;clearTimeout(timer);target.dataset.renderer='worker';deliverQueued();}
      else if(message.type==='painted'){target.dataset.paintedRevision=String(message.revision);}
      else if(message.type==='ack'){target.dataset.ackRevision=String(message.revision);target.dataset.workerFrameloop=message.frameloop;target.dataset.workerVisible=String(message.visible);if(message.revision===sentRevision){pending=false;deliverQueued();}}
      else if(message.type==='failed'||message.type==='error'){setFallbackReason(message.type==='error'?message.error:'context-lost');fail();}
      else latest.current.onMessage(message);
    };
    worker.onerror=e=>{e.preventDefault();setFallbackReason(e.message);fail();}; worker.onmessageerror=fail;
    const observer = new ResizeObserver(()=>{r=target.getBoundingClientRect();schedule();}); observer.observe(target);
    const intersection = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();});intersection.observe(target);
    document.addEventListener('visibilitychange',schedule);window.addEventListener('resize',schedule);
    const coarse=window.matchMedia('(pointer: coarse)');coarse.addEventListener('change',schedule);
    const keys=['clientX','clientY','pageX','pageY','screenX','screenY','button','buttons','pointerId','pointerType','isPrimary','pressure','deltaX','deltaY','deltaZ','deltaMode','altKey','ctrlKey','metaKey','shiftKey','detail','key','code'];
    const held=new Set<number>();
    function forward(event:Event) {
      const e=event as PointerEvent;const inside=event.target===canvas;
      if(event.type==='pointerdown'&&inside){held.add(e.pointerId);if(e.pointerType==='mouse')try{canvas.setPointerCapture(e.pointerId);}catch{}}
      if(!inside&&!held.has(e.pointerId))return;
      const r=canvas.getBoundingClientRect(), properties:Input['properties']={};
      const raw=e as unknown as Record<string,unknown>;
      keys.forEach(k=>{const v=raw[k];if(typeof v==='string'||typeof v==='number'||typeof v==='boolean')properties[k]=v;});
      if(typeof e.clientX==='number'){properties.offsetX=e.clientX-r.left;properties.offsetY=e.clientY-r.top;}
      if(event.type==='wheel'||event.type==='contextmenu')event.preventDefault();
      send({type:'input',input:{type:event.type,inside,properties}});
      if(event.type==='pointerup'||event.type==='pointercancel')held.delete(e.pointerId);
    }
    const canvasEvents=['pointerdown','pointerleave','lostpointercapture','click','dblclick','contextmenu','wheel'];
    const globalEvents=['pointermove','pointerup','pointercancel'];
    canvasEvents.forEach(type=>canvas.addEventListener(type,forward,{passive:false}));globalEvents.forEach(type=>window.addEventListener(type,forward,{passive:true}));
    try {
      const p=latest.current;lastConfig=JSON.stringify(p.config);
      const offscreen=canvas.transferControlToOffscreen();
      send({type:'init',revision,kind:p.kind,canvas:offscreen,props:p.props,config:p.config,environment:dimensions()},[offscreen]);
      timer=window.setTimeout(fail,15000);
    }catch{fail();}
    return ()=>{dead=true;clearTimeout(timer);cancelAnimationFrame(raf);flush.current=()=>{};worker.terminate();observer.disconnect();intersection.disconnect();document.removeEventListener('visibilitychange',schedule);window.removeEventListener('resize',schedule);coarse.removeEventListener('change',schedule);canvasEvents.forEach(type=>canvas.removeEventListener(type,forward));globalEvents.forEach(type=>window.removeEventListener(type,forward));canvas.remove();delete target.dataset.renderer;};
  },[fallback]);
  if(fallback)return <div data-renderer="main" data-worker-error={fallbackReason || undefined} style={{width:'100%',height:'100%'}}>{props.fallback}</div>;
  return <div ref={host} style={{position:'relative',width:'100%',height:'100%',overflow:'hidden'}}/>;
}
