{
const $ = q => document.querySelector(q), ctl = $('#ctl'), leg = $('#leg'), FRASE = 'o deputado rejeitou o projeto porque ele era caro'.split(' ');
const RODADAS = [0, 1, 5, 14, 30, 50, 100, 200, 500, 1000, 2000, 3000], mil = v => v.toLocaleString('pt-BR'), fimdito = s => s.replace('·', ' + fim');
let B, P, cena, rod = 0, passo = 0, aberto = false;
// palavras em fila, quebrando linha; cada pedaço é uma ficha. As letras têm nome fixo e deslizam quando duas fichas se juntam.
const fita = (W, H, palavras, n, o = {}) => {
  const L = palavras.map(w => o.inteiras ? [w] : B.corta(w, n)), m = o.m ?? 22, topo = o.topo ?? 14, alto = o.ids ? 3 : 2; let z = o.z || 34, F, y;
  for (; z >= 11; z--) {
    F = []; let x = m; y = topo; const pad = z * .24, passo = z * alto;
    L.forEach((ps, i) => {
      const w = ps.map(p => Math.max(mede(p, z, 500), o.ids ? mede(B.id(p), Math.max(12, z * .62), 600) : 0) + 2 * pad), T = w.reduce((a, b) => a + b, 0) + (w.length - 1) * z * .14;
      if (i && (o.linhas || x + T > W - m)) { x = m; y += passo } let q = 0;
      ps.forEach((p, j) => { if (x + w[j] > W - m && x > m) { x = m; y += passo } F.push({ i, j, p, x, y, w: w[j], q }); x += w[j] + z * .14; q += p.length }); x += z * .5;
    }); y += passo; if (y <= H - 6 && !F.some(f => f.x + f.w > W - m + 1)) break;
  }
  const dy = Math.max(0, (H - y - topo) / 2), r = [];
  for (const f of F) {
    const des = o.foco?.(f), tx = f.x + (f.w - mede(f.p, z, 500)) / 2; r.push({ k: `c${f.i}-${f.q}`, t: 'r', x: f.x, y: f.y + dy, w: f.w, h: z * 1.6, rx: 5, c: des ? COR.foco : COR.bt });
    if (!o.tapa) [...f.p].forEach((c, j) => r.push({ k: `l${f.i}-${f.q + j}`, t: 'x', x: tx + mede(f.p.slice(0, j), z, 500), y: f.y + dy + z * 1.12, z, s: c, b: 500, c: des ? COR.sobre : COR.tinta, o: c === '·' ? .55 : 1 }));
    if (o.ids) r.push({ k: `n${f.i}-${f.q}`, t: 'x', x: f.x + f.w / 2, y: f.y + dy + (o.tapa ? z * 1.05 : z * 2.3), z: Math.max(12, z * .62), a: 'm', s: B.id(f.p), b: 600, c: COR.azul });
  }
  return [...r.filter(x => x.t === 'r'), ...r.filter(x => x.t !== 'r')];
};
// quatro palavras, para conferir contando: o par mais comum vira um símbolo só
const MINI = ['caro', 'cara', 'carta', 'casa'], NOVA = 'carro', junta2 = (l, [a, b]) => { const t = []; for (let j = 0; j < l.length; j++) if (l[j] === a && l[j + 1] === b) { t.push(a + b); j++ } else t.push(l[j]); return t };
const conta2 = L => { const c = new Map(); for (const l of L) for (let j = 0; j + 1 < l.length; j++) { const k = l[j] + ' ' + l[j + 1]; c.set(k, (c.get(k) || 0) + 1) } return [...c].map(([k, v]) => [k.split(' '), v]).sort((a, b) => b[1] - a[1]) };
const passosMini = (() => { let L = MINI.map(w => [...w]); const R = [], fez = []; for (;;) { const p = conta2(L); R.push({ L, p }); if (p[0][1] < 2) break; fez.push(p[0][0]); L = L.map(l => junta2(l, p[0][0])) } return Object.assign(R, { nova: fez.reduce(junta2, [...NOVA]) }) })();
const LETRAS = ['a', 'c', 'o', 'r', 's', 't'], NOVOS = ['ca', 'car'];
const mini = (W, H) => {
  const E = passosMini[passo], topo = E.p[0][1] > 1 ? E.p[0][0] : null, cel = W < 480, z = Math.min(cel ? 20 : 40, H / 11.5), al = z * 1.85, x0 = cel ? 16 : 24, r = [], y0 = Math.max(8, (H - al * 4 - 70) / 2);
  E.L.forEach((l, i) => { let x = x0, q = 0; l.forEach((p, n) => { const on = topo && ((p === topo[0] && l[n + 1] === topo[1]) || (p === topo[1] && l[n - 1] === topo[0])), w = mede(p, z, 500) + z * .5; r.push({ k: `mr${i}-${q}`, t: 'r', x, y: y0 + i * al, w, h: z * 1.6, rx: 5, c: on ? COR.foco : COR.bt }); [...p].forEach((c, j) => r.push({ k: `ml${i}-${q + j}`, t: 'x', x: x + z * .25 + mede(p.slice(0, j), z, 500), y: y0 + i * al + z * 1.12, z, s: c, b: 500, c: on ? COR.sobre : COR.tinta })); x += w + z * .14; q += p.length }) });
  const xb = W * (cel ? .54 : .5), zb = Math.max(11.5, Math.min(cel ? 14 : 18, H / 16)), sobra = E.p.filter(x => x[1] < 2).length, linhas = [...E.p.filter(x => x[1] > 1).map(([[a, b], v], i) => [`${a} + ${b}`, v + ' vezes', i === 0]), [E.p.length > sobra ? 'outros ' + sobra : sobra + ' pares', '1 vez cada']];
  r.push({ k: 'mt', t: 'x', x: xb, y: y0 + zb * 1.2, z: zb, s: 'Pares vizinhos', b: 600 });
  linhas.forEach(([n, v, on], i) => { const y = y0 + zb * (3.1 + i * 1.9); r.push({ k: 'mp' + n, t: 'x', x: xb, y, z: zb, s: n, b: on ? 600 : 400, c: on ? COR.foco : COR.tinta }, { k: 'mb' + n, t: 'x', x: W - 16, y, z: zb, a: 'd', s: v, b: on ? 600 : 400, c: on ? COR.foco : COR.tinta }) });
  const yf = y0 + al * 4 + zb * 1.1, n = E.L.reduce((a, l) => a + l.length, 0); r.push({ k: 'mf', t: 'x', x: x0, y: yf, z: zb, s: `Fila: ${n} itens`, b: 600 });
  const yl = yf + zb * .9, zl = Math.min(zb * 1.05, (W - 60) / 19); let x = x0 + mede('Lista: ', zb, 600) + 2; r.push({ k: 'mz', t: 'x', x: x0, y: yl + zl * 1.15, z: zb, s: 'Lista:', b: 600 });
  LETRAS.concat(NOVOS.slice(0, passo)).forEach((p, j) => { const w = mede(p, zl, 600) + zl * .7, novo = j > 5; r.push({ k: 'mc' + p, t: 'r', x, y: yl, w, h: zl * 1.65, rx: 4, c: novo ? COR.azul : COR.bt }, { k: 'md' + p, t: 'x', x: x + zl * .35, y: yl + zl * 1.15, z: zl, s: p, b: novo ? 600 : 500, c: novo ? COR.sobre : COR.tinta }); x += w + 4 });
  return r;
};
// linhas com título, uma palavra em fichas e o resultado embaixo
const linhas = (W, H, D, pre) => {
  const al = Math.min(150, (H - 8) / D.length), zt = Math.max(11.5, Math.min(18, al * .17)), z = Math.min(40, al * .3, (W - 48) / 8.6);
  return D.flatMap(([t, ps, r, mau, novo], i) => { const y = Math.max(6, (H - al * D.length) / 2) + al * i, yb = y + zt * 1.6; let x = 24; return [{ k: pre + 't' + i, t: 'x', x, y: y + zt, z: zt, s: t, b: 600 }, ...ps.flatMap((p, j) => { const w = mede(p, z, 500) + z * .5, X = x, c = mau ? COR.foco : p === novo ? COR.azul : COR.bt; x += w + z * .16; return [{ k: `${pre}c${i}${j}`, t: 'r', x: X, y: yb, w, h: z * 1.45, rx: 5, c }, { k: `${pre}p${i}${j}`, t: 'x', x: X + z * .25, y: yb + z * 1.05, z, s: p, b: 500, c: c === COR.bt ? COR.tinta : COR.sobre }] }), { k: pre + 'r' + i, t: 'x', x: 24, y: yb + z * 1.45 + zt * 1.25, z: Math.max(11.5, zt * .92), s: r, c: mau ? COR.foco : COR.tinta }] });
};
// os três jeitos de cortar, com a frase medida em cada um
const tabela = (W, H) => {
  const zt = Math.min(20, W / 19), y0 = zt * 3.4, D = [['Palavras inteiras', 9, 3], ['Letras', 50, 0], ['Pedaços', 14, 0]], al = Math.min(118, (H - 6 - y0) / 3), z = Math.max(11.5, Math.min(18, W / 23, al * .22)), l = W - 48;
  return ['o deputado rejeitou o projeto', 'porque ele era caro'].map((s, i) => ({ k: 'qh' + i, t: 'x', x: 24, y: 8 + zt * (1 + i * 1.25), z: zt, s, b: 600 })).concat(D.flatMap(([t, f, fora], i) => { const y = y0 + al * i, q = Math.min(z * .95, (l - 49 * 2) / 50); return [{ k: 'qn' + i, t: 'x', x: 24, y: y + z, z: z * 1.05, s: t, b: 600 }, ...Array.from({ length: f }, (_, j) => ({ k: `qf${i}-${j}`, t: 'r', x: 24 + j * (q + 2), y: y + z * 1.55, w: q, h: Math.min(24, al * .24), rx: 2, c: i === 0 && [2, 5, 8].includes(j) ? COR.foco : COR.azul, espera: j * 10 })), { k: 'qt' + i, t: 'x', x: 24, y: y + z * 1.55 + Math.min(24, al * .24) + z * 1.3, z, s: `${f} itens na fila, ${fora ? fora + ' fora da lista' : 'nada fora da lista'}`, c: fora ? COR.foco : COR.tinta }] }));
};
const CENAS = {
  mini,
  // a mesma palavra nos três cortes, para ver do que se trata antes dos testes
  objetivo: (W, H) => linhas(W, H, [['Palavras inteiras', ['rejeitou'], 'um item, que não está na lista', true], ['Letras', [...'rejeitou'], 'oito itens, todos conhecidos'], ['Algo no meio', B.corta('rejeitou').map(p => p.replace('·', '')), 'três itens, todos conhecidos']], 'o'),
  ideia: (W, H) => linhas(W, H, [['Só com letras', [...'caro'], 'quatro itens'], ['Com “ca” na lista', ['ca', 'r', 'o'], 'três itens', false, 'ca'], ['Quando nenhum grupo serve', [...'povo'], 'quatro itens, e nada fica de fora']], 'i'),
  carro: (W, H) => linhas(W, H, [['Em letras', [...NOVA], 'cinco itens'], ['Junta “c” com “a”', ['ca', 'r', 'r', 'o'], 'quatro itens', false, 'ca'], ['Junta “ca” com “r”', ['car', 'r', 'o'], 'três itens, todos na lista', false, 'car']], 'v'),
  tres: tabela,
  novas(W, H) { const D = B.novas, z = Math.max(11.5, Math.min(17, W / 25)), al = Math.min(46, (H - 14 - z * 1.8) / 10), x0 = 22 + mede('10ª parte', z), l = W - x0 - mede('1.174', z, 600) - 26; return [{ k: 'vt', t: 'x', x: 14, y: 8 + z, z, s: 'Palavras que ainda não tinham aparecido', b: 600 }, ...D.flatMap((v, i) => { const y = 14 + z * 1.8 + al * i, h = Math.max(6, al * .62); return [{ k: 'vn' + i, t: 'x', x: 14, y: y + h / 2 + z * .35, z, s: `${i + 1}ª parte` }, { k: 'vb' + i, t: 'r', x: x0, y, w: l * v / D[0], h, rx: 3, c: i === 9 ? COR.foco : COR.azul, de: { w: 0 }, espera: i * 90 }, { k: 'vv' + i, t: 'x', x: x0 + l * v / D[0] + 8, y: y + h / 2 + z * .35, z, s: mil(v), b: 600, espera: i * 90 }] })] },
  palavras: (W, H) => fita(W, H, FRASE, 0, { inteiras: true, foco: f => !B.vezes.get(f.p) }),
  letras: (W, H) => fita(W, H, FRASE, 0),
  // cada sinal e os bytes com que o computador o grava, calculados aqui mesmo
  codigos(W, H) {
    const Q = ['k', 'ã', '中', '😀'], al = Math.min(118, (H - 8) / 4), y0 = (H - al * 4) / 2, z = Math.min(38, al * .5), x0 = Math.max(70, W * .17), n = Math.min(26, al * .34, (W - x0 - 20) / 12.4), w = mede('255', n, 600) + n * .9;
    return Q.flatMap((s, i) => { const y = y0 + al * (i + .5); return [{ k: 'ys' + i, t: 'x', x: x0 / 2 + 6, y: y + z * .35, z, a: 'm', s, b: 600 }, ...[...new TextEncoder().encode(s)].flatMap((v, j) => { const x = x0 + j * (w + n * .3); return [{ k: `yc${i}${j}`, t: 'r', x, y: y - n * .95, w, h: n * 1.9, rx: 5, c: COR.azul, espera: j * 120 }, { k: `yn${i}${j}`, t: 'x', x: x + w / 2, y: y + n * .36, z: n, a: 'm', s: v, b: 600, c: COR.sobre, espera: j * 120 }] })] });
  },
  // o que cabe em quatro itens, com palavras e com letras
  limite(W, H) {
    const D = [['Quatro palavras', 'o projeto porque ele era caro'.split(' '), 'boa parte do fim da frase'], ['Quatro letras ou marcas', [...'era·caro·'], 'só o fim de uma palavra']], z = Math.min(34, (W - 48) / 16.5), zt = Math.max(11.5, Math.min(18, W / 26)), al = Math.min(190, (H - 8) / 2), y0 = Math.max(6, (H - al * 2) / 2);
    return D.flatMap(([t, ps, r], i) => { const y = y0 + al * i, yb = y + zt * 1.8; let x = 24; return [{ k: 'wt' + i, t: 'x', x, y: y + zt, z: zt, s: t, b: 600 }, ...ps.flatMap((p, j) => { const w = mede(p, z, 500) + z * .5, X = x, on = j >= ps.length - 4; x += w + z * .14; return [{ k: `wc${i}${j}`, t: 'r', x: X, y: yb, w, h: z * 1.5, rx: 5, c: on ? COR.azul : COR.bt, o: on ? 1 : .55 }, { k: `wp${i}${j}`, t: 'x', x: X + z * .25, y: yb + z * 1.07, z, s: p, b: 500, c: on ? COR.sobre : COR.tinta, o: on ? 1 : .55 }] }), { k: 'wr' + i, t: 'x', x: 24, y: yb + z * 1.5 + zt * 1.4, z: zt, s: r }] });
  },
  // itens na fila da Constituição: ferramentas/medidas-pedacos.js
  encolhe: (W, H) => lista(W, H, [['Só letras', 229441], ['200 junções', 98133], ['1.000 junções', 59465], ['2.000 junções', 47608], ['3.000 junções', 42503]].map(([n, v], i) => [n, v, mil(v), i === 4 ? COR.foco : COR.azul]), 229441, 'en'),
  pares: (W, H) => lista(W, H, B.juntas.slice(0, 7).map(([a, b, v]) => [fimdito(b === '·' ? a + b : a + ' + ' + b), v, mil(v), COR.azul]), B.juntas[0][2]),
  junta: (W, H) => fita(W, H, FRASE, rod),
  familia: (W, H) => fita(W, H, ['rejeitou', 'rejeitado', 'rejeitar'], 3000, { linhas: true, z: 46, foco: f => f.p === 'rej' }),
  numero: (W, H) => fita(W, H, FRASE, 3000, { ids: true, z: 30 }),
  cego: (W, H) => fita(W, H, ['corredor'], 3000, { ids: true, z: 46, tapa: !aberto, foco: null }),
  linguas: (W, H) => lista(W, H, [['Inglês', 1], ['Português', 1.48], ['Espanhol', 1.55], ['Francês', 1.6], ['Japonês', 2.3], ['Búlgaro', 2.64], ['Birmanês', 11.7]].map(([n, v], i) => [n, v, num(v, 2) + ' ×', i === 1 ? COR.foco : COR.azul]), 11.7),
  fim: (W, H) => fita(W, H, ['profissional', 'projeto', 'proposta'], 3000, { ids: true, z: 40, linhas: true, foco: f => f.p !== 'profissional·' }),
};
const quantos = () => FRASE.reduce((a, w) => a + B.corta(w, rod).length, 0);
const LEG = {
  objetivo: () => 'A mesma palavra, cortada de três jeitos. Cada quadro é um item.', tres: () => 'Cada quadradinho é um item da fila. Em destaque, as palavras que não estão na lista.', novas: () => 'A Constituição em dez partes iguais, de 3.542 palavras cada, lidas em ordem.',
  palavras: () => 'Em destaque, as três palavras da frase que não estão na lista.', codigos: () => 'À esquerda, o sinal. À direita, os bytes com que o computador o grava.', limite: () => 'Em destaque, o que a máquina enxerga se o limite for de quatro itens.', encolhe: () => 'Itens na fila da Constituição inteira.', letras: () => 'As nove palavras viram 50 itens. O ponto marca o fim da palavra.',
  pares: () => 'Na ordem em que entraram, e quantas vezes apareciam. No quinto, “s + fim” já era uma peça.', junta: () => rod ? `Depois de ${mil(rod)} ${rod > 1 ? 'junções' : 'junção'}, a frase fica com ${quantos()} itens.` : 'Nenhuma junção: a frase tem 50 itens, um por letra ou marca.',
  familia: () => 'As três começam pelo mesmo pedaço. Só “rejeitou” nunca apareceu na Constituição.', numero: () => 'Embaixo de cada pedaço, o lugar dele na lista.', mini: () => ['Em destaque, o par que mais aparece. Para facilitar, aqui as palavras vão sem a marca de fim.', '“Ca” é uma peça só. Em destaque, o par que mais aparece agora.', '“Car” também é uma peça só. Nenhum par se repete.'][passo], ideia: () => 'Cada quadro é um item da fila.', carro: () => 'A palavra nova passa pelas mesmas duas junções, na mesma ordem.', cego: () => aberto ? '“Corredor” tem três: um em cada pedaço, menos no que só tem “d”.' : 'Quantas letras “r” há aqui? É isto que a máquina recebe.',
  linguas: () => 'Pedaços para dizer o mesmo que em inglês, na lista usada pelo ChatGPT e pelo GPT-4 em 2023.', fim: () => 'Embaixo de cada palavra, o lugar dela na lista. Em destaque, as duas parecidas.',
};
const desenha = () => { leg.textContent = LEG[cena](); P.mostra(cena) };
const troca = c => {
  const m = c.match(/^junta(\d+)$/), mi = c.match(/^mini(\d)$/); cena = m ? 'junta' : mi ? 'mini' : c; ctl.innerHTML = '';
  if (m) {
    rod = +m[1]; ctl.innerHTML = `<label for="rod"><span>Junções: <b id="rv">${mil(rod)}</b></span><input id="rod" type="range" min="0" max="${RODADAS.length - 1}" value="${RODADAS.indexOf(rod)}" aria-valuetext="${mil(rod)} junções"></label>`;
    $('#rod').oninput = e => { rod = RODADAS[e.target.value]; $('#rv').textContent = mil(rod); e.target.setAttribute('aria-valuetext', mil(rod) + ' junções'); desenha() };
  }
  if (mi) passo = +mi[1];
  if (c === 'cego') { aberto = false; ctl.innerHTML = '<button type="button" id="abre">Mostrar as letras</button>'; $('#abre').onclick = () => { aberto = !aberto; $('#abre').textContent = aberto ? 'Esconder as letras' : 'Mostrar as letras'; desenha() } }
  desenha();
};
const bancada = () => {
  const el = $('#texto'), r = $('#lrod'); let ps = [], n = 0;
  const L = new Palco($('#lf'), { a: (W, H) => ps.length ? fita(W, H, ps, n, { m: 2, z: 38 }) : [] });
  const ve = () => { ps = (el.value.toLowerCase().match(/[^\s.,;:!?"“”()]+/g) || []).slice(0, 14); n = RODADAS[r.value]; $('#lrv').textContent = mil(n); r.setAttribute('aria-valuetext', mil(n) + ' junções'); const q = ps.reduce((a, w) => a + B.corta(w, n).length, 0), nova = [...new Set(ps.filter(w => !B.vezes.get(w)))]; $('#lt').textContent = ps.length ? `${ps.length} ${ps.length > 1 ? 'palavras' : 'palavra'}, ${q} pedaços. ${nova.length ? `Não estão na Constituição: ${nova.join(', ')}.` : 'Todas estão na Constituição.'}` : 'Escreva alguma coisa.'; L.mostra('a') };
  el.oninput = r.oninput = ve; ve();
};
leg.textContent = 'Cortando a Constituição…';
Promise.all([fetch('constituicao.txt').then(r => { if (!r.ok) throw 0; return r.text() }), document.fonts.ready]).then(([t]) => new Promise(ok => setTimeout(() => ok(t), 30))).then(t => { B = new Pedacos(t, 3000); { const w = t.toLowerCase().match(/[a-zà-ú]+/g), n = w.length, v = new Set(); B.novas = Array.from({ length: 10 }, (_, i) => { const a = v.size; w.slice(Math.floor(i * n / 10), Math.floor((i + 1) * n / 10)).forEach(x => v.add(x)); return v.size - a }) } P = new Palco($('#cena'), CENAS); conduz(troca); bancada() }).catch(e => { console.error(e); leg.textContent = 'Não consegui carregar o texto da Constituição. Recarregue a página para ver as cenas.' });
}
