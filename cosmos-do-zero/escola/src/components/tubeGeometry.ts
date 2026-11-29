import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type Seg = number[];
const EPS = 1e-6;
const juntos = (a: Seg, b: Seg) =>
  Math.abs(a[3] - b[0]) < EPS && Math.abs(a[4] - b[1]) < EPS && Math.abs(a[5] - b[2]) < EPS;
const RADIAL = 8;
const cos = Array.from({length: RADIAL + 1}, (_, j) => -Math.cos(j / RADIAL * Math.PI * 2));
const sin = Array.from({length: RADIAL + 1}, (_, j) => Math.sin(j / RADIAL * Math.PI * 2));

function polilinhas(segmentos: Seg[]) {
  const out: THREE.Vector3[][] = [];
  let atual: THREE.Vector3[] = [];
  let anterior: Seg | null = null;
  for (const s of segmentos) {
    if (anterior && juntos(anterior, s)) atual.push(new THREE.Vector3(s[3], s[4], s[5]));
    else {
      if (atual.length > 1) out.push(atual);
      atual = [new THREE.Vector3(s[0], s[1], s[2]), new THREE.Vector3(s[3], s[4], s[5])];
    }
    anterior = s;
  }
  if (atual.length > 1) out.push(atual);
  return out;
}

function caminhos(segmentos: Seg[]) {
  return polilinhas(segmentos).map((linha) => {
    const fechada = linha.length > 3 && linha[0].distanceTo(linha[linha.length - 1]) < 1e-4;
    const pts = fechada ? linha.slice(0, -1) : linha;
    const curva = pts.length > 2 ? new THREE.CatmullRomCurve3(pts, fechada, 'centripetal') : new THREE.LineCurve3(pts[0], pts[1]);
    const n = pts.length > 2 ? Math.min(480, pts.length * 2) : 1;
    return { curva, n, fechada };
  });
}

function construir(paths: ReturnType<typeof caminhos>, raio: number, cores: string[]) {
  const cor = new THREE.Color();
  const partes = paths.map(({ curva, n, fechada }, k) => {
    const g = new THREE.TubeGeometry(curva, n, raio, RADIAL, fechada);
    cor.set(cores[k % cores.length]);
    const c = new Float32Array(g.getAttribute('position').count * 3);
    for (let i = 0; i < c.length; i += 3) {
      c[i] = cor.r; c[i + 1] = cor.g; c[i + 2] = cor.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  });
  const g = partes.length ? mergeGeometries(partes, false) ?? new THREE.BufferGeometry() : new THREE.BufferGeometry();
  partes.forEach(p => p.dispose());
  return g;
}

/** Canonical Three.js mesh, also the reference for the dynamic path. */
export function geometriaTubos(segmentos: Seg[], raio: number, cores: string[]) {
  return construir(caminhos(segmentos), raio, cores);
}

/** Only recompute the deforming XYZ/normal data when topology and colour stay fixed.
 * Samples and Frenet frame equations match Three.TubeGeometry exactly, including the closed seam. */
export function atualizarTubos(destino: THREE.BufferGeometry, segmentos: Seg[], raio: number, cores: string[]) {
  const paths = caminhos(segmentos);
  const layout = paths.map(p => p.n).join(',') + ':' + cores.join(',');
  if (destino.userData.tubosLayout !== layout) {
    const fonte = construir(paths, raio, cores);
    destino.dispose();
    Object.keys(destino.attributes).forEach(nome => destino.deleteAttribute(nome));
    Object.keys(fonte.attributes).forEach(nome => {
      const att = fonte.getAttribute(nome) as THREE.BufferAttribute;
      if (nome === 'position' || nome === 'normal') att.setUsage(THREE.DynamicDrawUsage);
      destino.setAttribute(nome, att);
    });
    destino.setIndex(fonte.index);
    destino.setDrawRange(0, fonte.index?.count ?? 0);
    destino.userData.tubosLayout = layout;
    fonte.dispose();
    return;
  }
  if (!paths.length) return;
  const positions = destino.getAttribute('position') as THREE.BufferAttribute;
  const normals = destino.getAttribute('normal') as THREE.BufferAttribute;
  const P = new THREE.Vector3(), normal = new THREE.Vector3();
  let offset = 0;
  for (const { curva, n, fechada } of paths) {
    const frames = curva.computeFrenetFrames(n, fechada);
    for (let i = 0; i <= n; i++) {
      const sample = fechada && i === n ? 0 : i;
      curva.getPointAt(sample / n, P);
      const N = frames.normals[sample], B = frames.binormals[sample];
      for (let j = 0; j <= RADIAL; j++, offset++) {
        normal.set(cos[j] * N.x + sin[j] * B.x, cos[j] * N.y + sin[j] * B.y, cos[j] * N.z + sin[j] * B.z).normalize();
        normals.setXYZ(offset, normal.x, normal.y, normal.z);
        positions.setXYZ(offset, P.x + raio * normal.x, P.y + raio * normal.y, P.z + raio * normal.z);
      }
    }
  }
  positions.needsUpdate = true;
  normals.needsUpdate = true;
}
