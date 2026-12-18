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
  var ROOT = (cfg.root || 'fs') + '/';

  /* Mantém a conta que já estiver salva (e-mail/senha ou anônima); só cria uma anônima
   * quando não há ninguém logado neste aparelho. */
  var ready = new Promise(function (res, rej) {
    var first = true;
    var off = auth.onAuthStateChanged(function (u) {
      if (u) { off(); res(u); return; }
      if (first) { first = false; auth.signInAnonymously().catch(rej); }
    });
  });
  window.FS_AUTH = { app: app, auth: auth, rtdb: rtdb, root: ROOT, ready: ready };

  /* Caminho estilo Firestore ("cockpit/main") -> chave segura no RTDB. */
  function key(s) { return String(s).replace(/[.#$\[\]]/g, '_'); }
  function ref(path) { return rtdb.ref(ROOT + String(path).split('/').map(key).join('/')); }
  function clean(v) { return v === undefined ? null : JSON.parse(JSON.stringify(v)); }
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
      update: function (d) { return r.update(clean(d)).catch(function (e) { throw err(e); }); },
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
      return cache[n] = ready.then(function (u) {
        if (n === 'db') return db;
        if (n === 'user') return user;
        if (n === 'room') return room('lobby', u.uid);
        return null;
      }, function () { return null; });
    }
  });
})();
