// One surface per visible film, independent of the interactive instrument renderer.
// Coordinates in equatorial radii. North is up and the camera looks down -Z.
import { vertex } from '../components/hero/saturn-shader';
export type World = 'terra' | 'jupiter' | 'lua' | 'sol';
const fragment = `precision highp float;
varying vec2 uv;
uniform sampler2D albedo,relief;
uniform float spin,phase;
uniform int body;
const float pi=3.14159265359;
void main(){
 vec2 xy=uv*1.10; if(body==1)xy.y/=.935;
 float r=length(xy);
 float z=sqrt(max(0.,1.-r*r));
 vec3 n=vec3(xy,z);
 vec3 sun=normalize(vec3(sin(phase),body==2?0.:.32,cos(phase)));
 float day=dot(sun,n);
 float mu=clamp(day*2.+.23,0.,1.);
 if(r>1.0){
   if(body!=0){gl_FragColor=vec4(0.);return;}
   float h=r-1.;
   float alpha=mu*(.48*exp(-h*225.)+.16*exp(-h*46.));
   gl_FragColor=vec4(vec3(.28,.66,1.)*alpha,alpha);return;
 }
 vec2 p=vec2(fract(.5+(atan(n.x,z)+spin)/(2.*pi)),.5-asin(n.y)/pi);
 vec3 raw=texture2D(albedo,p).rgb;
 vec3 col=raw;
 if(body==2){
   vec3 b=texture2D(relief,p).rgb*2.-1.;
   vec3 t=normalize(vec3(z,0.,-xy.x));
   vec3 normal=normalize(t*b.x+cross(n,t)*b.y+n*max(.5,b.z));
   float lit=clamp(dot(normal,sun),0.,1.);
   float incidence=max(day,0.);
   float lunar=incidence/(incidence+z+.015);
   col=raw*(.055+(.65*sqrt(lit)+.93*lunar)*smoothstep(-.006,.02,day));
 } else if(body==3){
   float grain=texture2D(albedo,p*4.).g;
   col=vec3(1.,.33,.065)+vec3(.17,.66,.48)*(raw.g*.84+grain*.16);
   col*=.42+.58*pow(z,.72);
 } else {
   float d=pow(max(day,0.),.56);
   col=raw*(.029+1.18*d);
   if(body==0){
     float sea=smoothstep(.035,.14,raw.b-raw.r);
     float sunglint=pow(max(dot(reflect(-sun,n),vec3(0.,0.,1.)),0.),24.);
     col+=vec3(.54,.63,.65)*sea*sunglint*.44;
     col=mix(col,vec3(.29,.54,.86),d*.12);
     col+=vec3(.23,.52,1.)*pow(1.-z,2.9)*(.028+mu*.93);
     col+=vec3(.50,.69,.94)*pow(1.-z,8.)*mu;
     col+=vec3(.07,.038,.016)*exp(-abs(day)*15.);
   }else{
     col+=vec3(.51,.57,.63)*mu*pow(1.-z,3.)*.36;
   }
 }
 gl_FragColor=vec4(col,1.);
}`;
export function worlds(canvas: HTMLCanvasElement, refresh: () => void) {
  let gl: WebGLRenderingContext | null = null,
    program: WebGLProgram | null = null;
  let off = false,
    failed = false;
  const images = new Map<string, HTMLImageElement>(),
    textures = new Map<string, WebGLTexture>();
  function map(k: string) {
    const o = images.get(k);
    if (o) return o.naturalWidth ? o : null;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (!off) refresh();
    };
    img.src = '/filme/' + k + '.webp';
    images.set(k, img);
    return null;
  }
  const lost = (ev: Event) => {
    ev.preventDefault();
    failed = true;
    refresh();
  };
  const restored = () => {
    gl = null;
    program = null;
    failed = false;
    textures.clear();
    refresh();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  function init() {
    if (failed) return false;
    if (gl && program) return true;
    gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    const g = gl;
    if (!g || !g.getContextAttributes()?.alpha || g.getParameter(g.MAX_TEXTURE_SIZE) < 4096) {
      failed = true;
      return false;
    }
    const pr = g.createProgram()!;
    for (const [type, src] of [
      [g.VERTEX_SHADER, vertex],
      [g.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = g.createShader(type)!;
      g.shaderSource(shader, src);
      g.compileShader(shader);
      g.attachShader(pr, shader);
      g.deleteShader(shader);
    }
    g.linkProgram(pr);
    if (!g.getProgramParameter(pr, g.LINK_STATUS)) {
      failed = true;
      g.deleteProgram(pr);
      return false;
    }
    program = pr;
    g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(pr, 'corner');
    g.enableVertexAttribArray(a);
    g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    g.uniform1i(g.getUniformLocation(pr, 'albedo'), 0);
    g.uniform1i(g.getUniformLocation(pr, 'relief'), 1);
    return true;
  }
  function prepare(id: World) {
    if (!init()) return;
    map(id);
    if (id === 'lua') map('relevo');
  }
  function show(id: World, angle: number, phase: number) {
    if (!init()) return false;
    const g = gl!,
      pr = program!;
    const a = map(id),
      n = id === 'lua' ? map('relevo') : a;
    if (!a || !n) return false;
    for (const [unit, img] of [a, n].entries()) {
      g.activeTexture(g.TEXTURE0 + unit);
      const t = textures.get(img.src);
      if (t) g.bindTexture(g.TEXTURE_2D, t);
      else {
        const m = g.createTexture();
        // Fall back to the credited plate instead of showing a black, incomplete texture.
        if (!m) {
          failed = true;
          return false;
        }
        const powerOfTwo = (n: number) => n > 0 && (n & (n - 1)) === 0;
        const mipmaps = powerOfTwo(img.naturalWidth) && powerOfTwo(img.naturalHeight);
        g.bindTexture(g.TEXTURE_2D, m);
        try {
          g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, img);
          if (mipmaps) g.generateMipmap(g.TEXTURE_2D);
          else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
          g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mipmaps ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR);
          g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
          if (g.getError() !== g.NO_ERROR) throw new Error('textura');
        } catch {
          g.deleteTexture(m);
          failed = !g.isContextLost();
          return false;
        }
        textures.set(img.src, m);
        if (textures.size > 2) {
          const k = textures.keys().next().value!;
          g.deleteTexture(textures.get(k)!);
          textures.delete(k);
        }
      }
    }
    g.viewport(0, 0, canvas.width, canvas.height);
    g.uniform1f(g.getUniformLocation(pr, 'spin'), angle);
    g.uniform1f(g.getUniformLocation(pr, 'phase'), phase);
    g.uniform1i(g.getUniformLocation(pr, 'body'), ['terra', 'jupiter', 'lua', 'sol'].indexOf(id));
    g.drawArrays(g.TRIANGLES, 0, 3);
    if (images.size > 3)
      for (const [key, img] of images)
        if (img !== a && img !== n && img.complete) {
          images.delete(key);
          break;
        }
    return true;
  }
  function suspend() {
    images.forEach((i) => (i.onload = null));
    images.clear();
    if (gl) textures.forEach((t) => gl!.deleteTexture(t));
    textures.clear();
  }
  return {
    show,
    prepare,
    ready: () => !failed,
    suspend,
    dispose() {
      off = true;
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      suspend();
      if (gl) {
        if (program) gl.deleteProgram(program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    },
  };
}
