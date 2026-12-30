{
const $ = q => document.querySelector(q), ctl = $('#ctl'), leg = $('#leg');
let P, cena, R, custo = 8, apoio = 4, a = 0, b = 0, giro = 45, desl = 0, cam = 3, nq = 3, pc = 3, folga = 5, quem = 'deputado', ate = 4;
const PC = -3, PA = 2, FOLGA = 5, pts = () => PA * apoio + PC * custo + FOLGA, s1 = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v), aceso = () => (a ^ b) === 1;
const CANTOS = [[0, 0], [1, 0], [0, 1], [1, 1]];
const quadro = (W, H, m = 34) => { const l = Math.min(W - 2 * m - 8, H - 2 * m), x0 = (W - l) / 2 + 6, y0 = (H + l) / 2 - 6; return { l, x0, y0, X: v => x0 + v * l, Y: v => y0 - v * l } };
// área em que p*x + q*y + r passa de zero, com x e y entre 0 e 1: o quadrado cortado pela reta
const meia = (g, p, q, r) => { const V = [[0, 0], [1, 0], [1, 1], [0, 1]], f = ([x, y]) => p * x + q * y + r, S = []; V.forEach((v, i) => { const w = V[(i + 1) % 4], a = f(v), b = f(w); if (a > 0) S.push(v); if (a > 0 !== b > 0) { const t = a / (a - b); S.push([v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t]) } }); return { k: 'ar', t: 'p', d: S.length ? 'M' + S.map(([x, y]) => `${g.X(x)} ${g.Y(y)}`).join('L') + 'Z' : 'M0 0', c: COR.azul, o: .22 } };
// a mesma ideia para uma rede, linha por linha; X e Y levam de 0..1 para a tela
const regiao = (f, X, Y, N = 110) => { let d = ''; for (let i = 0; i < N; i++) { const y = (i + .5) / N; let ini = -1; for (let j = 0; j <= N; j++) { const on = j < N && f((j + .5) * 2 / N - 1, y * 2 - 1) > 0; if (on && ini < 0) ini = j; if (!on && ini >= 0) { d += `M${X(ini / N)} ${Y((i + 1) / N)}H${X(j / N)}V${Y(i / N)}H${X(ini / N)}Z`; ini = -1 } } } return d || 'M0 0' };
const eixos = (g, x, y, z = 15) => [{ k: 'ex', t: 'l', x1: g.x0, y1: g.y0, x2: g.X(1), y2: g.y0 }, { k: 'ey', t: 'l', x1: g.x0, y1: g.y0, x2: g.x0, y2: g.Y(1) }, { k: 'tx', t: 'x', x: g.X(1), y: g.y0 + 21, z, a: 'd', s: x }, { k: 'ty', t: 'x', x: g.x0, y: g.Y(1) - 10, z, s: y }];
const projetos = (() => { let s = 11; const r = () => (s = s * 48271 % 2147483647) / 2147483647; return Array.from({ length: 34 }, () => [r() * 10, r() * 10]) })();
// barra que cresce para a direita (empurra) ou para a esquerda (segura)
const desce = (d, r) => d <= 0 ? r : r.filter(Boolean).map(n => ({ ...n, ...Object.fromEntries(['y', 'y1', 'y2'].filter(k => n[k] !== undefined).map(k => [k, n[k] + d])) }));
// tabela para conferir coluna por coluna: cabeçalho em duas linhas, linhas [título, detalhe, valores]
const tab = (W, H, cab, L, pre, mostra = L.length, foco = L.length - 1) => {
  const cel = W < 480, z = Math.min(cel ? 14.5 : 19, H / 13), n = Math.min(cel ? 22 : 34, H / 9), x0 = W * (cel ? .47 : .46), cw = (W - x0 - 14) / 3, al = Math.min(92, (H - z * 3.4) / L.length), y0 = z * 3.1;
  return desce((H - y0 - al * L.length - 10) / 2, [...cab.flatMap(([p, q], j) => [{ k: pre + 'h' + j, t: 'x', x: x0 + cw * (j + .5), y: z * 1.2, z, a: 'm', s: p, b: 500 }, { k: pre + 'i' + j, t: 'x', x: x0 + cw * (j + .5), y: z * 2.35, z, a: 'm', s: q, b: 500 }]),
    ...L.slice(0, mostra).flatMap(([t, d, v], i) => { const y = y0 + al * i, f = i === foco; return [{ k: pre + 'f' + i, t: 'r', x: 10, y: y + 2, w: W - 20, h: al - 4, rx: 5, c: f ? COR.foco : COR.bt, o: f ? 1 : .75 }, { k: pre + 't' + i, t: 'x', x: cel ? 18 : 26, y: y + al / 2 + (d ? -z * .2 : z * .35), z, s: t, b: 600, c: f ? COR.sobre : COR.tinta }, d && { k: pre + 'd' + i, t: 'x', x: cel ? 18 : 26, y: y + al / 2 + z * .95, z: Math.max(12, z * .85), s: d, c: f ? COR.sobre : COR.tinta }, ...v.map((q, j) => ({ k: `${pre}v${i}${j}`, t: 'x', x: x0 + cw * (j + .5), y: y + al / 2 + n * .34, z: n, a: 'm', s: q, b: 600, c: f ? COR.sobre : COR.tinta, espera: i * 160 }))] })]);
};
const CENAS = {
  caixa: (W, H) => CENAS.palavra(W, H, true),
  neuronio(W, H) {
    const L = [['apoio', `${apoio} × 2`, PA * apoio], ['custo', `${custo} × 3`, PC * custo], ['folga', '', FOLGA], [pts() > 0 ? 'aprova' : 'rejeita', '', pts()]], al = Math.min(92, (H - 16) / 4), z = Math.min(22, al * .3), m = W * .52, u = (W * .46 - mede('−30', z, 600) - 14) / 30;
    return desce((H - al * 4 - 16) / 2, [{ k: 'nz', t: 'l', x1: m, x2: m, y1: 10, y2: al * 4, w: 1.5 }, { k: 'ns', t: 'l', x1: 20, x2: W - 20, y1: al * 3 + 4, y2: al * 3 + 4, w: 1, o: .4 }, ...L.flatMap(([n, c, v], i) => { const y = al * (i + .5) + (i > 2 ? 8 : 0), w = Math.abs(v) * u, t = i > 2; return [{ k: 'nr' + i, t: 'r', x: v < 0 ? m - w : m, y: y - al * .02, w: Math.max(1, w), h: al * .36, rx: 3, c: t ? COR.foco : COR.azul }, { k: 'nt' + i, t: 'x', x: v < 0 ? m + 10 : m - 10, y: y + al * .16 + z * .35, z: t ? z * 1.15 : z, a: v < 0 ? 'e' : 'd', s: n + (c ? ` ${c}` : ''), b: t ? 600 : 500 }, { k: 'nv' + i, t: 'x', x: v < 0 ? m - w - 8 : m + w + 8, y: y + al * .16 + z * .35, z, a: v < 0 ? 'd' : 'e', s: s1(v), b: 600 }] })]);
  },
  reta(W, H) {
    const g = quadro(W, H), f = (x, y) => PA * y * 10 - pc * x * 10 + folga, xa = folga / pc / 10, xb = Math.min(1, (PA * 10 + folga) / pc / 10), yb = (pc * xb * 10 - folga) / PA / 10;
    return [meia(g, -pc * 10, PA * 10, folga), { k: 'rt', t: 'l', x1: g.X(xa), y1: g.Y(0), x2: g.X(xb), y2: g.Y(yb), w: 4 }, ...eixos(g, 'custo', 'apoio'), ...projetos.map(([x, y], i) => ({ k: 'pj' + i, t: 'c', x: g.X(x / 10), y: g.Y(y / 10), r: 4.5, c: f(x / 10, y / 10) > 0 ? COR.azul : COR.tinta, o: f(x / 10, y / 10) > 0 ? 1 : .4 })), { k: 'eu', t: 'c', x: g.X(custo / 10), y: g.Y(apoio / 10), r: 11, c: COR.foco }];
  },
  escada(W, H) {
    const n = 7, m = Math.max(26, W * .1), l = (W - 2 * m) / (n + 2), y0 = H - 24, h = Math.min(H * .5, l * n * .8) / n, r = [], x = i => m + l * (i + 1), y = i => y0 - h * i;
    r.push({ k: 'c0', t: 'l', x1: m, y1: y0, x2: x(0), y2: y0, w: 3 }); for (let i = 0; i < n; i++) r.push({ k: 'v' + i, t: 'l', x1: x(i), y1: y(i), x2: x(i), y2: y(i + 1), w: 3 }, { k: 'h' + i, t: 'l', x1: x(i), y1: y(i + 1), x2: x(i + 1), y2: y(i + 1), w: 3 });
    const lx = W * (W < 480 ? .26 : .4), ly = H * .2, on = aceso(), Z = Math.min(17, W / 24); r.push({ k: 'fio', t: 'l', x1: lx, x2: lx, y1: 0, y2: ly - 14, w: 2 }, { k: 'halo', t: 'c', x: lx, y: ly, r: on ? Math.min(W, H) * .2 : 14, c: COR.foco, o: on ? .22 : 0 }, { k: 'luz', t: 'c', x: lx, y: ly, r: 16, c: on ? COR.foco : COR.tinta, o: on ? 1 : .35 }, { k: 'lt', t: 'x', x: lx + 32, y: ly + 6, z: Z * 1.1, s: on ? 'acesa' : 'apagada', b: 600 });
    [[m + l * .3, y0 - 74, a, 'embaixo'], [x(n) - l * .35, y(n) - 62, b, 'em cima']].forEach(([X, Y, v, t], i) => r.push({ k: 'cx' + i, t: 'r', x: X - 11, y: Y, w: 22, h: 40, rx: 5, c: COR.bt }, { k: 'al' + i, t: 'r', x: X - 7, y: Y + (v ? 4 : 20), w: 14, h: 16, rx: 3, c: v ? COR.foco : COR.tinta }, { k: 'ct' + i, t: 'x', x: i ? X + 11 : X - 11, y: Math.max(Z, Y - 9), z: Z, a: i ? 'd' : 'e', s: t }));
    return r;
  },
  gira(W, H) {
    const g = quadro(W, H, 40), t = giro * Math.PI / 180, e = .8, i = .1, X = v => g.X(i + v * (1 - 2 * i)), Y = v => g.Y(i + v * (1 - 2 * i));
    return [meia(g, Math.cos(t) / e, Math.sin(t) / e, -.5 * (Math.cos(t) + Math.sin(t)) / e - desl), ...eixos(g, 'de baixo', 'de cima'), ...CANTOS.flatMap(([x, y], k) => { const q = x ^ y; return [{ k: 'cc' + k, t: 'c', x: X(x), y: Y(y), r: 15, c: q ? COR.foco : COR.tinta, o: q ? 1 : .4 }, { k: 'cl' + k, t: 'x', x: X(x), y: Y(y) + (y ? 33 : -23), z: 15, a: 'm', s: q ? 'acesa' : 'apagada', b: 500 }] })];
  },
  // a mesma figura da escada, com palavras no lugar dos interruptores
  nao(W, H) {
    const g = quadro(W, H, 40), i = .1, X = v => g.X(i + v * (1 - 2 * i)), Y = v => g.Y(i + v * (1 - 2 * i)), z = Math.min(19, W / 20), T = [['bom', 0], ['ruim', 1], ['não bom', 1], ['não ruim', 0]];
    return [...eixos(g, 'ruim', 'com “não”'), ...CANTOS.flatMap(([x, y], k) => { const [s, q] = T[k], b = y ? 1 : -1; return [{ k: 'cc' + k, t: 'c', x: X(x), y: Y(y), r: 15, c: q ? COR.tinta : COR.foco, o: q ? .4 : 1 }, { k: 'cl' + k, t: 'x', x: X(x), y: Y(y) + (y ? 36 : -42), z, a: 'm', s, b: 600 }, { k: 'cm' + k, t: 'x', x: X(x), y: Y(y) + (y ? 36 + z * 1.1 : -42 + z * 1.1), z: Math.min(15, z), a: 'm', s: q ? 'crítica' : 'elogio' }] })];
  },
  // a dobra feita com contas, para conferir coluna por coluna
  contas: (W, H) => tab(W, H, [['nenhum', 'ligado'], ['um', 'ligado'], ['dois', 'ligados']], [['Soma', '', [0, 1, 2]], ['Soma − 1', 'negativo vira zero', [0, 0, 1]], ['O dobro da linha 2', '', [0, 0, 2]], ['Linha 1 − linha 3', 'a luz', [0, 1, 0]]], 'k', ate, 3),
  linear: (W, H) => tab(W, H, [['entra', '1'], ['entra', '2'], ['entra', '3']], [['Um neurônio', 'vezes 2, mais 1', [3, 5, 7]], ['E o seguinte', 'vezes 3', [9, 15, 21]], ['Um só', 'vezes 6, mais 3', [9, 15, 21]]], 'm'),
  junta: (W, H) => tab(W, H, [['', 'conta'], ['as duas', 'juntas'], ['', 'crítica']], [['bom', '', [0, 0, 0]], ['ruim', '', [1, 0, 1]], ['não bom', '', [1, 0, 1]], ['não ruim', '', [2, 1, 0]]], 'u', 4, 3),
  fatias: (W, H) => tab(W, H, [['', 'nota'], ['', 'vale'], ['', 'aposta']], [['projeto', '', ['3', '8', '55%']], ['pedido', '', ['2', '4', '28%']], ['texto', '', ['1', '2', '14%']], ['gato', '', ['−1', '0,5', '3%']]], 's', 4, 0),
  compara: (W, H) => desce(Math.max(0, (H - 185) / 2), lista(W, Math.min(H, 185), [['Uma camada só', 32, '32 neurônios', COR.azul], ['Cinco camadas', 10, '10 neurônios', COR.foco]], 32, 'cp')),
  // as quatro últimas palavras, que são tudo o que a rede vê
  fim(W, H) {
    const T = 'o deputado rejeitou o projeto porque ele era'.split(' '), z = Math.min(29, W / 15, H / 9), fo = z * .22; const faz = y0 => { let x = 24, y = y0; const r = []; T.forEach((p, i) => { const on = i > 3, w = mede(p, z, 500) + (on ? fo * 2 : 0); if (x + w > W - 16) { x = 24; y += z * 2 } if (on) r.push({ k: 'ju' + i, t: 'r', x, y: y - z * 1.08, w, h: z * 1.5, rx: 5, c: COR.azul }); r.push({ k: 'jt' + i, t: 'x', x: x + (on ? fo : 0), y, z, s: p, b: 500, c: on ? COR.sobre : COR.tinta, o: on ? 1 : .42 }); x += w + z * (on ? .22 : .32) }); return { r, y } };
    const h = faz(0).y, y0 = (H - h - z * 2.4) / 2 + z, F = faz(y0); return [...F.r, { k: 'jn', t: 'x', x: 24, y: F.y + z * 2.1, z: Math.max(11.5, z * .7), s: 'Em destaque, os quatro lugares da rede.', b: 600 }];
  },
  relu(W, H) {
    const g = quadro(W, H, 30), m = g.X(.5), c = g.Y(.18);
    return [{ k: 'ex', t: 'l', x1: g.X(0), x2: g.X(1), y1: c, y2: c, o: .5 }, { k: 'ey', t: 'l', x1: m, x2: m, y1: g.Y(0), y2: g.Y(1), o: .5 }, { k: 'ra', t: 'l', x1: g.X(0), y1: c, x2: m, y2: c, w: 8, c: COR.foco }, { k: 'rb', t: 'l', x1: m, y1: c, x2: g.X(1), y2: g.Y(.68), w: 8, c: COR.foco }, { k: 'ta', t: 'x', x: g.X(.03), y: c - 18, z: Math.min(18, W / 21), s: W < 480 ? 'vira zero' : 'negativo: vira zero', b: 600 }, { k: 'tb', t: 'x', x: g.X(.97), y: g.Y(.78), z: Math.min(18, W / 26), a: 'd', s: 'positivo: passa', b: 600 }, { k: 'tx', t: 'x', x: g.X(1), y: c + 22, z: 15, a: 'd', s: 'soma' }, { k: 'ty', t: 'x', x: m + 10, y: g.Y(1) + 6, z: 15, s: 'saída' }];
  },
  papel0(W, H) { const g = quadro(W, H, W < 480 ? 30 : 76), z = 15; return [{ k: 'fo', t: 'r', x: g.X(-.08), y: g.Y(1.08), w: g.l * 1.16, h: g.l * 1.16, rx: 6, c: COR.bt }, ...CANTOS.flatMap(([x, y], k) => bola(k, g.X(x * .84 + .08), g.Y(y * .84 + .08), x ^ y, x + y, 0))] },
  papel1(W, H) { const y = H / 2, l = Math.min(W - 90, 560), X = v => (W - l) / 2 + v * l / 2; return [{ k: 'fo', t: 'r', x: X(0) - 28, y: y - 5, w: l + 56, h: 10, rx: 5, c: COR.bt }, ...CANTOS.flatMap(([x, q], k) => bola(k, X(x + q), y - (k === 1 ? 17 : k === 2 ? -17 : 0), x ^ q, x + q, k === 2 ? 1 : 0))] },
  papel2(W, H) { const l = Math.min(W * .62, H * 1.1, 420), x0 = (W - l) / 2, x1 = x0 + l, y = H * .5, d = Math.min(46, H * .15); return [{ k: 'f1', t: 'l', x1: x0, y1: y - d, x2: x1, y2: y, w: 9, c: COR.bt }, { k: 'f2', t: 'l', x1: x0, y1: y + d, x2: x1, y2: y, w: 9, c: COR.bt }, { k: 'ct', t: 'l', x1: x0 + l / 2, x2: x0 + l / 2, y1: H * .08, y2: H * .92, w: 4 }, ...CANTOS.flatMap(([x, q], k) => bola(k, x + q === 1 ? x1 + (k === 1 ? -4 : 22) : x0, x + q === 0 ? y - d : x + q === 2 ? y + d : y, x ^ q, x + q, k === 3 ? 1 : 0, k === 2))] },
  rede(W, H) {
    const h1 = a + b, h2 = Math.max(0, a + b - 1), o = h1 - 2 * h2, X = [W * .15, W * .5, W * .83], Y = [H * .27, H * .75], r = Math.min(34, W * .085, H * .12), z = Math.min(17, W / 25), V = [[a, b], [h1, h2], [o]], N = [['embaixo', 'em cima'], ['soma', 'soma − 1'], ['luz']], pos = (c, i) => [X[c], c === 2 ? H * .51 : Y[i]], ls = [];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) ls.push({ k: `la${i}${j}`, t: 'l', x1: X[0], y1: Y[i], x2: X[1], y2: Y[j], w: V[0][i] ? 6 : 2, c: V[0][i] ? COR.azul : COR.tinta, o: V[0][i] ? 1 : .35 });
    for (let j = 0; j < 2; j++) ls.push({ k: 'lb' + j, t: 'l', x1: X[1], y1: Y[j], x2: X[2], y2: H * .51, w: V[1][j] ? 6 : 2, c: V[1][j] ? COR.azul : COR.tinta, o: V[1][j] ? 1 : .35 }, { k: 'lw' + j, t: 'x', x: (X[1] + X[2]) / 2 + 4, y: j ? H * .7 : H * .33, z, s: j ? '× −2' : '× 1', b: 600 });
    return [...ls, ...V.flatMap((c, i) => c.flatMap((v, j) => { const [x, y] = pos(i, j), on = v > 0; return [{ k: `no${i}${j}`, t: 'c', x, y, r, c: on ? (i === 2 ? COR.foco : COR.azul) : COR.bt }, { k: `nv${i}${j}`, t: 'x', x, y: y + r * .3, z: r * .85, a: 'm', s: v, b: 600, c: on ? COR.sobre : COR.tinta }, { k: `nn${i}${j}`, t: 'x', x, y: j ? y + r + z + 5 : y - r - 9, z, a: 'm', s: N[i][j], b: 500 }] }))];
  },
  camadas(W, H) {
    const n = 2 ** cam, m = 26, l = W - 2 * m, topo = Math.max(48, H * .16), base = Math.min(H - 24, topo + l * .7), r = []; for (let i = 0; i < n; i++) r.push({ k: 'd' + i, t: 'l', x1: m + l * i / n, y1: i % 2 ? topo : base, x2: m + l * (i + 1) / n, y2: i % 2 ? base : topo, w: 4, c: COR.azul });
    r.push({ k: 'dt', t: 'x', x: m, y: topo - 22, z: Math.min(20, W / 18), s: `${cam * 2} neurônios, ${n} trechos`, b: 600 }); return r;
  },
  quantos(W, H) { const g = quadro(W, H, 14), r = new Rede(nq); r.p = R[nq].p; return [{ k: 'fo', t: 'r', x: g.X(0), y: g.Y(1), w: g.l, h: g.l, rx: 4, c: COR.bt, o: .7 }, { k: 'rg', t: 'p', d: regiao((x, y) => r.sai(x, y), g.X, g.Y), c: COR.azul, o: .35 }, ...PONTOS.ilha().map(([x, y, c], i) => ({ k: 'q' + i, t: 'c', x: g.X((x + 1) / 2), y: g.Y((y + 1) / 2), r: 5, c: c ? COR.foco : COR.tinta, o: c ? 1 : .45 }))] },
  imagens: (W, H) => desce(Math.max(0, (H - 185) / 2), lista(W, Math.min(H, 185), [['Segundo colocado', 26.2, '26,2%', COR.azul], ['Rede neural de Toronto', 15.3, '15,3%', COR.foco]], 26.2)),
  palavra(W, H, fechada = false) {
    const E = ['o', quem, 'rejeitou', 'o'], S = quem === 'deputado' ? [['projeto', .55], ['pedido', .28], ['texto', .14], ['gato', .03]] : [['projeto', .52], ['pedido', .30], ['texto', .15], ['gato', .03]], N = { o: [.35, .2, .5, .3], deputado: [.95, .3, .65, .2], senador: [.88, .38, .58, .27], rejeitou: [.25, .9, .3, .75] }, z = Math.min(20, W / 21), al = Math.min(64, (H - 40) / 4), y0 = (H - al * 4) / 2 + 12, y = i => y0 + al * (i + .5), xe = Math.max(16 + mede('deputado', z, 500), W * .2), q = Math.min(11, W * .026), xc = W * .53, xs = W * .72, r = [];
    if (!fechada) E.forEach((s, i) => { for (let k = 0; k < 6; k++) r.push({ k: `wl${i}${k}`, t: 'l', x1: xe + 10 + 4 * (q + 2), y1: y(i), x2: xc, y2: y0 + al * 4 * (k + .5) / 6, w: 1, o: .22 }); });
    if (!fechada) S.forEach((_, i) => { for (let k = 0; k < 6; k++) r.push({ k: `ws${i}${k}`, t: 'l', x1: xc, y1: y0 + al * 4 * (k + .5) / 6, x2: xs - 6, y2: y(i), w: 1, o: .22 }) });
    E.forEach((s, i) => { r.push({ k: 'we' + i, t: 'x', x: xe, y: y(i) + z * .35, z, a: 'd', s, b: 500 }); for (let j = 0; j < 4; j++) r.push({ k: `wq${i}${j}`, t: 'r', x: xe + 10 + j * (q + 2), y: y(i) - q, w: q, h: q * 2, rx: 2, c: COR.azul, o: N[s][j] }) });
    if (fechada) { const x1 = xe + 10 + 4 * (q + 2) + 12, x2 = xs - 14; r.push({ k: 'wcx', t: 'r', x: x1, y: y0, w: x2 - x1, h: al * 4, rx: 8, c: COR.foco }, { k: 'wct', t: 'x', x: (x1 + x2) / 2, y: y0 + al * 2 + z * .35, z: z * 1.1, a: 'm', s: 'a rede', b: 600, c: COR.sobre }) } else for (let k = 0; k < 6; k++) r.push({ k: 'wn' + k, t: 'c', x: xc, y: y0 + al * 4 * (k + .5) / 6, r: Math.min(9, W * .02), c: COR.foco });
    S.forEach(([s, v], i) => r.push({ k: 'wb' + i, t: 'r', x: xs, y: y(i) + 5, w: (W - xs - 16) * v / .55, h: Math.min(12, al * .22), rx: 2, c: COR.azul }, { k: 'wt' + i, t: 'x', x: xs, y: y(i) - 3, z, s, b: i ? 500 : 600 })); return r;
  },
};
const bola = (k, x, y, on, soma, baixo, lado) => [{ k: 'cc' + k, t: 'c', x, y, r: 14, c: on ? COR.foco : COR.tinta, o: on ? 1 : .55 }, { k: 'cl' + k, t: 'x', x, y: lado ? y + 5 : baixo ? y + 34 : y - 22, z: 15, a: 'm', s: soma, b: 600, o: lado ? 0 : 1 }];
const certos = () => { const t = giro * Math.PI / 180; const n = CANTOS.filter(([x, y]) => ((x - .5) * Math.cos(t) + (y - .5) * Math.sin(t) - desl > 0) === !!(x ^ y)).length; return n };
const LEG = {
  neuronio: () => `Soma: ${s1(pts()) || 0}. ${pts() > 0 ? 'Acima de zero, aprova.' : 'Não passou de zero, rejeita.'}`, reta: () => !ctl.children.length ? 'Cada ponto é um projeto, e o maior é o que você montou. Na área colorida, a conta aprova.' : `Cada ponto é um projeto, e o maior é o seu. Na área colorida, a conta aprova. Cada ponto de custo pede ${num(pc / PA, pc % 2 ? 1 : 0)} de apoio.`,
  nao: () => 'Os elogios estão em cantos opostos, como as luzes acesas.', contas: () => ate < 4 ? 'O cotovelo entra na segunda linha.' : 'Quatro contas, uma por linha. A última é a luz.', junta: () => 'As duas primeiras colunas são os neurônios do meio. Crítica é a primeira menos o dobro da segunda. Exemplo nosso.', linear: () => 'Três números entram, um em cada coluna. O caminho de dois e o de um dão no mesmo.', fatias: () => 'Notas inventadas para o exemplo. A coluna do meio soma 14,5.', compara: () => 'Neurônios para chegar aos mesmos 32 trechos.', fim: () => 'O começo da frase não entra na conta.', caixa: () => 'Cada fileira de quadradinhos é um endereço. As barras são a aposta. Números inventados para o exemplo.',
  escada: () => aceso() ? 'Os interruptores discordam: luz acesa.' : 'Os interruptores concordam: luz apagada.', gira: () => `A linha acerta ${certos()} de 4. Dá para passar de 3?`,
  relu: () => 'Para a direita, o que a soma deu. Para cima, o que o neurônio passa adiante. O nome técnico é ReLU.', papel0: () => 'Os quatro casos num papel, com as luzes acesas em destaque. O número é a soma dos interruptores ligados.', papel1: () => 'O papel visto pela soma: 0, 1, 1 e 2.', papel2: () => 'Dobrada no 1. O 0 e o 2 ficam do mesmo lado, e um corte separa tudo.',
  rede: () => `Soma ${a + b}. A segunda conta só acorda quando os dois estão ligados.`, camadas: () => `${cam} ${cam > 1 ? 'camadas' : 'camada'} de dois neurônios. Numa camada só, seriam precisos ${2 ** cam}.`,
  quantos: () => `${nq} ${nq > 1 ? 'neurônios' : 'neurônio'}: ${R[nq].a} de 90 pontos do lado certo. Treinamos 24 vezes, a partir de pesos sorteados, e esta é a melhor.`, imagens: () => 'Erro no concurso ImageNet de 2012, com cinco palpites por foto.', palavra: () => 'Endereços, notas e barras inventados para o exemplo. O desenho segue o artigo de 2003.',
};
const desenha = () => { leg.textContent = LEG[cena](); P.mostra(cena) };
const regua = (L) => { ctl.className = 'ctl' + (L.length > 1 ? ' par' : ''); ctl.innerHTML = L.map(([id, n, min, max, v, p]) => `<label for="${id}"><span>${n}: <b>${v}</b></span><input id="${id}" type="range" min="${min}" max="${max}" step="${p || 1}" value="${v}"></label>`).join(''); L.forEach(([id, , , , , , f]) => { const e = $('#' + id); e.oninput = () => { e.parentNode.querySelector('b').textContent = e.value; f(+e.value); desenha() } }) };
const interruptores = () => { ctl.innerHTML = '<button type="button" id="ia">Mexer no de baixo</button><button type="button" id="ib">Mexer no de cima</button>'; $('#ia').onclick = () => { a ^= 1; desenha() }; $('#ib').onclick = () => { b ^= 1; desenha() } };
const troca = c => {
  const m = c.match(/^(reta|palavra|contas)(\d)$/); cena = m ? m[1] : c; ctl.innerHTML = ''; ctl.className = 'ctl';
  if (cena === 'contas') ate = +m[2]; if (c === 'reta0') { pc = 3; folga = 5 } if (c === 'palavra0') quem = 'deputado';
  if (c === 'reta1') regua([['ipc', 'Peso do custo', 1, 6, pc, 1, v => pc = v], ['ifo', 'Folga', 0, 10, folga, 1, v => folga = v]]);
  if (c === 'palavra1') botoes(ctl, [['deputado', 'deputado'], ['senador', 'senador']], quem, v => { quem = v; desenha() });
  if (c === 'neuronio') regua([['icusto', 'Custo', 0, 10, custo, 1, v => custo = v], ['iapoio', 'Apoio', 0, 10, apoio, 1, v => apoio = v]]);
  if (c === 'escada') interruptores(); if (c === 'rede') { if (!(a || b)) a = 1; interruptores() }
  if (c === 'gira') { regua([['igiro', 'Girar', 0, 360, giro, 5, v => giro = v], ['idesl', 'Mover', -8, 8, Math.round(desl * 10), 1, v => desl = v / 10]]) }
  if (c === 'camadas') regua([['icam', 'Camadas', 1, 5, cam, 1, v => cam = v]]);
  if (c === 'quantos') botoes(ctl, [1, 2, 3, 4, 8].map(n => [String(n), n > 1 ? `${n} neurônios` : '1 neurônio']).map(([v, t], i) => [v, i ? v : t]), String(nq), v => { nq = +v; desenha() });
  desenha();
};
// laboratório: a rede aprende na hora, com poucos pontos e nenhuma biblioteca
const bancada = () => {
  const s = $('#lq'), NSV = 'http://www.w3.org/2000/svg', cria = (t, x) => { const e = document.createElementNS(NSV, t); for (const k in x) e.setAttribute(k, x[k]); return e }, area = cria('path', { fill: 'var(--azul)', opacity: .35 }), camada = cria('g', {});
  s.append(area, camada); let D = PONTOS.ilha(), n = 3, lado = 1, r, liga = 0, passos = 0, semente = 1;
  const cor = () => area.setAttribute('d', regiao((x, y) => r.sai(x, y), v => +(v * 100).toFixed(1), v => +(100 - v * 100).toFixed(1), 80));
  const pinta = () => camada.replaceChildren(...D.map(([x, y, c]) => cria('circle', { cx: (x + 1) * 50, cy: (1 - y) * 50, r: 1.5, fill: c ? 'var(--foco)' : 'var(--tinta)', opacity: c ? 1 : .5 })));
  const diz = () => { const q = D.length ? r.acertos(D) : 0; $('#lt').textContent = D.length ? `${passos ? '' : 'Antes de treinar: '}${q} de ${D.length} pontos do lado certo${passos ? `, depois de ${passos} ajustes` : ''}.${passos >= 600 && q < D.length ? n < 3 ? ' Tente com mais neurônios.' : ' Treine de novo: o ponto de partida é sorteado, e às vezes não ajuda.' : ''}` : 'Toque no quadro para pôr pontos.' };
  const zera = () => { cancelAnimationFrame(liga); liga = 0; passos = 0; r = new Rede(n, ++semente); cor(); diz() };
  const anda = () => { for (let i = 0; i < 6; i++) r.passo(D); passos += 6; cor(); diz(); liga = passos < 600 ? requestAnimationFrame(anda) : 0 };
  const treina = () => { zera(); if (!D.length) return; if (PARADO) { for (; passos < 600; passos++) r.passo(D); cor(); diz() } else anda() };
  botoes($('#ldes'), [['ilha', 'Ilha'], ['escada', 'Escada'], ['luas', 'Luas'], ['nada', 'Em branco']], 'ilha', v => { D = v === 'nada' ? [] : PONTOS[v](); pinta(); zera() });
  botoes($('#lneu'), [1, 2, 3, 4, 8, 16].map(v => [String(v), v]), '3', v => { n = +v; treina() }); botoes($('#llado'), [['1', 'Dentro'], ['0', 'Fora']], '1', v => lado = +v);
  $('#treina').onclick = treina; s.onclick = e => { const q = s.getBoundingClientRect(); D.push([(e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2, lado]); pinta(); diz() };
  pinta(); zera();
};
Promise.all([fetch('redes.json').then(r => { if (!r.ok) throw 0; return r.json() }), document.fonts.ready]).then(([r]) => { R = r; P = new Palco($('#cena'), CENAS); conduz(troca); bancada() }).catch(e => { console.error(e); leg.textContent = 'Não consegui carregar as redes desta página. Recarregue para ver as cenas.' });
}
