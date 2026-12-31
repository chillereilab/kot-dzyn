// Программа: 10 миров по 6 уроков. В каждом уроке есть повтор пройденного и игра на настоящей укулеле.
(function (root) {
  const p = (id, ask) => ({ t: 'part', id, ask }), echo = (...seq) => ({ t: 'echo', seq }), bub = (n, o) => ({ t: 'bub', n, ...o });
  const names = (...seq) => ({ t: 'names', seq }), strum = (n, o) => ({ t: 'strum', n, ...o }), lane = (pat, o) => ({ t: 'lane', pat, ...o }), rear = (ans, ...o) => ({ t: 'rear', ans, opts: [ans, ...o] });
  const chord = id => ({ t: 'chord', id }), place = id => ({ t: 'place', id }), jump = (pair, o) => ({ t: 'jump', pair, ...o }), guess = (ans, ...o) => ({ t: 'gchord', ans, opts: [ans, ...o] });
  const cell = (...frets) => ({ t: 'cell', frets }), tune = (id, o) => ({ t: 'tune', id, ...o }), mel = (id, ask) => ({ t: 'mel', id, ask }), fix = (id, line, bad, by, ask) => ({ t: 'fix', id, line, bad, by, ask });
  const picks = (pk, chords, o) => ({ t: 'picks', pk, chords, ...o }), CGAF = ['C', 'G', 'Am', 'F'], ISLE = 'D DU -U DU';
  const spy = (...chords) => ({ t: 'spy', chords }), call = (...pats) => ({ t: 'call', pats }), jam = o => ({ t: 'jam', ...o });
  const HI = { t: 'hello' }, TUNE = { t: 'tuner', why: false }, REST = { t: 'rest' };
  // Сначала переборы: ноты по одной звучат красиво и на открытых струнах, и с первым аккордом. Бои начинаются с пятого острова.
  const OPEN = ['open'], FOUR = ['C', 'Am', 'F', 'G7'];
  const WORLDS = [
    { name: 'Лагуна', cat: 'siam', ratio: 968 / 1536, nodes: [[390, 1344], [683, 1164], [351, 944], [649, 754], [311, 531], [640, 370]], size: [968, 1536], lessons: [
      { name: 'Усы-струны', item: 'straw', steps: root.Lesson.list },
      { name: 'Части укулеле', item: 'glasses', steps: [HI, p('head', 'parts'), p('neck'), p('hole'), bub(6), p('body'), p('frets'), p('pegs'), names(1, 3, 0), echo(1, 3)] },
      { name: 'Как держать', item: 'lei', steps: [HI, { t: 'hold' }, { t: 'statue' }, names(0, 2, 1, 3), p('neck'), p('pegs'), echo(0, 1, 2), bub(8)] },
      { name: 'Настройка', item: 'pearls', steps: [HI, p('pegs'), bub(8), { t: 'tuner', why: true }, names(3, 0, 1, 2), echo(3, 2, 1)] },
      { name: 'Имена струн', item: 'mask', steps: [HI, bub(8), names(1, 0, 3, 2, 1), echo(0, 2, 0), bub(8, { plain: true }), names(3, 1, 2, 0, 3), picks('ladder', OPEN, { ask: 'k_ladder', learn: true, bars: 2, bpm: 50 })] },
      { name: 'Эхо', item: 'crown', steps: [HI, TUNE, { ...echo(1, 3), ask: 'echo1' }, echo(0, 2, 3), picks('ladder', OPEN, { bars: 3, bpm: 54 }), { ...echo(1, 2, 3), ask: 'echo2' }, echo(0, 2, 0, 2), jam({ bars: 8 }), { t: 'song' }] }] },
    { name: 'Пляж переборов', cat: 'brit', nodes: [[680, 1235], [310, 1060], [690, 845], [340, 660], [700, 450], [410, 290]], lessons: [
      { name: 'Перебор «Лесенка»', item: 'nightcap', steps: [HI, TUNE, names(0, 1, 2, 3), { t: 'rhand' }, picks('ladder', OPEN, { ask: 'k_ladder', learn: true, bars: 2, bpm: 52 }), bub(8, { quick: true }), picks('ladder', OPEN, { bpm: 60 })] },
      { name: 'Пальчики', item: 'hibiscus', steps: [HI, p('frets'), { t: 'fing' }, { ...cell(1, 3, 2), ask: 'm_num' }, { t: 'press' }, picks('ladder', OPEN, { bars: 3, bpm: 60 }), { t: 'fing' }, cell(3, 1, 4, 2)] },
      { name: 'Аккорд до', item: 'captain', steps: [HI, TUNE, cell(3, 2), chord('C'), REST, place('C'), picks('ladder', ['C'], { bars: 2, bpm: 52 }), names(3, 1, 0), picks('ladder', ['C'], { bars: 3, bpm: 58 })] },
      { name: 'Котик спит', item: 'bell', steps: [HI, place('C'), picks('ladder', ['C'], { bars: 2, bpm: 56 }), echo(0, 1, 2, 3), tune('kotik', { pk: 'ladder', tempo: [.65, .85] })] },
      { name: 'Ля минор', item: 'leaves', steps: [HI, TUNE, place('C'), chord('Am'), REST, place('Am'), { t: 'mood', ans: 'Am', ask: true }, { t: 'mood', ans: 'C' }, picks('ladder', ['Am'], { bars: 2, bpm: 56 }), picks('ladder', ['C', 'Am'], { bpm: 56 })] },
      { name: 'Мягкие лапки', item: 'shells', steps: [HI, TUNE, place('C'), place('Am'), jump(['C', 'Am'], { n: 4 }), { ...guess('Am', 'C'), ask: true }, tune('lull', { pk: 'ladder', soft: true, tempo: [.75, .95] })] }] },
    { name: 'Джунгли', cat: 'tux', nodes: [[655, 1195], [355, 1045], [655, 850], [365, 665], [650, 465], [385, 290]], lessons: [
      { name: 'Прыжки', item: 'goggles', steps: [HI, place('Am'), names(2, 0, 3), jump(['C', 'Am'], { n: 6 }), { t: 'mood', ans: 'C', ask: true }, REST, picks('ladder', ['C', 'Am'], { bpm: 64 }), echo(3, 0, 2)] },
      { name: 'Перебор «Волны»', item: 'moonpend', steps: [HI, TUNE, { t: 'rhand' }, picks('waves', OPEN, { ask: 'k_waves', learn: true, bars: 2, bpm: 34 }), place('C'), picks('waves', ['C'], { bars: 3, bpm: 38 }), picks('waves', ['C', 'Am'], { bpm: 40 })] },
      { name: 'Аккорд фа', item: 'round', steps: [HI, TUNE, place('Am'), chord('F'), REST, place('F'), picks('ladder', ['F'], { bars: 2, bpm: 54 }), guess('C', 'Am'), picks('ladder', ['C', 'F'], { bpm: 56 })] },
      { name: 'Средний на месте', item: 'butterfly', steps: [HI, place('F'), jump(['Am', 'F'], { n: 4, keep: true }), names(0, 2, 1, 3), REST, jump(['C', 'F'], { n: 4 }), picks('waves', ['Am', 'F'], { bpm: 40 })] },
      { name: 'Соль септ', item: 'monocle', steps: [HI, TUNE, place('F'), chord('G7'), REST, place('G7'), picks('ladder', ['G7'], { bars: 2, bpm: 54 }), guess('F', 'Am'), place('Am'), picks('ladder', ['F', 'G7'], { bpm: 54 })] },
      { name: 'Кот танцует на песке', item: 'medal', steps: [HI, place('G7'), jump(['C', 'G7'], { n: 4 }), REST, { t: 'mood', ans: 'Am', ask: true }, picks('waves', ['C', 'G7'], { learn: true, bpm: 42 }), tune('waltz', { pk: 'waves', tempo: [.38, .5] })] }] },
    { name: 'Водопад', cat: 'calico', nodes: [[665, 1195], [370, 1070], [650, 940], [370, 820], [640, 680], [360, 565]], lessons: [
      { name: 'Угадай аккорд', item: 'wizard', steps: [HI, TUNE, { ...guess('C', 'Am'), ask: true }, guess('F', 'C'), guess('G7', 'Am'), spy('C', 'Am', 'F', 'G7'), place('G7'), guess('F', 'C', 'G7'), picks('ladder', ['C', 'F', 'G7', 'C'], { bpm: 60 })] },
      { name: 'Звёздочка', item: 'stars', steps: [HI, place('C'), place('F'), place('G7'), jump(['C', 'F', 'C', 'G7'], { n: 4 }), echo(0, 2, 1, 3), tune('star', { pk: 'ladder', tempo: [.75, 1] })] },
      { name: 'Перебор «Щипок»', item: 'crab', steps: [HI, TUNE, { t: 'rhand' }, picks('pinch', OPEN, { ask: 'k_pinch', learn: true, bars: 2, bpm: 50 }), picks('pinch', ['C'], { bars: 2, bpm: 54 }), place('Am'), picks('pinch', FOUR, { bpm: 54 }), tune('lull', { pk: 'pinch', soft: true, tempo: [.75, 1] })] },
      { name: 'Песня на одной струне', item: 'octopus', steps: [HI, TUNE, { ...cell(3, 2), ask: 'm_num' }, bub(10, { quick: true, plain: true }), mel('step', 'm_one'), place('Am'), fix('sun', 0, 4, -2, true)] },
      { name: 'Шажки по ладам', item: 'tie', steps: [HI, { ...cell(1, 3, 2, 4), ask: 'm_num' }, mel('step', 'm_two'), guess('G7', 'C'), jump(['C', 'Am', 'F'], { n: 3 }), fix('step', 0, 2, 3, true), picks('waves', ['C', 'F'], { bpm: 44 })] },
      { name: 'Хвост и волна', item: 'lights', steps: [HI, place('C'), place('Am'), place('F'), place('G7'), picks('ladder', FOUR, { bpm: 64 }), tune('tail', { pk: 'ladder', tempo: [.7, .95] })] }] },
    { name: 'Вулкан', cat: 'coon', nodes: [[710, 1145], [330, 965], [680, 855], [330, 710], [710, 600], [315, 475]], lessons: [
      { name: 'Гладим вниз', item: 'bow', steps: [{ ...HI, say: 'b_new' }, TUNE, names(0, 3, 1), strum(5, { ask: 'd_how' }), lane('D D D D | D D D D', { ask: 'd_go', learn: true, bpm: 66 }), place('C'), strum(4, { id: 'C' }), lane('D D D D | D D D D', { chords: ['C'], bpm: 62 }), lane('D D D D | D D D D | D D D D | D D D D', { chords: ['C', 'Am'], bpm: 58 })] },
      { name: 'Гладим вверх', item: 'pirate', steps: [HI, strum(4, { id: 'F' }), strum(4, { up: true, ask: 'u_how' }), lane('DU DU | DU DU', { arrows: true, ask: 'u_mix', learn: true, bpm: 56 }), echo(1, 2, 0), lane('D DU D DU', { arrows: true, bpm: 60 }), jump(['C', 'F'], { n: 6 }), lane('D D DU DU | D D DU DU', { arrows: true, chords: ['C'], bpm: 60 })] },
      { name: 'Кот и мышка', item: 'kerchief', steps: [HI, strum(4), lane('D D DU D | D D DU D', { cards: true, learn: true, bpm: 64 }), names(3, 2, 0), lane('DU D D D | DU D D D', { bpm: 66 }), bub(8, { plain: true }), lane('D D DU D | D D DU D', { chords: ['Am', 'F'], bpm: 60 })] },
      { name: 'Кот уснул', item: 'sleep', steps: [HI, TUNE, lane('D D DU D | D DU D D', { bpm: 70 }), lane('D D D - | D D D -', { ask: 'r_sleep', learn: true, bpm: 68 }), echo(3, 0, 2), lane('D - DU D | D DU D -', { bpm: 66 }), place('C'), tune('kotik')] },
      { name: 'Свой ритм', item: 'chef', steps: [HI, strum(3), strum(3, { up: true }), { ...rear('D - D D', 'D D - D'), ask: true }, call('D D D D', 'D DU D D'), lane('D DU - D | D DU - D', { bpm: 66 }), { t: 'rbuild' }, jump(['C', 'F', 'G7'], { n: 6 }), { t: 'rbuild' }] },
      { name: 'Танец котов', item: 'hearts', steps: [HI, TUNE, rear('DU D DU D', 'D DU D DU'), lane('D D DU D', { bpm: 72 }), jump(FOUR, { n: 8 }), { t: 'dance', pat: 'D D DU D | D D DU D | D - DU D | DU DU D -', bpm: 80 }, tune('tail')] }] },
    { name: 'Новогодний луау', nodes: [[342, 1221], [654, 1090], [389, 900], [650, 786], [384, 631], [643, 522]], lessons: [
      { name: 'Дзынь-дзынь, Новый год!', item: 'santa', steps: [HI, TUNE, jump(['C', 'F', 'C', 'G7'], { n: 8 }), rear('D D D -', 'D - D D'), guess('G7', 'F'), tune('ny', { intro: 'ny1' })] },
      { name: 'Снежинки', item: 'snowglasses', steps: [HI, place('G7'), jump(['F', 'G7', 'C'], { n: 6 }), echo(1, 2, 0, 3), tune('snow', { intro: 'ny2' })] },
      { name: 'Пальма-ёлка', item: 'antlers', steps: [HI, TUNE, jump(FOUR, { n: 8 }), fix('sun', 1, 5, 3, true), tune('palm')] },
      { name: 'Свой бой', item: 'holly', steps: [HI, strum(3), strum(3, { up: true }), rear('D DU D DU', 'D D DU DU', 'DU D DU D'), { t: 'rbuild', arrows: true, song: 'tail' }] },
      { name: 'Репетиция', item: 'fur', steps: [HI, TUNE, jump(['C', 'F', 'G7'], { n: 6 }), guess('C', 'F', 'Am'), { t: 'reh' }] },
      { name: 'Концерт', item: 'laurel', steps: [HI, TUNE, place('C'), place('G7'), { t: 'concert' }] }] },
    { name: 'Риф', cat: 'bengal', nodes: [[668, 1215], [350, 1030], [655, 835], [368, 630], [655, 455], [412, 270]], lessons: [
      { name: 'Аккорд соль', item: 'headphones', steps: [HI, TUNE, place('C'), chord('G'), REST, place('G'), picks('ladder', ['C', 'G'], { bpm: 66 }), jump(['C', 'G'], { n: 6 }), lane('D D D D | D D D D | D D D D | D D D D', { chords: ['C', 'G'], bpm: 56 })] },
      { name: 'Ми минор', item: 'cinema', steps: [HI, TUNE, place('G'), chord('Em'), REST, place('Em'), picks('pinch', ['Am', 'Em'], { bpm: 60 }), jump(['G', 'Em'], { n: 6 }), guess('Em', 'G'), tune('whale', { pk: 'pinch' })] },
      { name: 'Островной бой', item: 'shark', steps: [HI, strum(3), strum(3, { up: true }), lane(`${ISLE} | ${ISLE}`, { arrows: true, ask: 'is_how', learn: true, bpm: 52 }), place('G'), { ...rear(ISLE, 'D D D D', 'DU DU DU DU'), arrows: true }, lane(`${ISLE} | ${ISLE}`, { arrows: true, chords: ['C'], bpm: 64 }), tune('kotik', { pat: ISLE })] },
      { name: 'Четыре волшебных аккорда', item: 'guitarpick', steps: [HI, place('Em'), jump(CGAF, { n: 8 }), REST, tune('capt', { pk: 'ladder' }), lane('D D DU DU | D D DU DU | D D DU DU | D D DU DU', { chords: CGAF, ask: 'mg_how', bpm: 60 }), tune('capt', { pat: ISLE })] },
      { name: 'Вальс', item: 'jabot', steps: [HI, TUNE, lane('D D D | D D D | D D D', { meter: 3, ask: 'wz_how', learn: true, bpm: 92 }), place('G7'), lane('D DU DU | D DU DU | D DU DU', { meter: 3, bpm: 80 }), jump(['C', 'G7'], { n: 6 }), tune('waltz', { pat: 'D D D' })] },
      { name: 'Чик!', item: 'cap', steps: [HI, place('G'), lane('D X D X | D X D X', { arrows: true, ask: 'ch_how', learn: true, bpm: 60 }), jump(['F', 'G'], { n: 6 }), lane('DU X DU X | DU X DU X', { arrows: true, bpm: 60 }), tune('ny', { pat: 'D X D X' })] }] },
    { name: 'Лунная бухта', cat: 'moon', nodes: [[670, 1200], [330, 1010], [680, 840], [350, 650], [685, 485], [395, 345]], lessons: [
      { name: 'Кот и волны', item: 'tophat', steps: [HI, TUNE, cell(3, 1, 2), echo(2, 1, 2), mel('ode', 'm_two'), REST, picks('inside', ['C', 'Am'], { learn: true, bpm: 48 })] },
      { name: 'Поймай ошибку', item: 'scarf', steps: [HI, TUNE, fix('sun', 1, 5, 3, true), fix('ode', 0, 5, 2), guess('F', 'G7', 'Am'), fix('step', 1, 6, -2), names(3, 0, 2, 1), fix('ode', 2, 3, -3), strum(4, { id: 'G7' })] },
      { name: 'Ре минор', item: 'party', steps: [HI, place('F'), chord('Dm'), REST, place('Dm'), picks('waves', ['Am', 'Dm'], { bpm: 56 }), jump(['C', 'Am'], { fast: true }), guess('Am', 'F'), jump(['Am', 'Dm'], { fast: true }), lane('D D DU D | D D DU D | D D DU D | D D DU D', { chords: ['C', 'Am', 'Dm', 'G7'], bpm: 58 })] },
      { name: 'Ля и ре', item: 'sombrero', steps: [HI, chord('A'), place('A'), chord('D'), REST, place('D'), picks('ladder', ['A', 'D'], { bpm: 64 }), jump(['A', 'D'], { n: 6 }), lane(`${ISLE} | ${ISLE} | ${ISLE} | ${ISLE}`, { arrows: true, chords: ['A', 'D'], bpm: 58 })] },
      { name: 'Код песни', item: 'sherlock', steps: [HI, TUNE, { t: 'code', id: 'capt', ask: true }, lane('D - - - | D - - - | D - - - | D - - -', { arrows: true, chords: CGAF, bpm: 66 }), { t: 'code', id: 'whale' }, lane('D D DU DU | D D DU DU | D D DU DU | D D DU DU', { arrows: true, chords: ['G', 'D', 'Em', 'C'], bpm: 60 }), place('D')] },
      { name: 'Любая песня', item: 'king', steps: [HI, TUNE, picks('inside', ['C', 'Am'], { bpm: 52 }), { t: 'mysong', ask: 'my_how', final: true }] }] },
    { name: 'Остров праздников', cat: 'cocoa', nodes: [[700, 1220], [312, 1040], [692, 860], [350, 672], [688, 472], [402, 288]], lessons: [
      { name: 'До септ', item: 'candy', steps: [HI, TUNE, place('F'), chord('C7'), REST, place('C7'), picks('pinch', ['C7', 'F'], { bpm: 60 }), jump(['C7', 'F'], { n: 6 }), lane('D DU D DU | D DU D DU | D DU D DU | D DU D DU', { arrows: true, chords: ['C', 'C7', 'F', 'F'], bpm: 60 })] },
      { name: 'Кот угадывает', item: 'cupcake', steps: [HI, TUNE, spy('C', 'Am', 'F', 'G7'), call('D D D D', 'D DU D D', 'D D - D'), guess('C7', 'G7', 'F'), jump(CGAF, { n: 8 }), spy('G', 'Em', 'Dm', 'C7')] },
      { name: 'С днём рождения', item: 'cake', steps: [HI, place('G7'), lane('D DU DU | D DU DU | D DU DU', { meter: 3, bpm: 84 }), jump(['C', 'G7', 'F'], { n: 6 }), tune('bday', { pk: 'waves', tempo: [.42, .55] }), tune('bday', { pat: 'D D D' })] },
      { name: 'Кот крадётся', item: 'balloons', steps: [HI, TUNE, mel('spider', 'sp_how'), cell(2, 3, 1), mel('sneak', 'sn_how'), fix('sneak', 0, 3, 2), call('D DU DU D', 'DU D - D')] },
      { name: 'Джем с котами', item: 'rainbow', steps: [HI, TUNE, bub(10, { quick: true, plain: true }), jam(), picks('inside', FOUR, { bpm: 56 }), call('D DU D DU', 'DU DU D -'), { t: 'rbuild', arrows: true, song: 'capt' }] },
      { name: 'Ёлочка у моря', item: 'rosette', steps: [HI, TUNE, place('C7'), { t: 'code', id: 'yolka', bars: 8 }, jump(['C', 'G7', 'F'], { n: 6 }), tune('yolka', { pk: 'ladder', tempo: [.6, .8] }), tune('yolka', { pat: 'D DU D DU' })] }] },
    { name: 'Остров мастеров', cat: 'peach', nodes: [[678, 1186], [366, 950], [654, 776], [362, 598], [636, 480], [418, 322]], lessons: [
      { name: 'Ля септ', item: 'note', steps: [HI, TUNE, place('D'), chord('A7'), REST, place('A7'), picks('pinch', ['D', 'A7'], { bpm: 62 }), jump(['A', 'A7', 'D'], { n: 6 }), spy('A', 'A7', 'D', 'G')] },
      { name: 'Кошачий блюз', item: 'shades', steps: [HI, TUNE, place('C7'), call('D DU D DU', 'D - DU D'), jump(['C', 'C7', 'F', 'G7'], { n: 8 }), lane('D DU D DU | D DU D DU | D DU D DU | D DU D DU', { arrows: true, chords: ['C', 'F', 'C', 'G7'], bpm: 70 }), tune('blues', { pat: 'D DU D DU' })] },
      { name: 'Ми септ', item: 'cape', steps: [HI, TUNE, place('Am'), chord('E7'), REST, place('E7'), picks('waves', ['Am', 'E7'], { bpm: 52 }), guess('E7', 'Am', 'Dm'), jump(['Am', 'E7'], { n: 6 })] },
      { name: 'Берёза', item: 'starband', steps: [HI, place('Dm'), place('E7'), { t: 'code', id: 'birch', bars: 6 }, jump(['Am', 'Dm', 'E7'], { n: 6 }), tune('birch', { pk: 'ladder', tempo: [.6, .8] }), tune('birch', { pat: 'D D DU D' })] },
      { name: 'Коты поют', item: 'fedora', steps: [HI, TUNE, jump(['C', 'C7', 'F', 'G7'], { n: 8 }), call('D D DU DU', 'DU D DU D', 'D DU - D'), lane('D D DU DU | D D DU DU | D D DU DU | D D DU DU', { arrows: true, chords: ['C', 'C7', 'F', 'G7'], bpm: 72 }), tune('saint', { pat: 'D D DU DU' })] },
      { name: 'Большой концерт', item: 'ukes', steps: [HI, TUNE, spy('C', 'E7', 'F', 'A7', 'Dm', 'G'), jam({ chords: CGAF }), place('E7'), place('C7'), { t: 'concert', big: true }] }] },
  ];
  const LESSONS = WORLDS.flatMap((w, i) => w.lessons.map((l, k) => ({ ...l, world: i, n: i * 6 + k })));
  // Номер первого урока с боем: до него новые аккорды и прыжки играем перебором.
  const GENTLE = LESSONS.findIndex(l => l.steps.some(s => s.t === 'strum'));
  root.Program = { WORLDS, LESSONS, GENTLE };
})(window);
