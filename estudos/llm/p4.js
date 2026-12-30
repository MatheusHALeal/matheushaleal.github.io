{
const $ = q => document.querySelector(q), ctl = $('#ctl'), leg = $('#leg');
let fim = 'caro', cena = '', sel = 4;
const PT = () => ['O', 'deputado', 'rejeitou', 'o', 'projeto', 'porque', 'ele', 'era', fim];
const EN = () => ['The', 'congressman', 'rejected', 'the', 'bill', 'because', fim === 'caro' ? 'it' : 'he', 'was', fim === 'caro' ? 'expensive' : 'against it'];
// o plano: [jeito de coisa, jeito de gente] de cada chave. Escolhidos por nós.
const CH = () => [[.1, .1], [.4, 2.1], [.3, .5], [.1, .1], [2.1, .4], [.1, .1], [.3, .3], [.1, .2], fim === 'caro' ? [.6, .1] : [.1, .6]];
const ANTES = [.3, .3], busca = () => fim === 'caro' ? [2, .3] : [.3, 2];
const soft = p => { const m = Math.max(...p), e = p.map(x => Math.exp(x - m)), s = e.reduce((a, b) => a + b); return e.map(x => x / s) };
const pontos = q => CH().map(k => k[0] * q[0] + k[1] * q[1]), pesos = q => soft(pontos(q).map(x => x / Math.SQRT2));
const VOLTA1 = soft([.1, .2, .6, .1, .2, .1, .3, 1, 3.2]);          // primeira rodada: quem responde a “o que dizem de mim?”
const TRAD = [[.9, .1], [.05, .95], [0, .05, .95], [0, 0, 0, .85, .15], [0, 0, .04, .08, .88], [0, 0, 0, 0, .05, .95], null, [0, 0, 0, 0, 0, 0, .1, .9], [0, 0, 0, 0, 0, 0, 0, .1, .9]];
const pesoIt = () => fim === 'caro' ? [0, .06, 0, 0, .33, 0, .43, 0, .18] : [0, .33, 0, 0, .06, 0, .43, 0, .18];

// duas colunas de palavras: esquerda e direita
const geo = (W, H) => { const al = Math.min(70, (H - 24) / 9), cel = W < 480, z = Math.min(28, al * .56, W / (cel ? 21 : 15)); return { al, z, y: i => 12 + (H - 24 - al * 9) / 2 + al * (i + .5), e: cel ? W * .37 : Math.max(150, W * .3), d: W - Math.max(118, W * .3) } };
const col = (g, L, lado, foco = -1, liga) => L.map((s, i) => ({ k: lado + i, t: 'x', x: lado === 'e' ? g.e : g.d, y: g.y(i) + g.z * .34, z: g.z, a: lado === 'e' ? 'd' : 'e', s, b: i === foco ? 600 : 400, c: i === foco ? COR.foco : COR.tinta, clica: liga ? () => liga(i) : null }));
const fios = (g, i, P, pre = 'f', c = COR.azul) => P.map((p, j) => p > .004 && ({ k: pre + j, t: 'f', x1: g.d - 12, y1: g.y(i), x2: g.e + 12, y2: g.y(j), w: Math.max(.8, p * 26), c, o: p < .05 ? .4 : 1 }));
const notas = (g, P, min = .1) => P.map((p, j) => p > min && ({ k: 'p' + j, t: 'x', x: 14, y: g.y(j) + 5, z: Math.min(17, g.z), s: pct(p), b: 600, c: COR.azul }));
const troca2 = [['caro', '…ele era caro'], ['contra', '…ele era contra']];

const plano = (W, H, q, extra = '') => {
  const lado = Math.min(W - 60, H - 64), u = lado / 2.35, ox = (W - lado) / 2 + 6, oy = (H + lado) / 2 - 12, X = v => ox + v * u, Y = v => oy - v * u, z = Math.min(20, W / 20), P = PT(), K = CH(), n2 = Math.hypot(...q), un = [q[0] / (n2 || 1), q[1] / (n2 || 1)];
  const rot = extra === 'nua' ? [] : extra === 'sombra' ? [1, 4] : [1, 2, 4, 8], r = [
    { k: 'ex', t: 'l', x1: ox, y1: oy, x2: X(2.3), y2: oy, w: 1.5 }, { k: 'ey', t: 'l', x1: ox, y1: oy, x2: ox, y2: Y(2.3), w: 1.5 },
    { k: 'tx', t: 'x', x: X(2.3), y: oy + 22, z: 16, a: 'd', s: 'jeito de coisa' }, { k: 'ty', t: 'x', x: ox + 10, y: Y(2.3) - 3, z: 16, s: 'jeito de gente' }];
  if (extra === 'sombra') {
    r.push({ k: 'reta', t: 'l', x1: ox, y1: oy, x2: X(un[0] * 2.3), y2: Y(un[1] * 2.3), w: 1.5, c: COR.foco, o: .5 });
    for (const i of [1, 4]) { const s = K[i][0] * un[0] + K[i][1] * un[1]; r.push({ k: 'so' + i, t: 'l', x1: X(K[i][0]), y1: Y(K[i][1]), x2: X(un[0] * s), y2: Y(un[1] * s), w: 2, o: .55 }, { k: 'sb' + i, t: 'l', x1: ox, y1: oy, x2: X(un[0] * s), y2: Y(un[1] * s), w: i === 4 ? 16 : 9, c: COR.azul, o: i === 4 ? .5 : .95 }) }
  }
  r.push({ k: 'seta', t: 'l', x1: ox, y1: oy, x2: X(q[0]), y2: Y(q[1]), w: extra === 'sombra' ? 1.5 : 5, c: COR.foco }, { k: 'pta', t: 'c', x: X(q[0]), y: Y(q[1]), r: extra === 'arrasta' ? 15 : 9, c: COR.foco });
  if (extra !== 'nua') K.forEach((k, i) => rot.includes(i) ? r.push({ k: 'pp' + i, t: 'c', x: X(k[0]), y: Y(k[1]), r: 6, c: COR.azul }, { k: 'pt' + i, t: 'x', x: i === 4 ? X(k[0]) : X(k[0]) + 12, y: Y(k[1]) + (i === 4 ? -16 : i === 8 ? (fim === 'caro' ? -9 : -6) : i === 2 ? (fim === 'contra' ? 17 : -3) : 6), a: i === 4 ? 'm' : 'e', z, s: P[i], b: 500 }) : r.push({ k: 'pp' + i, t: 'c', x: X(k[0]), y: Y(k[1]), r: 3.5, c: COR.azul, o: .5 }));
  r.inv = (px, py) => [Math.min(2.3, Math.max(0, (px - ox) / u)), Math.min(2.3, Math.max(0, (oy - py) / u))]; return r;
};
const matriz = (W, H) => {
  const P = PT(), mx = Math.min(110, W * .24), z = Math.min(17, W / 26), l = Math.min((W - mx - 20) / 9, (H - 90) / 9), x0 = mx + (W - mx - 12 - l * 9) / 2, y0 = 78, r = [];
  P.forEach((s, i) => { r.push({ k: 'e' + i, t: 'x', x: x0 - 8, y: y0 + l * (i + .5) + z * .34, z, a: 'd', s, c: i === 6 ? COR.foco : COR.tinta, b: i === 6 ? 600 : 400 });
    P.forEach((_, j) => r.push({ k: `m${i}-${j}`, t: 'r', x: x0 + j * l + 1.5, y: y0 + i * l + 1.5, w: l - 3, h: l - 3, rx: 2, c: j > i ? COR.tinta : i === 6 ? COR.foco : COR.azul, o: j > i ? .13 : 1, espera: j > i ? (j - i) * 50 : 0 })) });
  r.push({ k: 'mt', t: 'x', x: W < 480 ? 16 : x0, y: 32, z: Math.min(18, W / 23), s: 'Cada linha é uma palavra olhando.', b: 500 }, { k: 'mu', t: 'x', x: W < 480 ? 16 : x0, y: 56, z: Math.min(16, W / 25), s: 'Quadrado apagado: ainda não foi escrita.' }); return r;
};
const CENAS = {
  quem(W, H) { const g = geo(W, H), q = pesos(busca()); return [...fios(g, 6, q), ...col(g, PT(), 'e', fim === 'caro' ? 4 : 1), ...col(g, PT(), 'd', 6), ...notas(g, q, .12)] },
  aperto(W, H) {
    const g = geo(W, H), n = 5, l = Math.min(34, H / 14), x = (g.e + g.d) / 2 - l / 2, y0 = H / 2 - l * n / 2, L = PT(), R = EN();
    return [...L.map((_, i) => ({ k: 'f' + i, t: 'f', x1: x, y1: H / 2 + (i - 4) * l * .5, x2: g.e + 10, y2: g.y(i), w: 2, c: COR.tinta, o: .25 + .75 * i / 8 })), ...R.map((_, i) => ({ k: 'h' + i, t: 'f', x1: g.d - 10, y1: g.y(i), x2: x + l, y2: H / 2 + (i - 4) * l * .5, w: 2, c: COR.tinta, o: .45 })),
      ...Array.from({ length: n }, (_, i) => ({ k: 'bl' + i, t: 'r', x, y: y0 + i * l, w: l - 3, h: l - 3, rx: 3, c: COR.foco })), ...col(g, L, 'e').map((w, i) => ({ ...w, o: .35 + .65 * i / 8 })), ...col(g, R, 'd')];
  },
  olhar(W, H) { const g = geo(W, H), p = sel === 6 ? pesoIt() : TRAD[sel]; return [...fios(g, sel, p), ...col(g, PT(), 'e'), ...col(g, EN(), 'd', sel, i => { sel = i; P.mostra('olhar') }), ...notas(g, p)] },
  it(W, H) { const g = geo(W, H); return [...fios(g, 6, pesoIt()), ...col(g, PT(), 'e'), ...col(g, EN(), 'd', 6), ...notas(g, pesoIt())] },
  mesma(W, H) { const g = geo(W, H), p = Array(9).fill(1 / 9); return [...fios(g, 6, p), ...col(g, PT(), 'e'), ...col(g, PT(), 'd', 6), ...notas(g, p)] },
  papeis(W, H) {
    const m = 24, z = Math.min(24, W / 18), a = H / 3.2, L = [['ele', COR.foco, 'Busca:', 'o que dizem de mim?'], [fim, COR.azul, 'Chave:', 'digo como algo é'], [fim, COR.azul, 'Valor:', fim === 'caro' ? 'é coisa que custa' : 'é gente com opinião']];
    return L.flatMap(([w, c, r, s], i) => { const y = a * (i + .55); return [{ k: 'qa' + i, t: 'x', x: m, y, z: z * 1.5, s: w, b: 600, c }, { k: 'qb' + i, t: 'x', x: m, y: y + z * 1.5, z, s: `${r} ${s}`, b: 500 }, i < 2 && { k: 'qc' + i, t: 'l', x1: m, y1: y + z * 2.300, x2: W - m, y2: y + z * 2.300, w: 1, o: .3 }] });
  },
  // parecer não é o mesmo que servir
  util(W, H) {
    const z = Math.min(26, W / 17), al = Math.min(70, H / 6), y0 = H / 2 - al * 1.2, L = [['Parecidas com', ['ela', 'eles', 'dele'], 24, COR.tinta], ['Úteis para', ['caro', 'projeto', 'deputado'], W / 2 + 14, COR.azul]];
    return L.flatMap(([t, w, x, c], j) => [{ k: 'ua' + j, t: 'x', x, y: y0 - z * .4, z: z * .72, s: t + ' “ele”', b: 500 }, { k: 'ul' + j, t: 'l', x1: x, y1: y0 + z * .3, x2: x + W / 2 - 40, y2: y0 + z * .3, w: 1.5, o: .5 }, ...w.map((s, i) => ({ k: `uw${j}${i}`, t: 'x', x, y: y0 + al * (i + .9), z, s, b: 600, c }))]);
  },
  antes: (W, H) => plano(W, H, ANTES),
  // o valor que chega empurra a seta
  soma(W, H) {
    const q = busca(), r = plano(W, H, q, 'nua'), s = r.find(p => p.k === 'seta'), ox = s.x1, oy = s.y1, u = (s.x2 - ox) / q[0], a = [ox + ANTES[0] * u, oy - ANTES[1] * u], b = [s.x2, s.y2], z = Math.min(17, W / 23), c = fim === 'caro', xy = v => `(${num(v[0], 1)}; ${num(v[1], 1)})`;
    return [...r.filter(p => p.k !== 'seta'), { k: 'seta', t: 'l', x1: ox, y1: oy, x2: a[0], y2: a[1], w: 5, c: COR.foco }, { k: 'pas', t: 'l', x1: a[0], y1: a[1], x2: b[0], y2: b[1], w: 5, c: COR.azul, de: { x2: a[0], y2: a[1] } }, { k: 'nov', t: 'l', x1: ox, y1: oy, x2: b[0], y2: b[1], w: 2, c: COR.foco, o: .6 },
      { k: 'pa0', t: 'c', x: a[0], y: a[1], r: 6, c: COR.foco }, { k: 'st1', t: 'x', x: c ? (a[0] + b[0]) / 2 : a[0] + 14, y: c ? a[1] - 14 : (a[1] + b[1]) / 2, z, a: c ? 'm' : 'e', s: `68% do valor de “${fim}”`, b: 600, c: COR.azul },
      { k: 'st0', t: 'x', x: c ? a[0] - 4 : a[0] + 14, y: c ? a[1] - 34 : a[1] + 5, z: Math.min(15, z), s: 'antes ' + xy(ANTES) }, { k: 'st2', t: 'x', x: c ? b[0] + 8 : b[0] + 18, y: c ? b[1] - (W < 480 ? 54 : 36) : b[1] + 5, z: Math.min(15, z), a: c ? 'd' : 'e', s: 'depois ' + xy(q) }];
  },
  volta1(W, H) { const g = geo(W, H); return [...fios(g, 6, VOLTA1), ...col(g, PT(), 'e'), ...col(g, PT(), 'd', 6), ...notas(g, VOLTA1)] },
  plano: (W, H) => plano(W, H, busca()), sombra: (W, H) => plano(W, H, busca(), 'sombra'),
  partes(W, H) {
    const g = geo(W, H), pt = pontos(busca()), q = pesos(busca()), x = g.e + 12, larg = W - x - 104, mp = Math.max(...pt), z = Math.min(16, g.z);
    return [...col(g, PT(), 'e', fim === 'caro' ? 4 : 1), ...pt.flatMap((v, i) => [{ k: 'ra' + i, t: 'r', x, y: g.y(i) - g.al * .32, w: larg * v / mp, h: g.al * .2, rx: 2, c: COR.tinta, o: .35, de: { w: 0 } }, { k: 'rb' + i, t: 'r', x, y: g.y(i) - g.al * .06, w: Math.max(1, larg * q[i]), h: g.al * .4, rx: 2, c: COR.azul, de: { w: 0 }, espera: 350 }, { k: 'rt' + i, t: 'x', x: x + Math.max(1, larg * q[i]) + 8, y: g.y(i) + g.al * .14 + z * .34, z, s: `${num(v, 1)} → ${pct(q[i])}`, b: i === (fim === 'caro' ? 4 : 1) ? 600 : 400, espera: 350 }])];
  },
  liga: (W, H) => CENAS.quem(W, H),
  cabecas(W, H) {
    const g = geo(W, H), f = (k, a, b, c) => ({ k, t: 'f', x1: g.d - 12, y1: g.y(a), x2: g.e + 12, y2: g.y(b), w: 7, c }), n = fim === 'caro' ? 4 : 1;
    return [...Array.from({ length: 8 }, (_, i) => ({ ...f('hc' + i, i + 1, i, COR.tinta), w: 2.500, o: .5 })), f('hb', 2, 1, COR.verde), f('f' + n, 6, n, COR.azul), ...col(g, PT(), 'e'), ...col(g, PT(), 'd').map((w, i) => i === 6 ? { ...w, c: COR.azul, b: 600 } : i === 2 ? { ...w, c: COR.verde, b: 600 } : w)];
  },
  ordem(W, H) {
    const g = geo(W, H), nova = [3, 4, 2, 0, 1, 5, 6, 7, 8], q = pesos(busca()), L = i => nova.indexOf(i), mov = (w, i) => ({ ...w, y: g.y(L(i)) + g.z * .34 });
    return [...q.map((p, j) => ({ k: 'f' + j, t: 'f', x1: g.d - 12, y1: g.y(6), x2: g.e + 12, y2: g.y(L(j)), w: Math.max(.8, p * 26), c: COR.azul, o: p < .05 ? .4 : 1 })), ...col(g, PT(), 'e', fim === 'caro' ? 4 : 1).map(mov), ...col(g, PT(), 'd', 6).map(mov), ...q.map((p, j) => p > .12 && ({ k: 'p' + j, t: 'x', x: 14, y: g.y(L(j)) + 5, z: Math.min(17, g.z), s: pct(p), b: 600, c: COR.azul }))];
  },
  mascara: matriz,
  balanco(W, H) {
    const z = Math.max(12, Math.min(20, W / 22)), al = Math.min(96, (H - 16) / 4);
    return [['Ler', 'cortar em pedaços'], ['Comparar', 'dar um endereço a cada um'], ['Lembrar', 'reler tudo, sem resumir'], ['Ligar', 'dar peso a cada olhar']].flatMap(([n, t], i) => { const y = 10 + i * al, m = y + (al - 6) / 2 + z * .35, x = 30 + mede('Comparar', z, 600) + z; return [{ k: 'xf' + i, t: 'r', x: 16, y, w: W - 32, h: al - 6, rx: 6, c: COR.bt, espera: i * 120 }, { k: 'xn' + i, t: 'x', x: 30, y: m, z, s: n, b: 600, c: COR.azul, espera: i * 120 }, { k: 'xt' + i, t: 'x', x, y: m, z: Math.max(11.5, z * .92), s: t, espera: i * 120 }] });
  },
  custo(W, H) {
    const L = Math.min(W - 48, H - 40), m = (W - L) / 2, y = (H - L) / 2, l = L / 9, r = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) r.push({ k: `m${i}-${j}`, t: 'r', x: m + j * L / 90 + .4, y: y + i * L / 90 + .4, w: L / 90 - .8, h: L / 90 - .8, c: COR.foco, espera: 0 });
    r.unshift({ k: 'cg', t: 'r', x: m, y, w: L, h: L, rx: 2, c: COR.azul, de: { w: L / 10, h: L / 10 }, espera: 300 });
    r.push({ k: 'c1', t: 'x', x: m + L / 10 + 12, y: y + L / 20 + 7, z: Math.min(19, L / 14), s: '9 palavras, 81 pares', b: 600, c: COR.sobre }, { k: 'c2', t: 'x', x: m + L - 14, y: y + L - 18, z: Math.min(19, L / 14), a: 'd', s: '90 palavras, 8.100 pares', b: 600, c: COR.sobre }); return r;
  },
};
const LEG = {
  balanco: () => 'O que a prova pede e a peça que cuida de cada coisa.',
  quem: () => `“Ele” olha para todas as palavras e fica com “${fim === 'caro' ? 'projeto' : 'deputado'}”. Fio mais grosso, peso maior.`,
  aperto: () => 'Tudo passa pelo bloco do meio, sempre do mesmo tamanho. O começo da frase chega mais fraco.',
  olhar: () => 'Pesos inventados, no feitio da figura 3 de Bahdanau. Toque numa palavra em inglês.', it: () => `“Ele” vira “${fim === 'caro' ? 'it' : 'he'}”. Pesos inventados para o exemplo.`,
  mesma: () => 'À direita, a palavra que olha. À esquerda, a mesma frase, que é olhada.', papeis: () => 'Uma conversa entre duas palavras, em tradução livre.',
  volta1: () => 'Primeira rodada: “ele” recolhe o que se diz dele.', plano: () => `A seta é o que “ele” procura depois de ouvir “${fim}”.`,
  sombra: () => 'As faixas são as sombras de “projeto” e de “deputado” sobre a linha da seta.', partes: () => 'Barra fina e primeiro número: a nota. Barra grossa e segundo número: a fatia, arredondada.', util: () => 'Ser parecido com “ele” não ajuda a saber quem ele é.', antes: () => 'A seta curta é a busca de “ele” antes de ouvir “caro” ou “contra”.', soma: () => `O valor de “${fim}” empurra a seta para o lado ${fim === 'caro' ? 'das coisas' : 'da gente'}.`,
  liga: () => `Segunda rodada: ${pct(Math.max(...pesos(busca())))} do olhar em “${fim === 'caro' ? 'projeto' : 'deputado'}”.`, cabecas: () => 'Um fio liga “ele” ao nome. Outro liga “rejeitou” a quem age. Os finos ligam cada palavra à anterior.',
  ordem: () => 'Os nomes trocaram de lugar. Os pesos, não.', mascara: () => 'Na linha de “ele”, a palavra que resolveria a dúvida ainda não existe.', custo: () => 'Um texto dez vezes maior pede cem vezes mais contas. Cada quadradinho do canto é um par.',
};
const COMBO = ['quem', 'it', 'volta1', 'plano', 'sombra', 'partes', 'liga', 'papeis', 'soma'];
const contas = () => { const q = busca(), K = CH(), f = v => num(v, 1), l = (n, k) => `nota de “${n}”: ${f(k[0])} × ${f(q[0])} + ${f(k[1])} × ${f(q[1])} = ${num(k[0] * q[0] + k[1] * q[1], 2)}`; $('#conta').innerHTML = `seta: ${f(q[0])} para a direita, ${f(q[1])} para cima<br>“projeto”: ${f(K[4][0])} e ${f(K[4][1])}<br>“deputado”: ${f(K[1][0])} e ${f(K[1][1])}<br>` + l('projeto', K[4]) + '<br>' + l('deputado', K[1]);
  const c = fim === 'caro', pt = pontos(q), w = pesos(q), a = c ? 4 : 1, b = c ? 1 : 4, L = PT(); $('#contav').innerHTML = `valor de “${fim}”: 2,5 para ${c ? 'a direita' : 'cima'}<br>68% de 2,5 = 1,7<br>0,3 + 1,7 = 2,0`;
  $('#contas').innerHTML = `“${L[a]}” tem quase 3 pontos a mais que “${L[b]}”<br>2 × 2 × 2 = 8 vezes a fatia, ou perto disso<br>${pct(w[a])} contra ${pct(w[b])}` };
const desenha = () => { leg.textContent = LEG[cena](); P.mostra(cena); contas() };
const troca = c => {
  cena = c; if (c === 'olhar') sel = 4;
  ctl.innerHTML = COMBO.includes(c) ? troca2.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === fim}">${t}</button>`).join('') : '';
  ctl.querySelectorAll('button').forEach(b => b.onclick = () => { fim = b.dataset.v; ctl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); desenha(); lab() }); desenha();
};
const P = new Palco($('#cena'), CENAS);
// arrastar a busca
let q = [1.3, 1.1], inv; const lp = $('#lp');
const L1 = new Palco(lp, { a: (W, H) => { const r = plano(W, H, q, 'arrasta'); inv = r.inv; return r } }), L2 = new Palco($('#lf'), { a: (W, H) => { const g = geo(W, H), p = pesos(q); return [...fios(g, 6, p), ...col(g, PT(), 'e'), { ...col(g, PT(), 'd', 6)[6] }, ...notas(g, p, .03)] } });
const lab = ja => { L1.mostra('a', ja); L2.mostra('a', ja); const p = pesos(q), i = p.indexOf(Math.max(...p)), W = PT(); $('#lt').textContent = p[i] < .2 ? 'Sem direção, “ele” se divide entre todos.' : p[1] > .2 && p[4] > .2 ? `Entre os dois: “projeto” com ${pct(p[4])} e “deputado” com ${pct(p[1])}.` : `“Ele” olha mais para “${W[i]}”, com ${pct(p[i])}.` };
const leva = e => { const b = lp.getBoundingClientRect(); q = inv(e.clientX - b.left, e.clientY - b.top); lab(true) };
lp.onpointerdown = e => { lp.setPointerCapture(e.pointerId); leva(e) }; lp.onpointermove = e => { if (lp.hasPointerCapture(e.pointerId)) leva(e) };
lp.onkeydown = e => { const d = { ArrowRight: [.1, 0], ArrowLeft: [-.1, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (d) { e.preventDefault(); q = q.map((v, i) => Math.min(2.3, Math.max(0, v + d[i]))); lab(true) } };
conduz(troca); lab(true);
}
