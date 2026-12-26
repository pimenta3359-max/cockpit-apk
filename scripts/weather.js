// Clima ao vivo do Cockpit FS: baixa os METARs dos aeroportos do jogo e grava em
// fs/weather/live no Firebase (o APK e a versão web leem dali).
// Credencial (segredo do GitHub, nunca no código): FIREBASE_DB_SECRET (segredo do banco)
// ou FIREBASE_SA (JSON da conta de serviço). Sem credencial: só mostra o que gravaria.
'use strict';

const DB = process.env.FIREBASE_DB_URL || 'https://cockpit-fs-decc7-default-rtdb.firebaseio.com';
const PATH = 'fs/weather/live';
const IDS = ('EDDF EDFE EGLF EGLL FACT FALA FAOR FHAW GOBD HECA HKJK HKNW KJFK KLAX KMIA KOPF KTEB KVNY ' +
  'LFPB LFPG LIRA LIRF LPPT OMDB OMDW RJAA RJTT RKSI RKSS SADF SAEZ SBAR SBBE SBBR SBBV SBCF ' +
  'SBCG SBCT SBCY SBEG SBFL SBFZ SBGL SBGO SBGP SBGR SBJP SBKP SBMO SBMQ SBMT SBNF SBPA SBPJ ' +
  'SBPV SBRB SBRF SBRJ SBSG SBSJ SBSL SBSP SBSV SBTE SBVT SCEL SCRM SUMU VHHH VMMC VRMM WADD WIII ' +
  'WSSL WSSS').split(' ');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function metars() {
  const url = 'https://aviationweather.gov/api/data/metar?format=raw&ids=' + IDS.join(',');
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'cockpit-fs-weather' }, signal: AbortSignal.timeout(40000) });
      const txt = r.ok ? await r.text() : '';
      const out = {};
      for (let line of txt.split('\n')) {
        line = line.trim().replace(/^(METAR|SPECI)\s+/, '');
        const m = /^([A-Z]{4})\s/.exec(line);
        if (m && IDS.includes(m[1]) && !out[m[1]]) out[m[1]] = line.slice(0, 220);
      }
      if (Object.keys(out).length) return out;
    } catch (e) { console.log('tentativa ' + (i + 1) + ' falhou: ' + e.message); }
    await sleep(30000);
  }
  return null;
}

const { saToken } = require('./sa-token');

(async () => {
  const m = await metars();
  if (!m) { console.log('METARs indisponíveis agora; nada gravado.'); return; }
  const doc = { t: new Date().toISOString().slice(0, 16) + 'Z', src: 'aviationweather.gov', metars: m };
  console.log(Object.keys(m).length + ' de ' + IDS.length + ' aeroportos com METAR: ' + Object.keys(m).join(' '));

  let url = DB + '/' + PATH + '.json', headers = { 'Content-Type': 'application/json' };
  if (process.env.FIREBASE_DB_SECRET) url += '?auth=' + encodeURIComponent(process.env.FIREBASE_DB_SECRET.trim());
  else if (process.env.FIREBASE_SA) headers.Authorization = 'Bearer ' + await saToken(JSON.parse(process.env.FIREBASE_SA));
  else { console.log('::warning::Sem credencial do Firebase (segredo FIREBASE_DB_SECRET ou FIREBASE_SA). Nada gravado.'); return; }

  const r = await fetch(url, { method: 'PUT', headers, body: JSON.stringify(doc) });
  if (!r.ok) { console.log('::error::Firebase recusou a gravação: HTTP ' + r.status); process.exit(1); }
  console.log('Gravado em ' + PATH + ' às ' + doc.t);
})().catch((e) => { console.log('::error::' + e.message); process.exit(1); });
