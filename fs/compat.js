/* Cockpit FS: celulares com o navegador interno (WebView) antigo. Roda antes de tudo e só usa JavaScript antigo.
 * __fsNovo é gravado logo depois por um script com sintaxe moderna: se ele não rodou, o jogo não roda aqui. */
(function () {
  var troca = function () {
    while (this.firstChild) this.removeChild(this.firstChild);
    if (arguments.length) this.append.apply(this, arguments);
  };
  [window.Element, window.Document, window.DocumentFragment].forEach(function (c) {
    if (c && !c.prototype.replaceChildren) c.prototype.replaceChildren = troca;
  });
  /* capa de abertura: em celular lento o jogo leva alguns segundos para montar, e antes disso aparecia a página crua.
   * Sai quando a tela inicial (ou o voo) está pronta. */
  var capa, vez, fim = 0, carga = 0;
  try { carga = +sessionStorage.getItem('fs.ld95') > Date.now(); } catch (e) {}
  if (!carga) {
    capa = document.createElement('div');
    capa.id = 'fsabre';
    capa.setAttribute('role', 'status');
    capa.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147482000;background:#0D1D2D;color:#B9C7D6;' +
      'font:500 14px system-ui,Roboto,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center';
    capa.innerHTML = '<img src="fs/img/emblem.webp" alt="" style="width:210px;max-width:46vw"><div style="margin-top:14px">Abrindo o jogo…</div>';
    document.documentElement.appendChild(capa);
    vez = setInterval(function () {
      if (document.readyState === 'loading') return;
      fim = fim || Date.now();
      var h = document.getElementById('fsh');
      if (h && h.style.display !== 'none' && h.firstChild || document.getElementById('ld89') || document.getElementById('fsvelho') ||
          Date.now() - fim > (window.__fsDireto ? 1500 : 6000)) { clearInterval(vez); capa.parentNode.removeChild(capa); }
    }, 60);
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (window.__fsNovo) return;
    var app = /; wv\)/.test(navigator.userAgent) || !!window.Capacitor;
    var d = document.createElement('div');
    d.id = 'fsvelho';
    d.style.cssText = 'position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483647;background:#0D1D2D;color:#E8EEF4;' +
      'font:15px/1.5 system-ui,Roboto,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px';
    d.innerHTML = '<b style="font-size:21px;margin-bottom:8px"></b><p style="max-width:600px;margin:0 0 18px;color:#B9C7D6"></p>' +
      '<a target="_blank" rel="noopener" style="background:#5BC8FF;color:#06121C;font-weight:700;padding:12px 20px;border-radius:12px;text-decoration:none">Abrir a Play Store</a>';
    d.children[0].textContent = app ? 'Falta atualizar uma peça do Android' : 'Este navegador é antigo demais para o jogo';
    d.children[1].textContent = app
      ? 'O jogo usa o «Android System WebView», e a versão deste celular é antiga demais. Atualize o «Android System WebView» e o «Google Chrome» na Play Store e abra o jogo de novo.'
      : 'Atualize o navegador (no Android, o «Google Chrome» na Play Store) e abra o jogo de novo.';
    d.children[2].href = 'https://play.google.com/store/apps/details?id=' + (app ? 'com.google.android.webview' : 'com.android.chrome');
    document.body.appendChild(d);
  });
})();
