// Limpeza do multiplayer do Cockpit FS (roda junto com o clima, a cada 30 min):
// apaga voos sem ninguém dentro há mais de 35 minutos (lista, chave e dados secretos do voo)
// e restos do sistema antigo de Voo 1 / Voo 2.
'use strict';
const DB = process.env.FIREBASE_DB_URL || 'https://cockpit-fs-decc7-default-rtdb.firebaseio.com';
const STALE = 35 * 60000;
let auth = '';
const headers = {};
const u = (p, q) => DB + '/' + p + '.json?' + [auth, q].filter(Boolean).join('&');
async function call(method, p, q) {
  const r = await fetch(u(p, q), { method, headers });
  const t = await r.text();
  if (!r.ok) throw new Error(method + ' ' + p + ': HTTP ' + r.status);
  return JSON.parse(t || 'null');
}
(async () => {
  if (process.env.FIREBASE_DB_SECRET) auth = 'auth=' + encodeURIComponent(process.env.FIREBASE_DB_SECRET.trim());
  else if (process.env.FIREBASE_SA) headers.Authorization = 'Bearer ' + await require('./sa-token').saToken(JSON.parse(process.env.FIREBASE_SA));
  else { console.log('Sem credencial; nada limpo.'); return; }
  const now = Date.now();
  const flights = (await call('GET', 'fs/flights')) || {};
  const fkeys = (await call('GET', 'fs/fkeys')) || {};
  let n = 0;
  for (const id of Object.keys(flights)) {
    const f = flights[id] || {};
    if (f.seen > now - STALE) continue;
    if (fkeys[id]) await call('DELETE', 'fs/fd/' + fkeys[id]);
    await call('DELETE', 'fs/fkeys/' + id);
    await call('DELETE', 'fs/flights/' + id);
    n++;
  }
  // chaves sem voo (voo apagado pelo app) e dados sem chave conhecida há mais de 35 min
  const vivos = new Set(Object.keys(flights).filter((id) => (flights[id] || {}).seen > now - STALE).map((id) => fkeys[id]));
  for (const id of Object.keys(fkeys)) if (!flights[id] || !((flights[id] || {}).seen > now - STALE)) await call('DELETE', 'fs/fkeys/' + id).catch(() => {});
  const fd = (await call('GET', 'fs/fd', 'shallow=true')) || {};
  for (const k of Object.keys(fd)) {
    if (vivos.has(k)) continue;
    const m = await call('GET', 'fs/fd/' + k + '/meta').catch(() => null);
    if (!m || !(m.at > now - STALE)) { await call('DELETE', 'fs/fd/' + k); n++; }
  }
  // sistema antigo (Voo 1 / Voo 2 fixos)
  for (const p of ['fs/cockpit', 'fs/pres51', 'fs/_rooms/lobby~voo-1', 'fs/_rooms/lobby~voo-2']) await call('DELETE', p).catch(() => {});
  console.log('Limpeza: ' + n + ' voo(s) vazio(s) apagado(s).');
})().catch((e) => { console.log('::warning::limpeza: ' + e.message); });
