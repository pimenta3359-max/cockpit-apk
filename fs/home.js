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
  // Recarga automática do próprio jogo (troca de avião, memória de vídeo): ele volta sozinho para o voo,
  // então a tela de início não deve aparecer por cima. Lido aqui, antes do jogo apagar a marca.
  var RELOADED = false;
  try { var rw = JSON.parse(sessionStorage.getItem('fs.rl51w') || 'null'); RELOADED = !!(rw && typeof rw.t === 'number' && Date.now() - rw.t < 30000); } catch (e) {}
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
  function localLog(u) { return LS.get(logKey(u), []); }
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
    '#fsh .fh-brand{font-weight:800;font-size:22px;letter-spacing:.3px}#fsh .fh-brand b{color:#d8b878}' +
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
    '#fsh .fh-side{display:flex;flex-direction:column;gap:12px;min-width:0}' +
    '#fsh .fh-card{background:#ffffff0a;border:1px solid #ffffff1a;border-radius:16px;padding:14px}' +
    '#fsh .fh-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}' +
    '#fsh .fh-stat b{display:block;font-size:22px;font-variant-numeric:tabular-nums}#fsh .fh-stat span{font-size:12px;opacity:.65}' +
    '#fsh .fh-row{display:flex;gap:8px;flex-wrap:wrap}' +
    '#fsh .fh-btn{background:#ffffff12;border:1px solid #ffffff26;border-radius:12px;padding:10px 14px}' +
    '#fsh .fh-btn.fh-pri{background:#5cc8ff;color:#04121d;border-color:#5cc8ff;font-weight:700}' +
    '#fsh .fh-muted{opacity:.65;font-size:13px}' +
    '#fsh .fh-pane{position:fixed;inset:0;z-index:50;background:#070b11;opacity:1;display:flex;flex-direction:column;padding:max(14px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}' +
    '#fsh .fh-pane h2{margin:0;font-size:19px}#fsh .fh-pane .fh-hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}#fsh .fh-pane .fh-hd .fh-btn{margin-left:auto}' +
    '#fsh .fh-pane .fh-bd{flex:1;overflow:auto}' +
    '#fsh table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}' +
    '#fsh th,#fsh td{text-align:left;padding:7px 6px;border-bottom:1px solid #ffffff14;white-space:nowrap}#fsh th{opacity:.6;font-weight:600}' +
    '#fsh input{width:100%;background:#0b1520;border:1px solid #ffffff2e;border-radius:10px;padding:11px 12px;color:#e8eef4;font:inherit;margin:4px 0 10px}' +
    '#fsh label{font-size:13px;opacity:.8}#fsh form{max-width:420px}' +
    '#fsh .fh-msg{min-height:20px;font-size:13px;color:#ffd27a;margin:4px 0 8px}#fsh .fh-msg.fh-ok{color:#8ee6a6}' +
    '#fsh .fh-link{background:none;border:0;color:#d8b878;padding:0;text-decoration:underline}' +
    '#fsh .fh-acs{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;max-width:760px}' +
    '#fsh .fh-ac{text-align:left;background:linear-gradient(160deg,#1d3550,#0c1622);border:1px solid #ffffff26;border-radius:16px;padding:18px}' +
    '#fsh .fh-ac b{display:block;font-size:19px;margin-bottom:4px}#fsh .fh-ac span{opacity:.7;font-size:13px}#fsh .fh-ac.fh-on{border-color:#5cc8ff;box-shadow:0 0 0 2px #5cc8ff55}' +
    '#fsh .fh-flash{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:60;max-width:min(560px,92vw);background:#3a1d1a;border:1px solid #ff8a7a;color:#ffe2dc;border-radius:14px;padding:12px 14px;display:flex;gap:12px;align-items:center}' +
    '#fsnotice{position:fixed;z-index:2147483600;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);max-width:min(620px,94vw);background:#10263a;border:1px solid #5cc8ff;color:#e8eef4;border-radius:14px;padding:10px 12px;display:flex;gap:12px;align-items:center;font:14px/1.35 system-ui,sans-serif;box-shadow:0 8px 30px #0008}' +
    '#fsnotice button{background:#5cc8ff;color:#04121d;border:0;border-radius:10px;padding:7px 12px;font-weight:700}' +
    'body.plt #fsmenu{display:none}#fsmenu{position:fixed;z-index:60;left:max(8px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom));background:#0c1622d9;color:#e8eef4;border:1px solid #ffffff2e;border-radius:999px;padding:7px 12px;font:600 12px system-ui,sans-serif;opacity:.8}';


  function render() {
    if (!root) return;
    var t = totals(localLog());
    var who = isEmail() ? esc(me.email) : (FA ? 'Sem conta (só neste aparelho)' : 'Modo local');
    root.innerHTML =
      '<div class="fh-top"><div class="fh-brand">Cockpit <b>FS</b></div>' +
      '<button class="fh-acct" data-a="acct"><span class="fh-av">' + esc(nick().slice(0, 1).toUpperCase()) + '</span><span style="text-align:left">' + esc(nick()) + '<small>' + who + '</small></span></button></div>' +
      '<div class="fh-main"><div class="fh-hero"><img class="fh-emb" src="fs/img/emblem.webp" alt="">' +
      '<div class="fh-name">COCKPIT <b>FS</b></div><button class="fh-fly" data-a="fly">Voar</button>' +
      '<div class="fh-muted" style="position:relative;margin-top:10px">G550 · G650 · multicrew</div></div>' +
      '<div class="fh-side"><div class="fh-card"><div style="display:flex;align-items:center"><b>Horas de voo</b><button class="fh-link" style="margin-left:auto" data-a="log">Diário de bordo</button></div>' +
      '<div class="fh-stats"><div class="fh-stat"><b>' + hm(t.air) + '</b><span>horas de voo</span></div><div class="fh-stat"><b>' + t.n + '</b><span>voos</span></div><div class="fh-stat"><b>' + t.ldg + '</b><span>pousos</span></div></div>' +
      '<div class="fh-muted" style="margin-top:8px">' + (Object.keys(t.ac).map(function (a) { return esc(a) + ' ' + hm(t.ac[a]); }).join(' · ') || 'Os voos entram aqui sozinhos: da decolagem ao pouso.') + '</div></div>' +
      '<div class="fh-card"><b>Conta do piloto</b><div class="fh-muted" style="margin:4px 0 10px">' +
      acctLine() + '</div>' +
      '<div class="fh-row">' + (FA ? (isEmail() ? '<button class="fh-btn" data-a="acct">Minha conta</button>' : '<button class="fh-btn fh-pri" data-a="signup">Criar conta</button><button class="fh-btn" data-a="signin">Entrar</button>') : '') +
      '<button class="fh-btn" data-a="nick">Apelido</button></div></div>' +
      (MODE && MODE.admin ? '<div class="fh-card"><b>Administração</b><div class="fh-muted" style="margin:4px 0 10px">Jogadores online, mapa, expulsar, banir, diários e avisos.</div><button class="fh-btn fh-pri" data-a="admin">Painel do admin</button></div>' : '') +
      '</div></div>';
    var k = null; try { k = sessionStorage.getItem('fs.kicked'); } catch (e) {}
    if (k !== null) {
      try { sessionStorage.removeItem('fs.kicked'); } catch (e) {}
      flash('Você foi removido do voo pelo administrador.' + (k ? ' Motivo: ' + k : ''));
    }
  }
  function acctLine() {
    if (!FA) return 'Sem servidor: o diário fica só neste aparelho.';
    if (MODE && MODE.ban) return '<span style="color:#ffb4a8">Você está banido do multiplayer até ' + esc(untilTxt(MODE.ban.until)) + (MODE.ban.why ? ' — motivo: ' + esc(MODE.ban.why) : '') + '. Você ainda pode voar sozinho.</span>';
    if (isEmail()) return 'Multiplayer liberado. Suas horas ficam salvas na conta e aparecem em qualquer aparelho.';
    return 'Sem conta você voa sozinho. Crie uma conta para voar com os outros e guardar suas horas.';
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
    if (a === 'fly') { showPickAc(); return; }
    if (a === 'ac') { if (p) p.remove(); pickMap(b.getAttribute('data-v')); return; }
    if (a === 'log') return showLog();
    if (a === 'acct') return showAcct();
    if (a === 'signup' || a === 'signin') { if (p) p.remove(); return showAuth(a); }
    if (a === 'nick') { if (p) p.remove(); return showNick(); }
    if (a === 'copyid') { var m0 = $('.fh-msg', p); (navigator.clipboard ? navigator.clipboard.writeText(me.uid) : Promise.reject()).then(function () { m0.className = 'fh-msg fh-ok'; m0.textContent = 'ID copiado.'; }, function () { m0.className = 'fh-msg'; m0.textContent = 'Segure o dedo no ID para copiar.'; }); return; }
    if (a === 'admin') return window.__fsAdmin && window.__fsAdmin.open(pane, { esc: esc, hm: hm, $: $, FA: FA, MODE: MODE, nick: nick });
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
      [['g550', 'Gulfstream G550', 'PlaneView · alcance 6.750 nm · até 19 passageiros'], ['g650', 'Gulfstream G650', 'PlaneView II · alcance 7.000 nm · Mach 0,925']].map(function (x) {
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
  function inFlight() { var H = window.__fsHook; return !document.getElementById('mpl') && H && H.seatSet && H.seatSet(); }
  function afterMap() {
    // espera a pessoa entrar no voo (código) e escolher a poltrona
    var n = 0, iv = setInterval(function () {
      if (!PEND) { clearInterval(iv); return; }
      if (++n > 1800) { clearInterval(iv); PEND = null; return; }
      if (!inFlight()) return;
      clearInterval(iv); setTimeout(applyPend, 2500); // deixa chegar a primeira foto do voo
    }, 1000);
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
    if (!P.own && crewOthers(f) > 0) { note('O Voo ' + f + ' já tem tripulação: você entrou no avião e no lugar onde ele já está.'); return; }
    var sel = document.getElementById('scn'), ld = document.getElementById('load');
    if (P.scn && sel && ld && [].some.call(sel.options, function (o) { return o.value === P.scn; })) { sel.value = P.scn; ld.click(); }
    var ac = document.getElementById('act50');
    if (ac && P.act && ac.value !== P.act) {
      // a troca de avião recarrega a página: guarda o local para reaplicar depois da recarga
      try { if (P.scn) sessionStorage.setItem('fs.pend', JSON.stringify({ scn: P.scn, t: Date.now() })); } catch (e) {}
      setTimeout(function () { ac.value = P.act; ac.dispatchEvent(new Event('change', { bubbles: true })); }, 2500);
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
    if (RELOADED) {
      hideHome();
      var pd = null; try { pd = JSON.parse(sessionStorage.getItem('fs.pend') || 'null'); sessionStorage.removeItem('fs.pend'); } catch (e) {}
      if (pd && pd.scn && Date.now() - pd.t < 60000) { PEND = { phase: 'lobby', scn: pd.scn, act: null, own: 1 }; afterMap(); }
    }
    if (FA) FA.ready.then(function (u) { me = u; render(); syncAll().then(render); }, function () {});
    if (FA && FA.mode) FA.mode.then(function (m) { MODE = m; render(); }, function () {});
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
