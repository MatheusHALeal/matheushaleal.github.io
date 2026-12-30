// Palco: cada cena devolve uma lista de peças com nome (k). A peça que continua na cena seguinte anda até o lugar novo; a que some, apaga.
// t: 'x' texto (x,y,z tamanho,a âncora,b peso,s) · 'r' retângulo (x,y,w,h,rx) · 'c' círculo (x,y,r) · 'l' linha (x1,y1,x2,y2,w) · 'f' fio curvo (idem, com q = curvatura) · 'p' área (d, sem passagem). Todas: c cor, o opacidade.
const SVGNS = 'http://www.w3.org/2000/svg', PARADO = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COR = { tinta: 'var(--tinta)', azul: 'var(--azul)', foco: 'var(--foco)', verde: 'var(--verde)', campo: 'var(--campo)', bt: 'var(--bt)', sobre: 'var(--sobre)' };
class Palco {
  constructor(svg, cenas) {
    this.svg = svg; this.cenas = cenas; this.p = new Map(); this.nome = null; this.quadro = this.quadro.bind(this);
    this.olho = new ResizeObserver(() => this.nome && this.mostra(this.nome, true)); this.olho.observe(svg);
  }
  mostra(nome, ja = false) {
    this.nome = nome; const W = this.svg.clientWidth, H = this.svg.clientHeight; if (!W || !H) return;
    const lista = this.cenas[nome](W, H).filter(Boolean), vistos = new Set(), agora = performance.now();
    for (const n of lista) {
      if (n.o === undefined) n.o = 1; vistos.add(n.k); let e = this.p.get(n.k);
      if (e && e.t !== n.t) { e.el.remove(); this.p.delete(n.k); e = null }
      if (!e) { const el = document.createElementNS(SVGNS, { x: 'text', r: 'rect', c: 'circle', l: 'line', f: 'path', p: 'path' }[n.t]); e = { t: n.t, el, v: { ...n, ...(n.de || {}), o: 0 } }; this.p.set(n.k, e) }
      this.svg.append(e.el); e.sai = false; e.a = { ...e.v }; e.b = n; e.t0 = agora + (n.espera || 0); if (ja || PARADO) e.t0 = -1e9;
      const s = e.el.style; if (n.t === 'l' || n.t === 'f') { s.stroke = n.c || COR.tinta; s.fill = 'none'; s.strokeLinecap = 'round' } else s.fill = n.c || COR.tinta;
      if (n.t === 'x') { if (e.el.textContent !== String(n.s)) e.el.textContent = n.s; e.el.setAttribute('text-anchor', { e: 'start', m: 'middle', d: 'end' }[n.a || 'e']); s.fontWeight = n.b || 400 }
      s.cursor = n.clica ? 'pointer' : ''; e.el.onclick = n.clica || null;
    }
    for (const [k, e] of this.p) if (!vistos.has(k) && !e.sai) { e.sai = true; e.a = { ...e.v }; e.b = { ...e.v, o: 0 }; e.t0 = ja || PARADO ? -1e9 : agora }
    this.liga || (this.liga = requestAnimationFrame(this.quadro));
  }
  quadro(t) {
    let anda = false;
    for (const [k, e] of this.p) {
      const p = Math.min(1, Math.max(0, (t - e.t0) / (e.sai ? 260 : 700))), q = 1 - (1 - p) ** 3, v = e.v; if (p < 1) anda = true;
      for (const c of ['x', 'y', 'w', 'h', 'r', 'rx', 'z', 'o', 'x1', 'y1', 'x2', 'y2', 'q']) if (typeof e.b[c] === 'number') v[c] = (e.a[c] ?? e.b[c]) + (e.b[c] - (e.a[c] ?? e.b[c])) * q;
      if (e.sai && p >= 1) { e.el.remove(); this.p.delete(k); continue }
      const s = (a, b) => e.el.setAttribute(a, b); s('opacity', v.o);
      if (e.t === 'x') { s('x', v.x); s('y', v.y); s('font-size', v.z || 16) }
      else if (e.t === 'r') { s('x', v.x); s('y', v.y); s('width', Math.max(0, v.w)); s('height', Math.max(0, v.h)); s('rx', v.rx || 0) }
      else if (e.t === 'p') s('d', e.b.d);
      else if (e.t === 'c') { s('cx', v.x); s('cy', v.y); s('r', Math.max(0, v.r)) }
      else { s('stroke-width', v.w || 1.5); if (e.t === 'l') { s('x1', v.x1); s('y1', v.y1); s('x2', v.x2); s('y2', v.y2) } else { const m = (v.x1 + v.x2) / 2 + (v.q || 0); s('d', `M${v.x1} ${v.y1}C${m} ${v.y1} ${m} ${v.y2} ${v.x2} ${v.y2}`) } }
    }
    this.liga = anda ? requestAnimationFrame(this.quadro) : 0;
  }
}
// a cena muda quando o trecho chega à altura de leitura
const conduz = (troca) => {
  const S = [...document.querySelectorAll('.texto section[data-c]')]; let atual = null, pede = 0;
  const ve = () => {
    pede = 0; const cel = innerWidth <= 860, linha = cel ? Math.max(330, innerHeight * .5) + Math.min(180, innerHeight * .24) : innerHeight * .56; let s = S[0];
    for (const x of S) if (x.getBoundingClientRect().top < linha) s = x;
    if (s !== atual) { atual?.classList.remove('aqui'); atual = s; s.classList.add('aqui'); troca(s.dataset.c) }
  };
  addEventListener('scroll', () => { pede || (pede = requestAnimationFrame(ve)) }, { passive: true }); addEventListener('resize', ve); ve();
};
const pct = v => (v * 100 < 1 && v > 0 ? '<1' : Math.round(v * 100)) + '%', num = (v, c = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

// largura de um texto na letra das cenas
const mede = (() => { const c = document.createElement('canvas').getContext('2d'); return (s, z, b = 400) => { c.font = `${b} ${z}px "Instrument Sans"`; return c.measureText(s).width } })();
// barras deitadas com o nome em cima: [nome, valor, rótulo, cor]
const lista = (W, H, d, max, pre = 'li') => {
  const al = Math.min(82, (H - 20) / d.length), z = Math.min(18, Math.max(12, al * .29)), larg = W - 58 - Math.max(...d.map(x => mede(x[2], z))), h = Math.max(5, al - z * 1.45 - 9);
  return d.flatMap(([n, v, r, c], i) => { const y = 12 + i * al; return [{ k: pre + 'n' + i, t: 'x', x: 24, y: y + z, z, s: n, b: 500 }, { k: pre + 'b' + i, t: 'r', x: 24, y: y + z * 1.45, w: Math.max(2, larg * v / max), h, rx: 3, c: c || COR.azul, de: { w: 0 } }, { k: pre + 'v' + i, t: 'x', x: 24 + Math.max(2, larg * v / max) + 10, y: y + z * 1.45 + h / 2 + z * .36, z, s: r }] });
};
// botões e controles da cena
const botoes = (ctl, L, atual, faz) => { ctl.innerHTML = L.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === atual}">${t}</button>`).join(''); ctl.querySelectorAll('button').forEach(b => b.onclick = () => { ctl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); faz(b.dataset.v) }) };
