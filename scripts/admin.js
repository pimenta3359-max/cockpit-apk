// Manutenção do Firebase do Cockpit FS, rodada pelo GitHub Actions (aba Actions → "Firebase: regras e admin").
//   ACAO=regras          publica firebase/database.rules.json (guarda antes uma cópia das regras antigas
//                        em /_backup/rules, que nenhum jogador consegue ler)
//   ACAO=admin UID=...   regras + marca fs/admins/<UID> = true
//   ACAO=remover UID=... tira fs/admins/<UID>
//   ACAO=codigos LISTA="n:hash,..."  grava fs/codes/<hash> = {n} (só a impressão do código, nunca o código)
//   ACAO=falhas CHAVE=<chave pública PEM em base64>  lê fs/diag67 (registro de falhas dos aparelhos) e
//                        imprime só o conteúdo CRIPTOGRAFADO com essa chave (o log do Actions é público)
// Credencial: o mesmo segredo do clima (FIREBASE_DB_SECRET ou FIREBASE_SA). Nada de chave no código.
'use strict';
const fs = require('fs');
const path = require('path');

const DB = process.env.FIREBASE_DB_URL || 'https://cockpit-fs-decc7-default-rtdb.firebaseio.com';
const ACAO = (process.env.ACAO || '').trim();
const UID = (process.env.UID_PILOTO || '').trim();
const LISTA = (process.env.LISTA || '').trim();
const CHAVE = (process.env.CHAVE || '').trim();

let auth = '', headers = {};
async function cred() {
  if (process.env.FIREBASE_DB_SECRET) auth = 'auth=' + encodeURIComponent(process.env.FIREBASE_DB_SECRET.trim());
  else if (process.env.FIREBASE_SA) {
    // mesma troca de token do clima
    const { saToken } = require('./sa-token');
    headers.Authorization = 'Bearer ' + await saToken(JSON.parse(process.env.FIREBASE_SA));
  } else throw new Error('sem credencial do Firebase (segredo FIREBASE_DB_SECRET)');
}
const u = (p) => DB + '/' + p + '.json' + (auth ? '?' + auth : '');
async function call(method, p, body, raw) {
  const r = await fetch(u(p), { method, headers: { ...headers, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : (raw ? body : JSON.stringify(body)) });
  const t = await r.text();
  if (!r.ok) throw new Error(method + ' ' + p + ': HTTP ' + r.status + ' ' + t.slice(0, 200));
  return t;
}

async function regras() {
  const novo = fs.readFileSync(path.join(__dirname, '..', 'firebase', 'database.rules.json'), 'utf8');
  JSON.parse(novo); // aborta se o arquivo estiver quebrado
  const velho = await call('GET', '.settings/rules');
  if (velho.replace(/\s/g, '') === novo.replace(/\s/g, '')) { console.log('Regras já estão atualizadas.'); return; }
  await call('POST', '_backup/rules', { at: { '.sv': 'timestamp' }, rules: velho });
  console.log('Cópia das regras antigas guardada em /_backup/rules.');
  await call('PUT', '.settings/rules', novo, true);
  const conf = await call('GET', '.settings/rules');
  if (conf.replace(/\s/g, '') !== novo.replace(/\s/g, '')) throw new Error('as regras publicadas não conferem');
  console.log('Regras novas publicadas e conferidas.');
}

(async () => {
  if (UID) console.log('::add-mask::' + UID);
  if (!['regras', 'admin', 'remover', 'codigos', 'falhas'].includes(ACAO)) throw new Error('ação desconhecida: ' + ACAO);
  if ((ACAO === 'admin' || ACAO === 'remover') && !/^[A-Za-z0-9]{20,64}$/.test(UID))
    throw new Error('ID de piloto inválido. Copie em Minha conta → "Seu ID de piloto" (não é o e-mail).');
  await cred();
  if (ACAO === 'regras' || ACAO === 'admin') await regras();
  if (ACAO === 'admin') {
    const perfil = JSON.parse(await call('GET', 'fs/pilots/' + UID + '/name'));
    console.log(perfil ? 'Piloto encontrado: ' + perfil : 'Aviso: esse ID ainda não tem diário salvo (tudo bem se a conta é nova).');
    await call('PUT', 'fs/admins/' + UID, true);
    if (JSON.parse(await call('GET', 'fs/admins/' + UID)) !== true) throw new Error('não conferiu');
    console.log('Pronto: esse piloto agora é admin. Feche e abra o app.');
  }
  if (ACAO === 'remover') { await call('DELETE', 'fs/admins/' + UID); console.log('Admin removido.'); }
  if (ACAO === 'codigos') {
    const itens = LISTA.split(',').map((x) => x.trim().split(':')).filter((x) => x.length === 2);
    const novo = {};
    for (const [n, h] of itens) {
      if (!/^\d{1,4}$/.test(n) || !/^[0-9a-f]{64}$/.test(h)) throw new Error('lista de códigos inválida');
      novo[h] = { n: +n };
    }
    if (!Object.keys(novo).length) throw new Error('lista vazia');
    await regras();
    await call('PATCH', 'fs/codes', novo);
    const total = Object.keys(JSON.parse(await call('GET', 'fs/codes')) || {}).length;
    console.log(Object.keys(novo).length + ' códigos gravados (total no banco: ' + total + ').');
  }
  if (ACAO === 'falhas') {
    // Nada legível vai para o log: AES-256-GCM com chave aleatória, e essa chave cifrada com RSA-OAEP.
    const crypto = require('crypto');
    const pub = crypto.createPublicKey(Buffer.from(CHAVE, 'base64').toString('utf8'));
    const dados = Buffer.from(await call('GET', 'fs/diag67'), 'utf8');
    const k = crypto.randomBytes(32), iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv('aes-256-gcm', k, iv);
    const d = Buffer.concat([c.update(dados), c.final()]);
    const pacote = Buffer.from(JSON.stringify({
      k: crypto.publicEncrypt({ key: pub, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, k).toString('base64'),
      iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), d: d.toString('base64') })).toString('base64');
    console.log('Registro de falhas lido e criptografado (' + pacote.length + ' caracteres):');
    for (let i = 0; i < pacote.length; i += 4000) console.log('CIFRA ' + pacote.slice(i, i + 4000));
    console.log('FIM');
  }
})().catch((e) => { console.log('::error::' + e.message); process.exit(1); });
