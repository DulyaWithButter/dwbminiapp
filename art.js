// Общая графика DULYA: всё рисуется кодом (SVG), без внешних картинок.
const Art = (() => {
  let uid = 0;
  const INK = '#160a1e';
  const SKINS = {
    fire:  { name: 'Огонь',   hi: '#ffd93b', mid: '#ff7d14', lo: '#e02508', nail: '#ffe9a8' },
    gold:  { name: 'Золото',  hi: '#fff3b0', mid: '#ffc21a', lo: '#c97a00', nail: '#fffbe0' },
    mint:  { name: 'Мята',    hi: '#d6ffe9', mid: '#35d39a', lo: '#0b7f6b', nail: '#efffF7' },
    berry: { name: 'Ягода',   hi: '#ffc4e6', mid: '#f0438f', lo: '#8f1466', nail: '#ffe6f4' },
    night: { name: 'Ночь',    hi: '#c3b5ff', mid: '#6a4be8', lo: '#2d1a8c', nail: '#e9e4ff' },
    stone: { name: 'Камень',  hi: '#eef1f4', mid: '#a4adb8', lo: '#59616e', nail: '#ffffff' }
  };
  const SLEEVES = { shirt: 'Вышиванка', sweater: 'Свитер', suit: 'Пиджак', armor: 'Латы', none: 'Без рукава' };
  const HATS = { none: 'Ничего', butter: 'Масло', crown: 'Корона', wreath: 'Венок', nightcap: 'Колпак' };
  const RINGS = { none: 'Ничего', ruby: 'Рубин', eye: 'Глаз', band: 'Кольца' };
  const FACES = { none: 'Без лица', smirk: 'Ухмылка', angry: 'Грозная', happy: 'Добрая', sleepy: 'Сонная' };

  const svg = (vb, body, defs = '') => {
    const [, , w, h] = vb.split(' ');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}"><defs>${defs}</defs>${body}</svg>`;
  };
  const S = (w = 8) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  function sleeve(kind) {
    if (kind === 'none') return `<path d="M78 222 L76 288 H172 L170 222Z" fill="url(#FLOW)" ${S()}/>`;
    if (kind === 'sweater') return `<path d="M58 246 Q122 262 188 246 L194 292 H52Z" fill="#2f6fd6" ${S()}/>
      <rect x="54" y="226" width="138" height="34" rx="15" fill="#4c8df0" ${S()}/>
      ${[76, 98, 122, 146, 170].map(x => `<path d="M${x} 233v20" stroke="#2456ad" stroke-width="5" stroke-linecap="round"/>`).join('')}`;
    if (kind === 'suit') return `<path d="M52 250 L58 292 H188 L194 250 Q122 266 52 250Z" fill="#2b2440" ${S()}/>
      <rect x="62" y="226" width="122" height="28" rx="8" fill="#fffaf0" ${S()}/>
      <circle cx="166" cy="240" r="6" fill="#ffc21a" ${S(4)}/><circle cx="168" cy="275" r="5" fill="#ffc21a"/>`;
    if (kind === 'armor') return `<path d="M56 250 L50 292 H196 L190 250Z" fill="#8791a3" ${S()}/>
      <path d="M50 228 Q122 212 196 228 L188 260 Q122 246 58 260Z" fill="#cfd6e2" ${S()}/>
      ${[74, 122, 172].map((x, i) => `<circle cx="${x}" cy="${i === 1 ? 234 : 242}" r="5" fill="#ffc21a" ${S(3)}/>`).join('')}`;
    const cross = x => `<path d="M${x} 236l8 8-8 8-8-8z" fill="#e2231a"/><path d="M${x + 14} 240l4 4-4 4-4-4z" fill="${INK}"/>`;
    return `<path d="M60 250 Q122 264 186 250 L192 292 H54Z" fill="#fff" ${S()}/>
      <rect x="54" y="226" width="138" height="36" rx="12" fill="#fff8ea" ${S()}/>
      ${[72, 100, 128, 156].map(cross).join('')}<path d="M64 232.500H182M64 255.500H182" stroke="#e2231a" stroke-width="3" stroke-dasharray="6 5"/>`;
  }
  function hat(kind) {
    if (kind === 'butter') return `<path d="M58 40 C52 62 66 74 72 58 C80 50 88 58 92 48 H150 C152 74 170 72 168 46Z" fill="#ffd23f" ${S(7)}/>
      <path d="M62 8 L84 -10 H178 L164 12 V46 H62Z" fill="#ffdf62" ${S(7)}/><path d="M62 8H164L178 -10H84Z" fill="#fff2ad" ${S(6)}/><path d="M164 12L178 -8V28L164 46Z" fill="#e9a90f" ${S(6)}/><path d="M74 22v12" stroke="#fff8d0" stroke-width="7" stroke-linecap="round"/>`;
    if (kind === 'crown') return `<path d="M66 50 L58 -8 L92 18 L122 -26 L150 18 L186 -8 L178 50 Q122 38 66 50Z" fill="#ffc21a" ${S(7)}/>
      <path d="M70 34Q122 24 174 34" stroke="#c97a00" stroke-width="6" fill="none"/><circle cx="122" cy="16" r="9" fill="#e2231a" ${S(4)}/><circle cx="58" cy="-10" r="7" fill="#fff3b0" ${S(4)}/><circle cx="186" cy="-10" r="7" fill="#fff3b0" ${S(4)}/><circle cx="122" cy="-30" r="8" fill="#fff3b0" ${S(4)}/>`;
    if (kind === 'wreath') {
      const fl = (x, y, c, r = 13) => [0, 72, 144, 216, 288].map(a => { const t = a * Math.PI / 180; return `<circle cx="${(x + Math.cos(t) * r * .8).toFixed(1)}" cy="${(y + Math.sin(t) * r * .8).toFixed(1)}" r="${r * .62}" fill="${c}" ${S(3)}/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="${r * .5}" fill="#ffc21a" ${S(3)}/>`;
      return `<path d="M42 56Q122 6 206 62" fill="none" ${S(20)}/><path d="M42 56Q122 6 206 62" fill="none" stroke="#2f9e4f" stroke-width="10" stroke-linecap="round"/>
        ${fl(56, 46, '#fff')}${fl(88, 30, '#e2231a', 17)}${fl(124, 24, '#4c8df0', 15)}${fl(160, 32, '#ffd23f', 17)}${fl(192, 48, '#fff')}`;
    }
    if (kind === 'nightcap') return `<path d="M62 44 C70 -20 150 -44 214 14 C190 4 176 16 178 48Z" fill="#6a4be8" ${S(7)}/><path d="M96 2L120 40M136 -10L156 38" stroke="#c3b5ff" stroke-width="9" stroke-linecap="round"/>
      <rect x="54" y="34" width="134" height="24" rx="12" fill="#fff" ${S(6)}/><circle cx="216" cy="22" r="13" fill="#fff" ${S(6)}/>`;
    return '';
  }
  function ring(kind) {
    const band = (x, y) => `<rect x="${x}" y="${y}" width="15" height="48" rx="6" fill="#ffe27a" ${S(5)}/>`;
    if (kind === 'band') return band(96, 156) + band(122, 156);
    if (kind === 'ruby') return band(112, 156) + `<path d="M119 160l19 20-19 22-19-22z" fill="#ff2b57" ${S(5)}/><path d="M112 177l6-7" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    if (kind === 'eye') return band(112, 156) + `<circle cx="119" cy="180" r="18" fill="#1c5fe0" ${S(5)}/><circle cx="119" cy="180" r="10.5" fill="#fff"/><circle cx="121" cy="180" r="5" fill="${INK}"/>`;
    return '';
  }
  // Большой палец работает носом, глаза по бокам: дуля смотрит вполоборота
  function face(kind) {
    if (kind === 'none') return '';
    const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="17" fill="#fff" ${S(5)}/><circle cx="${x + 4}" cy="${y + 2}" r="7.5" fill="${INK}"/><circle cx="${x + 1.5}" cy="${y - 2}" r="2.8" fill="#fff"/>`;
    const eyes = eye(82, 76) + eye(121, 68);
    if (kind === 'sleepy') return `<path d="M66 78q15 13 30 0M106 70q15 13 30 0" fill="none" ${S(7)}/><ellipse cx="136" cy="141" rx="9" ry="10" fill="#7a1022" ${S(5)}/>`;
    if (kind === 'happy') return `${eyes}<path d="M96 131Q130 141 166 129Q160 157 130 157Q102 157 96 131Z" fill="#7a1022" ${S(6)}/><path d="M114 151q15-10 31-1-15 9-31 1z" fill="#ff6d7f"/>`;
    if (kind === 'angry') return `${eyes}<path d="M62 52L98 62M142 42L110 56" ${S(10)}/><path d="M102 149Q132 131 162 146" fill="none" ${S(7)}/>`;
    return `${eyes}<path d="M64 56Q80 46 94 53M107 44Q122 32 138 43" fill="none" ${S(8)}/><path d="M98 139Q134 157 164 134" fill="none" ${S(7)}/><path d="M159 129q9 2 9 9" fill="none" ${S(6)}/>`;
  }

  function fistParts(o = {}) {
    const c = SKINS[o.skin] || SKINS.fire, n = 'f' + (++uid);
    const defs = `<linearGradient id="${n}a" x1="0" y1="0" x2=".7" y2="1"><stop offset=".1" stop-color="${c.hi}"/><stop offset=".55" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.lo}"/></linearGradient>
      <linearGradient id="${n}b" x1="0" y1="0" x2="1" y2=".6"><stop offset=".08" stop-color="${c.hi}"/><stop offset=".45" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.lo}"/></linearGradient>`;
    const A = `url(#${n}a)`, B = `url(#${n}b)`;
    const finger = (x, y, w, h, rx) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${B}" ${S()}/>
      <path d="M${x + 22} ${y + 12}H${x + w * .45}" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/>
      <path d="M${x + w * .36} ${y + h - 10}H${x + w - 22}" stroke="${c.lo}" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/>`;
    const hatT = { wreath: 'translate(2 -20) scale(.84 .9)', none: '' }[o.hat] ?? 'translate(-16 -21)';
    // Поза «вполоборота»: пальцы стопкой, большой торчит вбок между указательным и средним
    const body = `
      <g transform="translate(-4 8)">${sleeve(o.sleeve || 'shirt').replace('url(#FLOW)', B)}</g>
      <path d="M70 44C26 52 18 96 22 150C26 204 52 236 104 238C150 238 174 224 176 200L170 60Z" fill="${B}" ${S()}/>
      ${finger(62, 194, 112, 40, 19)}${finger(50, 158, 130, 44, 21)}${ring(o.ring)}
      <g transform="rotate(-10 150 96)">
        <path d="M80 66H190C234 66 234 124 190 124H80Z" fill="${A}" ${S()}/>
        <path d="M150 77H176" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/>
        <path d="M194 76H201C221 76 221 106 201 106H194C179 106 179 76 194 76Z" fill="${c.nail}" stroke="${c.lo}" stroke-width="4"/>
        <path d="M170 86q-6 9 0 20" fill="none" stroke="${c.lo}" stroke-width="5" stroke-linecap="round"/>
      </g>
      ${finger(42, 116, 144, 48, 23)}
      <path d="M56 42C82 18 142 20 162 38C178 54 170 76 148 78C130 80 122 82 116 96C108 122 88 130 66 124C32 116 32 62 56 42Z" fill="${B}" ${S()}/>
      <path d="M54 72Q58 54 74 46" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/>
      ${face(o.face || 'none')}
      <g transform="${hatT}">${hat(o.hat || 'none')}</g>`;
    return { defs, body };
  }
  const VB = '0 -66 240 372';
  const fist = o => { const p = fistParts(o); return svg(VB, p.body, p.defs); };

  // --- Беды ---
  const T = '-10 -10 180 180';
  const threats = {
    eye: () => svg(T, `<path d="M44 78C20 44 8 50 2 34C0 74 6 104 40 104ZM116 78C140 44 152 50 158 34C160 74 154 104 120 104Z" fill="#7a37d6" ${S(6)}/>
      <path d="M14 60q14 8 24 24M146 60q-14 8-24 24" fill="none" stroke="#c79bff" stroke-width="5" stroke-linecap="round"/>
      <circle cx="80" cy="84" r="46" fill="url(#e)" ${S(7)}/>
      <path d="M42 96q12-4 14 6M116 104q-10-10-16 0M58 120q2-10 10-8" fill="none" stroke="#ff4d6d" stroke-width="4" stroke-linecap="round"/>
      <circle cx="80" cy="90" r="24" fill="url(#i)" ${S(5)}/><ellipse cx="80" cy="90" rx="7" ry="17" fill="${INK}"/><circle cx="72" cy="80" r="6" fill="#fff"/>
      <path d="M34 78C40 26 120 26 126 78Q80 48 34 78Z" fill="#9b55f2" ${S(7)}/><path d="M52 56Q66 42 84 42" fill="none" stroke="#e0c4ff" stroke-width="6" stroke-linecap="round"/>`,
      `<radialGradient id="e"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#dcc6ff"/></radialGradient><radialGradient id="i"><stop offset="0" stop-color="#ffe14d"/><stop offset="1" stop-color="#f0438f"/></radialGradient>`),
    envy: () => svg(T, `<path d="M20 132C6 70 34 22 80 22C126 22 154 70 140 132C136 152 122 146 118 132C112 154 94 154 88 136C82 156 64 154 60 136C52 154 28 154 20 132Z" fill="url(#g)" ${S(7)}/>
      <path d="M38 66Q46 42 68 36" fill="none" stroke="#f1ffb8" stroke-width="8" stroke-linecap="round"/>
      <path d="M36 74L72 82Q66 100 48 96Q36 90 36 74ZM124 74L88 82Q94 100 112 96Q124 90 124 74Z" fill="#fff" ${S(5)}/><circle cx="60" cy="86" r="6" fill="${INK}"/><circle cx="104" cy="86" r="6" fill="${INK}"/>
      <path d="M46 108Q80 124 116 106Q110 134 80 134Q52 134 46 108Z" fill="#33114a" ${S(5)}/><path d="M56 113l7 10 7-7 8 9 8-9 8 7 8-11" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="124" cy="46" r="7" fill="#d9ff66" ${S(4)}/>`,
      `<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f24b"/><stop offset="1" stop-color="#2f9e4f"/></linearGradient>`),
    monday: () => svg(T, `<path d="M20 96L4 78M140 96L156 78" ${S(9)}/><circle cx="5" cy="76" r="7" fill="#fff" ${S(5)}/><circle cx="155" cy="76" r="7" fill="#fff" ${S(5)}/>
      <rect x="22" y="26" width="116" height="118" rx="16" fill="#fff8ea" ${S(7)}/><path d="M22 62V42Q22 26 38 26H122Q138 26 138 42V62Z" fill="#ff3b3b" ${S(7)}/>
      <path d="M50 38V14M110 38V14" ${S(15)}/><path d="M50 36V16M110 36V16" stroke="#cfd6e2" stroke-width="6" stroke-linecap="round"/>
      <path d="M66 54V38H78V54M88 38V54M100 38V54M88 46H100" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M36 74L70 86M124 74L90 86" ${S(8)}/><circle cx="56" cy="94" r="10" fill="#ffd23f" ${S(5)}/><circle cx="104" cy="94" r="10" fill="#ffd23f" ${S(5)}/><circle cx="58" cy="95" r="4" fill="${INK}"/><circle cx="102" cy="95" r="4" fill="${INK}"/>
      <path d="M44 114H116V126Q80 140 44 126Z" fill="#7a1022" ${S(5)}/><path d="M50 116l8 10 9-10 9 10 9-10 9 10 9-10" fill="#fff" stroke="#fff" stroke-width="2"/>`),
    spam: () => svg(T, `<path d="M26 62L118 22V130L26 98Z" fill="url(#m)" ${S(7)}/><path d="M40 100L52 142H74L66 108Z" fill="#8f1466" ${S(6)}/><rect x="10" y="58" width="24" height="44" rx="10" fill="#ffd23f" ${S(6)}/>
      <ellipse cx="118" cy="76" rx="18" ry="54" fill="#7a1022" ${S(7)}/><path d="M108 40l14 10-12 8 14 10-13 9 13 9-14 9 12 9" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
      <path d="M46 60L70 64M100 50L80 62" ${S(7)}/><circle cx="62" cy="76" r="10" fill="#fff" ${S(5)}/><circle cx="88" cy="72" r="10" fill="#fff" ${S(5)}/><circle cx="65" cy="77" r="4" fill="${INK}"/><circle cx="91" cy="73" r="4" fill="${INK}"/>
      <path d="M144 40l10-8M148 76h11M144 112l10 8" ${S(7)}/>`,
      `<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fc6"/><stop offset="1" stop-color="#e0317f"/></linearGradient>`)
  };
  const items = {
    heart: () => svg(T, `<path d="M80 142C20 100 10 74 18 50C28 20 66 22 80 50C94 22 132 20 142 50C150 74 140 100 80 142Z" fill="url(#h)" ${S(8)}/><path d="M36 66Q34 46 52 42" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M58 80q8-10 16 0M88 80q8-10 16 0M66 96q14 14 30 0" fill="none" ${S(6)}/>`,
      `<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7d9d"/><stop offset="1" stop-color="#e8214f"/></linearGradient>`),
    butter: () => svg(T, `<path d="M16 66L46 40H146L122 68V124H16Z" fill="#ffdf62" ${S(8)}/><path d="M16 66H122L146 40H46Z" fill="#fff3b8" ${S(7)}/><path d="M122 68L146 42V98L122 124Z" fill="#eda60d" ${S(7)}/><path d="M42 88q7-10 14 0M82 88q7-10 14 0M56 102q12 11 26 0" fill="none" ${S(6)}/><path d="M28 80v14" stroke="#fffbe0" stroke-width="7" stroke-linecap="round"/>`),
    toast: () => svg(T, `<path d="M26 66C2 50 22 16 52 20H108C138 16 158 50 134 66V134Q134 144 124 144H36Q26 144 26 134Z" fill="#c9742a" ${S(8)}/><path d="M42 62C26 50 38 34 56 36H104C122 34 134 50 118 62V120Q118 128 110 128H50Q42 128 42 120Z" fill="#ffd9a0"/><path d="M80 52L98 82H86V112H74V82H62Z" fill="#ff7a1a" ${S(5)}/>`),
    fork: () => svg('0 -2 100 268', `<path d="M22 12V70Q22 96 42 100L38 236Q38 250 50 250Q62 250 62 236L58 100Q78 96 78 70V12" fill="none" ${S(22)}/><path d="M50 12V96" ${S(22)}/><path d="M22 12V70Q22 92 50 92Q78 92 78 70V12M50 12V92" fill="none" stroke="#cfd6e2" stroke-width="10" stroke-linecap="round"/><path d="M50 92V238" stroke="#cfd6e2" stroke-width="16" stroke-linecap="round"/><path d="M46 110V230" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
    knife: () => svg('0 0 260 90', `<path d="M10 60C40 14 110 10 162 22V64H20Q8 66 10 60Z" fill="#dfe5ee" ${S(8)}/><path d="M34 46C62 28 110 24 146 30" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><rect x="160" y="16" width="90" height="52" rx="18" fill="#a34a1c" ${S(8)}/><circle cx="184" cy="42" r="6" fill="#ffd23f" ${S(3)}/><circle cx="222" cy="42" r="6" fill="#ffd23f" ${S(3)}/>`),
    burner: () => svg(T, `<circle cx="80" cy="80" r="74" fill="#2b2440" ${S(6)}/><circle cx="80" cy="80" r="62" fill="url(#b)"/><g fill="none" stroke="#ffd23f" stroke-width="7"><circle cx="80" cy="80" r="52" stroke="#ff5a1f"/><circle cx="80" cy="80" r="35" stroke="#ff8a1f"/><circle cx="80" cy="80" r="18"/></g>`,
      `<radialGradient id="b"><stop offset="0" stop-color="#ffb02e"/><stop offset="1" stop-color="#c2200a"/></radialGradient>`),
    raft: () => svg('0 0 200 170', `<path d="M14 54Q14 30 38 30H162Q186 30 186 54V118C186 150 168 138 160 148C146 168 130 146 112 154C90 164 76 146 58 152C40 160 14 150 14 118Z" fill="#eda60d" ${S(8)}/><path d="M14 50Q14 14 44 14H156Q186 14 186 50V92Q186 124 156 124H44Q14 124 14 92Z" fill="#ffe272" ${S(8)}/><path d="M34 52Q34 34 54 34H92" fill="none" stroke="#fffbe0" stroke-width="10" stroke-linecap="round"/>`)
  };
  const hut = () => svg('0 0 300 220', `<ellipse cx="150" cy="206" rx="142" ry="14" fill="#0c0616" opacity=".45"/>
    <rect x="200" y="22" width="30" height="56" fill="#b5482a" ${S(7)}/><rect x="194" y="14" width="42" height="16" rx="5" fill="#d9633c" ${S(6)}/>
    <path d="M50 104H250V202H50Z" fill="url(#w)" ${S(7)}/><path d="M50 184H250V202H50Z" fill="#3d7bd9" ${S(5)}/>
    <path d="M150 12C108 34 60 74 18 112Q36 130 60 116Q80 132 104 116Q126 132 150 116Q174 132 196 116Q220 132 240 116Q264 130 282 112C240 74 192 34 150 12Z" fill="url(#r)" ${S(7)}/>
    <path d="M150 30L142 104M116 48L88 106M184 48L212 106M86 76L52 108M214 76L248 108" stroke="#9c5a10" stroke-width="5" stroke-linecap="round"/>
    <rect x="130" y="136" width="42" height="66" rx="6" fill="#a34a1c" ${S(6)}/><circle cx="162" cy="170" r="4" fill="#ffd23f"/>
    ${[72, 192].map(x => `<rect x="${x}" y="138" width="38" height="34" rx="4" fill="#ffe27a" ${S(6)}/><path d="M${x + 19} 138v34M${x} 155h38" stroke="${INK}" stroke-width="4"/>`).join('')}`,
    `<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e4d3ff"/></linearGradient><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset="1" stop-color="#d98a1e"/></linearGradient>`);
  const sunflower = () => svg('0 -14 100 234', `<path d="M50 80Q58 150 48 218" fill="none" ${S(16)}/><path d="M50 80Q58 150 48 218" fill="none" stroke="#2f9e4f" stroke-width="8"/><path d="M52 150Q84 128 92 152Q72 172 52 160Z" fill="#45bd66" ${S(5)}/>
    ${Array.from({ length: 12 }, (_, i) => `<ellipse cx="50" cy="18" rx="9" ry="17" fill="#ffc21a" ${S(4)} transform="rotate(${i * 30} 50 48)"/>`).join('')}<circle cx="50" cy="48" r="20" fill="#7a3a12" ${S(5)}/><circle cx="44" cy="42" r="5" fill="#b5651d"/>`);

  // --- Логотипы: буквы нарисованы линиями, шрифт не нужен ---
  const LETTERS = { D: ['M0 0V64H16C62 64 62 0 16 0Z', 50], U: ['M0 0V38C0 74 48 74 48 38V0', 48], L: ['M0 0V64H38', 38], Y: ['M0 0L25 32L50 0M25 32V64', 50], A: ['M0 64L27 0L54 64M11 44H43', 54] };
  function word(x, y, k = 1, fill = '#ffd23f') {
    let cx = 0; const ds = [];
    for (const ch of 'DULYA') { const [d, w] = LETTERS[ch]; ds.push(`<path transform="translate(${cx} 0)" d="${d}"/>`); cx += w + ({ D: 37, U: 37, L: 20, Y: 20 }[ch] || 32); }
    const g = (col, w, dy = 0) => `<g transform="translate(0 ${dy})" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${ds.join('')}</g>`;
    return { w: (cx - 32) * k, s: `<g transform="translate(${x} ${y}) scale(${k})">${g(INK, 36, 8)}${g(INK, 36)}${g('#d92b0b', 20, 7)}${g(fill, 20)}</g>` };
  }
  const wordmark = () => { const w = word(24, 24, 1); return svg(`0 0 ${Math.ceil(w.w + 48)} 120`, w.s); };
  const place = (o, x, y, k, rot = 0) => { const p = fistParts(o); return { d: p.defs, s: `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k}) translate(-128 -142)">${p.body}</g>` }; };
  const rays = (n, r, c, op = 1) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, b = a + Math.PI / n; return `<path d="M256 256L${(256 + r * Math.cos(a)).toFixed(1)} ${(256 + r * Math.sin(a)).toFixed(1)}L${(256 + r * Math.cos(b)).toFixed(1)} ${(256 + r * Math.sin(b)).toFixed(1)}Z" fill="${c}" opacity="${op}"/>`; }).join('');
  const logos = {
    maskot: { name: 'Маскот', note: 'Аватарка и иконка игры. Моя рекомендация', make() { const f = place({ face: 'smirk', hat: 'butter' }, 252, 312, 1.62, 3); return svg('0 0 512 512', `<clipPath id="mc"><rect width="512" height="512" rx="116"/></clipPath><g clip-path="url(#mc)"><rect width="512" height="512" fill="#3a1466"/>${rays(9, 420, '#6a2aa8')}${f.s}</g>`, f.d); } },
    znak: { name: 'Знак', note: 'Простой и чёткий: мелкие размеры, печать', make() { const f = place({ sleeve: 'none' }, 256, 286, 1.62); return svg('0 0 512 512', `<circle cx="256" cy="256" r="250" fill="${INK}"/><circle cx="256" cy="256" r="236" fill="#ffc21a"/><clipPath id="zc"><circle cx="256" cy="256" r="214"/></clipPath><circle cx="256" cy="256" r="214" fill="url(#zg)"/><g clip-path="url(#zc)">${f.s}</g><circle cx="256" cy="256" r="214" fill="none" ${S(9)}/>`, f.d + `<radialGradient id="zg"><stop offset="0" stop-color="#8b43d6"/><stop offset="1" stop-color="#3a1466"/></radialGradient>`); } },
    moneta: { name: 'Монета', note: 'Значок самого токена', make() { const f = place({ sleeve: 'none' }, 256, 296, 1.36); return svg('0 0 512 512', `<circle cx="256" cy="262" r="240" fill="#b56a00" ${S(12)}/><circle cx="256" cy="250" r="238" fill="url(#cg)" ${S(12)}/><circle cx="256" cy="250" r="194" fill="#3a1466" ${S(9)}/><clipPath id="nc"><circle cx="256" cy="250" r="190"/></clipPath><g clip-path="url(#nc)">${rays(9, 200, '#59218f')}${f.s}</g><path d="M78 100C130 22 382 22 434 100C442 140 402 146 392 112C376 84 336 92 330 116C322 150 284 146 280 112C272 84 226 82 216 104C204 126 176 122 166 102C152 88 134 98 128 122C118 156 74 146 78 100Z" fill="#ffe272" ${S(10)}/><path d="M124 80Q176 48 240 46" fill="none" stroke="#fffbe0" stroke-width="13" stroke-linecap="round"/>`, f.d + `<linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffc21a"/><stop offset="1" stop-color="#e08a00"/></linearGradient>`); } },
    nadpis: { name: 'Надпись', note: 'Шапка сайта и баннеры', make() { const f = place({ face: 'smirk' }, 134, 150, .92, -4); const w = word(276, 104, 1.3); return svg('0 0 760 300', f.s + w.s, f.d); } },
    obereg: { name: 'Оберег', note: 'Стикер или предмет в игре', make() { const f = place({ sleeve: 'none' }, 256, 336, 1.16); return svg('0 0 512 512', `<path d="M256 62C120 160 44 230 44 312A212 194 0 0 0 468 312C468 230 392 160 256 62Z" fill="#123fae" ${S(14)}/><path d="M256 98C146 184 74 244 74 312A182 166 0 0 0 438 312C438 244 366 184 256 98Z" fill="#2f7cf6"/><clipPath id="oc"><circle cx="256" cy="316" r="156"/></clipPath><circle cx="256" cy="316" r="156" fill="#fff"/><circle cx="256" cy="316" r="134" fill="#7cc7ff"/><g clip-path="url(#oc)">${f.s}</g><circle cx="256" cy="316" r="156" fill="none" ${S(9)}/><circle cx="256" cy="42" r="26" fill="none" ${S(26)}/><circle cx="256" cy="42" r="26" fill="none" stroke="#ffc21a" stroke-width="13"/>`, f.d); } }
  };

  // Карточка-оберег 600x800
  const CARDS = { night: 'Ночь', sun: 'Солнце', stitch: 'Вышивка', butter: 'Масло', charm: 'Амулет' };
  const esc = t => String(t).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const POSES = { mascot: 'Маскот', palm: 'Дуля', back: 'С тыла' };
  function cardBg(k) {
    const ray = c => Array.from({ length: 16 }, (_, i) => `<path d="M300 380L${300 + 900 * Math.cos(i * Math.PI / 8)} ${380 + 900 * Math.sin(i * Math.PI / 8)}L${300 + 900 * Math.cos((i + .5) * Math.PI / 8)} ${380 + 900 * Math.sin((i + .5) * Math.PI / 8)}Z" fill="${c}"/>`).join('');
    if (k === 'sun') return `<rect width="600" height="800" fill="#ff7a1a"/>${ray('#ffa52e')}<circle cx="300" cy="380" r="210" fill="#ffd23f"/>`;
    if (k === 'stitch') { let s = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) s += `<g transform="translate(${50 + x * 100} ${50 + y * 100})"><path d="M0-34L34 0 0 34-34 0Z" fill="${(x + y) % 2 ? '#e2231a' : INK}"/><path d="M0-18L18 0 0 18-18 0Z" fill="#fff8ea"/><path d="M0-8L8 0 0 8-8 0Z" fill="${(x + y) % 2 ? INK : '#e2231a'}"/></g>`; return `<rect width="600" height="800" fill="#fff8ea"/>${s}<circle cx="300" cy="380" r="226" fill="#fff8ea" stroke="#e2231a" stroke-width="10"/>`; }
    if (k === 'butter') return `<rect width="600" height="800" fill="#ff9f1c"/><path d="M0 0H600V170C590 260 530 250 520 190C510 140 460 150 455 210C448 330 370 320 365 200C360 150 310 150 300 190C288 250 230 240 225 180C218 130 170 140 165 230C158 350 80 330 75 200C70 160 20 160 0 210Z" fill="#ffe272"/><path d="M40 60H300" stroke="#fffbe0" stroke-width="22" stroke-linecap="round"/><circle cx="300" cy="400" r="200" fill="#fff3b8" opacity=".55"/>`;
    if (k === 'charm') return `<rect width="600" height="800" fill="#0b2a78"/><circle cx="300" cy="380" r="290" fill="#1450c8"/><circle cx="300" cy="380" r="238" fill="#fff"/><circle cx="300" cy="380" r="196" fill="#7cc7ff"/>`;
    let st = ''; for (let i = 0; i < 46; i++) st += `<circle cx="${(i * 137.5) % 600}" cy="${(i * 89.3) % 640}" r="${1.5 + i % 4}" fill="#fff" opacity="${.35 + (i % 5) * .13}"/>`;
    return `<rect width="600" height="800" fill="url(#ng)"/>${st}<circle cx="300" cy="380" r="224" fill="#ffe9a8"/><circle cx="210" cy="300" r="26" fill="#f3cf77"/><circle cx="420" cy="440" r="36" fill="#f3cf77"/>`;
  }
  function card(o) {
    const p = fistParts(o), name = (o.to || '').trim().slice(0, 18), n = 'c' + (++uid);
    const F = `font-family="'Unbounded','Arial Black',Arial,sans-serif" font-weight="900" text-anchor="middle"`;
    const from = o.from || 'от сглаза';
    return svg('0 0 600 800', `<g clip-path="url(#${n})">${cardBg(o.card).replace('url(#ng)', `url(#${n}g)`)}
      ${o.hand ? `<image href="${o.hand}" x="96" y="168" width="510" height="${o.pose === 'back' ? 511 : 490}"/>` : `<g transform="translate(${300 - 126 * 1.42} ${400 - 124 * 1.42}) scale(1.42)">${p.body}</g>`}
      ${o.score ? `<g transform="rotate(-7 150 96)"><rect x="34" y="40" width="262" height="104" rx="24" fill="#ffc21a" stroke="${INK}" stroke-width="9"/><text x="165" y="78" ${F} font-size="20" fill="${INK}">МОЙ СЧЁТ</text><text x="165" y="124" ${F} font-size="42" fill="#c41c04">${Number(o.score) || 0}</text></g>` : ''}
      <path d="M0 636Q300 604 600 636V800H0Z" fill="${INK}"/><path d="M0 636Q300 604 600 636" fill="none" stroke="#ffc21a" stroke-width="9"/>
      <text x="300" y="694" ${F} font-size="${Math.min(36, 530 / ((from.length + 7) * .86)).toFixed(1)}" fill="#ffd23f">ОБЕРЕГ ${esc(from.toUpperCase())}</text>
      <text x="300" y="744" ${F} font-size="26" fill="#fff">${o.score ? 'отбей больше, если сможешь' : name ? 'для: ' + esc(name) : 'показал и пошёл дальше'}</text>
      <text x="300" y="780" ${F} font-size="15" fill="#b9a6cf">DULYA WITH BUTTER · t.me/DulyaWB</text></g>
      <rect x="6" y="6" width="588" height="788" rx="42" fill="none" stroke="#ffc21a" stroke-width="12"/>`,
      p.defs + `<clipPath id="${n}"><rect width="600" height="800" rx="46"/></clipPath><linearGradient id="${n}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b0f4d"/><stop offset="1" stop-color="#7a2a8f"/></linearGradient>`);
  }
  return { INK, SKINS, SLEEVES, HATS, RINGS, FACES, CARDS, POSES, fist, threats, items, hut, sunflower, logos, wordmark, card };
})();
if (typeof module !== 'undefined') module.exports = Art;
