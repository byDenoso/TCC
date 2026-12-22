// Trechos de GLSL compartilhados pelas cenas do filme.
export const noise = /* glsl */ `
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
// Cor aproximada de um corpo negro entre 1.500 K e 40.000 K, em luz linear.
export const warmth = /* glsl */ `
vec3 heat(float T){float t=clamp(T,1000.,40000.)/100.;vec3 c;
 c.r=t<=66.?1.:clamp(1.2929*pow(t-60.,-.1332),0.,1.);
 c.g=t<=66.?clamp(.39008*log(t)-.63184,0.,1.):clamp(1.1299*pow(t-60.,-.0755),0.,1.);
 c.b=t>=66.?1.:(t<=19.?0.:clamp(.5432*log(t-10.)-1.1962,0.,1.));
 return pow(c,vec3(2.2));}
`;
export const film = /* glsl */ `
vec3 develop(vec3 c){c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
export const flat = /* glsl */ `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const ball = /* glsl */ `
varying vec3 vN;varying vec3 vO;varying vec3 vW;
void main(){vO=normalize(position);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
`;
// Longitude zero em +z e leste em +x. A escolha entre duas voltas evita a emenda do mapa.
export const chart = /* glsl */ `
vec2 chart(vec3 o){float a=atan(o.x,o.z)/6.2831853+.5,b=fract(a+.5)-.5;return vec2(fwidth(a)<fwidth(b)+1e-5?a:b,asin(clamp(o.y,-1.,1.))/3.14159265+.5);}
`;
export const earth = /* glsl */ `
uniform sampler2D map,clouds;uniform vec3 sun,eye;uniform float power,drift;
varying vec3 vN,vO,vW;
${chart}${film}
void main(){
 vec2 uv=chart(normalize(vO));vec3 n=normalize(vN),v=normalize(eye-vW);
 vec3 land=pow(texture2D(map,uv).rgb,vec3(2.2));
 float sea=smoothstep(.012,.0,land.r-.55*land.b)*(1.-smoothstep(.1,.3,land.g));
 land=mix(land*1.45,vec3(.006,.03,.085),sea*.8);
 float c=texture2D(clouds,uv+vec2(drift,0.)).r;
 float d=dot(n,sun),day=pow(smoothstep(-.1,.5,d),1.35);
 vec3 tint=mix(vec3(.85,.3,.12),vec3(1.),smoothstep(-.02,.34,d));
 vec3 h=normalize(sun+v);float glint=pow(max(dot(n,h),0.),46.)*sea*(1.-c);
 vec3 col=land*day*tint*1.6+glint*vec3(1.,.82,.55)*.34*day;
 float shade=texture2D(clouds,uv+vec2(drift,0.)+vec2(.0022,.0014)).r;
 col*=1.-.45*shade*day;
 col=mix(col,vec3(1.05,1.03,1.)*tint*day*1.15,c*.93);
 float rim=pow(1.-max(dot(n,v),0.),3.2);
 col+=vec3(.12,.36,1.)*rim*smoothstep(-.06,.4,d)*1.25;
 col+=vec3(1.,.3,.07)*rim*rim*exp(-pow((d+.0)/.07,2.))*.6;
 col*=power;
 // Sem o Sol restam a luz das estrelas e um contorno muito fraco.
 col+=(vec3(.003,.005,.011)+land*.01+c*.0035)+vec3(.01,.02,.034)*rim;
 gl_FragColor=vec4(develop(col),1.);}
`;
export const air = /* glsl */ `
uniform vec3 sun,eye;uniform float power;varying vec3 vN,vO,vW;
void main(){vec3 v=normalize(eye-vW),n=normalize(vN);float e=abs(dot(n,v));float d=dot(n,sun);
 float f=pow(smoothstep(0.,.42,e),1.6)*pow(1.-smoothstep(.0,.62,e),1.2)*3.;
 vec3 c=mix(vec3(1.,.36,.1),vec3(.2,.5,1.),smoothstep(-.12,.22,d));
 float a=f*smoothstep(-.3,.25,d)*power;
 gl_FragColor=vec4(c*a+vec3(.02,.04,.07)*f*.35,1.);}
`;
// Uma única camada de nuvens é pintada na abertura e reutilizada como mapa.
export const cloudPaint = /* glsl */ `
varying vec2 vUv;${noise}
void main(){float lon=(vUv.x-.5)*6.2831853,lat=(vUv.y-.5)*3.14159265;
 vec3 p=vec3(cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon));
 vec3 q=p*vec3(2.2,3.6,2.2);
 vec3 w=vec3(fbm(q+3.),fbm(q+11.),fbm(q+23.))-.5;
 float n=fbm(q*1.35+w*2.7);float fine=fbm(p*vec3(15.,19.,15.)+w*5.);
 float belt=.12*exp(-pow(lat/.13,2.))+.13*exp(-pow((abs(lat)-.95)/.28,2.))-.1*exp(-pow((abs(lat)-.42)/.16,2.));
 float c=smoothstep(.47,.74,n+belt+.32*(fine-.5));
 gl_FragColor=vec4(vec3(c*(.5+.65*fine)),1.);}
`;
export const moon = /* glsl */ `
uniform sampler2D map,relief;uniform vec3 sun,eye;uniform float power;varying vec3 vN,vO,vW;
${chart}${film}
void main(){vec2 uv=chart(normalize(vO));vec3 n=normalize(vN);vec3 b=texture2D(relief,uv).xyz*2.-1.;
 vec3 e=normalize(cross(vec3(0.,1.,0.),n)),u=cross(n,e);n=normalize(n+(e*b.x+u*b.y)*.8);
 float d=max(dot(n,sun),0.);vec3 c=pow(texture2D(map,uv).rgb,vec3(2.2));
 gl_FragColor=vec4(develop(c*(pow(d,.8)*1.5*power+.006)),1.);}
`;
export const saturn = /* glsl */ `
uniform sampler2D map,rings;uniform vec3 sun,eye;uniform float power;varying vec3 vN,vO,vW;
${chart}${film}
float veil(vec3 p){if(sun.y*p.y>=0.)return 0.;float t=-p.y/sun.y;float r=length((p+sun*t).xz);return r<1.24||r>2.27?0.:texture2D(rings,vec2((r-1.11)/1.21,.5),1.6).a;}
void main(){vec2 uv=chart(normalize(vO));vec3 n=normalize(vN),v=normalize(eye-vW);
 vec3 c=pow(texture2D(map,uv).rgb,vec3(2.2))*vec3(1.08,.97,.76);float d=dot(n,sun);
 float limb=pow(max(dot(n,v),0.),.35);
 float l=smoothstep(-.03,.55,d)*(1.-.86*veil(vW));
 gl_FragColor=vec4(develop((c*l*limb*1.9+c*.007)*power),1.);}
`;
export const ringPaint = /* glsl */ `
uniform sampler2D rings;uniform vec3 sun,eye;uniform float power;varying vec3 vN,vO,vW;${film}
void main(){float r=length(vW.xz);vec4 t=texture2D(rings,vec2((r-1.11)/1.21,.5),1.6);
 float b=dot(vW,sun),off=length(vW-sun*b);float shadow=b<0.?smoothstep(.965,1.0,off):1.;
 float front=dot(normalize(eye-vW),sun);
 float lit=eye.y*sun.y>0.?1.:.42;
 vec3 c=pow(t.rgb,vec3(2.2))*(1.55+.7*max(front,0.))*lit*shadow;
 gl_FragColor=vec4(develop((c+vec3(.0015))*power),t.a*(.35+.65*shadow)*.97);}
`;
export const sunSurface = /* glsl */ `
uniform float time,power;uniform sampler2D map;uniform vec3 eye;varying vec3 vN,vO,vW;
${noise}${film}
void main(){vec3 o=normalize(vO);float mu=max(dot(normalize(vN),normalize(eye-vW)),0.);
 float g=fbm(o*7.+vec3(0.,time*.05,0.)),f=fbm(o*26.+g*3.+time*.12);
 float cell=.55+.9*f;float spot=smoothstep(.31,.22,fbm(o*3.1+4.));
 vec3 c=mix(vec3(1.,.13,.01),vec3(1.,.5,.13),cell)*(.25+.72*pow(cell,2.6));
 c*=(1.-.72*spot)*(.28+.95*pow(mu,.55));
 float hold=smoothstep(0.,1.,power*1.5-.5*(1.-g));
 // Ao se apagar, o calor some primeiro nas partes mais frias.
 vec3 ember=vec3(.45,.05,.01)*pow(cell,4.)*smoothstep(0.,.35,power)*(1.-hold);
 c=c*hold*1.35+ember+vec3(.004,.004,.006)*pow(1.-mu,3.);
 gl_FragColor=vec4(develop(c),1.);}
`;
export const glow = /* glsl */ `
varying vec2 vUv;uniform vec3 tint;uniform float power,core;
void main(){vec2 p=vUv*2.-1.;float r=length(p);
 float a=exp(-r*7.)*.75+exp(-r*2.6)*.18;
 float ray=pow(abs(cos(atan(p.y,p.x)*3.)),24.)*exp(-r*5.)*.14;
 float c=core>0.?smoothstep(core,core*.72,r):0.;
 float edge=smoothstep(1.,.55,r);
 gl_FragColor=vec4((tint*(a+ray)*edge+vec3(1.,.93,.8)*exp(-r*26.)*1.3*step(.001,core)+vec3(1.,.97,.9)*c*1.6)*power,1.);}
`;
export const shell = /* glsl */ `
uniform vec3 eye;uniform float power;varying vec3 vN,vO,vW;${noise}
void main(){float e=abs(dot(normalize(vN),normalize(eye-vW)));float f=pow(1.-e,3.4);
 float n=.75+.5*fbm(normalize(vO)*5.);
 gl_FragColor=vec4(vec3(1.,.72,.34)*(f*1.35*n+.018)*power,1.);}
`;
// Estrelas distantes. Com beta maior que zero entram aberração e efeito Doppler relativístico.
export const starsVertex = /* glsl */ `
attribute vec3 seed;uniform float beta,dpr,gain,show;uniform vec3 axis;varying vec3 vC;${warmth}
void main(){vec3 d=normalize(position);float c=dot(d,axis);float ca=(c+beta)/(1.+beta*c);
 vec3 side=d-axis*c;float s=length(side);side=s>1e-5?side/s:vec3(0.);
 vec3 a=axis*ca+side*sqrt(max(0.,1.-ca*ca));
 float D=sqrt(1.-beta*beta)/(1.-beta*ca);
 float boost=pow(D,1.7);
 vec3 shift=D>1.?mix(vec3(1.),vec3(.34,.6,1.35),clamp(log(D)*.75,0.,1.)):mix(vec3(1.),vec3(1.4,.42,.2),clamp(-log(D)*1.1,0.,1.));
 vC=heat(seed.x*pow(D,.9))*shift*seed.y*boost*gain*2.6;
 // O olho veria quase tudo branco. No exagero, o desvio vira azul na frente e vermelho nas bordas.
 float L=log(D);vec3 plain=L>0.?mix(vec3(1.,.93,.8),vec3(.1,.27,1.),clamp(L*.8,0.,1.)):mix(vec3(1.,.86,.6),vec3(1.,.13,.03),clamp(-L*1.7,0.,1.));
 vC=mix(vC,plain*clamp(.16+seed.y*5.,0.,1.1),show);
 float big=max(max(vC.r,vC.g),vC.b);
 gl_PointSize=dpr*clamp(1.5+seed.z*2.4+1.2*log(1.+big)+show*1.1,1.2,7.);
 vec4 v=viewMatrix*vec4(cameraPosition+a*900.,1.);gl_Position=projectionMatrix*v;}
`;
export const starsFragment = /* glsl */ `
varying vec3 vC;${film}
void main(){float r=length(gl_PointCoord*2.-1.);float a=exp(-r*r*3.4)*smoothstep(1.,.7,r);gl_FragColor=vec4(develop(vC*a*1.5),1.);}
`;
export const eclipse = /* glsl */ `
varying vec2 vUv;uniform vec2 size,moon;uniform float time,unit;uniform sampler2D map;
${noise}${film}
void main(){vec2 p=(vUv*size-.5*size)/min(size.x,size.y)/unit;float R=1.,M=1.035;
 float far=length(moon);float cover=1.-smoothstep(0.,1.95,far);
 float bare=smoothstep(.015,.28,far);
 float r=length(p),q=length(p-moon);float hide=smoothstep(M+.006,M-.006,q);
 float a=atan(p.y,p.x);
 // A coroa só aparece quando o clarão do disco sai do quadro.
 float eyes=1.-smoothstep(.02,.19,far);
 vec3 dir=vec3(cos(a),sin(a),0.);
 float streak=fbm(vec3(dir.xy*3.4,r*.35-time*.014))*.62+fbm(vec3(dir.xy*12.,r*.6))*.38;
 float poles=.62+.55*pow(abs(cos(a+.35)),2.);
 float corona=exp(-(r-1.)*(2.35-1.35*streak*poles))*(.35+1.35*pow(streak,1.7))*poles;
 corona+=.95*exp(-(r-1.)*11.);corona*=step(1.,r);
 vec3 col=vec3(.8,.89,1.)*corona*eyes*1.18;
 float flame=smoothstep(.63,.8,fbm(vec3(dir.xy*7.5,3.)))*exp(-pow((r-1.035)/.026,2.));
 col+=vec3(1.,.14,.22)*flame*eyes*2.2;
 float disc=smoothstep(R+.006,R-.006,r);float mu=sqrt(max(0.,1.-r*r));
 col=mix(col,vec3(1.3,.92,.5)*(.3+.8*pow(mu,.6))*1.25,disc);
 col*=1.-hide;
 // Terra refletindo luz sobre a face escura da Lua.
 vec2 m=(p-moon)/M;float z=sqrt(max(0.,1.-dot(m,m)));
 vec2 uv=vec2(atan(m.x,z)/6.2831853+.5,asin(clamp(m.y,-1.,1.))/3.14159265+.5);
 vec3 rock=pow(texture2D(map,uv).rgb,vec3(2.2));
 col+=hide*rock*vec3(.55,.75,1.)*mix(.05,.022,cover)*(.35+z);
 // Clarão do que ainda está descoberto.
 vec2 lit=moon==vec2(0.)?vec2(0.):-normalize(moon)*min(1.,.55+.45*(1.-bare));
 lit*=1.-smoothstep(.6,1.9,far);
 float hr=length(p-lit*.97);
 col+=vec3(1.,.66,.32)*(exp(-max(hr-.8,0.)*2.4)*.34+exp(-hr*.7)*.12)*bare*mix(1.,.16,hide);
 float ring=smoothstep(.0,.025,far)*(1.-smoothstep(.05,.2,far));
 float dr=length(p-lit*1.0);col+=vec3(1.,.96,.88)*ring*(exp(-dr*15.)*7.+exp(-dr*3.4)*.7+.25*exp(-abs(p.y-lit.y)*42.)*exp(-dr*1.5));
 gl_FragColor=vec4(develop(col),max(hide,clamp(max(disc,corona*eyes),0.,1.)));}
`;
export const star = /* glsl */ `
varying vec2 vUv;uniform vec2 size,at,at2;uniform float time,R,T,R2,T2,core,puff,shellR,flash,shake,dust,second,remnant;
${noise}${warmth}${film}
vec4 sphere(vec2 p,float R,float T,float churn){
 float r=length(p)/R;float cool=smoothstep(9000.,3000.,T);vec3 c=heat(T)*mix(vec3(1.),vec3(1.3,.98,.5),cool);
 if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(p/R,z);
  float a=time*.05;n.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*n.xz;
  float k=mix(9.,3.,smoothstep(.3,.6,R));
  float g=fbm(n*k+vec3(0.,time*.06*churn,0.)),f=fbm(n*k*3.6+g*3.+time*.1*churn);
  float cell=mix(.5+.95*f,.35+1.25*f*(.5+g),cool);
  vec3 s=mix(c,c*vec3(1.,.42,.16),(1.-f)*cool)*cell*(.22+.9*pow(z,.6))*mix(.8,1.15,cool);
  return vec4(s,smoothstep(1.,.985,r));}
 float e=r-1.;float n=fbm(vec3(normalize(p)*2.6,r*.8-time*.05*churn));
 vec3 h=c*mix(vec3(1.),vec3(1.,.72,.5),cool)*(exp(-e*11.)*.5+exp(-e*2.9)*.16*(.3+1.4*n));
 return vec4(h,0.);}
void main(){vec2 p=(vUv*size-.5*size)/min(size.x,size.y);
 vec3 col=vec3(0.);
 vec2 j=shake*vec2(sin(time*61.),cos(time*47.))*.004;
 vec4 a=sphere(p-at+j,R,T,1.+3.*shake);
 col+=a.rgb*(1.-dust);
 if(second>.001){vec4 b=sphere(p-at2,R2,T2,1.);col+=b.rgb*second;}
 vec2 q=p-at;float r=length(q);
 // Corte ilustrativo até o núcleo.
 if(core>.001&&r<R){float x=r/R;float n=fbm(vec3(q*14./R*.3,time*.35));
  vec3 layer=mix(vec3(1.,.62,.24)*.95,vec3(.42,.055,.008),smoothstep(.02,.8,x+(n-.5)*.22));
  float pulse=0.;for(int i=0;i<22;i++){float fi=float(i);float ph=fract(time*.32+fi*.618);
   vec2 c=R*.27*sqrt(fract(fi*.371+floor(time*.32+fi*.618)*.77))*vec2(cos(fi*2.4+floor(time*.32+fi*.618)),sin(fi*2.4+floor(time*.32+fi*.618)));
   float s=length(q-c);float closing=(1.-smoothstep(0.,.45,ph))*.045*R/.3;
   vec2 o=vec2(cos(fi*1.7),sin(fi*1.7))*closing;
   pulse+=ph<.45?exp(-pow(length(q-c-o)/.0068,2.))+exp(-pow(length(q-c+o)/.0068,2.)):0.;
   float x2=max(ph-.45,0.)/.55;pulse+=step(.45,ph)*(1.-x2)*(1.-x2)*exp(-pow(s/(.008+.03*x2),2.))*1.5;}
  col=mix(col,layer*(.5+.5*smoothstep(1.,.2,x))+vec3(1.,.98,.9)*pulse*2.4,core*smoothstep(1.,.97,x));}
 // Camadas expulsas: brilho na borda, onde a casca é atravessada de lado.
 if(puff>.001){float S=shellR;float x=r/S;vec3 d=vec3(q/S,sqrt(max(0.,1.-x*x)));
  float n=fbm(d*4.5+2.),m=fbm(d*11.+n*2.);
  float wob=x*(1.+.13*(n-.5));
  float rim=wob<1.?pow(1.-sqrt(1.-wob*wob),1.15):exp(-(wob-1.)*26.);
  float inner=exp(-pow((x-.55)/.3,2.));
  vec3 gas=vec3(1.,.2,.13)*rim*(.35+1.5*m*m)*1.7+vec3(.07,.72,.75)*inner*(.25+1.1*n*m)*.95;
  vec3 wreck=mix(vec3(1.,.34,.1),vec3(.35,.55,1.),smoothstep(.55,1.,x+.4*(n-.5)))*(rim*1.4+.45*smoothstep(1.05,.2,x))*pow(m*1.72,4.6)*1.3;
  col+=mix(gas*.72,wreck,remnant)*puff;}
 col+=vec3(.85,.92,1.)*dust*(exp(-r*r*26000.)*4.5+exp(-r*95.)*.8+exp(-r*22.)*.09)*(1.-remnant);
 col+=vec3(1.,.95,.86)*flash*(exp(-r*1.6)*2.6+.4);
 gl_FragColor=vec4(develop(col),clamp(a.a*(1.-dust)+core,0.,1.));}
`;
export const lens = /* glsl */ `
varying vec2 vUv;uniform vec2 size,off;uniform float time,mass,unit;
${noise}${film}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
vec3 spiral(vec2 p,float s){p/=s;float r=length(p);if(r>3.2)return vec3(0.);float a=atan(p.y,p.x);
 float w=2.*a-4.2*log(r+.09);float arm=pow(.5+.5*cos(w),2.2);float kn=fbm(vec3(p*7.,1.));
 float d=exp(-r*1.75)*smoothstep(3.1,1.7,r);vec3 blue=vec3(.24,.52,1.)*arm*(.35+1.9*kn*kn)*d*3.1;
 return blue+vec3(1.,.36,.55)*pow(kn,6.)*arm*d*14.+vec3(1.,.74,.42)*exp(-r*r*26.)*1.05+vec3(.3,.42,.7)*d*.24;}
vec3 egg(vec2 p,vec2 c,float s,float q,float t,vec3 k){vec2 d=p-c;d=mat2(cos(t),-sin(t),sin(t),cos(t))*d;d.y/=q;float r=length(d)/s;return k*(exp(-pow(r,.62)*3.6)*2.4);}
void main(){vec2 p=(vUv*size-.5*size)/min(size.x,size.y)/unit;
 float E=.27*mass;float r=max(length(p),1e-4);
 // Lente de halo isotérmico: o desvio tem o mesmo tamanho em qualquer raio.
 vec2 b=p-E*p/r;
 vec3 col=spiral(b-off,.105);
 for(int i=0;i<16;i++){float f=float(i)+3.;vec2 c=vec2(h1(f)-.5,h1(f+31.)-.5)*vec2(2.7,1.9);if(length(c)<.24)c*=2.6;
  vec3 k=mix(vec3(.35,.55,1.),vec3(1.,.55,.3),h1(f+7.));col+=egg(b,c,.007+.015*h1(f+3.),.35+.6*h1(f+5.),h1(f+9.)*6.3,k)*.6;}
 vec3 gold=vec3(1.,.66,.34)*mass;
 col+=egg(p,vec2(0.),.085,.86,.4,gold)*1.1;
 col+=egg(p,vec2(.135,.075),.022,.75,1.2,gold)*.75+egg(p,vec2(-.12,-.09),.026,.8,2.,gold)*.75+egg(p,vec2(-.055,.14),.016,.6,.2,gold)*.7+egg(p,vec2(.06,-.15),.018,.7,2.6,gold)*.7;
 gl_FragColor=vec4(develop(col),1.);}
`;
// Matéria em movimento pela aproximação de Zel’dovich: posição inicial mais crescimento vezes desvio.
export const webVertex = /* glsl */ `
attribute vec3 push;attribute vec2 seed;uniform float grow,dpr,gain,cool,first;varying vec3 vC;
void main(){vec3 x=position+push*grow;vec4 v=modelViewMatrix*vec4(x,1.);
 float dense=clamp(seed.x*grow,0.,1.6);
 vec3 c=mix(vec3(.12,.25,.75),vec3(1.,.66,.34),smoothstep(.62,1.25,dense));
 float near=clamp(9./-v.z,0.,3.2);
 float star=step(.985,seed.y)*first;
 float fade=smoothstep(.15,1.6,-v.z);
 vC=c*gain*(.03+.26*dense*dense*dense)*min(near,1.15)*fade*smoothstep(.6,3.4,-v.z);
 vC+=vec3(.1,.16,.34)*(1.-smoothstep(.25,1.,grow))*.55*fade*gain*min(near,1.2);vC=mix(vC,vC*.75,cool)+vec3(.7,.8,1.)*star*(.25+.9*dense)*min(near,1.6)*fade*gain*.8;
 gl_PointSize=dpr*clamp((1.5+3.6*dense*(1.-star))*near,1.3,11.);gl_Position=projectionMatrix*v;}
`;
export const dotFragment = /* glsl */ `
varying vec3 vC;uniform float fade;
void main(){float r=length(gl_PointCoord*2.-1.);float a=exp(-r*r*3.)*smoothstep(1.,.75,r);vec3 c=vC*a*fade;c=c/(1.+.55*c);gl_FragColor=vec4(pow(c,vec3(1./1.9)),1.);}
`;
export const galaxyVertex = /* glsl */ `
attribute vec3 tint;attribute float big;uniform float dpr,scale;varying vec3 vC;
void main(){vec4 v=modelViewMatrix*vec4(position,1.);float near=clamp(scale/-v.z,0.,5.);
 vC=tint*smoothstep(.02,.3,-v.z);gl_PointSize=dpr*clamp(big*near,1.,7.);gl_Position=projectionMatrix*v;}
`;
export const ancient = /* glsl */ `
varying vec3 vO;varying vec3 vN,vW;uniform sampler2D map;uniform float fade,time;${chart}${noise}
void main(){vec3 o=normalize(vO);float n=texture2D(map,chart(o)).r-.5;float slow=fbm(o*3.+time*.02)-.5;
 float x=n*1.35+slow*.5;
 vec3 c=mix(vec3(.62,.13,.015),vec3(1.,.62,.2),smoothstep(-.5,.45,x))+vec3(.3,.26,.16)*smoothstep(.25,.7,x);
 gl_FragColor=vec4(c*1.02,fade);}
`;
// Luz difusa do disco, com os mesmos braços das estrelas soltas.
export const diskVertex = /* glsl */ `
varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
export const disk = /* glsl */ `
varying vec2 vP;uniform float fade;${noise}
void main(){float r=length(vP),a=atan(vP.y,vP.x);float w=4.*(a-log(1.+9.*r)*2.5);float n=fbm(vec3(vP*9.,2.));
 float arm=pow(.5+.5*cos(w),1.6);float d=exp(-r*3.1)*smoothstep(1.1,.7,r);
 vec3 c=vec3(.2,.32,.66)*d*(.16+1.25*arm*(.3+1.2*n))*.9+vec3(1.,.62,.3)*exp(-r*9.5)*.9;
 c*=mix(1.,.45,smoothstep(.48,.62,n)*smoothstep(.06,.2,r)*(1.-arm*.5));
 c=c/(1.+.5*c);gl_FragColor=vec4(pow(c,vec3(1./1.9))*fade,1.);}
`;
