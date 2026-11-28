import { step, solarSystem, energy, momentum, circularSpeed, merge, body, period } from './src/sim.js';
const $ = (id) => document.getElementById(id), cv = $('view'), ctx = cv.getContext('2d');
const COL = ['#f2b134', '#d9663b', '#4f9fb8', '#9a7bc8', '#6fa36a', '#c0506b', '#d9b99b'];
let bodies, trails, paused = false, scale = 7, n = 0;
function reset() { bodies = solarSystem().map((b, i) => ({ ...b, c: COL[i % COL.length] })); trails = bodies.map(() => []); paused = false; $('play').textContent = 'Pause'; }
function tick(k) {
  for (let i = 0; i < k; i++) bodies = merge(step(bodies, 0.02)).map((b, j) => ({ ...b, c: b.c ?? COL[j % COL.length] }));
  while (trails.length < bodies.length) trails.push([]);
  bodies.forEach((b, i) => { const t = trails[i]; t.push([b.x, b.y]); if (t.length > 260) t.shift(); });
}
const pos = (x, y) => [380 + x * scale, 280 + y * scale];
function draw() {
  ctx.clearRect(0, 0, 760, 560); const css = getComputedStyle(document.body);
  ctx.strokeStyle = css.getPropertyValue('--line'); ctx.lineWidth = 1;
  [8, 14, 22, 34].forEach((r) => { ctx.beginPath(); ctx.arc(380, 280, r * scale, 0, 7); ctx.stroke(); });
  if ($('trails').checked) bodies.forEach((b, i) => { ctx.strokeStyle = b.c; ctx.globalAlpha = .55; ctx.beginPath(); (trails[i] || []).forEach(([x, y], k) => { const [px, py] = pos(x, y); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke(); ctx.globalAlpha = 1; });
  bodies.forEach((b) => { const [px, py] = pos(b.x, b.y); ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(px, py, b.m > 500 ? 13 : 3 + Math.cbrt(b.m) * 1.6, 0, 7); ctx.fill(); });
  $('list').innerHTML = bodies.map((b) => `<div class="row"><span><i class="dot" style="background:${b.c}"></i>${b.name || 'Rock'}</span><span>${Math.hypot(b.x, b.y).toFixed(1)}</span></div>`).join('');
  const p = momentum(bodies);
  $('sys').innerHTML = `<div class="row"><span>energy</span><span>${energy(bodies).toFixed(2)}</span></div><div class="row"><span>momentum</span><span>${Math.hypot(...p).toFixed(3)}</span></div><div class="row"><span>year at r=8</span><span>${period(1000, 8).toFixed(1)}</span></div>`;
}
function frame() { if (!paused) { tick(+$('speed').value); draw(); } requestAnimationFrame(frame); }
cv.onclick = (e) => { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) * 760 / r.width - 380) / scale, y = ((e.clientY - r.top) * 560 / r.height - 280) / scale, d = Math.hypot(x, y) || 1; bodies.push({ ...body(x, y, -y / d * circularSpeed(1000, d), x / d * circularSpeed(1000, d), 0.3, 'Rock ' + ++n), c: COL[(n + 2) % COL.length] }); };
$('play').onclick = () => { paused = !paused; $('play').textContent = paused ? 'Play' : 'Pause'; };
$('reset').onclick = reset; $('trails').onchange = draw;
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; draw(); };
reset(); draw(); frame(); window.__ready = true;
window.__demo = () => { paused = true; reset(); paused = true; for (let i = 0; i < 700; i++) tick(1); draw(); };
