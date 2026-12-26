/* Cockpit FS — adaptador para rodar fora do claude.ai (APK / navegador comum).
 * Implementa o mesmo pedaço da API `window.claude.use("db"|"room"|"user")` que o jogo usa,
 * em cima do Firebase Realtime Database (plano gratuito Spark) com login anônimo.
 * Sem configuração (window.FS_FIREBASE ausente) não faz nada: o jogo abre em "Modo local".
 */
(function () {
  'use strict';
  /* o driver de vídeo travou e o app abriu um processo novo: volta ao mesmo voo */
  try {
    var rn = JSON.parse(localStorage.getItem('fs.rein') || 'null'); localStorage.removeItem('fs.rein');
    if (window.FsGl && typeof window.FsGl.volta === 'function' && window.FsGl.volta() === 1 && !rn) { var vv = JSON.parse(localStorage.getItem('fs.viv') || 'null'); if (vv && vv.s && Date.now() - vv.t < 12e4) rn = { t: Date.now(), s: vv.s }; }
    if (rn && rn.s && Date.now() - rn.t < 45000) {
      for (var rk in rn.s) sessionStorage.setItem(rk, rn.s[rk]);
      if (rn.s['fs.flight']) { sessionStorage.setItem('fs.go', String(Date.now())); sessionStorage.setItem('fs.ld95', String(Date.now() + 6e4)); }
    }
  } catch (e) {}
  var cfg = window.FS_FIREBASE;
  if (!cfg || !window.firebase || window.claude) return;

  var app = firebase.initializeApp(cfg);
  var rtdb = firebase.database(app);
  var auth = firebase.auth(app);
  var BASE = (cfg.root || 'fs') + '/';
  var ROOT = BASE; // muda para BASE + 'solo/<uid>/' quando a pessoa não pode entrar no multiplayer

  /* Mantém a conta que já estiver salva (e-mail/senha ou anônima); só cria uma anônima
   * quando não há ninguém logado neste aparelho. */
  var ready = new Promise(function (res, rej) {
    var first = true;
    var off = auth.onAuthStateChanged(function (u) {
      if (u) { off(); res(u); return; }
      if (first) { first = false; auth.signInAnonymously().catch(rej); }
    });
  });
  /* Voo escolhido na tela de início (guardado na aba; a troca de voo recarrega a página).
   * {id, k, name} = voo multiplayer com senha (k = hash de id+senha, é o caminho secreto dos dados);
   * {solo: true} = voar sozinho. */
  var FL = null;
  try { FL = JSON.parse(sessionStorage.getItem('fs.flight') || 'null'); } catch (e) {}
  var SID = null;
  try { SID = sessionStorage.getItem('fs.sid'); if (!SID) { SID = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('fs.sid', SID); } } catch (e) { SID = String(Math.random()); }
  var DISPLACED = false;
  try { DISPLACED = sessionStorage.getItem('fs.displaced') === '1'; } catch (e) {}

  /* Modo da sessão: multiplayer só para conta por e-mail com código de acesso resgatado (ou admin),
   * sem banimento e aberta só neste aparelho. Os outros voam sozinhos, num espaço só seu (fs/solo/<uid>). */
  function once(p) { return rtdb.ref(BASE + p).once('value').then(function (s) { return s.val(); }, function () { return null; }); }
  // hora do servidor (o relógio do aparelho pode estar errado): usada no desempate de poltronas
  var srvOff = 0;
  try { rtdb.ref('.info/serverTimeOffset').on('value', function (s) { srvOff = +s.val() || 0; }); } catch (e) {}
  window.__srvNow = function () { return Date.now() + srvOff; };
  var mode = ready.then(function (u) {
    return Promise.all([once('bans/' + u.uid), once('admins/' + u.uid), u.isAnonymous ? null : once('access/' + u.uid)]).then(function (r) {
      var ban = r[0] && r[0].until > Date.now() ? r[0] : null;
      var admin = r[1] === true && !u.isAnonymous, access = !!r[2] || admin;
      var m = { uid: u.uid, anon: !!u.isAnonymous, ban: ban, admin: admin, access: access, displaced: DISPLACED && access && !ban };
      m.member = !u.isAnonymous && !ban && access && !DISPLACED;
      if (!m.member && FL && FL.k) { FL = null; try { sessionStorage.removeItem('fs.flight'); } catch (e) {} if (window.FS_AUTH) window.FS_AUTH.flight = null; }
      if (!m.member || (FL && FL.solo)) ROOT = BASE + 'solo/' + u.uid + '/';
      if (!u.isAnonymous) watchSelf(u.uid);
      if (m.member) claimSession(u.uid);
      if (m.member && FL && FL.k) beat();
      return m;
    });
  });
  /* Uma conta = um aparelho por vez: quem abre por último fica; o outro volta para a tela de início. */
  function claimSession(uid) {
    var r = rtdb.ref(BASE + 'sess/' + uid);
    r.set({ id: SID, at: firebase.database.ServerValue.TIMESTAMP }).then(function () {
      r.on('value', function (s) {
        var v = s.val();
        if (v && v.id && v.id !== SID) {
          try {
            sessionStorage.setItem('fs.displaced', '1'); sessionStorage.removeItem('fs.flight');
            sessionStorage.setItem('fs.flash', 'Sua conta foi aberta em outro aparelho. Cada código de acesso vale para uma pessoa, em um aparelho por vez.');
          } catch (e) {}
          location.reload();
        }
      }, function () {});
    }, function () {});
  }
  /* Enquanto alguém está dentro, o voo continua vivo; 35 min sem ninguém e ele some. */
  function beat() {
    var r = rtdb.ref(BASE + 'flights/' + FL.id + '/seen');
    var go = function () { r.set(firebase.database.ServerValue.TIMESTAMP).catch(function () {}); };
    go(); setInterval(go, 60000);
    // o criador apagou o voo (ou o admin encerrou): volta para a escolha de voos
    var had = false;
    rtdb.ref(BASE + 'flights/' + FL.id + '/by').on('value', function (s) {
      if (s.exists()) { had = true; return; }
      if (!had) return;
      try { sessionStorage.removeItem('fs.flight'); sessionStorage.setItem('fs.flash', 'Este voo foi encerrado pelo criador.'); } catch (e) {}
      location.reload();
    }, function () {});
  }
  function setFlight(f, act) {
    try {
      if (f) sessionStorage.setItem('fs.flight', JSON.stringify(f)); else sessionStorage.removeItem('fs.flight');
      if (act) localStorage.setItem('fs.act.1', act === 'g650' || act === 'm2000' || act === 'aw139' ? act : 'g550');
      localStorage.setItem('g550flt', JSON.stringify({ f: '1' }));
      if (f) sessionStorage.setItem('fs.go', String(Date.now()));
    } catch (e) {}
    location.reload();
  }
  function claimHere() { try { sessionStorage.removeItem('fs.displaced'); } catch (e) {} location.reload(); }
  function sha(t) {
    var b = new TextEncoder().encode(t);
    return crypto.subtle.digest('SHA-256', b).then(function (h) { return Array.prototype.map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  /* Expulsão e banimento chegam ao vivo: o app volta para a tela de início com o aviso. */
  function watchSelf(uid) {
    var t0 = null;
    rtdb.ref(BASE + 'kicks/' + uid).on('value', function (s) {
      var v = s.val(), at = v && v.at || 0;
      if (t0 === null) { t0 = at; return; }
      if (at > t0) { try { sessionStorage.setItem('fs.kicked', (v && v.why) || ''); sessionStorage.removeItem('fs.flight'); } catch (e) {} location.reload(); }
    }, function () {});
    var b0 = null;
    rtdb.ref(BASE + 'bans/' + uid).on('value', function (s) {
      var v = s.val(), on = !!(v && v.until > Date.now());
      if (b0 === null) { b0 = on; return; }
      if (on !== b0) { try { sessionStorage.removeItem('fs.flight'); } catch (e) {} location.reload(); }
    }, function () {});
  }
  window.FS_AUTH = { app: app, auth: auth, rtdb: rtdb, root: BASE, ready: ready, mode: mode, flight: FL, setFlight: setFlight, claimHere: claimHere, sha: sha };

  /* Caminho estilo Firestore ("cockpit/main") -> chave segura no RTDB. */
  function key(s) { return String(s).replace(/[.#$\[\]]/g, '_'); }
  function ref(path) {
    var p = String(path).split('/').map(key).join('/');
    if (/^weather\//.test(p)) return rtdb.ref(BASE + p);
    if (FL && FL.k && ROOT === BASE) {
      // o jogo sempre se vê no "Voo 1"; aqui ele vai para os dados secretos do voo escolhido
      var F = BASE + 'fd/' + FL.k + '/';
      if (p === 'cockpit/main') return rtdb.ref(F + 'cockpit');
      if (/^cockpit\//.test(p)) return rtdb.ref(F + 'x/' + p); // o antigo "Voo 2": vazio
      if (/^pres51(\/|$)/.test(p)) return rtdb.ref(F + p);
    }
    if (/^diag67\//.test(p)) return rtdb.ref(BASE + p);
    return rtdb.ref(ROOT + p);
  }
  function clean(v) { return v === undefined ? null : JSON.parse(JSON.stringify(v)); }
  /* update() do claude.ai junta objetos aninhados recursivamente (listas e valores simples substituem).
     O update() do RTDB só junta o 1º nível: {ctl:{hgo:1}} apagaria o resto de ctl. Por isso vira
     caminhos: {"ctl/hgo":1}. */
  function flat(v, pre, out) {
    out = out || {};
    for (var k in v) {
      var x = v[k], p = (pre ? pre + '/' : '') + key(k);
      if (x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length) flat(x, p, out);
      else if (!(x && typeof x === 'object' && !Array.isArray(x))) out[p] = x;
    }
    return out;
  }
  function err(e) { var x = new Error(e && e.message || 'erro'); x.code = (e && e.code) || 'unavailable'; return x; }

  function docSnap(id, s) {
    var v = s && s.exists() ? s.val() : null;
    return { id: id, exists: v != null, data: function () { return v; }, metadata: { fromCache: false } };
  }

  function doc(path) {
    var r = ref(path), id = String(path).split('/').pop();
    return {
      id: id, path: path,
      get: function () { return r.once('value').then(function (s) { return docSnap(id, s); }, function (e) { throw err(e); }); },
      set: function (d) { return r.set(clean(d)).catch(function (e) { throw err(e); }); },
      update: function (d) { return r.update(flat(clean(d))).catch(function (e) { throw err(e); }); },
      delete: function () { return r.remove().catch(function (e) { throw err(e); }); },
      onSnapshot: function (cb, onErr) {
        var h = function (s) { try { cb(docSnap(id, s)); } catch (e) { console.error(e); } };
        r.on('value', h, function (e) { if (onErr) onErr(err(e)); });
        return function () { r.off('value', h); };
      }
    };
  }

  function query(path, field, val) {
    var base = ref(path), q = field ? base.orderByChild(field).equalTo(val) : base;
    return {
      doc: function (id) { return doc(path + '/' + id); },
      where: function (f, op, v) { if (op !== '==') throw err({ code: 'invalid_argument' }); return query(path, f, v); },
      onSnapshot: function (cb, onErr) {
        var h = function (s) {
          var docs = [];
          s.forEach(function (c) { var v = c.val(); docs.push({ id: c.key, exists: true, data: function () { return v; } }); });
          try { cb({ docs: docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false } }); } catch (e) { console.error(e); }
        };
        q.on('value', h, function (e) { if (onErr) onErr(err(e)); });
        return function () { q.off('value', h); };
      }
    };
  }

  var db = { doc: doc, collection: function (p) { return query(p); } };

  /* Sala ao vivo: presença de cada conexão, apagada sozinha quando o app fecha. */
  function room(name, uid, path) {
    var base = rtdb.ref(path || (ROOT + '_rooms/' + key(name)));
    var me = base.push(), myId = me.key, mine = {}, subs = [], live = true;
    me.onDisconnect().remove();
    me.set({ by: uid, at: firebase.database.ServerValue.TIMESTAMP, p: {} });
    function peersOf(s) {
      var out = [];
      s.forEach(function (c) {
        var v = c.val() || {};
        out.push({ peer: c.key, by: v.by, kind: 'viewer', presence: v.p || {}, isMe: c.key === myId, self: c.key === myId, guest: false });
      });
      return { peers: out };
    }
    return {
      presence: function (patch) {
        if (!live) return Promise.resolve();
        for (var k in patch) { if (patch[k] === null || patch[k] === undefined) delete mine[k]; else mine[k] = patch[k]; }
        return me.child('p').set(clean(mine)).catch(function () {});
      },
      onPeers: function (fn) {
        var h = function (s) { try { fn(peersOf(s)); } catch (e) { console.error(e); } };
        base.on('value', h); subs.push(h);
        return function () { base.off('value', h); };
      },
      join: function (n) { return Promise.resolve(FL && FL.k ? room(n, uid, BASE + 'fd/' + FL.k + '/_rooms/' + key(n)) : room(name + '~' + n, uid)); },
      emit: function () { return Promise.resolve(); },
      on: function () { return function () {}; },
      leave: function () {
        live = false; subs.forEach(function (h) { base.off('value', h); }); subs = [];
        return me.remove().catch(function () {});
      }
    };
  }

  function nick() { try { return localStorage.getItem('fs.nick') || 'Piloto'; } catch (e) { return 'Piloto'; } }

  var user = {
    id: function () { return ready.then(function (u) { return u.uid; }); },
    can: function () { return Promise.resolve(true); },
    me: function () {
      return ready.then(function (u) {
        var p = { name: nick() };
        rtdb.ref(ROOT + '_profiles/' + u.uid).set(p).catch(function () {});
        return p;
      });
    },
    profiles: function (ids) {
      return Promise.all(ids.map(function (id) {
        return rtdb.ref(ROOT + '_profiles/' + key(id)).once('value').then(function (s) { return [id, s.val()]; }, function () { return [id, null]; });
      })).then(function (rows) { var o = {}; rows.forEach(function (r) { if (r[1]) o[r[0]] = r[1]; }); return o; });
    }
  };

  var cache = {};
  window.claude = Object.freeze({
    use: function (n) {
      if (cache[n]) return cache[n];
      return cache[n] = mode.then(function (m) {
        if (m.member && !FL) return new Promise(function () {}); // esperando a escolha do voo na tela de início
        var u = { uid: m.uid };
        if (n === 'db') return db;
        if (n === 'user') return user;
        if (n === 'room') return m.member && FL && FL.k ? room('lobby', u.uid) : null;
        return null;
      }, function () { return null; });
    }
  });
})();
