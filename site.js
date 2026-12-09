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

  // ── botão "Entenda": abre o Modo IA do Google (baseado no Gemini) com a pergunta já enviada ────────
  // O app do Gemini (gemini.google.com) não aceita pergunta pela URL (testado: ?q= e ?prompt= chegam com a caixa vazia);
  // o Modo IA da Busca aceita (udm=50) e responde na hora, com conversa de continuação.
  const MODO_IA = 'https://www.google.com/search?udm=50&q=';
  const ICONE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M10 3c.5 4.4 3.6 7.5 8 8-4.4.5-7.5 3.6-8 8-.5-4.4-3.6-7.5-8-8 4.4-.5 7.5-3.6 8-8z"/><path d="M19 1.5c.2 1.8 1.5 3.1 3.3 3.3-1.8.2-3.1 1.5-3.3 3.3-.2-1.8-1.5-3.1-3.3-3.3 1.8-.2 3.1-1.5 3.3-3.3z"/><path d="M19 15c.2 1.6 1.4 2.8 3 3-1.6.2-2.8 1.4-3 3-.2-1.6-1.4-2.8-3-3 1.6-.2 2.8-1.4 3-3z"/></svg>';

  function entendaPrompt(titulo, fonte, link) {
    const l = url(link);
    return 'Explique esta notícia de forma clara e neutra, para quem não acompanha o assunto: ' +
      `«${String(titulo).slice(0, 220)}» (${fonte}). ` +
      'Inclua: o que aconteceu, o contexto, os principais atores e seus interesses, possíveis efeitos na economia ' +
      'e na tensão geopolítica, e o que ainda é incerto. Não invente fatos: se algo não puder ser confirmado, diga.' +
      (l && l.length <= 200 ? ` Link: ${l}` : '');
  }

  function entendaBtn(a, fonte, cls) {
    const q = entendaPrompt(a.titulo || '', a.fonte || fonte || '', a.link);
    return `<a class="entenda ${cls || ''}" href="${esc(MODO_IA + encodeURIComponent(q))}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" ` +
      `title="Abre o Modo IA do Google (Gemini) com a pergunta pronta para você entender esta notícia">${ICONE}<span>Entenda</span></a>`;
  }

  // botão Entenda para o que não é notícia (busca em alta, artigo da Wikipédia, post, vídeo): a pergunta é passada pronta
  function entendaLivre(pergunta, cls, dica) {
    const q = String(pergunta).slice(0, 600) + ' Não invente fatos: se algo não puder ser confirmado, diga.';
    return `<a class="entenda ${cls || ''}" href="${esc(MODO_IA + encodeURIComponent(q))}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" ` +
      `title="${esc(dica || 'Abre o Modo IA do Google (Gemini) com a pergunta pronta')}">${ICONE}<span>Entenda</span></a>`;
  }

  return { esc, url, fmtDate, fmtEdicao, img, json, slugOk, entendaBtn, entendaPrompt, entendaLivre };
})();
