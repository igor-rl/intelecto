// Funções comuns do Intelecto (página única: index.html)
window.Intelecto = (function () {
  const DATA = 'data-base/';

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // só aceita http(s): o texto vem de feeds externos
  function url(u) {
    if (!u || typeof u !== 'string') return '';
    try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; }
  }

  function fmtDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function fmtEdicao(ed) {
    const p = String(ed || '').split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : '';
  }

  // imagem com fallback: se não existir ou falhar, mostra o quadro "Sem imagem"
  function img(src, alt, cls) {
    const s = url(src);
    if (!s) return `<div class="${cls}-ph">Sem imagem</div>`;
    return `<img class="${cls}" src="${esc(s)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" data-ph="${cls}-ph">`;
  }
  document.addEventListener('error', function (e) {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.dataset.ph) {
      const ph = document.createElement('div');
      ph.className = t.dataset.ph;
      ph.textContent = 'Sem imagem';
      t.replaceWith(ph);
    }
  }, true);

  async function json(path) {
    const r = await fetch(DATA + path, { cache: 'no-store' });
    if (!r.ok) throw new Error(path + ' → HTTP ' + r.status);
    return r.json();
  }

  // slug seguro (vira nome de arquivo)
  const slugOk = s => /^[a-z0-9_]{1,40}$/.test(s || '');

  // ── botão "Entenda": copia uma pergunta pronta e abre o Gemini ──────────────────────────────
  // O Gemini não tem link oficial com texto pré-preenchido; copiar e colar funciona sempre.
  const GEMINI = 'https://gemini.google.com/app';
  const ICONE = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10z"/></svg>';

  function entendaPrompt(titulo, fonte, link) {
    const l = url(link);
    return 'Explique esta notícia de forma clara e neutra, para quem não acompanha o assunto.\n\n' +
      `Notícia: «${titulo}»\nVeículo: ${fonte}${l ? '\nLink: ' + l : ''}\n\n` +
      'Inclua: (1) o que aconteceu; (2) o contexto e como chegamos até aqui; (3) os principais atores e seus interesses; ' +
      '(4) possíveis efeitos na economia e na tensão geopolítica; (5) o que ainda é incerto. ' +
      'Não invente fatos: se algo não puder ser confirmado, diga.';
  }

  function entendaBtn(a, fonte, cls) {
    const q = entendaPrompt(a.titulo || '', a.fonte || fonte || '', a.link);
    return `<a class="entenda ${cls || ''}" href="${GEMINI}" target="_blank" rel="noopener" data-q="${esc(encodeURIComponent(q))}" ` +
      `title="Copia uma pergunta pronta e abre o Gemini para você entender esta notícia">${ICONE}<span>Entenda</span></a>`;
  }

  function copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(texto);
    return new Promise((ok, falha) => {
      const t = document.createElement('textarea');
      t.value = texto; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy') ? ok() : falha(); } catch (e) { falha(e); } finally { t.remove(); }
    });
  }

  function aviso(msg) {
    let t = document.getElementById('aviso');
    if (!t) { t = document.createElement('div'); t.id = 'aviso'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(aviso.h); aviso.h = setTimeout(() => t.classList.remove('on'), 4500);
  }

  // o clique abre o Gemini (link normal) e, ao mesmo tempo, copia a pergunta
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('.entenda');
    if (!b) return;
    let q = '';
    try { q = decodeURIComponent(b.dataset.q || ''); } catch (err) { return; }
    copiar(q).then(
      () => aviso('Pergunta copiada. No Gemini, cole com Ctrl+V (⌘+V no Mac).'),
      () => aviso('Não consegui copiar a pergunta automaticamente. No Gemini, peça: "Explique esta notícia" e cole o título.')
    );
  });

  return { esc, url, fmtDate, fmtEdicao, img, json, slugOk, entendaBtn, entendaPrompt };
})();
