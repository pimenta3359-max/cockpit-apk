/* Cockpit FS — tela de início, conta do piloto e diário de bordo (só APK / versão web).
 * Não altera o jogo: lê o estado do voo pelo gancho somente-leitura window.__fsHook.
 * O diário fica no aparelho (localStorage) e, com Firebase, em fs/pilots/<uid>/log.
 */
(function () {
  'use strict';
  if (window.__fsHome) return;
  window.__fsHome = true;
  /* número da versão publicada, mostrado ao lado do nome na tela de início */
  var FS_VER = 'V157';

  /* V101 — gesto de voltar do Android (deslizar da borda da tela para dentro, que acontece sem querer
   * ao dirigir e andar): o app não sai mais do jogo. Aqui só fica anotado na caixa-preta e aparece uma dica. */
  var backT = 0;
  window.__fsBack = function () {
    try { if (typeof window.ev98 === 'function') window.ev98('back'); } catch (e) {}
    var now = Date.now(); if (now - backT < 8000) return; backT = now;
    try { if (typeof window.toast === 'function') window.toast('fsback', 'Voltar', ' · O gesto de voltar não fecha o jogo. Para sair, use o menu ☰ › Início.', '#2fd4ff'); } catch (e) {}
  };

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} },
    raw: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  };
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hm(sec) { sec = Math.max(0, Math.round(sec || 0)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h + ':' + String(m).padStart(2, '0'); }
  function nick() { return LS.raw('fs.nick', '') || 'Piloto'; }

  /* ---------- conta (Firebase Auth) ---------- */
  var FA = window.FS_AUTH || null;
  // Recarga automática do próprio jogo (troca de avião, memória de vídeo): ele volta sozinho para o voo,
  // então a tela de início não deve aparecer por cima. Lido aqui, antes do jogo apagar a marca.
  var RELOADED = false;
  try { var rw = JSON.parse(sessionStorage.getItem('fs.rl51w') || 'null'); RELOADED = !!(rw && typeof rw.t === 'number' && Date.now() - rw.t < 30000); } catch (e) {}
  // acabou de escolher o voo (a escolha recarrega a página): vai direto para o jogo
  try { var goT = +sessionStorage.getItem('fs.go') || 0; sessionStorage.removeItem('fs.go'); if (Date.now() - goT < 60000) RELOADED = true; } catch (e) {}
  window.__fsDireto = RELOADED ? 1 : 0; window.__fsVer = FS_VER;
  var me = null; // usuário Firebase atual
  var MODE = null; // {member, anon, ban, admin, uid} vindo do adaptador
  function uid() { return me ? me.uid : 'local'; }
  function isEmail() { return !!(me && !me.isAnonymous && me.email); }
  function logKey(u) { return 'fs.log.' + (u || uid()); }
  function pilotRef(u) { return FA.rtdb.ref(FA.root + 'pilots/' + (u || uid())); }

  var ERR = {
    'auth/operation-not-allowed': 'O login por e-mail ainda não foi ativado no Firebase (Authentication → Sign-in method → E-mail/senha).',
    'auth/email-already-in-use': 'Este e-mail já tem conta. Use “Entrar”.',
    'auth/credential-already-in-use': 'Este e-mail já tem conta. Use “Entrar”.',
    'auth/invalid-email': 'E-mail inválido.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/wrong-password': 'E-mail ou senha incorretos.',
    'auth/user-not-found': 'E-mail ou senha incorretos.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/invalid-login-credentials': 'E-mail ou senha incorretos.',
    'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
    'auth/network-request-failed': 'Sem conexão com a internet.'
  };
  function errMsg(e) { return ERR[e && e.code] || ('Não deu certo (' + ((e && (e.code || e.message)) || 'erro') + ').'); }

  /* ---------- diário de bordo ---------- */
  /* voos gravados antes da V143 somavam a velocidade acelerada: cada um vale no máximo o tempo que passou no relógio */
  function justo(list) {
    var L = list.slice().sort(function (a, b) { return a.t0 - b.t0; });
    return L.map(function (e, i) {
      var r = e.rep, n = L[i + 1], m = ((n ? n.t0 : Date.now()) - e.t0) / 1000, s = function (a, b) { return a && b && b > a ? (b - a) / 1000 : Infinity; };
      if (n && m < 60) m = Infinity;
      var blk = Math.min(e.blk || 0, m, r ? s(e.t0, r.inn) : Infinity), air = Math.min(e.air || 0, blk, r ? s(r.off, r.on || r.inn) : Infinity);
      if (blk >= (e.blk || 0) - 5 && air >= (e.air || 0) - 5) return e;
      var o = Object.assign({}, e, { air: Math.round(air), blk: Math.round(blk) });
      if (r) o.rep = Object.assign({}, r, { sT: Math.round(Math.min(r.sT || 0, s(r.out, r.off))), sE: Math.round(Math.min(r.sE || 0, s(r.off, r.on))), sI: Math.round(Math.min(r.sI || 0, s(r.on, r.inn))) });
      return o;
    }).reverse();
  }
  function localLog(u) { return justo(LS.get(logKey(u), [])); }
  function saveLocal(list, u) { list.sort(function (a, b) { return b.t0 - a.t0; }); LS.set(logKey(u), list.slice(0, 1000)); }
  function upload(e, u) {
    if (!FA || !me || me.isAnonymous) return Promise.resolve(false);
    return pilotRef(u).child('log/' + e.id).set(e).then(function () { return true; }, function () { return false; });
  }
  function syncAll() {
    if (!FA || !me || me.isAnonymous) return Promise.resolve(localLog());
    var u = uid(), loc = localLog(u);
    return pilotRef(u).child('log').limitToLast(1000).once('value').then(function (s) {
      var remote = s.val() || {}, byId = {};
      Object.keys(remote).forEach(function (k) { byId[k] = remote[k]; });
      loc.forEach(function (e) { if (!byId[e.id]) { byId[e.id] = e; upload(e, u); } });
      var all = Object.keys(byId).map(function (k) { return byId[k]; });
      saveLocal(all, u);
      pilotRef(u).child('name').set(nick()).catch(function () {});
      return localLog(u);
    }, function () { return loc; });
  }
  function addEntry(e) {
    var list = localLog(); list.push(e); saveLocal(list); upload(e);
  }
  function totals(list) {
    var t = { air: 0, blk: 0, ldg: 0, n: 0, ac: {} };
    list.forEach(function (e) {
      if (e.role === 'P') return; // passageiro não soma horas de voo
      t.air += e.air || 0; t.blk += e.blk || 0; t.ldg += e.ldg || 0; t.n++;
      t.ac[e.ac] = (t.ac[e.ac] || 0) + (e.air || 0);
    });
    return t;
  }

  /* ---------- gravador automático ---------- */
  var ROLE = { L: 'Piloto', R: 'Copiloto', J: 'Navegador', P: 'Passageiro' };
  var CUR = 'fs.log.cur';
  var cur = LS.get(CUR, null), last = null, quietSince = 0;
  function nearApt(st) { try { return (typeof mpNearApt === 'function' && mpNearApt(st.lat, st.lon)) || null; } catch (e) { return null; } }
  var AC_NOME = { g550: 'G550', g650: 'G650', m2000: 'Mirage 2000D', aw139: 'AW139', g7500: 'Global 7500', p100: 'Phenom 100', p500: 'Praetor 500' };
  function acNome(a) { return AC_NOME.hasOwnProperty(a) ? AC_NOME[a] : 'G550'; }
  function acType(f) { return acNome(LS.raw('fs.act.' + f, 'g550')); }
  function km(a, b) { var r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; }
  function finish(st, why) {
    if (!cur) return;
    var c = cur; cur = null; LS.del(CUR);
    if (c.air < 60) return; // menos de 1 min no ar não entra no diário
    var e = {
      id: 'f' + c.t0.toString(36) + Math.random().toString(36).slice(2, 6), t0: c.t0, ac: c.ac, role: c.role, flt: c.flt,
      dep: c.dep || '—', arr: (st && st.gnd ? nearApt(st) : null) || c.arr || '—',
      air: Math.round(c.air), blk: Math.round(c.blk), ldg: c.ldg, st: why || 'ok'
    };
    if (c.r) { var rp = repFinal(c, st, e); if (rp) e.rep = rp; }
    addEntry(e);
    if (e.rep && why === 'ok' && c.role !== 'P') showReport(e);
  }
  if (cur) finish(null, 'interrompido'); // o app fechou no meio do voo da última vez

  /* ---------- relatório de voo ---------- */
  function fuel(st) { return (st.fL || 0) + (st.fR || 0); }
  function angDiff(a, b) { var d = ((a - b) % 360 + 540) % 360 - 180; return d; }
  function toXY(lat0, lon0, lat, lon) { var r = Math.PI / 180; return [(lon - lon0) * r * Math.cos(lat0 * r) * 6371000, (lat - lat0) * r * 6371000]; } // metros
  function rwyAt(H, lat, lon, hdg) {
    var R = H.rwys && H.rwys(); if (!R) return null;
    var best = null;
    Object.keys(R).forEach(function (a) {
      (R[a] || []).forEach(function (w) {
        if (!w || !w.thr || !w.far) return;
        if (Math.abs(angDiff(w.hdg, hdg)) > 40) return;
        var p = toXY(w.thr.lat, w.thr.lon, lat, lon), q = toXY(w.thr.lat, w.thr.lon, w.far.lat, w.far.lon);
        var L = Math.hypot(q[0], q[1]) || 1, ux = q[0] / L, uy = q[1] / L;
        var along = p[0] * ux + p[1] * uy, xt = Math.abs(p[0] * uy - p[1] * ux);
        if (along < -9000 || along > L + 600 || xt > 250) return;
        if (!best || xt < best.xt) best = { w: w, xt: xt };
      });
    });
    return best && best.w;
  }
  function repStart(H, st, cfg, now) {
    return { d: now, gw: Math.round(H.gw ? H.gw() || 0 : 0), pax: st.pax || 0, cgo: Math.round(st.cgo || 0), f0: fuel(st), ph: 0, s: [0, 0, 0], buf: [] };
  }
  function repTick(c, H, st, cfg, last, now, ds) {
    var r = c.r, f = fuel(st);
    if (!r.out && st.gnd && (st.ias || 0) > 3) { r.out = now; r.fOut = f; }
    if (r.out || !st.gnd) r.s[r.ph] += ds;
    if (st.gnd && (st.ias || 0) > 50 && r.ph === 0) r.roll = { lat: st.lat, lon: st.lon, hdg: st.hdg };
    if (!st.gnd) {
      // amostras dos últimos minutos para medir a aproximação final depois do pouso
      if (!r.bt || now - r.bt > 700) { r.bt = now; r.buf.push([st.lat, st.lon, st.alt || 0, Math.round(st.ias || 0), Math.round(st.vs || 0)]); if (r.buf.length > 400) r.buf.shift(); }
      r.lastVs = st.vs;
    }
    if (last && last.gnd && !st.gnd) { // decolagem (num toque e arremetida, vale a primeira)
      if (!r.off) {
        r.off = now; r.fOff = f;
        r.to = { ias: Math.round(st.ias || 0), n1: Math.round(((st.n1L || 0) + (st.n1R || 0)) / 2 * 10) / 10, fl: cfg.flaps, pt: Math.round((H.pitch ? H.pitch() || 0 : 0) * 10) / 10 };
        var w0 = r.roll ? rwyAt(H, r.roll.lat, r.roll.lon, r.roll.hdg) : rwyAt(H, st.lat, st.lon, st.hdg);
        r.dRw = w0 ? w0.id : null;
      }
      r.ph = 1; r.on = null;
    }
    if (last && !last.gnd && st.gnd && c.wasAir) { // pouso (vale o último)
      r.on = now; r.fOn = f; r.ph = 2;
      var vs = typeof st.tdv === 'number' && st.tdv < 0 ? st.tdv : (r.lastVs || 0);
      r.ld = { ias: Math.round(st.ias || 0), vs: Math.round(vs), fl: cfg.flaps, pt: Math.round((H.pitch ? H.pitch() || 0 : 0) * 10) / 10 };
      var w = rwyAt(H, st.lat, st.lon, st.hdg);
      r.aRw = w ? w.id : null;
      r.ap = w ? approach(r.buf, w, st.alt || 0) : null;
    }
  }
  // aproximação final: a amostra mais perto de 1,5 NM antes da cabeceira (≈ 500 ft numa rampa de 3°)
  function approach(buf, w, elev) {
    var q = toXY(w.thr.lat, w.thr.lon, w.far.lat, w.far.lon), L = Math.hypot(q[0], q[1]) || 1, ux = q[0] / L, uy = q[1] / L, best = null;
    buf.forEach(function (b) {
      var p = toXY(w.thr.lat, w.thr.lon, b[0], b[1]), along = -(p[0] * ux + p[1] * uy);
      if (along < 900 || along > 9000) return;
      var d = Math.abs(along - 2778);
      if (!best || d < best.d) best = { d: d, b: b, along: along, xt: p[0] * uy - p[1] * ux };
    });
    if (!best || best.d > 1500) return null;
    var b = best.b, gpi = best.along + 305, hgt = (b[2] - elev); // m até o ponto de toque; ft acima da pista
    return { ias: b[3], vs: b[4], gs: Math.round((Math.atan2(hgt * 0.3048, gpi) * 180 / Math.PI - 3) * 10) / 10, loc: Math.round(Math.atan2(best.xt, best.along + 2000) * 180 / Math.PI * 10) / 10 };
  }
  function repFinal(c, st, e) {
    var r = c.r; if (!r || !r.off) return null;
    var fIn = st ? fuel(st) : (r.fOn || r.f0);
    return {
      d: r.d, pil: nick(), gw: r.gw, pax: r.pax, cgo: r.cgo, dRw: r.dRw || '', aRw: r.aRw || '',
      out: r.out || 0, off: r.off || 0, on: r.on || 0, inn: Date.now(),
      sT: Math.round(r.s[0]), sE: Math.round(r.s[1]), sI: Math.round(r.s[2]),
      f0: Math.round(r.f0), fOff: Math.round(r.fOff || 0), fOn: Math.round(r.fOn || 0), fIn: Math.round(fIn),
      to: r.to || null, ap: r.ap || null, ld: r.ld || null
    };
  }
  function showReport(e) {
    var r = e.rep; if (!r) return;
    var old = document.getElementById('fsrep'); if (old) old.remove();
    var z = function (t) { return t ? new Date(t).toISOString().slice(11, 16).replace(':', '') + 'Z' : '—'; };
    var lb = function (v) { return v || v === 0 ? Math.round(v).toLocaleString('pt-BR') + ' lb <small>' + Math.round(v * 0.4536).toLocaleString('pt-BR') + ' kg</small>' : '—'; };
    var dur = function (sec) { sec = Math.round(sec || 0); var h = Math.floor(sec / 3600), m = Math.round(sec % 3600 / 60); return h ? h + 'h' + String(m).padStart(2, '0') + 'm' : m + 'm'; };
    var n = function (v, u, dec) { return v || v === 0 ? (dec ? (+v).toFixed(dec).replace('.', ',') : Math.round(v)) + (u || '') : '—'; };
    var sg = function (v, u) { return v || v === 0 ? (v > 0 ? '+' : '') + String(v).replace('.', ',') + u : '—'; };
    var fl = function (v) { return v || v === 0 ? (v ? v + '°' : 'UP') : '—'; };
    var grp = function (items) { return '<div class="fr-g">' + items.map(function (x) { return '<div><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div>'; };
    var used = r.f0 - r.fIn, t = r.to || {}, a = r.ap || {}, l = r.ld || {};
    var d = document.createElement('div'); d.id = 'fsrep'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Relatório de voo');
    d.innerHTML = '<div class="fr-box"><div class="fr-hd">RELATÓRIO DE VOO</div><div class="fr-bd">' +
      '<div class="fr-sub">Diário técnico e de viagem da aeronave</div>' +
      '<div class="fr-tags"><span><b>Data</b>' + new Date(r.d).toLocaleDateString('pt-BR') + '</span><span><b>Piloto</b>' + esc(r.pil) + ' · ' + esc(ROLE[e.role] || '') + '</span><span><b>Aeronave</b>' + (/^G\d/.test(e.ac || '') ? 'Gulfstream ' : '') + esc(e.ac) + '</span></div>' +
      '<p class="fr-line">Voo: <b>' + esc(e.dep) + ' → ' + esc(e.arr) + '</b> · Pista de decolagem: <b>' + esc(r.dRw || '—') + '</b> · Pista de pouso: <b>' + esc(r.aRw || '—') + '</b></p>' +
      '<p class="fr-line">Passageiros: <b>' + r.pax + '</b> · Carga: <b>' + lb(r.cgo) + '</b> · Peso bruto na saída: <b>' + lb(r.gw) + '</b></p>' +
      '<div class="fr-sec">Resumo do voo</div><div class="fr-cols">' +
      grp([['Saída do calço', z(r.out)], ['Decolagem', z(r.off)], ['Pouso', z(r.on)], ['Corte dos motores', z(r.inn)], ['Pousos', e.ldg || 0]]) +
      grp([['Táxi de saída', dur(r.sT)], ['Em rota', dur(r.sE)], ['Táxi de chegada', dur(r.sI)], ['Calço a calço', dur(e.blk)], ['Tempo de voo', dur(e.air)]]) +
      grp([['Combustível inicial', lb(r.f0)], ['Usado no táxi de saída', lb(r.f0 - r.fOff)], ['Usado em rota', lb(r.fOff - r.fOn)], ['Usado no táxi de chegada', lb(r.fOn - r.fIn)], ['Restante', lb(r.fIn)], ['Total usado', lb(used)]]) +
      '</div>' +
      '<div class="fr-sec">Parâmetros do voo</div><div class="fr-cols">' +
      grp([['<i>Decolagem</i>', ''], ['Velocidade', n(t.ias, ' kt')], ['N1', n(t.n1, '%', 1)], ['Flaps', fl(t.fl)], ['Ângulo do nariz', n(t.pt, '°', 1)]]) +
      grp([['<i>Aproximação final</i>', ''], ['Velocidade', n(a.ias, ' kt')], ['V/S', n(a.vs, ' ft/min')], ['Desvio da rampa (G/S)', sg(a.gs, '°')], ['Desvio do localizador (LOC)', sg(a.loc, '°')]]) +
      grp([['<i>Pouso</i>', ''], ['Velocidade', n(l.ias, ' kt')], ['V/S no toque', n(l.vs, ' ft/min')], ['Flaps', fl(l.fl)], ['Ângulo do nariz', n(l.pt, '°', 1)]]) +
      '</div><p class="fr-note">Aproximação final medida a 1,5 NM da cabeceira (cerca de 500 ft numa rampa de 3°). Horários em UTC; tempos de voo na velocidade da simulação.</p></div>' +
      '<div class="fr-ft"><button data-r="leave">Sair do voo</button><button data-r="ok">Continuar</button></div></div>';
    d.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-r]'); if (!b) return;
      d.remove();
      if (b.getAttribute('data-r') === 'leave') { if (FA && FA.flight) FA.setFlight(null); else showHome(); }
    });
    document.body.appendChild(d);
  }
  window.__fsReport = showReport;

  function recording() {
    var H = window.__fsHook;
    if (!H || homeOpen || document.getElementById('mpl')) return null;
    var seat = H.seat(); if (!ROLE[seat] || (H.seatSet && !H.seatSet())) return null;
    return H;
  }
  var lsT = 0;
  function tick() {
    var now = Date.now(), H = recording();
    if (!H) { last = null; return; }
    var st = H.st(), cfg = H.cfg() || {}, f = H.flt();
    if (!st || typeof st.lat !== 'number') return;
    var p = { lat: st.lat, lon: st.lon, gnd: !!st.gnd, t: now };
    var rate = +cfg.rate || 1, dt = last ? Math.min(5, (now - last.t) / 1000) : 0;
    // salto de posição = cenário carregado / mapa: fecha o voo anterior
    if (last && km(last, p) > 20 + (st.ias || 0) * 0.000514 * dt * rate * 1.5) finish(last.st, 'interrompido');
    var eng = (st.n1L || 0) > 15 || (st.n1R || 0) > 15, moving = (st.ias || 0) > 3;
    if (!cur && (!st.gnd || eng || moving)) {
      cur = { t0: now, ac: acType(f), role: H.seat(), flt: f, dep: st.gnd ? nearApt(st) : 'em voo', arr: null, air: 0, blk: 0, ldg: 0, wasAir: !st.gnd };
      cur.r = repStart(H, st, cfg, now);
    }
    if (cur && cur.r) repTick(cur, H, st, cfg, last, now, dt);
    if (cur) {
      cur.blk += dt;
      if (!st.gnd) { cur.air += dt; cur.wasAir = true; }
      if (last && !last.gnd && st.gnd && cur.wasAir) { cur.ldg++; cur.arr = nearApt(st); }
      // calço: no chão, parado e motores cortados (ou freio de estacionamento) por 20 s depois de ter voado
      // motores cortados depois do pouso: fecha o voo na hora e mostra o relatório
      if (cur && st.gnd && cur.wasAir && cur.ldg && !moving && (st.n1L || 0) < 5 && (st.n1R || 0) < 5) { finish(st, 'ok'); quietSince = 0; }
      else if (st.gnd && cur.wasAir && !moving && (!eng || cfg.pbrake)) {
        if (!quietSince) quietSince = now;
        if (now - quietSince > 20000) { finish(st, 'ok'); quietSince = 0; }
      } else quietSince = 0;
      if (cur && now - lsT > 2000) { LS.set(CUR, cur); lsT = now; }
    }
    last = p; last.st = st;
  }
  setInterval(tick, 250);
  window.addEventListener('pagehide', function () { if (cur) LS.set(CUR, cur); });

  /* ---------- interface ---------- */
  var homeOpen = true, root = null;
  var CSS = '' +
    /* só horizontal no celular (no app o Android já trava deitado; no navegador do celular pede para girar) */
    '#fsrot{display:none}@media (orientation:portrait) and (pointer:coarse) and (max-width:900px){html.fs-web #fsrot{display:flex;position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483600;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:#070b11;color:#e8eef4;font:600 16px/1.4 system-ui,sans-serif;text-align:center;padding:24px}}' +
    '#fsrot i{font-style:normal;font-size:46px;display:inline-block;animation:fsrotk 1.8s ease-in-out infinite}@keyframes fsrotk{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}' +
    '#fsh{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483000;display:flex;flex-direction:column;color:#e8eef4;font:15px/1.4 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
    'background:radial-gradient(120% 90% at 80% 0%,#1d3550 0%,#0c1622 55%,#070b11 100%);overflow:auto;-webkit-tap-highlight-color:transparent}' +
    '#fsh *{box-sizing:border-box}#fsh button{font:inherit;color:inherit;cursor:pointer}' +
    '#fsh .fh-top{display:flex;align-items:center;gap:12px;padding:max(14px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) 8px max(18px,env(safe-area-inset-left))}' +
    '#fsh .fh-brand{font-weight:800;font-size:22px;letter-spacing:.3px}#fsh .fh-brand b{color:#d8b878}#fsh .fh-ver{font-weight:600;font-size:13px;letter-spacing:.5px;color:#9aa4b2;margin-left:4px;vertical-align:middle}' +
    '#fsh .fh-acct{margin-left:auto;display:flex;align-items:center;gap:10px;background:#ffffff0d;border:1px solid #ffffff1f;border-radius:999px;padding:6px 8px 6px 6px}' +
    '#fsh .fh-av{width:30px;height:30px;border-radius:50%;background:#d8b878;color:#06121c;font-weight:800;display:grid;place-items:center}' +
    '#fsh .fh-acct small{display:block;opacity:.65;font-size:11px}' +
    '#fsh .fh-main{flex:1;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;padding:8px max(18px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));align-items:stretch}' +
    '@media (max-width:640px){#fsh .fh-main{grid-template-columns:1fr}}' +
    '#fsh .fh-hero{position:relative;isolation:isolate;border-radius:18px;overflow:hidden;min-height:180px;background:#0d1d2d;border:1px solid #c9a96e33;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px 18px 18px;text-align:center}' +
    '#fsh .fh-emb{width:min(78%,420px);max-height:40vh;object-fit:contain;display:block;-webkit-mask-image:radial-gradient(closest-side,#000 82%,transparent);mask-image:radial-gradient(closest-side,#000 82%,transparent);mask-size:100% 100%}' +
    '@media (max-height:480px){#fsh .fh-emb{max-height:30vh}#fsh .fh-name{margin:2px 0 8px}#fsh .fh-hero{padding:8px 14px 12px}}' +
    '#fsh .fh-name{font-weight:300;letter-spacing:.32em;font-size:clamp(16px,3.2vw,26px);color:#e9dcc0;margin:6px 0 14px}#fsh .fh-name b{font-weight:700;color:#d8b878}' +
    '#fsh .fh-fly{align-self:center !important;background:linear-gradient(180deg,#e2c487,#c49a52) !important;color:#1a1408 !important;box-shadow:0 8px 28px #c49a5255 !important}' +
    '#fsh .fh-fly{position:relative;align-self:flex-start;background:#5cc8ff;color:#04121d;border:0;border-radius:14px;padding:14px 34px;font-weight:800;font-size:19px;box-shadow:0 8px 28px #5cc8ff55}' +
    '#fsh .fh-fly:active{transform:scale(.97)}' +
    '#fsh .fh-crews{position:relative;margin-top:10px;background:#0b1622b3;color:#e2c487;border:1px solid #c9a96e88;border-radius:12px;padding:9px 18px;font-weight:700;font-size:14.5px}#fsh .fh-crews:active{transform:scale(.97)}' +
    '#fsh .fh-live{color:#6fe39a;font-weight:700;white-space:nowrap}#fsh .fh-crc{margin:0 0 10px}#fsh .fh-crw .fh-msg:empty{display:none}' +
    '#fsh .fh-side{display:flex;flex-direction:column;gap:12px;min-width:0}' +
    '#fsh .fh-card{background:#ffffff0a;border:1px solid #ffffff1a;border-radius:16px;padding:14px}' +
    '#fsh .fh-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}' +
    '#fsh .fh-stat b{display:block;font-size:22px;font-variant-numeric:tabular-nums}#fsh .fh-stat span{font-size:12px;opacity:.65}' +
    '#fsh .fh-row{display:flex;gap:8px;flex-wrap:wrap}' +
    '#fsh .fh-btn{background:#ffffff12;border:1px solid #ffffff26;border-radius:12px;padding:10px 14px}' +
    '#fsh .fh-btn.fh-pri{background:#5cc8ff;color:#04121d;border-color:#5cc8ff;font-weight:700}' +
    '#fsh .fh-muted{opacity:.65;font-size:13px}' +
    '#fsh .fh-pane{position:fixed;top:0;right:0;bottom:0;left:0;z-index:50;background:#070b11;opacity:1;display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}' +
    '#fsh .fh-pane h2{margin:0;font-size:19px}#fsh .fh-pane .fh-hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}#fsh .fh-pane .fh-hd .fh-btn{margin-left:auto}' +
    '#fsh .fh-pane .fh-bd{flex:1;overflow:auto}' +
    '#fsh table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}' +
    '#fsh th,#fsh td{text-align:left;padding:7px 6px;border-bottom:1px solid #ffffff14;white-space:nowrap}#fsh th{opacity:.6;font-weight:600}' +
    '#fsh input{width:100%;background:#0b1520;border:1px solid #ffffff2e;border-radius:10px;padding:11px 12px;color:#e8eef4;font:inherit;margin:4px 0 10px}' +
    '#fsh .fh-cs select{height:46px;line-height:1.3;background:#0b1520;border:1px solid #ffffff2e;border-radius:10px;padding:0 12px;color:#e8eef4;font:inherit;margin:4px 0 10px}#fsh label{font-size:13px;opacity:.8}#fsh form{max-width:420px}' +
    '#fsh .fh-msg{min-height:20px;font-size:13px;color:#ffd27a;margin:4px 0 8px}#fsh .fh-msg.fh-ok{color:#8ee6a6}' +
    '#fsh .fh-tag{display:inline-block;margin-left:6px;font-size:11px;font-weight:700;color:#06121c;background:#d8b878;border-radius:999px;padding:1px 8px;vertical-align:2px}' +
    '#fsh .fh-link{background:none;border:0;color:#d8b878;padding:0;text-decoration:underline}' +
    '#fsh .fh-acs{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;max-width:760px}' +
    '#fsh .fh-ac{text-align:left;background:linear-gradient(160deg,#1d3550,#0c1622);border:1px solid #ffffff26;border-radius:16px;padding:18px}' +
    '#fsh .fh-ac b{display:block;font-size:19px;margin-bottom:4px}#fsh .fh-ac span{opacity:.7;font-size:13px}#fsh .fh-ac.fh-on{border-color:#5cc8ff;box-shadow:0 0 0 2px #5cc8ff55}' +
    '#fsh .fh-flash{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:60;max-width:min(560px,92vw);background:#3a1d1a;border:1px solid #ff8a7a;color:#ffe2dc;border-radius:14px;padding:12px 14px;display:flex;gap:12px;align-items:center}' +
    '#fsnotice{position:fixed;z-index:2147483600;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);max-width:min(620px,94vw);background:#10263a;border:1px solid #5cc8ff;color:#e8eef4;border-radius:14px;padding:10px 12px;display:flex;gap:12px;align-items:center;font:14px/1.35 system-ui,sans-serif;box-shadow:0 8px 30px #0008}' +
    '#fsnotice button{background:#5cc8ff;color:#04121d;border:0;border-radius:10px;padding:7px 12px;font-weight:700}' +
    '#fsrep{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2147483500;background:#000a;display:flex;align-items:center;justify-content:center;padding:max(8px,env(safe-area-inset-top)) 8px max(8px,env(safe-area-inset-bottom));font:13px/1.35 Inter,system-ui,sans-serif;color:#e8eef4}' +
    '#fsrep .fr-box{width:min(980px,100%);max-height:100%;display:flex;flex-direction:column;background:#0b1622;border:1px solid #c9a96e66;border-radius:16px;overflow:hidden;box-shadow:0 20px 60px #000c}' +
    '#fsrep .fr-hd{background:#050b12;color:#d8b878;text-align:center;font-weight:800;letter-spacing:.12em;font-size:17px;padding:10px}' +
    '#fsrep .fr-bd{overflow:auto;padding:12px 16px}#fsrep .fr-sub{font-weight:700;letter-spacing:.04em;opacity:.8;margin-bottom:8px}' +
    '#fsrep .fr-tags{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}#fsrep .fr-tags span{border:1px solid #ffffff26;border-radius:10px;padding:5px 10px;background:#ffffff08}#fsrep .fr-tags b{color:#d8b878;margin-right:8px;font-weight:700}' +
    '#fsrep .fr-line{margin:4px 0}#fsrep .fr-sec{margin:12px 0 6px;color:#d8b878;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:12px}' +
    '#fsrep .fr-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px}#fsrep .fr-g{border:1px solid #ffffff1f;border-radius:10px;overflow:hidden}' +
    '#fsrep .fr-g div{display:flex;justify-content:space-between;gap:10px;padding:6px 10px;border-bottom:1px solid #ffffff12}#fsrep .fr-g div:last-child{border-bottom:0}#fsrep .fr-g span{color:#c7d3de}#fsrep .fr-g i{font-style:normal;color:#d8b878;font-weight:700}' +
    '#fsrep .fr-g b{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}#fsrep .fr-g b small{opacity:.6;font-weight:500;margin-left:4px}' +
    '#fsrep .fr-note{opacity:.6;font-size:11.5px;margin:8px 0 0}#fsrep .fr-ft{display:flex;justify-content:space-around;gap:10px;padding:10px;background:#050b12}' +
    '#fsrep .fr-ft button{min-width:150px;background:transparent;color:#e8eef4;border:1px solid #ffffffaa;border-radius:10px;padding:9px 16px;font-weight:800;letter-spacing:.04em}#fsrep .fr-ft button[data-r=ok]{background:#d8b878;color:#06121c;border-color:#d8b878}' +
    'html:not(.fs-web) *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}' +
    '#fsh .fh-card.fh-alt{border-color:#5cc8ff88}#fsh .fh-card.fh-alt.fh-hot{border-color:#ffb020;box-shadow:0 0 0 2px #ffb02044}' +
    'body.plt #fshm,body.fs #fshm{display:none}#fshm{position:fixed;z-index:60;left:max(8px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom));background:#0c1622d9;color:#e8eef4;border:1px solid #ffffff2e;border-radius:999px;padding:7px 12px;font:600 12px system-ui,sans-serif;opacity:.8}';


  function render() {
    if (!root) return;
    var t = totals(localLog());
    var who = isEmail() ? esc(me.email) : (FA ? 'Sem conta (só neste aparelho)' : 'Modo local');
    root.innerHTML =
      '<div class="fh-top"><div class="fh-brand">Cockpit <b>FS</b> <span class="fh-ver">' + FS_VER + '</span></div>' +
      '<button class="fh-acct" data-a="acct"><span class="fh-av">' + esc(nick().slice(0, 1).toUpperCase()) + '</span><span style="text-align:left">' + esc(nick()) + '<small>' + who + '</small></span></button></div>' +
      '<div class="fh-main"><div class="fh-hero"><img class="fh-emb" src="fs/img/emblem.webp" alt="">' +
      '<div class="fh-name">COCKPIT <b>FS</b></div><button class="fh-fly" data-a="fly">Voar</button>' +
      '<button class="fh-crews" data-a="crews">Tripulações disponíveis</button>' +
      '<div class="fh-muted" style="position:relative;margin-top:10px">G550 · G650 · Global 7500 · Phenom 100 · Praetor 500 · Mirage 2000D · AW139 · multicrew</div></div>' +
      '<div class="fh-side">' + (altHot() ? altCard() : '') + '<div class="fh-card"><div style="display:flex;align-items:center"><b>Horas de voo</b><button class="fh-link" style="margin-left:auto" data-a="log">Diário de bordo</button></div>' +
      '<div class="fh-stats"><div class="fh-stat"><b>' + hm(t.air) + '</b><span>horas de voo</span></div><div class="fh-stat"><b>' + t.n + '</b><span>voos</span></div><div class="fh-stat"><b>' + t.ldg + '</b><span>pousos</span></div></div>' +
      '<div class="fh-muted" style="margin-top:8px">' + (Object.keys(t.ac).map(function (a) { return esc(a) + ' ' + hm(t.ac[a]); }).join(' · ') || 'Os voos entram aqui sozinhos: da decolagem ao pouso.') + '</div></div>' +
      '<div class="fh-card"><b>Conta do piloto</b><div class="fh-muted" style="margin:4px 0 10px">' +
      acctLine() + '</div>' +
      '<div class="fh-row">' + (FA ? (isEmail() ? '<button class="fh-btn" data-a="acct">Minha conta</button>' : '<button class="fh-btn fh-pri" data-a="signup">Criar conta</button><button class="fh-btn" data-a="signin">Entrar</button>') : '') +
      '<button class="fh-btn" data-a="nick">Apelido</button></div></div>' +
      accessCard() + (altHot() ? '' : altCard()) +
      (MODE && MODE.admin ? '<div class="fh-card"><b>Administração</b><div class="fh-muted" style="margin:4px 0 10px">Jogadores online, mapa, expulsar, banir, diários e avisos.</div><button class="fh-btn fh-pri" data-a="admin">Painel do admin</button></div>' : '') +
      '</div></div>';
    var k = null; try { k = sessionStorage.getItem('fs.kicked'); } catch (e) {}
    if (k !== null) {
      try { sessionStorage.removeItem('fs.kicked'); } catch (e) {}
      flash('Você foi removido do voo pelo administrador.' + (k ? ' Motivo: ' + k : ''));
    }
    var fm = null; try { fm = sessionStorage.getItem('fs.flash'); sessionStorage.removeItem('fs.flash'); } catch (e) {}
    if (fm) flash(fm);
  }
  /* V98 — no app: atalho para jogar pelo Chrome (motor separado, não fecha junto com o driver de vídeo).
   * No navegador do celular: instalar como app (ícone, tela cheia, só na horizontal). */
  var URL_CEL = 'https://pimenta3359-max.github.io/cockpit-apk/celular/';
  function isNat() { try { return !!(window.Capacitor && typeof Capacitor.isNativePlatform === 'function' && Capacitor.isNativePlatform()); } catch (e) { return false; } }
  function isInst() { try { return matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches; } catch (e) { return false; } }
  function altHot() { if (!isNat()) return false; var nc = 0; try { nc = +localStorage.getItem('fs.nc98') || 0; } catch (e) {} return !!nc && Date.now() - nc < 7 * 864e5; }
  function altCard() {
    if (isNat()) {
      var nc = 0; try { nc = +localStorage.getItem('fs.nc98') || 0; } catch (e) {}
      var hot = nc && Date.now() - nc < 7 * 864e5;
      return '<div class="fh-card fh-alt' + (hot ? ' fh-hot' : '') + '"><b>Jogar pelo navegador</b><div class="fh-muted" style="margin:4px 0 10px">' +
        (hot ? 'O app fechou sozinho neste celular há pouco. ' : '') +
        'No navegador (Chrome ou o seu navegador padrão) o vídeo roda separado e o jogo aguenta melhor. Mesma conta, mesmos voos.</div>' +
        '<button class="fh-btn fh-pri" data-a="chrome">Abrir no navegador</button></div>';
    }
    if (isInst() || !/Android/i.test(navigator.userAgent || '')) return '';
    return '<div class="fh-card fh-alt"><b>Instalar como app</b><div class="fh-muted" style="margin:4px 0 10px">' +
      (INSTP ? 'Fica com ícone na tela inicial, abre em tela cheia e na horizontal.' : 'No menu ⋮ do Chrome, toque em “Instalar app” (ou “Adicionar à tela inicial”). Abre em tela cheia e na horizontal.') + '</div>' +
      (INSTP ? '<button class="fh-btn fh-pri" data-a="inst">Instalar app</button>' : '') + '</div>';
  }
  var INSTP = null;
  window.__fsHomeRender = function () { try { if (homeOpen && root) render(); } catch (e) {} };
  try {
    addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); INSTP = e; if (homeOpen) render(); });
    addEventListener('appinstalled', function () { INSTP = null; if (homeOpen) render(); });
  } catch (e) {}
  function openChrome() {
    try {
      var C = window.Capacitor;
      if (C && typeof C.nativePromise === 'function' && (C.PluginHeaders || []).some(function (h) { return h && h.name === 'FsTela' && (h.methods || []).some(function (m) { return m && m.name === 'chrome'; }); })) {
        C.nativePromise('FsTela', 'chrome', { url: URL_CEL }).catch(function () { location.href = URL_CEL; });
        return;
      }
    } catch (e) {}
    location.href = URL_CEL;
  }
  function acctLine() {
    if (!FA) return 'Sem servidor: o diário fica só neste aparelho.';
    if (MODE && MODE.ban) return '<span style="color:#ffb4a8">Você está banido até ' + esc(untilTxt(MODE.ban.until)) + (MODE.ban.why ? ' — motivo: ' + esc(MODE.ban.why) : '') + '.</span>';
    if (isEmail() && MODE && MODE.displaced) return 'Sua conta está aberta em outro aparelho. Toque em “Usar neste aparelho” para voar aqui.';
    if (isEmail() && MODE && MODE.access) return 'Código de acesso ativo. Suas horas ficam salvas na conta e aparecem em qualquer aparelho.';
    if (isEmail()) return 'Para voar, ative o seu código de acesso no cartão “Código de acesso”.';
    return 'Para voar, crie uma conta com e-mail e ative o seu código de acesso.';
  }
  /* Sem código de acesso (ou banido, ou com a conta aberta em outro aparelho) não se voa: fica na tela de início. */
  function locked() { return !!FA && !(MODE && MODE.member); }
  function gateMsg() {
    if (!MODE) return 'Conectando ao servidor… tente de novo em instantes.';
    if (MODE.ban) return 'Você está banido até ' + untilTxt(MODE.ban.until) + '.';
    if (MODE.displaced) return 'Sua conta está aberta em outro aparelho. Toque em “Usar neste aparelho” para voar aqui.';
    if (MODE.anon || !isEmail()) return 'Para voar, crie uma conta com e-mail e ative o seu código de acesso.';
    return 'Para voar, ative o seu código de acesso no cartão “Código de acesso”.';
  }
  function gate() {
    if (!locked()) return false;
    flash(gateMsg());
    var c = root && root.querySelector('.fh-code input'); if (c) { try { c.scrollIntoView({ block: 'center' }); c.focus(); } catch (e) {} }
    return true;
  }
  function untilTxt(t) { return t > 4e12 ? 'sem prazo' : new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }); }
  function flash(txt) {
    var d = document.createElement('div'); d.className = 'fh-flash'; d.textContent = txt;
    var x = document.createElement('button'); x.textContent = 'OK'; x.className = 'fh-btn'; x.onclick = function () { d.remove(); };
    d.appendChild(x); root.appendChild(d);
  }

  function pane(title, html) {
    var p = document.createElement('div'); p.className = 'fh-pane';
    p.innerHTML = '<div class="fh-hd"><h2>' + esc(title) + '</h2><button class="fh-btn" data-a="close">Voltar</button></div><div class="fh-bd">' + html + '</div>';
    root.appendChild(p); return p;
  }

  function showLog() {
    var p = pane('Diário de bordo', '<div class="fh-muted">Carregando…</div>');
    syncAll().then(function (list) {
      var t = totals(list);
      var rows = list.map(function (e) {
        var d = new Date(e.t0);
        return '<tr><td>' + d.toLocaleDateString('pt-BR') + '</td><td>' + esc(e.ac) + '</td><td>' + esc(e.dep) + ' → ' + esc(e.arr) + '</td><td>' + esc(ROLE[e.role] || e.role) + '</td><td>' + hm(e.air) + '</td><td>' + hm(e.blk) + '</td><td>' + (e.ldg || 0) + '</td><td class="fh-muted">' + (e.rep ? '<button class="fh-link" data-a="rep" data-v="' + esc(e.id) + '">Relatório</button>' : '') + (e.st === 'ok' ? '' : ' interrompido') + '</td></tr>';
      }).join('');
      $('.fh-bd', p).innerHTML =
        '<div class="fh-stats" style="max-width:520px;margin:0 0 12px"><div class="fh-stat"><b>' + hm(t.air) + '</b><span>horas de voo</span></div><div class="fh-stat"><b>' + hm(t.blk) + '</b><span>calço a calço</span></div><div class="fh-stat"><b>' + t.ldg + '</b><span>pousos</span></div></div>' +
        (rows ? '<div style="overflow:auto"><table><thead><tr><th>Data</th><th>Avião</th><th>Rota</th><th>Função</th><th>Voo</th><th>Calço</th><th>Pousos</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
          : '<p class="fh-muted">Nenhum voo ainda. O diário registra sozinho: começa quando os motores ligam ou o avião se move, conta as horas no ar e fecha 20 s depois de parar com os motores cortados ou o freio de estacionamento puxado. Voos com menos de 1 minuto no ar não entram. Passageiro aparece no diário, mas não soma horas.</p>');
    });
  }

  function showAuth(mode) {
    var up = mode === 'signup';
    var p = pane(up ? 'Criar conta' : 'Entrar',
      '<form autocomplete="on"><label>E-mail</label><input name="e" type="email" autocomplete="email" required>' +
      '<label>Senha' + (up ? ' (mínimo 6 caracteres)' : '') + '</label><input name="p" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" minlength="6" required>' +
      '<div class="fh-msg"></div><div class="fh-row"><button class="fh-btn fh-pri" type="submit">' + (up ? 'Criar conta' : 'Entrar') + '</button>' +
      (up ? '<button class="fh-btn" type="button" data-a="signin">Já tenho conta</button>' : '<button class="fh-btn" type="button" data-a="signup">Criar conta</button><button class="fh-link" type="button" data-a="reset">Esqueci a senha</button>') + '</div>' +
      '<p class="fh-muted" style="margin-top:14px">' + (up ? 'Os voos que você já fez neste aparelho passam para a conta.' : 'Os voos feitos neste aparelho sem conta são copiados para a sua conta.') + ' O e-mail serve só para entrar; ele não aparece para os outros pilotos.</p></form>');
    var f = $('form', p), msg = $('.fh-msg', p);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var email = f.e.value.trim(), pw = f.p.value;
      msg.className = 'fh-msg'; msg.textContent = 'Aguarde…';
      var A = FA.auth, oldUid = uid(), oldLog = localLog();
      var job;
      if (up) {
        var cred = firebase.auth.EmailAuthProvider.credential(email, pw);
        job = (A.currentUser && A.currentUser.isAnonymous) ? A.currentUser.linkWithCredential(cred) : A.createUserWithEmailAndPassword(email, pw);
      } else {
        job = A.signInWithEmailAndPassword(email, pw).then(function (r) {
          // leva os voos feitos sem conta neste aparelho para a conta
          if (oldLog.length && r.user && r.user.uid !== oldUid) {
            var tgt = localLog(r.user.uid), ids = {};
            tgt.forEach(function (e) { ids[e.id] = 1; });
            oldLog.forEach(function (e) { if (!ids[e.id]) tgt.push(e); });
            saveLocal(tgt, r.user.uid); LS.del(logKey(oldUid));
          }
          return r;
        });
      }
      job.then(function (r) {
        var u = (r && r.user) || A.currentUser;
        return u ? u.getIdToken(true).catch(function () {}) : null; // token novo já com o e-mail
      }).then(function () {
        msg.className = 'fh-msg fh-ok'; msg.textContent = 'Pronto! Recarregando…';
        setTimeout(function () { location.reload(); }, 600);
      }, function (e) { msg.className = 'fh-msg'; msg.textContent = errMsg(e); });
    });
  }

  function showAcct() {
    if (!FA) return showNick();
    if (!isEmail()) return showAuth('signup');
    var p = pane('Minha conta', '<p>Conectado como <b>' + esc(me.email) + '</b></p>' +
      '<p class="fh-muted">Seu ID de piloto: <code style="user-select:all;-webkit-user-select:all;color:#e8eef4">' + esc(me.uid) + '</code> <button class="fh-link" data-a="copyid">copiar</button></p><div class="fh-msg"></div>' +
      '<div class="fh-row"><button class="fh-btn" data-a="nick">Mudar apelido</button><button class="fh-btn" data-a="pwreset">Trocar senha por e-mail</button><button class="fh-btn" data-a="logout">Sair da conta</button></div>' +
      '<p class="fh-muted" style="margin-top:14px">Ao sair, o aparelho volta a jogar sem conta. Suas horas continuam salvas na conta.</p>');
    p.__msg = $('.fh-msg', p);
  }

  function showNick() {
    var p = pane('Apelido', '<form><label>Como os outros pilotos veem você</label><input name="n" maxlength="24" value="' + esc(nick()) + '"><div class="fh-row"><button class="fh-btn fh-pri" type="submit">Salvar</button></div></form>');
    $('form', p).addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = this.n.value.trim().slice(0, 24); if (!n) return;
      try { localStorage.setItem('fs.nick', n); } catch (e) {}
      if (FA && me && !me.isAnonymous) pilotRef().child('name').set(n).catch(function () {});
      p.remove(); render();
    });
  }

  function onClick(ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a'), p = b.closest('.fh-pane');
    if (a === 'close') { p.remove(); render(); return; }
    if (a === 'fly') { if (gate()) return; showPickAc(); return; }
    if (a === 'crews') { if (!FA) { flash('Sem servidor: as tripulações aparecem só com o multiplayer ligado.'); return; } if (gate()) return; showCrews(); return; }
    if (a === 'back') { if (gate()) return; hideHome(); return; }
    if (a === 'leave') { FA.setFlight(null); return; }
    if (a === 'claim') { FA.claimHere(); return; }
    if (a === 'delf') { deleteFlight(b.getAttribute('data-v')); return; }
    if (a === 'solo') { var pp = b.closest('.fh-pane'); showCall(function (cs) { go({ solo: true }, (pp && pp.__act) || 'g550', true, cs); }); return; }
    if (a === 'ac') { if (p) p.remove(); pickMap(b.getAttribute('data-v')); return; }
    if (a === 'log') return showLog();
    if (a === 'rep') { var en = localLog().filter(function (x) { return x.id === b.getAttribute('data-v'); })[0]; if (en) showReport(en); return; }
    if (a === 'acct') return showAcct();
    if (a === 'chrome') { openChrome(); return; }
    if (a === 'inst') { var ip = INSTP; INSTP = null; if (ip) { ip.prompt(); ip.userChoice.then(render, render); } else render(); return; }
    if (a === 'signup' || a === 'signin') { if (p) p.remove(); return showAuth(a); }
    if (a === 'nick') { if (p) p.remove(); return showNick(); }
    if (a === 'copyid') { var m0 = $('.fh-msg', p); (navigator.clipboard ? navigator.clipboard.writeText(me.uid) : Promise.reject()).then(function () { m0.className = 'fh-msg fh-ok'; m0.textContent = 'ID copiado.'; }, function () { m0.className = 'fh-msg'; m0.textContent = 'Segure o dedo no ID para copiar.'; }); return; }
    if (a === 'admin') return window.__fsAdmin && window.__fsAdmin.open(pane, { esc: esc, hm: hm, $: $, FA: FA, MODE: MODE, nick: nick, justo: justo });
    if (a === 'logout') { FA.auth.signOut().then(function () { location.reload(); }); return; }
    if (a === 'reset' || a === 'pwreset') {
      var form = p && $('form', p), email = a === 'pwreset' ? me.email : form && form.e.value.trim(), msg = $('.fh-msg', p);
      if (!email) { msg.className = 'fh-msg'; msg.textContent = 'Digite o seu e-mail primeiro.'; return; }
      FA.auth.sendPasswordResetEmail(email).then(function () { msg.className = 'fh-msg fh-ok'; msg.textContent = 'Enviamos um link para trocar a senha no seu e-mail.'; },
        function (e) { msg.className = 'fh-msg'; msg.textContent = errMsg(e); });
    }
  }

  /* ---------- Voar: avião → mapa → código do voo ----------
   * Avião e local valem para o voo inteiro: só são aplicados se a pessoa for a primeira do voo.
   * Se o voo já tem tripulação, ela entra onde o voo já está. */
  var PEND = null;
  function showPickAc() {
    var cur = LS.raw('fs.act.' + ((window.__fsHook && window.__fsHook.flt()) || '1'), 'g550');
    pane('Escolha o avião', '<div class="fh-acs">' +
      [['g550', 'Gulfstream G550', 'PlaneView · alcance 6.750 nm · até 19 passageiros'], ['g650', 'Gulfstream G650', 'PlaneView II · alcance 7.000 nm · Mach 0,925'],
       ['g7500', 'Global 7500', 'Comandos elétricos · alcance 7.700 nm · Mach 0,925 · suíte com cama'],
       ['p100', 'Phenom 100', 'Jato leve · 4 passageiros · painel com botões · 406 kt'],
       ['p500', 'Praetor 500', 'Comandos elétricos · alcance 3.340 nm · Mach 0,83 · manche lateral'],
       ['m2000', 'Mirage 2000D', 'Caça biposto · piloto e navegador · pós-combustão · Mach 2,2'],
       ['aw139', 'AW139', 'Helicóptero VIP · 2 pilotos e 5 passageiros · transfer automático']].map(function (x) {
        return '<button class="fh-ac' + (x[0] === cur ? ' fh-on' : '') + '" data-a="ac" data-v="' + x[0] + '"><b>' + x[1] + '</b><span>' + x[2] + '</span></button>';
      }).join('') + '</div><p class="fh-muted" style="margin-top:12px">Depois você escolhe no mapa onde vai aparecer e, por fim, o voo e o código. Se o voo já tiver tripulação, você entra no avião e no lugar onde ele já está.</p>');
  }
  function pickMap(act) {
    PEND = { act: act, scn: null, phase: 'map' };
    hideHome();
    if (typeof sp78Open === 'function') {
      try { sp78Open(); } catch (e) { PEND.phase = 'lobby'; }
      var mp = document.getElementById('sp78');
      if (mp) {
        // fechar o mapa sem escolher também segue para o voo
        var ob = new MutationObserver(function () { if (mp.hidden && PEND && PEND.phase === 'map') { PEND.phase = 'lobby'; ob.disconnect(); afterMap(); } else if (mp.hidden) ob.disconnect(); });
        ob.observe(mp, { attributes: true, attributeFilter: ['hidden'] });
      }
    } else { PEND.phase = 'lobby'; afterMap(); }
  }
  // o botão do mapa chama Carregar; durante a escolha guardamos o local em vez de carregar já
  document.addEventListener('click', function (ev) {
    if (!PEND || PEND.phase !== 'map') return;
    var b = ev.target && ev.target.closest && ev.target.closest('#load'); if (!b) return;
    var sel = document.getElementById('scn');
    PEND.scn = sel ? sel.value : null; PEND.phase = 'lobby';
    ev.stopImmediatePropagation(); ev.preventDefault();
    setTimeout(afterMap, 0);
  }, true);
  function semPoltrona() { var H = window.__fsHook; return !document.getElementById('mpl') && !!(H && H.seatSet && !H.seatSet()); }
  function inFlight() { var H = window.__fsHook; return !document.getElementById('mpl') && H && H.seatSet && H.seatSet(); }
  function afterMap() {
    if (MODE && MODE.member && PEND && !PEND.own) { showHome(); showFlights(); return; }
    afterMapGo(); // voo sozinho: espera a poltrona e aplica avião e local
  }
  // tela de carregamento do jogo segurada enquanto o local escolhido ainda não foi aplicado
  function holdLd(on) { try { if (typeof ld89Hold === 'function') ld89Hold(on); } catch (e) {} }
  // tela de carregamento contínua: aparece no toque, continua nas recargas e só sai quando a preparação do avião começa (ou em 90 s)
  function stickLd() { try { if (typeof ld93S === 'function') ld93S(90000); } catch (e) {} }
  function armLd() { try { if (typeof ld93Arm === 'function') ld93Arm(); } catch (e) {} }
  function unstickLd() { try { if (typeof ld95Off === 'function') ld95Off(); else sessionStorage.removeItem('fs.ld95'); } catch (e) {} }
  function afterMapGo() {
    var n = 0, iv = 0;
    if (PEND && PEND.scn && !homeOpen) stickLd();
    function step() {
      if (!PEND) { clearInterval(iv); armLd(); holdLd(false); return; }
      if (++n > 1800) { clearInterval(iv); PEND = null; armLd(); holdLd(false); return; }
      if (!inFlight()) { if (semPoltrona()) unstickLd(); return; }
      clearInterval(iv);
      if (PEND.scn && !homeOpen) holdLd(true); // já mostra a tela, sem deixar ver o voo padrão por baixo
      setTimeout(applyPend, 2500);
    }
    iv = setInterval(step, 1000); step();
  }
  function crewOthers(f) {
    try { return (MP.peers || []).filter(function (q) { return !q.isMe && !q.self && q.presence && String(q.presence.flt) === String(f); }).length; } catch (e) { return 0; }
  }
  function note(t) {
    var d = document.createElement('div'); d.id = 'fsnotice'; d.style.top = 'auto'; d.style.bottom = '60px';
    var x = document.createElement('span'); x.textContent = t; var b = document.createElement('button'); b.textContent = 'OK'; b.onclick = function () { d.remove(); };
    d.appendChild(x); d.appendChild(b); document.body.appendChild(d); setTimeout(function () { d.remove(); }, 9000);
  }
  function applyPend() {
    var P = PEND; PEND = null; if (!P) return;
    var H = window.__fsHook, f = H ? H.flt() : '1';
    if (!P.own && crewOthers(f) > 0) { armLd(); holdLd(false); note('Este voo já tem tripulação: você entrou no avião e no lugar onde ele já está.'); return; }
    var tries = 0;
    (function load() {
      var sel = document.getElementById('scn'), ld = document.getElementById('load');
      var has = !!(P.scn && sel && ld && [].some.call(sel.options, function (o) { return o.value === P.scn; }));
      // a lista de hangares (FBO) termina de montar alguns segundos depois de abrir: espera por ela
      if (P.scn && !has && ++tries < 60) { if (!homeOpen) holdLd(true); setTimeout(load, 300); return; }
      if (has) { sel.value = P.scn; ld.click(); }
      armLd(); // V101: sem preparação no chão (spawn em voo, local que não existe) a tela sai sozinha em ~5 s
      holdLd(false); // se a carga começou, a tela já segue sozinha; se não, some
      var ac = document.getElementById('act50');
      if (ac && P.act && ac.value !== P.act) {
        // a troca de avião recarrega a página: guarda o local para reaplicar depois da recarga
        try { if (P.scn) sessionStorage.setItem('fs.pend', JSON.stringify({ scn: P.scn, t: Date.now() })); } catch (e) {}
        if (P.scn) stickLd(); // a tela continua na recarga da troca de avião
        setTimeout(function () { ac.value = P.act; ac.dispatchEvent(new Event('change', { bubbles: true })); }, 2500);
      }
    })();
  }

  /* ---------- código de acesso (1 por conta) e voos com senha ---------- */
  var FLT = FA && FA.flight || null;
  function R(path) { return FA.rtdb.ref(FA.root + path); }
  var TS = window.firebase ? firebase.database.ServerValue.TIMESTAMP : 0;
  function accessCard() {
    if (!FA || !MODE) return '';
    var h = '';
    if (FLT && (FLT.solo || (FLT.k && MODE && MODE.member))) {
      h += '<div class="fh-card"><b>' + (FLT.solo ? 'Voando sozinho' : 'Voo atual: ' + esc(FLT.name || '')) + '</b><div class="fh-muted" style="margin:4px 0 10px">' +
        (FLT.solo ? 'Só você neste voo.' : 'O voo continua aberto enquanto houver alguém dentro. Sem ninguém por 35 minutos, ele some.') +
        '</div><div class="fh-row"><button class="fh-btn fh-pri" data-a="back">Voltar ao voo</button><button class="fh-btn" data-a="leave">Sair do voo</button></div></div>';
    }
    if (MODE.displaced) {
      h += '<div class="fh-card"><b>Conta aberta em outro aparelho</b><div class="fh-muted" style="margin:4px 0 10px">Cada código de acesso vale para uma pessoa, em um aparelho por vez. Se quiser usar a conta aqui, o outro aparelho sai do multiplayer.</div><button class="fh-btn fh-pri" data-a="claim">Usar neste aparelho</button></div>';
    } else if (isEmail() && !MODE.access && !MODE.ban) {
      h += '<div class="fh-card"><b>Código de acesso</b><div class="fh-muted" style="margin:4px 0 8px">O simulador é só para quem tem um código. Ele fica preso à sua conta e não serve para outra pessoa.</div>' +
        '<form class="fh-code" autocomplete="off"><input name="c" placeholder="CFS-XXXXX-XXXXX" maxlength="24" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase"><div class="fh-msg"></div><div class="fh-row"><button class="fh-btn fh-pri" type="submit">Ativar código</button></div></form></div>';
    }
    return h;
  }
  function normCode(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length === 13 && c.slice(0, 3) === 'CFS') c = c.slice(3); return c; }
  function redeem(code, msg) {
    var c = normCode(code), u = uid();
    if (c.length !== 10) { msg.className = 'fh-msg'; msg.textContent = 'O código tem 10 letras e números (CFS-XXXXX-XXXXX).'; return; }
    msg.className = 'fh-msg'; msg.textContent = 'Conferindo…';
    FA.sha('cockpitfs:' + c).then(function (h) {
      var red = R('redeemed/' + h);
      return red.set(u).catch(function (e) {
        // já resgatado: só segue se foi por esta mesma conta (ex.: a 2ª gravação falhou antes)
        return red.once('value').then(function (s) { if (s.val() !== u) throw e; }, function () { throw e; });
      }).then(function () { return R('access/' + u).set({ h: h, at: TS }); });
    }).then(function () {
      msg.className = 'fh-msg fh-ok'; msg.textContent = 'Código ativado! Recarregando…';
      setTimeout(function () { location.reload(); }, 700);
    }, function () { msg.className = 'fh-msg'; msg.textContent = 'Código inválido ou já usado por outra conta.'; });
  }
  /* ---------- check-in de Wolf's Fang: 1 código por jogador, para sempre ---------- */
  var WFK = 'cockpitfs:wolfsfang:2026';
  function wfHash(c, sal) {
    var E = new TextEncoder();
    return crypto.subtle.importKey('raw', E.encode(c), 'PBKDF2', false, ['deriveBits']).then(function (k) {
      return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: E.encode(sal), iterations: 120000 }, k, 256);
    }).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  /* estado(): 'ok' | 'falta' | 'conta' | 'rede';  ativa(código): 'ok' | 'invalido' | 'usado' | 'formato' | 'wolf' | 'conta' | 'rede' */
  function fsCod(red0, acc, sal, forma) {
    var K = {
      estado: function () {
        var u = FA && uid(); if (!u || !isEmail()) return Promise.resolve('conta');
        return new Promise(function (ok) {
          var ch = 'fs.' + acc + '.' + u, t = setTimeout(function () { ok(LS.get(ch, 0) ? 'ok' : 'rede'); }, 9000);
          R(acc + '/' + u).once('value').then(function (s) { clearTimeout(t); if (s.exists()) LS.set(ch, 1); else LS.del(ch); ok(s.exists() ? 'ok' : 'falta'); }, function () { clearTimeout(t); ok('rede'); });
        });
      },
      ativa: function (code) {
        var c = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), u = FA && uid();
        if (!u || !isEmail()) return Promise.resolve('conta');
        if (!forma.test(c)) return Promise.resolve(/^([A-Z][0-9]){4}$/.test(c) ? 'wolf' : 'formato');
        return wfHash(c, sal).then(function (h) {
          var red = R(red0 + '/' + h), g = {};
          return red.set(u).then(function () { return u; }, function () { return red.once('value').then(function (s) { return s.val(); }); }).then(function (dono) {
            if (dono === null || dono === undefined) return 'invalido';
            if (dono !== u) return 'usado';
            g.h = h; g.at = TS;
            return R(acc + '/' + u).set(g).then(function () { LS.set('fs.' + acc + '.' + u, 1); return 'ok'; }, function () { return K.estado(); });
          });
        }).catch(function () { return 'rede'; });
      }
    };
    return K;
  }
  window.FS_WF = fsCod('wfred', 'wfaccess', WFK, /^([A-Z][0-9]){4}$/);
  /* Expedição Indonésia: outra lista de 100 códigos (número primeiro) */
  window.FS_EX = fsCod('exred', 'exaccess', 'cockpitfs:indonesia:2026', /^([0-9][A-Z]){4}$/);
  var STALE = 35 * 60000;
  function ago(t) { var m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? 'agora' : m < 60 ? 'há ' + m + ' min' : 'há ' + Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; }
  function showFlights() {
    var act = PEND && PEND.act || 'g550';
    var p = pane('Escolha o voo',
      '<div class="fh-fl"><div class="fh-muted">Carregando voos…</div></div>' +
      '<div class="fh-card" style="margin-top:14px;max-width:560px"><b>Criar um voo</b><form class="fh-new" autocomplete="off">' +
      '<label>Nome do voo</label><input name="n" maxlength="30" value="' + esc('Voo de ' + nick()) + '">' +
      '<label>Senha do voo (mínimo 4 caracteres)</label><input name="p" type="password" minlength="4" maxlength="32" autocomplete="new-password" required>' +
      '<div class="fh-msg"></div><div class="fh-row"><button class="fh-btn fh-pri" type="submit">Criar e entrar</button><button class="fh-btn" type="button" data-a="solo">Voar sozinho</button></div>' +
      '<p class="fh-muted" style="margin-top:8px">Passe a senha só para quem vai voar com você. Todos precisam ter o próprio código de acesso. O voo some 35 minutos depois de ficar sem ninguém. Cada código pode ter até 2 voos abertos ao mesmo tempo.</p><p class="fh-muted fh-lim"></p></form></div>');
    p.__act = act;
    var ref = R('flights'), h = function (snap) {
      var v = snap.val() || {}, now = Date.now(), rows = [];
      Object.keys(v).forEach(function (id) {
        var f = v[id] || {};
        if (!(f.seen > now - STALE)) { R('flights/' + id).remove().catch(function () {}); return; }
        rows.push([id, f]);
      });
      rows.sort(function (a, b) { return (b[1].seen || 0) - (a[1].seen || 0); });
      var box = $('.fh-fl', p); if (!box) return;
      var nMine = rows.filter(function (r) { return r[1].by === uid(); }).length, lim = $('.fh-lim', p);
      if (lim) lim.textContent = 'Seus voos abertos: ' + nMine + ' de ' + MAXF + '.';
      box.innerHTML = rows.length ? rows.map(function (r) {
        var f = r[1], mine = f.by === uid();
        return '<div class="fh-card" style="margin-bottom:8px;max-width:560px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:160px"><b>' + esc(f.name || 'Voo') + '</b>' +
          (mine ? ' <span class="fh-tag">Seu voo</span>' : '') +
          '<div class="fh-muted">' + (f.cs ? '<b>' + esc(f.cs) + '</b> · ' : '') + esc(acNome(f.act)) + ' · criado por ' + esc(f.nick || '?') + ' · ativo ' + ago(f.seen) + '</div></div>' +
          '<form class="fh-join" data-id="' + esc(r[0]) + '" autocomplete="off" style="display:flex;gap:6px;align-items:center"><input name="p" type="password" placeholder="Senha do voo" style="width:130px;margin:0" autocomplete="off" required><button class="fh-btn fh-pri" type="submit">Entrar</button>' +
          (mine ? '<button class="fh-btn" type="button" data-a="delf" data-v="' + esc(r[0]) + '">Apagar</button>' : '') + '</form></div><div class="fh-msg"></div></div>';
      }).join('') : '<p class="fh-muted">Nenhum voo aberto agora. Crie um abaixo.</p>';
    };
    ref.on('value', h, function (e) { var box = $('.fh-fl', p); if (box) box.innerHTML = '<p class="fh-msg">Não foi possível ler os voos (' + esc(e && e.code || 'erro') + ').</p>'; });
    var mo = new MutationObserver(function () { if (!p.isConnected) { ref.off('value', h); mo.disconnect(); } });
    mo.observe(root, { childList: true });
    p.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = ev.target, msg = f.parentNode.parentNode.querySelector('.fh-msg') || $('.fh-msg', f);
      if (f.classList.contains('fh-new')) { msg = $('.fh-msg', f); if (f.p.value.length < 4) { msg.textContent = 'A senha precisa ter pelo menos 4 caracteres.'; return; }
        showCall(function (cs, m) { createFlight(f.n.value.trim() || ('Voo de ' + nick()), f.p.value, act, m, cs); }); }
      else if (f.classList.contains('fh-join')) joinFlight(f.getAttribute('data-id'), f.p.value, act, msg);
    });
  }
  /* ---------- Tripulações disponíveis: voos abertos agora ----------
   * Lista ao vivo dos voos criados por jogadores que ainda não sumiram (35 min sem ninguém).
   * Quem está dentro atualiza o voo a cada minuto: assim dá para dizer se há tripulação a bordo. */
  var LIVE = 150000;
  function showCrews() {
    var p = pane('Tripulações disponíveis',
      '<p class="fh-muted fh-crc">Carregando voos…</p><div class="fh-crw"></div>' +
      '<p class="fh-muted" style="margin-top:10px;max-width:560px">Para entrar, peça a senha a quem criou o voo. Com tripulação a bordo, você entra no avião e no lugar onde ele já está.</p>' +
      '<div class="fh-row" style="margin-top:8px"><button class="fh-btn fh-pri" data-a="fly">Criar um voo</button></div>');
    var rows = {}, ref = R('flights');
    var h = function (snap) {
      var v = snap.val() || {}, now = Date.now(), list = [];
      Object.keys(v).forEach(function (id) { var f = v[id] || {}; if (f.seen > now - STALE && f.by) list.push([id, f]); });
      list.sort(function (a, b) {
        var la = now - (a[1].seen || 0) < LIVE, lb = now - (b[1].seen || 0) < LIVE;
        return la !== lb ? (la ? -1 : 1) : (b[1].seen || 0) - (a[1].seen || 0);
      });
      var box = $('.fh-crw', p), cnt = $('.fh-crc', p); if (!box) return;
      var nLive = list.filter(function (r) { return now - (r[1].seen || 0) < LIVE; }).length;
      cnt.textContent = list.length ? (list.length === 1 ? '1 voo aberto' : list.length + ' voos abertos') + ' · ' + (nLive === 1 ? '1 com tripulação a bordo agora' : nLive + ' com tripulação a bordo agora') : 'Nenhum voo aberto agora.';
      var keep = {};
      list.forEach(function (r) {
        var id = r[0], f = r[1], el = rows[id]; keep[id] = 1;
        if (!el) {
          el = document.createElement('div'); el.className = 'fh-card'; el.style.cssText = 'margin-bottom:8px;max-width:560px';
          el.innerHTML = '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:160px"><b class="fh-cn"></b><span class="fh-ct"></span><div class="fh-muted fh-cm"></div></div>' +
            '<form class="fh-join" autocomplete="off" style="display:flex;gap:6px;align-items:center"><input name="p" type="password" placeholder="Senha do voo" style="width:130px;margin:0" autocomplete="off" required><button class="fh-btn fh-pri" type="submit">Entrar</button></form></div><div class="fh-msg"></div>';
          $('form', el).setAttribute('data-id', id);
          rows[id] = el;
        }
        el.__f = f;
        $('.fh-cn', el).textContent = f.name || 'Voo';
        $('.fh-ct', el).innerHTML = f.by === uid() ? ' <span class="fh-tag">Seu voo</span>' : '';
        var live = now - (f.seen || 0) < LIVE, left = Math.max(1, Math.round((STALE - (now - (f.seen || 0))) / 60000));
        $('.fh-cm', el).innerHTML = (f.cs ? '<b>' + esc(f.cs) + '</b> · ' : '') + esc(acNome(f.act)) + ' · criado por ' + esc(f.nick || '?') + ' · ' +
          (live ? '<span class="fh-live">● tripulação a bordo</span>' : 'sem ninguém ' + ago(f.seen) + ' · fecha em ' + left + ' min');
        box.appendChild(el); // mantém a ordem; mover o cartão não apaga a senha digitada
      });
      Object.keys(rows).forEach(function (id) { if (!keep[id]) { rows[id].remove(); delete rows[id]; } });
    };
    ref.on('value', h, function (e) { var c = $('.fh-crc', p); if (c) c.textContent = 'Não foi possível ler os voos (' + ((e && e.code) || 'erro') + ').'; });
    // atualiza "há X min" e quem ainda está a bordo mesmo sem mudança no servidor
    var tick = setInterval(function () { if (!p.isConnected) return; ref.once('value').then(h, function () {}); }, 30000);
    var mo = new MutationObserver(function () { if (!p.isConnected) { ref.off('value', h); clearInterval(tick); mo.disconnect(); } });
    mo.observe(root, { childList: true });
    p.addEventListener('submit', function (ev) {
      var f = ev.target; if (!f.classList || !f.classList.contains('fh-join')) return;
      ev.preventDefault();
      var id = f.getAttribute('data-id'), card = rows[id], msg = card && $('.fh-msg', card);
      if (!msg) return;
      PEND = null;
      joinFlight(id, f.p.value, (card.__f && card.__f.act) || 'g550', msg);
    });
  }
  /* ---------- Callsign: escolhido antes de criar o voo ----------
   * [prefixo escrito, nome na fonia, texto da lista]. Sem nome na fonia = matrícula, soletrada no alfabeto fonético. */
  var CS_T = [
    ['Matrícula', [['PR', '', 'PR- · Brasil'], ['PT', '', 'PT- · Brasil'], ['PS', '', 'PS- · Brasil'], ['PP', '', 'PP- · Brasil'], ['N', '', 'N · Estados Unidos'], ['G', '', 'G- · Reino Unido'], ['D', '', 'D- · Alemanha'], ['F', '', 'F- · França'], ['CS', '', 'CS- · Portugal'], ['LV', '', 'LV- · Argentina'], ['CX', '', 'CX- · Uruguai'], ['CC', '', 'CC- · Chile'], ['A6', '', 'A6- · Emirados'], ['PK', '', 'PK- · Indonésia'], ['9V', '', '9V- · Singapura'], ['VP', '', 'VP- · Bermudas e Cayman']]],
    ['Companhia', [['GLO', 'GOL', 'GLO · GOL'], ['TAM', 'TAM', 'TAM · LATAM Brasil'], ['AZU', 'AZUL', 'AZU · Azul'], ['TAP', 'AIR PORTUGAL', 'TAP · Air Portugal'], ['AAL', 'AMERICAN', 'AAL · American'], ['DAL', 'DELTA', 'DAL · Delta'], ['UAL', 'UNITED', 'UAL · United'], ['BAW', 'SPEEDBIRD', 'BAW · Speedbird'], ['AFR', 'AIRFRANS', 'AFR · Air France'], ['DLH', 'LUFTHANSA', 'DLH · Lufthansa'], ['ITY', 'ITARROW', 'ITY · Itarrow'], ['UAE', 'EMIRATES', 'UAE · Emirates'], ['QTR', 'QATARI', 'QTR · Qatari'], ['SIA', 'SINGAPORE', 'SIA · Singapore'], ['GIA', 'INDONESIA', 'GIA · Indonesia'], ['JAL', 'JAPAN AIR', 'JAL · Japan Air'], ['ARG', 'ARGENTINA', 'ARG · Argentina']]],
    ['Militar', [['FAB', 'FORÇA AÉREA', 'FAB · Força Aérea Brasileira'], ['RCH', 'REACH', 'RCH · Reach'], ['CTM', 'COTAM', 'CTM · Cotam']]],
    ['Livre', [['', '', 'Escrevo tudo']]]
  ];
  var CS_F = { A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu' };
  var csFon = function (s) { return s.split('').map(function (c) { return CS_F[c] || c; }).join(' '); };
  // como se fala na fonia; '' = lê como está escrito
  function csFala(cs) {
    for (var g = 1; g < 3; g++) for (var i = 0; i < CS_T[g][1].length; i++) {
      var x = CS_T[g][1][i], r = cs.slice(3);
      if (cs.indexOf(x[0]) === 0 && /^[0-9]{1,4}[A-Z]{0,2}$/.test(r)) return x[1] + ' ' + csFon(r);
    }
    return /^((PR|PT|PS|PP|CS|LV|CX|CC|PK|VP|9V)[A-Z]{3}|A6[A-Z]{3}|[GDF][A-Z]{4}|N[1-9][0-9]{0,4}[A-Z]{0,2})$/.test(cs) ? csFon(cs) : '';
  }
  window.__fsCsFala = csFala;
  function csErro(pre, cs) {
    if (!/^[A-Z0-9]{2,8}$/.test(cs)) return 'Use de 2 a 8 letras e números.';
    if (pre && !csFala(cs)) return pre === 'N' ? 'Depois do N, use de 1 a 5 números e até 2 letras. Exemplo: N650GA.' : pre.length === 3 ? 'Depois de ' + pre + ', use de 1 a 4 números e até 2 letras. Exemplo: ' + pre + '1234.' : 'Complete a matrícula só com letras. Exemplo: ' + pre + '-' + 'ABCD'.slice(0, 5 - pre.length) + '.';
    return '';
  }
  function csSorteia(pre) {
    var L = 'ABCDEFGHIJKLMNOPRSTUVWXYZ', r = function (n) { return Math.floor(Math.random() * n); }, s = '';
    if (pre === 'N') return (100 + r(900)) + L[r(8)] + L[r(8)];
    if (pre.length === 3) return String(1000 + r(8999));
    if (!pre) return 'JET' + (100 + r(899));
    while (s.length < 5 - pre.length) s += L[r(25)];
    return s;
  }
  function showCall(ok) {
    var u = {}; try { u = JSON.parse(localStorage.getItem('fs.csu') || '{}') || {}; } catch (e) {}
    var p0 = typeof u.p === 'string' ? u.p : 'PR', n0 = typeof u.n === 'string' ? u.n : csSorteia(p0);
    var p = pane('Seu callsign',
      '<form class="fh-cs" autocomplete="off" style="max-width:560px"><div style="display:flex;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:190px"><label>Tipo</label><select name="t" style="width:100%">' +
      CS_T.map(function (g) { return '<optgroup label="' + g[0] + '">' + g[1].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === p0 ? ' selected' : '') + '>' + esc(x[2]) + '</option>'; }).join('') + '</optgroup>'; }).join('') +
      '</select></div><div style="flex:1;min-width:150px"><label>Complemento</label><input name="c" maxlength="8" autocapitalize="characters" spellcheck="false" value="' + esc(n0) + '" required></div></div>' +
      '<div class="fh-card" style="margin:6px 0 10px;padding:10px 14px"><b class="fh-csw" style="font-size:22px;letter-spacing:1px"></b><div class="fh-muted fh-csf"></div></div>' +
      '<div class="fh-msg"></div><div class="fh-row"><button class="fh-btn fh-pri" type="submit">Confirmar e voar</button><button class="fh-btn fh-css" type="button">Sortear</button></div>' +
      '<p class="fh-muted" style="margin-top:8px">A torre chama você por este nome e ele já entra no plano de voo. Quem entrar no seu voo usa o mesmo callsign.</p></form>');
    var f = $('form', p), msg = $('.fh-msg', p), vai = 0;
    var ler = function () { return (f.t.value + f.c.value).toUpperCase().replace(/[^A-Z0-9]/g, ''); };
    var ver = function () {
      var cs = ler(), s = csFala(cs), pre = f.t.value;
      $('.fh-csw', p).textContent = (pre.length < 3 && pre && pre !== 'N' ? pre + '-' + cs.slice(pre.length) : cs) || '—';
      $('.fh-csf', p).textContent = 'Na fonia: ' + (s || cs || '—'); msg.textContent = '';
    };
    f.addEventListener('input', ver);
    f.t.addEventListener('change', function () { f.c.value = csSorteia(f.t.value); ver(); });
    $('.fh-css', p).addEventListener('click', function () { f.c.value = csSorteia(f.t.value); ver(); });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); ev.stopPropagation(); if (vai) return;
      var cs = ler(), er = csErro(f.t.value, cs); msg.className = 'fh-msg';
      if (er) { msg.textContent = er; return; }
      try { localStorage.setItem('fs.csu', JSON.stringify({ p: f.t.value, n: f.c.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })); } catch (e) {}
      vai = 1; msg.textContent = 'Criando…';
      ok(cs, { set className(v) { msg.className = v; }, set textContent(v) { msg.textContent = v; if (!/…$/.test(v)) vai = 0; } });
    });
    ver();
  }
  function go(fl, act, first, cs) {
    try { if (cs) localStorage.setItem('fs.cs', cs); else localStorage.removeItem('fs.cs'); } catch (e) {}
    try { if (PEND && PEND.scn) sessionStorage.setItem('fs.pend', JSON.stringify({ scn: PEND.scn, t: Date.now(), first: !!first })); } catch (e) {}
    if (PEND && PEND.scn) stickLd(); // já cobre a tela no toque, antes da recarga
    FA.setFlight(fl, act);
  }
  // cada conta (código) mantém no máximo 2 voos abertos: vagas myf/<uid>/0 e /1
  var MAXF = 2;
  function mySlots() {
    return R('myf/' + uid()).once('value').then(function (s) {
      var v = s.val() || {}, ids = [];
      for (var i = 0; i < MAXF; i++) ids.push(v[i] || null);
      return Promise.all(ids.map(function (id) { return id ? R('flights/' + id).once('value').then(function (x) { return x.val(); }) : null; }))
        .then(function (fs) { return ids.map(function (id, i) { return { slot: String(i), id: id, f: fs[i] }; }); });
    });
  }
  function createFlight(name, pw, act, msg, cs) {
    if (String(pw).length < 4) { msg.className = 'fh-msg'; msg.textContent = 'A senha precisa ter pelo menos 4 caracteres.'; return; }
    msg.className = 'fh-msg'; msg.textContent = 'Criando…';
    var id = R('flights').push().key, now = Date.now();
    mySlots().then(function (sl) {
      var free = sl.filter(function (x) { return !x.id || !x.f || !(x.f.seen > now - STALE); })[0];
      if (!free) throw { code: 'limite' };
      return FA.sha(id + ':' + pw).then(function (k) { return { k: k, free: free }; });
    }).then(function (o) {
      var k = o.k, up = {};
      up['flights/' + id] = { name: name.slice(0, 30), by: uid(), nick: nick(), act: act, at: TS, seen: TS, slot: o.free.slot, cs: cs || '' };
      up['myf/' + uid() + '/' + o.free.slot] = id;
      if (o.free.id && o.free.f) up['flights/' + o.free.id] = null; // voo velho (vazio há 35 min) desta vaga
      try { localStorage.setItem('fs.myk.' + id, k); } catch (e) {}
      return R('').update(up)
        .then(function () { return R('fkeys/' + id).set(k); })
        .then(function () { return R('fd/' + k + '/meta').set({ id: id, at: TS }); })
        .then(function () { go({ id: id, k: k, name: name.slice(0, 30) }, act, true, cs); });
    }).catch(function (e) {
      msg.className = 'fh-msg';
      msg.textContent = e && e.code === 'limite' ? 'Cada código pode ter só ' + MAXF + ' voos abertos ao mesmo tempo. Apague um dos seus voos acima para criar outro.' : 'Não foi possível criar o voo (' + ((e && e.code) || 'erro') + ').';
    });
  }
  function deleteFlight(id) {
    if (!window.confirm('Apagar este voo? Quem estiver dentro sai do voo.')) return;
    R('flights/' + id + '/slot').once('value').then(function (s) {
      var up = {}, sl = s.val(), k = null;
      up['flights/' + id] = null; up['fkeys/' + id] = null;
      if (sl === '0' || sl === '1') up['myf/' + uid() + '/' + sl] = null;
      try { k = localStorage.getItem('fs.myk.' + id); localStorage.removeItem('fs.myk.' + id); } catch (e) {}
      return R('').update(up).then(function () { if (k) return R('fd/' + k).remove().catch(function () {}); });
    }).catch(function (e) { alert('Não foi possível apagar o voo (' + ((e && e.code) || 'erro') + ').'); });
  }
  function joinFlight(id, pw, act, msg) {
    msg.className = 'fh-msg'; msg.textContent = 'Conferindo a senha…';
    FA.sha(id + ':' + pw).then(function (k) {
      return R('fd/' + k + '/meta').once('value').then(function (s) {
        var m = s.val();
        if (!m || m.id !== id) throw { code: 'senha' };
        return Promise.all([R('fd/' + k + '/_rooms/voo-1').once('value'), R('fd/' + k + '/cockpit/act').once('value'), R('flights/' + id + '/name').once('value'), R('flights/' + id + '/cs').once('value')]);
      }).then(function (r) {
        var crew = r[0].numChildren(), fact = AC_NOME.hasOwnProperty(r[1].val()) ? r[1].val() : null;
        // com gente dentro, entra no avião e no lugar do voo; vazio, valem as suas escolhas
        go({ id: id, k: k, name: r[2].val() || 'Voo' }, crew ? (fact || act) : act, !crew, /^[A-Z0-9]{2,8}$/.test(r[3].val() || '') ? r[3].val() : '');
      });
    }).catch(function (e) {
      msg.className = 'fh-msg';
      msg.textContent = e && e.code === 'senha' ? 'Senha incorreta.' : 'Não foi possível entrar (' + ((e && e.code) || 'erro') + ').';
    });
  }
  // botão "Voo 1" do jogo: agora mostra o voo atual e a saída
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('#mpb'); if (!b || !FA) return;
    ev.stopImmediatePropagation(); ev.preventDefault();
    showHome();
  }, true);
  setInterval(function () {
    var b = document.getElementById('mpb'); if (!b || !FA) return;
    var t = FLT && FLT.k && MODE && MODE.member ? (FLT.name || 'Voo') : 'Sozinho';
    if (b.textContent !== t) { b.textContent = t; b.title = 'Voo atual · sair do voo'; }
  }, 1500);

  var menuBtn = null;
  function hideHome() {
    if (FA && MODE && !MODE.member) { showHome(); return; }
    homeOpen = false; if (root) root.style.display = 'none';
    if (!menuBtn) {
      menuBtn = document.createElement('button'); menuBtn.id = 'fshm'; menuBtn.textContent = '☰ Menu';
      menuBtn.title = 'Tela de início, conta e diário de bordo';
      menuBtn.addEventListener('click', function () { showHome(); });
      document.body.appendChild(menuBtn);
    }
    menuBtn.style.display = '';
  }
  function showHome() {
    homeOpen = true; render(); root.style.display = 'flex';
    if (menuBtn) menuBtn.style.display = 'none';
  }

  function boot() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    root = document.createElement('div'); root.id = 'fsh'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Tela de início');
    root.addEventListener('click', onClick);
    root.addEventListener('submit', function (ev) {
      var f = ev.target; if (!f.classList || !f.classList.contains('fh-code')) return;
      ev.preventDefault(); redeem(f.c.value, $('.fh-msg', f));
    });
    document.body.appendChild(root);
    try {
      var nat = window.Capacitor && typeof Capacitor.isNativePlatform === 'function' && Capacitor.isNativePlatform();
      if (!nat) document.documentElement.classList.add('fs-web');
      if (!nat && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () {});
      var rot = document.createElement('div'); rot.id = 'fsrot'; rot.innerHTML = '<i>📱</i><div>Gire o celular para a horizontal</div><div style="opacity:.6;font-size:13px;font-weight:500">O Cockpit FS é jogado deitado, como os simuladores de celular.</div>';
      document.body.appendChild(rot);
    } catch (e) {}
    render();
    if (RELOADED) {
      hideHome();
      var pd = null; try { pd = JSON.parse(sessionStorage.getItem('fs.pend') || 'null'); sessionStorage.removeItem('fs.pend'); } catch (e) {}
      if (pd && pd.scn && Date.now() - pd.t < 60000) { stickLd(); PEND = { phase: 'lobby', scn: pd.scn, act: null, own: pd.first ? 1 : 0, after: 1 }; afterMapGo(); }
      else unstickLd();
    } else unstickLd();
    if (FA) FA.ready.then(function (u) { me = u; render(); syncAll().then(render); }, function () {});
    if (FA && FA.mode) FA.mode.then(function (m) {
      MODE = m;
      if (!m.member && !homeOpen) { var mp = document.getElementById('sp78'); if (mp && typeof sp78Close === 'function') try { sp78Close(); } catch (e) {} showHome(); }
      render();
    }, function () {});
    if (FA) watchNotice();
  }
  /* Aviso do admin para todos: faixa no topo, também durante o voo. */
  function watchNotice() {
    var bar = null;
    FA.ready.then(function () {
      FA.rtdb.ref(FA.root + 'notice').on('value', function (s) {
        var v = s.val(), seen = +LS.raw('fs.notice.seen', '0');
        if (bar) { bar.remove(); bar = null; }
        if (!v || !v.msg || !(v.at > seen) || Date.now() - v.at > 864e5) return;
        bar = document.createElement('div'); bar.id = 'fsnotice';
        var t = document.createElement('span'); t.textContent = '📣 ' + String(v.msg).slice(0, 300);
        var x = document.createElement('button'); x.textContent = 'OK';
        x.onclick = function () { try { localStorage.setItem('fs.notice.seen', String(v.at)); } catch (e) {} bar.remove(); bar = null; };
        bar.appendChild(t); bar.appendChild(x); document.body.appendChild(bar);
      }, function () {});
    });
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
