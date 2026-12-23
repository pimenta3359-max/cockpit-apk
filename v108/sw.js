/* Cockpit FS — service worker mínimo, só para o Chrome permitir instalar como app.
 * Não guarda nada em cache: tudo vem da rede, como antes. Só as páginas passam por aqui;
 * os outros arquivos vão direto para a rede (rota estática), sem custo para o jogo. */
self.addEventListener('install', function (e) {
  try { if (e.addRoutes) e.addRoutes([{ condition: { not: { requestMode: 'navigate' } }, source: 'network' }]); } catch (x) {}
  self.skipWaiting();
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#0D1D2D;color:#e8eef4;font:16px system-ui;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center">Sem internet.<br>O Cockpit FS precisa de conexão para voar.</body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }));
});
