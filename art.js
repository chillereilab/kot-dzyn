// Рисунки: кот Дзынь, укулеле, острова. Всё в SVG, чтобы двигать части через CSS.
(function (root) {
  const COL = ['#ffb800', '#ee3b3b', '#2f7de1', '#1fa35b']; // соль, до, ми, ля
  const ICON = [
    '<circle r="9" fill="#ffb800"/><g stroke="#ffb800" stroke-width="3.4" stroke-linecap="round"><path d="M0-13V-17M0 13V17M13 0H17M-13 0H-17M9-9L12-12M-9 9L-12 12M9 9L12 12M-9-9L-12-12"/></g>',
    '<path d="M-15-1L0-15L15-1Z" fill="#ee3b3b"/><path d="M-11-1H11V14H-11Z" fill="#ff8d7a"/><path d="M-4 14V5H4V14Z" fill="#8a1f2b"/>',
    '<circle cx="-10" cy="-10" r="5.5" fill="#2f7de1"/><circle cx="10" cy="-10" r="5.5" fill="#2f7de1"/><circle r="14" fill="#2f7de1"/><ellipse cy="5" rx="7" ry="5.5" fill="#cfe4ff"/><circle cx="-5" cy="-3" r="2" fill="#0b2c57"/><circle cx="5" cy="-3" r="2" fill="#0b2c57"/><ellipse cy="3" rx="2.4" ry="1.7" fill="#0b2c57"/>',
    '<circle cx="-8" cy="-9" r="6" fill="#1fa35b"/><circle cx="8" cy="-9" r="6" fill="#1fa35b"/><ellipse cy="2" rx="16" ry="12" fill="#1fa35b"/><circle cx="-8" cy="-10" r="2.6" fill="#fff"/><circle cx="8" cy="-10" r="2.6" fill="#fff"/><circle cx="-8" cy="-10" r="1.3" fill="#073"/><circle cx="8" cy="-10" r="1.3" fill="#073"/><path d="M-9 4Q0 11 9 4" fill="none" stroke="#0a5c30" stroke-width="2.2" stroke-linecap="round"/>',
  ];
  const icon = (i, s = 40) => `<svg class="ico" width="${s}" height="${s}" viewBox="-20 -20 40 40" aria-hidden="true">${ICON[i]}</svg>`;

  const WEAR = {
    flower: '<g transform="translate(92 48)"><g fill="#fff">' + [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-13" rx="9.5" ry="13" transform="rotate(${a})"/>`).join('') + '</g><circle r="7" fill="#ffb800"/></g>',
    straw: '<path d="M88 50C92 6 226 6 230 50Z" fill="#ffd777"/><path d="M89 48C92 36 227 36 230 48L231 56H87Z" fill="#0b7a86"/><ellipse cx="159" cy="57" rx="104" ry="14" fill="#f3b941"/><ellipse cx="159" cy="54" rx="100" ry="11" fill="#ffd777"/>',
    santa: '<path d="M94 56C104 2 178-18 236 22C262 40 262 62 256 76C246 56 230 48 222 56Z" fill="#d9203a"/><path d="M94 56C104 2 178-18 236 22C190 4 130 16 118 56Z" fill="#f2445a"/><rect x="84" y="46" width="150" height="24" rx="12" fill="#fff"/><circle cx="255" cy="82" r="15" fill="#fff"/>',
    crown: '<path d="M106 58L98 6L130 32L160-6L190 32L222 6L214 58Z" fill="#ffc72e"/><path d="M106 58L108 46H212L214 58Z" fill="#e39a00"/><circle cx="160" cy="32" r="7" fill="#ee3b3b"/><circle cx="126" cy="40" r="5" fill="#2f7de1"/><circle cx="194" cy="40" r="5" fill="#1fa35b"/>',
    glasses: '<g fill="#12333c" stroke="#ffc72e" stroke-width="4"><rect x="93" y="88" width="58" height="42" rx="19"/><rect x="169" y="88" width="58" height="42" rx="19"/><path d="M151 104Q160 97 169 104" fill="none"/></g><g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M106 112L118 98M182 112L194 98"/></g>',
    bow: '<path d="M160 192L122 172V214ZM160 192L198 172V214Z" fill="#2f7de1"/><path d="M160 192L122 200V214ZM160 192L198 200V214Z" fill="#1c5bb0"/><circle cx="160" cy="192" r="9" fill="#7fb4ff"/>',
    scarf: '<path d="M96 176C130 200 190 200 224 176L228 198C190 222 130 222 92 198Z" fill="#1fa35b"/><path d="M196 204L212 262L186 268L176 210Z" fill="#17834a"/><g stroke="#fff" stroke-width="5"><path d="M118 192L114 210M146 199L145 217M176 199L177 217M202 191L207 209M187 240L206 235"/></g>',
  };
  const SLOT = { flower: 'ear', straw: 'top', santa: 'top', crown: 'top', glasses: 'eyes', bow: 'neck', scarf: 'neck' };

  function cat(wear = []) {
    const w = s => wear.filter(x => SLOT[x] === s).map(x => WEAR[x]).join('');
    return `<svg class="cat" viewBox="0 -24 340 436" role="img" aria-label="Кот Дзынь">
<ellipse cx="164" cy="398" rx="112" ry="11" fill="#0b3a44" opacity=".18"/>
<g class="tail"><path d="M226 356C300 366 322 318 296 268C280 236 288 204 300 176" fill="none" stroke="#c72f58" stroke-width="30" stroke-linecap="round"/>
<path d="M222 352C294 360 312 316 288 268C272 236 280 204 294 176" fill="none" stroke="#ff5f7e" stroke-width="20" stroke-linecap="round"/>
<g stroke="#ffd9a0" stroke-width="5" stroke-linecap="round"><path d="M285 330L305 342M294 296L314 294M280 258L300 250M274 226L296 224M280 196L303 200"/></g>
<g transform="translate(300 166) rotate(17)"><path d="M-15 10L-20-42Q0-54 20-42L15 10Z" fill="#a8602c"/><path d="M-15 10L-20-42Q-8-49 0-49L-3 10Z" fill="#c67a3d"/>
<g stroke="#7b4119" stroke-width="4"><path d="M-17-8H-28M-19-30H-30M17-8H28M19-30H30"/></g>
<circle class="peg" cx="-31" cy="-8" r="8" fill="${COL[0]}"/><circle class="peg" cx="-33" cy="-30" r="8" fill="${COL[1]}"/><circle class="peg" cx="33" cy="-30" r="8" fill="${COL[2]}"/><circle class="peg" cx="31" cy="-8" r="8" fill="${COL[3]}"/></g></g>
<g class="body"><path d="M160 170C218 170 232 214 218 248C212 264 250 280 250 326C250 372 212 394 160 394C108 394 70 372 70 326C70 280 108 264 102 248C88 214 102 170 160 170Z" fill="#ff5f7e"/>
<path d="M160 394C108 394 70 372 70 326C70 306 77 292 86 281C80 340 130 372 200 368C222 366 238 356 247 346C238 378 204 394 160 394Z" fill="#dd3f66"/>
<path d="M160 190C200 190 208 220 198 246C194 262 226 284 226 322C226 358 198 374 160 374C122 374 94 358 94 322C94 284 126 262 122 246C112 220 120 190 160 190Z" fill="#ffcf87"/>
<path d="M160 374C122 374 94 358 94 322C94 312 97 303 101 295C106 340 150 356 216 350C206 366 186 374 160 374Z" fill="#f0b05c"/>
<ellipse cx="118" cy="391" rx="34" ry="15" fill="#fff4e6"/><ellipse cx="204" cy="391" rx="34" ry="15" fill="#fff4e6"/><g stroke="#e4b9b0" stroke-width="3" stroke-linecap="round"><path d="M108 388V396M122 388V396M196 388V396M210 388V396"/></g>
<circle class="hole" cx="160" cy="280" r="29" fill="#e58d3c"/><circle cx="160" cy="280" r="23" fill="#4b1a35"/><circle class="glow" cx="160" cy="280" r="23" fill="#ffd34d" opacity="0"/>
<rect x="124" y="343" width="72" height="11" rx="5" fill="#8b4a20"/>
<g class="strings">${[0, 1, 2, 3].map(i => `<g class="str" data-s="${i}"><path class="hit" d="M${136 + i * 16} 200V346" stroke="transparent" stroke-width="16"/><path class="wire" d="M${136 + i * 16} 200V346" stroke="${COL[i]}" stroke-width="${[4, 5.5, 4.8, 4][i]}" stroke-linecap="round"/></g>`).join('')}</g></g>
<g class="armL"><path d="M106 216C78 232 62 252 60 280" fill="none" stroke="#dd3f66" stroke-width="28" stroke-linecap="round"/><path d="M106 214C80 230 66 250 64 276" fill="none" stroke="#ff5f7e" stroke-width="21" stroke-linecap="round"/><circle cx="60" cy="286" r="18" fill="#fff4e6"/><g stroke="#e4b9b0" stroke-width="3" stroke-linecap="round"><path d="M54 294V301M62 296V302"/></g></g>
<g class="armR"><path d="M214 216C242 232 258 252 260 280" fill="none" stroke="#dd3f66" stroke-width="28" stroke-linecap="round"/><path d="M214 214C240 230 254 250 256 276" fill="none" stroke="#ff5f7e" stroke-width="21" stroke-linecap="round"/><circle cx="260" cy="286" r="18" fill="#fff4e6"/><g stroke="#e4b9b0" stroke-width="3" stroke-linecap="round"><path d="M258 296V302M266 294V301"/></g></g>
<g class="neckw">${w('neck')}</g>
<g class="head"><g class="earL"><path d="M74 88C62 50 62 24 70 6C96 12 120 28 134 48Z" fill="#ff5f7e"/><path d="M84 70C77 50 77 36 80 26C96 32 108 42 116 52Z" fill="#ffcf5c"/></g>
<g class="earR"><path d="M246 88C262 56 268 34 262 14C234 14 206 28 188 48Z" fill="#dd3f66"/><path d="M262 14C278 24 288 46 280 62C268 54 250 44 236 24Z" fill="#ff8fa3"/></g>
<path d="M160 38C222 38 262 72 262 116C262 162 220 188 160 188C100 188 58 162 58 116C58 72 98 38 160 38Z" fill="#ff5f7e"/>
<path d="M160 188C100 188 58 162 58 116C58 104 61 93 66 84C70 142 130 168 190 162C220 159 244 148 257 136C247 168 210 188 160 188Z" fill="#dd3f66" opacity=".75"/>
<g fill="none" stroke="#c72f58" stroke-width="7" stroke-linecap="round"><path d="M147 60Q160 68 173 60M143 47Q160 57 177 47"/></g>
<ellipse cx="160" cy="146" rx="38" ry="27" fill="#fff4e6"/>
<ellipse cx="89" cy="142" rx="14" ry="9" fill="#ffb3a7"/><ellipse cx="231" cy="142" rx="14" ry="9" fill="#ffb3a7"/>
<g class="eyes"><g class="eye"><ellipse cx="122" cy="109" rx="22" ry="25" fill="#fff"/><g class="iris"><circle cx="124" cy="111" r="17" fill="#0fb5a6"/><circle cx="124" cy="111" r="10.5" fill="#0b2f36"/><circle cx="130" cy="104" r="5" fill="#fff"/></g></g>
<g class="eye"><ellipse cx="198" cy="109" rx="22" ry="25" fill="#fff"/><g class="iris"><circle cx="196" cy="111" r="17" fill="#ffb800"/><circle cx="196" cy="111" r="10.5" fill="#0b2f36"/><circle cx="202" cy="104" r="5" fill="#fff"/></g></g></g>
<g class="happy" fill="none" stroke="#0b2f36" stroke-width="7" stroke-linecap="round"><path d="M102 114Q122 88 142 114M178 114Q198 88 218 114"/></g>
<path d="M150 131H170Q168 141 160 143Q152 141 150 131Z" fill="#0b2f36"/>
<path class="smile" d="M141 150Q151 161 160 149Q169 161 179 150" fill="none" stroke="#0b2f36" stroke-width="4.5" stroke-linecap="round"/>
<g class="mouth"><ellipse cx="160" cy="159" rx="13" ry="12" fill="#7a1836"/><ellipse cx="160" cy="166" rx="8" ry="5" fill="#ff8fa3"/></g>
<g fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M64 136L24 128M66 150L28 156M256 136L296 128M254 150L292 156"/></g>
${w('eyes')}${w('top')}${w('ear')}</g></svg>`;
  }

  // Укулеле в рост: голова сверху, струны слева направо соль-до-ми-ля.
  function uke(cls = '') {
    const X = [84, 95, 106, 117], P = [[62, 84], [58, 46], [142, 46], [138, 84]];
    return `<svg class="uke ${cls}" viewBox="0 0 200 560" role="img" aria-label="Укулеле">
<g data-p="body"><path d="M100 288C150 288 168 318 158 352C154 368 186 388 186 446C186 506 148 540 100 540C52 540 14 506 14 446C14 388 46 368 42 352C32 318 50 288 100 288Z" fill="#a8602c"/>
<path d="M100 296C143 296 160 322 150 352C145 372 178 392 178 446C178 500 143 532 100 532C57 532 22 500 22 446C22 392 55 372 50 352C40 322 57 296 100 296Z" fill="#ffc271"/><path d="M100 532C57 532 22 500 22 446C22 430 25 417 30 406C34 474 90 512 168 484C154 516 128 532 100 532Z" fill="#eda04a"/></g>
<g data-p="hole"><circle cx="100" cy="392" r="35" fill="#fff" opacity=".01"/><circle cx="100" cy="392" r="31" fill="#d9772f"/><circle cx="100" cy="392" r="25" fill="#3d1a26"/></g>
<rect x="66" y="478" width="68" height="13" rx="6" fill="#6e3513"/>
<g data-p="head"><path d="M74 122L64 24Q100 2 136 24L126 122Z" fill="#8a4a1e"/><path d="M80 116L71 28Q100 11 118 18L104 116Z" fill="#a8602c"/></g>
<g data-p="neck"><path d="M76 118H124L128 366H72Z" fill="#6e3513"/></g>
<rect x="75" y="116" width="50" height="7" rx="2" fill="#fff4e6"/>
<g data-p="frets">${[152, 184, 214, 242, 268, 292, 314, 334].map((y, i) => `<path d="M${75 - i * .4} ${y}H${125 + i * .4}" stroke="#ffe9c4" stroke-width="4.5"/><path d="M70 ${y}H130" stroke="#fff" stroke-opacity=".01" stroke-width="16"/>`).join('')}</g>
<g data-p="strings">${X.map((x, i) => `<g class="str" data-s="${i}"><path class="hit" d="M${x} 120V482" stroke="transparent" stroke-width="11"/><path class="wire" d="M${x} 120V482" stroke="${COL[i]}" stroke-width="3.4"/></g>`).join('')}</g>
<g fill="none">${X.map((x, i) => `<path d="M${x} 119L${[80, 88, 112, 120][i]} ${P[i][1]}" stroke="${COL[i]}" stroke-width="3"/>`).join('')}</g>
<g data-p="pegs">${P.map(([x, y], i) => `<g class="upeg" data-s="${i}"><path d="M${i < 2 ? x + 18 : x - 18} ${y}H${x + (i < 2 ? -14 : 14)}" stroke="#d8d8d8" stroke-width="6"/><circle cx="${[80, 88, 112, 120][i]}" cy="${y}" r="5" fill="#eee"/><g class="knob"><ellipse cx="${x + (i < 2 ? -24 : 24)}" cy="${y}" rx="13" ry="16" fill="${COL[i]}"/><path d="M${x + (i < 2 ? -24 : 24)} ${y - 9}V${y + 9}" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/></g></g>`).join('')}</g></svg>`;
  }
  const inner = s => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

  // Кот держит укулеле (вид спереди: гриф от зрителя вправо, струна соль сверху).
  function hold(step) {
    return `<svg class="hold" viewBox="0 -24 400 480" role="img" aria-label="Дзынь держит укулеле">
<path d="M66 392H258V412H66ZM84 412H104V452H84ZM220 412H240V452H220Z" fill="#8a4a1e"/>
<g transform="translate(0 6)">${inner(cat([])).replace(/<g class="tail">[\s\S]*?<g class="body">/, '<g class="body">').replace(/<g class="arm[LR]">[\s\S]*?<\/g><\/g>/g, '')}</g>
<g transform="translate(-2 0)"><g transform="rotate(66 160 300) translate(105 90) scale(.56)">${inner(uke())}</g></g>
<g class="${step === 1 ? 'mark' : ''}"><path d="M84 222C52 244 58 290 112 292" fill="none" stroke="#dd3f66" stroke-width="28" stroke-linecap="round"/><path d="M84 220C54 242 62 284 110 288" fill="none" stroke="#ff5f7e" stroke-width="20" stroke-linecap="round"/><circle cx="122" cy="290" r="18" fill="#fff4e6"/></g>
<g class="${step === 2 ? 'mark' : ''}"><path d="M226 216C262 220 284 230 282 252" fill="none" stroke="#dd3f66" stroke-width="28" stroke-linecap="round"/><path d="M226 214C260 218 280 228 278 248" fill="none" stroke="#ff5f7e" stroke-width="20" stroke-linecap="round"/><circle cx="282" cy="250" r="18" fill="#fff4e6"/><path d="M274 239V250M284 238V250" stroke="#e4b9b0" stroke-width="3" stroke-linecap="round"/></g>
${step === 0 ? '<path class="arrow" d="M374 392V230M359 252L374 226L389 252" />' : ''}${step === 3 ? '<path class="arrow" d="M352 250Q372 218 362 182M344 194L361 178L374 199"/>' : ''}
</svg>`;
  }

  const FINGER = { 1: '#ee3b3b', 2: '#2f7de1', 3: '#1fa35b' };
  const FNAME = { 1: 'указательный', 2: 'средний', 3: 'безымянный' };
  // Левая рука тыльной стороной: так она лежит на столе.
  function hand(active = [1, 2, 3]) {
    const f = [[4, 30, 78, 66], [3, 60, 40, 104], [2, 92, 26, 118], [1, 124, 42, 102]];
    return `<svg class="hand" viewBox="0 0 210 236" role="img" aria-label="Левая рука: 1 указательный, 2 средний, 3 безымянный">
<path d="M140 180Q178 160 186 122" fill="none" stroke="#f3b48c" stroke-width="30" stroke-linecap="round"/>
<path d="M18 132H150V176Q146 230 84 230Q22 230 18 176Z" fill="#f9c49f"/>
${f.map(([n, x, y, h]) => `<g class="${active.includes(n) ? 'on' : 'off'}"><rect x="${x - 13}" y="${y - 13}" width="27" height="${h + 20}" rx="13" fill="#f9c49f"/>${n < 4 ? `<circle cx="${x}" cy="${y + 6}" r="13" fill="${active.includes(n) ? FINGER[n] : '#d9a587'}"/><text x="${x}" y="${y + 12}" text-anchor="middle" fill="#fff" font-weight="800" font-size="17">${n}</text>` : ''}</g>`).join('')}</svg>`;
  }

  // Схема аккорда на грифе.
  function chord(id, shapes, small) {
    const X = [34, 72, 110, 148], Y = f => 44 + f * 52;
    const s = shapes[id];
    return `<svg class="chord ${small ? 'small' : ''}" viewBox="0 0 182 ${small ? 218 : 232}" role="img" aria-label="Аккорд ${id}">
<rect x="18" y="36" width="146" height="170" rx="6" fill="#6e3513"/><rect x="16" y="34" width="150" height="10" rx="4" fill="#fff4e6"/>
${[1, 2, 3].map(f => `<path d="M18 ${Y(f)}H164" stroke="#ffe9c4" stroke-width="5"/><text x="8" y="${Y(f) - 20}" text-anchor="middle" font-size="14" font-weight="700" fill="#0b3a44">${f}</text>`).join('')}
${X.map((x, i) => `<g class="str" data-s="${i}"><path class="hit" d="M${x} 44V206" stroke="transparent" stroke-width="34"/><path class="wire" d="M${x} 40V206" stroke="${COL[i]}" stroke-width="${[4, 6, 5, 4][i]}"/></g><g transform="translate(${x} 18) scale(.72)">${ICON[i]}</g>`).join('')}
${s.dots.map(([st, fr, fg], k) => `<g class="dot" style="--d:${k * .45}s" transform="translate(${X[st]} ${Y(fr) - 22})"><g><circle r="18" fill="${FINGER[fg]}" stroke="#fff" stroke-width="3.5"/><text y="7" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">${fg}</text></g></g>`).join('')}</svg>`;
  }

  const palm = '<path d="M0 0Q-6-30 4-56" fill="none" stroke="#a8602c" stroke-width="8" stroke-linecap="round"/><g fill="#1fa35b"><path d="M4-56Q-24-74-38-48Q-16-58 4-56Q-14-44-16-26Q0-44 4-56Q28-76 42-50Q20-58 4-56Q22-46 24-28Q6-44 4-56"/></g><path d="M4-56Q-24-74-38-48Q-16-58 4-56Q28-76 42-50" fill="none" stroke="#17834a" stroke-width="3"/>';
  const THING = {
    hut: '<path d="M-26 0V-24H26V0Z" fill="#ffcf87"/><path d="M-38-22L0-58L38-22Z" fill="#dd3f66"/><path d="M0-58L38-22H12Z" fill="#b92a4f"/><path d="M-8 0V-16Q0-24 8-16V0Z" fill="#6e3513"/>',
    chair: '<path d="M-22-60H-14V0H-22ZM14-28H22V0H14ZM-22-32H24V-23H-22Z" fill="#a8602c"/><path d="M-22-60H-12V-34H-22Z" fill="#c67a3d"/><path d="M-20-40H22V-32H-20Z" fill="#ff5f7e"/>',
    peg: '<path d="M-5 0H5V-30H-5Z" fill="#d8d8d8"/><ellipse cy="-42" rx="24" ry="17" fill="#ffb800"/><path d="M-13-42H13" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
    strings: COL.map((c, i) => `<path d="M${-24 + i * 16} 0V${-34 - i * 7}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`).join(''),
    paw: '<g fill="#fff4e6"><ellipse cy="-16" rx="19" ry="16"/><circle cx="-22" cy="-34" r="8"/><circle cx="-8" cy="-45" r="8.5"/><circle cx="9" cy="-45" r="8.5"/><circle cx="23" cy="-34" r="8"/></g><ellipse cy="-15" rx="11" ry="9" fill="#ff8fa3"/>',
    mouse: '<path d="M24-10Q48-8 44-30" fill="none" stroke="#c98a95" stroke-width="4" stroke-linecap="round"/><ellipse cy="-15" rx="27" ry="16" fill="#8fa9b3"/><circle cx="-16" cy="-32" r="10" fill="#8fa9b3"/><circle cx="-16" cy="-32" r="5.5" fill="#ffb3a7"/><circle cx="-18" cy="-16" r="2.6" fill="#0b2f36"/><circle cx="-28" cy="-12" r="3" fill="#dd3f66"/>',
    note: '<path d="M-14-10V-52L20-60V-18" fill="none" stroke="#dd3f66" stroke-width="7" stroke-linejoin="round"/><ellipse cx="-22" cy="-9" rx="11" ry="8.5" fill="#dd3f66"/><ellipse cx="12" cy="-17" rx="11" ry="8.5" fill="#dd3f66"/>',
    moon: '<path d="M10-62A31 31 0 1 0 24-10A26 26 0 0 1 10-62Z" fill="#ffe9a8"/>',
    tree: '<path d="M-5 0H5V-12H-5Z" fill="#6e3513"/><path d="M-32-10L0-42L32-10Z" fill="#17834a"/><path d="M-25-30L0-58L25-30Z" fill="#1fa35b"/><path d="M-17-48L0-72L17-48Z" fill="#2cbf70"/><circle cy="-73" r="6" fill="#ffc72e"/><circle cx="-12" cy="-19" r="4.5" fill="#ff5f7e"/><circle cx="10" cy="-27" r="4.5" fill="#ffc72e"/><circle cx="3" cy="-46" r="4" fill="#ff5f7e"/>',
    star: '<path d="M0-66L10-42L36-40L16-23L22 2L0-12L-22 2L-16-23L-36-40L-10-42Z" fill="#ffc72e"/><path d="M0-66L10-42L36-40L16-23L22 2L0-12Z" fill="#f0a500"/>',
  };
  const chordFlag = t => `<path d="M-20 0V-58" stroke="#6e3513" stroke-width="7" stroke-linecap="round"/><path d="M-17-60H34L24-42L34-24H-17Z" fill="#ff5f7e"/><text x="4" y="-34" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${t}</text>`;
  const island = (art, k) => `<svg viewBox="-90 -96 180 140" aria-hidden="true"><ellipse cy="14" rx="84" ry="25" fill="#8fe3dc" opacity=".65"/><path d="M-70 8C-62-14-30-16 0-15C34-16 62-12 70 8C62 26-62 26-70 8Z" fill="#f2bd5b"/><path d="M-66 4C-58-14-30-16 0-15C34-16 58-12 66 4C52 15-52 15-66 4Z" fill="#ffe2a0"/><g transform="translate(${k % 2 ? -44 : 44} 0) scale(${k % 2 ? .82 : -.82} .82)">${palm}</g><g transform="translate(${k % 2 ? 12 : -12} 2)">${THING[art] || chordFlag(art)}</g></svg>`;
  const star = on => `<svg class="star ${on ? 'on' : ''}" viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-17L5-6L17-5L8 3L11 15L0 9L-11 15L-8 3L-17-5L-5-6Z"/></svg>`;
  const UI = {
    play: '<path d="M-7-11L12 0L-7 11Z" fill="currentColor"/>', next: '<path d="M-10 0H9M1-9L10 0L1 9" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>',
    home: '<path d="M-12 1L0-11L12 1M-8-1V11H8V-1" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    ear: '<path d="M-8-1A8 8 0 1 1 8-1C8 5 2 6 2 10A5 5 0 0 1-6 11M-3-1A3 3 0 1 1 3-1" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
    say: '<path d="M-12-4H-6L1-10V10L-6 4H-12Z" fill="currentColor"/><path d="M6-5Q10 0 6 5M10-9Q17 0 10 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    close: '<path d="M-8-8L8 8M8-8L-8 8" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>',
    lock: '<rect x="-9" y="-3" width="18" height="14" rx="4" fill="currentColor"/><path d="M-5-3V-7A5 5 0 0 1 5-7V-3" fill="none" stroke="currentColor" stroke-width="3.4"/>',
  };
  const ui = n => `<svg class="ui" viewBox="-18 -18 36 36" aria-hidden="true">${UI[n]}</svg>`;

  root.Art = { COL, icon, ICON, cat, uke, hold, hand, chord, island, star, ui, WEAR, SLOT, FINGER, FNAME };
})(window);
