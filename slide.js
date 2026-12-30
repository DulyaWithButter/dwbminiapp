// «Дуля с маслом». opt.bonus – короткий раунд внутри главного режима, проиграть в нём нельзя
function Slide(st, fx, opt = {}) {
const { W, clamp, lerp, rnd, pick, image, sfx, buzz, draw, text } = Core;
const cx = st.cx, COL = [66, 152, 238, 324];
const I = {}; for (const k of ['butter', 'toast', 'fork', 'knife', 'burner', 'raft']) I[k] = image(Art.items[k]());
const h = Core.hero(); I.fist = image(Art.fist({ ...h, sleeve: 'none' })); I.happy = image(Art.fist({ ...h, face: 'happy' })); I.sleepy = image(Art.fist({ ...h, face: 'sleepy' }));
let G, keys = {};
const PY = () => st.H * .7;
function reset() { G = { on: false, t: 0, d: 0, score: 0, b: 70, x: W / 2, vx: 0, tx: W / 2, inv: 0, fly: 0, things: [], next: 260, trail: [], flash: 0, col: 1, eaten: 0 }; window.S = G; }
reset();
const speed = () => lerp(215, 430, clamp(G.t / 80, 0, 1)) * (G.fly > 0 ? 1.35 : 1);
const size = () => .78 + G.b / 100 * .42;

// Каждый ряд оставляет свободный проход рядом с предыдущим
function row() {
  const y = -140, lvl = G.t, safe = clamp(G.col + pick([-1, 0, 1]), 0, 3); G.col = safe;
  const r = Math.random(), other = [0, 1, 2, 3].filter(i => i !== safe);
  const add = (type, x, o = {}) => G.things.push({ type, x, y, s: rnd(0, 6), ...o });
  if (r < .16 && lvl > 10) { const dir = pick([-1, 1]); add('knife', dir > 0 ? 70 : 320, { vx: dir * rnd(55, 95) }); }
  else if (r < .45) { const n = lvl > 30 ? 2 : 1; for (let i = 0; i < n; i++) add('burner', COL[other.splice(Math.random() * other.length | 0, 1)[0]]); }
  else if (r < .87) { const n = lvl > 18 && Math.random() < .5 ? 2 : 1; for (let i = 0; i < n; i++) add('fork', COL[other.splice(Math.random() * other.length | 0, 1)[0]]); }
  else add('toast', COL[pick(other)]);
  const knife = r < .16 && lvl > 10; // у ножа масло лежит позади, а не под лезвием
  for (let i = 0; i < 2; i++) add('butter', COL[safe] + Math.sin(i) * 10, { y: y - (knife ? 120 : 0) - i * 62 });
  if (r >= .16 && r < .87 && Math.random() < .55) { const e = G.things.filter(q => q.y === y && (q.type === 'fork' || q.type === 'burner'))[0]; if (e) add('butter', clamp(e.x + (e.x < W / 2 ? 62 : -62), 60, W - 60), { big: true, y: y - 6 }); }
  G.next = lerp(330, 285, clamp(lvl / 60, 0, 1));
}
function hurt(e) {
  G.inv = 1.1; G.b -= 25; G.flash = 1; fx.shake = 13; fx.burst(G.x, PY(), ['#ffe272', '#fff3b8', '#eda60d'], 24, 330); fx.say(pick(['Ай!', 'Срезало!', 'Моё масло!']), G.x, PY() - 80, '#ffb3a0', 18); sfx.hurt(); buzz(80); e.done = true;
}
function finish() {
  if (opt.bonus) { G.b = 1; return; }
  G.on = false; G.b = 0; const b = Core.best('g2', Math.round(G.score)), old = G; sfx.hurt();
  setTimeout(() => { if (G !== old) return;
    Core.panel(`<img class="mug" src="${(b.isNew ? I.happy : I.sleepy).src}" alt=""><h1>Масло кончилось</h1><div class="score">${Math.round(old.score)}</div>${b.isNew ? '<span class="new">Новый рекорд!</span>' : `<p>Рекорд: ${b.best}</p>`}<p>Проскользил: ${Math.round(old.d / 40)} м · Собрал масла: ${old.eaten}</p><button class="btn" id="go">Намазать ещё</button><a class="btn alt" href="index.html">В меню</a>`);
    Core.$('#go').onclick = start; }, 700);
}
function start() { reset(); G.on = true; fx.p = []; fx.t = []; if (opt.bonus) { G.t = 14; G.next = 60; } else Core.hide(); sfx.good(); }

function table() {
  const H = st.H, off = G.d % 160;
  cx.fillStyle = '#7a3a1c'; cx.fillRect(-20, -20, W + 40, H + 40);
  for (let y = -160 + off; y < H + 40; y += 80) { cx.fillStyle = Math.round((y - off) / 80) % 2 ? '#8a4522' : '#93501f'; cx.fillRect(-20, y, W + 40, 78); cx.strokeStyle = 'rgba(40,12,10,.35)'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-20, y + 79); cx.lineTo(W + 20, y + 79); cx.moveTo(6, y + 24); cx.quadraticCurveTo(14, y + 40, 4, y + 60); cx.moveTo(W - 8, y + 14); cx.quadraticCurveTo(W - 16, y + 36, W - 5, y + 66); cx.stroke(); }
  // рушник
  cx.fillStyle = 'rgba(20,5,20,.35)'; cx.fillRect(18, -20, W - 30, H + 40); cx.fillStyle = '#fff6e4'; cx.fillRect(22, -20, W - 44, H + 40);
  cx.fillStyle = '#f7e6cb'; for (let y = -40 + off % 40; y < H + 40; y += 40) cx.fillRect(58, y, W - 116, 3);
  cx.fillStyle = '#e2231a'; for (const x of [26, W - 30]) cx.fillRect(x, -20, 4, H + 40); for (const x of [56, W - 58]) cx.fillRect(x, -20, 3, H + 40);
  for (let y = -40 + off % 40; y < H + 40; y += 40) for (const x of [43, W - 43]) { cx.save(); cx.translate(x, y); cx.rotate(.785); cx.fillStyle = '#e2231a'; cx.fillRect(-8, -8, 16, 16); cx.fillStyle = '#fff6e4'; cx.fillRect(-4, -4, 8, 8); cx.fillStyle = Art.INK; cx.fillRect(-2, -2, 4, 4); cx.restore(); }
  for (let y = -320 + G.d % 320; y < H + 160; y += 320) { cx.save(); cx.globalAlpha = .16; cx.translate(W / 2, y); cx.fillStyle = '#e2231a'; for (let i = 0; i < 8; i++) { cx.save(); cx.rotate(i * Math.PI / 4); cx.beginPath(); cx.moveTo(0, -14); cx.lineTo(18, -52); cx.lineTo(0, -88); cx.lineTo(-18, -52); cx.fill(); cx.restore(); } cx.restore(); }
}
function frame(dt, t) {
  const py = PY(), H = st.H;
  if (G.on) {
    G.t += dt; const v = speed(), dy = v * dt; G.d += dy; G.next -= dy; if (G.next <= 0) row();
    if (keys.L) G.tx = clamp(G.x - 95, 50, W - 50); if (keys.R) G.tx = clamp(G.x + 95, 50, W - 50);
    G.vx += ((G.tx - G.x) * 62 - G.vx * 8.2) * dt; G.x += G.vx * dt; if (G.x < 48 || G.x > W - 48) { G.x = clamp(G.x, 48, W - 48); G.vx *= -.35; }
    G.inv = Math.max(0, G.inv - dt); G.fly = Math.max(0, G.fly - dt); const mult = 1 + (G.b / 25 | 0); G.score += dy / 40 * mult;
    if (G.fly <= 0) G.b -= dt * (4.2 + .08 * G.t);
    const r = 30 * size(); G.hot = false;
    for (const e of G.things) {
      e.y += dy; if (e.vx) { e.x += e.vx * dt; if (e.x < 90 || e.x > W - 90) { e.vx *= -1; e.x = clamp(e.x, 90, W - 90); } }
      const dx = Math.abs(e.x - G.x), ddy = Math.abs(e.y - py);
      if (e.done) continue;
      if (e.type === 'butter') { if (G.fly > 0 && ddy < 170) e.x = lerp(e.x, G.x, 1 - Math.exp(-dt * 9)); if (dx < r + 24 && ddy < r + 22) { e.done = e.gone = true; G.eaten++; G.b = Math.min(100, G.b + (e.big ? 12 : 5)); const pt = (e.big ? 20 : 5) * mult; G.score += pt; fx.burst(e.x, e.y, ['#ffe272', '#fff'], 6, 150); fx.say('+' + pt, e.x, e.y - 74, '#fff3b8', e.big ? 21 : 14); sfx.pop(); } }
      else if (e.type === 'toast') { if (G.fly <= 0 && dx < r + 26 && ddy < r + 24) { e.done = true; G.fly = 1.7; fx.say('Полетели!', G.x, py - 190, '#ffd23f', 24); fx.ring(G.x, py, '#ffd23f'); sfx.fan(); } }
      else if (G.fly > 0) continue;
      else if (e.type === 'burner') { if (Math.hypot(dx, ddy) < r + 32) { G.hot = true; G.b -= 30 * dt; fx.shake = Math.max(fx.shake, 3); if (Math.random() < .5) fx.p.push({ x: G.x + rnd(-20, 20), y: py, vx: rnd(-20, 20), vy: -150, r: 7, c: '#fff', l: .8, d: 1.8, a: 0 }); } }
      else if (!G.inv && (e.type === 'fork' ? dx < r + 11 && ddy < r + 62 : dx < r + 66 && ddy < r + 10)) hurt(e);
    }
    G.things = G.things.filter(e => !e.gone && e.y < H + 170);
    G.trail.unshift({ x: G.x, y: py + 34, w: (G.fly > 0 ? 0 : 44) * size() }); for (const q of G.trail) q.y += dy; while (G.trail.length && G.trail[G.trail.length - 1].y > H + 40) G.trail.pop();
    if (G.b <= 0) finish(); if (opt.bonus) { G.left = opt.time - (G.t - 14); if (G.left <= 0) { G.on = false; opt.done(Math.round(G.score), G.eaten); } }
  } else { G.d += dt * 70; G.x = W / 2 + Math.sin(t * 1.2) * 50; G.vx = Math.cos(t * 1.2) * 60; }
  G.flash = Math.max(0, G.flash - dt * 2.5); fx.step(dt);

  cx.save(); if (fx.shake) cx.translate(rnd(-1, 1) * fx.shake, rnd(-1, 1) * fx.shake);
  table();
  if (G.trail.length > 2) { cx.lineCap = 'round'; for (const [col, ex] of [['#d9920c', 7], ['#ffd95c', 0]]) for (let i = 1; i < G.trail.length; i++) { const a = G.trail[i - 1], b = G.trail[i]; if (!a.w || !b.w) continue; cx.strokeStyle = col; cx.lineWidth = b.w + ex; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); } cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 5; cx.beginPath(); for (const q of G.trail) q.w ? cx.lineTo(q.x - 10, q.y) : cx.moveTo(q.x - 10, q.y); cx.stroke(); }
  const wid = { butter: 57, toast: 92, fork: 58, knife: 176, burner: 117 };
  for (const e of G.things) if (e.type === 'burner') { const g = cx.createRadialGradient(e.x, e.y, 20, e.x, e.y, 80); g.addColorStop(0, 'rgba(255,90,20,.7)'); g.addColorStop(1, 'rgba(255,90,20,0)'); cx.fillStyle = g; cx.fillRect(e.x - 80, e.y - 80, 160, 160); draw(cx, I.burner, e.x, e.y, 117); }
  for (const e of G.things) if (e.type !== 'burner') { const w = wid[e.type], b = e.type === 'butter' || e.type === 'toast'; const sh = Core.shadow(I[e.type]); if (sh) draw(cx, sh, e.x + 9, e.y + 11, e.big ? 78 : w, 0, e.vx < 0 ? -1 : 1, 1); if (e.big) { const g = cx.createRadialGradient(e.x, e.y, 8, e.x, e.y, 58); g.addColorStop(0, 'rgba(255,170,20,.9)'); g.addColorStop(1, 'rgba(255,170,20,0)'); cx.fillStyle = g; cx.fillRect(e.x - 58, e.y - 58, 116, 116); } cx.globalAlpha = e.done && !b ? .5 : 1; draw(cx, I[e.type], e.x, e.y + (b ? Math.sin(t * 5 + e.s) * 3 : 0), e.big ? 78 : w, 0, e.vx < 0 ? -1 : 1, 1); cx.globalAlpha = 1; }
  // герой
  const k = size(), up = G.fly > 0 ? Math.sin(clamp(G.fly / 1.7, 0, 1) * Math.PI) : 0, tilt = clamp(G.vx / 900, -.35, .35);
  cx.fillStyle = 'rgba(20,5,20,.3)'; cx.beginPath(); cx.ellipse(G.x + 8, py + 34 + up * 30, 48 * k, 16 * k, 0, 0, 7); cx.fill();
  if (!(G.inv > 0 && Math.sin(t * 40) > .2)) { cx.save(); cx.translate(G.x, py - up * 66); cx.scale(k * (1 + up * .25), k * (1 + up * .25)); cx.rotate(tilt); draw(cx, I.raft, 0, 22, 104); draw(cx, I.fist, 0, -36 + Math.sin(t * 9) * 1.5, 84, -tilt * 1.6); cx.fillStyle = '#ffe272'; cx.strokeStyle = Art.INK; cx.lineWidth = 3.5; cx.beginPath(); cx.moveTo(-34, 16); cx.quadraticCurveTo(-26, 6, -16, 13); cx.quadraticCurveTo(0, 22, 16, 12); cx.quadraticCurveTo(28, 6, 34, 16); cx.stroke(); cx.quadraticCurveTo(34, 34, 0, 34); cx.quadraticCurveTo(-34, 34, -34, 16); cx.fill(); cx.restore(); }
  fx.draw(cx); cx.restore();
  if (G.flash || G.hot) { cx.fillStyle = `rgba(224,37,8,${Math.max(G.flash * .35, G.hot ? .16 : 0)})`; cx.fillRect(0, 0, W, H); }
  // HUD
  if (G.on || G.t) { Core.strip(cx, 120 + st.top); cx.save(); cx.translate(0, st.top); text(cx, opt.bonus ? 'МАСЛЯНЫЙ БОНУС ' + Math.max(0, Math.ceil(G.left ?? opt.time)) : String(Math.round(G.score)), W / 2, 32, opt.bonus ? 17 : 28); cx.fillStyle = Art.INK; cx.beginPath(); cx.roundRect(82, 56, 240, 24, 12); cx.fill(); const low = G.b < 25; cx.fillStyle = low && Math.sin(t * 12) > 0 ? '#ff3b3b' : '#ffd23f'; cx.beginPath(); cx.roundRect(86, 60, Math.max(16, 232 * G.b / 100), 16, 8); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.55)'; cx.beginPath(); cx.roundRect(92, 63, Math.max(4, 220 * G.b / 100), 4, 2); cx.fill(); draw(cx, I.butter, 78, 67, 38); text(cx, '×' + (1 + (G.b / 25 | 0)), 344, 68, 18, '#ffd23f'); cx.restore(); }
}
let pid = null;
const mv = e => { if (G.on) { e.preventDefault(); G.tx = clamp(st.pos(e).x, 50, W - 50); } };
st.cv.addEventListener('pointerdown', e => { try { st.cv.setPointerCapture(e.pointerId); } catch (_) {} if (pid === null || e.pointerType === 'mouse') pid = e.pointerId; if (pid === e.pointerId) mv(e); });
for (const n of ['pointerup', 'pointercancel']) st.cv.addEventListener(n, e => { if (e.pointerId === pid) pid = null; });
st.cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pointerId === pid) mv(e); });
const kd = v => e => { const k = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R' }[e.code]; if (k) { keys[k] = v; if (!v) G.tx = G.x; e.preventDefault(); } };
addEventListener('keydown', e => { if (G.on) kd(true)(e); }); addEventListener('keyup', kd(false));
return { I, start, frame, live: () => G.on, score: () => Math.round(G.score) };
}
