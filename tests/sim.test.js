import test from 'node:test';
import assert from 'node:assert/strict';
import { body, accel, step, momentum, energy, centerOfMass, circularSpeed, merge, solarSystem, period } from '../src/sim.js';

const close = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t, `${a} vs ${b}`);
test('two equal bodies pull toward each other', () => { const a = accel([body(-1, 0, 0, 0, 1), body(1, 0, 0, 0, 1)]); assert.ok(a[0][0] > 0 && a[1][0] < 0); close(a[0][0], -a[1][0]); });
test('single body feels nothing', () => assert.deepEqual(accel([body(0, 0, 0, 0, 5)]), [[0, 0]]));
test('circular speed formula', () => close(circularSpeed(1000, 10), 10));
test('circular orbit keeps its radius', () => {
  let bs = [body(0, 0, 0, 0, 1000), body(10, 0, 0, circularSpeed(1000, 10), 0.001)];
  for (let i = 0; i < 2000; i++) bs = step(bs, 0.005);
  close(Math.hypot(bs[1].x - bs[0].x, bs[1].y - bs[0].y), 10, 0.05);
});
test('momentum is conserved', () => { let bs = solarSystem(); const p0 = momentum(bs); for (let i = 0; i < 500; i++) bs = step(bs, 0.01); const p1 = momentum(bs); close(p1[0], p0[0], 1e-6); close(p1[1], p0[1], 1e-6); });
test('energy drift stays tiny', () => { let bs = solarSystem(); const e0 = energy(bs); for (let i = 0; i < 1000; i++) bs = step(bs, 0.01); assert.ok(Math.abs((energy(bs) - e0) / e0) < 1e-3); });
test('period matches Kepler', () => close(period(1000, 10), 2 * Math.PI));
test('period grows with radius to the 1.5', () => close(period(1000, 40) / period(1000, 10), 8, 1e-9));
test('center of mass', () => { const c = centerOfMass([body(0, 0, 0, 0, 1), body(4, 0, 0, 0, 3)]); close(c[0], 3); close(c[1], 0); });
test('merge conserves mass and momentum', () => {
  const m = merge([body(0, 0, 1, 0, 1), body(0.01, 0, -1, 0, 3), body(5, 5, 0, 0, 2)]);
  assert.equal(m.length, 2); close(m[0].m, 4); close(m[0].vx, -0.5);
});
test('far bodies do not merge', () => assert.equal(merge([body(0, 0, 0, 0, 1), body(3, 0, 0, 0, 1)]).length, 2));
test('step does not mutate input', () => { const bs = solarSystem(); const s = JSON.stringify(bs); step(bs, 0.1); assert.equal(JSON.stringify(bs), s); });
