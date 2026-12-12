import assert from 'node:assert/strict';
import test from 'node:test';
import { book } from '../src/journey/book.ts';
import { observations, observed, pauseAt } from '../src/journey/experiments.ts';
import { knobs, tools, start, reading, timeLabel, diameter, lineSet } from '../src/journey/instruments.ts';
import * as p from '../src/journey/physics.ts';

test('Cada previsão exige estados alcançáveis, distintos e independentes da ordem', () => {
  assert.equal(Object.keys(observations).length, book.length);
  for (const { id } of book) {
    const targets = observations[id];
    for (const list of [targets, [...targets].reverse()]) {
      let done: number[] = [];
      for (const [j, s] of list.entries()) {
        const k = knobs(id, s.v);
        assert.equal(k.length, s.v.length, id);
        for (const [i, n] of s.v.entries()) {
          assert(n >= k[i].min && n <= k[i].max, id);
          const tick = (n - k[i].min) / k[i].step;
          assert(Math.abs(tick - Math.round(tick)) < 1e-9, id);
        }
        assert(s.t >= 0 && s.t <= 1);
        assert(!/NaN|undefined|Infinity/.test(reading(id, s.v, s.t).join(' ')), id);
        done = observed(id, done, s);
        assert.equal(done.length, j + 1, id);
        assert.equal(observed(id, done, s), done, 'Mesmo estado repetido em ' + id);
      }
    }
  }
});

test('Do vidro à galáxia, a previsão não se resolve na Terra nem na transição', () => {
  assert.equal(start('endereco'), 0);
  assert.equal(tools.endereco[0].init, 0);
  assert.equal(diameter(3 / 9), 12742000);
  for (const t of [0, 0.05, 3 / 9, 3 / 9 + 0.05, 0.63, 0.66, 6 / 9 - 1e-6, 7 / 9, 1]) {
    assert.deepEqual(observed('endereco', [], { v: [Math.round(t * 9)], t }), []);
  }
  const stop = pauseAt('endereco', [], { t: 0.65, v: [6] }, 0.69);
  assert.equal(stop, 6 / 9);
  assert.deepEqual(observed('endereco', [], { v: [6], t: stop }), [0]);
  assert.equal(timeLabel('endereco', [6], stop), 'Via Láctea');
  assert.equal(diameter(stop) / 9.46e15, 100000);
  assert.deepEqual(observed('lente', [], { v: [0, 0], t: 0.5 }), []);
  assert.deepEqual(observed('orbita', [], { v: [11], t: 1 }), []);
  assert.deepEqual(observed('pulso', [], { v: [1, 0, 0], t: 0.99 }), []);
  assert.deepEqual(observed('vida', [], { v: [20, 1.3], t: 0.5 }), []);
  assert.deepEqual(observed('telescopio', [0], { v: [2, 8], t: 1 }), [0]);
});

test('Genebra, tabela 2, sem rotação, em milhões de anos. Não extrapolar além da grade', () => {
  for (const [m, t] of [
    [1, 8540.32],
    [2, 1008.831],
    [9, 26.261],
    [15, 11.015],
    [25, 6.31],
    [40, 4.439],
  ]) {
    assert(Math.abs(1000 * p.birthAge(m) - t) < 1e-6);
  }
  for (let m = 2; m <= 40; m++) assert(p.birthAge(m) < p.birthAge(m - 1));
  assert.throws(() => p.birthAge(80), RangeError);
});

test('Reprojeção de lente concorda com as duas raízes analíticas em qualquer orientação', () => {
  for (const m of [0.05, 1, 2])
    for (const offset of [-132, -19, 0, 43, 132]) {
      const theta = 133 * Math.sqrt(m);
      for (const angle of [0, 0.6, 2.8]) {
        const x = offset + 7 * Math.cos(angle),
          y = 7 * Math.sin(angle),
          d = Math.hypot(x, y);
        for (const r of p.lensImages(d, theta ** 2)) {
          assert(Math.abs(p.sourceDistanceSq((r * x) / d, (r * y) / d, offset, theta ** 2) - 49) < 1e-8);
        }
      }
      assert(p.sourceDistanceSq(theta, 0, 0, theta ** 2) < 1e-15);
    }
  assert.equal(p.sourceDistanceSq(0, 0, 0, 0), 0);
  assert.equal(p.sourceDistanceSq(0, 0, 0, 1), Infinity);
});

test('O raio da órbita de fótons e a mira crítica são grandezas distintas', () => {
  assert.equal(p.photonOrbit, 1.5);
  assert(Math.abs(p.photonOrbit / p.tick(p.photonOrbit) - p.criticalImpact) < 1e-12);
  for (const b of [2.595, 2.596, 2.597, 2.598, 2.599, 2.6, 2.601]) {
    const path = p.path('raio', b);
    const radius = Math.hypot(...path.at(-1)!);
    assert(b < 2.598076211 ? radius <= 1 : radius >= 11, 'mira ' + b);
  }
});

test('Linhas de Balmer, dupleto do sódio e Doppler longitudinal', () => {
  assert.deepEqual(lineSet, [
    [589, 589.6],
    [410.2, 434, 486.1, 656.3],
  ]);
  assert.equal(reading('cor', [3000], 1)[0], '966 nm');
  assert.equal(reading('cor', [6000], 1)[0], '483 nm');
  assert(Math.abs(p.shift(-0.5, false) - 1 / Math.sqrt(3)) < 1e-12);
  assert.equal(p.shift(0.5, true), 1.5);
});

test('Núcleos, transparência, temperatura da radiação e escala acústica', () => {
  assert.equal(p.freeHydrogen + 4 * p.helium, 64);
  assert.equal((4 * p.helium) / p.nucleons, 0.25);
  assert(p.opacity(0.2, 100) > p.opacity(0.8, 100));
  assert(p.opacity(0.3, 100) > p.opacity(0.3, 50));
  const wave = p.photon(0),
    twice = p.photon(Math.log(2) / Math.log(1090));
  assert(Math.abs(twice.wave / wave.wave - 2) < 1e-12);
  for (const t of [0, 0.1, 0.33, 0.65, 1]) {
    const f = p.photon(t);
    assert(Math.abs(f.temp * f.wave - wave.temp * wave.wave) < 1e-9);
  }
  assert.equal(p.photon(1).temp, 2.7255);
  assert(Math.abs(p.photon(1).wave - 1155.4) < 1e-8);
  assert(p.echoScale(0.3) < p.echoScale(0.5));
  assert.equal(p.echoScale(0.55), p.echoScale(0.99));
  const solar = p.atEvent(4);
  assert(solar >= 243 * 86400 && solar < 273 * 86400);
});

test('Médias exibidas, desvio de calibração e incerteza da média', () => {
  for (let n = 1; n <= 100; n++) {
    const a = p.sample(1, n, 0),
      b = p.sample(1, n, 3);
    const mean = b.values.reduce((total, x) => total + x / n, 0);
    assert(Math.abs(mean - b.mean!) < 1e-10);
    assert(Math.abs(b.mean! - a.mean! - 3) < 1e-10);
    assert.equal(b.error, 5 / Math.sqrt(n));
  }
  assert.equal(p.sample(0, 0, 0).mean, null);
  assert.equal(p.sample(1, 0, 0).error, null);
  assert.deepEqual(p.shoes, { h: 73.04, sigma: 1.04 });
  assert.deepEqual(p.planck, { h: 67.4, sigma: 0.5 });
  assert(Math.abs(1.08 * p.hLocal(8) - 73.04) < 1e-10);
  assert.equal(p.hLocal(0), 73.04);
});

test('O encontro próximo desloca mais partículas que o distante nestas duas configurações', () => {
  const counts = [0.2, 1.7].map((offset) => {
    const tracks = p.encounter(offset);
    assert.equal(p.displaced(tracks, offset, 0), 0);
    return p.displaced(tracks, offset, 240);
  });
  assert(counts[0] > counts[1]);
});

test('Trânsito rasante e central comparados com integração da área em tiras', () => {
  for (const r of [0.02, 0.1, 0.2, 0.25])
    for (const b of [0, 0.9, 1, 1.1, 1.3]) {
      let area = 0;
      const dx = (2 * r) / 20000;
      for (let i = 0; i < 20000; i++) {
        const x = (i + 0.5) * dx - r,
          h = Math.sqrt(r * r - x * x),
          y = Math.sqrt(1 - x * x);
        area += Math.max(0, Math.min(h + b, y) - Math.max(b - h, -y)) * dx;
      }
      assert(Math.abs(p.occultation(r, b, 0) - area / Math.PI) < 2e-8);
    }
});

test('Crescimento no fundo prescrito contra integração independente por ponto médio', () => {
  for (const [matter, g, rate, dark, seed] of [
    [1, 1, 0.8, 1, 1],
    [0.1, 0.2, 1.6, 2, 1],
    [1.6, 1.6, 0.4, 0, 2],
    [1, 0, 1, 0, 1],
  ]) {
    // d(a² δ')/dt = 12 G M δ/a, with the model's dimensionless normalisation.
    const a = (u: number) => (1 + rate * u) * Math.exp(0.3 * dark * u * u);
    const h = 1 / 10000;
    let delta = seed / 100,
      q = 0;
    for (let i = 0; i < 10000; i++) {
      const x = a(i * h),
        mid = a((i + 0.5) * h);
      const y = delta + ((h / 2) * q) / x ** 2,
        half = q + (h * 6 * g * matter * delta) / x;
      delta += (h * half) / mid ** 2;
      q += (h * 12 * g * matter * y) / mid;
    }
    assert(Math.abs(p.growth([matter, g, rate, dark, seed], 1).d / delta - 1) < 5e-6);
  }
});
