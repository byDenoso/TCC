import { addAfterEffect, createRoot, events, extend, useFrame, useThree, type RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { Component, useLayoutEffect, type ReactNode } from 'react';
import type { Input, WorkerInput, WorkerOutput, SceneConfig, SceneKind, ScenePropsMap } from './protocol';
import { setSceneEnvironment, type SceneEnvironment } from './runtime';

const scope=globalThis as unknown as {postMessage(message:WorkerOutput):void;addEventListener(type:'message',handler:(event:MessageEvent<WorkerInput>)=>void):void};
const send=(message:WorkerOutput)=>scope.postMessage(message);
const slow=()=>send({type:'slow'});
const select=(index:number)=>send({type:'select',index});
const failed=()=>send({type:'failed'});
const sceneReady=()=>send({type:'scene-ready'});
const stationReady=(id:string)=>send({type:'station-ready',id});
class Boundary extends Component<{children:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(error:unknown){send({type:'error',error:String(error)});}
  render(){return this.state.failed?null:this.props.children;}
}
let root:ReturnType<typeof createRoot<OffscreenCanvas>>|undefined;
let renderScene:((props:ScenePropsMap[SceneKind])=>ReactNode)|undefined;
let state:RootState|undefined;
let store:ReturnType<NonNullable<typeof root>["render"]>|undefined;
let canvas:OffscreenCanvas|undefined;
let environment:SceneEnvironment|undefined;
let config:SceneConfig|undefined;
let kind:SceneKind;
let lastViewport='';
const owner=new EventTarget();
let committed=-1, painted=-1, presented=-1, watchdog:ReturnType<typeof setTimeout>|undefined;
function FrameRevision({revision}:{revision:number}) {
  const state=useThree(s=>s.get);
  const invalidate=useThree(s=>s.invalidate);
  // A root.render call can be reconciled after the earlier invalidation.
  // Force the first frame carrying this committed revision, even if only
  // the frame subscriber (rather than a Three object) changed.
  useLayoutEffect(()=>{
    committed=revision;
    if(environment)policy(environment);
    invalidate();
    const canDraw=()=>!!environment?.visible&&!environment.hidden&&state().frameloop!=='never';
    // A worker rAF may be delayed by the compositor. In demand mode a
    // visible unpainted commit gets one bounded draw, not a second loop.
    if(canDraw())watchdog=setTimeout(()=>{
      watchdog=undefined;
      if(committed===revision&&painted!==revision&&canDraw())state().advance(performance.now(),true);
    },80);
    // Backpressure is released only on React commit. The following queued
    // update may supersede this frame, but cannot overtake its application.
    send({type:'ack',revision,frameloop:state().frameloop,visible:!!environment?.visible&&!environment.hidden});
    return ()=>{clearTimeout(watchdog);watchdog=undefined;};
  },[invalidate,revision,state]);
  // R3F uses a passive callback-ref update in workers. Read the committed
  // value directly so the callback never labels fresh geometry as stale.
  useFrame(()=>{painted=committed;});
  return null;
}
addAfterEffect(()=>{if(painted!==presented){presented=painted;if(painted===committed){clearTimeout(watchdog);watchdog=undefined;}send({type:'painted',revision:painted});}});
function proxy(surface:OffscreenCanvas){
  // Three OrbitControls only uses this subset of an HTMLElement. The real DOM
  // receives/cancels gestures; worker listeners see equivalent serialized input.
  Object.defineProperties(surface,{
    style:{value:{},configurable:true}, ownerDocument:{value:owner},
    clientWidth:{get:()=>environment?.width??1},clientHeight:{get:()=>environment?.height??1},
    getBoundingClientRect:{value:()=>{const e=environment!;return {width:e.width,height:e.height,left:e.left,top:e.top,right:e.left+e.width,bottom:e.top+e.height,x:e.left,y:e.top};}},
    setPointerCapture:{value:()=>{}},releasePointerCapture:{value:()=>{}},hasPointerCapture:{value:()=>false},getRootNode:{value:()=>owner},
  });
}
function deliver(input:Input){
  if(!canvas)return;
  if(environment && typeof input.properties.clientX === 'number' && typeof input.properties.offsetX === 'number') {
    environment.left=input.properties.clientX-input.properties.offsetX;
    environment.top=Number(input.properties.clientY)-Number(input.properties.offsetY);
  }
  const make=()=>Object.assign(new Event(input.type,{cancelable:true}),input.properties);
  if(input.inside)canvas.dispatchEvent(make());
  if(input.type==='pointermove'||input.type==='pointerup'||input.type==='pointercancel'){
    owner.dispatchEvent(make());globalThis.dispatchEvent(make());
  }
}
function resolvedDpr(c:SceneConfig,e:SceneEnvironment){return Array.isArray(c.dpr)?Math.max(c.dpr[0],Math.min(c.dpr[1],e.dpr)):c.dpr??e.dpr;}
function reflectViewport(e:SceneEnvironment){
  const next=`${e.width}:${e.height}`;
  if(state&&next!==lastViewport){state.setSize(e.width,e.height,e.top,e.left);lastViewport=next;}
}
function policy(e:SceneEnvironment){
  const current=store?.getState()??state;
  if(!current||!config)return;
  if(!e.visible||e.hidden){if(current.frameloop!=='never')current.setFrameloop('never');return;}
  if(kind!=='journey'){const next=config.frameloop??'demand';if(current.frameloop!==next)current.setFrameloop(next);current.invalidate();}
  else if(current.frameloop==='never'){current.setFrameloop('demand');current.invalidate();}
}
async function start(message:Extract<WorkerInput,{type:'init'}>){
  kind=message.kind;canvas=message.canvas;environment=message.environment;config=message.config;
  setSceneEnvironment(environment);proxy(canvas);
  if(typeof requestAnimationFrame!=='function')throw Error('worker animation frames unavailable');
  extend(THREE as unknown as Parameters<typeof extend>[0]);
  if(kind==='lab'){
    const {LabContent}=await import('../Scene3DContent');
    renderScene=p=><LabContent {...p as ScenePropsMap['lab']} onSlow={slow}/>;
  }else if(kind==='atlas'){
    const {Universe}=await import('../explorer/ExpoSceneContent');
    renderScene=p=><Universe {...p as ScenePropsMap['atlas']} onSelect={select} onFailure={failed} onReady={sceneReady}/>;
  }else{
    const {Conteudo}=await import('../viagem/PalcoContent');
    renderScene=p=><Conteudo {...p as ScenePropsMap['journey']} onPronto={stationReady}/>;
  }
  root=createRoot(canvas);
  await root.configure({ ...config, dpr:resolvedDpr(config,environment), events,
    size:{width:environment.width,height:environment.height,left:environment.left,top:environment.top},
    onCreated(s){state=s;lastViewport=`${environment!.width}:${environment!.height}`;
      s.events.connect?.(canvas as unknown as HTMLElement);
      if(kind==='journey')s.gl.setClearColor(0x000000,0);
      policy(environment!);
    },
  });
  canvas.addEventListener('webglcontextlost', e=>{e.preventDefault();failed();});
  store=root.render(<Boundary>{renderScene(message.props)}<FrameRevision revision={message.revision}/></Boundary>);
  send({type:'ready'});
}
async function update(message:Extract<WorkerInput,{type:'update'}>){
  if(!root||!renderScene)return;
  const old=environment;environment=message.environment;setSceneEnvironment(environment);
  if(message.config){config=message.config;await root.configure({...config,dpr:resolvedDpr(config,environment),events,size:{width:environment.width,height:environment.height,left:environment.left,top:environment.top}});}
  else if(state&&config&&old?.dpr!==environment.dpr)state.setDpr(resolvedDpr(config,environment));
  reflectViewport(environment);
  // Visibility updates must not re-trigger hidden scenes. Journey's own policy
  // consumes the same environment and controls its ambient cadence.
  store=root.render(<Boundary>{renderScene(message.props)}<FrameRevision revision={message.revision}/></Boundary>);
  policy(environment);
}
scope.addEventListener('message',event=>{const message=event.data;
  if(message.type==='input'){deliver(message.input);return;}
  void (message.type==='init'?start(message):update(message)).catch(error=>send({type:'error',error:String(error)}));
});
