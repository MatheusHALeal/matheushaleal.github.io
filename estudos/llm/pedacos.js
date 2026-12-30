// Corta palavras em pedaços com o algoritmo de Sennrich, Haddow e Birch (2015): começa em letras e junta, uma vez por rodada, o par vizinho mais comum.
// "·" marca o fim da palavra. Treinado na hora com a Constituição de 1988.
class Pedacos {
  constructor(texto, rodadas = 1500) {
    const c = new Map(); for (const w of texto.toLowerCase().match(/[a-zà-ú]+/g)) c.set(w, (c.get(w) || 0) + 1);
    this.vezes = c; const P = [...c].map(([w, n]) => ({ s: [...w, '·'], n })), pares = new Map(), onde = new Map(); this.juntas = [];
    const poe = (i, a, b, n) => { const k = a + ' ' + b; pares.set(k, (pares.get(k) || 0) + n); if (n > 0) { onde.has(k) || onde.set(k, new Set()); onde.get(k).add(i) } };
    P.forEach((p, i) => { for (let j = 0; j + 1 < p.s.length; j++) poe(i, p.s[j], p.s[j + 1], p.n) });
    for (let r = 0; r < rodadas; r++) {
      let m = null, v = 1; for (const [k, n] of pares) if (n > v || (n === v && m && k < m)) { v = n; m = k } if (!m) break;
      const [a, b] = m.split(' '); this.juntas.push([a, b, v]);
      for (const i of [...onde.get(m)]) { const p = P[i], s = p.s; for (let j = 0; j + 1 < s.length; j++) poe(i, s[j], s[j + 1], -p.n); const t = []; for (let j = 0; j < s.length; j++) if (s[j] === a && s[j + 1] === b) { t.push(a + b); j++ } else t.push(s[j]); p.s = t; for (let j = 0; j + 1 < t.length; j++) poe(i, t[j], t[j + 1], p.n) }
      pares.delete(m); onde.delete(m);
    }
    this.vez = new Map(this.juntas.map(([a, b], i) => [a + ' ' + b, i]));
    this.letras = [...new Set([...c.keys()].join('')), '·'];
    this.lugar = new Map(this.letras.map((l, i) => [l, i + 1])); this.juntas.forEach(([a, b]) => this.lugar.has(a + b) || this.lugar.set(a + b, this.lugar.size + 1));
  }
  id(p) { return (this.lugar.get(p) || 0).toLocaleString('pt-BR') }   // lugar do pedaço na lista; 0 para letra desconhecida
  // a palavra depois de `n` rodadas
  corta(w, n = this.juntas.length) {
    let s = [...w.toLowerCase(), '·'];
    for (;;) { let m = n, q = -1; for (let j = 0; j + 1 < s.length; j++) { const v = this.vez.get(s[j] + ' ' + s[j + 1]); if (v < m) { m = v; q = j } } if (q < 0) return s; const a = s[q], b = s[q + 1], t = []; for (let j = 0; j < s.length; j++) if (s[j] === a && s[j + 1] === b) { t.push(a + b); j++ } else t.push(s[j]); s = t }
  }
}
if (typeof module !== 'undefined') module.exports = { Pedacos };
