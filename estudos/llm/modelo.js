// Um modelo de linguagem por contagem, treinado na hora com a Constituição de 1988.
// Não há tabela pronta: para cada começo de texto, procuramos todas as vezes em que ele aparece e contamos o que veio depois.
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ');
class Modelo {
  constructor(texto) {
    this.bruto = texto.replace(/\n/g, ' ');            // com acentos, para escrever
    this.liso = semAcento(texto);                      // 26 letras e o espaço, para medir
    this.palavras = texto.toLowerCase().match(/[a-zà-ú]+/g);
    this.guarda = new Map();
  }
  // o que veio depois de `ctx`, do mais frequente ao menos: [[símbolo, vezes], ...]
  depois(ctx, onde = 'liso') {
    const ch = onde + '|' + ctx; if (this.guarda.has(ch)) return this.guarda.get(ch);
    const t = this[onde], c = new Map(), n = ctx.length;
    if (!n) for (const x of t) c.set(x, (c.get(x) || 0) + 1);
    else for (let i = t.indexOf(ctx); i >= 0 && i + n < t.length; i = t.indexOf(ctx, i + 1)) c.set(t[i + n], (c.get(t[i + n]) || 0) + 1);
    const r = [...c].sort((a, b) => b[1] - a[1]); this.guarda.set(ch, r); return r;
  }
  depoisDaPalavra(seq) {
    const p = this.palavras, c = new Map(), a = seq.split(' ');
    for (let i = 0; i < p.length - a.length; i++) if (a.every((x, k) => p[i + k] === x)) c.set(p[i + a.length], (c.get(p[i + a.length]) || 0) + 1);
    return [...c].sort((a, b) => b[1] - a[1]);
  }
  vezes(palavra) { return this.palavras.filter(x => x === palavra).length; }
  // em que tentativa a máquina acerta a letra seguinte, usando até `ordem` letras; quando nunca viu o começo, encurta
  tentativas(ctx, certa, ordem = 5) {
    const fila = [];
    for (let k = Math.min(ordem, ctx.length); k >= 0; k--) for (const [x] of this.depois(k ? ctx.slice(-k) : '')) if (!fila.includes(x)) fila.push(x);
    return fila.indexOf(certa) + 1;
  }
  sorteia(ctx, ordem, onde = 'bruto') {
    if (ordem < 0) return 'abcdefghijklmnopqrstuvwxyz '[Math.random() * 27 | 0];
    for (let k = Math.min(ordem, ctx.length); k >= 0; k--) {
      const d = this.depois(k ? ctx.slice(-k) : '', onde); if (!d.length) continue;
      let r = Math.random() * d.reduce((s, x) => s + x[1], 0);
      for (const [x, v] of d) if ((r -= v) <= 0) return x;
    }
    return ' ';
  }
}
const bits = d => { const s = d.reduce((a, x) => a + x[1], 0); return -d.reduce((a, [, v]) => a + v / s * Math.log2(v / s), 0) || 0; };
if (typeof module !== 'undefined') module.exports = { Modelo, bits, semAcento };
