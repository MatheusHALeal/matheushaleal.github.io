{
const $ = q => document.querySelector(q), ctl = $('#ctl'), leg = $('#leg');
const FRASE = 'o relator pediu mais tempo para ler', INI = 10, NOVAS = { 1: 6.3, 2: 40.7, 3: 71, 4: 84.3, 5: 90.6, 6: 94 };   // NOVAS: ferramentas/medidas.js
const QUEDA = [['nada', 3.93], ['1 letra', 3.13], ['2 letras', 2.49], ['3 letras', 1.83], ['4 letras', 1.41]];
const nome = c => c === ' ' ? 'espaço' : c;
let M, P, cena, escondida = 'C', jeito = 'um', modo = 'fila', tent = [], erradas = new Set(), maq = false, ordem = 2, folha, relogio;

// barras deitadas, uma por letra; a mesma letra anda de um desenho para o outro
const barras = (W, H, d, titulo, pre = 'b', max = 8) => {
  const s = d.reduce((a, x) => a + x[1], 0) || 1, L = d.slice(0, max), top = titulo ? Math.max(58, H * .15) : 18, al = Math.min(54, (H - top - 14) / max), x0 = Math.max(84, W * .17), larg = W - x0 - 76, z = Math.min(24, al * .56);
  return [titulo && { k: pre + 'tit', t: 'x', x: 24, y: top * .62, z: Math.min(26, W / 17), s: titulo, b: 500 },
    ...L.flatMap(([c, v], i) => { const y = top + i * al, f = v / s; return [
      { k: pre + 'n' + c, t: 'x', x: x0 - 12, y: y + al * .62, z: c.length > 1 || c === ' ' ? Math.min(z, 17) : z, a: 'd', s: nome(c), b: 600 },
      { k: pre + 'r' + c, t: 'r', x: x0, y: y + al * .12, w: Math.max(2, larg * f / Math.max(.3, L[0][1] / s)), h: al * .72, rx: 3, c: COR.azul, de: { w: 0 } },
      { k: pre + 'v' + c, t: 'x', x: x0 + Math.max(2, larg * f / Math.max(.3, L[0][1] / s)) + 9, y: y + al * .6, z: Math.min(z, 18), s: pct(f), de: { x: x0 } }] })];
};
// o jogo de adivinhar uma letra entre quatro. Cada quadradinho é uma pergunta feita.
const RODADAS = [...'AAAABBCD'], CAMINHO = {
  meio: { n: { A: 2, B: 2, C: 2, D: 2 }, nos: [['A ou B?', .5, 0, 'ABCD'], ['A?', .27, 1, 'AB'], ['C?', .73, 1, 'CD']], fios: [[0, 1, 'AB'], [0, 2, 'CD'], [1, 'A', 'A'], [1, 'B', 'B'], [2, 'C', 'C'], [2, 'D', 'D']], x: { A: .14, B: .4, C: .6, D: .86 } },
  um: { n: { A: 1, B: 2, C: 3, D: 3 }, nos: [['A?', .3, 0, 'ABCD'], ['B?', .54, 1, 'BCD'], ['C?', .74, 2, 'CD']], fios: [[0, 'A', 'A'], [0, 1, 'BCD'], [1, 'B', 'B'], [1, 2, 'CD'], [2, 'C', 'C'], [2, 'D', 'D']], x: { A: .13, B: .38, C: .6, D: .88 } },
};
const vezesP = n => ['nenhuma pergunta', 'uma pergunta', 'duas perguntas', 'três perguntas'][n];
const quadrinhos = (k, x, y, n, q, c) => Array.from({ length: n }, (_, i) => ({ k: k + i, t: 'r', x: x - (n * (q + 3) - 3) / 2 + i * (q + 3), y, w: q, h: q, rx: 2, c }));
const arvore = (W, H, j) => {
  const J = CAMINHO[j], fundo = Math.max(...Object.values(J.n)), q = Math.max(9, Math.min(15, H * .04)), lado = Math.max(26, Math.min(46, H * .12)), alt = Math.max(24, Math.min(38, H * .1)), topo = alt / 2 + 8, passo = (H - topo - lado / 2 - q - 14) / fundo, z = Math.min(20, alt * .62);
  const px = v => typeof v === 'number' ? J.nos[v][1] * W : J.x[v] * W, ny = v => typeof v === 'number' ? J.nos[v][2] : J.n[v], py = v => topo + ny(v) * passo, no = s => s.includes(escondida);
  return [
    ...J.fios.map(([a, b, s], i) => ({ k: 'af' + i, t: 'l', x1: px(a), y1: py(a), x2: px(b), y2: py(b), w: no(s) ? 5 : 2, c: no(s) ? COR.foco : COR.tinta, o: no(s) ? 1 : .3 })),
    ...J.fios.map(([a, b, s], i) => { const e = px(b) < px(a); return { k: 'as' + i, t: 'x', x: (px(a) + px(b)) / 2 + (e ? -13 : 13), y: (py(a) + py(b)) / 2 - (H < 330 ? 1 : 3), z: Math.min(16, z), a: e ? 'd' : 'e', s: e ? 'sim' : 'não', b: no(s) ? 600 : 400, o: no(s) ? 1 : .55 } }),
    ...J.nos.flatMap(([t, , , s], i) => { const w = mede('É ' + t, z, 600) + 24, on = no(s); return [{ k: 'an' + i, t: 'r', x: px(i) - w / 2, y: py(i) - alt / 2, w, h: alt, rx: alt / 2, c: on ? COR.foco : COR.bt }, { k: 'at' + i, t: 'x', x: px(i), y: py(i) + z * .35, z, a: 'm', s: 'É ' + t, b: 600, c: on ? COR.sobre : COR.tinta }] }),
    ...[...'ABCD'].flatMap(l => { const x = px(l), y = py(l), on = l === escondida; return [{ k: 'al' + l, t: 'r', x: x - lado / 2, y: y - lado / 2, w: lado, h: lado, rx: 5, c: on ? COR.azul : COR.bt }, { k: 'ax' + l, t: 'x', x, y: y + lado * .21, z: lado * .6, a: 'm', s: l, b: 600, c: on ? COR.sobre : COR.tinta }, ...quadrinhos('aq' + l, x, y + lado / 2 + 7, J.n[l], q, COR.foco).map(v => ({ ...v, o: on ? 1 : .4 }))] })];
};
const carta = (i, x, y, l, t = RODADAS[i]) => [{ k: 'ro' + i, t: 'r', x: x - l / 2, y: y - l / 2, w: l, h: l, rx: 5, c: COR.azul }, { k: 'rx' + i, t: 'x', x, y: y + l * .21, z: l * .6, a: 'm', s: t, b: 600, c: COR.sobre }];
// uma pilha de perguntas por rodada, e a média como linha
const pilhas = (W, H, L, N, max) => {
  const cw = Math.min(80, (W - 40) / 8), x0 = (W - cw * 8) / 2, l = Math.min(cw * .76, H * .16), base = H - l - 22, u = Math.min(cw, (base - 40) / max), m = N.reduce((a, b) => a + b, 0) / N.length, y = base - m * u, z = Math.min(19, W / 21), v = u > 14 ? 3 : 1.5;
  return [...L.flatMap((a, i) => { const x = x0 + cw * (i + .5); return [...carta(i, x, H - l / 2 - 8, l, a), ...Array.from({ length: N[i] }, (_, j) => ({ k: `mq${i}_${j}`, t: 'r', x: x - cw * .38, y: base - (j + 1) * u + v, w: cw * .76, h: u - v, rx: Math.min(3, u / 6), c: COR.foco, de: { h: 0 }, espera: i * 60 }))] }),
    { k: 'ml', t: 'l', x1: x0, x2: x0 + cw * 8, y1: y, y2: y, w: 3 }, { k: 'mt', t: 'x', x: x0 + 2, y: y - 10, z, s: `média: ${num(m, m % 1 ? (m === 1.75 ? 2 : 1) : 0)}`, b: 600 }];
};
// quantas perguntas cada letra pede no melhor jogo possível: junta sempre os dois grupos mais raros (Huffman, 1952)
const melhorJogo = d => { let g = d.map(([c, v]) => [v, { [c]: 0 }]); while (g.length > 1) { g.sort((a, b) => a[0] - b[0]); const [a, b] = g.splice(0, 2), f = {}; for (const o of [a[1], b[1]]) for (const c in o) f[c] = o[c] + 1; g.push([a[0] + b[0], f]) } return g[0][1] };
const fatia = d => { const n = d.reduce((a, x) => a + x[1], 0); return d.map(([c, v]) => [c, v / n]) };
const OITO = [...'ABCDEFGH'], FILA = [1, 2, 3, 4, 5, 6, 7, 7];   // na última, um “não” para G já entrega o H
// linhas feitas de quadrados, um por pergunta; o último pode ser um pedaço
const filas = (W, H, d, max) => {
  const al = Math.min(112, (H - 16) / d.length), z = Math.min(19, Math.max(12, al * .27), 19 * (W - 44) / Math.max(...d.map(x => mede(x[0], 19, 500)))), u = Math.min(74, (W - 48 - Math.max(...d.map(x => mede(x[2], z))) - 14) / max), h = Math.min(u, al - z * 1.45 - 9);
  return d.flatMap(([n, v, r, c], i) => { const y = 10 + i * al, m = Math.ceil(v - 1e-9); return [{ k: 'fn' + i, t: 'x', x: 24, y: y + z, z, s: n, b: 500 },
    ...Array.from({ length: m }, (_, j) => ({ k: `fq${i}_${j}`, t: 'r', x: 24 + j * u, y: y + z * 1.45, w: Math.max(1.5, u * Math.min(1, v - j) - 3), h, rx: 3, c, de: { w: 0 }, espera: j * 70 })),
    { k: 'fv' + i, t: 'x', x: 24 + (v ? v * u + 9 : 0), y: y + z * 1.45 + h / 2 + z * .36, z, s: r, b: 600 }] });
};
const CENAS = {
  jogo(W, H) {
    const n = FRASE.length - INI, m = 18, cw = Math.min(26, (W - 2 * m) / n), x0 = (W - cw * n) / 2, meio = Math.max(74, maq || tent.length === n ? H * .5 : tent.length ? H * .72 : H * .58), alt = Math.max(20, meio - 78), u = Math.min(16, alt / 14), ub = Math.min(16, (H - meio - 30) / 18), r = [{ k: 'jp', t: 'x', x: x0, y: 34, z: Math.min(26, W / 17), s: 'o relator…', b: 500 }];
    for (let i = 0; i < n; i++) {
      const c = FRASE[INI + i], x = x0 + i * cw, ja = i < tent.length, v = tent[i], feito = maq;
      r.push({ k: 'jl' + i, t: 'x', x: x + cw / 2, y: meio + 5, z: Math.min(24, cw * 1.150), a: 'm', b: 600, s: ja || feito ? (c === ' ' ? '·' : c) : i === tent.length ? '?' : '–', c: i === tent.length && !feito ? COR.foco : COR.tinta });
      if (ja && v) r.push({ k: 'jb' + i, t: 'r', x: x + 1.5, y: meio - 22 - u * Math.min(v, 14), w: cw - 3, h: u * Math.min(v, 14), rx: 2, c: COR.foco, de: { h: 0, y: meio - 22 } });
      if (maq) { const t = M.tentativas(' ' + FRASE.slice(0, INI + i), c); r.push({ k: 'jm' + i, t: 'r', x: x + 1.5, y: meio + 16, w: cw - 3, h: Math.max(2, ub * t), rx: 2, c: COR.azul, de: { h: 0 }, espera: i * 45 }) }
    }
    return r;
  },
  solta: (W, H) => barras(W, H, M.depois(''), 'A letra seguinte, sem pista'),
  t: (W, H) => barras(W, H, M.depois('t'), 'Depois de “t”'),
  q: (W, H) => barras(W, H, M.depois('q'), 'Depois de “q”'),
  iguais: (W, H) => arvore(W, H, 'meio'),
  rodadas(W, H) {
    const al = Math.min(112, (H - 12) / 4), l = Math.min(al * .74, (W - 48) / 7.5), z = Math.min(19, Math.max(13, al * .27)); let i = 0;
    return [4, 2, 1, 1].flatMap((n, k) => { const y = 6 + al * (k + .5), r = []; for (let j = 0; j < n; j++) r.push(...carta(i++, 24 + l / 2 + j * (l + 6), y, l)); r.push({ k: 'rt' + k, t: 'x', x: 24 + n * (l + 6) + 8, y: y + z * .35, z, s: `${n} em 8`, b: 500 }); return r });
  },
  desigual: (W, H) => arvore(W, H, 'um'),
  media: (W, H) => pilhas(W, H, RODADAS, RODADAS.map(l => CAMINHO[jeito].n[l]), 3),
  // o que sobra depois de cada resposta, para duas perguntas possíveis
  elimina(W, H) {
    const bl = Math.min(250, H / 2), z = Math.min(20, W / 21), pa = Math.max(24, Math.min(38, bl * .2)), dir = mede('sobram 7', z, 600) + 12, esq = mede('não', z, 600) + 12, c = Math.min(52, (W - 40 - dir - esq) / 8, (bl - pa - 26) / 2), x0 = 20 + esq;
    return [['É A?', [1, 0, 0, 0, 0, 0, 0, 0]], ['Está entre A, B, C e D?', [1, 1, 1, 1, 0, 0, 0, 0]]].flatMap(([p, S], b) => { const y0 = 6 + b * bl; return [{ k: 'ep' + b, t: 'r', x: 20, y: y0, w: mede(p, z, 600) + 26, h: pa, rx: pa / 2, c: COR.foco }, { k: 'et' + b, t: 'x', x: 33, y: y0 + pa / 2 + z * .35, z, s: p, b: 600, c: COR.sobre },
      ...['sim', 'não'].flatMap((q, k) => { const y = y0 + pa + 7 + k * (c + 3), n = S.filter(v => !!v === !k).length; return [{ k: `er${b}${k}`, t: 'x', x: 20, y: y + c / 2 + z * .33, z, s: q, b: 600 }, ...S.flatMap((v, i) => { const on = !!v === !k, x = x0 + i * c; return [{ k: `eq${b}${k}${i}`, t: 'r', x, y, w: c - 4, h: c - 4, rx: 4, c: on ? COR.azul : COR.bt, o: on ? 1 : .6 }, { k: `el${b}${k}${i}`, t: 'x', x: x + (c - 4) / 2, y: y + (c - 4) / 2 + c * .19, z: c * .54, a: 'm', s: OITO[i], b: 600, c: on ? COR.sobre : COR.tinta, o: on ? 1 : .3 }] }), { k: `es${b}${k}`, t: 'x', x: x0 + 8 * c + 6, y: y + c / 2 + z * .33, z, s: n > 1 ? `sobram ${n}` : 'sobra 1', b: 600 }] })] });
  },
  oito: (W, H) => pilhas(W, H, OITO, modo === 'fila' ? FILA : Array(8).fill(3), 7),
  // a largura da pilha é a chance da letra; a altura, as perguntas que ela pede
  jogot(W, H) {
    const d = fatia(M.depois('t')).filter(x => x[1] > .005), N = melhorJogo(M.depois('t')), larg = W - 40, z = Math.min(24, W / 17), base = H - z * 2.1 - 14, u = Math.min(80, (base - 34) / 5), m = fatia(M.depois('t')).reduce((a, [c, v]) => a + v * N[c], 0); let x = 20;
    return [...d.flatMap(([c, v], i) => { const w = v * larg, x0 = x; x += w; return [...Array.from({ length: N[c] }, (_, j) => ({ k: `tq${c}_${j}`, t: 'r', x: x0 + 1, y: base - (j + 1) * u + 2, w: Math.max(2, w - 3), h: u - 3, rx: Math.min(3, w / 4), c: COR.foco, de: { h: 0 }, espera: i * 80 })),
      w > 11 && { k: 'tn' + c, t: 'x', x: x0 + w / 2, y: base + z * 1.05, z, a: 'm', s: c, b: 600 }, w > 11 && { k: 'tv' + c, t: 'x', x: x0 + w / 2, y: base + z * 1.05 + Math.min(18, z) + 2, z: Math.min(15, W / 26), a: 'm', s: Math.round(v * 100) }] }),
      { k: 'ml', t: 'l', x1: 20, x2: W - 20, y1: base - m * u, y2: base - m * u, w: 3 }, { k: 'mt', t: 'x', x: 22, y: base - m * u - 10, z: Math.min(19, W / 21), s: `média: ${num(m)}`, b: 600 }];
  },
  // as três telas de antes, agora com as perguntas ao lado
  lado(W, H) {
    const al = Math.min(200, (H - 8) / 3), z = Math.min(19, Math.max(14, al * .16)), q = Math.min(34, W * .058), dir = 4 * (q + 3) + mede('3,9', z, 600) + 12, lb = W - 44 - dir - 14, A = [' ', ...'abcdefghijklmnopqrstuvwxyz'], cw = lb / 27, xd = 22 + lb + 18, zl = Math.max(11, Math.min(14, cw));
    return [['Depois de “q”', 'q'], ['Depois de “t”', 't'], ['Sem pista', '']].flatMap(([n, c], i) => {
      const y0 = 4 + i * al, base = y0 + al - zl - 12, alt = base - y0 - z - 12, F = Object.fromEntries(fatia(M.depois(c))), mx = Math.max(...Object.values(F)), v = bits(M.depois(c)), nomes = []; for (const [l] of M.depois(c)) { const k = A.indexOf(l); if (F[l] >= .04 && nomes.every(o => Math.abs(o - k) * cw > 9)) nomes.push(k) }
      return [{ k: 'ln' + i, t: 'x', x: 22, y: y0 + z, z, s: n, b: 600 }, { k: 'lf' + i, t: 'l', x1: 22, x2: 22 + lb, y1: base + 1, y2: base + 1, w: 1, o: .4 },
        ...A.map((l, k) => F[l] && { k: `lb${i}${l}`, t: 'r', x: 22 + k * cw + .5, y: base - alt * F[l] / mx, w: cw - 1.5, h: alt * F[l] / mx, rx: 1, c: COR.azul }),
        ...nomes.map(k => ({ k: `ll${i}${k}`, t: 'x', x: 22 + (k + .5) * cw, y: base + zl + 3, z: zl, a: 'm', s: A[k] === ' ' ? '␣' : A[k], b: 500 })),
        ...Array.from({ length: Math.ceil(v) }, (_, j) => ({ k: `lq${i}${j}`, t: 'r', x: xd + j * (q + 3), y: base - q, w: q * Math.min(1, v - j), h: q, rx: 3, c: COR.foco, de: { w: 0 }, espera: 200 + j * 90 })),
        { k: 'lv' + i, t: 'x', x: xd + v * (q + 3) + (v ? 5 : 0), y: base - q / 2 + z * .36, z, s: v ? num(v) : 'zero', b: 600 }];
    });
  },
  // a dúvida que cada letra deixa, da mais comum para a mais rara
  porletra(W, H) {
    const L = M.depois(''), n = L.reduce((a, x) => a + x[1], 0), cw = (W - 40) / L.length, zl = Math.max(11, Math.min(17, cw * .8)), base = H - zl - 14, u = (base - 34) / 4, m = L.reduce((a, [c, v]) => a + v / n * bits(M.depois(c)), 0);
    return [...L.flatMap(([c], i) => { const v = bits(M.depois(c)), x = 20 + i * cw, on = c === 't' || c === 'q'; return [{ k: 'pb' + c, t: 'r', x: x + 1, y: base - v * u, w: cw - 2.5, h: Math.max(1.5, v * u), rx: 2, c: on ? COR.foco : COR.azul, o: on ? 1 : .75, de: { h: 0, y: base }, espera: i * 18 }, { k: 'pn' + c, t: 'x', x: x + cw / 2, y: base + zl + 3, z: zl, a: 'm', s: c === ' ' ? '␣' : c, b: on ? 600 : 500 }] }),
      { k: 'ml', t: 'l', x1: 20, x2: W - 20, y1: base - m * u, y2: base - m * u, w: 3 }, { k: 'mt', t: 'x', x: W - 20, y: base - m * u - 10, z: Math.min(19, W / 21), a: 'd', s: `média: ${num(m)}`, b: 600 }];
  },
  queda: (W, H) => filas(W, H, QUEDA.map(([n, v]) => ['Vendo ' + n, v, num(v), COR.foco]), 4),
  pessoas: (W, H) => filas(W, H, [['Se tudo tivesse a mesma chance', 4.76, '4,8', COR.azul], ['Quem leu as cem letras anteriores', 1, 'cerca de 1', COR.foco]], 4.8),
  gera0: () => [], gera2: () => [], gera5: () => [],
  lei: (W, H) => barras(W, H, M.depoisDaPalavra('projeto de'), 'Depois de “projeto de”', 'w', 6),
  novas: (W, H) => coluna(W, H, Object.entries(NOVAS).map(([k, v]) => [k + (k > 1 ? ' palavras seguidas' : ' palavra'), v, Math.round(v) + '% novas', COR.azul]), 100),
  prova: (W, H) => prova(W, H, false), prova1: (W, H) => prova(W, H, true),
  caminho(W, H) {
    const z = Math.min(22, W / 17), zp = Math.max(12, Math.min(17, W / 24)), y0 = 14 + z * 3.4, al = Math.min(64, (H - y0) / 4);
    return [...frase(W, z, FOCO[falta]), ...QUATRO.flatMap(([n, t], i) => { const y = y0 + i * al, on = i === falta; return [{ k: 'kf' + i, t: 'r', x: 16, y, w: W - 32, h: al - 5, rx: 5, c: on ? COR.azul : COR.bt }, { k: 'kn' + i, t: 'x', x: 28, y: y + (al - 5) / 2 + zp * .35, z: zp, s: n, b: 600, c: on ? COR.sobre : COR.tinta }, { k: 'kt' + i, t: 'x', x: 28 + mede('Comparar  ', zp, 600), y: y + (al - 5) / 2 + zp * .35, z: Math.max(11.5, zp * .92), s: t, c: on ? COR.sobre : COR.tinta }] })];
  },
  buraco(W, H) {
    const p = 'o deputado rejeitou o projeto porque ele era caro'.split(' '), al = (H - 34) / 9, x = Math.min(W * .42, 230), z = Math.min(30, al * .6), k = Math.min(9, (W - x - 90) / 30);
    return p.flatMap((w, i) => { const v = M.vezes(w), y = 26 + i * al + al * .5; return [{ k: 'g' + i, t: 'x', x: x - 18, y: y + z * .32, z, a: 'd', b: v ? 400 : 600, c: v ? COR.tinta : COR.foco, s: w },
      { k: 'gr' + i, t: 'r', x, y: y - al * .24, w: v ? Math.max(3, Math.min(v, 30) * k) : 0, h: al * .48, rx: 3, c: COR.azul, de: { w: 0 } },
      v > 30 && { k: 'gc' + i, t: 'r', x: x + 30 * k * .72, y: y - al * .3, w: 6, h: al * .6, c: COR.campo },
      { k: 'gt' + i, t: 'x', x: v ? x + Math.max(3, Math.min(v, 30) * k) + 9 : x, y: y + 6, z: 16, c: v ? COR.tinta : COR.foco, s: v ? (v + (v > 1 ? ' vezes' : ' vez')) : w === 'rejeitou' ? 'nunca viu (“rejeitado”: 3)' : 'nunca viu' }] });
  },
};
const coluna = (W, H, d, max) => {
  const al = Math.min(82, (H - 20) / d.length), larg = W - 48 - Math.min(128, W * .3), z = Math.min(18, Math.max(13, al * .29));
  return d.flatMap(([n, v, r, c], i) => { const y = 14 + i * al; return [{ k: 'cn' + i, t: 'x', x: 24, y: y + z, z, s: n, b: 500 }, { k: 'cb' + i, t: 'r', x: 24, y: y + z * 1.45, w: larg * v / max, h: al - z * 1.45 - 10, rx: 3, c, de: { w: 0 } }, { k: 'cv' + i, t: 'x', x: 24 + larg * v / max + 10, y: y + z * 1.45 + (al - z * 1.45 - 10) / 2 + 6, z, s: r }] });
};
// a prova: o começo da frase e o que a máquina aposta depois dele
const QUATRO = [['Ler', '“rejeitou”, que nunca viu'], ['Comparar', '“rejeitou” com “rejeitado”'], ['Lembrar', 'do começo, lá no fim'], ['Ligar', '“ele” a um dos nomes']], FOCO = [['rejeitou'], ['rejeitou'], ['deputado'], ['deputado', 'projeto', 'ele']];
let falta = 0;
const frase = (W, z, foco = []) => ['o deputado rejeitou o projeto', 'porque ele era'].flatMap((l, i) => { let x = 20; return l.split(' ').map((w, j) => { const X = x, on = foco.includes(w); x += mede(w, z, 600) + z * .3; return { k: `fr${i}${j}`, t: 'x', x: X, y: 10 + z * (1 + i * 1.4), z, s: w, b: 600, c: on ? COR.foco : COR.tinta } }).concat(i ? [{ k: 'frv', t: 'r', x, y: 10 + z * 1.55, w: z * 2.6, h: z * 1.1, rx: 4, c: COR.bt }] : []) });
const prova = (W, H, conta) => {
  const viu = M.depoisDaPalavra('era'), n = viu.reduce((a, x) => a + x[1], 0), D = [['caro', .34], ['ruim', .27], ['contra', .12], ['residente', .002], ['banana', .0001]].map(([w, q]) => [w, conta ? ((viu.find(x => x[0] === w) || [0, 0])[1] / n) : q]);
  const z = Math.min(22, W / 17), y0 = 14 + z * 3.5, al = Math.min(54, (H - y0) / 5), zp = Math.max(12, Math.min(18, al * .5)), x0 = 30 + mede('residente', zp), l = W - x0 - 20 - mede('100%', zp, 600) - 8;
  return [...frase(W, z), ...D.flatMap(([w, v], i) => { const y = y0 + i * al, h = al * .56, lw = Math.max(2, l * v); return [{ k: 'vw' + w, t: 'x', x: 20, y: y + h / 2 + zp * .35, z: zp, s: w, b: 500 }, { k: 'vb' + w, t: 'r', x: x0, y, w: lw, h, rx: 3, c: conta && v ? COR.foco : COR.azul }, { k: 'vv' + w, t: 'x', x: x0 + lw + 8, y: y + h / 2 + zp * .35, z: zp, s: v ? pct(v) : 'zero', b: 600 }] })];
};
const LEG = {
  prova: () => 'O que queremos. Barras inventadas por nós, só para mostrar o formato de uma boa aposta.', prova1: () => 'O que a contagem aposta de verdade, depois de ler a Constituição.',
  caminho: () => ['Ler: a palavra em destaque nunca apareceu na Constituição.', 'Comparar: a palavra em destaque tem uma parenta que a máquina já viu.', 'Lembrar: a palavra em destaque ficou longe do lugar da aposta.', 'Ligar: “ele” pode ser qualquer um dos dois nomes em destaque.'][falta],
  solta: () => 'As oito continuações mais comuns. A melhor aposta, o espaço, só acerta 15 vezes em cem.',
  t: () => 'Sobram poucas letras prováveis, e a melhor aposta agora é o “e”.', q: () => 'Sempre “u”: 924 de 924.',
  iguais: () => conta('meio'), desigual: () => conta('um'),
  rodadas: () => 'As letras escondidas em oito rodadas do jogo.',
  media: () => jeito === 'um' ? 'Começar por “É A?”: 14 perguntas nas oito rodadas. 14 ÷ 8 = 1,75.' : 'Começar por “É A ou B?”: 16 perguntas nas oito rodadas. 16 ÷ 8 = 2.',
  elimina: () => 'O que ainda é possível depois de cada resposta, com oito letras de mesma chance.',
  oito: () => modo === 'fila' ? 'Embaixo, a letra escondida. Em cima, quantas perguntas ela pediu. 35 ÷ 8 dá cerca de 4,4.' : 'Embaixo, a letra escondida. Em cima, quantas perguntas ela pediu. 24 ÷ 8 = 3.',
  jogot: () => 'Embaixo, a letra e quantas vezes ela vem em cem. Em cima, as perguntas que ela pede. A pilha fina, no fim, é o espaço.',
  lado: () => 'À esquerda, as chances de cada letra. À direita, um quadrado por pergunta que falta, em média.',
  porletra: () => 'Quantas perguntas faltam depois de cada letra, da mais comum à mais rara. Em destaque, “t” e “q”. O sinal ␣ é o espaço.',
  queda: () => 'Perguntas que faltam para acertar a próxima letra da Constituição, em média.',
  pessoas: () => 'Perguntas que faltam por letra, em inglês, segundo Shannon.',
  lei: () => '12 de 12. Sem saber o que é uma lei.', novas: () => 'Parte das sequências que a máquina nunca tinha visto, na própria Constituição.',
  buraco: () => 'Quantas vezes cada palavra da nossa frase aparece na Constituição de 1988. As barras de “o” foram cortadas.',
};
// o caminho até a letra escondida, em palavras
const conta = j => { const J = CAMINHO[j], v = J.nos.map(([t, , , s], i) => s.includes(escondida) && `“É ${t}” ${J.fios.find(f => f[0] === i)[2].includes(escondida) ? 'Sim' : 'Não'}.`).filter(Boolean); return `${v.join(' ')} Achou com ${vezesP(J.n[escondida])}.` };
const controles = c => {
  if (c === 'caminho') botoes(ctl, QUATRO.map(([n], i) => ['' + i, n]), '' + falta, v => { falta = +v; leg.textContent = LEG[c](); P.mostra(c) });
  if (c === 'iguais' || c === 'desigual') { botoes(ctl, [...'ABCD'].map(l => [l, l]), escondida, l => { escondida = l; leg.textContent = LEG[c](); P.mostra(c) }); const t = document.createElement('span'); t.className = 'dica'; t.textContent = 'Letra escondida:'; ctl.prepend(t) }
  if (c === 'oito') botoes(ctl, [['fila', 'Uma por uma'], ['meio', 'Cortar ao meio']], modo, v => { modo = v; leg.textContent = LEG[c](); P.mostra(c) });
  if (c === 'media') botoes(ctl, [['um', '“É A?” primeiro'], ['meio', '“É A ou B?” primeiro']], jeito, v => { jeito = v; leg.textContent = LEG[c](); P.mostra(c) });
};
// o jogo
const palpite = c => {
  if (cena !== 'jogo' || maq || tent.length >= FRASE.length - INI) return; const certa = FRASE[INI + tent.length];
  if (c === certa) { tent.push(erradas.size + 1); erradas.clear() } else erradas.add(c); desenhaJogo();
};
const media = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const desenhaJogo = () => {
  const n = FRASE.length - INI, fim = tent.length >= n;
  if (!ctl.querySelector('.teclas') && !maq) {
    ctl.innerHTML = `<div class="teclas">${[...'abcdefghijklmnopqrstuvwxyz'].map(c => `<button type="button" data-l="${c}">${c}</button>`).join('')}<button type="button" data-l=" " aria-label="espaço">␣</button></div><button type="button" id="resto">Mostrar o resto e a máquina</button>`;
    ctl.querySelectorAll('[data-l]').forEach(b => b.onclick = () => palpite(b.dataset.l)); $('#resto').onclick = () => { maq = true; ctl.innerHTML = ''; desenhaJogo() };
  }
  ctl.querySelectorAll('[data-l]').forEach(b => b.disabled = erradas.has(b.dataset.l));
  if (maq) {
    ctl.innerHTML = '<button type="button" id="denovo">Recomeçar</button>'; $('#denovo').onclick = () => { maq = false; tent = []; erradas.clear(); ctl.innerHTML = ''; desenhaJogo() };
    const T = [...FRASE.slice(INI)].map((c, i) => [FRASE[INI + i - 1] === ' ', M.tentativas(' ' + FRASE.slice(0, INI + i), c)]);
    leg.textContent = `Em cima, você. Embaixo, a máquina: no começo das palavras ela tentou em média ${num(media(T.filter(x => x[0]).map(x => x[1])))} letras; no resto, ${num(media(T.filter(x => !x[0]).map(x => x[1])))}. Ela tropeça em “pediu” porque só conhecia “pedido”.`;
  } else leg.textContent = fim ? 'Frase completa. Agora veja a máquina.' : erradas.size ? `Não é ${[...erradas].map(c => c === ' ' ? 'espaço' : `“${c}”`).join(', ')}.` : tent.length ? `Letra ${tent.length + 1} de ${n}.` : 'Que letra vem agora? Também dá para usar o teclado.';
  P.mostra('jogo');
};
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const c = e.key.toLowerCase(); if (/^[a-z]$/.test(c) && cena === 'jogo') palpite(c); else if (c === ' ' && cena === 'jogo' && tent.length && !maq && e.target.tagName !== 'BUTTON') { e.preventDefault(); palpite(' ') } });
// a escrita
const escreve = () => {
  clearInterval(relogio); let s = ordem < 0 ? '' : 'O '; const fim = innerWidth <= 860 ? 150 : 260, passo = () => { s += M.sorteia(s, ordem); };
  const pinta = () => { const k = Math.max(0, ordem); folha.textContent = s.slice(0, s.length - k); if (k) { const i = document.createElement('i'); i.textContent = s.slice(-k); folha.append(i) } };
  if (PARADO) { while (s.length < fim) passo(); return pinta() }
  relogio = setInterval(() => { passo(); pinta(); if (s.length >= fim) clearInterval(relogio) }, 28);
};
const mandaGera = o => {
  ordem = o; if (!folha) { folha = document.createElement('div'); folha.className = 'folha'; $('.palco').append(folha) }
  const diz = () => leg.textContent = ordem ? `Em destaque, ${ordem > 1 ? `as ${ordem} letras que` : 'a letra que'} a máquina enxerga ao sortear a próxima.` : 'A máquina não enxerga nada do que já escreveu.';
  ctl.innerHTML = `<label for="janela"><span>Letras que ela enxerga: <b id="jv">${o}</b></span><input id="janela" type="range" min="0" max="8" value="${o}"></label><button type="button" id="outra">Escrever de novo</button>`;
  $('#janela').oninput = e => { ordem = +e.target.value; $('#jv').textContent = ordem; diz(); escreve() }; $('#outra').onclick = escreve; diz(); escreve();
};
const troca = c => {
  if (cena === c) return; cena = c; clearInterval(relogio); ctl.innerHTML = ''; if (!c.startsWith('gera')) { folha?.remove(); folha = null }
  if (c === 'jogo') return desenhaJogo(); if (c.startsWith('gera')) { P.mostra(c); return mandaGera(+c[4]) } controles(c); leg.textContent = LEG[c](); P.mostra(c);
};
// o laboratório
const bancada = () => {
  const el = $('#comeco'), L = new Palco($('#bl'), { b: (W, H) => barras(W, H, D, '', 'l', 7) }); let D = [], t2;
  const ve = () => {
    const s = semAcento(' ' + el.value).replace(/ +/g, ' '); let k = s.length; while (k > 0 && !(D = M.depois(s.slice(-k))).length) k--; if (!k) D = M.depois('');
    const u = $('#usado'); u.textContent = ''; const a = document.createElement('s'); a.textContent = s.slice(0, s.length - k).trimStart(); const b = document.createElement('b'); b.textContent = k ? s.slice(-k) : ''; u.append('Ela usa: ', a, b);
    const n = D.reduce((x, y) => x + y[1], 0); $('#medida').textContent = `Viu esse trecho ${n.toLocaleString('pt-BR')} ${n > 1 ? 'vezes' : 'vez'}. ${bits(D) < .05 ? 'Não há dúvida sobre a próxima letra.' : `Faltam ${num(bits(D))} perguntas para a próxima letra.`}`; L.mostra('b');
  };
  el.oninput = () => { clearInterval(t2); ve() };
  $('#continua').onclick = () => { clearInterval(t2); let n = 0; t2 = setInterval(() => { if (el.value.length >= 60) el.value = el.value.slice(-34).replace(/^\S*\s/, ''); el.value += M.sorteia(semAcento(' ' + el.value), 6, 'liso'); ve(); if (++n > 45) clearInterval(t2) }, 90) };
  ve();
};
leg.textContent = 'Lendo a Constituição…';
fetch('constituicao.txt').then(r => { if (!r.ok) throw 0; return r.text() }).then(t => { M = new Modelo(t); P = new Palco($('#cena'), CENAS); conduz(troca); bancada() }).catch(e => { console.error(e); leg.textContent = 'Não consegui carregar o texto da Constituição. Recarregue a página para ver as cenas.' });
}
