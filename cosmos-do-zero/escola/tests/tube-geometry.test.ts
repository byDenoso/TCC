import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { geometriaTubos, atualizarTubos } from '../src/components/tubeGeometry.ts';
import { simulate } from '../src/lib/model.ts';

function assertSameMesh(a: THREE.BufferGeometry, b: THREE.BufferGeometry) {
  assert.deepEqual(a.index?.array, b.index?.array);
  for (const name of Object.keys(b.attributes)) {
    assert.deepEqual(a.getAttribute(name).array, b.getAttribute(name).array, name);
  }
}
const colors = ['#8fd0c6', '#e9d6a8', '#83b7dd'];

test('deformação dinâmica usa a geometria canônica e conserva índice/UV/cor', () => {
  const g = new THREE.BufferGeometry();
  atualizarTubos(g, simulate('ondas', [1, 30], 0).segments, .012, colors);
  const p = g.getAttribute('position'), normal = g.getAttribute('normal'), uv = g.getAttribute('uv'), color = g.getAttribute('color'), index = g.index;
  for (const [w, phase, t] of [[1, 30, .3], [.5, 180, 1], [2, 0, 2.3], [1.2, 90, 1.2]]) {
    const s = simulate('ondas', [w, phase], t).segments;
    const ref = geometriaTubos(s, .012, colors);
    atualizarTubos(g, s, .012, colors);
    assertSameMesh(g, ref);
    assert.equal(g.getAttribute('position'), p);
    assert.equal(g.getAttribute('normal'), normal);
    assert.equal(g.getAttribute('uv'), uv);
    assert.equal(g.getAttribute('color'), color);
    assert.equal(g.index, index);
    assert.equal((uv as THREE.BufferAttribute).version, 0);
    assert.equal((color as THREE.BufferAttribute).version, 0);
    assert.equal(index?.version, 0);
    ref.dispose();
  }
  g.dispose();
});

test('costura de círculo fechado, mudanças de topologia e estado vazio', () => {
  const circle = (r: number) => {
    const s: number[][] = []; for (let i = 0; i < 16; i++) {
      const a = i/16*Math.PI*2, b = (i+1)/16*Math.PI*2;
      s.push([r*Math.cos(a), 0, r*Math.sin(a), r*Math.cos(b), 0, r*Math.sin(b)]);
    } return s;
  };
  const g = new THREE.BufferGeometry();
  const cases = [circle(1), circle(.8), [[0,0,0,1,1,1]], [], [[0,1,0,1,2,1]], circle(1)];
  for (const s of cases) {
    atualizarTubos(g, s, .03, colors);
    const ref = geometriaTubos(s, .03, colors);
    assertSameMesh(g, ref);
    ref.dispose();
  }
  g.dispose();
});
