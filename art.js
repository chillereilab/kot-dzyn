(function (root) {
  const { CATS, ITEMS } = root.Content;
  const COL = ['#ffb800', '#ee3b3b', '#2f7de1', '#1fa35b'], NAME = ['Соль', 'До', 'Ми', 'Ля'];
  const TOP_DOWN = [0, 1, 2, 3];
  const ICON = [
    '<circle r="9" fill="#ffb800"/><g stroke="#ffb800" stroke-width="3.4" stroke-linecap="round"><path d="M0-13V-17M0 13V17M13 0H17M-13 0H-17M9-9L12-12M-9 9L-12 12M9 9L12 12M-9-9L-12-12"/></g>',
    '<path d="M-15-1L0-15L15-1Z" fill="#ee3b3b"/><path d="M-11-1H11V14H-11Z" fill="#ff8d7a"/><path d="M-4 14V5H4V14Z" fill="#8a1f2b"/>',
    '<circle cx="-10" cy="-10" r="5.5" fill="#2f7de1"/><circle cx="10" cy="-10" r="5.5" fill="#2f7de1"/><circle r="14" fill="#2f7de1"/><ellipse cy="5" rx="7" ry="5.5" fill="#cfe4ff"/><circle cx="-5" cy="-3" r="2" fill="#0b2c57"/><circle cx="5" cy="-3" r="2" fill="#0b2c57"/><ellipse cy="3" rx="2.4" ry="1.7" fill="#0b2c57"/>',
    '<circle cx="-8" cy="-9" r="6" fill="#1fa35b"/><circle cx="8" cy="-9" r="6" fill="#1fa35b"/><ellipse cy="2" rx="16" ry="12" fill="#1fa35b"/><circle cx="-8" cy="-10" r="2.6" fill="#fff"/><circle cx="8" cy="-10" r="2.6" fill="#fff"/><circle cx="-8" cy="-10" r="1.3" fill="#073"/><circle cx="8" cy="-10" r="1.3" fill="#073"/><path d="M-9 4Q0 11 9 4" fill="none" stroke="#0a5c30" stroke-width="2.2" stroke-linecap="round"/>',
  ];
  const icon = (i, s = 40) => `<svg class="ico" width="${s}" height="${s}" viewBox="-20 -20 40 40" aria-hidden="true">${ICON[i]}</svg>`;

  // Надетые наряды в координатах кота 860×830: WORN перед котом, BACK за ним. Собирает wear.py.
  const WORN = { straw: [318.0, -64.0, 393.3, 243.3], pirate: [306.7, -50.0, 426.7, 214.7], santa: [368.7, -86.7, 384.0, 262.0], crown: [397.3, -38.7, 242.0, 172.7], wizard: [330.0, -119.3, 367.3, 290.7], captain: [368.7, -59.3, 300.7, 228.7], chef: [358.0, -74.0, 316.0, 222.7], party: [435.3, -95.3, 168.7, 213.3], antlers: [351.3, -96.0, 328.0, 232.0], hibiscus: [337.3, 20.7, 358.0, 177.3], octopus: [360.0, -84.0, 316.0, 239.3], tophat: [364.7, -98.0, 306.0, 256.0], laurel: [338.0, -23.3, 357.3, 195.3], shark: [324.0, -109.3, 382.0, 280.0], cap: [368.7, -93.3, 296.7, 283.3], nightcap: [235.3, -88.0, 399.3, 419.3], sombrero: [286.0, -122.7, 464.0, 294.7], sherlock: [386.7, -95.3, 259.3, 288.0], king: [390.7, -87.3, 253.3, 226.0], cake: [427.3, -82.7, 181.3, 204.7], balloons: [332.7, -112.0, 356.7, 248.7], starband: [354.7, -44.0, 317.3, 175.3], fedora: [342.0, -46.0, 351.3, 215.3], glasses: [343.3, 148.0, 336.0, 140.0], hearts: [343.3, 157.3, 335.3, 126.0], stars: [343.3, 148.0, 335.3, 150.0], snowglasses: [344.0, 126.0, 334.0, 183.3], round: [343.3, 149.3, 335.3, 138.7], leaves: [344.0, 146.7, 334.7, 153.3], cinema: [344.0, 165.3, 334.0, 102.7], crab: [332.7, 77.3, 366.7, 230.7], cupcake: [343.3, 70.7, 336.0, 212.0], shades: [345.3, 156.7, 330.7, 126.0], ukes: [324.7, 37.3, 380.7, 248.7], goggles: [339.3, 164.0, 344.7, 108.0], butterfly: [344.0, 123.3, 334.0, 194.0], rainbow: [323.3, 58.7, 397.3, 241.3], mask: [340.0, 58.7, 355.3, 322.0], sleep: [339.3, 141.3, 344.7, 143.3], monocle: [527.3, 154.0, 144.7, 228.7], lei: [356.7, 316.0, 317.3, 164.7], pearls: [373.3, 322.7, 289.3, 215.3], shells: [367.3, 329.3, 299.3, 175.3], lights: [360.7, 316.0, 308.7, 114.7], candy: [372.7, 321.3, 285.3, 167.3], moonpend: [391.3, 328.0, 246.7, 262.7], guitarpick: [393.3, 327.3, 246.7, 214.7], note: [399.3, 330.7, 240.7, 260.0], medal: [396.7, 330.7, 238.7, 224.7], bell: [374.0, 318.7, 284.0, 191.3], kerchief: [378.7, 325.3, 282.7, 217.3], scarf: [363.3, 314.0, 312.7, 241.3], fur: [356.7, 315.3, 320.7, 197.3], jabot: [388.7, 341.3, 254.0, 250.7], cape: [350.0, 327.3, 335.3, 159.3], bow: [386.7, 326.0, 244.7, 136.7], tie: [386.7, 326.0, 244.7, 126.0], holly: [386.7, 326.0, 244.7, 169.3], rosette: [434.7, 352.0, 164.0, 228.7] };
  const BACK = { hibiscus: [344.0, -39.3, 348.0, 223.3], headphones: [282.0, -20.0, 472.0, 317.3] };
  const W = [[[596, 268], [960, 80]], [[602, 280], [960, 205]], [[602, 292], [960, 330]], [[596, 304], [960, 455]]];
  const FIN = 'M0 380H120L204 552L228 622L242 700L0 740Z';
  let uid = 0;

  const line = (i, [a, b], w) => `<g class="str" data-s="${i}"><path class="edge" data-l="${a};${b}" d="M${a}L${b}" stroke-width="${w + 6}"/><path class="wire" data-l="${a};${b}" d="M${a}L${b}" stroke="${COL[i]}" stroke-width="${w}"/></g>`;

  function cat(id, { wear = [], rays = false, cls = '' } = {}) {
    const c = CATS[id], n = ++uid, img = (f, k) => `<image class="f-${k}" href="img/${f}.webp" width="860" height="830"/>`;
    const layer = k => img(id, 'calm') + (c.frames.includes('talk') ? img(id + '-talk', 'talk') : '') + (c.frames.includes('joy') && k ? img(id + '-joy', 'joy') : '');
    const item = (w, k, m) => m[w] ? `<image class="item" data-i="${w}" href="img/${k}-${w}.webp" x="${m[w][0]}" y="${m[w][1]}" width="${m[w][2]}" height="${m[w][3]}"/>` : '';
    const order = ['neck', 'eyes', 'top'];
    return `<svg class="cat ${cls} ${c.frames.includes('joy') ? 'hasjoy' : ''} ${c.frames.includes('talk') ? 'hastalk' : ''}" data-cat="${id}" viewBox="${rays ? '0 -80 1040 910' : '0 -100 860 930'}" role="img" aria-label="${c.name}, ${c.breed.toLowerCase()}">
<defs><clipPath id="fin${n}"><path d="${FIN}"/></clipPath><clipPath id="bod${n}"><path clip-rule="evenodd" d="M0-100H860V830H0Z M0 380H116L198 556L222 624L236 700L0 740Z"/></clipPath></defs>
<g class="all"><g class="wear">${wear.map(w => item(w, 'b', BACK)).join('')}</g><g class="fin"><g clip-path="url(#fin${n})">${layer(0)}</g></g><g clip-path="url(#bod${n})">${layer(1)}</g>
<g class="lid"><ellipse cx="447" cy="211" rx="41" ry="34" fill="${c.lid[0]}"/><ellipse cx="590" cy="208" rx="41" ry="35" fill="${c.lid[1]}"/><g fill="none" stroke="#20140f" stroke-width="6" stroke-linecap="round"><path d="M409 214Q446 246 486 218"/><path d="M552 216Q592 244 629 208"/></g></g>
<g class="wear">${order.flatMap(s => wear.filter(w => ITEMS[w].slot === s)).map(w => item(w, 'w', WORN)).join('')}</g>
${rays ? `<g class="rays">${TOP_DOWN.map((i, k) => line(i, W[k], [10, 13, 11, 9][k])).join('')}${TOP_DOWN.map((i, k) => `<g class="chip" data-chip="${i}" transform="translate(${W[k][1]})"><circle r="50" fill="${COL[i]}"/><circle r="41" fill="#fff"/><g class="known"><g transform="translate(0 -9) scale(1.25)">${ICON[i]}</g><text y="32" text-anchor="middle">${NAME[i]}</text></g><text class="q" y="20" text-anchor="middle">?</text></g>`).join('')}</g>` : ''}</g></svg>`;
  }

  // Гриф вправо, соль сверху: так видна укулеле, когда правша сидит напротив.
  const S = [[[1275, 248], [214, 212]], [[1275, 270], [214, 258]], [[1275, 293], [214, 305]], [[1275, 315], [214, 352]]];
  const POST = [[1388, 236], [1494, 229], [1494, 328], [1388, 320]];
  const FULL = [-10, -10, 1620, 580], NEAR = [175, 82, 520, 400];
  function uke({ near = true, plain = false, view, extra = '' } = {}) {
    return `<svg class="uke ${plain ? 'plain' : ''}" viewBox="${view || (near ? NEAR : FULL)}" role="img" aria-label="Укулеле, гриф вправо, струны сверху вниз: соль, до, ми, ля">
<image href="img/uke.webp" width="1600" height="560" transform="matrix(-1 0 0 1 1600 0)"/>
${TOP_DOWN.map((i, k) => `<path d="M${S[k][0]}L${POST[k]}" stroke="${COL[i]}" class="tail" data-p="${i}" stroke-width="4"/>`).join('')}
${TOP_DOWN.map((i, k) => line(i, S[k], [6.5, 8, 7, 6][k])).join('')}
<g class="tags">${TOP_DOWN.map((i, k) => { const y = 226 + k * 34 + (k - 1.5) * 13; return `<g class="tag" data-chip="${i}" transform="translate(628 ${y})"><rect x="-50" y="-21" width="108" height="42" rx="21" fill="${COL[i]}"/><circle cx="-30" r="17" fill="#fff"/><g transform="translate(-30 0) scale(.72)">${ICON[i]}</g><text x="20" y="8" text-anchor="middle">${NAME[i]}</text></g>`; }).join('')}</g>${extra}</svg>`;
  }

  // Части укулеле: где искать и что подсветить.
  const PEG = [[1389, 170], [1491, 160], [1490, 397], [1388, 390]], dist = (x, y, p) => Math.hypot(x - p[0], y - p[1]);
  const ZONE = {
    head: [(x, y) => x > 1270 && y > 130 && y < 430, '<rect x="1284" y="182" width="316" height="194" rx="40"/>'],
    pegs: [(x, y) => PEG.concat(POST).some(p => dist(x, y, p) < 58), PEG.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="46"/>`).join('')],
    neck: [(x, y) => x > 575 && x < 1290 && y > 180 && y < 380, '<rect x="580" y="208" width="704" height="142" rx="26"/>'],
    frets: [(x, y) => x > 575 && x < 1290 && y > 180 && y < 380, [1210, 1153, 1100, 1050, 1003, 958, 916, 876, 839, 804].map(x => `<rect x="${x - 7}" y="214" width="14" height="130" rx="7"/>`).join('')],
    hole: [(x, y) => dist(x, y, [483, 279]) < 118, '<circle cx="483" cy="279" r="102"/>'],
    body: [(x, y) => x < 720, '<path d="M8 280C8 90 90 6 200 6C300 6 380 100 440 100C500 100 520 72 590 72C680 72 710 160 710 280C710 400 680 490 590 490C520 490 500 460 440 460C380 460 300 554 200 554C90 554 8 470 8 280Z"/>'],
  };
  const parts = () => uke({ near: false, extra: `<g class="zones">${Object.entries(ZONE).map(([k, z]) => `<g data-z="${k}">${z[1]}</g>`).join('')}</g>` });

  // Гриф крупно: порожек справа, лады 1–4 справа налево.
  const NUT = 604, FRET = 132, NY = [76, 138, 200, 262];
  const dotX = f => f ? NUT - FRET * f + 50 : NUT + 58;
  const fretAt = x => x > NUT ? 0 : Math.min(4, Math.ceil((NUT - x) / FRET));
  const dot = ([s, f, n], cls = '') => `<g class="dot ${cls}" data-s="${s}" data-f="${f}" transform="translate(${dotX(f)} ${NY[TOP_DOWN.indexOf(s)]})"><g><circle r="28"/><text y="11" text-anchor="middle">${n ?? ''}</text></g></g>`;
  function neck({ dots = [], cls = '' } = {}) {
    return `<svg class="neck ${cls}" viewBox="0 18 720 330" role="img" aria-label="Гриф, порожек справа, струны сверху вниз: соль, до, ми, ля">
<path d="M${NUT + 14} 26H720V312H${NUT + 14}Z" fill="#c8702f"/><rect y="30" width="${NUT}" height="278" fill="#6d4a33"/><path d="M0 78H604M0 168H604M0 236H604" stroke="#5b3b27" stroke-width="9" opacity=".5"/>
${[1, 2, 3, 4].map(f => `<rect x="${NUT - FRET * f - 5}" y="30" width="10" height="278" fill="#d9d4cc"/>`).join('')}<rect x="${NUT}" y="26" width="16" height="286" rx="4" fill="#f6efdd"/>
<g class="fnum">${[1, 2, 3, 4].map(f => `<text x="${NUT - FRET * f + FRET / 2}" y="342" text-anchor="middle">${f}</text>`).join('')}</g>
${TOP_DOWN.map((i, k) => line(i, [[720, NY[k]], [0, NY[k]]], [7, 9, 8, 6][k])).join('')}
<g class="dots2">${[1, 2].map(n => dots.filter(d => d[2] === n && dots.some(q => q !== d && q[2] === n)).map(d => NY[TOP_DOWN.indexOf(d[0])])).filter(y => y.length).map(y => `<path class="barre" d="M${dotX(dots.find((d, i) => dots.some((q, j) => j !== i && q[2] === d[2]))[1])} ${Math.min(...y)}V${Math.max(...y)}"/>`).join('')}${dots.map(d => dot(d)).join('')}</g></svg>`;
  }

  // Аккорд как на настоящем грифе: прямые пальцы веером из одной ладони под картинкой, номер на кончике. Пальцы на одном ладу стоят рядом.
  const PALM = 640, STEP = 52;
  function pressed(dots) {
    const row = f => [...new Set(dots.filter(d => d[1] === f).map(d => d[2]))].sort((a, b) => a - b), ys = n => dots.filter(d => d[2] === n).map(d => NY[TOP_DOWN.indexOf(d[0])]).sort((a, b) => a - b);
    const used = [1, 2, 3, 4].filter(n => ys(n).length), tip = new Map(used.map(n => { const f = dots.find(d => d[2] === n)[1], r = row(f); return [n, dotX(f) - 8 - (r.indexOf(n) - (r.length - 1) / 2) * 44]; }));
    const x0 = used.reduce((a, n) => a + tip.get(n) + (n - 1) * STEP, 0) / used.length, base = n => x0 - (n - 1) * STEP, wire = [7, 9, 8, 6];
    // Прямая через середину прижатого места, поэтому баррэ ложится на лад целиком.
    const at = (n, y) => { const v = ys(n), m = (v[0] + v[v.length - 1]) / 2; return base(n) + (tip.get(n) - base(n)) * (PALM - y) / (PALM - m); };
    const skin = (x, y, bx, k, cls = '') => { const len = Math.hypot(bx - x, PALM - y), deg = Math.atan2(x - bx, PALM - y) * 180 / Math.PI; return `<g class="pf ${cls}" style="--k:${k}"><g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-20 0A20 20 0 0 1 20 0L25 ${len}H-25Z" fill="#ffd9b8" stroke="#b9764a" stroke-width="4.5" stroke-linejoin="round"/>${cls ? '' : '<path d="M-9 62Q0 67 9 62M-8 71Q0 75 8 71M-10 172Q0 178 10 172M-9 182Q0 187 9 182" fill="none" stroke="#dfa27a" stroke-width="3.5" stroke-linecap="round"/>'}</g>`; };
    const finger = (n, k) => { const v = ys(n); return [skin(at(n, v[0]), v[0], base(n), k) + '</g>', `<g class="pf" style="--k:${k}">` + v.slice(1).map(y => `<circle class="lay" cx="${at(n, y)}" cy="${y}" r="12"/>`).join('') + `<circle class="tip" cx="${at(n, v[0])}" cy="${v[0]}" r="21"/><text x="${at(n, v[0])}" y="${v[0] + 10}" text-anchor="middle">${n}</text></g>`]; };
    const rest = n => { const y = 372, near = used.map(m => [Math.abs(m - n), at(m, y) - (n - m) * 50]).sort((a, b) => a[0] - b[0]), m = near.filter(q => q[0] === near[0][0]), x = m.reduce((a, q) => a + q[1], 0) / m.length; return skin(x, y, base(n), 0, 'rest') + '</g>'; };
    return `<svg class="neck press" viewBox="0 -16 720 466" role="img" aria-label="Гриф с пальцами: ${dots.map(([s, f, n]) => `палец ${n}, струна ${NAME[s].toLowerCase()}, лад ${f}`).join('; ')}">
<path d="M${NUT + 14} 26H720V312H${NUT + 14}Z" fill="#c8702f"/><rect y="30" width="${NUT}" height="278" fill="#6d4a33"/>
${[1, 2, 3, 4].map(f => `<rect x="${NUT - FRET * f - 5}" y="30" width="10" height="278" fill="#d9d4cc"/>`).join('')}<rect x="${NUT}" y="26" width="16" height="286" rx="4" fill="#f6efdd"/>
<g class="fnum">${[1, 2, 3, 4].map(f => `<text class="${dots.some(d => d[1] === f) ? 'on' : ''}" x="${NUT - FRET * f + FRET / 2}" y="16" text-anchor="middle">${f} лад</text>`).join('')}</g>
${TOP_DOWN.map((i, k) => line(i, [[720, NY[k]], [0, NY[k]]], wire[k])).join('')}
${TOP_DOWN.map((i, k) => `<g transform="translate(672 ${NY[k]})"><circle r="25" fill="#fff" stroke="${COL[i]}" stroke-width="5"/>${ICON[i]}</g>`).join('')}
<g class="grip2">${[4, 3, 2, 1].filter(n => !used.includes(n)).map(rest).join('')}${[0, 1].map(k => used.slice().reverse().map(n => finger(n, used.indexOf(n) + 1)[k]).join('')).join('')}</g></svg>`;
  }

  const HAND = [[4, 76, 186, 48, 116], [3, 98, 176, 88, 78], [2, 124, 174, 130, 70], [1, 148, 182, 172, 92]], THUMB = 'M156 218L210 162';
  // Мягкая ладошка: сначала общий контур, поверх заливка без швов.
  const skin = flip => { const all = `<path d="${THUMB}"/>${HAND.map(([, x, y, u, v]) => `<path d="M${x} ${y}L${u} ${v}"/>`).join('')}<ellipse cx="114" cy="210" rx="34" ry="28"/>`; return `<g class="skin" ${flip ? 'transform="matrix(-1 0 0 1 254 0)"' : ''} stroke-linecap="round" stroke-linejoin="round"><path d="M74 244H154V286H74Z" fill="#c23b43" stroke="#c23b43" stroke-width="14"/><g stroke="#b9764a" stroke-width="46">${all}</g><g stroke="#ffd9b8" fill="#ffd9b8" stroke-width="37">${all}</g><rect x="60" y="250" width="108" height="24" rx="12" fill="#fff" stroke="#b9764a" stroke-width="4"/><g fill="#5a3218"><circle cx="99" cy="206" r="4.5"/><circle cx="131" cy="206" r="4.5"/></g><path d="M107 216Q115 224 123 216" fill="none" stroke="#5a3218" stroke-width="4"/><g fill="#ff9d94" opacity=".7"><circle cx="87" cy="216" r="7"/><circle cx="143" cy="216" r="7"/></g></g>`; };
  const hand = (on = [1, 2, 3]) => `<svg class="hand" viewBox="20 40 214 242" role="img" aria-label="Левая рука: первый указательный, второй средний, третий безымянный, четвёртый мизинец">${skin()}${HAND.filter(([f]) => f < 4 || on.includes(4)).map(([f, , , x, y]) => `<g data-f="${f}" class="${on.includes(f) ? 'on' : ''}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 8}" text-anchor="middle">${f}</text></g>`).join('')}</svg>`;

  // Правая рука: какой палец какую струну щиплет.
  const RIGHT = [[44, 162], [82, 92], [124, 70], [166, 78]];
  const rhand = () => `<svg class="hand right" viewBox="20 40 214 242" role="img" aria-label="Правая рука: большой палец соль, указательный до, средний ми, безымянный ля">${skin(true)}${RIGHT.map(([x, y], i) => `<g data-f="${i}" class="on" transform="translate(${x} ${y})"><circle r="21" fill="#fff" stroke="${COL[i]}" stroke-width="4"/><g transform="scale(.9)">${ICON[i]}</g></g>`).join('')}</svg>`;

  // Картинки ритма: кот один шаг, мышка бежит, луна молчит, стрелки для движения руки.
  const TOKEN = {
    cat: '<path d="M-30-6L-26-38L-8-26H8L26-38L30-6Q32 28 0 30Q-32 28-30-6Z" fill="#f0a24b" stroke="#6b3512" stroke-width="4" stroke-linejoin="round"/><circle cx="-12" cy="-4" r="5" fill="#3b1d0a"/><circle cx="12" cy="-4" r="5" fill="#3b1d0a"/><path d="M-9 10Q0 18 9 10M0 6V12" fill="none" stroke="#3b1d0a" stroke-width="3.5" stroke-linecap="round"/>',
    mouse: '<path d="M30 18Q46 16 40-8" fill="none" stroke="#6f7892" stroke-width="6" stroke-linecap="round"/><path d="M-40 18Q-32-20 2-24Q36-20 34 18Q30 28-2 28Q-32 28-40 18Z" fill="#b9c1d6" stroke="#4d556c" stroke-width="5"/><circle cx="2" cy="-22" r="15" fill="#f3b8c4" stroke="#4d556c" stroke-width="5"/><circle cx="-18" cy="4" r="5" fill="#222"/><circle cx="-40" cy="17" r="5" fill="#e0607a"/>',
    moon: '<path d="M8-38A38 38 0 1 0 38 12A31 31 0 0 1 8-38Z" fill="#ffd95e" stroke="#a87f1e" stroke-width="5" stroke-linejoin="round"/><path d="M-22 6Q-16 12-10 6" fill="none" stroke="#7a5a10" stroke-width="4" stroke-linecap="round"/><text x="16" y="-10" font-size="30" font-weight="800" fill="#0b3a44">z</text>',
    down: '<path d="M0-30V24M-20 6L0 28L20 6" fill="none" stroke="#ff5a5f" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>',
    skip: '<path d="M0-30V24M-20 6L0 28L20 6" fill="none" stroke="#8fb3b8" stroke-width="9" stroke-dasharray="3 15" stroke-linecap="round" stroke-linejoin="round"/>',
    chuck: '<path d="M-26-26L26 26M26-26L-26 26" fill="none" stroke="#0b3a44" stroke-width="14" stroke-linecap="round"/>',
    up: '<path d="M0 30V-24M-20-6L0-28L20-6" fill="none" stroke="#2f7de1" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const token = k => `<svg viewBox="-44 -44 88 88" aria-hidden="true">${TOKEN[k]}</svg>`;

  // Кот держит укулеле, кольца показывают руки.
  const holding = (id, wear, ring) => `<div class="holdpic">${cat(id, { wear })}<div class="held">${uke({ near: false, plain: true })}</div>${ring ? `<i class="ring ${ring}"></i>` : ''}</div>`;

  const shell = () => `<svg class="shell" viewBox="0 0 400 360" role="img" aria-label="Ракушка с подарком"><g class="low"><path d="M40 220Q30 330 200 340Q370 330 360 220Z" fill="#ff8f86"/><path d="M60 232Q70 310 200 318Q330 310 340 232Z" fill="#7b2d4e"/></g><g class="glow"><circle cx="200" cy="200" r="120" fill="#fff3b0"/></g><g class="lidd"><path d="M200 30C120 20 20 110 34 226Q60 250 84 232Q112 256 142 236Q170 258 200 238Q230 258 258 236Q288 256 316 232Q340 250 366 226C380 110 280 20 200 30Z" fill="#ffb3a1"/><g fill="none" stroke="#f07f78" stroke-width="7" stroke-linecap="round"><path d="M200 44V226M170 48Q120 120 142 224M230 48Q280 120 258 224M142 62Q60 130 84 220M258 62Q340 130 316 220"/></g></g></svg>`;

  const PATH = {
    note: '<path d="M9 18V5L19 3V16"/><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="16.500" cy="16" r="2.500" fill="currentColor"/>',
    fork: '<path d="M8 3V9a4 4 0 0 0 8 0V3M12 13V21"/>',
    close: '<path d="M6 6L18 18M18 6L6 18"/>', next: '<path d="M5 12H18M12 5L19 12L12 19"/>', ear: '<path d="M7 10a5 5 0 0 1 10 0c0 4-4 4-4 8a3 3 0 0 1-5 2"/><path d="M10 10a2 2 0 0 1 4 0"/>',
    replay: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', check: '<path d="M4 13L10 18L20 6"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18V21"/>', back: '<path d="M15 5L8 12L15 19"/>', fwd: '<path d="M9 5L16 12L9 19"/>', play: '<path d="M8 5L19 12L8 19Z" fill="currentColor"/>', hat: '<path d="M3 17H21M6 17C6 5 18 5 18 17"/>', paw: '<ellipse cx="12" cy="16" rx="5" ry="4" fill="currentColor"/><path d="M5 11V11M9.500 7V7M14.500 7V7M19 11V11" stroke-width="4"/>',
  };
  const ui = k => `<svg class="ui" viewBox="0 0 24 24" aria-hidden="true">${PATH[k]}</svg>`;
  // Новогодний подарок: крышка открывается отдельно.
  const gift = () => `<svg class="present" viewBox="0 0 320 320" aria-hidden="true"><ellipse cx="160" cy="298" rx="128" ry="14" fill="#0b1f4455"/><g class="pbox"><path d="M40 138H280L268 286Q267 298 254 298H66Q53 298 52 286Z" fill="#ff5a5f"/><path d="M40 138H280L278 166H42Z" fill="#c4323f"/><path d="M138 138H182V298H138Z" fill="#ffd95e"/><path d="M138 138H182V166H138Z" fill="#d79a00"/><g fill="#ffd9d2"><circle cx="88" cy="204" r="9"/><circle cx="104" cy="256" r="7"/><circle cx="226" cy="198" r="7"/><circle cx="240" cy="250" r="9"/></g></g><g class="plid"><rect x="26" y="92" width="268" height="52" rx="14" fill="#ff7a7e"/><rect x="136" y="92" width="48" height="52" fill="#ffe48a"/><path d="M160 90C120 88 78 70 88 38C98 10 146 38 160 90C174 38 222 10 232 38C242 70 200 88 160 90Z" fill="#ffd95e" stroke="#d79a00" stroke-width="6" stroke-linejoin="round"/><circle cx="160" cy="84" r="16" fill="#ffe48a" stroke="#d79a00" stroke-width="6"/></g></svg>`;

  root.Art = { pressed, gift, COL, NAME, TOP_DOWN, ICON, icon, cat, uke, shell, ui, FULL, NEAR, ZONE, POST, parts, neck, dot, dotX, fretAt, NY, hand, rhand, token, holding };
})(window);
