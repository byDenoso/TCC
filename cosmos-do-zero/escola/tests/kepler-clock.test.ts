import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keplerFrame, outerPeriod, percent } from '../src/lib/kepler-clock.ts';
import { simulate } from '../src/lib/model.ts';

test('the diagram agrees with the solar two-body simulator, independently of its display units', () => {
  const one = simulate('orbitas', [1, 0], 0).metric;
  const two = simulate('orbitas', [2, 0], 0).metric;
  assert.equal(one.unit, two.unit);
  assert.ok(Math.abs(two.value / one.value - outerPeriod) < 1e-12);
  const end = keplerFrame(1);
  assert.equal(end.inner * 360, 360);
  assert.ok(Math.abs(end.outer * 360 - 127.27922061357856) < 1e-10);
  assert.equal(percent(end.outer), '35,4%');
});

test('one shared, reversible clock; invalid progress shows the final frame', () => {
  assert.deepEqual(keplerFrame(-1), { inner: 0, outer: 0 });
  assert.deepEqual(keplerFrame(3), keplerFrame(1));
  assert.deepEqual(keplerFrame(NaN), keplerFrame(1));
  for (let i = 0; i <= 1000; i++) {
    const t = i / 1000;
    const forward = keplerFrame(t);
    assert.equal(forward.inner, t);
    assert.ok(Math.abs(forward.outer - t / Math.sqrt(8)) < 1e-12);
    keplerFrame(1);
    assert.deepEqual(keplerFrame(t), forward);
  }
});
