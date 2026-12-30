// Uma rede de duas entradas, uma camada de n neurônios com dobra (ReLU) e uma saída. Sem biblioteca. O ajuste é o assunto do desvio "Como se treina".
class Rede {
  constructor(n, semente = 1) {
    let s = semente * 7919 % 2147483647 || 1; this.acaso = () => (s = s * 48271 % 2147483647) / 2147483647; this.n = n; this.t = 0;
    this.p = new Float64Array(4 * n + 1); for (let i = 0; i < n; i++) { const a = this.acaso() * 6.2832; this.p[3 * i] = Math.cos(a) * 1.5; this.p[3 * i + 1] = Math.sin(a) * 1.5; this.p[3 * i + 2] = this.acaso() - .3; this.p[3 * n + 1 + i] = this.acaso() * 2 - 1 }
    this.m = new Float64Array(this.p.length); this.v = new Float64Array(this.p.length);
  }
  // acima de zero: um lado; abaixo: o outro. Entradas entre -1 e 1
  sai(x, y) { const p = this.p, n = this.n; let s = p[3 * n]; for (let i = 0; i < n; i++) { const h = p[3 * i] * x + p[3 * i + 1] * y + p[3 * i + 2]; if (h > 0) s += h * p[3 * n + 1 + i] } return s }
  passo(D, taxa = .05) {
    const p = this.p, n = this.n, g = new Float64Array(p.length); let erro = 0;
    for (const [x, y, c] of D) {
      const h = []; let s = p[3 * n]; for (let i = 0; i < n; i++) { h[i] = p[3 * i] * x + p[3 * i + 1] * y + p[3 * i + 2]; if (h[i] > 0) s += h[i] * p[3 * n + 1 + i] }
      const q = 1 / (1 + Math.exp(-s)), d = (q - c) / D.length; erro -= Math.log(Math.max(1e-9, c ? q : 1 - q)) / D.length; g[3 * n] += d;
      for (let i = 0; i < n; i++) if (h[i] > 0) { g[3 * n + 1 + i] += d * h[i]; const k = d * p[3 * n + 1 + i]; g[3 * i] += k * x; g[3 * i + 1] += k * y; g[3 * i + 2] += k }
    }
    this.t++; for (let i = 0; i < p.length; i++) { const e = g[i] + 1e-4 * p[i]; this.m[i] = .9 * this.m[i] + .1 * e; this.v[i] = .99 * this.v[i] + .01 * e * e; p[i] -= taxa * (this.m[i] / (1 - .9 ** this.t)) / (Math.sqrt(this.v[i] / (1 - .99 ** this.t)) + 1e-8) }
    return erro;
  }
  acertos(D) { return D.filter(([x, y, c]) => (this.sai(x, y) > 0) === !!c).length }
}
// desenhos de pontos: [x, y, lado]
const PONTOS = {
  ilha(q = 90) { const r = new Rede(1, 5).acaso, D = []; for (let i = 0; i < q; i++) { const d = i % 2, a = r() * 6.2832, k = d ? Math.sqrt(r()) * .38 : .66 + r() * .28; D.push([Math.cos(a) * k, Math.sin(a) * k, d]) } return D },
  escada(q = 80) { const r = new Rede(1, 9).acaso, D = []; for (let i = 0; i < q; i++) { const a = i & 1, b = i >> 1 & 1; D.push([(a ? .55 : -.55) + (r() - .5) * .5, (b ? .55 : -.55) + (r() - .5) * .5, a ^ b]) } return D },
  luas(q = 90) { const r = new Rede(1, 3).acaso, D = []; for (let i = 0; i < q; i++) { const d = i % 2, a = r() * Math.PI, e = () => (r() - .5) * .16; D.push(d ? [Math.cos(a) * .6 - .28 + e(), Math.sin(a) * .7 - .22 + e(), 1] : [.28 - Math.cos(a) * .6 + e(), .22 - Math.sin(a) * .7 + e(), 0]) } return D },
};
if (typeof module !== 'undefined') module.exports = { Rede, PONTOS };
