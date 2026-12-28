// Decifra a página no navegador. A senha nunca sai daqui; guarda-se só a chave derivada dela, na aba ou (se pedido) no aparelho.
(() => {
  const NOME = 'livro-munzner', $ = i => document.getElementById(i);
  const pag = (/([^/]+?)(?:\.html)?$/.exec(location.pathname) || [, 'index'])[1];
  const de64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), em64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const imp = b => crypto.subtle.importKey('raw', b, 'AES-GCM', false, ['decrypt']);
  const abre = (k, nome, b) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: new TextEncoder().encode(nome) }, k, b.slice(12));
  const guardada = () => { try { return sessionStorage.getItem(NOME) || localStorage.getItem(NOME); } catch (e) { return null; } };
  const esquece = () => { try { sessionStorage.removeItem(NOME); localStorage.removeItem(NOME); } catch (e) {} };
  const pega = async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error('rede'); return r; };
  const cofre = pega('cofre.json').then(r => r.json()); cofre.catch(() => {});
  function forma(msg) { $('e').hidden = true; $('f').hidden = false; $('m').textContent = msg || ''; $('b').disabled = false; $('b').textContent = 'Abrir o livro'; $('s').focus(); }
  async function mostra(k) {
    const b = new Uint8Array(await (await pega(pag + '.bin')).arrayBuffer());
    const claro = await abre(k, pag, b);
    const html = await new Response(new Blob([claro]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    const nav = performance.getEntriesByType('navigation')[0], volta = nav && nav.type !== 'navigate', lugar = NOME + ':' + pag;
    document.open(); document.write(html); document.close();
    const acerta = () => {
      let y = null; try { y = volta && sessionStorage.getItem(lugar); } catch (e) {}
      const h = decodeURIComponent(location.hash.slice(1)), alvo = h && document.getElementById(h);
      if (y) scrollTo({ top: +y, behavior: 'instant' }); else if (alvo) alvo.scrollIntoView({ behavior: 'instant' });
    };
    if (document.readyState === 'complete') acerta(); else addEventListener('load', acerta, { once: true });
    addEventListener('pagehide', () => { try { sessionStorage.setItem(lugar, scrollY); } catch (e) {} });
  }
  async function tenta(bruta) {
    const c = await cofre, k = await imp(bruta);
    try { await abre(k, 'teste', de64(c.teste)); } catch (e) { return false; }
    await mostra(k); return true;
  }
  $('f').addEventListener('submit', async ev => {
    ev.preventDefault(); const lembra = $('g').checked; $('b').disabled = true; $('b').textContent = 'Abrindo…'; $('m').textContent = '';
    try {
      const c = await cofre, s = new TextEncoder().encode($('s').value.normalize('NFC').trim());
      const base = await crypto.subtle.importKey('raw', s, 'PBKDF2', false, ['deriveBits']);
      const bruta = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: de64(c.sal), iterations: c.voltas }, base, 256));
      const k = await imp(bruta);
      try { await abre(k, 'teste', de64(c.teste)); } catch (e) { return forma('Senha errada. Confira e tente de novo.'); }
      try { (lembra ? localStorage : sessionStorage).setItem(NOME, em64(bruta)); } catch (e) {}
      await mostra(k);
    } catch (e) { forma('Não consegui carregar o livro. Confira a conexão e tente de novo.'); }
  });
  const g = guardada();
  if (!g) forma(); else tenta(de64(g)).then(ok => { if (!ok) { esquece(); forma('A senha mudou. Digite a nova.'); } }, () => forma('Não consegui carregar o livro. Confira a conexão e tente de novo.'));
})();
