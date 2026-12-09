// Funções comuns às páginas do Intelecto (index.html e jornal.html)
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

  return { esc, url, fmtDate, fmtEdicao, img, json, slugOk };
})();
