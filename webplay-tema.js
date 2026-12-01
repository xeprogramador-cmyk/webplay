/* =====================================================================
   TEMA PARTILHADO (index.html + reels.html + outras páginas)
   Faz as outras páginas usarem EXATAMENTE o mesmo tema do index:
   - tema escolhido à mão (localStorage "cinesongo_tema") e o "Desenho" (netflix/prime/simples)
   - tema automático por data/hora, lido de temas.json (o mesmo do index)
   Basta pôr no <head>:  <link rel="stylesheet" href="webplay-tema.css"><script src="webplay-tema.js"></script>
   ===================================================================== */
(function () {
  var h = document.documentElement;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function aplicarManual() {
    var manual = ls('webplay_tema_manual') !== '0';
    h.setAttribute('data-tema', manual ? (ls('cinesongo_tema') || 'escuro') : 'escuro');
    var ap = {};
    try { ap = JSON.parse(ls('webplay_aparencia') || '{}'); } catch (e) {}
    ['layout', 'texto'].forEach(function (c) {
      if (ap[c] && ap[c] !== 'auto') h.setAttribute('data-' + c, ap[c]); else h.removeAttribute('data-' + c);
    });
  }
  aplicarManual();

  var temas = [], idAtual;
  function ligado() { return ls('webplay_tema_automatico') !== '0'; }
  function ativoAgora() {
    var ag = new Date(), dia = ag.getDate(), mes = ag.getMonth() + 1, ano = ag.getFullYear();
    var hm = String(ag.getHours()).padStart(2, '0') + ':' + String(ag.getMinutes()).padStart(2, '0');
    return (temas || []).find(function (t) {
      if (!t || t.categoria === 'lixo') return false;
      if (!t.data || !t.data.mes) return false;
      if (t.data.ano && t.data.ano !== ano) return false;
      if (t.data.mes !== mes) return false;
      if (t.data.dia && t.data.dia !== dia) return false;
      if (t.data.horaInicio && t.data.horaFim && (hm < t.data.horaInicio || hm > t.data.horaFim)) return false;
      return true;
    }) || null;
  }
  function aplicarAuto() {
    var t = ligado() ? ativoAgora() : null;
    var id = t ? String(t.id || t.nome || 'tema') : null;
    if (id === idAtual) return;
    idAtual = id;
    var st = document.getElementById('tema-automatico-css');
    if (!st) { st = document.createElement('style'); st.id = 'tema-automatico-css'; (document.head || h).appendChild(st); }
    st.textContent = t ? (t.css || '') : '';
  }
  function carregar() {
    fetch('temas.json', { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (Array.isArray(j)) temas = j; })
      .catch(function () {})
      .then(aplicarAuto);
  }
  function iniciar() { carregar(); setInterval(aplicarAuto, 20000); setInterval(carregar, 5 * 60 * 1000); }
  if (document.head) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);

  // se o tema mudar noutra página/separador, acompanha logo
  window.addEventListener('storage', function () { aplicarManual(); idAtual = undefined; aplicarAuto(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { aplicarManual(); idAtual = undefined; aplicarAuto(); } });
  window.addEventListener('pageshow', function () { aplicarManual(); });
})();
