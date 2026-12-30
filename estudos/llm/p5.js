{
const $ = q => document.querySelector(q), ctl = $('#ctl'), leg = $('#leg'), cel = W => W < 480;
let P, cena, abre = false, dez = 1, mult = false, prev = false, ex = 0, soma = 0, acerto = .9, forma = 'gopher';
// medido: ferramentas/treina-escala.py, menor erro na prova, em perguntas por letra
const REDE = /*REDE*/{"pesos": [1083, 2331, 6699, 19179, 62859], "letras": [2000, 6300, 20000, 63000, 200000], "erro": [[3.302, 3.075, 2.991, 2.968, 2.963], [3.219, 2.954, 2.74, 2.656, 2.642], [3.221, 2.906, 2.465, 2.243, 2.189], [3.258, 2.882, 2.433, 2.004, 1.871], [3.495, 2.887, 2.414, 1.921, 1.64]]}/*FIM*/;
const mil = v => Math.round(v).toLocaleString('pt-BR');
const bi = v => v >= 1e12 ? num(v / 1e12, v < 1e13 ? 1 : 0).replace(',0', '') + (v >= 1.95e12 ? ' trilhões' : ' trilhão') : v >= 1e9 ? num(v / 1e9, v < 1e10 ? 1 : 0).replace(',0', '') + (v >= 1.95e9 ? ' bilhões' : ' bilhão') : num(v / 1e6, 0) + ' milhões';
const controle = (nome, min, max, passo, v, faz, diz) => { ctl.innerHTML = `<label>${nome}: <b id="iv">${diz(v)}</b><input type="range" id="ic" min="${min}" max="${max}" step="${passo}" value="${v}"></label>`; $('#ic').oninput = e => { faz(+e.target.value); $('#iv').textContent = diz(+e.target.value); desenha() } };
// gráfico simples: pontos ligados, com o valor em cima de cada um
const grafico = (W, H, { xs, ys, rx, ry, y0, y1, nome, pre = 'g', cor = COR.azul, so = null, baixo }) => {
  const z = Math.max(11.5, Math.min(16, W / 30)), m = z * 2.2, X = i => m + xs[i] * (W - 2 * m), Y = v => 14 + z * 3.6 + (y1 - v) / (y1 - y0) * (H - z * 8.6 - 14), b = H - z * 3.2;
  return [{ k: pre + 'nome', t: 'x', x: 16, y: 10 + z, z, s: nome, b: 600 }, { k: pre + 'eixo', t: 'l', x1: 14, x2: W - 14, y1: b, y2: b, w: 1.5, o: .5 }, baixo && { k: pre + 'bx', t: 'x', x: W / 2, y: b + z * 2.8, z, a: 'm', s: baixo, b: 500 },
    ...ys.map((v, i) => i && { k: pre + 'l' + i, t: 'l', x1: X(i - 1), y1: Y(ys[i - 1]), x2: X(i), y2: Y(v), w: 3, c: cor, o: .55 }),
    ...ys.flatMap((v, i) => [{ k: pre + 'c' + i, t: 'c', x: X(i), y: Y(v), r: Math.max(5, z * .42), c: i === so ? COR.foco : cor }, ry[i] && { k: pre + 'v' + i, t: 'x', x: X(i), y: Y(v) - z * .95, z, a: 'm', s: ry[i], b: 600 }, rx[i] && { k: pre + 'x' + i, t: 'x', x: X(i), y: b + z * 1.35, z: Math.max(11, z * .92), a: 'm', s: rx[i] }])];
};
const igual = n => Array.from({ length: n }, (_, i) => i / (n - 1));
const LAC = [['As meninas foram para a', 'escola', 'gramática e costume'], ['A capital da França é', 'Paris', 'geografia'], ['Dois mais três são', 'cinco', 'aritmética'], ['“Cheese”, em português, é', 'queijo', 'tradução']];
// exatidão do GPT-3 com 50 exemplos, tabela H.1 do artigo
const TAM = ['0,1', '0,4', '0,8', '1,3', '2,7', '6,7', '13', '175'], CONTA = [['dois algarismos', [2, 4.1, 3.5, 4.5, 8.9, 11.9, 55.5, 100]], ['três algarismos', [.15, .45, .3, .55, .75, .9, 8.4, 80.4]], ['quatro algarismos', [0, .05, .05, 0, .15, .15, .4, 25.5]]];
const FORMAS = { gopher: ['Gopher', 280, .3, '280 bilhões de pesos', '0,3 trilhão'], chin: ['Chinchilla', 70, 1.4, '70 bilhões de pesos', '1,4 trilhão'] };
const CENAS = {
  tamanhos(W, H) {
    const z = Math.min(17, W / 25), R = Math.min(H * .43, (W - mede('117 milhões', z, 600) - 64) / 2.1), D = [['GPT-3, 2020', '175 bilhões', 175], ['GPT-2, 2019', '1,5 bilhão', 1.5], ['GPT-1, 2018', '117 milhões', .117]], cx = R + 14, b = 12 + 2 * R, x = 2 * R + 26;
    return [{ k: 'tc0', t: 'c', x: cx, y: b - R, r: R, c: COR.azul }, ...[1, 2].flatMap(i => { const r = Math.max(1.6, R * Math.sqrt(D[i][2] / 175)), px = x + 14, py = b - z * (i === 1 ? 5.4 : 1.4); return [{ k: 'tc' + i, t: 'c', x: px, y: py, r, c: COR.foco }, { k: 'tn' + i, t: 'x', x: px + R * .1 + 10, y: py - z * .2, z, s: D[i][0], b: 600 }, { k: 'tv' + i, t: 'x', x: px + R * .1 + 10, y: py + z * 1.1, z, s: D[i][1] }] }), { k: 'tn0', t: 'x', x: cx, y: b - R - z * .3, z, a: 'm', s: D[0][0], b: 600, c: COR.sobre }, { k: 'tv0', t: 'x', x: cx, y: b - R + z * 1.1, z, a: 'm', s: D[0][1], c: COR.sobre }];
  },
  tarefas(W, H) { const al = Math.min(92, (H - 16) / 4), z = Math.min(19, W / 21, al * .32); return LAC.flatMap(([a, r, q], i) => { const y = 10 + al * i, n = mede(a + ' ', z, 500), w = mede(r, z, 600) + 16; return [{ k: 'la' + i, t: 'x', x: 20, y: y + z * 1.3, z, s: a, b: 500 }, { k: 'lc' + i, t: 'r', x: 20 + n, y: y + z * .15, w: abre ? w : 58, h: z * 1.6, rx: 4, c: abre ? COR.azul : COR.bt }, abre && { k: 'lr' + i, t: 'x', x: 28 + n, y: y + z * 1.3, z, s: r, b: 600, c: COR.sobre }, abre && { k: 'lq' + i, t: 'x', x: 20, y: y + z * 2.75, z: Math.max(11.5, z * .85), s: 'pede ' + q, c: COR.foco, b: 600, espera: 100 * i }] }) },
  largura: (W, H) => grafico(W, H, { xs: igual(5), ys: REDE.erro.map(l => l[4]), rx: REDE.pesos.map(mil), ry: REDE.erro.map(l => num(l[4], 2)), y0: 1.6, y1: 3, nome: 'Perguntas por letra', baixo: 'pesos da rede', so: 4 }),
  texto: (W, H) => grafico(W, H, { xs: igual(5), ys: REDE.erro[4], rx: REDE.letras.map(mil), ry: REDE.erro[4].map(v => num(v, 2)), y0: 1.5, y1: 3.5, nome: 'Perguntas por letra', baixo: 'letras de texto', so: 4 }),
  juntos(W, H) {
    const z = Math.max(11.5, Math.min(16, W / 28)), x0 = z * 4.2, cw = (W - x0 - 12) / 5, ch = Math.min(60, (H - z * 5.5) / 5), y0 = z * 3.4, todos = REDE.erro.flat(), a = Math.min(...todos), b = Math.max(...todos);
    return [{ k: 'jt', t: 'x', x: x0 + cw * 2.5, y: z * 1.3, z, a: 'm', s: 'letras de texto', b: 600 }, { k: 'jp', t: 'x', x: 10, y: z * 2.8, z, s: 'pesos', b: 600 }, ...REDE.letras.map((l, j) => ({ k: 'jh' + j, t: 'x', x: x0 + cw * (j + .5), y: z * 2.8, z: Math.max(11, z * .9), a: 'm', s: mil(l) })), ...REDE.erro.flatMap((L, i) => [{ k: 'jl' + i, t: 'x', x: 10, y: y0 + ch * (i + .5) + z * .35, z: Math.max(11, z * .9), s: mil(REDE.pesos[i]) }, ...L.flatMap((v, j) => { const f = (v - a) / (b - a), m = v === a; return [{ k: `jf${i}${j}`, t: 'r', x: x0 + cw * j + 2, y: y0 + ch * i + 2, w: cw - 4, h: ch - 4, rx: 4, c: COR.bt }, { k: `jr${i}${j}`, t: 'r', x: x0 + cw * j + 2, y: y0 + ch * (i + 1) - 2 - 4, w: Math.max(3, (cw - 4) * f), h: 4, rx: 2, c: m ? COR.foco : COR.azul }, { k: `jv${i}${j}`, t: 'x', x: x0 + cw * (j + .5), y: y0 + ch * (i + .5) + z * .2, z, a: 'm', s: num(v, 2), b: m ? 600 : 500, c: m ? COR.foco : COR.tinta }] })])];
  },
  regra: (W, H) => lista(W, H, ['1', '10', '100', 'mil', '10 mil', '100 mil', '1 milhão'].slice(0, dez + 1).concat(Array(6 - dez).fill('')).map((c, i) => { const v = 100 * .891 ** i; return i <= dez ? ['custo ' + c, v, num(v, i ? 1 : 0), i === dez ? COR.foco : COR.azul] : [' ', 0, ' ', COR.campo] }), 100, 'kr'),
  eixo(W, H) {
    const c = [1, 10, 100, 1000, 10000], r = ['1', '10', '100', 'mil', '10 mil'], ys = c.map((_, i) => .891 ** i), l = ys.map(y => Math.log10(y)), xs = mult ? igual(5) : c.map(v => v / 10000);
    return grafico(W, H, { xs, ys: mult ? l : ys, rx: mult ? r : ['1', '', '', 'mil', '10 mil'], ry: [], y0: mult ? l[4] : ys[4], y1: mult ? 0 : 1, nome: 'A mesma regra, em cinco treinos', baixo: 'quanto custou o treino', so: 4 });
  },
  prever(W, H) { const v = [100, 89.1, 79.4, 70.8, 63.1], g = grafico(W, H, { xs: igual(5), ys: prev ? v : v.slice(0, 3), rx: ['1', '10', '100', 'mil', '10 mil'], ry: (prev ? v : v.slice(0, 3)).map(x => num(x, x === 100 ? 0 : 1)), y0: 55, y1: 100, nome: 'Dúvida, começando em 100', baixo: 'quanto custou o treino', so: prev ? 4 : null }); return g },
  exemplos(W, H) {
    const z = Math.max(12, Math.min(18, W / 20)), y = i => 24 + z * 1.75 * i, v = [34.2, 65.5, 80.4][ex], n = [0, 1, 50][ex], F = n === 50 ? ['312 + 454 = 766', '128 + 367 = 495', '… mais 48 contas prontas …'] : n ? ['312 + 454 = 766'] : [], hb = 24 + z * 1.75 * 4;
    return [{ k: 'ef', t: 'r', x: 14, y: 8, w: W - 28, h: hb - 18, rx: 6, c: COR.bt }, ...F.map((s, i) => ({ k: 'ex' + i, t: 'x', x: 30, y: y(i) + z, z, s, o: .8 })), { k: 'ep', t: 'x', x: 30, y: y(F.length) + z, z, s: '254 + 639 =', b: 600 }, { k: 'er', t: 'x', x: 30 + mede('254 + 639 = ', z, 600), y: y(F.length) + z, z, s: '?', b: 600, c: COR.foco }, { k: 'en', t: 'x', x: 20, y: hb + z * 1.1, z, s: `${n === 0 ? 'Sem exemplo' : n === 1 ? 'Com um exemplo' : 'Com 50 exemplos'}: acerta ${num(v, 1)}%`, b: 600 }, { k: 'eb0', t: 'r', x: 20, y: hb + z * 1.9, w: W - 40, h: Math.min(34, z * 1.9), rx: 4, c: COR.bt }, { k: 'eb', t: 'r', x: 20, y: hb + z * 1.9, w: (W - 40) * v / 100, h: Math.min(34, z * 1.9), rx: 4, c: COR.azul }];
  },
  salto: (W, H) => grafico(W, H, { xs: igual(8), ys: CONTA[soma][1], rx: TAM, ry: CONTA[soma][1].map((v, i) => i > 4 ? (v < 1 ? num(v, 1) : num(v, 0)) + '%' : ''), y0: 0, y1: 100, nome: `Somas de ${CONTA[soma][0]} que ele acerta`, baixo: 'bilhões de pesos', so: 7 }),
  regua(W, H) {
    const z = Math.max(12, Math.min(18, W / 21)), q = Math.min(64, (W - 60) / 4 - 10, H * .2), x0 = (W - 4 * q - 30) / 2, p = acerto, y1 = 26 + z, y2 = y1 + q + z * 3.4, bw = W - 48, hb = Math.min(24, H * .07);
    return [{ k: 'rt', t: 'x', x: W / 2, y: 6 + z, z, a: 'm', s: 'Cada algarismo sai certo com chance de', b: 500 }, ...[0, 1, 2, 3].flatMap(i => [{ k: 'rq' + i, t: 'r', x: x0 + i * (q + 10), y: y1, w: q, h: q, rx: 5, c: COR.azul }, { k: 'rs' + i, t: 'x', x: x0 + i * (q + 10) + q / 2, y: y1 + q / 2 + z * .35, z: Math.min(z, q * .36), a: 'm', s: pct(p), b: 600, c: COR.sobre }, i < 3 && { k: 'rv' + i, t: 'x', x: x0 + (i + 1) * (q + 10) - 5, y: y1 + q / 2 + z * .35, z, a: 'm', s: '×', b: 600 }]),
      ...[['por algarismo', p, COR.azul], ['a conta inteira', p ** 4, COR.foco]].flatMap(([s, v, c], i) => { const y = y2 + i * (hb + z * 2.2); return [{ k: 'rn' + i, t: 'x', x: 24, y: y - 8, z, s: `${s}: ${pct(v)}`, b: 600 }, { k: 'rf' + i, t: 'r', x: 24, y, w: bw, h: hb, rx: 4, c: COR.bt }, { k: 'rb' + i, t: 'r', x: 24, y, w: Math.max(1, bw * v), h: hb, rx: 4, c }] })];
  },
  curvas(W, H) {
    const z = Math.max(11.5, Math.min(16, W / 28)), x0 = 22, x1 = W - 22, yb = H - z * 3.4, yt = 14 + z * 3.2, ps = Array.from({ length: 41 }, (_, i) => i / 40), f = t => .1 + .88 * t, X = t => x0 + t * (x1 - x0), Y = v => yb - v * (yb - yt), d = g => 'M' + ps.map(t => `${X(t).toFixed(1)} ${Y(g(t)).toFixed(1)}`).join('L'), faixa = g => { const a = ps.map(t => [X(t), Y(g(t))]); return 'M' + a.map(([x, y]) => `${x.toFixed(1)} ${(y - 2).toFixed(1)}`).join('L') + 'L' + a.reverse().map(([x, y]) => `${x.toFixed(1)} ${(y + 2).toFixed(1)}`).join('L') + 'Z' };
    return [{ k: 'ut', t: 'x', x: 16, y: 10 + z, z, s: 'A mesma máquina, duas réguas', b: 600 }, { k: 'ue', t: 'l', x1: x0, x2: x1, y1: yb, y2: yb, o: .5 }, { k: 'ua', t: 'p', d: faixa(f), c: COR.azul }, { k: 'ub', t: 'p', d: faixa(t => f(t) ** 4), c: COR.foco }, { k: 'u1', t: 'x', x: X(.46), y: Y(f(.46)) - z * 1.3, z, a: 'd', s: 'por algarismo', b: 600, c: COR.azul }, { k: 'u2', t: 'x', x: X(.5), y: Y(f(.62) ** 4), z, a: 'd', s: 'conta inteira', b: 600, c: COR.foco }, { k: 'u3', t: 'x', x: W / 2, y: yb + z * 1.9, z, a: 'm', s: 'máquina cada vez maior', b: 500 }];
  },
  forma(W, H) {
    const z = Math.min(17, W / 23), mx = W - 48, my = H - z * 6, y0 = 12 + my, R = f => ({ w: FORMAS[f][1] / 280 * mx, h: FORMAS[f][2] / 1.5 * my }), F = FORMAS[forma], o = forma === 'gopher' ? 'chin' : 'gopher', q = R(forma), s = R(o);
    return [{ k: 'fo', t: 'r', x: 24, y: y0 - s.h, w: s.w, h: s.h, rx: 4, c: COR.bt }, { k: 'fr', t: 'r', x: 24, y: y0 - q.h, w: q.w, h: q.h, rx: 4, c: forma === 'gopher' ? COR.azul : COR.foco, o: .92 }, { k: 'fn' + forma, t: 'x', x: 24, y: y0 + z * 1.5, z, s: F[0], b: 600 }, { k: 'fb' + forma, t: 'x', x: 24, y: y0 + z * 2.8, z, s: `largura: ${F[3]}` }, { k: 'fh' + forma, t: 'x', x: 24, y: y0 + z * 4.1, z, s: `altura: ${F[4]} de pedaços lidos` }];
  },
  razao: (W, H) => lista(W, H, [['Gopher, 2021', 1.07, '1'], ['GPT-3, 2020', 1.7, '1,7'], ['Chinchilla, 2022', 20, '20', COR.foco]], 20, 'rz'),
  chao: (W, H) => pilha(W, H, [['GPT-3, como foi feito', 0], ['Dez vezes a conta', 1], ['Cem vezes a conta', 2]].map(([s, i]) => { const [n, d] = i ? melhor(6 * 175e9 * 3e11 * 10 ** i) : [175e9, 3e11]; return [s, ...partes(n, d)] })),
  aberto(W, H) { const z = Math.min(18, W / 21), col = 20, q = Math.min((W - 40) / col, (H - z * 4) / 16), x0 = (W - q * col) / 2; return [...Array.from({ length: 314 }, (_, i) => ({ k: 'ob' + i, t: 'r', x: x0 + i % col * q + 1, y: 10 + Math.floor(i / col) * q + 1, w: q - 2, h: q - 2, rx: 2, c: COR.azul, espera: i * 2 })), { k: 'ot', t: 'x', x: W / 2, y: 10 + q * 16 + z * 1.6, z, a: 'm', s: '314 sextilhões de contas', b: 600 }] },
};
// fórmula de Chinchilla com os coeficientes refeitos por Besiroglu e outros, 2024
const partes = (n, d) => [1.8172, 482.01 / n ** .3478, 2085.43 / d ** .3658], total = (n, d) => partes(n, d).reduce((a, b) => a + b);
const melhor = C => { let m = [9]; for (let i = 0; i <= 1200; i++) { const n = 10 ** (7 + i / 200), d = C / 6 / n, v = total(n, d); if (v < m[0]) m = [v, n, d] } return [m[1], m[2]] };
const Q = 1.442695;   // de nats, a unidade do artigo, para perguntas de sim ou não
const pilha = (W, H, L, pre = 'pi') => {
  const z = Math.max(11.5, Math.min(17, W / 24)), al = Math.min(92, (H - z * 5.4) / L.length), larg = W - 48, mx = 3.1, yl = 10 + al * L.length;
  return L.flatMap(([n, ...p], i) => { const v = p.map(x => x * Q), y = 10 + al * i, h = Math.min(30, al - z * 2.1); let x = 24; return [{ k: pre + 'n' + i, t: 'x', x: 24, y: y + z, z, s: n, b: 600 }, { k: pre + 'v' + i, t: 'x', x: W - 24, y: y + z, z, a: 'd', s: `${num(v[0], 2)} + ${num(v[1] + v[2], 2)}`, b: 600 }, ...v.map((q, j) => { const w = larg * q / mx, X = x; x += w; return { k: `${pre}s${i}${j}`, t: 'r', x: X, y: y + z * 1.45, w, h, rx: 2, c: [COR.bt, COR.azul, COR.foco][j] } })] }).concat(['não encolhe: faz parte da língua', 'falta tamanho', 'falta leitura'].flatMap((s, j) => [{ k: pre + 'q' + j, t: 'r', x: 24, y: yl + z * (.3 + j * 1.45), w: z * .8, h: z * .8, rx: 2, c: [COR.bt, COR.azul, COR.foco][j] }, { k: pre + 'r' + j, t: 'x', x: 24 + z * 1.3, y: yl + z * (1.05 + j * 1.45), z, s }]));
};
const LEG = {
  tamanhos: () => 'A área de cada círculo é o número de pesos.', tarefas: () => abre ? 'Cada lacuna pede um tipo de conhecimento. Frases nossas.' : 'Qual é a próxima palavra? Tente antes de abrir.',
  largura: () => 'Nosso teste: a mesma rede de letras, em cinco tamanhos, com o mesmo texto. Menos é melhor.', texto: () => 'Nosso teste: a mesma rede, a maior, com cinco quantidades de texto.', juntos: () => 'Perguntas por letra em 25 treinos. A barrinha é a dúvida: quanto mais curta, melhor.',
  regra: () => dez ? `${dez} ${dez > 1 ? 'passos' : 'passo'}: cada um custa dez vezes mais que o anterior e tira 10,9% da dúvida que havia.` : 'O ponto de partida.', eixo: () => mult ? 'Cada passo para a direita multiplica o custo por dez, e cada passo para baixo tira a mesma porcentagem.' : 'Na régua de todo dia, os três primeiros treinos ficam amontoados no canto.',
  prever: () => prev ? 'Os dois últimos pontos são a reta continuada, e não treinos feitos.' : 'Exemplo com os números da regra de 2020, e não treinos de verdade.', exemplos: () => 'Contas inventadas. As porcentagens são do artigo do GPT-3, em somas de três algarismos.', salto: () => 'GPT-3 em oito tamanhos, com 50 exemplos na frente. Os tamanhos estão lado a lado, sem respeitar a distância entre eles.',
  regua: () => `${pct(acerto)} × ${pct(acerto)} × ${pct(acerto)} × ${pct(acerto)} = ${pct(acerto ** 4)}`, curvas: () => 'Desenho ilustrativo: a linha de cima sobe por igual, e a de baixo é a chance de quatro acertos seguidos.',
  forma: () => 'A área é a conta do treino, quase igual nas duas. A forma clara, atrás, é a outra máquina.', razao: () => 'Pedaços lidos para cada peso.', chao: () => 'Perguntas por pedaço, previstas pela fórmula. As duas de baixo usam a melhor divisão entre tamanho e leitura.', aberto: () => 'Cada quadradinho é um sextilhão, o número 1 seguido de 21 zeros.',
};
const desenha = () => { leg.textContent = LEG[cena](); P.mostra(cena) };
const troca = n => {
  cena = n; ctl.innerHTML = '';
  if (n === 'tarefas') { abre = false; const pinta = () => { ctl.innerHTML = `<button type="button" id="mais">${abre ? 'Esconder' : 'Mostrar as respostas'}</button>`; $('#mais').onclick = () => { abre = !abre; pinta(); desenha() } }; pinta() }
  if (n === 'regra') { dez = 1; controle('Passos de dez vezes', 0, 6, 1, 1, v => dez = v, v => v) }
  if (n === 'eixo') { mult = false; botoes(ctl, [['0', 'Régua que soma'], ['1', 'Régua que multiplica']], '0', v => { mult = v === '1'; desenha() }) }
  if (n === 'prever') { prev = false; botoes(ctl, [['0', 'Três treinos'], ['1', 'Esticar a reta']], '0', v => { prev = v === '1'; desenha() }) }
  if (n === 'exemplos') { ex = 0; botoes(ctl, [['0', 'Nenhum'], ['1', '1 exemplo'], ['2', '50 exemplos']], '0', v => { ex = +v; desenha() }) }
  if (n === 'salto') { soma = 0; botoes(ctl, [['0', '2 algarismos'], ['1', '3'], ['2', '4']], '0', v => { soma = +v; desenha() }) }
  if (n === 'regua') { acerto = .5; controle('Acerto por algarismo', 30, 100, 5, 50, v => acerto = v / 100, v => v + '%') }
  if (n === 'forma') { forma = 'gopher'; botoes(ctl, [['gopher', 'Gopher'], ['chin', 'Chinchilla']], 'gopher', v => { forma = v; desenha() }) }
  desenha();
};
P = new Palco($('#cena'), CENAS); conduz(troca);
// laboratório: dividir o orçamento
const C0 = 6 * 175e9 * 3e11, CUSTO = [['-2', 'Um centésimo do GPT-3'], ['0', 'O mesmo que o GPT-3'], ['2', 'Cem vezes o GPT-3']]; let custo = 0, tam = 11.24;
const svg = $('#lb'), LP = new Palco(svg, { b(W, H) { const C = C0 * 10 ** custo, n = 10 ** tam, d = C / 6 / n, [mn, md] = melhor(C), [e, a, b] = partes(n, d), m = partes(mn, md), mx = Math.max(.36, Math.min(1.2, (m[1] + m[2]) * 2.2)), quanto = v => num(v * Q, 2), z = Math.max(11.5, Math.min(17, W / 24)), l = W - 4, al = (H - z * 2) / 2, faz = (nome, a, b, i) => { const y = al * i, h = Math.min(34, al - z * 2), wa = Math.min(l, l * a / mx), wb = Math.min(l - wa, l * b / mx); return [{ k: 'n' + i, t: 'x', x: 2, y: y + z, z, s: nome, b: 600 }, { k: 'v' + i, t: 'x', x: W - 2, y: y + z, z, a: 'd', s: quanto(a + b) + ' pergunta', b: 600 }, { k: 'f' + i, t: 'r', x: 2, y: y + z * 1.5, w: l, h, rx: 4, c: COR.bt }, { k: 'a' + i, t: 'r', x: 2, y: y + z * 1.5, w: wa, h, rx: 3, c: COR.azul }, { k: 'b' + i, t: 'r', x: 2 + wa, y: y + z * 1.5, w: Math.max(0, wb), h, rx: 3, c: COR.foco }] }; return [...faz('A sua divisão', a, b, 0), ...faz('A melhor possível', m[1], m[2], 1), { k: 'q1', t: 'c', x: 9, y: H - z * .7, r: 6, c: COR.azul }, { k: 'q2', t: 'x', x: 21, y: H - z * .35, z, s: 'falta tamanho' }, { k: 'q3', t: 'c', x: 48 + mede('falta tamanho', z), y: H - z * .7, r: 6, c: COR.foco }, { k: 'q4', t: 'x', x: 60 + mede('falta tamanho', z), y: H - z * .35, z, s: 'falta leitura' }] } });
const lab = () => {
  const C = C0 * 10 ** custo, n = 10 ** tam, d = C / 6 / n, r = d / n, [mn, md] = melhor(C), dif = total(n, d) - total(mn, md), t0 = total(n, d); let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; total(...melhor(C * m)) > t0 ? lo = m : hi = m }
  $('#lv').textContent = bi(n); $('#ln').textContent = `${bi(n)} de pesos, ${bi(d)} de pedaços lidos: ${r < .1 ? 'menos de 0,1' : r < 10 ? num(r, 1) : mil(r)} ${r < .1 || r < 1.95 && r >= .95 ? 'pedaço' : 'pedaços'} por peso.`;
  $('#lt').textContent = (dif < .003 ? 'Está praticamente no melhor ponto. ' : r < md / mn ? 'Máquina grande demais para o que leu. Tente diminuir. ' : 'Muita leitura para uma máquina tão pequena. Tente aumentar. ') + (dif >= .003 ? `Bem dividido, o mesmo resultado sairia por ${hi < .01 ? 'menos de 1%' : pct(hi)} da conta. ` : '') + (d > 4e14 ? 'E esse texto não existe: passa dos 400 trilhões estimados no desvio anterior.' : ''); LP.mostra('b');
};
botoes($('#lc'), CUSTO, '0', v => { custo = +v; const c = Math.log10(C0 * 10 ** custo / 6) / 2; $('#lg').min = (c - 2).toFixed(2); $('#lg').max = (c + 1).toFixed(2); tam = Math.min(c + 1, Math.max(c - 2, tam)); $('#lg').value = tam; lab() });
$('#lg').oninput = e => { tam = +e.target.value; lab() }; { const c = Math.log10(C0 / 6) / 2; $('#lg').min = (c - 2).toFixed(2); $('#lg').max = (c + 1).toFixed(2); $('#lg').value = tam } lab();
}
