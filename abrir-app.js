/* abrir-app.js — gatilho do "direct link".
   Link partilhado de dentro do app (…?cat=anime&id=73223&de=app&pk=com.webplay.app):
   no Android, fora do app, tenta abrir o WebPlay. Sem o app, fica no site (sem ?de=app). */
(function () {
  try {
    var HOST = "wp.kkfeliz2-0.workers.dev";   // tem de ser igual ao android:host do AndroidManifest
    var PACOTE = "com.webplay.app";
    var q = new URLSearchParams(location.search);
    if (q.get("de") !== "app") return;
    var ua = navigator.userAgent;
    if (!/android/i.test(ua)) return;                 // PC / iPhone: fica no site
    if (/; wv\)|WebPlayApp/i.test(ua)) return;        // já está dentro do app

    // se não houver app, volta ao site sem de/pk (evita ciclo)
    var r = new URLSearchParams(location.search);
    r.delete("de"); r.delete("pk");
    var resto = r.toString();
    var fallback = location.origin + location.pathname + (resto ? "?" + resto : "") + location.hash;

    var intent = "intent://" + HOST + "/" + location.search + "#Intent;scheme=https;package=" + PACOTE +
      ";S.browser_fallback_url=" + encodeURIComponent(fallback) + ";end";

    var k = "wp_tentou_app";
    var ja = false;
    try { ja = sessionStorage.getItem(k) === location.href; sessionStorage.setItem(k, location.href); } catch (e) {}
    if (!ja) location.href = intent;

    // se o Chrome bloquear a abertura automática, mostra um botão
    setTimeout(function () {
      if (document.hidden || !document.body) return;
      var a = document.createElement("a");
      a.href = intent;
      a.textContent = "Abrir no app WebPlay";
      a.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;" +
        "padding:12px 22px;border-radius:28px;background:#FFC400;color:#000;font:700 15px system-ui,sans-serif;" +
        "text-decoration:none;box-shadow:0 4px 16px rgba(0,0,0,.4)";
      document.body.appendChild(a);
    }, 1500);
  } catch (e) {}
})();
