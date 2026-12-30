// Общий движок: сцена, картинки, звук, частицы, сохранение, экраны
const Core = (() => {
  const W = 390;
  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.random() * a.length | 0];

  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('dulya.' + k)); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('dulya.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const DEFAULT = { skin: 'fire', sleeve: 'shirt', hat: 'none', ring: 'none', face: 'smirk', card: 'night', pose: 'mascot', from: 'от сглаза', to: '' };
  const clean = t => Array.from(String(t)).slice(0, 18).join('').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, '');
  function hero() { // мусор в сохранении не должен ломать игру
    const v = store.get('hero', {}), h = Object.assign({}, DEFAULT), sets = { skin: Art.SKINS, sleeve: Art.SLEEVES, hat: Art.HATS, ring: Art.RINGS, face: Art.FACES, card: Art.CARDS, pose: Art.POSES };
    if (v && typeof v === 'object') { for (const k in sets) if (Object.prototype.hasOwnProperty.call(sets[k], v[k])) h[k] = v[k]; if (typeof v.from === 'string') h.from = v.from; if (typeof v.to === 'string') h.to = clean(v.to); }
    return h;
  }
  const record = k => { const n = Number(store.get('best.' + k, 0)); return isFinite(n) && n > 0 ? Math.round(n) : 0; };

  function image(svg) {
    const i = new Image();
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return i;
  }
  const ready = imgs => Promise.all(imgs.map(i => i.decode ? i.decode().catch(() => {}) : new Promise(r => { i.onload = i.onerror = r; })));

  // --- звук ---
  let ac = null, muted = store.get('muted', false);
  function tone(f, t = .1, type = 'triangle', v = .12, to = f, delay = 0) {
    if (muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), n + t);
      g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t);
      o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t);
    } catch (e) {}
  }
  const sfx = {
    hit: c => { tone(180, .12, 'square', .1, 60); tone(420 + Math.min(c, 16) * 35, .12, 'triangle', .12, 700 + c * 30); },
    perfect: () => { tone(880, .1, 'triangle', .12); tone(1320, .16, 'triangle', .1, 1320, .06); },
    miss: () => tone(160, .16, 'sawtooth', .05, 90),
    hurt: () => tone(220, .35, 'sawtooth', .1, 50),
    good: () => { tone(660, .08); tone(990, .12, 'triangle', .1, 990, .07); },
    pop: () => tone(520, .06, 'triangle', .1, 780),
    fan: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .2, 'triangle', .12, f, i * .1))
  };
  const buzz = ms => { try { if (!muted && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };

  // --- пауза: свернули приложение или нажали «назад» во время игры ---
  let paused = false, run = null;
  const play = o => { run = o; paused = false; };
  function pause() {
    if (!run || !run.live() || paused) return false;
    paused = true;
    panel('<h1>Пауза</h1><button class="btn" id="cont">Продолжить</button><button class="btn alt" id="quit">Выйти в меню</button>');
    $('#cont').onclick = () => { const o = $('#over'); let n = 3; const step = () => { if (!n) { hide(); paused = false; return; } o.innerHTML = '<div class="count">' + n-- + '</div>'; sfx.pop(); setTimeout(step, 550); }; step(); };
    $('#quit').onclick = () => { run.quit(); location.href = 'index.html'; };
    return true;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.addEventListener('click', e => { if (e.target.closest('.back') && pause()) e.preventDefault(); });

  // --- сцена ---
  function stage() {
    const cv = $('#cv'), cx = cv.getContext('2d'), st = { W, H: 700, cx, cv };
    function fit() {
      const b = cv.parentElement.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
      const old = st.H; st.H = W * b.height / b.width; st.k = b.width / W;
      cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d);
      cx.setTransform(cv.width / W, 0, 0, cv.height / st.H, 0, 0);
      st.top = parseFloat(getComputedStyle(cv.parentElement).scrollPaddingTop) / st.k || 0; if (st.onfit) st.onfit(st.H / old);
    }
    st.fit = fit; window.addEventListener('resize', fit); fit();
    st.pos = e => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * st.H }; };
    return st;
  }
  function loop(fn) {
    let last = 0;
    const f = t => { const dt = paused ? 0 : Math.min((t - last) / 1000 || 0, .05); last = t; fn(dt, t / 1000); requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  function draw(cx, img, x, y, w, rot = 0, sx = 1, sy = 1) {
    if (!img.width) return;
    const h = w * img.height / img.width;
    cx.save(); cx.translate(x, y); cx.rotate(rot); cx.scale(sx, sy); cx.drawImage(img, -w / 2, -h / 2, w, h); cx.restore();
  }
  function text(cx, s, x, y, size, fill = '#fff', align = 'center', a = 1) {
    cx.save(); cx.globalAlpha = a; cx.font = `900 ${size}px Unbounded,"Arial Black",sans-serif`; cx.textAlign = align; cx.textBaseline = 'middle';
    cx.lineJoin = 'round'; cx.lineWidth = size * .28; cx.strokeStyle = Art.INK; cx.strokeText(s, x, y); cx.fillStyle = fill; cx.fillText(s, x, y); cx.restore();
  }

  const shades = new Map();
  function shadow(img) { // тень по силуэту предмета
    if (shades.has(img)) return shades.get(img); if (!img.complete || !img.width) return null;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d');
    g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgba(40,8,24,.3)'; g.fillRect(0, 0, c.width, c.height); shades.set(img, c); return c;
  }
  function strip(cx, h) { const g = cx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(22,10,30,.88)'); g.addColorStop(.7, 'rgba(22,10,30,.6)'); g.addColorStop(1, 'rgba(22,10,30,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, h); }

  // --- частицы ---
  class Fx {
    constructor() { this.p = []; this.t = []; this.shake = 0; }
    burst(x, y, cols, n = 16, v = 260) {
      for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), s = rnd(.3, 1) * v; this.p.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, r: rnd(3, 8), c: pick(cols), l: 1, d: rnd(1.4, 2.6), a, star: Math.random() < .4 }); }
      if (this.p.length > 260) this.p.splice(0, this.p.length - 260);
    }
    ring(x, y, c = '#fff') { this.p.push({ x, y, vx: 0, vy: 0, r: 20, c, l: 1, d: 3, ring: 1 }); }
    say(s, x, y, c = '#fff', size = 20) { this.t.push({ s, x: clamp(x, 70, W - 70), y, c, size, l: 1 }); }
    step(dt) {
      this.shake = Math.max(0, this.shake - dt * 30);
      for (const q of this.p) { q.l -= dt * q.d; q.x += q.vx * dt; q.y += q.vy * dt; if (!q.ring) { q.vy += 520 * dt; q.a += dt * 6; } }
      for (const q of this.t) { q.l -= dt * 1.25; q.y -= 46 * dt; }
      this.p = this.p.filter(q => q.l > 0); this.t = this.t.filter(q => q.l > 0);
    }
    draw(cx) {
      for (const q of this.p) {
        cx.save(); cx.globalAlpha = clamp(q.l * 1.4, 0, 1); cx.translate(q.x, q.y);
        if (q.ring) { cx.strokeStyle = q.c; cx.lineWidth = 8 * q.l; cx.beginPath(); cx.arc(0, 0, q.r + (1 - q.l) * 70, 0, 7); cx.stroke(); }
        else { cx.rotate(q.a); cx.fillStyle = q.c; cx.strokeStyle = Art.INK; cx.lineWidth = 2; cx.beginPath();
          if (q.star) for (let i = 0; i < 8; i++) { const r = i % 2 ? q.r * .45 : q.r * 1.3, a = i * Math.PI / 4; cx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } else cx.arc(0, 0, q.r * .8, 0, 7);
          cx.closePath(); cx.stroke(); cx.fill(); }
        cx.restore();
      }
      for (const q of this.t) text(cx, q.s, q.x, q.y, q.size * (1 + Math.max(0, q.l - .8)), q.c, 'center', clamp(q.l * 2, 0, 1));
    }
  }

  // --- накопления и открытие вещей: только за игру, ничего не продаётся ---
  const STAT = { hits: 0, runs: 0, perfect: 0, gold: 0, combo: 0, time: 0, butter: 0, days: 0, last: '' };
  function stats() { const v = store.get('stats', {}), o = Object.assign({}, STAT); if (v && typeof v === 'object') for (const k in STAT) if (typeof v[k] === typeof STAT[k] && (k === 'last' || isFinite(v[k]))) o[k] = v[k]; return o; }
  const LOCKS = {
    'hat.butter': ['butter', 10, 'Собери 10 кусков масла в бонусе'], 'hat.wreath': ['time', 60, 'Продержись минуту'], 'hat.crown': ['combo', 40, 'Серия 40 подряд'], 'hat.nightcap': ['days', 3, 'Играй в 3 разных дня'],
    'ring.band': ['hits', 100, 'Отбей 100 бед'], 'ring.ruby': ['hits', 500, 'Отбей 500 бед'], 'ring.eye': ['perfect', 100, '100 точных ударов'],
    'skin.mint': ['runs', 3, 'Сыграй 3 раза'], 'skin.night': ['time', 120, 'Продержись 2 минуты'], 'skin.gold': ['gold', 10, '10 раз включи золотую дулю'], 'skin.stone': ['days', 7, 'Играй в 7 разных дней'],
    'sleeve.armor': ['time', 90, 'Продержись 90 секунд'], 'card.stitch': ['runs', 5, 'Сыграй 5 раз'], 'card.charm': ['hits', 200, 'Отбей 200 бед']
  };
  const locks = Object.keys(LOCKS), lock = (k, s = stats()) => { const l = LOCKS[k]; return l && s[l[0]] < l[1] ? { text: l[2], have: Math.floor(s[l[0]]), need: l[1] } : null; };
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  function addRun(o) { // возвращает список только что открытых вещей
    const s = stats(), before = Object.keys(LOCKS).filter(k => lock(k, s)), t = String(today());
    s.runs++; s.hits += o.hits; s.perfect += o.perfect; s.gold += o.gold; s.butter += o.butter; s.combo = Math.max(s.combo, o.combo); s.time = Math.max(s.time, o.time);
    if (s.last !== t) { s.last = t; s.days++; } store.set('stats', s); return before.filter(k => !lock(k, s));
  }
  const itemName = k => { const [g, n] = k.split('.'), v = { hat: Art.HATS, ring: Art.RINGS, skin: Art.SKINS, sleeve: Art.SLEEVES, card: Art.CARDS }[g][n]; return ({ hat: 'шапка', ring: 'кольцо', skin: 'цвет', sleeve: 'рукав', card: 'фон' })[g] + ' «' + (v.name || v) + '»'; };
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const DAILY = [
    { id: 'monday', name: 'Вечный понедельник', note: 'Летят одни понедельники', pool: ['monday'], gap: 1.45 },
    { id: 'spam', name: 'Спам-атака', note: 'Всё быстрое и громкое', pool: ['spam'], gap: 1.05 },
    { id: 'envy', name: 'Город завистников', note: 'Все прыгают вбок', pool: ['envy'], gap: 1.1 },
    { id: 'fog', name: 'Туман', note: 'Беду видно только вблизи', pool: ['eye', 'eye', 'spam'], gap: 1.2, fog: true },
    { id: 'one', name: 'Одна жизнь', note: 'Права на ошибку нет', pool: null, gap: 1, lives: 1 }
  ];
  const daily = () => { const d = today(); return Object.assign({ seed: d }, DAILY[Math.floor(rng(d)() * DAILY.length)]); };

  // --- карточка: картинка и отправка ---
  async function cardPng(o) {
    const svg = Art.card(Object.assign({}, o, { hand: await handUrl(o) })), i = image(svg); await i.decode();
    const c = document.createElement('canvas'); c.width = 900; c.height = 1200; const g = c.getContext('2d');
    g.drawImage(i, 0, 0, 900, 1200); await new Promise(f => setTimeout(f, 60)); g.clearRect(0, 0, 900, 1200); g.drawImage(i, 0, 0, 900, 1200); // Safari дорисовывает вложенную картинку со второго раза
    return new Promise(f => c.toBlob(f, 'image/png'));
  }
  const urls = {};
  async function handUrl(o) { if (!o.pose || o.pose === 'mascot' || typeof Hands === 'undefined') return ''; const k = o.pose + o.skin; if (!urls[k]) { await Hands.ready; urls[k] = Hands.make(o.pose, o.skin).toDataURL('image/png'); } return urls[k]; }
  async function save(o, say) { const a = document.createElement('a'); a.href = URL.createObjectURL(await cardPng(o)); a.download = 'dulya-obereg.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('Если файл не появился, нажми на картинку и держи.'); }
  async function share(o, txt, say) {
    try { const f = new File([await cardPng(o)], 'dulya-obereg.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], text: txt }); else { await save(o, say); say('Сохрани картинку долгим нажатием и отправь другу в чат.'); }
    } catch (e) { if (e.name !== 'AbortError') say('Не получилось отправить. Попробуй сохранить картинку.'); }
  }
  async function showPng(o, el) { try { const b = await cardPng(o), i = new Image(); i.alt = 'Карточка-оберег'; i.onload = () => { el.innerHTML = ''; el.append(i); }; i.src = URL.createObjectURL(b); } catch (e) {} }

  // --- Telegram: подключается, только если игра открыта внутри него ---
  try {
    if (/tgWebApp/.test(location.hash)) sessionStorage.setItem('dulya.tg', '1');
    if (sessionStorage.getItem('dulya.tg')) { const c = document.createElement('script'); c.src = 'https://telegram.org/js/telegram-web-app.js'; c.onload = () => { try { const t = window.Telegram.WebApp; t.ready(); t.expand(); if (t.disableVerticalSwipes) t.disableVerticalSwipes(); if (t.setHeaderColor) t.setHeaderColor('#160a1e'); const b = document.querySelector('.back'); if (b) { t.BackButton.show(); t.BackButton.onClick(() => b.click()); } else t.BackButton.hide(); } catch (e) {} }; document.head.append(c); }
  } catch (e) {}

  // --- экраны ---
  function panel(html) { const o = $('#over'); o.innerHTML = `<div class="panel">${html}</div>`; o.hidden = false; o.style.pointerEvents = 'none'; clearTimeout(o.tm); o.tm = setTimeout(() => { o.style.pointerEvents = ''; }, 550); return o; }
  const hide = () => { $('#over').hidden = true; };
  const ICONS = { back: 'M20 6L10 16L20 26', sound: 'M5 12V20H10L17 26V6L10 12ZM22 11Q26 16 22 21', mute: 'M5 12V20H10L17 26V6L10 12ZM22 12L29 20M29 12L22 20', dice: 'M7 7H25V25H7ZM12 12h.1M20 12h.1M16 16h.1M12 20h.1M20 20h.1' };
  const icon = k => `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[k]}"/></svg>`;
  function muteButton() {
    document.querySelectorAll('.back').forEach(a => { a.innerHTML = icon('back'); });
    const b = $('#mute'); if (!b) return;
    const show = () => { b.innerHTML = icon(muted ? 'mute' : 'sound'); b.setAttribute('aria-label', muted ? 'Включить звук' : 'Выключить звук'); };
    b.onclick = () => { muted = !muted; store.set('muted', muted); show(); }; show();
  }
  document.addEventListener('DOMContentLoaded', muteButton);
  document.addEventListener('contextmenu', e => { if (e.target.closest('#game')) e.preventDefault(); });
  function best(key, v) { const b = record(key), n = v > b; if (n) store.set('best.' + key, v); return { best: Math.max(b, v), isNew: n && v > 0 }; }
  return { W, $, clamp, lerp, rnd, pick, store, hero, DEFAULT, image, ready, sfx, buzz, stage, loop, draw, text, Fx, panel, hide, best, record, play, pause, shadow, strip, icon, clean, stats, lock, locks, addRun, itemName, rng, daily, today, cardPng, handUrl, save, share, showPng };
})();
