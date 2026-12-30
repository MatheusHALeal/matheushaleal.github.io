{
const $ = q => document.querySelector(q), ctl = $('#ctl'), leg = $('#leg');
let D, X, P, cena, puxoes = 0, etapa = 8, treinada = false, sel = '', dados;
// o tarpeu: três frases nossas, com um lugar para trocar a palavra; as pistas em volta vão destacadas
const TARPEU = [[['Comprei um ', 0], ['*', 2], [' na ', 0], ['feira', 1], ['.', 0]], [['O ', 0], ['*', 2], [' estava ', 0], ['maduro', 1], ['.', 0]], [['Descasquei', 1], [' o ', 0], ['*', 2], [' e comi.', 0]]];
let posto = 'tarpeu';
const frasesCom = (W, H, w) => { const z = Math.min(32, (W - 40) / mede('Descasquei o abacaxi e comi.', 1000, 700) * 1000, H / 6), al = Math.min(z * 2.6, H / 3.2), y0 = (H - al * 3) / 2; return TARPEU.flatMap((f, i) => { let x = 24; return f.map(([s, c], j) => { const q = s === '*' ? w : s, b = c ? 700 : 500, r = { k: `tf${i}${j}`, t: 'x', x: x + (q[0] === ' ' ? mede(' ', z, b) : 0), y: y0 + al * (i + .6), z, s: q.trim(), b, c: [COR.tinta, COR.azul, COR.foco][c] }; x += mede(q, z, b); return r }) }) };
// ferramentas/grava-vetores.py: vezes em que a coluna aparece a até quatro palavras da linha, na Constituição
const COL = ['câmara', 'federal', 'social', 'assistência', 'alimentação', 'direito'], LIN = { deputados: [34, 21, 0, 0, 0, 0], senado: [6, 47, 0, 0, 0, 0], saúde: [0, 0, 1, 8, 4, 2], previdência: [0, 0, 14, 3, 0, 0], educação: [0, 0, 2, 1, 2, 1] };
// as 53 vezes em que “deputados” aparece: quatro palavras antes, a palavra, quatro depois, sem sair do parágrafo
const PARADAS = ["Presidente da Câmara dos|Deputados|", "O número de|Deputados|à Assembléia Legislativa corresponderá", "Estado na Câmara dos|Deputados|e atingido o número", "tantos quantos forem os|Deputados|Federais acima de doze", "anos o mandato dos|Deputados|Estaduais aplicando se lhes", "A remuneração dos|Deputados|Estaduais será fixada em", "do art e dos|Deputados|Distritais coincidirá com a", "a dos Governadores e|Deputados|Estaduais para mandato de", "Aos|Deputados|Distritais e à Câmara", "compõe da Câmara dos|Deputados|e do Senado Federal", "A Câmara dos|Deputados|compõe se de representantes", "O número total de|Deputados|bem como a representação", "ou mais de setenta|Deputados|", "Cada Território elegerá quatro|Deputados|", "idêntica remuneração para os|Deputados|Federais e os Senadores", "A Câmara dos|Deputados|e o Senado Federal", "Federal à Câmara dos|Deputados|ou a qualquer de", "Mesas da Câmara dos|Deputados|e do Senado Federal", "privativamente à Câmara dos|Deputados|", "Os|Deputados|e Senadores são invioláveis", "Os|Deputados|e Senadores serão submetidos", "Os|Deputados|e Senadores não serão", "às Forças Armadas de|Deputados|e Senadores embora militares", "As imunidades de|Deputados|ou Senadores subsistirão durante", "Os|Deputados|e Senadores não poderão", "decidida pela Câmara dos|Deputados|ou pelo Senado Federal", "Constituição a Câmara dos|Deputados|e o Senado Federal", "equivalentes na Câmara dos|Deputados|e no Senado Federal", "Presidentes da Câmara dos|Deputados|e do Senado Federal", "criadas pela Câmara dos|Deputados|e pelo Senado Federal", "membros da Câmara dos|Deputados|ou do Senado Federal", "Mesas da Câmara dos|Deputados|e do Senado Federal", "comissão da Câmara dos|Deputados|do Senado Federal ou", "apresentação à Câmara dos|Deputados|de projeto de lei", "administrativos da Câmara dos|Deputados|do Senado Federal dos", "início na Câmara dos|Deputados|", "anterior a Câmara dos|Deputados|e o Senado Federal", "Federal pela Câmara dos|Deputados|far se á no", "da maioria absoluta dos|Deputados|e Senadores em escrutínio", "privativa da Câmara dos|Deputados|ou do Senado Federal", "própria da Câmara dos|Deputados|do Senado Federal de", "decisão à Câmara dos|Deputados|e ao Senado Federal", "Presidente da Câmara dos|Deputados|o do Senado Federal", "terços da Câmara dos|Deputados|será ele submetido a", "Presidente da Câmara dos|Deputados|", "minoria na Câmara dos|Deputados|", "eleitos pela Câmara dos|Deputados|todos com mandato de", "Presidente da Câmara dos|Deputados|", "Mesas da Câmara dos|Deputados|e do Senado Federal", "Nacional da Câmara dos|Deputados|do Senado Federal da", "Mesa da Câmara dos|Deputados|", "permanente de Senadores e|Deputados|", "será composta de dezessete|Deputados|se a população do"].map(l => l.split('|').map(x => x.split(' ').filter(Boolean)));
let parada = 0;
const anotou = (q, n) => PARADAS.slice(0, n + 1).reduce((s, [a, , b]) => s + [...a, ...b].filter(w => w.toLowerCase() === q).length, 0);
const nota6 = (a, b) => { const A = LIN[a], B = LIN[b], q = v => Math.hypot(...v); return A.reduce((s, x, i) => s + x * B[i], 0) / (q(A) * q(B)) };
// frase que quebra em linhas, com algumas palavras em fichas: foco = { índice: cor }
const frase = (W, x0, y0, z, palavras, foco, pre, apaga = 1) => {
  let x = x0, y = y0; const r = [], fo = z * .22;
  palavras.forEach((p, i) => { const c = foco[i], w = mede(p, z, 500) + (c ? fo * 2 : 0); if (x + w > W - 16 && x > x0) { x = x0; y += z * 1.9 } if (c) r.push({ k: `${pre}r${i}`, t: 'r', x, y: y - z * 1.08, w, h: z * 1.5, rx: 5, c }); r.push({ k: `${pre}t${i}`, t: 'x', x: x + (c ? fo : 0), y, z, s: p, b: 500, c: c ? COR.sobre : COR.tinta, o: c ? 1 : apaga }); x += w + z * (c ? .22 : .3) });
  return { r, y };
};
// põe a lista no meio da altura quando sobra espaço
const meio = (H, r) => { const d = Math.max(0, (H - Math.max(...r.map(n => n.y + (n.h || 0))) - 8) / 2); return r.map(n => ({ ...n, y: n.y + d })) };
const cos = (a, b) => { let s = 0, m = 0, n = 0; for (let i = 0; i < 40; i++) { const x = X[a * 40 + i], y = X[b * 40 + i]; s += x * y; m += x * x; n += y * y } return s / Math.sqrt(m * n) };
const perto = (w, q, lista = D.V) => { const a = D.V.indexOf(w); return lista.filter(v => v !== w).map(v => [v, cos(a, D.V.indexOf(v))]).sort((x, y) => y[1] - x[1]).slice(0, q) };
// o ponto fica onde a conta manda; o nome procura um lado livre, e some se não houver
const nomes = (pts, W, H, z) => {
  const ocup = pts.map(p => [p.x - 5, p.y - 5, p.x + 5, p.y + 5]), bate = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  return pts.map(p => { const w = mede(p.s, z, 600); for (const [dx, dy, a] of [[9, z * .35, 'e'], [-9, z * .35, 'd'], [0, -10, 'm'], [0, z + 8, 'm'], [7, -8, 'e'], [-7, -8, 'd'], [7, z + 6, 'e'], [-7, z + 6, 'd']]) { const x = p.x + dx, y = p.y + dy, e = a === 'e' ? x : a === 'd' ? x - w : x - w / 2, c = [e - 2, y - z * .8, e + w + 2, y + z * .25]; if (c[0] < 4 || c[2] > W - 4 || c[1] < 4 || c[3] > H - 4 || ocup.some(o => bate(o, c))) continue; ocup.push(c); return { ...p, lx: x, ly: y, a } } return { ...p, lx: p.x, ly: p.y - 10, a: 'm', some: true } });
};
const mapa = (W, H, e, toque) => {
  const fim = D.cam[30], ex = [0, 1].map(i => Math.max(...fim.map(p => Math.abs(p[i]))) * 1.08), z = W < 480 ? 13 : 17, m = W < 480 ? 34 : 60, pts = D.mapa.map((s, i) => ({ s, i, x: W / 2 + D.cam[D.leituras[e]][i][0] / ex[0] * (W / 2 - m), y: H / 2 - D.cam[D.leituras[e]][i][1] / ex[1] * (H / 2 - 26) }));
  const viz = sel ? perto(sel, 4, D.mapa).map(v => v[0]) : [], ord = sel ? [...pts].sort((a, b) => (b.s === sel || viz.includes(b.s)) - (a.s === sel || viz.includes(a.s))) : pts, N = nomes(ord, W, H, z), a = pts.find(p => p.s === sel);
  return [...viz.map(v => { const b = pts.find(p => p.s === v); return { k: 'mv' + v, t: 'l', x1: a.x, y1: a.y, x2: b.x, y2: b.y, w: 2.5, c: COR.foco, o: .7 } }),
    ...N.flatMap(p => { const on = p.s === sel, cor = on ? COR.foco : COR.azul, cl = toque ? () => { sel = sel === p.s ? '' : p.s; desenha() } : null, ap = sel && !on && !viz.includes(p.s) ? .4 : 1; return [{ k: 'mp' + p.i, t: 'c', x: p.x, y: p.y, r: on ? 8 : 5.5, c: cor, clica: cl, o: ap }, { k: 'mn' + p.i, t: 'x', x: p.lx, y: p.ly, z, a: p.a, s: p.s, b: on || viz.includes(p.s) ? 600 : 500, c: on ? COR.foco : COR.tinta, clica: cl, o: p.some ? 0 : ap }] })];
};
const aberturas = (W, H, P) => {
    const al = Math.min(210, H / 3), y0 = (H - al * 3) / 2, R = Math.min(al * .74, W * .3), z = Math.min(20, W / 19), zn = Math.min(44, al * .36);
    return P.flatMap(([rot, v], i) => { const g = Math.acos(v), ox = 26, oy = y0 + al * i + al * .88, c = v ? COR.azul : COR.foco, tx = ox + R + Math.max(16, W * .05), k = R * .3, arco = Array.from({ length: 13 }, (_, j) => [ox + k * Math.cos(g * j / 12), oy - k * Math.sin(g * j / 12)]); return [...arco.slice(1).map(([x, y], j) => ({ k: `ga${i}-${j}`, t: 'l', x1: arco[j][0], y1: arco[j][1], x2: x, y2: y, w: 2, c, o: .6 })), { k: 'gb' + i, t: 'l', x1: ox, y1: oy, x2: ox + R, y2: oy, w: 5, c }, { k: 'gc' + i, t: 'l', x1: ox, y1: oy, x2: ox + R * v, y2: oy - R * Math.sin(g), w: 5, c, de: { x2: ox + R, y2: oy } }, { k: 'gn' + i, t: 'x', x: tx, y: oy - al * .3, z: zn, s: v % 1 ? num(v, 2) : v, b: 600, c }, { k: 'gt' + i, t: 'x', x: tx, y: oy - al * .3 + z * 1.5, z, s: rot, b: 500 }] });
};
// abacaxi, do texto ao lugar: dez frases nossas; cada companhia deixa um quadradinho (f de feira, e de estrada), que depois vira um passo
const DEZ = ['Comprei *abacaxi na #feira.', 'O *abacaxi da #feira é doce.', 'Vendiam *abacaxi na #estrada.', 'Fui à #feira atrás de *abacaxi.', 'A #feira vendeu todo o *abacaxi.', 'Tem *abacaxi na #feira de sábado.', 'O *abacaxi caiu na #estrada.', 'Hoje, *abacaxi só na #feira.', 'Na #feira, *abacaxi vem cortado.', 'A #feira cheira a *abacaxi.'];
const NOTAS = DEZ.map((f, i) => { const q = f.includes('#feira') ? 'f' : 'e'; return [q, DEZ.slice(0, i).filter(g => g.includes('#feira') === (q === 'f')).length] });
const LUGAR = [['abacaxi', 8, 2, COR.azul], ['mamão', 4, 1, COR.azul], ['caminhão', 2, 6, COR.foco], ['ônibus', 1, 3, COR.foco]];
let tique = 0, relogio = 0;
const toca = (n, ms) => { clearInterval(relogio); tique = PARADO ? n : 0; desenha(); if (!PARADO) relogio = setInterval(() => { tique++; desenha(); if (tique >= n) clearInterval(relogio) }, ms) };
const CENAS = {
  tarpeu: (W, H) => frasesCom(W, H, 'tarpeu'), cabe: (W, H) => frasesCom(W, H, posto),
  // as três frases em que a Constituição usa “rejeitado”
  serve(W, H) {
    const z = Math.min(21, W / 19), C = ['projeto', 'veto', 'decreto'], A = [['rejeitado', .3, 'lida três vezes'], ['rejeitou', .72, 'nunca lida']], xa = W * .33, xc = W * .72, r = [];
    A.forEach(([w, y, sub], i) => { const Y = H * y; C.forEach((c, j) => r.push({ k: `vf${i}${j}`, t: 'l', x1: xa, y1: Y, x2: xc, y2: H * (.26 + .25 * j), w: i ? 2 : 4, c: i ? COR.foco : COR.azul, o: i ? .5 : .85, espera: i ? 700 : 0, de: { x2: xa, y2: Y } })); r.push({ k: 'vc' + i, t: 'c', x: xa, y: Y, r: 8, c: i ? COR.foco : COR.azul }, { k: 'vn' + i, t: 'x', x: xa - 14, y: Y + z * .1, z, a: 'd', s: w, b: 600 }, { k: 'vs' + i, t: 'x', x: xa - 14, y: Y + z * .1 + Math.max(15, z), z: Math.max(11.5, z * .72), a: 'd', s: sub }) });
    C.forEach((c, j) => r.push({ k: 'vp' + j, t: 'c', x: xc, y: H * (.26 + .25 * j), r: 6, c: COR.azul }, { k: 'vq' + j, t: 'x', x: xc + 13, y: H * (.26 + .25 * j) + z * .35, z, s: c, b: 500 })); return r;
  },
  janela(W, H) {
    const [an, d, de] = PARADAS[parada], T = [...an, ...d, ...de], z = Math.min(26, W / 17, H / 12), za = Math.max(12, z * .8), f = {}; T.forEach((w, i) => { if (i === an.length) f[i] = COR.foco; else if (/^(câmara|federal)$/i.test(w)) f[i] = COR.azul });
    const y0 = Math.max(za + 4, (H - z * 11.4) / 2 + za), yb = y0 + z * 7.6, xb = 24 + mede('“câmara”', za, 600) + 14, wb = W - xb - 24 - mede('34', za, 600) - 10;
    return [{ k: 'jp', t: 'x', x: 24, y: y0, z: za, s: `Parada ${parada + 1} de 53` }, ...frase(W, 24, y0 + z * 2, z, T, f, `j${parada}`).r, ...['câmara', 'federal'].flatMap((q, i) => { const n = anotou(q, parada), y = yb + i * za * 1.9, w = Math.max(1, wb * n / 34); return [{ k: 'ja' + i, t: 'x', x: 24, y, z: za, s: `“${q}”`, b: 600 }, { k: 'jb' + i, t: 'r', x: xb, y: y - za * .85, w, h: za, rx: 3, c: COR.azul }, { k: 'jn' + i, t: 'x', x: xb + w + 8, y, z: za, s: n, b: 600 }] })];
  },
  // as 42 vezes de “câmara”, com as 34 em que “deputados” estava por perto
  soma(W, H) {
    const q = 7, l = Math.min((W - 48) / q, (H - 70) / 6, 62), x0 = 24, z = Math.min(20, W / 19), y0 = (H - l * 6 - z * 2) / 2 + z * 2;
    return [{ k: 'st', t: 'x', x: x0, y: y0 - z * .9, z, s: 'As 42 vezes de “câmara”', b: 600 }, ...Array.from({ length: 42 }, (_, i) => ({ k: 'sq' + i, t: 'r', x: x0 + i % q * l, y: y0 + Math.floor(i / q) * l, w: l - 5, h: l - 5, rx: 4, c: i < 34 ? COR.azul : COR.bt, espera: i * 12 }))];
  },
  igual: (W, H) => grade(W, H, COL, LIN, 'b').map(p => /^bc[234]/.test(p.k) && p.c === COR.azul ? { ...p, c: COR.foco } : p),
  // 400 casas da tabela inteira: duas ou três têm número
  custo(W, H) {
    const q = 20, l = Math.min((W - 48) / q, (H - 16) / q), x0 = (W - l * q) / 2, y0 = (H - l * q) / 2, cheias = [47, 208, 333], casa = i => `M${x0 + i % q * l + 1} ${y0 + Math.floor(i / q) * l + 1}h${l - 2}v${l - 2}h${2 - l}z`;
    return [{ k: 'cv', t: 'p', d: Array.from({ length: 400 }, (_, i) => cheias.includes(i) ? '' : casa(i)).join(''), c: COR.bt }, { k: 'cc', t: 'p', d: cheias.map(casa).join(''), c: COR.foco }];
  },
  tabela: (W, H) => grade(W, H, COL, LIN, 'b'),
  defeito(W, H) {
    const h = Math.min(H * .66, 270), y = Math.max(0, (H - h - 50) / 2), z = Math.min(20, W / 18); return [...grade(W, h, ['hospital', 'clínica'], { médico: [5, 0], doutor: [0, 5] }, 'd', y), { k: 'dn', t: 'x', x: 24, y: y + h + z * 1.4, z, s: 'Nota entre “médico” e “doutor”: 0', b: 600, c: COR.foco }];
  },
  // a abertura entre as duas direções é a que sai das seis colunas da tabela
  nota: (W, H) => aberturas(W, H, [['saúde', 'educação'], ['saúde', 'previdência'], ['deputados', 'saúde']].map(([a, b]) => [`${a} e ${b}`, nota6(a, b)])),
  nota0: (W, H) => aberturas(W, H, [['mamão e abacaxi', 1], ['mamão e ônibus', 7 / Math.sqrt(170)], ['nada em comum', 0]]),
  // os quarenta números de três palavras, como barras
  curta(W, H) {
    const sor = (i, j) => { const v = Math.sin(i * 91.7 + j * 37.3 + 4) * 9973; return (v - Math.floor(v)) * 1.1 - .55 };
    const Q = ['câmara', 'deputados', 'saúde'], al = Math.min(190, (H - 6) / 3), z = Math.min(19, Math.max(12.5, al * .16)), l = (W - 40) / 40, y0 = Math.max(4, (H - al * 3) / 2), m = Math.max(...Q.flatMap(w => [...X.slice(D.V.indexOf(w) * 40, D.V.indexOf(w) * 40 + 40)].map(Math.abs)));
    return Q.flatMap((w, i) => { const a = D.V.indexOf(w), y = y0 + al * i, my = y + z * 1.25 + (al - z * 1.6) / 2, hh = (al - z * 1.9) / 2; return [{ k: 'qn' + i, t: 'x', x: 20, y: y + z, z, s: w, b: 600 }, { k: 'ql' + i, t: 'l', x1: 20, x2: W - 20, y1: my, y2: my, w: 1, o: .4 }, ...Array.from({ length: 40 }, (_, j) => { const h = (treinada ? X[a * 40 + j] / m : sor(i, j)) * hh; return { k: `qb${i}-${j}`, t: 'r', x: 20 + l * j + l * .14, y: h > 0 ? my - h : my, w: l * .72, h: Math.max(1, Math.abs(h)), rx: 1, c: i === 2 ? COR.foco : COR.azul } })] });
  },
  vira(W, H) {
    const z = Math.min(26, (W - 44) / mede('Tem abacaxi na feira de sábado.', 1000, 650) * 1000, H / 8), q = Math.min((W - 90) / 8, (H - z * 6.4) / 2, 64), zl = Math.max(12, z * .72), alt = z * 1.9 + (q + zl * 2) * 2, y0 = Math.max(0, (H - alt) / 2), yf = y0 + z * 2.1 + zl * 1.5, ye = yf + q + zl * 2.1, fim = tique >= 10, r = [], n = Math.min(10, tique + 1);
    let x = 24; const de = [];
    DEZ.slice(0, n).forEach((f, i) => { let xx = 24; f.split(/([*#][a-záéíóú]+)/).forEach((p, j) => { if (!p) return; const m = '*#'.indexOf(p[0]), w = m < 0 ? p : p.slice(1), b = m < 0 ? 500 : 700; if (m === 1) de[i] = xx; if (!fim && i === n - 1) r.push({ k: `v${i}-${j}`, t: 'x', x: xx + (w[0] === ' ' ? mede(' ', z, b) : 0), y: y0 + z, z, s: w.trim(), b, c: m === 1 ? (NOTAS[i][0] === 'f' ? COR.azul : COR.foco) : COR.tinta }); xx += mede(w, z, b) }) });
    if (fim) r.push({ k: 'vfim', t: 'x', x: 24, y: y0 + z, z, b: 700, s: 'abacaxi = 8 e 2' });
    [['f', 'feira', yf, COR.azul], ['e', 'estrada', ye, COR.foco]].forEach(([g, nome, y, c]) => { const t = NOTAS.slice(0, n).filter(v => v[0] === g).length; r.push({ k: 'vl' + g, t: 'x', x: 24, y: y - zl * .55, z: zl, s: `perto de “${nome}”`, b: 500 }, { k: 'vn' + g, t: 'x', x: 24 + t * q + 8, y: y + q / 2 + z * .4, z: z * 1.15, s: t, b: 700, c }) });
    NOTAS.slice(0, n).forEach(([g, j], i) => r.push({ k: 'q' + g + j, t: 'r', x: 24 + j * q, y: g === 'f' ? yf : ye, w: q - 4, h: q - 4, rx: 4, c: g === 'f' ? COR.azul : COR.foco, de: { x: de[i], y: y0 + z * .2, w: z, h: z * .8 } }));
    return r;
  },
  // vezes perto de “feira” (direita) e de “estrada” (cima), com o mesmo passo nas duas direções
  plano(W, H) {
    const z = Math.min(20, W / 21), ze = Math.max(12, z * .8), x0 = Math.max(34, W * .07), topo = ze + 12, y0b = ze * 3, u = Math.min((W - x0 - 20) / 9, (H - topo - y0b) / 7), y0 = topo + (H - topo - y0b - u * 7) / 2 + u * 7, X = a => x0 + a * u, Y = b => y0 - b * u, r = [], perto = cena === 'perto', dir = cena === 'direcao';
    for (let i = 0; i <= 9; i++) r.push({ k: 'gx' + i, t: 'l', x1: X(i), x2: X(i), y1: y0, y2: Y(7), w: i ? 1 : 2, o: i ? .13 : 1 }, i && { k: 'nx' + i, t: 'x', x: X(i), y: y0 + ze * 1.25, z: Math.max(11, ze * .8), a: 'm', s: i, o: .75 });
    for (let i = 0; i <= 7; i++) r.push({ k: 'gy' + i, t: 'l', x1: x0, x2: X(9), y1: Y(i), y2: Y(i), w: i ? 1 : 2, o: i ? .13 : 1 }, i && { k: 'ny' + i, t: 'x', x: x0 - 8, y: Y(i) + 4, z: Math.max(11, ze * .8), a: 'd', s: i, o: .75 });
    r.push({ k: 'ptx', t: 'x', x: X(9), y: y0 + ze * 2.5, z: ze, a: 'd', s: 'perto de “feira”' }, { k: 'pty', t: 'x', x: x0 - 8, y: Y(7) - 10, z: ze, s: 'perto de “estrada”' });
    if (perto) [[1, 3, 3.61, COR.foco], [8, 2, 4.12, COR.azul]].forEach(([a, b, d, c], i) => { for (let j = 1; j < 14; j++) r.push({ k: `pd${i}-${j}`, t: 'c', x: X(4 + (a - 4) * j / 14), y: Y(1 + (b - 1) * j / 14), r: 2.4, c }); r.push({ k: 'pdt' + i, t: 'x', x: X((4 + a) / 2) + (i ? 0 : 10), y: Y((1 + b) / 2) - z * .5, z, a: i ? 'm' : 'e', s: num(d), b: 600, c }) });
    // quantos passos cada palavra já deu: na cena “anda”, só o abacaxi; em “outras”, uma depois da outra
    const dados = cena === 'anda' ? [tique - 1, -1, -1, -1] : cena === 'outras' ? [99, tique - 1, tique - 8, tique - 18] : [99, 99, 99, 99];
    LUGAR.forEach(([w, a, b, c], i) => {
      const n = dados[i]; if (n < 0 && !(cena === 'anda' && !i)) return; const m = Math.max(0, n), pa = Math.min(a, m), pb = Math.min(b, Math.max(0, m - a)), x = X(pa), y = Y(pb), chegou = m >= a + b, g = Math.atan2(y - y0, x - x0), f = 15, q = v => `${x - f * Math.cos(g + v)} ${y - f * Math.sin(g + v)}`;
      if (cena === 'anda' || (cena === 'outras' && i && !(dados[i + 1] >= 0) && tique < 23)) for (let j = 0; j < a + b; j++) { const d = j < a, k = d ? j : j - a, feito = j < m; r.push({ k: cena === 'anda' ? (d ? 'qf' : 'qe') + k : `t${i}-${j}`, t: 'r', x: d ? X(k) + 2 : X(a) - 5, y: d ? y0 - 5 : Y(k + 1) + 2, w: d ? u - 4 : 10, h: d ? 10 : u - 4, rx: 4, c: d ? COR.azul : COR.foco, o: feito ? 1 : .4 }) }
      if (dir) r.push({ k: 'pf' + i, t: 'l', x1: x0, y1: y0, x2: x - 9 * Math.cos(g), y2: y - 9 * Math.sin(g), w: w === 'mamão' || w === 'ônibus' ? 8 : 3, c, o: w === 'mamão' || w === 'ônibus' ? .5 : 1, de: { x2: x0, y2: y0 } }, { k: 'ps' + i, t: 'p', d: `M${x} ${y}L${q(.45)}L${q(-.45)}z`, c });
      else r.push({ k: 'pp' + i, t: 'c', x, y, r: 8, c });
      const s = chegou && (u >= 30 || cena === 'anda') ? `${w}: ${a} e ${b}` : w, alto = chegou && b > 2 && !(perto && w === 'ônibus'), baixo = w === 'mamão' && (perto || dir), lado = alto || baixo, larg = mede(s, z, 600);
      r.push({ k: 'pn' + i, t: 'x', x: lado ? x + 15 + larg / 2 : Math.max(x0 + larg / 2 + 4, Math.min(x, W - 10 - larg / 2)), y: baixo ? y + z * 1.05 : alto ? y + z * .35 : y - 16, z, a: 'm', s, b: 600 });
    });
    return r;
  },
  // desenho do puxão: duas palavras com as mesmas companhias, e uma que não tem nada a ver
  puxa(W, H) {
    const z = Math.min(20, W / 20), F = 1 - .5 ** puxoes, C = [['votou', .55, .36], ['eleitor', .74, .5], ['mandato', .55, .64]], alvo = [.45, .5], A = [['deputado', .22, .14, 0, -.075], ['senador', .24, .88, 0, .075]], G = [.2, .5], r = [], px = v => v * W, py = v => 14 + v * (H - 40);
    A.forEach(([w, x, y, dx, dy], i) => { const X = px(x + (alvo[0] + dx - x) * F), Y = py(y + (alvo[1] + dy - y) * F); C.forEach(([, cx, cy], j) => r.push({ k: `uf${i}${j}`, t: 'l', x1: X, y1: Y, x2: px(cx), y2: py(cy), w: 2, c: COR.foco, o: .45 })); r.push({ k: 'up' + i, t: 'c', x: X, y: Y, r: 9, c: COR.foco }, { k: 'un' + i, t: 'x', x: X, y: i ? Y + z + 10 : Y - 15, z, a: 'm', s: w, b: 600 }) });
    C.forEach(([w, x, y], j) => r.push({ k: 'uc' + j, t: 'c', x: px(x), y: py(y), r: 6, c: COR.azul }, { k: 'ut' + j, t: 'x', x: px(x) + 13, y: py(y) + z * .32, z: z * .9, s: w }));
    r.push({ k: 'ug', t: 'c', x: px(G[0] - .06 * F), y: py(G[1]), r: 7, c: COR.tinta, o: .55 }, { k: 'uh', t: 'x', x: px(G[0] - .06 * F), y: py(G[1]) - 14, z: z * .9, a: 'm', s: 'gato', o: .75 }); return r;
  },
  // médico segue hospital, doutor segue clínica, e os dois lugares vão atrás de paciente
  medico(W, H) {
    const z = Math.min(20, W / 20), F = 1 - .5 ** puxoes, m = (a, b) => a + (b - a) * F, P = { paciente: [.72, .5, 'e'], hospital: [m(.52, .58), m(.12, .37), 'c'], clínica: [m(.52, .58), m(.88, .63), 'b'], médico: [m(.16, .3), m(.24, .41), 'c'], doutor: [m(.16, .3), m(.76, .59), 'b'] }, px = v => v * W, py = v => 22 + v * (H - 52), r = [];
    [['médico', 'hospital'], ['doutor', 'clínica'], ['hospital', 'paciente'], ['clínica', 'paciente']].forEach(([a, b], i) => r.push({ k: 'hf' + i, t: 'l', x1: px(P[a][0]), y1: py(P[a][1]), x2: px(P[b][0]), y2: py(P[b][1]), w: 2.5, c: i < 2 ? COR.foco : COR.azul, o: .6 }));
    Object.entries(P).forEach(([w, [x, y, l]]) => { const d = 'médico doutor'.includes(w); r.push({ k: 'hp' + w, t: 'c', x: px(x), y: py(y), r: d ? 9 : 6, c: d ? COR.foco : COR.azul }, { k: 'ht' + w, t: 'x', x: px(x) + (l === 'e' ? 13 : 0), y: py(y) + (l === 'b' ? z + 10 : l === 'e' ? z * .35 : -14), z, a: l === 'e' ? 'e' : 'm', s: w, b: d ? 600 : 500 }) }); return r;
  },
  falta: (W, H) => { const M = { projeto: 17, proposta: 13, rejeitado: 3, rejeitou: 0 }; return meio(H, lista(W, H, Object.entries(M).map(([w, v]) => [w, v, v ? `${v} vezes` : 'nenhuma', v > 4 ? COR.azul : COR.foco]), 17, 'fa')) },
  volta: (W, H) => { const c = w => cos(D.V.indexOf('projeto'), D.V.indexOf(w)); return meio(H, lista(W, H, [...perto('projeto', 4), ['profissional', c('profissional')]].map(([w, v], i) => [w, Math.max(0, v), num(v, 2), i ? COR.azul : COR.foco]), 1, 'vo')) },
  // os dois donos de “ele”
  ele(W, H) {
    const z = Math.min(26, W / (W < 480 ? 18.5 : 14.5), H / 11.5), zt = Math.max(11.5, z * .68), h = z * 5.4, y0 = Math.max(4, (H - h * 2) / 2);
    return [['caro', 4, 'é o projeto'], ['contra', 1, 'é o deputado']].flatMap(([f, d, t], i) => { const T = `O deputado rejeitou o projeto porque ele era ${f}.`.split(' '), y = y0 + h * i; return [{ k: 'zt' + i, t: 'x', x: 24, y: y + zt, z: zt, s: `“Ele” ${t}`, b: 600 }, ...frase(W, 24, y + zt + z * 1.7, z, T, { [d]: COR.foco, 6: COR.foco }, 'z' + i).r] });
  },
  nasce: (W, H) => mapa(W, H, etapa), anda: (W, H) => CENAS.plano(W, H), outras: (W, H) => CENAS.plano(W, H), perto: (W, H) => CENAS.plano(W, H), direcao: (W, H) => CENAS.plano(W, H), mapa: (W, H) => mapa(W, H, 8, true),
  conta: (W, H) => seta(W, H, ['homem', 'rei'], ['mulher', 'rainha']), vies: (W, H) => seta(W, H, ['homem', 'programador'], ['mulher', 'dona de casa']),
  regra: (W, H) => meio(H, lista(W, H, D.conta.slice(0, 5).map(([w, v], i) => [w + (i < 2 ? ' (já estava na pergunta)' : ''), v, num(v, 2), i === 2 ? COR.foco : COR.azul]).map((l, i) => i < 2 ? [...l.slice(0, 3), 'color-mix(in srgb, var(--azul) 38%, var(--campo))'] : l), 1)),
  fixo(W, H) {
    const z = Math.min(24, W / 17), E = ['juros', 'conta', 'dinheiro'], R = ['praça', 'sentar', 'madeira'], cy = H / 2;
    return [...E.map((s, i) => ({ k: 'xf' + i, t: 'l', x1: W * .25, y1: cy + (i - 1) * H * .26, x2: W / 2, y2: cy, w: 2.5, c: COR.azul })), ...R.map((s, i) => ({ k: 'xg' + i, t: 'l', x1: W * .75, y1: cy + (i - 1) * H * .26, x2: W / 2, y2: cy, w: 2.5, c: COR.azul })), ...[...E, ...R].flatMap((s, i) => { const d = i > 2, x = W * (d ? .75 : .25), y = cy + (i % 3 - 1) * H * .26; return [{ k: 'xp' + i, t: 'c', x, y, r: 6, c: COR.azul }, { k: 'xt' + i, t: 'x', x, y: i % 3 === 2 ? y + z + 8 : y - 14, z, a: 'm', s, b: 500 }] }), { k: 'xr', t: 'r', x: W / 2 - mede('banco', z * 1.25, 600) / 2 - 8, y: cy - z * .95, w: mede('banco', z * 1.25, 600) + 16, h: z * 1.9, rx: 6, c: COR.foco }, { k: 'xn', t: 'x', x: W / 2, y: cy + z * .42, z: z * 1.25, a: 'm', s: 'banco', b: 600, c: COR.sobre }];
  },
};
// tabela de contagens: coluna em cima, palavra ao lado
const grade = (W, H, cols, lins, pre, dy = 0) => {
  const L = Object.entries(lins), q = cols.length, cel = W < 480, z = cel ? 12.5 : 16, x0 = cel ? 88 : 122, l = (W - x0 - 14) / q, dois = q > 3, topo = dois ? (cel ? 82 : 116) : 44, h = Math.min(64, (H - topo - 12) / L.length);
  return [...cols.map((s, j) => ({ k: pre + 'h' + j, t: 'x', x: x0 + l * (j + .5), y: dy + topo - 10 - (dois && j % 2 ? z * 1.5 : 0), z, a: 'm', s, b: 500 })), ...L.flatMap(([w, v], i) => [{ k: pre + 'l' + i, t: 'x', x: x0 - 10, y: dy + topo + h * (i + .5) + z * .35, z, a: 'd', s: w, b: 600 }, ...v.flatMap((n, j) => [{ k: `${pre}c${i}${j}`, t: 'r', x: x0 + j * l + 1.5, y: dy + topo + i * h + 1.5, w: l - 3, h: h - 3, rx: 3, c: n ? COR.azul : COR.bt, o: n ? .25 + .75 * Math.min(1, n / 21) : .7 }, (n || !dois) && { k: `${pre}n${i}${j}`, t: 'x', x: x0 + l * (j + .5), y: dy + topo + h * (i + .5) + z * .35, z, a: 'm', s: n, b: 600, c: n > 11 ? COR.sobre : COR.tinta }])])];
};
const seta = (W, H, [a, b], [c, d]) => {
  const z = Math.min(26, W / 17), x1 = W * .2, x2 = W * .66, y1 = H * .4, y2 = H * .84, s = H * .2, p = [[x1, y1, a], [x2, y1 - s, b], [x1, y2, c], [x2, y2 - s, d]];
  return [{ k: 'sa', t: 'l', x1, y1, x2, y2: y1 - s, w: 5, c: COR.azul }, { k: 'sb', t: 'l', x1, y1: y2, x2, y2: y2 - s, w: 5, c: COR.foco }, ...p.flatMap(([x, y, w], i) => [{ k: 'sp' + i, t: 'c', x, y, r: 8, c: i > 1 ? COR.foco : COR.azul }, { k: 'st' + i, t: 'x', x, y: i % 2 ? y - 18 : y + z + 10, z, a: 'm', s: w, b: 600 }])];
};
const LEG = {
  tarpeu: () => 'Frases nossas. Em destaque, a palavra inventada e as pistas em volta dela.', cabe: () => ({ tarpeu: 'Escolha uma palavra para pôr no lugar.', abacaxi: 'Com “abacaxi”, as três fazem sentido.', 'mamão': 'Com “mamão”, também.', 'ônibus': 'Com “ônibus”, não fazem.' })[posto],
  serve: () => 'As companhias de “rejeitado” na Constituição, e o que “rejeitou” herdaria se fossem tidas como parecidas.', janela: () => 'Trechos da Constituição, na ordem em que aparecem.', soma: () => 'Em destaque, as 34 com “deputados” a até quatro palavras. As outras 8 estão longe dela.', igual: () => 'As mesmas contas. “Deputados” e “senado” de um lado, as outras três do outro.', custo: () => 'Um pedaço da tabela inteira, em desenho. De cada 400 casas, só duas ou três têm número.',
  nota: () => 'Quanto mais fechada a abertura, maior a nota. Contas feitas com a tabela.', defeito: () => 'Números inventados para o exemplo.', curta: () => treinada ? 'Os quarenta números de cada palavra, depois do treino com a Constituição.' : 'Quarenta números sorteados para cada palavra. Ainda não dizem nada.', falta: () => 'Quantas vezes cada uma aparece na Constituição. Para entrar no mapa, precisa de cinco.',
  medico: () => (puxoes ? `Depois de ${['um puxão', 'dois puxões', 'três puxões', 'quatro puxões'][puxoes - 1]}.` : 'Antes dos puxões. Cada fio liga duas palavras que andam juntas.') + ' Desenho ilustrativo.',
  volta: () => `As quatro mais próximas de “projeto” no nosso mapa, e “profissional”, a antiga vizinha de lista.`, ele: () => 'A mesma palavra, com dois donos possíveis.',
  tabela: () => 'Vezes em que a palavra de cima aparece a até quatro palavras da palavra ao lado, na Constituição.', vira: () => tique >= 10 ? 'Dez frases viraram dois números.' : `Frase ${tique + 1} de 10.`, anda: () => 'Cada vez que a companhia apareceu vale um passo.', outras: () => 'Números inventados. Primeiro para a direita, depois para cima.', perto: () => 'As distâncias, em quadradinhos: 3,6 até o ônibus e 4,1 até o abacaxi.', direcao: () => 'Frutas para um lado, veículos para o outro. O ônibus e o caminhão também apontam juntos.', nota0: () => 'Quanto mais fechada a abertura, maior a nota.',
  puxa: () => puxoes ? `Depois de ${['um puxão', 'dois puxões', 'três puxões', 'quatro puxões'][puxoes - 1]}. Desenho ilustrativo.` : 'Dois endereços sorteados, longe um do outro, com as mesmas companhias. Desenho ilustrativo.',
  nasce: () => etapa ? `Depois de ${D.leituras[etapa]} ${etapa > 1 ? 'leituras' : 'leitura'} da Constituição.` : 'Antes de ler: cada palavra num lugar sorteado.', mapa: () => sel ? `As mais próximas de “${sel}”, pela nota: ${perto(sel, 4, D.mapa).map(v => v[0]).join(', ')}.` : 'Toque numa palavra para ver as quatro mais próximas.',
  conta: () => 'O passo de “homem” a “rei”, repetido a partir de “mulher”. Desenho ilustrativo.', regra: () => 'As palavras mais perto do ponto em que o passo termina, no nosso mapa. O máximo é 1.', vies: () => 'A mesma conta, com um resultado encontrado em notícias. Desenho ilustrativo.', fixo: () => 'Um endereço só, no meio do caminho entre dois sentidos. Desenho ilustrativo.',
};
const desenha = () => { leg.textContent = LEG[cena](); P.mostra(cena) };
const controle = () => { ctl.innerHTML = `<label for="et"><span>Leituras: <b id="ev">${D.leituras[etapa]}</b></span><input id="et" type="range" min="0" max="8" value="${etapa}"></label>`; $('#et').oninput = e => { etapa = +e.target.value; $('#ev').textContent = D.leituras[etapa]; desenha() } };
const troca = c => {
  const m = c.match(/^nasce(\d)$/), q = c.match(/^curta(\d)$/); cena = m ? 'nasce' : q ? 'curta' : c; if (q) treinada = q[1] === '1'; ctl.innerHTML = ''; sel = ''; clearInterval(relogio);
  if (m) { etapa = +m[1]; controle() }
  if (c === 'puxa' || c === 'medico') { puxoes = 0; ctl.innerHTML = '<button type="button" id="mais">Puxar</button>'; $('#mais').onclick = () => { puxoes = (puxoes + 1) % 5; $('#mais').textContent = puxoes === 4 ? 'Recomeçar' : 'Puxar'; desenha() } }
  if (c === 'janela') {
    parada = 0; ctl.innerHTML = '<button type="button" id="mais">Próxima parada</button><button type="button" id="fim">Ir até a última</button>';
    const vai = n => { parada = n; $('#mais').textContent = n === 52 ? 'Recomeçar' : 'Próxima parada'; $('#fim').disabled = n === 52; desenha() }; $('#mais').onclick = () => vai((parada + 1) % 53); $('#fim').onclick = () => vai(52);
  }
  const F = { vira: [10, 1300], anda: [11, 420], outras: [23, 380] }[c];
  if (F) { ctl.innerHTML = '<button type="button" id="denovo">Ver de novo</button>'; $('#denovo').onclick = () => toca(...F); return toca(...F) }
  if (c === 'cabe') { posto = 'tarpeu'; botoes(ctl, ['tarpeu', 'abacaxi', 'mamão', 'ônibus'].map(v => [v, v]), posto, v => { posto = v; desenha() }) }
  desenha();
};
const bancada = t => {
  const el = $('#palavra'), PAR = t.split('\n'); let w = ''; $('#todas').innerHTML = [...D.V].filter(v => v.length > 3).sort((a, b) => a.localeCompare(b, 'pt')).map(v => `<option value="${v}">`).join('');
  const L = new Palco($('#lv'), { a: (W, H) => w ? lista(W, H, perto(w, 6).map(([v, c]) => [v, Math.max(0, c), num(c, 2), COR.azul]), 1) : [] }), sem = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ve = () => {
    const b = el.value.trim().toLowerCase(), v = D.V.includes(b) ? b : D.V.find(x => sem(x) === sem(b)), fr = $('#frases'); fr.textContent = ''; w = v || '';
    if (!v) { $('#lt').textContent = b ? `“${b}” não está entre as ${D.V.length.toLocaleString('pt-BR')} palavras que aparecem cinco vezes ou mais.` : 'Escreva uma palavra.'; L.mostra('a'); return }
    const n = D.f[D.V.indexOf(v)]; $('#lt').textContent = `“${v}” aparece ${n} vezes. ${n < 12 ? 'É pouco, e a vizinhança pode sair estranha.' : ''}`; const re = new RegExp(`(^|[^a-zà-ú])(${v})(?![a-zà-ú])`, 'i');
    PAR.filter(l => re.test(l) && l.length < 150).slice(0, 3).forEach(l => { const m = l.match(re), i = m.index + m[1].length, li = document.createElement('li'), q = document.createElement('b'); q.textContent = l.slice(i, i + v.length); li.append(l.slice(0, i), q, l.slice(i + v.length)); fr.append(li) }); L.mostra('a');
  };
  el.oninput = ve; $('#exemplos').querySelectorAll('button').forEach(b => b.onclick = () => { el.value = b.textContent; ve() }); ve();
};
leg.textContent = 'Abrindo o mapa…';
Promise.all([fetch('vetores.json').then(r => { if (!r.ok) throw 0; return r.json() }), fetch('constituicao.txt').then(r => { if (!r.ok) throw 0; return r.text() }), document.fonts.ready]).then(([d, t]) => { D = d; X = Int8Array.from(atob(d.q), c => c.charCodeAt(0)); P = new Palco($('#cena'), CENAS); conduz(troca); bancada(t) }).catch(e => { console.error(e); leg.textContent = 'Não consegui carregar o mapa de palavras. Recarregue a página para ver as cenas.' });
}
