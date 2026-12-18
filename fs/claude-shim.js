/* Cockpit FS — adaptador para rodar fora do claude.ai (APK / navegador comum).
 * Implementa o mesmo pedaço da API `window.claude.use("db"|"room"|"user")` que o jogo usa,
 * em cima do Firebase Realtime Database (plano gratuito Spark) com login anônimo.
 * Sem configuração (window.FS_FIREBASE ausente) não faz nada: o jogo abre em "Modo local".
 */
(function () {
  'use strict';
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
  /* Modo da sessão: multiplayer só para conta por e-mail que não esteja banida.
   * Sem conta (ou banido): voo sozinho, num espaço só seu (fs/solo/<uid>), com o clima ao vivo. */
  function once(p) { return rtdb.ref(BASE + p).once('value').then(function (s) { return s.val(); }, function () { return null; }); }
  var mode = ready.then(function (u) {
    return Promise.all([once('bans/' + u.uid), once('admins/' + u.uid)]).then(function (r) {
      var ban = r[0] && r[0].until > Date.now() ? r[0] : null;
      var m = { uid: u.uid, member: !u.isAnonymous && !ban, anon: !!u.isAnonymous, ban: ban, admin: r[1] === true && !u.isAnonymous };
      ROOT = m.member ? BASE : BASE + 'solo/' + u.uid + '/';
      if (!u.isAnonymous) watchSelf(u.uid);
      return m;
    });
  });
  /* Expulsão e banimento chegam ao vivo: o app volta para a tela de início com o aviso. */
  function watchSelf(uid) {
    var t0 = null;
    rtdb.ref(BASE + 'kicks/' + uid).on('value', function (s) {
      var v = s.val(), at = v && v.at || 0;
      if (t0 === null) { t0 = at; return; }
      if (at > t0) { try { sessionStorage.setItem('fs.kicked', (v && v.why) || ''); } catch (e) {} location.reload(); }
    }, function () {});
    var b0 = null;
    rtdb.ref(BASE + 'bans/' + uid).on('value', function (s) {
      var v = s.val(), on = !!(v && v.until > Date.now());
      if (b0 === null) { b0 = on; return; }
      if (on !== b0) location.reload();
    }, function () {});
  }
  window.FS_AUTH = { app: app, auth: auth, rtdb: rtdb, root: BASE, ready: ready, mode: mode };

  /* Caminho estilo Firestore ("cockpit/main") -> chave segura no RTDB. */
  function key(s) { return String(s).replace(/[.#$\[\]]/g, '_'); }
  function ref(path) {
    var p = String(path).split('/').map(key).join('/');
    return rtdb.ref((/^weather\//.test(p) ? BASE : ROOT) + p);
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
  function room(name, uid) {
    var base = rtdb.ref(ROOT + '_rooms/' + key(name));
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
      join: function (n) { return Promise.resolve(room(name + '~' + n, uid)); },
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
        var u = { uid: m.uid };
        if (n === 'db') return db;
        if (n === 'user') return user;
        if (n === 'room') return m.member ? room('lobby', u.uid) : null;
        return null;
      }, function () { return null; });
    }
  });
})();
