// Porta da biblioteca. Decifra no navegador; a senha nunca sai daqui. Guarda-se só a chave derivada dela, na aba ou (se pedido) no aparelho.
// Na ficha (data-ler="ler/") a senha certa leva ao livro; dentro de ler/ a própria página é trocada pela decifrada.
(() => {
  const $ = i => document.getElementById(i), F = $('f'), ID = F.dataset.id, NOME = 'livro-' + ID, BASE = F.dataset.ler;
  const pag = (/([^/]+?)(?:\.html)?$/.exec(location.pathname) || [, 'index'])[1];
  const de64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), em64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const imp = b => crypto.subtle.importKey('raw', b, 'AES-GCM', false, ['decrypt']), cod = t => new TextEncoder().encode(t);
  const abre = (k, nome, b) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: cod(nome) }, k, b.slice(12));
  const guardada = () => { try { return sessionStorage.getItem(NOME) || localStorage.getItem(NOME); } catch (e) { return null; } };
  const esquece = () => { try { sessionStorage.removeItem(NOME); localStorage.removeItem(NOME); } catch (e) {} };
  const pega = async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error('rede'); return r; };
  const bin = async (k, nome, u) => new Response(new Blob([await abre(k, nome, new Uint8Array(await (await pega(u)).arrayBuffer()))]).stream().pipeThrough(new DecompressionStream('gzip')));
  const cofre = pega(BASE + 'cofre.json').then(r => r.json()); cofre.catch(() => {});
  const REDE = 'Não consegui carregar. Confira a conexão e tente de novo.';
  function forma(msg, foco = true) { if ($('e')) { $('e').hidden = true; $('casca').hidden = false; } if ($('ab')) $('ab').hidden = true; F.hidden = false; $('m').textContent = msg || ''; $('b').disabled = false; $('b').textContent = 'Abrir'; if (foco) $('s').focus(); }
  const TIPO = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', json: 'application/json', pdf: 'application/pdf', mp4: 'video/mp4', mp3: 'audio/mpeg', woff2: 'font/woff2' };
  // ARQ('pasta/figura.jpg') devolve o endereço da figura já decifrada; as edições usam isto para imagens carregadas por script
  function arquivos(k) {
    const feitos = new Map();
    window.ARQ = u => { if (!feitos.has(u)) { const p = (async () => {
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', cod(u)))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 20);
      return URL.createObjectURL(new Blob([await (await bin(k, u, 'a/' + h + '.bin')).arrayBuffer()], { type: TIPO[u.split('.').pop().toLowerCase()] || '' })); })();
      p.catch(() => feitos.delete(u)); feitos.set(u, p); } return feitos.get(u); };
    // figura dentro de desenho: quem escreve href="pasta/figura.png" num <image> recebe a figura decifrada
    const P = Element.prototype, solta = (e, n, u) => e.localName === 'image' && /^(xlink:)?href$/.test(n) && /\.(png|jpe?g|webp|gif|svg)$/i.test(u) && !/^([a-z]+:|\/|#)/i.test(u);
    const por = P.setAttribute, porNS = P.setAttributeNS;
    P.setAttribute = function (n, v) { if (solta(this, n, String(v))) ARQ(String(v)).then(x => por.call(this, n, x), () => {}); else por.call(this, n, v); };
    P.setAttributeNS = function (ns, n, v) { if (solta(this, n, String(v))) ARQ(String(v)).then(x => porNS.call(this, ns, n, x), () => {}); else porNS.call(this, ns, n, v); };
  }
  async function mostra(k) {
    const html = await (await bin(k, pag, pag + '.bin')).text();
    const nav = performance.getEntriesByType('navigation')[0], volta = nav && nav.type !== 'navigate', lugar = NOME + ':' + pag;
    arquivos(k); document.open(); document.write(html); document.close();
    const acerta = () => {
      let y = null; try { y = volta && sessionStorage.getItem(lugar); } catch (e) {}
      const h = decodeURIComponent(location.hash.slice(1)), alvo = h && document.getElementById(h);
      if (y) scrollTo({ top: +y, behavior: 'instant' }); else if (alvo) alvo.scrollIntoView({ behavior: 'instant' });
      const vigia = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { vigia.unobserve(x.target); ARQ(x.target.dataset.arq).then(s => { x.target.src = s; }, () => {}); } }), { rootMargin: '900px' });
      document.querySelectorAll('img[data-arq]').forEach(i => vigia.observe(i));
      if (pag === 'index') { const a = document.createElement('a'); a.href = '../'; a.textContent = 'Voltar à biblioteca'; a.id = 'acervo-volta'; a.style.cssText = 'display:block;background:#101715;color:#f4f1e8;font:600 16px/1.2 "Instrument Sans",system-ui,sans-serif;padding:14px max(5vw,18px);text-align:left;text-decoration:underline;text-underline-offset:.18em'; document.body.prepend(a); }
    };
    if (document.readyState === 'complete') acerta(); else addEventListener('load', acerta, { once: true });
    addEventListener('pagehide', () => { try { sessionStorage.setItem(lugar, scrollY); } catch (e) {} });
  }
  async function confere(bruta) { const c = await cofre, k = await imp(bruta); try { await abre(k, 'teste', de64(c.teste)); return k; } catch (e) { return null; } }
  F.addEventListener('submit', async ev => {
    ev.preventDefault(); const lembra = $('g').checked; $('b').disabled = true; $('b').textContent = 'Abrindo…'; $('m').textContent = '';
    try {
      const c = await cofre, base = await crypto.subtle.importKey('raw', cod($('s').value.normalize('NFC').trim()), 'PBKDF2', false, ['deriveBits']);
      const bruta = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: de64(c.sal), iterations: c.voltas }, base, 256)), k = await confere(bruta);
      if (!k) return forma('Senha errada. Confira e tente de novo.');
      let guardou = false; try { (lembra ? localStorage : sessionStorage).setItem(NOME, em64(bruta)); guardou = true; } catch (e) {}
      const parado = matchMedia('(prefers-reduced-motion:reduce)').matches; $('o').classList.add('abrindo');
      await new Promise(r => setTimeout(r, parado ? 0 : 720));
      if (!BASE) await mostra(k); else if (guardou) location.href = BASE; else forma('Este navegador não deixa guardar a chave, e sem ela a próxima página não abre.');
    } catch (e) { $('o').classList.remove('abrindo'); forma(REDE); }
  });
  if (BASE) {
    const ve = () => { const a = guardada(); $('o').classList.remove('abrindo'); $('ab').hidden = !a; if (a) F.hidden = true; else { $('s').value = ''; forma('', false); } };
    $('tr').onclick = () => { esquece(); ve(); $('s').focus(); }; ve(); addEventListener('pageshow', ve);
  } else {
    const g = guardada();
    if (!g) forma(); else confere(de64(g)).then(k => { if (k) return mostra(k); esquece(); forma('A senha mudou. Digite a nova.'); }).catch(() => forma(REDE));
  }
})();
