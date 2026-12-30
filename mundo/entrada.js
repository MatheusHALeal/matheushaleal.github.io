// A pedra que aceita tinta, a pesquisa e a lista.
{
  const $ = s => document.querySelector(s), T = (s, r = document) => [...r.querySelectorAll(s)], topo = $('#topo'), cv = topo.querySelector('canvas'), c = cv.getContext('2d'), COR = ['#a83218', '#bd3f1f', '#8c2712', '#c9512c'];
  let antes = null, largura = 0;
  const mede = () => { if (topo.clientWidth === largura || !topo.clientWidth) return; largura = topo.clientWidth; cv.width = largura; cv.height = topo.clientHeight; };
  const grao = (x, y) => { for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 13, t = 1 + Math.random() * 2.6; c.fillStyle = COR[i & 3]; c.globalAlpha = .25 + Math.random() * .6; c.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * .8, t, t); } };
  // o texto fica limpo: em cima dele não pinta
  topo.addEventListener('pointermove', ev => { const b = topo.getBoundingClientRect(), p = [ev.clientX - b.left, ev.clientY - b.top], t = $('.fala').getBoundingClientRect(); if (ev.clientX < t.right && ev.clientY > t.top - 16 && ev.clientY < t.bottom + 16) { antes = null; return; } if (antes) { const n = Math.min(60, Math.ceil(Math.hypot(p[0] - antes[0], p[1] - antes[1]) / 5)); for (let i = 1; i <= n; i++) grao(antes[0] + (p[0] - antes[0]) * i / n, antes[1] + (p[1] - antes[1]) * i / n); } antes = p; });
  for (const x of ['pointerleave', 'pointerup', 'pointercancel']) topo.addEventListener(x, () => { antes = null; });
  mede(); addEventListener('resize', mede);
  // pesquisa: na pergunta, no nome, no autor e também dentro dos livros, dos estudos e das análises com partes
  const q = $('#q'), nada = $('#nada'), lim = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), IT = T('.it').map(l => ({ l, D: T('.dentro>li', l), d: l.querySelector('.dentro') }));
  const ve = () => { const P = lim(q.value).split(/[^a-z0-9]+/).filter(Boolean), tem = t => P.every(p => t.includes(p)); let n = 0; document.body.classList.toggle('busca', !!P.length); topo.hidden = !!P.length;
    for (const { l, D, d } of IT) { const F = P.length ? D.filter(x => { const ok = tem(x.dataset.q); x.hidden = !ok; return ok; }) : []; if (d) d.hidden = !F.length; l.hidden = !!P.length && !tem(l.dataset.q) && !F.length; n += !l.hidden; }
    for (const s of T('.tema,.porta')) s.hidden = !s.querySelector('.it:not([hidden])');
    nada.hidden = !P.length; nada.textContent = !P.length ? '' : n ? `${n} ${n === 1 ? 'encontrado' : 'encontrados'}.` : `Nada com “${q.value.trim()}”.`; if (!P.length) mede(); };
  const end = () => { const u = new URL(location); q.value.trim() ? u.searchParams.set('q', q.value.trim()) : u.searchParams.delete('q'); try { history.replaceState(null, '', u); } catch {} };
  q.addEventListener('input', () => { ve(); end(); if (scrollY > 200) scrollTo(0, 0); });
  addEventListener('keydown', ev => { if (ev.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { ev.preventDefault(); q.focus(); q.select(); } else if (document.activeElement === q && ev.key === 'Escape') { q.value = ''; ve(); end(); } else if (document.activeElement === q && ev.key === 'Enter' && q.value.trim()) { const l = $('.it:not([hidden])'), a = l && (l.querySelector('.dentro:not([hidden]) li:not([hidden]) a') || l.querySelector('a.g')); if (a) a.click(); } });
  const L = $('#lista'), modo = m => { document.body.classList.toggle('lista', m); L.setAttribute('aria-pressed', m); L.textContent = m ? 'Ver com figuras' : 'Ver em lista'; };
  L.hidden = false; L.onclick = () => { const m = !document.body.classList.contains('lista'); modo(m); try { localStorage.setItem('entrada-lista', m ? 1 : ''); } catch {} }; try { modo(!!localStorage.getItem('entrada-lista')); } catch { modo(false); }
  const u = new URLSearchParams(location.search).get('q'); if (u) { q.value = u; ve(); } if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
