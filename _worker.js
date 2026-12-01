// _worker.js — Cloudflare Pages (arquivo solto na RAIZ, ao lado do index.html; sem pasta).
// 1) Serve /.well-known/assetlinks.json a partir do assetlinks.json da raiz.
// 2) Põe o abrir-app.js no <head> (direct link: abre o app nos links ?de=app).
// 3) Acrescenta o reels-loader.js ao HTML (Reels).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/.well-known/assetlinks.json") {
      const r = await env.ASSETS.fetch(new Request(new URL("/assetlinks.json", url), request));
      return new Response(r.body, {
        status: r.status,
        headers: { "content-type": "application/json", "cache-control": "public, max-age=300" }
      });
    }

    const resp = await env.ASSETS.fetch(request);
    const tipo = resp.headers.get("content-type") || "";
    if (!tipo.includes("text/html")) return resp;
    if (/reels\.html|criador|admin/i.test(url.pathname)) return resp;
    return new HTMLRewriter()
      .on("head", { element(el) { el.prepend('<script src="/abrir-app.js"></script>', { html: true }); } })
      .on("body", { element(el) { el.append('<script src="/reels-loader.js"></script>', { html: true }); } })
      .transform(resp);
  }
};
