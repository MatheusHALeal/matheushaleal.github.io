// Aparência do estudo: quatro paletas, cada uma clara e escura, escolhidas no topo da página e lembradas no navegador.
// fundo: página; campo: fundo das cenas; azul: quanto pesa; foco: a palavra em foco; verde: terceira cor, rara; bt: botões sobre o campo; sobre: letra em cima da cor de peso.
{
const CLARO = { fundo: '#ffffff', tinta: '#141a17', sua: '#525d57', fio: '#d5dad6', apagado: '#67716c', neutro: '#eceeed', bt: '#ffffff', sobre: '#ffffff' };
const ESCURO = { tinta: '#eef1ee', sua: '#adb6b1', apagado: '#8f9994' };
const C = {
  floresta: ['Floresta', { campo: '#e6eee7', azul: '#134b3b', foco: '#b4440d', verde: '#5b4a9c' },
    { fundo: '#111715', campo: '#1a2521', azul: '#a3dcc3', foco: '#ea8440', verde: '#b7a9f0', fio: '#2f3a36', neutro: '#25302c', bt: '#2c3934', sobre: '#0d1411' }],
  neutro: ['Neutro', { campo: '#ffffff', azul: '#20272b', foco: '#cf3412', verde: '#2f6fb0', bt: '#eceeed' },
    { fundo: '#131516', campo: '#131516', azul: '#dfe3e1', foco: '#ff7d5c', verde: '#7fb2ea', fio: '#33383a', neutro: '#272b2d', bt: '#2b3032', sobre: '#131516' }],
  ceu: ['Céu', { campo: '#e3edf5', azul: '#1c4a70', foco: '#bb371f', verde: '#3d6a22' },
    { fundo: '#10161c', campo: '#17222e', azul: '#aed3f2', foco: '#f27a5e', verde: '#a3cf7f', fio: '#2c3843', neutro: '#222d38', bt: '#293643', sobre: '#0d131a' }],
  rosado: ['Rosado', { campo: '#f8e8e2', azul: '#6d2b4d', foco: '#b3400a', verde: '#1f6f78' },
    { fundo: '#1a1315', campo: '#291b20', azul: '#f2bfd7', foco: '#e98742', verde: '#74c5cd', fio: '#43313a', neutro: '#35262c', bt: '#3e2c33', sobre: '#190f13' }],
};
const raiz = document.documentElement, le = k => { try { return localStorage.getItem(k) } catch { return null } }, grava = (k, v) => { try { localStorage.setItem(k, v) } catch {} };
let cor = le('estudo-cores'), escuro = le('estudo-modo') === 'escuro'; if (!C[cor]) cor = 'floresta';
const poe = () => {
  const v = escuro ? { ...ESCURO, ...C[cor][2] } : { ...CLARO, ...C[cor][1] };
  for (const [n, x] of Object.entries(v)) raiz.style.setProperty('--' + n, x);
  raiz.style.colorScheme = escuro ? 'dark' : 'light'; raiz.classList.toggle('escuro', escuro);
  document.querySelectorAll('.ap [data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === cor));
  document.querySelectorAll('.ap [data-m]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === 'escuro') === escuro));
  document.querySelectorAll('.ap [data-k] i').forEach(i => { const c = C[i.parentNode.dataset.k][escuro ? 2 : 1]; i.style.background = `linear-gradient(90deg,${c.campo} 0 34%,${c.azul} 34% 67%,${c.foco} 67%)` });
};
poe();
addEventListener('DOMContentLoaded', () => {
  const topo = document.querySelector('.topo'), d = document.createElement('div'); d.className = 'ap';
  d.innerHTML = `<button type="button" class="abre-ap" aria-expanded="false" aria-controls="painel-ap" aria-label="Cores"><i aria-hidden="true"></i>Cores</button><div id="painel-ap" hidden>
<div role="group" aria-label="Modo"><button type="button" data-m="claro">Claro</button><button type="button" data-m="escuro">Escuro</button></div>
<div role="group" aria-label="Paleta">${Object.entries(C).map(([k, [n]]) => `<button type="button" data-k="${k}"><i aria-hidden="true"></i>${n}</button>`).join('')}</div></div>`;
  topo.append(d); const bt = d.querySelector('.abre-ap'), p = d.querySelector('#painel-ap'), abre = v => { p.hidden = !v; bt.setAttribute('aria-expanded', v) };
  bt.onclick = () => abre(p.hidden);
  p.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) grava('estudo-cores', cor = b.dataset.k); else { escuro = b.dataset.m === 'escuro'; grava('estudo-modo', b.dataset.m) } poe() };
  addEventListener('click', e => { if (!d.contains(e.target)) abre(false) });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !p.hidden) { abre(false); bt.focus() } }); poe();
});
}
