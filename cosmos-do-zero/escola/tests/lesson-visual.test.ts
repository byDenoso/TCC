import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import type { Lesson } from '../src/lib/school.ts';
import { labs, simulate } from '../src/lib/model.ts';
import { lessonVisual, lessonVisualPresets, visualScene } from '../src/lib/lessonVisual.ts';

import { isThermoVisual, thermoFrame } from '../src/lib/thermoVisual.ts';

const lessons: Lesson[] = readdirSync('content').filter((file) => file.endsWith('.mdx')).map((file) =>
  JSON.parse(readFileSync('content/' + file, 'utf8').replace(/\r/g, '').split('\n---\n')[0].slice(3))
);

test('Cada uma das 82 aulas tem uma decisão explícita de visualização, sem alterar sua bancada complementar', () => {
  assert.equal(lessons.length, 82);
  assert.deepEqual(Object.keys(lessonVisual).sort(), lessons.map((lesson) => lesson.slug).sort());
  const modes = { lab: 0, graph: 0, thermo: 0 };
  for (const lesson of lessons) {
    const labId = visualScene(lesson.slug);
    if (labId && isThermoVisual(labId)) {
      modes.thermo++;
      const scene = thermoFrame(labId, 0);
      assert.equal(scene.dots.length, 64);
      assert(scene.segments.length > 0);
    } else if (labId) {
      modes.lab++;
      const lab = labs.find((item) => item.id === labId);
      assert(lab, lesson.slug);
      const values = lessonVisualPresets[lesson.slug]
        ? lab.presets.find((p) => p.name === lessonVisualPresets[lesson.slug])?.values
        : lab.parameters.map((p) => p.initial);
      assert(values, 'preset inválido: ' + lesson.slug);
      const scene = simulate(labId, values, 0);
      assert(scene.dots.length > 0 || scene.segments.length > 0, lesson.slug);
      assert([...scene.dots.flat(), ...scene.segments.flat()].every(Number.isFinite), lesson.slug);
      assert(scene.caption.length > 0, lesson.slug);
    } else {
      modes.graph++;
      assert(lesson.graph.xLabel && lesson.graph.yLabel && lesson.graph.caption, lesson.slug);
      assert(lesson.graph.points.length >= 3 && lesson.graph.points.flat().every(Number.isFinite), lesson.slug);
    }
    assert(labs.some((lab) => lab.id === lesson.lab), lesson.slug);
  }
  assert.deepEqual(modes, { lab: 25, graph: 55, thermo: 2 });
  assert.throws(() => visualScene('nova-aula-sem-curadoria'), /sem visualização curada/);
});

test('Cenas cosmológicas ou orbitais deixam de substituir fenômenos diferentes', () => {
  for (const slug of [
    'reta-de-calibracao', 'ondas-confinadas-e-niveis-quanticos',
    'entropia-fotons-e-neutrinos', 'horizonte-sonoro-do-arrasto',
    'historia-de-uma-equacao-de-estado', 'velocidade-peculiar-na-escala-local',
    'diferencas-com-covariancia', 'o-espectro-continuo-do-decaimento-beta',
    'um-disco-galactico-em-aneis',
  ]) assert.equal(visualScene(slug), null, slug);
  assert.equal(visualScene('pressao-volume-temperatura'), 'termo-gas');
  assert.equal(visualScene('balanco-de-calor-e-trabalho'), 'termo-pistao');
  assert.equal(visualScene('o-relogio-e-o-redshift-gravitacional'), 'buracos-negros');
  assert.equal(visualScene('distancia-que-acompanha-o-fluxo'), 'fator-de-escala');
  assert.equal(visualScene('temperatura-da-luz-fossil'), 'cmb');
  const model = labs.find((lab) => lab.id === visualScene('solucao-potencia-do-fator-de-escala'))!;
  const matter = model.presets.find((p) => p.name === lessonVisualPresets['solucao-potencia-do-fator-de-escala'])!;
  assert.equal(matter.values[1], 1, 'a ∝ t²ᐟ³ exige Ωm = 1');
});


test('Termodinâmica: moléculas confinadas a volumes iguais e comparações de pressão/temperatura coerentes', () => {
  const initial = thermoFrame('termo-gas', 0);
  const near = thermoFrame('termo-gas', 0.0001);
  const speeds = (start: number) => initial.dots.slice(start, start + 32).reduce((sum, dot, i) =>
    sum + dot.reduce((v, x, k) => v + ((near.dots[start + i][k] - x) / 0.0001) ** 2, 0), 0);
  assert(Math.abs(speeds(32) / speeds(0) - 450 / 300) < 1e-6);
  for (const t of [0, 0.5, 2, 20, 100]) {
    const frame = thermoFrame('termo-gas', t);
    assert(frame.dots.every(([x, y, z], i) => Math.abs(x - (i < 32 ? -1 : 1)) < 0.66 && Math.abs(y) < 0.66 && Math.abs(z) < 0.66));
  }
  const piston = thermoFrame('termo-pistao', 2);
  assert.deepEqual(piston, thermoFrame('termo-pistao', 0), 'dois estados, não uma integração inventada');
  assert(piston.dots.slice(0, 32).every((d) => d[1] < -0.08));
  assert(piston.dots.slice(32).every((d) => d[1] < 0.67));
  assert(Math.max(...piston.dots.slice(32).map((d) => d[1])) > Math.max(...piston.dots.slice(0, 32).map((d) => d[1])));
});
