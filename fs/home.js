/* Cockpit FS — tela de início, conta do piloto e diário de bordo (só APK / versão web).
 * Não altera o jogo: lê o estado do voo pelo gancho somente-leitura window.__fsHook.
 * O diário fica no aparelho (localStorage) e, com Firebase, em fs/pilots/<uid>/log.
 */
(function () {
  'use strict';
  if (window.__fsHome) return;
  window.__fsHome = true;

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
  var me = null; // usuário Firebase atual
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
  function localLog(u) { return LS.get(logKey(u), []); }
  function saveLocal(list, u) { list.sort(function (a, b) { return b.t0 - a.t0; }); LS.set(logKey(u), list.slice(0, 1000)); }
  function upload(e, u) {
    if (!FA || !me) return Promise.resolve(false);
    return pilotRef(u).child('log/' + e.id).set(e).then(function () { return true; }, function () { return false; });
  }
  function syncAll() {
    if (!FA || !me) return Promise.resolve(localLog());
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
  function acType(f) { return LS.raw('fs.act.' + f, 'g550') === 'g650' ? 'G650' : 'G550'; }
  function km(a, b) { var r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; }
  function finish(st, why) {
    if (!cur) return;
    var c = cur; cur = null; LS.del(CUR);
    if (c.air < 60) return; // menos de 1 min no ar não entra no diário
    addEntry({
      id: 'f' + c.t0.toString(36) + Math.random().toString(36).slice(2, 6), t0: c.t0, ac: c.ac, role: c.role, flt: c.flt,
      dep: c.dep || '—', arr: (st && st.gnd ? nearApt(st) : null) || c.arr || '—',
      air: Math.round(c.air), blk: Math.round(c.blk), ldg: c.ldg, st: why || 'ok'
    });
  }
  if (cur) finish(null, 'interrompido'); // o app fechou no meio do voo da última vez

  function recording() {
    var H = window.__fsHook;
    if (!H || homeOpen || document.getElementById('mpl')) return null;
    var seat = H.seat(); if (!ROLE[seat] || (H.seatSet && !H.seatSet())) return null;
    return H;
  }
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
    }
    if (cur) {
      cur.blk += dt * rate;
      if (!st.gnd) { cur.air += dt * rate; cur.wasAir = true; }
      if (last && !last.gnd && st.gnd && cur.wasAir) { cur.ldg++; cur.arr = nearApt(st); }
      // calço: no chão, parado e motores cortados (ou freio de estacionamento) por 20 s depois de ter voado
      if (st.gnd && cur.wasAir && !moving && (!eng || cfg.pbrake)) {
        if (!quietSince) quietSince = now;
        if (now - quietSince > 20000) { finish(st, 'ok'); quietSince = 0; }
      } else quietSince = 0;
      if (cur) LS.set(CUR, cur);
    }
    last = p; last.st = st;
  }
  setInterval(tick, 1000);
  window.addEventListener('pagehide', function () { if (cur) LS.set(CUR, cur); });

  /* ---------- interface ---------- */
  var homeOpen = true, root = null;
  var CSS = '' +
    '#fsh{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;color:#e8eef4;font:15px/1.4 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
    'background:radial-gradient(120% 90% at 80% 0%,#1d3550 0%,#0c1622 55%,#070b11 100%);overflow:auto;-webkit-tap-highlight-color:transparent}' +
    '#fsh *{box-sizing:border-box}#fsh button{font:inherit;color:inherit;cursor:pointer}' +
    '#fsh .fh-top{display:flex;align-items:center;gap:12px;padding:max(14px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) 8px max(18px,env(safe-area-inset-left))}' +
    '#fsh .fh-brand{font-weight:800;font-size:22px;letter-spacing:.3px}#fsh .fh-brand b{color:#5cc8ff}' +
    '#fsh .fh-acct{margin-left:auto;display:flex;align-items:center;gap:10px;background:#ffffff0d;border:1px solid #ffffff1f;border-radius:999px;padding:6px 8px 6px 6px}' +
    '#fsh .fh-av{width:30px;height:30px;border-radius:50%;background:#5cc8ff;color:#06121c;font-weight:800;display:grid;place-items:center}' +
    '#fsh .fh-acct small{display:block;opacity:.65;font-size:11px}' +
    '#fsh .fh-main{flex:1;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:16px;padding:8px max(18px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));align-items:stretch}' +
    '@media (max-width:640px){#fsh .fh-main{grid-template-columns:1fr}}' +
    '#fsh .fh-hero{position:relative;isolation:isolate;border-radius:18px;overflow:hidden;min-height:180px;background:linear-gradient(180deg,#2a5d8a 0%,#7fb3d9 62%,#c9dfef 63%,#93a7b8 100%);display:flex;flex-direction:column;justify-content:flex-end;padding:18px}' +
    '#fsh .fh-hero svg{position:absolute;left:6%;right:6%;top:14%;width:88%;height:auto;opacity:.95}' +
    '#fsh .fh-fly{position:relative;align-self:flex-start;background:#5cc8ff;color:#04121d;border:0;border-radius:14px;padding:14px 34px;font-weight:800;font-size:19px;box-shadow:0 8px 28px #5cc8ff55}' +
    '#fsh .fh-fly:active{transform:scale(.97)}' +
    '#fsh .fh-side{display:flex;flex-direction:column;gap:12px;min-width:0}' +
    '#fsh .fh-card{background:#ffffff0a;border:1px solid #ffffff1a;border-radius:16px;padding:14px}' +
    '#fsh .fh-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}' +
    '#fsh .fh-stat b{display:block;font-size:22px;font-variant-numeric:tabular-nums}#fsh .fh-stat span{font-size:12px;opacity:.65}' +
    '#fsh .fh-row{display:flex;gap:8px;flex-wrap:wrap}' +
    '#fsh .fh-btn{background:#ffffff12;border:1px solid #ffffff26;border-radius:12px;padding:10px 14px}' +
    '#fsh .fh-btn.fh-pri{background:#5cc8ff;color:#04121d;border-color:#5cc8ff;font-weight:700}' +
    '#fsh .fh-muted{opacity:.65;font-size:13px}' +
    '#fsh .fh-pane{position:fixed;inset:0;z-index:50;background:#070b11f2;display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}' +
    '#fsh .fh-pane h2{margin:0;font-size:19px}#fsh .fh-pane .fh-hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}#fsh .fh-pane .fh-hd .fh-btn{margin-left:auto}' +
    '#fsh .fh-pane .fh-bd{flex:1;overflow:auto}' +
    '#fsh table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}' +
    '#fsh th,#fsh td{text-align:left;padding:7px 6px;border-bottom:1px solid #ffffff14;white-space:nowrap}#fsh th{opacity:.6;font-weight:600}' +
    '#fsh input{width:100%;background:#0b1520;border:1px solid #ffffff2e;border-radius:10px;padding:11px 12px;color:#e8eef4;font:inherit;margin:4px 0 10px}' +
    '#fsh label{font-size:13px;opacity:.8}#fsh form{max-width:420px}' +
    '#fsh .fh-msg{min-height:20px;font-size:13px;color:#ffd27a;margin:4px 0 8px}#fsh .fh-msg.fh-ok{color:#8ee6a6}' +
    '#fsh .fh-link{background:none;border:0;color:#5cc8ff;padding:0;text-decoration:underline}' +
    'body.plt #fsmenu{display:none}#fsmenu{position:fixed;z-index:60;left:max(8px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom));background:#0c1622d9;color:#e8eef4;border:1px solid #ffffff2e;border-radius:999px;padding:7px 12px;font:600 12px system-ui,sans-serif;opacity:.8}';

  var JET = '<svg viewBox="0 0 400 110" aria-hidden="true"><g fill="#f4f7fa" stroke="#9fb3c4" stroke-width="1.2">' +
    '<path d="M18 58c10-12 34-18 70-19h210c22 0 40 6 54 15l26 4-6 6-26 2c-14 8-32 11-50 11H96c-34 0-62-6-78-19z"/>' +
    '<path d="M150 62l70 40h26l-36-40z"/><path d="M292 50l40-42h18l-22 44z"/><path d="M300 44l24-6 60 0-8 7z"/>' +
    '<rect x="250" y="38" width="44" height="14" rx="7"/></g>' +
    '<g fill="#1d3550"><path d="M30 54c6-5 14-8 22-9l2 7c-8 0-16 1-24 2z"/>' +
    '<g opacity=".8"><circle cx="110" cy="52" r="4"/><circle cx="128" cy="52" r="4"/><circle cx="146" cy="52" r="4"/><circle cx="164" cy="52" r="4"/><circle cx="182" cy="52" r="4"/><circle cx="200" cy="52" r="4"/><circle cx="218" cy="52" r="4"/></g></g>' +
    '<path d="M60 66h290" stroke="#5cc8ff" stroke-width="3"/></svg>';

  function render() {
    if (!root) return;
    var t = totals(localLog());
    var who = isEmail() ? esc(me.email) : (FA ? 'Sem conta (só neste aparelho)' : 'Modo local');
    root.innerHTML =
      '<div class="fh-top"><div class="fh-brand">Cockpit <b>FS</b></div>' +
      '<button class="fh-acct" data-a="acct"><span class="fh-av">' + esc(nick().slice(0, 1).toUpperCase()) + '</span><span style="text-align:left">' + esc(nick()) + '<small>' + who + '</small></span></button></div>' +
      '<div class="fh-main"><div class="fh-hero">' + JET + '<button class="fh-fly" data-a="fly">Voar</button>' +
      '<div class="fh-muted" style="position:relative;margin-top:10px;color:#06121c;opacity:.8">G550 · G650 · multicrew</div></div>' +
      '<div class="fh-side"><div class="fh-card"><div style="display:flex;align-items:center"><b>Horas de voo</b><button class="fh-link" style="margin-left:auto" data-a="log">Diário de bordo</button></div>' +
      '<div class="fh-stats"><div class="fh-stat"><b>' + hm(t.air) + '</b><span>horas de voo</span></div><div class="fh-stat"><b>' + t.n + '</b><span>voos</span></div><div class="fh-stat"><b>' + t.ldg + '</b><span>pousos</span></div></div>' +
      '<div class="fh-muted" style="margin-top:8px">' + (Object.keys(t.ac).map(function (a) { return esc(a) + ' ' + hm(t.ac[a]); }).join(' · ') || 'Os voos entram aqui sozinhos: da decolagem ao pouso.') + '</div></div>' +
      '<div class="fh-card"><b>Conta do piloto</b><div class="fh-muted" style="margin:4px 0 10px">' +
      (isEmail() ? 'Suas horas ficam salvas na conta e aparecem em qualquer aparelho.' : FA ? 'Crie uma conta para guardar suas horas e entrar em outro aparelho.' : 'Sem servidor: o diário fica só neste aparelho.') + '</div>' +
      '<div class="fh-row">' + (FA ? (isEmail() ? '<button class="fh-btn" data-a="acct">Minha conta</button>' : '<button class="fh-btn fh-pri" data-a="signup">Criar conta</button><button class="fh-btn" data-a="signin">Entrar</button>') : '') +
      '<button class="fh-btn" data-a="nick">Apelido</button></div></div></div></div>';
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
        return '<tr><td>' + d.toLocaleDateString('pt-BR') + '</td><td>' + esc(e.ac) + '</td><td>' + esc(e.dep) + ' → ' + esc(e.arr) + '</td><td>' + esc(ROLE[e.role] || e.role) + '</td><td>' + hm(e.air) + '</td><td>' + hm(e.blk) + '</td><td>' + (e.ldg || 0) + '</td><td class="fh-muted">' + (e.st === 'ok' ? '' : 'interrompido') + '</td></tr>';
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
      job.then(function () {
        msg.className = 'fh-msg fh-ok'; msg.textContent = 'Pronto! Recarregando…';
        setTimeout(function () { location.reload(); }, 600);
      }, function (e) { msg.className = 'fh-msg'; msg.textContent = errMsg(e); });
    });
  }

  function showAcct() {
    if (!FA) return showNick();
    if (!isEmail()) return showAuth('signup');
    var p = pane('Minha conta', '<p>Conectado como <b>' + esc(me.email) + '</b></p><div class="fh-msg"></div>' +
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
      if (FA && me) pilotRef().child('name').set(n).catch(function () {});
      p.remove(); render();
    });
  }

  function onClick(ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a'), p = b.closest('.fh-pane');
    if (a === 'close') { p.remove(); render(); return; }
    if (a === 'fly') { hideHome(); return; }
    if (a === 'log') return showLog();
    if (a === 'acct') return showAcct();
    if (a === 'signup' || a === 'signin') { if (p) p.remove(); return showAuth(a); }
    if (a === 'nick') { if (p) p.remove(); return showNick(); }
    if (a === 'logout') { FA.auth.signOut().then(function () { location.reload(); }); return; }
    if (a === 'reset' || a === 'pwreset') {
      var form = p && $('form', p), email = a === 'pwreset' ? me.email : form && form.e.value.trim(), msg = $('.fh-msg', p);
      if (!email) { msg.className = 'fh-msg'; msg.textContent = 'Digite o seu e-mail primeiro.'; return; }
      FA.auth.sendPasswordResetEmail(email).then(function () { msg.className = 'fh-msg fh-ok'; msg.textContent = 'Enviamos um link para trocar a senha no seu e-mail.'; },
        function (e) { msg.className = 'fh-msg'; msg.textContent = errMsg(e); });
    }
  }

  var menuBtn = null;
  function hideHome() {
    homeOpen = false; if (root) root.style.display = 'none';
    if (!menuBtn) {
      menuBtn = document.createElement('button'); menuBtn.id = 'fsmenu'; menuBtn.textContent = '☰ Menu';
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
    document.body.appendChild(root);
    render();
    if (FA) FA.ready.then(function (u) { me = u; render(); syncAll().then(render); }, function () {});
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
