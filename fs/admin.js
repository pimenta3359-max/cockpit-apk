/* Cockpit FS — painel do admin (só aparece para IDs listados em fs/admins no Firebase).
 * As regras do banco garantem que só admin grava em bans/, kicks/ e notice/.
 */
(function () {
  'use strict';
  var U; // utilidades vindas da tela de início
  var ROLE = { L: 'Piloto', R: 'Copiloto', J: 'Navegador', P: 'Passageiro', O: 'Observador' };
  var BAN_T = [['1 hora', 36e5], ['1 dia', 864e5], ['7 dias', 6048e5], ['30 dias', 2592e6], ['Para sempre', 0]];

  function open(pane, utils) {
    U = utils;
    var FA = U.FA, R = function (p) { return FA.rtdb.ref(FA.root + p); };
    var TS = firebase.database.ServerValue.TIMESTAMP;
    var st = { lobby: {}, fd: {}, flights: {}, fkeys: {}, prof: {}, bans: {}, notice: null, pilots: null, codes: {}, redeemed: {}, wfcodes: {}, wfred: {}, excodes: {}, exred: {}, diag: {}, tab: 'online', follow: null, form: null, open: null };
    var p = pane('Painel do admin', '<div class="fa-tabs"></div><div class="fa-body"><p class="fh-muted">Carregando…</p></div>');
    p.classList.add('fa');
    var offs = [];
    function on(path, key) {
      var r = R(path), h = function (s) { st[key] = s.val() || (key === 'notice' ? null : {}); draw(); };
      r.on('value', h, function (e) { body().innerHTML = '<p class="fh-msg">Sem permissão para ler o banco (' + U.esc(e && e.code || 'erro') + '). Confira se o seu ID está em fs/admins e se as regras novas foram publicadas.</p>'; });
      offs.push(function () { r.off('value', h); });
    }
    on('_rooms/lobby', 'lobby'); on('fd', 'fd'); on('flights', 'flights'); on('fkeys', 'fkeys'); on('_profiles', 'prof'); on('bans', 'bans'); on('notice', 'notice');
    on('codes', 'codes'); on('redeemed', 'redeemed'); on('wfcodes', 'wfcodes'); on('wfred', 'wfred'); on('excodes', 'excodes'); on('exred', 'exred'); on('diag67', 'diag');
    // ao fechar o painel, para de ouvir o banco
    var mo = new MutationObserver(function () { if (!p.isConnected) { offs.forEach(function (f) { f(); }); mo.disconnect(); } });
    mo.observe(p.parentNode, { childList: true });

    function body() { return p.querySelector('.fa-body'); }
    var drawT = 0;
    function draw() { if (drawT) return; drawT = setTimeout(function () { drawT = 0; render(); }, 250); }

    /* ---------- dados ---------- */
    function nameOf(uid, pres) {
      var pr = st.prof[uid];
      return (pr && pr.name) || (pres && pres.pf && (pres.pf.n || pres.pf.name)) || ('Piloto ' + String(uid).slice(0, 5));
    }
    /* voos abertos (criados pelos jogadores, com senha) */
    function FLIGHTS() {
      return Object.keys(st.flights).map(function (id) {
        var f = st.flights[id] || {};
        return { id: id, name: f.name || 'Voo', nick: f.nick || '', seen: f.seen || 0, k: st.fkeys[id] || null };
      }).sort(function (a, b) { return b.seen - a.seen; });
    }
    function fById(id) { return FLIGHTS().filter(function (f) { return f.id === id; })[0] || null; }
    function players() {
      var by = {}, rooms = [['_rooms/lobby', st.lobby, null]];
      FLIGHTS().forEach(function (f) { var d = f.k && st.fd[f.k]; if (d && d._rooms) Object.keys(d._rooms).forEach(function (r) { rooms.push(['fd/' + f.k + '/_rooms/' + r, d._rooms[r], f]); }); });
      rooms.forEach(function (rm) {
        var conns = rm[1] || {}, fl = rm[2];
        Object.keys(conns).forEach(function (c) {
          var v = conns[c] || {}; if (!v.by) return;
          var x = by[v.by] || (by[v.by] = { uid: v.by, flt: null, pres: {}, at: v.at || 0, conns: [] });
          x.conns.push(rm[0] + '/' + c);
          if (fl) { x.flt = fl.id; x.pres = v.p || {}; }
          else if (!x.flt) x.pres = Object.assign({}, v.p || {}, x.pres);
          if (v.at && v.at < x.at) x.at = v.at;
        });
      });
      return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return (a.flt || '~').localeCompare(b.flt || '~') || a.at - b.at; });
    }
    function flight(f) {
      var d = f && f.k && st.fd[f.k] && st.fd[f.k].cockpit; var s = d && d.sim && d.sim.s;
      return { f: f, doc: d, s: s && typeof s.lat === 'number' ? s : null, ac: d && d.act === 'm2000' ? 'Mirage 2000D' : d && d.act === 'aw139' ? 'AW139' : d && d.act === 'g7500' ? 'Global 7500' : d && d.act === 'p100' ? 'Phenom 100' : d && d.act === 'p500' ? 'Praetor 500' : d && d.act === 'g650' ? 'G650' : 'G550' };
    }
    function near(s) { try { return (typeof mpNearApt === 'function' && mpNearApt(s.lat, s.lon)) || ''; } catch (e) { return ''; } }
    function status(s) {
      if (!s) return 'Sem voo carregado';
      var a = near(s);
      if (s.gnd) return 'No solo' + (a ? ' em ' + a : '') + ((s.ias || 0) > 3 ? ' · taxiando ' + Math.round(s.ias) + ' kt' : '');
      var alt = s.alt >= 18e3 ? 'FL' + String(Math.round(s.alt / 100)).padStart(3, '0') : Math.round(s.alt / 100) * 100 + ' ft';
      return 'Em voo · ' + alt + ' · ' + Math.round(s.ias || 0) + ' kt' + (a ? ' · perto de ' + a : '');
    }

    /* ---------- ações ---------- */
    function msg(t, ok) { var m = p.querySelector('.fa-msg'); if (m) { m.className = 'fa-msg fh-msg' + (ok ? ' fh-ok' : ''); m.textContent = t; } }
    function fail(e) { msg('Não deu certo: ' + ((e && (e.code || e.message)) || 'erro')); }
    function dropConns(uid) {
      players().filter(function (x) { return x.uid === uid; }).forEach(function (x) {
        x.conns.forEach(function (c) { R(c).remove().catch(function () {}); });
      });
    }
    function kick(uid, why) {
      return R('kicks/' + uid).set({ at: TS, why: why || '' }).then(function () { dropConns(uid); });
    }
    function ban(uid, ms, why) {
      var until = ms ? Date.now() + ms : 9e15;
      return R('bans/' + uid).set({ until: until, why: why || '', at: TS, name: nameOf(uid), by: U.MODE.uid }).then(function () { dropConns(uid); });
    }

    /* ---------- telas ---------- */
    function render() {
      var tabs = [['online', 'Online'], ['map', 'Mapa'], ['codes', 'Códigos'], ['bans', 'Banidos'], ['logs', 'Diários'], ['diag', 'Falhas'], ['notice', 'Aviso']];
      p.querySelector('.fa-tabs').innerHTML = tabs.map(function (t) {
        return '<button class="fh-btn' + (st.tab === t[0] ? ' fh-pri' : '') + '" data-fa="tab" data-v="' + t[0] + '">' + t[1] + '</button>';
      }).join('');
      var h = '<div class="fa-msg fh-msg"></div>';
      if (st.tab === 'online') h += online();
      else if (st.tab === 'map') h += mapView();
      else if (st.tab === 'bans') h += bansView();
      else if (st.tab === 'codes') h += codesView();
      else if (st.tab === 'logs') h += logsView();
      else if (st.tab === 'diag') h += diagView();
      else h += noticeView();
      var keep = p.querySelector('.fa-msg'); var keepTxt = keep && keep.textContent, keepCls = keep && keep.className;
      // não redesenha por cima de um formulário aberto (perderia o que está sendo digitado)
      if (st.form && p.querySelector('.fa-form') && st.tab !== 'map') return;
      body().innerHTML = h;
      if (keepTxt) { var m = p.querySelector('.fa-msg'); m.textContent = keepTxt; m.className = keepCls; }
      if (st.tab === 'map') paintMap();
    }

    function online() {
      var me = U.MODE.uid, ps = players();
      var FL = FLIGHTS();
      var h = '<h3 class="fa-h">Voos abertos (' + FL.length + ')</h3>' + (FL.length ? '<div class="fa-cards">' + FL.map(function (f) {
        var x = flight(f), crew = ps.filter(function (q) { return q.flt === f.id; }).length;
        return '<div class="fh-card"><b>' + U.esc(f.name) + '</b> · ' + x.ac + ' · ' + crew + (crew === 1 ? ' pessoa' : ' pessoas') +
          '<div class="fh-muted" style="margin:4px 0 8px">' + U.esc(status(x.s)) + (f.nick ? ' · criado por ' + U.esc(f.nick) : '') + '</div>' +
          '<div class="fh-row"><button class="fh-btn" data-fa="follow" data-v="' + U.esc(f.id) + '"' + (x.s ? '' : ' disabled') + '>Acompanhar no mapa</button>' +
          '<button class="fh-btn" data-fa="reset" data-v="' + U.esc(f.id) + '">Encerrar voo</button></div></div>';
      }).join('') + '</div>' : '<p class="fh-muted">Nenhum voo aberto.</p>');
      if (st.form) h += formView();
      h += '<h3 class="fa-h">Jogadores online (' + ps.length + ')</h3>';
      if (!ps.length) return h + '<p class="fh-muted">Ninguém conectado agora.</p>';
      h += '<div style="overflow:auto"><table><thead><tr><th>Apelido</th><th>Onde</th><th>Função</th><th>Desde</th><th></th></tr></thead><tbody>';
      ps.forEach(function (x) {
        var role = x.pres.role ? (ROLE[x.pres.role] || x.pres.role) : x.pres.seat ? (ROLE[x.pres.seat] || x.pres.seat) : '—';
        var banned = st.bans[x.uid] && st.bans[x.uid].until > Date.now();
        h += '<tr><td>' + U.esc(nameOf(x.uid, x.pres)) + (x.uid === me ? ' <span class="fh-muted">(você)</span>' : '') + (banned ? ' <span class="fa-tag">banido</span>' : '') + '</td>' +
          '<td>' + (x.flt ? U.esc((fById(x.flt) || {}).name || 'Voo') : 'Menu') + '</td><td>' + U.esc(role) + '</td><td>' + (x.at ? new Date(x.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '') + '</td><td class="fh-row">' +
          (x.uid === me ? '' : '<button class="fh-btn" data-fa="kickf" data-v="' + U.esc(x.uid) + '">Expulsar</button><button class="fh-btn" data-fa="banf" data-v="' + U.esc(x.uid) + '">Banir</button>') +
          '<button class="fh-btn" data-fa="log1" data-v="' + U.esc(x.uid) + '">Diário</button></td></tr>';
      });
      return h + '</tbody></table></div><p class="fh-muted" style="margin-top:10px">Você vê apenas o apelido, o voo, a função e a posição do avião no jogo. O e-mail dos jogadores não aparece aqui.</p>';
    }

    function formView() {
      var f = st.form, nm = U.esc(nameOf(f.uid));
      if (f.kind === 'kick') return '<form class="fh-card fa-form" data-fa-form="kick"><b>Expulsar ' + nm + '</b><div class="fh-muted">A pessoa sai do voo na hora e volta para a tela de início. Ela pode entrar de novo.</div>' +
        '<label>Motivo (aparece para ela)</label><input name="why" maxlength="120"><div class="fh-row"><button class="fh-btn fh-pri" type="submit">Expulsar</button><button class="fh-btn" type="button" data-fa="cancel">Cancelar</button></div></form>';
      return '<form class="fh-card fa-form" data-fa-form="ban"><b>Banir ' + nm + '</b><div class="fh-muted">A pessoa sai na hora e não entra mais no multiplayer até o prazo acabar. Ela ainda pode voar sozinha.</div>' +
        '<label>Prazo</label><div class="fh-row" style="margin:4px 0 10px">' + BAN_T.map(function (t, i) { return '<label class="fa-radio"><input type="radio" name="t" value="' + i + '"' + (i === 1 ? ' checked' : '') + '> ' + t[0] + '</label>'; }).join('') + '</div>' +
        '<label>Motivo (aparece para ela)</label><input name="why" maxlength="120"><div class="fh-row"><button class="fh-btn fh-pri" type="submit">Banir</button><button class="fh-btn" type="button" data-fa="cancel">Cancelar</button></div></form>';
    }

    function codesView() {
      var used = {}, n = 0, free = 0;
      Object.keys(st.redeemed).forEach(function (h) { used[h] = st.redeemed[h]; });
      var rows = Object.keys(st.codes).map(function (h) { return [h, (st.codes[h] || {}).n || 0]; }).sort(function (a, b) { return a[1] - b[1]; });
      if (!rows.length) return '<p class="fh-muted">Nenhum código no banco ainda.</p>';
      var body = rows.map(function (r) {
        var u = used[r[0]]; n++; if (!u) free++;
        return '<tr><td>#' + r[1] + '</td><td>' + (u ? U.esc(nameOf(u)) + ' <span class="fh-muted">(' + U.esc(String(u).slice(0, 6)) + '…)</span>' : '<span class="fh-muted">livre</span>') + '</td><td>' +
          (u ? '<button class="fh-btn" data-fa="free" data-v="' + U.esc(r[0]) + '">Liberar</button>' : '') + '</td></tr>';
      }).join('');
      /* check-in de Wolf's Fang: só os já usados (os outros não têm nada para mostrar) */
      var tab = function (tit, cods, red, k) {
        var wt = Object.keys(cods).length, wu = Object.keys(red).filter(function (h) { return red[h]; });
        return !wt && !wu.length ? '' : '<h3 style="margin:22px 0 6px">' + tit + '</h3><p class="fh-muted">' + wt + ' códigos · ' + wu.length + ' em uso · ' + (wt - wu.length) + ' livres. Um jogador por código. "Liberar" tira o acesso daquele jogador e deixa o código livre de novo.</p>' +
          (wu.length ? '<div style="overflow:auto"><table><thead><tr><th>Nº</th><th>Usado por</th><th></th></tr></thead><tbody>' + wu.map(function (h) { return [h, (cods[h] || {}).n || 0]; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (r) {
            var u = red[r[0]];
            return '<tr><td>#' + r[1] + '</td><td>' + U.esc(nameOf(u)) + ' <span class="fh-muted">(' + U.esc(String(u).slice(0, 6)) + '…)</span></td><td><button class="fh-btn" data-fa="' + k + '" data-v="' + U.esc(r[0]) + '">Liberar</button></td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="fh-muted">Nenhum código usado ainda.</p>');
      };
      var wf = tab('Check-in de Wolf\'s Fang', st.wfcodes, st.wfred, 'freewf') + tab('Expedição Indonésia', st.excodes, st.exred, 'freeex');
      return '<p class="fh-muted">' + n + ' códigos · ' + (n - free) + ' em uso · ' + free + ' livres. Cada código vale para uma conta; a lista com os códigos fica só com você (o banco guarda só uma impressão de cada um). "Liberar" tira o acesso daquela conta e deixa o código ser usado por outra.</p>' +
        '<div style="overflow:auto"><table><thead><tr><th>Nº</th><th>Usado por</th><th></th></tr></thead><tbody>' + body + '</tbody></table></div>' + wf;
    }

    /* Registro de bordo enviado quando o app fechou sem querer (a cada 2 s: aeroporto, tela, fps, memória, erros). */
    function diagView() {
      var ids = Object.keys(st.diag).filter(function (k) { return st.diag[k] && st.diag[k].L; })
        .sort(function (a, b) { return (st.diag[b].at || 0) - (st.diag[a].at || 0); });
      if (!ids.length) return '<p class="fh-muted">Nenhuma falha registrada. Quando o app fecha sozinho, na próxima vez que a pessoa abrir ele envia aqui os últimos segundos antes de fechar.</p>';
      var tm = function (t) { return t ? new Date(t).toLocaleTimeString('pt-BR') : ''; };
      return '<p class="fh-muted">Últimos registros antes de o app fechar sozinho (um por conta, o mais recente).</p>' + ids.map(function (k) {
        var d = st.diag[k], dev = d.dev || {}, L = [].concat(d.L || []).slice(-10);
        return '<div class="fh-card" style="margin-bottom:10px"><b>' + U.esc(nameOf(k)) + '</b> <span class="fh-muted">fechou ' + (d.at ? new Date(d.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '?') + ' · ' + U.esc(d.ver || '') + '</span>' +
          '<div class="fh-muted" style="margin:4px 0">' + U.esc([dev.os, dev.gpu, dev.mem ? dev.mem + ' GB' : '', dev.scr].filter(Boolean).join(' · ') || JSON.stringify(dev).slice(0, 160)) + '</div>' +
          '<div style="overflow:auto"><table><thead><tr><th>Hora</th><th>Aeroporto</th><th>Tela</th><th>FPS</th><th>Geom.</th><th>Text.</th><th>Memória JS</th><th>Erro</th></tr></thead><tbody>' +
          L.map(function (e) { return '<tr><td>' + tm(e.t) + '</td><td>' + U.esc(e.ap || '') + (e.gnd ? '' : ' (no ar)') + '</td><td>' + U.esc(e.v || '') + '</td><td>' + U.esc(e.fps) + '</td><td>' + U.esc(e.geo) + '</td><td>' + U.esc(e.tex) + '</td><td>' + (e.hp >= 0 ? U.esc(e.hp) + ' MB' : '—') + '</td><td>' + U.esc(e.er || '') + '</td></tr>'; }).join('') +
          '</tbody></table></div></div>';
      }).join('');
    }

    function bansView() {
      var ids = Object.keys(st.bans).filter(function (k) { return st.bans[k] && st.bans[k].until > Date.now(); });
      if (!ids.length) return '<p class="fh-muted">Ninguém banido.</p>';
      return '<table><thead><tr><th>Apelido</th><th>Até</th><th>Motivo</th><th></th></tr></thead><tbody>' + ids.map(function (k) {
        var b = st.bans[k];
        return '<tr><td>' + U.esc(b.name || nameOf(k)) + '</td><td>' + (b.until > 4e12 ? 'sem prazo' : new Date(b.until).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })) + '</td><td>' + U.esc(b.why || '') + '</td>' +
          '<td><button class="fh-btn" data-fa="unban" data-v="' + U.esc(k) + '">Desbanir</button></td></tr>';
      }).join('') + '</tbody></table>';
    }

    function logsView() {
      if (st.pilots === null) {
        st.pilots = {};
        R('pilots').once('value').then(function (s) { st.pilots = s.val() || {}; draw(); }, fail);
        return '<p class="fh-muted">Carregando diários…</p>';
      }
      if (st.open) {
        var pl = st.pilots[st.open] || {}, ent = U.justo(Object.keys(pl.log || {}).map(function (k) { return pl.log[k]; })).sort(function (a, b) { return b.t0 - a.t0; });
        return '<button class="fh-link" data-fa="logs-back">← Todos os pilotos</button><h3 class="fa-h">' + U.esc(pl.name || nameOf(st.open)) + '</h3>' +
          (ent.length ? '<div style="overflow:auto"><table><thead><tr><th>Data</th><th>Avião</th><th>Rota</th><th>Voo</th><th>Pousos</th><th></th></tr></thead><tbody>' + ent.map(function (e) {
            return '<tr><td>' + new Date(e.t0).toLocaleDateString('pt-BR') + '</td><td>' + U.esc(e.ac) + '</td><td>' + U.esc(e.dep) + ' → ' + U.esc(e.arr) + '</td><td>' + U.hm(e.air) + '</td><td>' + (e.ldg || 0) + '</td>' +
              '<td><button class="fh-btn" data-fa="logdel" data-v="' + U.esc(e.id) + '">Apagar</button></td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="fh-muted">Nenhum voo no diário.</p>');
      }
      var ids = Object.keys(st.pilots);
      if (!ids.length) return '<p class="fh-muted">Nenhum diário salvo ainda.</p>';
      return '<table><thead><tr><th>Piloto</th><th>Horas</th><th>Voos</th><th></th></tr></thead><tbody>' + ids.map(function (k) {
        var pl = st.pilots[k] || {}, air = 0, n = 0;
        U.justo(Object.keys(pl.log || {}).map(function (i) { return pl.log[i]; })).forEach(function (e) { if (e.role !== 'P') { air += e.air || 0; n++; } });
        return '<tr><td>' + U.esc(pl.name || nameOf(k)) + '</td><td>' + U.hm(air) + '</td><td>' + n + '</td><td><button class="fh-btn" data-fa="log1" data-v="' + U.esc(k) + '">Ver</button></td></tr>';
      }).join('') + '</tbody></table>';
    }

    function noticeView() {
      var n = st.notice;
      return '<form class="fh-card fa-form" data-fa-form="notice" style="max-width:560px"><b>Aviso para todos</b><div class="fh-muted">Aparece no topo da tela de todo mundo, também no meio do voo, por até 24 horas ou até a pessoa tocar em OK.</div>' +
        '<label>Mensagem</label><input name="m" maxlength="300" placeholder="Ex.: Servidor em manutenção às 22h"><div class="fh-row"><button class="fh-btn fh-pri" type="submit">Enviar aviso</button>' +
        (n && n.msg ? '<button class="fh-btn" type="button" data-fa="noticedel">Apagar aviso atual</button>' : '') + '</div>' +
        (n && n.msg ? '<p class="fh-muted" style="margin-top:10px">Aviso atual: “' + U.esc(n.msg) + '” (' + new Date(n.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + ')</p>' : '') + '</form>';
    }

    function mapView() {
      var h = '<div class="fa-mapwrap"><canvas class="fa-map"></canvas></div><div class="fh-row" style="margin-top:8px">' +
        '<button class="fh-btn' + (!st.follow ? ' fh-pri' : '') + '" data-fa="follow" data-v="">Mapa inteiro</button>' +
        FLIGHTS().map(function (f) { var x = flight(f); return '<button class="fh-btn' + (st.follow === f.id ? ' fh-pri' : '') + '" data-fa="follow" data-v="' + U.esc(f.id) + '"' + (x.s ? '' : ' disabled') + '>' + U.esc(f.name) + '</button>'; }).join('') + '</div>';
      if (st.follow && fById(st.follow)) {
        var x = flight(fById(st.follow)), s = x.s;
        if (s) h += '<div class="fh-card" style="margin-top:8px"><b>' + U.esc(x.f.name) + ' · ' + x.ac + '</b><div class="fa-tele">' +
          [['Altitude', Math.round(s.alt || 0) + ' ft'], ['Velocidade', Math.round(s.ias || 0) + ' kt'], ['Proa', String(Math.round(((s.hdg || 0) % 360 + 360) % 360)).padStart(3, '0') + '°'],
            ['Razão', Math.round(s.vs || 0) + ' ft/min'], ['Situação', s.gnd ? 'No solo' : 'No ar'], ['Perto de', near(s) || '—']].map(function (r) {
            return '<div><span class="fh-muted">' + r[0] + '</span><b>' + U.esc(r[1]) + '</b></div>';
          }).join('') + '</div></div>';
      }
      return h;
    }

    function paintMap() {
      var cv = p.querySelector('.fa-map'); if (!cv) return;
      var W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr;
      var g = cv.getContext('2d'); g.scale(dpr, dpr);
      var apts = (window.__fsHook && window.__fsHook.apts && window.__fsHook.apts()) || {};
      var fs = FLIGHTS().map(flight).filter(function (x) { return x.s; });
      var c, span;
      if (st.follow && fById(st.follow)) { var fx = flight(fById(st.follow)); c = fx.s ? [fx.s.lat, fx.s.lon] : [-15, -50]; span = 4; }
      else { c = [-15, -50]; span = 42; }
      var k = Math.cos(c[0] * Math.PI / 180), sc = Math.min(W / (span * k * 1.25), H / span);
      function P(lat, lon) { return [W / 2 + (lon - c[1]) * k * sc, H / 2 - (lat - c[0]) * sc]; }
      g.fillStyle = '#0b1622'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#ffffff12'; g.lineWidth = 1;
      var step = span > 20 ? 10 : span > 6 ? 2 : 1;
      for (var la = Math.floor((c[0] - span) / step) * step; la <= c[0] + span; la += step) { var a = P(la, c[1] - span * 3), b = P(la, c[1] + span * 3); g.beginPath(); g.moveTo(0, a[1]); g.lineTo(W, b[1]); g.stroke(); }
      for (var lo = Math.floor((c[1] - span * 3) / step) * step; lo <= c[1] + span * 3; lo += step) { var q = P(c[0], lo); g.beginPath(); g.moveTo(q[0], 0); g.lineTo(q[0], H); g.stroke(); }
      g.font = '11px system-ui,sans-serif'; g.textBaseline = 'middle';
      Object.keys(apts).forEach(function (icao) {
        var d = apts[icao]; if (!d) return; var pt = P(d[1], d[2]);
        if (pt[0] < -20 || pt[0] > W + 20 || pt[1] < -20 || pt[1] > H + 20) return;
        g.fillStyle = '#8fb3cf'; g.beginPath(); g.arc(pt[0], pt[1], 2.5, 0, 7); g.fill();
        g.fillStyle = '#8fb3cf99'; g.fillText(icao, pt[0] + 5, pt[1]);
      });
      fs.forEach(function (x) {
        var pt = P(x.s.lat, x.s.lon), hd = (x.s.hdg || 0) * Math.PI / 180;
        g.save(); g.translate(pt[0], pt[1]); g.rotate(hd);
        g.fillStyle = st.follow === x.f.id ? '#ffc857' : '#5cc8ff';
        g.beginPath(); g.moveTo(0, -10); g.lineTo(6, 7); g.lineTo(0, 4); g.lineTo(-6, 7); g.closePath(); g.fill(); g.restore();
        g.fillStyle = '#e8eef4'; g.font = '600 12px system-ui,sans-serif';
        g.fillText(x.f.name + ' · ' + (x.s.gnd ? 'solo' : (x.s.alt >= 18e3 ? 'FL' + Math.round(x.s.alt / 100) : Math.round(x.s.alt) + ' ft')), pt[0] + 12, pt[1] - 10);
      });
      if (!fs.length) { g.fillStyle = '#ffffff88'; g.font = '14px system-ui,sans-serif'; g.fillText('Nenhum voo carregado agora.', 16, 22); }
    }

    /* ---------- eventos ---------- */
    p.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-fa]'); if (!b) return;
      var a = b.getAttribute('data-fa'), v = b.getAttribute('data-v');
      if (a === 'tab') { st.tab = v; st.form = null; st.open = null; render(); return; }
      if (a === 'cancel') { st.form = null; render(); return; }
      if (a === 'kickf' || a === 'banf') { st.form = { kind: a === 'kickf' ? 'kick' : 'ban', uid: v }; st.tab = 'online'; render(); var i = p.querySelector('.fa-form input[name=why]'); if (i) i.focus(); return; }
      if (a === 'follow') { st.follow = v || null; st.tab = 'map'; render(); return; }
      if (a === 'reset') {
        var F = fById(v); if (!F) return;
        if (players().some(function (x) { return x.flt === v && x.uid === U.MODE.uid; })) { msg('Você está dentro deste voo. Saia dele (Sair do voo) antes de encerrar.'); return; }
        if (!confirm('Encerrar o voo "' + F.name + '"? Quem estiver nele volta para a tela de início e o voo some da lista.')) return;
        // tira a tripulação primeiro; senão o aparelho de quem ficou grava o voo de volta
        var crew = players().filter(function (x) { return x.flt === v && x.uid !== U.MODE.uid; });
        Promise.all(crew.map(function (x) { return kick(x.uid, 'Voo encerrado pelo admin'); })).then(function () {
          return new Promise(function (ok) { setTimeout(ok, 3000); });
        }).then(function () { return F.k ? R('fd/' + F.k).remove() : null; })
          .then(function () { return R('fkeys/' + v).remove(); })
          .then(function () { return R('flights/' + v).remove(); })
          .then(function () { msg('Voo encerrado.', true); }, fail);
        return;
      }
      if (a === 'free') {
        var who = st.redeemed[v];
        if (!confirm('Liberar o código? A conta ' + nameOf(who) + ' perde o acesso ao multiplayer e o código pode ser usado por outra conta.')) return;
        R('access/' + who).remove().then(function () { return R('redeemed/' + v).remove(); }).then(function () { msg('Código liberado.', true); }, fail);
        return;
      }
      if (a === 'freewf' || a === 'freeex') {
        var ex = a === 'freeex', wh = (ex ? st.exred : st.wfred)[v]; if (!wh) return;
        if (!confirm('Liberar este código? ' + nameOf(wh) + ' perde o acesso à experiência ' + (ex ? 'da Indonésia' : 'de Wolf\'s Fang') + ' e o código pode ser usado por outro jogador.')) return;
        R((ex ? 'exaccess/' : 'wfaccess/') + wh).remove().then(function () { return R((ex ? 'exred/' : 'wfred/') + v).remove(); }).then(function () { msg('Código liberado.', true); }, fail);
        return;
      }
      if (a === 'unban') { R('bans/' + v).remove().then(function () { msg('Banimento retirado.', true); }, fail); return; }
      if (a === 'log1') { st.tab = 'logs'; st.open = v; if (st.pilots === null) logsView(); render(); return; }
      if (a === 'logs-back') { st.open = null; render(); return; }
      if (a === 'logdel') {
        if (!confirm('Apagar este voo do diário do piloto?')) return;
        R('pilots/' + st.open + '/log/' + v).remove().then(function () { delete st.pilots[st.open].log[v]; msg('Voo apagado do diário.', true); render(); }, fail); return;
      }
      if (a === 'noticedel') { R('notice').remove().then(function () { msg('Aviso apagado.', true); }, fail); }
    });
    p.addEventListener('submit', function (ev) {
      var f = ev.target.closest('[data-fa-form]'); if (!f) return; ev.preventDefault();
      var kind = f.getAttribute('data-fa-form');
      if (kind === 'notice') {
        var m = f.m.value.trim(); if (!m) return;
        R('notice').set({ msg: m, at: TS, by: U.nick() }).then(function () { msg('Aviso enviado para todos.', true); f.m.value = ''; }, fail); return;
      }
      var uid = st.form && st.form.uid, why = f.why.value.trim(); if (!uid) return;
      var job = kind === 'kick' ? kick(uid, why) : ban(uid, BAN_T[+(f.querySelector('input[name=t]:checked') || { value: 1 }).value][1], why);
      job.then(function () { st.form = null; render(); msg(kind === 'kick' ? 'Jogador expulso.' : 'Jogador banido.', true); }, fail);
    });
    window.addEventListener('resize', function () { if (p.isConnected && st.tab === 'map') paintMap(); });
  }

  var CSS = '#fsh .fa .fa-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}' +
    '#fsh .fa .fa-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:10px}' +
    '#fsh .fa .fa-h{font-size:15px;margin:14px 0 6px}#fsh .fa .fa-tag{background:#ff8a7a33;color:#ffb4a8;border-radius:6px;padding:1px 6px;font-size:11px}' +
    '#fsh .fa td.fh-row{flex-wrap:nowrap}#fsh .fa td .fh-btn{padding:6px 10px;font-size:13px}' +
    '#fsh .fa .fa-form{margin:0 0 10px;max-width:560px}#fsh .fa .fa-radio{display:inline-flex;gap:6px;align-items:center;opacity:1;font-size:14px;background:#ffffff0d;border-radius:10px;padding:6px 10px}' +
    '#fsh .fa .fa-radio input{width:auto;margin:0}' +
    '#fsh .fa .fa-mapwrap{height:min(60vh,520px);min-height:220px;border-radius:14px;overflow:hidden;border:1px solid #ffffff1a}#fsh .fa .fa-map{width:100%;height:100%;display:block}' +
    '#fsh .fa .fa-tele{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:8px}#fsh .fa .fa-tele span{display:block;font-size:12px}#fsh .fa .fa-tele b{font-variant-numeric:tabular-nums}' +
    '#fsh .fa button[disabled]{opacity:.4}';
  function boot() { var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
  if (document.head) boot(); else document.addEventListener('DOMContentLoaded', boot);
  window.__fsAdmin = { open: open };
})();
