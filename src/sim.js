export const G = 1;
export const body = (x, y, vx, vy, m, name = '') => ({ x, y, vx, vy, m, name });
export function accel(bodies, eps = 0.01) {
  return bodies.map((a, i) => {
    let ax = 0, ay = 0;
    bodies.forEach((b, j) => {
      if (i === j) return;
      const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + eps, inv = G * b.m / (d2 * Math.sqrt(d2));
      ax += dx * inv; ay += dy * inv;
    });
    return [ax, ay];
  });
}
export function step(bodies, dt) {
  const a0 = accel(bodies);
  const half = bodies.map((b, i) => ({ ...b, x: b.x + b.vx * dt + 0.5 * a0[i][0] * dt * dt, y: b.y + b.vy * dt + 0.5 * a0[i][1] * dt * dt }));
  const a1 = accel(half);
  return half.map((b, i) => ({ ...b, vx: bodies[i].vx + 0.5 * (a0[i][0] + a1[i][0]) * dt, vy: bodies[i].vy + 0.5 * (a0[i][1] + a1[i][1]) * dt }));
}
export const momentum = (bs) => bs.reduce((p, b) => [p[0] + b.m * b.vx, p[1] + b.m * b.vy], [0, 0]);
export function energy(bs) {
  let e = 0;
  bs.forEach((a, i) => { e += 0.5 * a.m * (a.vx ** 2 + a.vy ** 2); for (let j = i + 1; j < bs.length; j++) e -= G * a.m * bs[j].m / Math.hypot(a.x - bs[j].x, a.y - bs[j].y); });
  return e;
}
export function centerOfMass(bs) { const M = bs.reduce((s, b) => s + b.m, 0); return [bs.reduce((s, b) => s + b.m * b.x, 0) / M, bs.reduce((s, b) => s + b.m * b.y, 0) / M]; }
export function circularSpeed(M, r) { return Math.sqrt(G * M / r); }
export function merge(bodies, radius = 0.05) {
  const out = []; const used = new Set();
  bodies.forEach((a, i) => {
    if (used.has(i)) return; let m = a, k = i;
    bodies.forEach((b, j) => { if (j <= i || used.has(j)) return; if (Math.hypot(m.x - b.x, m.y - b.y) < radius) { used.add(j); const M = m.m + b.m; m = { x: (m.x * m.m + b.x * b.m) / M, y: (m.y * m.m + b.y * b.m) / M, vx: (m.vx * m.m + b.vx * b.m) / M, vy: (m.vy * m.m + b.vy * b.m) / M, m: M, name: m.m >= b.m ? m.name : b.name }; } });
    out.push(m);
  });
  return out;
}
export function solarSystem() {
  const sun = body(0, 0, 0, 0, 1000, 'Sun');
  const p = (r, m, n) => body(r, 0, 0, circularSpeed(1000, r), m, n);
  return [sun, p(8, 1, 'Ember'), p(14, 3, 'Haven'), p(22, 0.5, 'Pale'), p(34, 8, 'Gale')];
}
export function period(M, r) { return 2 * Math.PI * Math.sqrt(r ** 3 / (G * M)); }
