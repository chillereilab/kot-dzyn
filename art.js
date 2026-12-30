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

  // Место предмета в координатах кота 860×830; поза у всех котов одна, поэтому место общее.
  const PLACE = {
    straw: [330, -72, 390, 230], pirate: [312, -78, 420, 203], santa: [352, -98, 370, 242], crown: [392, -72, 260, 168],
    glasses: [386, 144, 268, 112], mask: [386, 66, 300, 288],
    lei: [352, 214, 340, 282], pearls: [396, 196, 252, 244], bow: [437, 318, 170, 103],
    wizard: [338, -128, 360, 275], captain: [372, -62, 300, 210], chef: [372, -100, 300, 226], party: [447, -124, 150, 240], antlers: [357, -122, 330, 270],
    hibiscus: [357, -56, 330, 212], octopus: [372, -98, 300, 223], tophat: [390, -108, 270, 222], laurel: [357, -20, 330, 171],
    stars: [373, 140, 290, 138], hearts: [378, 152, 280, 109], snowglasses: [363, 118, 310, 180], round: [378, 149, 280, 118], goggles: [353, 134, 330, 140],
    sleep: [373, 150, 290, 119], leaves: [368, 137, 300, 146], butterfly: [368, 122, 300, 178], monocle: [532, 153, 171, 230],
    shells: [387, 212, 270, 236], holly: [437, 312, 170, 135], fur: [357, 262, 330, 256], scarf: [380, 272, 300, 285], medal: [427, 298, 190, 211],
    bell: [417, 282, 210, 177], tie: [442, 322, 160, 89], lights: [362, 236, 320, 197], kerchief: [407, 236, 230, 258],
    headphones: [330, -78, 382, 358], shark: [328, -100, 380, 270], cinema: [368, 132, 304, 138], guitarpick: [397, 226, 250, 308], jabot: [422, 300, 200, 220], cap: [368, -74, 310, 282],
    nightcap: [262, -112, 390, 451], moonpend: [402, 226, 240, 313], crab: [348, 92, 346, 209], sombrero: [272, -126, 500, 303], sherlock: [370, -92, 304, 281], king: [387, -118, 270, 226],
  };
  // Верх бус уходит за шею.
  const CUT = { guitarpick: 'inset(30% 0 0 0)', moonpend: 'inset(30% 0 0 0)', jabot: 'inset(9% 0 0 0)', lei: 'inset(45% 0 0 0)', pearls: 'inset(48% 0 0 0)', shells: 'inset(48% 0 0 0)', fur: 'inset(30% 0 0 0)', scarf: 'inset(26% 0 0 0)', medal: 'inset(22% 0 0 0)', bell: 'inset(30% 0 0 0)', lights: 'inset(46% 0 0 0)', kerchief: 'inset(42% 0 0 0)' };
  const W = [[[596, 268], [960, 80]], [[602, 280], [960, 205]], [[602, 292], [960, 330]], [[596, 304], [960, 455]]];
  const FIN = 'M0 380H120L204 552L228 622L242 700L0 740Z';
  let uid = 0;

  const line = (i, [a, b], w) => `<g class="str" data-s="${i}"><path class="edge" data-l="${a};${b}" d="M${a}L${b}" stroke-width="${w + 6}"/><path class="wire" data-l="${a};${b}" d="M${a}L${b}" stroke="${COL[i]}" stroke-width="${w}"/></g>`;

  function cat(id, { wear = [], rays = false, cls = '' } = {}) {
    const c = CATS[id], n = ++uid, img = (f, k) => `<image class="f-${k}" href="img/${f}.webp" width="860" height="830"/>`;
    const layer = k => img(id, 'calm') + (c.frames.includes('talk') ? img(id + '-talk', 'talk') : '') + (c.frames.includes('joy') && k ? img(id + '-joy', 'joy') : '');
    const item = w => { const [x, y, ww, h] = PLACE[w]; return `<image class="item" data-i="${w}" href="img/${w}.webp" x="${x}" y="${y}" width="${ww}" height="${h}" ${CUT[w] ? `style="clip-path:${CUT[w]}"` : ''}/>`; };
    const order = ['neck', 'eyes', 'top'];
    return `<svg class="cat ${cls} ${c.frames.includes('joy') ? 'hasjoy' : ''} ${c.frames.includes('talk') ? 'hastalk' : ''}" data-cat="${id}" viewBox="${rays ? '0 -80 1040 910' : '0 -100 860 930'}" role="img" aria-label="${c.name}, ${c.breed.toLowerCase()}">
<defs><clipPath id="fin${n}"><path d="${FIN}"/></clipPath><clipPath id="bod${n}"><path clip-rule="evenodd" d="M0-100H860V830H0Z M0 380H116L198 556L222 624L236 700L0 740Z"/></clipPath></defs>
<g class="all"><g class="fin"><g clip-path="url(#fin${n})">${layer(0)}</g></g><g clip-path="url(#bod${n})">${layer(1)}</g>
<g class="lid"><ellipse cx="447" cy="211" rx="41" ry="34" fill="${c.lid[0]}"/><ellipse cx="590" cy="208" rx="41" ry="35" fill="${c.lid[1]}"/><g fill="none" stroke="#20140f" stroke-width="6" stroke-linecap="round"><path d="M409 214Q446 246 486 218"/><path d="M552 216Q592 244 629 208"/></g></g>
<g class="wear">${order.flatMap(s => wear.filter(w => ITEMS[w].slot === s)).map(item).join('')}</g>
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
<g class="dots2">${dots.map(d => dot(d)).join('')}</g></svg>`;
  }

  const HAND = [[4, 62, 88, 58], [3, 92, 54, 92], [2, 124, 44, 102], [1, 156, 62, 84]];
  const hand = (on = [1, 2, 3]) => `<svg class="hand" viewBox="20 12 214 262" role="img" aria-label="Левая рука: первый указательный, второй средний, третий безымянный">
<g stroke="#a8673f" stroke-width="4" fill="#ffd0a8"><path d="M50 150Q44 250 112 258Q176 256 178 190Q216 170 222 132Q214 112 196 128L172 158Z" stroke-linejoin="round"/>
${HAND.map(([f, x, y, h]) => `<g data-f="${f}" class="${on.includes(f) ? 'on' : ''}"><rect x="${x - 15}" y="${y - 16}" width="30" height="${h + 34}" rx="15"/>${f < 4 ? `<circle cx="${x}" cy="${y + 6}" r="14" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 13}" text-anchor="middle" stroke="none">${f}</text>` : ''}</g>`).join('')}
<path d="M56 152Q110 132 172 156V196Q170 244 112 250Q58 244 56 152Z" stroke="none"/></g></svg>`;

  // Правая рука: какой палец какую струну щиплет.
  const RIGHT = [[42, 142], [98, 98], [130, 60], [162, 68]];
  const rhand = () => `<svg class="hand right" viewBox="20 12 214 262" role="img" aria-label="Правая рука: большой палец соль, указательный до, средний ми, безымянный ля">
<g stroke="#a8673f" stroke-width="4" fill="#ffd0a8"><path d="M204 150Q210 250 142 258Q78 256 76 190Q38 170 32 132Q40 112 58 128L82 158Z" stroke-linejoin="round"/>
${HAND.map(([, x, y, h]) => `<rect x="${254 - x - 15}" y="${y - 16}" width="30" height="${h + 34}" rx="15"/>`).join('')}<path d="M198 152Q144 132 82 156V196Q84 244 142 250Q196 244 198 152Z" stroke="none"/></g>
${RIGHT.map(([x, y], i) => `<g data-f="${i}" class="on" transform="translate(${x} ${y})"><circle r="21" fill="#fff" stroke="${COL[i]}" stroke-width="4"/><g transform="scale(.9)">${ICON[i]}</g></g>`).join('')}</svg>`;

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
  root.Art = { COL, NAME, TOP_DOWN, ICON, icon, cat, uke, shell, ui, FULL, NEAR, ZONE, POST, parts, neck, dot, dotX, fretAt, NY, hand, rhand, token, holding };
})(window);
