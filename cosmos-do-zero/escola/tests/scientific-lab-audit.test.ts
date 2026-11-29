import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labs, simulate, threeBodyDiagnostics } from '../src/lib/model.ts';
import { isDiscreteLessonGraph } from '../src/lib/school.ts';

// Independent SI constants and direct textbook relations. These checks also cover
// interior parameter combinations, not just saved presets and endpoint smoke tests.
const GMs = 1.3271244e20, GMe = 3.986004e14, c = 299792458, AU = 149597870700;
const pc = AU * 648000 / Math.PI, year = 365.25 * 86400, Gyr = 1e9 * year;
const q = 1.602176634e-19, mp = 1.67262192595e-27, h = 6.62607015e-34, kB = 1.380649e-23;
const rsPerSolar = 2 * GMs / c ** 2 / 1000;
const grid = (id: string) => {
  const [a,b] = labs.find(l => l.id === id)!.parameters;
  return [a.min,(a.min+a.max)/2,a.max].flatMap(x => [b.min,(b.min+b.max)/2,b.max].map(y => [x,y]));
};
const close = (a: number, b: number, abs = 1e-9, rel = 1e-9) =>
  assert.ok(Math.abs(a-b) <= abs + rel*Math.abs(b), `${a} != ${b}`);
function bisect(f: (x:number)=>number, lo:number, hi:number) {
  for(let i=0;i<60;i++){const mid=(lo+hi)/2;if(f(mid)>0)hi=mid;else lo=mid;}
  return (lo+hi)/2;
}
function integrate(f:(x:number)=>number, end:number, n=256) {
  const d=end/n;let sum=f(0)+f(end);
  for(let i=1;i<n;i++)sum+=(i%2===0?2:4)*f(i*d);
  return sum*d/3;
}

test('scientific audit: orbital period and every graph sample satisfy the Kepler equation', () => {
  for(const [a,e] of grid('orbitas')){
    const s=simulate('orbitas',[a,e],0);
    const P=2*Math.PI*Math.sqrt((a*AU)**3/GMs)/86400;
    close(s.metric.value,P);
    for(const [t,r] of s.points){
      const E=bisect(x=>x-e*Math.sin(x)-2*Math.PI*t/P,0,2*Math.PI);
      close(r,a*(1-e*Math.cos(E)),1e-8);
    }
  }
});
test('scientific audit: inverse square gravity, all graph points and selected radius', () => {
  for(const [m,r] of grid('gravitacao')){
    const s=simulate('gravitacao',[m,r]);
    const g=(u:number)=>GMe*m/(6371000*u)**2;
    close(s.metric.value,g(r));
    s.points.forEach(([x,y])=>close(y,g(x)));
  }
});

// Independent fourth-order Runge-Kutta, compared to the production velocity-Verlet scheme.
function rk4Closest(mass:number, outer:number) {
  const gm=GMs*year**2/AU**3, j=1.2668653e17/GMs;
  const m=[1,j,mass*j], angle=.85, u=Math.sqrt(gm*(1+j)), v=Math.sqrt(gm*(1+mass*j)/outer);
  let x=[0,0,0,0,1,0,0,u,outer*Math.cos(angle),outer*Math.sin(angle),-v*Math.sin(angle),v*Math.cos(angle)];
  for(let k=0;k<4;k++){
    const center=m.reduce((a,M,i)=>a+M*x[4*i+k],0)/m.reduce((a,b)=>a+b,0);
    for(let i=0;i<3;i++)x[4*i+k]-=center;
  }
  const deriv=(z:number[])=>{
    const dz=Array(12).fill(0) as number[];
    for(let i=0;i<3;i++){
      dz[4*i]=z[4*i+2];dz[4*i+1]=z[4*i+3];
      for(let j=0;j<3;j++)if(i!==j){
        const dx=z[4*j]-z[4*i],dy=z[4*j+1]-z[4*i+1],r=Math.hypot(dx,dy);
        dz[4*i+2]+=gm*m[j]*dx/r**3;dz[4*i+3]+=gm*m[j]*dy/r**3;
      }
    }
    return dz;
  };
  const dt=1/4096, shift=(z:number[],d:number[],scale:number)=>z.map((a,i)=>a+scale*d[i]);
  let min=Infinity;
  for(let s=0;s<=3*4096;s++){
    min=Math.min(min,Math.hypot(x[4]-x[8],x[5]-x[9]));
    if(s===3*4096)break;
    const a=deriv(x),b=deriv(shift(x,a,dt/2)),d=deriv(shift(x,b,dt/2)),e=deriv(shift(x,d,dt));
    x=x.map((z,i)=>z+dt*(a[i]+2*b[i]+2*d[i]+e[i])/6);
  }
  return min;
}
test('scientific audit: N-body conservation at all 580 slider combinations and RK4 convergence at four configurations', () => {
  let maxEnergy=0;
  for(let m=1;m<=20;m++)for(let i=0;i<=28;i++){
    const r=1.8+.05*i, d=threeBodyDiagnostics(m,r);
    maxEnergy=Math.max(maxEnergy,d.energyError);
    assert.ok(d.barycentreDrift<1e-12 && d.momentumDrift<1e-12);
  }
  assert.ok(maxEnergy<1e-7);
  let maxDistanceError = 0;
  for(const [m,r] of [[1,3.2],[5,2.2],[18,1.8],[20,1.8]]) {
    const actual = simulate('n-corpos',[m,r]).metric.value, reference = rk4Closest(m,r);
    maxDistanceError = Math.max(maxDistanceError, Math.abs(actual-reference));
    close(actual,reference,3e-5,0);
  }
  console.info('N-body audit:', JSON.stringify({grid:580, maxSampledRelativeEnergyDrift:maxEnergy, rk4Configurations:4, maxDistanceErrorAU:maxDistanceError}));
});
test('scientific audit: wave sum, amplitude and exact destructive cancellation', () => {
  for(const [lambda,phase] of grid('ondas'))for(const time of [0,.37,8.2]){
    const s=simulate('ondas',[lambda,phase],time),phi=phase*Math.PI/180;
    close(s.metric.value,.3*Math.abs(Math.cos(phi/2)));
    for(const [x,y] of s.points){
      const angle=2*Math.PI*(x-time)/lambda;
      close(y,.15*Math.sin(angle)+.15*Math.sin(angle+phi),1e-14,0);
      if(phase===180) assert.equal(y,0);
    }
    if(phase===180)assert.equal(s.metric.value,0);
  }
});
test('scientific audit: charged particle Larmor radius and axial acceleration at every graph point', () => {
  for(const [E,B] of grid('campos')){
    const s=simulate('campos',[E,B]), r=mp*1e5/(q*B*1e-3);
    close(s.metric.value,r);
    for(const [us,d] of s.points){
      const t=us*1e-6, chord=2*r*Math.sin(q*B*1e-3*t/(2*mp)), axial=q*E*t*t/(2*mp);
      close(d,Math.hypot(chord,axial));
    }
  }
});
test('scientific audit: proper time satisfies invariant interval through the entire curve', () => {
  for(const [beta,T] of grid('relatividade')){
    const s=simulate('relatividade',[beta,T]);
    close(s.metric.value**2,T*T*(1-beta*beta));
    for(const [t,tau] of s.points)close(tau*tau,t*t*(1-beta*beta));
  }
});
test('scientific audit: spatial Schwarzschild radial distance versus independent quadrature', () => {
  for(const [m,u] of grid('curvatura')){
    const rs=rsPerSolar*m,s=simulate('curvatura',[m,u]);
    const L=(r:number)=>rs*integrate(s=>2*Math.sqrt(1+s*s),Math.sqrt(Math.max(0,r/rs-1)));
    close(s.metric.value,L(u*rs),2e-6,1e-8);
    s.points.forEach(([r,y])=>close(y,L(r),2e-6,1e-8));
  }
});
test('scientific audit: point-lens image separation from lens equation and Einstein angle', () => {
  const mas=180/Math.PI*3600*1000;
  for(const [m,b] of grid('lentes')){
    const s=simulate('lentes',[m,b]), e2=4*GMs*m/c**2*(1/(4000*pc)-1/(8000*pc))*mas**2;
    close(s.metric.value,Math.sqrt(b*b+4*e2));
    s.points.forEach(([beta,y])=>close(y,Math.sqrt(beta*beta+4*e2)));
  }
});
test('scientific audit: Schwarzschild frequency ratio, radial null coordinate and horizon scaling', () => {
  for(const [m,u] of grid('buracos-negros')){
    const s=simulate('buracos-negros',[m,u],1.7),rs=m*rsPerSolar;
    close(1/(1+s.metric.value),Math.sqrt(1-1/u));
    s.points.forEach(([r,z])=>close(1/(1+z),Math.sqrt(1-rs/r)));
    const r=s.dots[1][0]/s.dots[0][0]*u;
    close(r-u+Math.log((r-1)/(u-1)),1.7,1e-6);
  }
});
test('scientific audit: Hubble recession law and low-z estimator', () => {
  for(const [H,D] of grid('expansao')){
    const s=simulate('expansao',[H,D]);
    close(s.metric.value,H*D);
    close(s.secondaryMetric!.value,H*D/(c/1000));
    s.points.forEach(([x,v])=>close(v,H*x));
  }
});
test('scientific audit: Zel’dovich plane mode Jacobian and maximum overdensity', () => {
  for(const [A,a] of grid('estruturas')){
    const s=simulate('estruturas',[A,a]), K=2*Math.PI/40, g=A*a;
    close(s.metric.value,100*g/(1-g));
    s.points.forEach(([x,y],i)=>{
      const q=-20+40*i/(s.points.length-1);
      close(x,q-g*Math.sin(K*q)/K);
      close(1+y,1/(1-g*Math.cos(K*q)));
    });
  }
});
test('scientific audit: circular speeds from Plummer enclosed mass and halo potential', () => {
  for(const [M,vHalo] of grid('rotacao')){
    const s=simulate('rotacao',[M,vHalo]);
    const v=(r:number)=>{
      if(r===0)return 0;
      const mass=M*1e10*r**3/(r*r+4)**1.5;
      return Math.sqrt(GMs*mass/(r*1000*pc)/1e6+vHalo*vHalo*r*r/(r*r+25));
    };
    close(s.metric.value,v(15));
    s.points.forEach(([r,y])=>close(y,v(r)));
  }
});
test('scientific audit: Friedmann age and a(t) versus numerical quadrature', () => {
  for(const [H,Om] of grid('fator-de-escala')){
    const s=simulate('fator-de-escala',[H,Om]), hTime=pc*1000/H/Gyr;
    const age=(a:number)=>hTime*integrate(x=>2*x*x/Math.sqrt(Om+(1-Om)*x**6),Math.sqrt(a),512);
    close(s.metric.value,age(1),2e-7,0);
    s.points.forEach(([t,a])=>close(t,age(a),2e-7,0));
  }
});
test('scientific audit: wCDM continuity and acceleration from density and pressure', () => {
  for(const [w,Od] of grid('energia-escura')){
    const s=simulate('energia-escura',[w,Od]);
    close(s.metric.value,((1-Od)+Od*(1+3*w))/2);
    s.points.forEach(([z,d])=>close(d,Od*Math.exp(3*(1+w)*Math.log1p(z))));
  }
});
test('scientific audit: blackbody Planck radiance and peak via stationary derivative', () => {
  const root=bisect(x=>x-3*(1-Math.exp(-x)),2,4);
  for(const [T0,z] of grid('cmb')){
    const T=T0*(1+z), s=simulate('cmb',[T0,z]), peak=root*kB*T/h/1e9;
    close(s.metric.value,peak,1e-6);
    s.points.forEach(([f,b])=>{
      const nu=f*1e9;
      const expected=nu===0?0:2*h*nu**3/c**2/(Math.exp(h*nu/kB/T)-1)*1e20;
      close(b,expected,1e-7,1e-9);
    });
  }
});
test('integer-valued lesson graphs have a discrete presentation contract', () => {
  for(const slug of ['precisao-e-desvio','contabilidade-de-carga-dos-quarks','ondas-confinadas-e-niveis-quanticos','escalas-angulares-no-ceu']) {
    assert.equal(isDiscreteLessonGraph(slug),true);
  }
  assert.equal(isDiscreteLessonGraph('temperatura-da-luz-fossil'),false);
});
