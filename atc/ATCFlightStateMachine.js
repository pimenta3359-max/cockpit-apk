/* ATC por voz: máquina de estados. 4 perfis (IFR, VFR, helicóptero, aeródromo sem controle) e 4 módulos transversais.
   Determinística: a mesma entrada no mesmo estado dá a mesma resposta. Sem DOM, sem three.js, sem rede. */
import { resolveATCProfile } from './ATCConfig.js';
import { brg, dif, distNm } from './ATCWorldContext.js';

export const PHASES = ['ATIS_DEP', 'CLEARANCE', 'PUSH_START', 'TAXI_OUT', 'TAKEOFF', 'DEPARTURE', 'CRUISE', 'ATIS_ARR', 'APPROACH', 'LANDING', 'TAXI_IN'];
const fresh = () => ({ on: 0, prof: '', phase: '', dep: '', arr: '', rw: '', rwA: '', sid: '', star: '', iac: '', sq: '', alt: 0, spd: 0, hdg: -1, clr: {}, exp: null, expId: '', expU: null, after: '', errs: 0, last: null, next: null, seen: {}, em: 0, holdX: '', dev: 0, qnh: 0, done: {} });
const km = (a, b) => a && b && Math.abs(a.freq - b.freq) <= 5;

/* rótulos dos botões: [português, inglês] */
const LAB = {
  atis: ['Ouvir ATIS', 'Listen to ATIS'], checkin: ['Chamar', 'Check in'], req_clearance: ['Pedir autorização', 'Request clearance'], req_pdc: ['Autorização por texto (PDC)', 'Clearance by text (PDC)'],
  req_push: ['Pedir push e acionamento', 'Request push and start'], req_start: ['Pedir acionamento', 'Request start-up'], req_taxi: ['Pedir táxi', 'Request taxi'], req_taxi_vfr: ['Táxi, voo visual', 'Taxi, VFR'], req_svfr: ['Pedir VFR especial', 'Request special VFR'],
  ready: ['Pronto para decolagem', 'Ready for departure'], req_lineup: ['Pedir para alinhar', 'Request line up'], rto: ['Decolagem abortada', 'Take-off aborted'], req_cross: ['Cruzar a pista', 'Cross runway'],
  req_level: ['Pedir nível de cruzeiro', 'Request cruise level'], req_descent: ['Pedir descida', 'Request descent'], req_direct: ['Pedir direto', 'Request direct'], req_dev: ['Desvio por mau tempo', 'Weather deviation'], clear_wx: ['Livre do mau tempo', 'Clear of weather'],
  req_approach: ['Pedir aproximação', 'Request approach'], established: ['Estabelecido', 'Established'], req_land: ['Pedir pouso', 'Request landing'], req_tng: ['Toque e arremetida', 'Touch and go'], go_around: ['Arremetendo', 'Going around'],
  req_taxi_in: ['Pista livre, pedir táxi', 'Vacated, request taxi'], req_gnd: ['Encerrar', 'Close down'], rep_downwind: ['Perna do vento', 'Downwind'], rep_base: ['Perna base', 'Base'], rep_final: ['Na final', 'Final'], inbound: ['Para pouso visual', 'Inbound, VFR'], leave: ['Livrando a zona', 'Leaving the zone'],
  heli_taxi: ['Pedir táxi aéreo', 'Request air taxi'], heli_dep: ['Pedir decolagem', 'Request departure'], heli_in: ['Pouso no heliponto', 'Inbound to helipad'],
  divert: ['Alternar', 'Divert'], mayday: ['MAYDAY', 'MAYDAY'], panpan: ['PAN PAN', 'PAN PAN'], emerg_end: ['Cancelar emergência', 'Cancel emergency'], radio_check: ['Teste de rádio', 'Radio check'], readback: ['Cotejar', 'Read back'], say_again: ['Repita', 'Say again'],
  cpdlc_level: ['Pedir nível por texto', 'Level by CPDLC'], phone: ['Pronto para copiar', 'Ready to copy'], traffic_sight: ['Tráfego à vista', 'Traffic in sight'], tune: ['Sintonizar', 'Tune']
};
/* órgão de cada pedido */
const ORG = { req_clearance: 'DELIVERY', req_pdc: 'DELIVERY', req_push: 'GROUND', req_start: 'GROUND', req_taxi: 'GROUND', req_taxi_vfr: 'GROUND', req_taxi_in: 'GROUND', req_gnd: 'GROUND', ready: 'TOWER', req_lineup: 'TOWER', rto: 'TOWER', req_land: 'TOWER', req_tng: 'TOWER', rep_downwind: 'TOWER', rep_base: 'TOWER', rep_final: 'TOWER', heli_dep: 'TOWER', leave: 'TOWER', req_svfr: 'TOWER', req_approach: 'APPROACH', established: 'APPROACH' };
const GLOBAL = new Set(['mayday', 'panpan', 'emerg_end', 'go_around', 'rto', 'say_again', 'radio_check', 'phone', 'roger', 'traffic_sight']);

export class ATCFlightStateMachine {
  constructor(world, phr, emit) { this.w = world; this.ph = phr; this.emit = emit; this.S = fresh(); this.rnd = 0; }
  reset() { this.S = fresh(); }
  get state() { return this.S; }

  /* ---- fala do controlador ---- */
  say(id, p, u, after) {
    const S = this.S, lang = this.w.lang(u.icao); if (p.ta === undefined) p.ta = this.w.ta(u.icao);
    const m = this.ph.build(id, p, lang, resolveATCProfile(u.icao, u.fac, this.w.forceEnglish));
    return this.send(m, u, after);
  }
  send(m, u, after, keep) {
    const S = this.S; m.unit = u; m.icao = u.icao;
    if (!keep) {
      S.last = { text: m.text, spokenText: m.spokenText, lang: m.lang, voiceProfile: m.voiceProfile, unit: u, channel: m.channel, phraseId: m.phraseId };
      if (m.expectedReadback) { S.exp = m.expectedReadback; S.expId = m.phraseId; S.expU = { icao: u.icao, fac: u.fac, freq: u.freq }; S.errs = 0; S.after = after || ''; S.lk = m.channel; }
      else if (after) this.go(after);
    }
    this.emit('msg', m); return m;
  }
  go(ph) { const S = this.S; if (!ph) return; if (S.phase !== ph) { S.phase = ph; S.done.ph = 0; this.emit('state'); } }
  drop() { const S = this.S; S.exp = null; S.after = ''; S.errs = 0; }
  handoff(fac, ic, u, after) { const n = this.w.unit(ic, fac); if (!n) { this.go(after); return; } const S = this.S; S.next = { icao: ic, fac, freq: n.freq }; if (u && !km(u, n)) this.say('CONTACT', { un: n.name, freq: n.freq }, u, after); else this.go(after); }

  /* começa pelo que a aeronave está fazendo agora */
  begin() {
    const S = this.S, w = this.w, t = w.tel, P = w.plan(); S.on = 1; S.dep = P.dep || w.nearest(); S.arr = P.arr || '';
    if (t.onGround) S.dep = w.nearest() || S.dep;
    S.prof = w.heli ? 'HELI' : S.arr && S.arr !== S.dep ? 'IFR' : 'VFR';
    if (t.onGround) S.phase = this.onRunway(S.dep) ? 'TAKEOFF' : 'ATIS_DEP';
    else if (S.prof === 'IFR') { const d = w.distTo(S.arr); S.phase = d < 45 ? 'APPROACH' : t.aglFt < 12000 && w.distTo(S.dep) < 40 ? 'DEPARTURE' : 'CRUISE'; S.alt = S.phase === 'CRUISE' ? Math.round(t.altFt / 1000) * 1000 : 0; }
    else S.phase = 'CRUISE';
    if (S.phase === 'TAKEOFF') { const r = this.onRunway(S.dep), h = Math.abs(dif(t.hdgDeg, r.hdg)) < 90; S.rw = h ? r.a : r.b; }
  }
  onRunway(ic) { const a = this.w.apt(ic); if (a) for (const r of a.rw) if (this.w.toRunway(r, this.w.tel.lat, this.w.tel.lon) < 2) return r; return null; }
  sync() { /* plano mudou ou trocou de aeronave */
    const S = this.S, P = this.w.plan(); if (!S.on) return; if (P.arr !== S.arr && !S.em && !S.done.alt) { S.arr = P.arr || ''; if (S.prof !== 'HELI') S.prof = S.arr && S.arr !== S.dep ? 'IFR' : S.prof === 'IFR' ? 'VFR' : S.prof; }
    if (this.w.heli !== (S.prof === 'HELI')) { const on = S.on; this.S = fresh(); if (on) this.begin(); }
  }
  depRw() { const S = this.S, P = this.w.plan(); if (!S.rw) { const r = this.w.runway(S.dep, P.depRw); S.rw = r ? r.id : ''; } return S.rw; }
  arrRw() { const S = this.S, P = this.w.plan(); if (!S.rwA) { const r = this.w.runway(S.arr || S.dep, P.arrRw); S.rwA = r ? r.id : ''; } return S.rwA; }
  squawk() { /* código fixo por voo e por hora, sem repetir os reservados */
    let n = 0; const s = this.ph.cs.text + this.S.dep + new Date(this.w.raw.now()).getUTCHours(); for (let i = 0; i < s.length; i++) n = Math.imul(n, 31) + s.charCodeAt(i) >>> 0;
    let c = ''; for (let i = 0; i < 4; i++) { c += n % 8; n = Math.floor(n / 8); } return /^(7[567]00|1200|[2670]000|0\d)/.test(c) ? '4' + c.slice(1, 3) + '1' : c;
  }
  ini(ic) { const a = this.w.apt(ic), e = a ? a.el : 0, P = this.w.plan(); return Math.min(P.crz || 35000, Math.ceil((e + 5000) / 1000) * 1000 + (e > 2000 ? 1000 : 0)); }
  trfTxt() { const w = this.w; return S => 0; }

  /* ---- entrada do piloto ---- */
  handle(it, e, u) {
    const S = this.S, w = this.w; e = e || {}; if (!S.on) this.begin();
    if (!u && (it === 'mayday' || it === 'panpan')) u = w.unit(w.nearest(), 'APPROACH') || w.center();
    if (!u) return 'nostation';
    S.seen[u.icao + u.fac] = 1;
    if (it === 'say_again') return this.again(e, u);
    if (u.fac === 'ATIS') return 'atis';
    if (S.next && km(u, S.next)) S.next = null;
    if (u.fac === 'UNICOM') return this.blind(it);
    /* cotejamento pendente */
    if (S.exp && !GLOBAL.has(it)) {
      if (S.expU && !km(S.expU, u)) this.drop();
      else if (it === 'readback' || e.any) return this.readback(e, u);
      else return this.rbErr(Object.keys(S.exp).filter(k => k !== 'ta'), u);
    }
    if (it === 'readback') return this.say('ROGER', {}, u);
    if (it === 'garbled') return this.say('GARBLED', { semCs: !e.callsign }, u);
    const f = this['on_' + it];
    if (u.fac === 'AFIS' && !GLOBAL.has(it)) return this.afis(it, u);
    /* pedido no órgão errado */
    if (ORG[it] && !GLOBAL.has(it)) {
      const ic = this.field(it), al = w.unit(ic, ORG[it]), ok = al && km(al, u) || ORG[it] === 'DELIVERY' && km(w.unit(ic, 'GROUND'), u) || ORG[it] === 'GROUND' && km(w.unit(ic, 'APRON'), u) || (it === 'req_svfr' || it === 'req_clearance') && ['GROUND', 'TOWER'].includes(u.fac) || it === 'req_approach' && u.fac === 'CENTER' && !al;
      if (!ok && al) { S.next = { icao: ic, fac: ORG[it], freq: al.freq }; return this.say('WRONG_UNIT', { un: al.name, freq: al.freq }, u); }
    }
    if (f) return f.call(this, e, u);
    return this.say('ROGER', {}, u);
  }
  field(it) { const S = this.S; return S.prof === 'HELI' ? this.w.nearest() : ['LANDING', 'TAXI_IN', 'APPROACH', 'ATIS_ARR'].includes(S.phase) ? S.arr || this.w.nearest() : this.w.tel.onGround ? S.dep : S.arr || S.dep; }
  no(u, pt, en) { return this.say('NOT_YET', { pq: u.lang === 'pt' ? pt : en }, u); }

  /* ---- cotejamento: 6 itens obrigatórios ---- */
  check(e) {
    const x = this.S.exp, bad = [], n = e.nums || []; if (!x) return bad;
    const has = v => n.includes(String(v)), V = { tkof: /decol|take ?off|departure/, land: /pous|land/, tng: /toque|touch/, lineup: /alinh|line ?up|lining/, lineupc: /alinh|line ?up|lining/, cross: /cruz|cross/, hold: /mant|hold|aguard|short/ };
    for (const k in x) {
      if (k === 'ta') continue; const v = x[k];
      if (k === 'act') { if (!V[v].test(e.raw || '')) bad.push(k); }
      else if (k === 'runway') { if (!(e.runways || []).includes(v) && !(x.act === 'land' && !v)) bad.push(k); }
      else if (k === 'holdX') { if (!(e.runways || []).includes(v) || !/mant|hold|antes|short/.test(e.raw || '')) bad.push(k); }
      else if (k === 'altitude') { const a = e.flightLevel ? e.flightLevel * 100 : e.altitudeFt; if (a ? Math.abs(a - v) > 50 : !has(v) && !has(Math.round(v / 100)) && !has(String(Math.round(v / 100)).padStart(3, '0'))) bad.push(k); }
      else if (k === 'qnh') { if (e.qnh ? e.qnh !== v : !has(v)) bad.push(k); }
      else if (k === 'squawk') { if (e.squawk ? e.squawk !== v : !has(v)) bad.push(k); }
      else if (k === 'freq') { if (!e.frequency || Math.abs(e.frequency - v) > 5) bad.push(k); }
      else if (k === 'heading') { if (e.headingDeg === undefined ? !has(String(v).padStart(3, '0')) && !has(v) : Math.abs(dif(e.headingDeg, v)) > 1) bad.push(k); }
      else if (k === 'speed') { if (e.speedKt ? e.speedKt !== v : !has(v)) bad.push(k); }
    }
    return bad;
  }
  validateReadback(e) { return this.check(e); }
  readback(e, u) {
    const S = this.S, bad = e.auto ? [] : this.check(e); if (bad.length) return this.rbErr(bad, u);
    const id = S.expId, af = S.after, x = S.exp; this.drop(); S.ok = id; this.emit('rbok', { id, x });
    if (x.freq) this.emit('standby', x.freq); if (x.squawk) this.emit('squawk', x.squawk);
    if (id === 'CLR' || id === 'PDC') {
      const g = this.w.unit(S.dep, 'GROUND'), mesmo = km(g, u); S.next = mesmo ? null : { icao: S.dep, fac: 'GROUND', freq: g.freq };
      this.say('RB_OK', { mais: f => mesmo ? f.pt ? 'Reporte pronto para o acionamento.' : 'Report ready for start-up.' : f.pt ? `Para o acionamento chame ${g.name}, ${f.fq(g.freq)}.` : `For start-up contact ${g.name}, ${f.fq(g.freq)}.` }, u);
    } else if (id === 'SVFR' || id === 'DIVERT') this.say('RB_OK', {}, u);
    this.go(af); return 'ok';
  }
  rbErr(bad, u) {
    const S = this.S; S.errs++; const x = S.exp, lk = S.last, lang = this.w.lang(u.icao);
    const m = this.ph.build('RB_BAD', { itens: this.ph.items(x, bad), ta: x.ta }, lang, resolveATCProfile(u.icao, u.fac, this.w.forceEnglish)); this.send(m, u, '', true); S.last = lk;
    if (S.errs >= 2) { const r = this.ph.readback(x, lang); this.emit('hint', { expectedText: r.text, quickConfirmPayload: { intent: 'readback', auto: true } }); }
    return 'rberr';
  }
  again(e, u) {
    const S = this.S, lang = u.lang, k = e.repeatTarget, wx = this.w.wx(u.icao);
    if (k) {
      const x = S.exp || {}, v = { qnh: x.qnh || wx.qnh, runway: x.runway || this.depOrArr(), altitude: x.altitude || S.alt, squawk: x.squawk || S.sq, freq: x.freq || S.next && S.next.freq, heading: x.heading, speed: x.speed }[k], ta = this.w.ta(u.icao);
      if (k === 'wind' || v) { const g = k === 'wind' ? f => f.wind(wx.wind) : this.ph.items({ [k]: v, ta }, [k]); return this.send(this.ph.build('PART', { itens: g }, lang, resolveATCProfile(u.icao, u.fac, this.w.forceEnglish)), u, '', true); }
    }
    const l = S.last; if (!l) return this.say('GARBLED', {}, u);
    const cs = this.ph.cs, pt = l.lang === 'pt', lower = s => s.replace(/^(\S+\s?)/, a => a), tira = (s, c) => s.startsWith(c + ', ') ? s.slice(c.length + 2) : s;
    const up = s => s.charAt(0).toUpperCase() + s.slice(1), csF = cs[l.lang] || cs.text;
    this.emit('msg', { phraseId: 'SAY_AGAIN', n: 0, text: `${pt ? 'Repito' : 'I say again'}, ${cs.text}, ${tira(l.text, cs.text)}`, spokenText: `${pt ? 'Repito' : 'I say again'}, ${csF}, ${tira(l.spokenText || l.text, up(csF)).replace(new RegExp('^' + csF.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ', ', 'i'), '')}`, lang: l.lang, voiceProfile: l.voiceProfile, unit: l.unit, icao: l.unit.icao, channel: 'VOICE', rateMultiplier: .9, expectedReadback: null, audioTokens: [] });
    return 'again';
  }
  depOrArr() { const S = this.S; return ['ATIS_ARR', 'APPROACH', 'LANDING', 'TAXI_IN'].includes(S.phase) ? this.arrRw() : this.depRw(); }

  /* ---- trilha principal ---- */
  on_checkin(e, u) {
    const S = this.S, w = this.w, t = w.tel, P = w.plan();
    if (S.em) return this.say('ROGER', {}, u);
    if (t.onGround) return this.say('CHECK_OK', { un: u.name }, u);
    if (S.prof !== 'IFR') return S.prof === 'HELI' ? this.on_heli_in(e, u) : this.on_inbound(e, u);
    if (u.fac === 'DEPARTURE' || u.fac === 'APPROACH') {
      if (['TAKEOFF', 'DEPARTURE', 'TAXI_OUT'].includes(S.phase)) { const a = Math.min(P.crz || 35000, 19000, Math.max(this.ini(S.dep) + 4000, 12000)); S.alt = a; S.done.radar = 1; S.phase = 'DEPARTURE'; return this.say('RADAR_CLIMB', { altitude: a, sid: S.sid }, u); }
      return this.arrInfo(u);
    }
    if (u.fac === 'CENTER') {
      if (S.phase === 'ATIS_ARR' || S.phase === 'APPROACH') return this.say('LEVEL', { altitude: S.alt || Math.round(t.altFt / 1000) * 1000 }, u);
      const c = P.crz || 35000; S.done.ctr = 1;
      if (t.altFt < c - 800) { S.alt = c; return this.say('CLIMB', { altitude: c }, u, 'CRUISE'); }
      S.alt = S.alt || Math.round(t.altFt / 1000) * 1000; return this.say('ENR', { altitude: S.alt }, u, 'CRUISE');
    }
    if (u.fac === 'TOWER') return this.landing(u, false);
    return this.say('CHECK_OK', { un: u.name }, u);
  }
  clearance(u, dl) {
    const S = this.S, w = this.w, P = w.plan();
    if (!S.arr || !w.apt(S.arr)) return this.no(u, 'Plano de voo sem destino. Preencha origem e destino no FMS, ou solicite táxi para voo visual.', 'No destination on file. Enter origin and destination in the FMS, or request VFR taxi.');
    S.prof = 'IFR'; S.rw = ''; this.depRw(); S.sid = w.raw.sid(S.dep, S.rw) || ''; S.sq = this.squawk(); S.alt = this.ini(S.dep); S.phase = 'CLEARANCE';
    this.emit('plan', { drw: S.rw, sid: S.sid }); const p = { dest: w.city(S.arr), icao: S.arr, sid: S.sid, runway: S.rw, altitude: S.alt, squawk: S.sq, info: w.wx(S.dep).letter, crz: P.crz || 35000, ta: w.ta(S.dep) };
    if (dl) return this.send(this.ph.pdc(p), u, 'PUSH_START'); return this.say('CLR', p, u, 'PUSH_START');
  }
  on_req_clearance(e, u) { return this.clearance(u, false); }
  on_req_pdc(e, u) { return this.clearance(u, true); }
  on_req_push(e, u) {
    const S = this.S; if (S.prof === 'IFR' && !S.sq) return this.need(u); S.phase = 'PUSH_START'; return this.say(this.w.raw.nosein() ? 'PUSH' : 'START', { qnh: this.w.wx(S.dep).qnh }, u, 'TAXI_OUT');
  }
  on_req_start(e, u) { const S = this.S; if (S.prof === 'IFR' && !S.sq) return this.need(u); S.phase = 'PUSH_START'; return this.say('START', { qnh: this.w.wx(S.dep).qnh }, u, 'TAXI_OUT'); }
  need(u) { const d = this.w.unit(this.S.dep, 'DELIVERY'); if (km(d, u)) return this.no(u, 'Solicite primeiro a autorização de plano.', 'Request your clearance first.'); this.S.next = { icao: this.S.dep, fac: 'DELIVERY', freq: d.freq }; return this.say('WRONG_UNIT', { un: d.name, freq: d.freq }, u); }
  on_req_taxi(e, u) {
    const S = this.S, w = this.w, t = w.tel; if (['LANDING', 'TAXI_IN'].includes(S.phase)) return this.on_req_taxi_in(e, u); if (S.prof === 'HELI') return this.on_heli_taxi(e, u);
    if (S.prof === 'IFR' && !S.sq) return this.need(u); const r = w.rwy(S.dep, this.depRw()); if (!r) return this.say('ROGER', {}, u);
    const x = w.crossing(S.dep, t.lat, t.lon, r.lat, r.lon, S.rw); S.holdX = x ? x.id : ''; S.clr = {}; S.done.twr = 0;
    return this.say('TAXI', { runway: S.rw, via: w.raw.taxi(S.dep, t, r), holdX: S.holdX, qnh: w.wx(S.dep).qnh }, u, 'TAXI_OUT');
  }
  on_req_taxi_vfr(e, u) {
    const S = this.S, x = this.w.wx(S.dep); if (!x.vmc) return this.say('VMC_NO', {}, u); S.prof = this.w.heli ? 'HELI' : 'VFR'; return this.on_req_taxi(e, u);
  }
  on_req_svfr(e, u) {
    const S = this.S, ic = this.w.tel.onGround ? S.dep : u.icao, x = this.w.wx(ic); if (x.vis < 1500 && !this.w.heli) return this.no(u, 'Visibilidade abaixo do mínimo para VFR especial.', 'Visibility below special VFR minima.');
    S.prof = this.w.heli ? 'HELI' : 'VFR'; S.done.sv = 1; const a = this.w.apt(ic); S.alt = 0; return this.say('SVFR', { altitude: Math.ceil(((a ? a.el : 0) + 1000) / 500) * 500, runway: this.w.tel.onGround ? this.depRw() : (this.w.runway(ic) || {}).id, qnh: x.qnh }, u, this.w.tel.onGround ? 'PUSH_START' : 'LANDING');
  }
  on_req_cross(e, u) {
    const S = this.S, id = S.holdX; if (!id) return this.say('ROGER', {}, u); const ic = this.field('req_taxi'), o = this.w.occupied(ic, id);
    if (o) return this.say('HOLDSHORT', { runway: id, trf: f => f.pt ? 'tráfego ' + (o === 'rwy' ? 'na pista' : 'na final') : 'traffic ' + (o === 'rwy' ? 'on the runway' : 'on final') }, u);
    (S.clr.x = S.clr.x || []).push(id); S.holdX = ''; return this.say('CROSS', { runway: id }, u);
  }
  takeoff(u, line) {
    const S = this.S, w = this.w, id = this.depRw(), o = w.occupied(S.dep, id), x = w.wx(S.dep); S.phase = 'TAKEOFF';
    if (o === 'rwy') { S.clr.wait = 1; return this.say('HOLDSHORT', { runway: id, trf: f => f.pt ? 'tráfego na pista' : 'traffic on the runway' }, u); }
    if (o === 'final') { S.clr.ln = S.clr.wait = 1; return this.say('LINEUP_COND', { runway: id }, u); }
    if (line) { S.clr.ln = S.clr.wait = 1; S.done.lnT = w.raw.now(); return this.say('LINEUP', { runway: id }, u); }
    S.clr.ln = S.clr.tk = 1; S.clr.wait = 0; return this.say(S.prof === 'IFR' ? 'TKOF' : 'TKOF_VFR', { wind: x.wind, runway: id, leave: S.prof === 'VFR' && !!S.arr }, u);
  }
  on_ready(e, u) {
    const S = this.S; if (S.prof === 'HELI') return this.on_heli_dep(e, u); if (!this.w.tel.onGround) return this.say('ROGER', {}, u);
    if (S.prof === 'IFR' && !S.sq && S.phase !== 'TAKEOFF') return this.need(u); if (S.holdX) return this.on_req_cross(e, u);
    if (S.prof === 'VFR' && !this.w.wx(S.dep).vmc && !S.done.sv) return this.say('VMC_NO', {}, u); return this.takeoff(u, false);
  }
  on_req_lineup(e, u) { return this.takeoff(u, true); }
  on_rto(e, u) { const S = this.S; S.clr = { rto: 1 }; this.drop(); S.phase = 'TAXI_OUT'; S.next = null; S.done.twr = 0; return this.say('RTO_ACK', {}, u); }
  on_req_level(e, u) {
    const S = this.S, P = this.w.plan(), a = e.flightLevel ? e.flightLevel * 100 : e.altitudeFt || P.crz || 35000, t = this.w.tel; if (S.prof !== 'IFR') return this.say('ROGER', {}, u); if (a > 51000) return this.no(u, 'Nível indisponível.', 'Level not available.');
    S.alt = a; if (Math.abs(a - t.altFt) < 400) return this.say('LEVEL', { altitude: a }, u); return a > t.altFt ? this.say('CLIMB', { altitude: a }, u) : this.say('DESCEND', { altitude: a, runway: this.arrRw(), dest: this.w.city(S.arr), qnh: this.w.wx(S.arr).qnh }, u);
  }
  on_cpdlc_level(e, u) { const S = this.S, P = this.w.plan(), a = e.flightLevel ? e.flightLevel * 100 : P.crz || 35000, t = this.w.tel; S.alt = a; return this.send(this.ph.cpdlc(a >= t.altFt - 300 ? 'CLIMB' : 'DESCEND', { altitude: a, ta: this.w.ta(u.icao) }), u); }
  descend(u) {
    const S = this.S, w = this.w, a = w.apt(S.arr), t = w.tel; S.rwA = ''; this.arrRw(); S.star = w.raw.star(S.arr, S.rwA) || ''; S.alt = Math.max(Math.ceil(((a ? a.el : 0) + 7000) / 1000) * 1000, Math.min(Math.round((t.altFt - 4000) / 1000) * 1000, 14000));
    this.emit('plan', { arw: S.rwA, star: S.star }); S.done.tod = 1; return this.say('DESCEND', { altitude: S.alt, star: S.star, runway: S.rwA, dest: w.city(S.arr), qnh: w.wx(S.arr).qnh, ta: w.ta(S.arr) }, u, 'ATIS_ARR');
  }
  on_req_descent(e, u) { const S = this.S; if (!S.arr) return this.say('ROGER', {}, u); if (e.flightLevel || e.altitudeFt) return this.on_req_level(e, u); return this.descend(u); }
  on_req_direct(e, u) { const r = (e.fix || this.w.plan().next || this.S.arr || '').toUpperCase(); return r ? this.say('DIRECT', { to: r }, u) : this.say('ROGER', {}, u); }
  on_req_dev(e, u) { const S = this.S, p = { miles: e.deviationMiles || 15, side: e.deviationSide || 'R' }; S.dev = 1; return S.lk === 'CPDLC' && u.fac === 'CENTER' ? this.send(this.ph.cpdlc('DEV', p), u) : this.say('DEV_OK', p, u); }
  on_clear_wx(e, u) { this.S.dev = 0; return this.say('DEV_END', {}, u); }
  on_divert(e, u) {
    const S = this.S, w = this.w, t = w.tel, ic = e.alternateIcao && w.apt(e.alternateIcao) ? e.alternateIcao : w.alternate(S.arr); if (!ic) return this.say('STANDBY', {}, u);
    const a = w.apt(ic); S.arr = ic; S.done.alt = 1; S.done.tod = 0; S.rwA = ''; S.star = ''; S.clr = {}; if (S.prof !== 'HELI') S.prof = 'IFR'; S.alt = S.alt || Math.max(3000, Math.round(t.altFt / 1000) * 1000); S.phase = 'CRUISE'; this.emit('plan', { dest: ic });
    return this.say('DIVERT', { dest: w.city(ic), icao: ic, heading: Math.round(brg(t.lat, t.lon, a.lat, a.lon)), nm: w.distTo(ic), altitude: S.alt }, u);
  }
  arrInfo(u) {
    const S = this.S, w = this.w, a = w.apt(S.arr), t = w.tel, x = w.wx(S.arr); S.rwA = S.rwA || this.arrRw(); S.iac = w.raw.iac(S.arr, S.rwA) || (u.lang === 'pt' ? 'visual' : 'visual'); S.done.app = 1; S.phase = 'APPROACH';
    const m = Math.ceil(((a ? a.el : 0) + 5000) / 1000) * 1000; if (t.altFt > m + 500) S.alt = m; else S.alt = 0; return this.say('ARR_INFO', { iac: S.iac, runway: S.rwA, qnh: x.qnh, altitude: S.alt || 0, ta: w.ta(S.arr) }, u);
  }
  on_req_approach(e, u) {
    const S = this.S, w = this.w, a = w.apt(S.arr); if (!a) return this.say('ROGER', {}, u); S.rwA = this.arrRw(); S.iac = S.iac || w.raw.iac(S.arr, S.rwA) || 'visual'; S.phase = 'APPROACH'; S.done.app = 1; S.clr.app = 1; S.alt = 0;
    this.emit('plan', { arw: S.rwA, app: S.iac === 'visual' ? '' : S.iac }); return this.say('APP_CLR', { iac: S.iac, runway: S.rwA, altitude: Math.ceil((a.el + 3000) / 500) * 500, ta: w.ta(S.arr) }, u);
  }
  on_established(e, u) { const S = this.S; S.done.twrA = 1; S.phase = 'LANDING'; return this.handoff('TOWER', S.arr, u, ''); }
  landing(u, tng) {
    const S = this.S, w = this.w, ic = u.icao, id = S.rwA || (S.rwA = (w.runway(ic, w.plan().arrRw) || {}).id || ''), o = w.occupied(ic, id), x = w.wx(ic); S.phase = 'LANDING'; if (tng) S.clr.tng = 1; S.done.ld = 1;
    if (o) { S.clr.ld = 0; S.clr.cont = 1; return this.say('CONT_APP', { runway: id, occ: o }, u); } S.clr.ld = 1; S.clr.cont = 0; return this.say(S.clr.tng ? 'TNG' : 'LAND', { wind: x.wind, runway: id }, u);
  }
  on_req_land(e, u) { return S_HELI(this) ? this.on_heli_in(e, u) : this.landing(u, false); }
  on_rep_final(e, u) { if (S_HELI(this)) return this.heliLand(u); return this.landing(u, !!this.S.clr.tng); }
  on_req_tng(e, u) { return this.landing(u, true); }
  on_go_around(e, u) {
    const S = this.S, w = this.w, ic = S.arr || u.icao, a = w.apt(ic); this.drop(); S.clr = {}; S.done.app = S.done.twrA = S.done.ld = 0; if (S.prof === 'HELI') return this.say('ROGER', {}, u); if (S.prof === 'VFR') { S.phase = 'LANDING'; return this.say('GA_VFR', { runway: this.arrRw() }, u); }
    const n = w.unit(ic, 'APPROACH') || u; S.alt = Math.ceil(((a ? a.el : 0) + 3000) / 500) * 500; S.next = { icao: ic, fac: 'APPROACH', freq: n.freq }; S.done.app = 1; return this.say('GA_ACK', { altitude: S.alt, un: n.name, freq: n.freq, ta: w.ta(ic) }, u, 'APPROACH');
  }
  on_vacated(e, u) { const S = this.S; if (S.phase === 'TAXI_OUT') return this.say('ROGER', {}, u); return this.handoff('GROUND', this.field('req_taxi_in'), u, 'TAXI_IN') || this.say('ROGER', {}, u); }
  on_req_taxi_in(e, u) {
    const S = this.S, w = this.w, t = w.tel, ic = u.icao, g = w.raw.gate(ic), x = g && w.crossing(ic, t.lat, t.lon, g.lat, g.lon, ''); S.holdX = x ? x.id : ''; S.clr = {}; S.done.twr = 1; S.phase = 'TAXI_IN';
    return this.say('TAXI_IN', { gate: g && g.id, via: g ? w.raw.taxi(ic, t, g) : [], holdX: S.holdX }, u);
  }
  on_req_gnd(e, u) { const ic = u.icao; this.say('BYE', { dest: this.w.city(ic) }, u); const l = this.S.last; this.S = fresh(); this.S.last = l; this.begin(); this.emit('state'); return 'fim'; }

  /* ---- VFR ---- */
  on_inbound(e, u) {
    const S = this.S, w = this.w, x = w.wx(u.icao); S.arr = S.prof === 'IFR' ? S.arr : S.arr || ''; if (!x.vmc && !S.done.sv) return this.say('VMC_NO', {}, u); S.prof = 'VFR'; const r = w.runway(u.icao); S.rwA = r ? r.id : ''; S.phase = 'LANDING'; S.clr = {}; return this.say('VFR_JOIN', { runway: S.rwA, wind: x.wind, qnh: x.qnh }, u);
  }
  on_rep_downwind(e, u) { const S = this.S, w = this.w; S.rwA = S.rwA || S.rw || (w.runway(u.icao) || {}).id; S.phase = 'LANDING'; const o = w.occupied(u.icao, S.rwA); return this.say('VFR_DOWN', { seq: o ? 2 : 1, runway: S.rwA }, u); }
  on_rep_base(e, u) { return this.say('ROGER', {}, u); }
  on_leave(e, u) { this.S.phase = 'CRUISE'; return this.say('VFR_LEAVE', {}, u); }

  /* ---- helicóptero ---- */
  on_heli_taxi(e, u) { const S = this.S, x = this.w.wx(u.icao); S.prof = 'HELI'; S.phase = 'TAXI_OUT'; return this.say('HELI_TAXI', { to: 'FATO', wind: x.wind, qnh: x.qnh }, u); }
  on_heli_dep(e, u) {
    const S = this.S, w = this.w, t = w.tel, x = w.wx(u.icao), p = w.raw.pad(), a = w.apt(u.icao); S.prof = 'HELI'; if (w.distTo(u.icao) > 5) return this.heliFree(u, p);
    if (!x.vmc && !S.done.sv && x.vis < 1500) return this.say('VMC_NO', {}, u); const o = this.S.rw ? w.occupied(u.icao, this.S.rw) : ''; S.phase = 'TAKEOFF'; S.clr.tk = 1;
    const d = S.arr && w.apt(S.arr), k = d ? w.crossing(u.icao, t.lat, t.lon, t.lat + Math.max(-.05, Math.min(.05, d.lat - t.lat)), t.lon + Math.max(-.05, Math.min(.05, d.lon - t.lon)), '') : null;
    return this.say('HELI_TKOF', { wind: x.wind, cross: k && !o ? k.id : '', altitude: Math.ceil(((a ? a.el : 0) + 1000) / 500) * 500 }, u);
  }
  heliFree(u, p) { const x = this.w.wx(u.icao); return this.say('HELI_FREE', { pad: p ? p.nome : u.lang === 'pt' ? 'o local' : 'the site', wind: x.wind, qnh: x.qnh }, u); }
  on_heli_in(e, u) {
    const S = this.S, w = this.w, p = w.raw.pad(), x = w.wx(u.icao), a = w.apt(u.icao); S.prof = 'HELI'; if (p && p.fora || !p && w.distTo(u.icao) > 12) return this.heliFree(u, p); S.phase = 'LANDING'; S.clr = {};
    return this.say('HELI_IN', { pad: p ? p.nome : u.lang === 'pt' ? 'o pátio' : 'the apron', altitude: Math.ceil(((a ? a.el : 0) + 1000) / 500) * 500, qnh: x.qnh }, u);
  }
  heliLand(u) { const S = this.S, p = this.w.raw.pad(); S.clr.ld = 1; return this.say('HELI_LAND', { pad: p ? p.nome : u.lang === 'pt' ? 'pátio' : 'apron', wind: this.w.wx(u.icao).wind }, u); }

  /* ---- sem controle: informa, nunca autoriza ---- */
  afis(it, u) {
    const S = this.S, w = this.w, x = w.wx(u.icao), o = w.occupied(u.icao, (w.runway(u.icao) || {}).id || ''), pt = u.lang === 'pt', g = w.tel.onGround;
    const A = { req_taxi: ['Táxi a critério, reporte no ponto de espera.', 'Taxi at your discretion, report holding point.', 'TAXI_OUT'], ready: ['Decolagem a critério, reporte livre do circuito.', 'Take-off at your discretion, report leaving the circuit.', 'TAKEOFF'], req_land: ['Pouso a critério, reporte pista livre.', 'Land at your discretion, report vacated.', 'LANDING'], req_taxi_in: ['Táxi a critério para o pátio.', 'Taxi to the apron at your discretion.', 'TAXI_IN'], req_push: ['Acionamento a critério.', 'Start-up at your discretion.', 'TAXI_OUT'] };
    const k = { req_taxi_vfr: 'req_taxi', heli_taxi: 'req_taxi', heli_dep: 'ready', req_lineup: 'ready', heli_in: 'req_land', rep_final: 'req_land', inbound: 'req_land', rep_downwind: 'req_land', req_tng: 'req_land', req_start: 'req_push', checkin: g ? '' : 'req_land', req_clearance: 'req_push', req_gnd: '' }[it], a = A[k === undefined ? it : k];
    if (it === 'req_gnd') return this.on_req_gnd({}, u); if (a) S.phase = a[2];
    return this.say('AFIS', { un: u.name, runway: (w.runway(u.icao) || {}).id || '', wind: x.wind, qnh: x.qnh, ato: a ? a[pt ? 0 : 1] : '', trf: o ? f => f.pt ? 'tráfego ' + (o === 'rwy' ? 'na pista' : 'na final') : 'traffic ' + (o === 'rwy' ? 'on the runway' : 'on final') : null }, u);
  }
  blind(it) { const S = this.S, N = { req_taxi: 'TAXI_OUT', req_taxi_vfr: 'TAXI_OUT', heli_taxi: 'TAXI_OUT', ready: 'TAKEOFF', heli_dep: 'TAKEOFF', req_land: 'LANDING', rep_final: 'LANDING', inbound: 'LANDING', heli_in: 'LANDING', req_taxi_in: 'TAXI_IN', req_gnd: 'ATIS_DEP' }[it]; if (N) this.go(N); return 'blind'; }

  /* ---- prioridade global ---- */
  emerg(id, u) {
    const S = this.S, w = this.w, t = w.tel, ic = w.alternate(''), a = w.apt(ic); this.drop(); S.em = id === 'MAYDAY' ? 2 : 1; S.alt = 0; S.arr = ic || S.arr; S.done.alt = 1; S.clr = {}; if (S.prof !== 'HELI') S.prof = 'IFR'; if (!t.onGround) S.phase = 'APPROACH'; S.rwA = ''; const r = a ? w.runway(ic) : null; S.rwA = r ? r.id : ''; S.done.app = 1; S.clr.app = 1;
    if (id === 'MAYDAY') { if (String(t.squawk) !== '7700') S.done.sq0 = t.squawk; this.emit('squawk', '7700'); } return this.say(id, { dest: a ? w.city(ic) : '—', heading: a ? Math.round(brg(t.lat, t.lon, a.lat, a.lon)) : 0, nm: a ? w.distTo(ic) : 0, runway: S.rwA, wind: a ? w.wx(ic).wind : [0, 0, 0] }, u);
  }
  on_mayday(e, u) { return this.emerg('MAYDAY', u); }
  on_panpan(e, u) { return this.emerg('PANPAN', u); }
  on_emerg_end(e, u) { const S = this.S; S.em = 0; S.done.alt = 0; const q = S.sq || S.done.sq0; if (q) this.emit('squawk', q); return this.say('EMERG_END', {}, u); }
  on_radio_check(e, u) { const l = this.S.last; this.say('RADIO', { un: u.name }, u); if (this.S.exp) this.S.last = l; return 'ok'; }
  on_traffic_sight(e, u) { return this.say('ROGER', {}, u); }
  on_roger() { return 'ok'; }
  on_phone(e, u) { this.S.done.dev = 0; return this.say('ROGER', {}, u); }
  on_req_altimeter(e, u) { return this.say('QNH_NEW', { qnh: this.w.wx(u.icao).qnh }, u); }
  on_atis() { return 'atis'; }

  /* ---- uma vez por segundo, só em quem manda no voo ---- */
  tick(u) {
    const S = this.S, w = this.w, t = w.tel; if (!S.on) return; const now = w.raw.now(), D = S.done, P = w.plan(), seen = f => S.seen[(['LANDING', 'APPROACH', 'ATIS_ARR', 'TAXI_IN'].includes(S.phase) ? S.arr || w.nearest() : S.dep) + f];
    const twr = u && u.fac === 'TOWER', falando = S.exp && now - (D.expT || 0) < 25000; if (S.exp && D.expN !== S.expId) { D.expN = S.expId; D.expT = now; } if (!S.exp) D.expN = '';
    if (u && u.fac === 'ATIS') return;
    /* saiu do chão */
    if (!t.onGround && ['ATIS_DEP', 'CLEARANCE', 'PUSH_START', 'TAXI_OUT', 'TAKEOFF'].includes(S.phase) && t.aglFt > (S.prof === 'HELI' ? 250 : 700)) {
      this.drop(); S.clr = {}; S.holdX = ''; S.phase = S.prof === 'IFR' ? 'DEPARTURE' : 'CRUISE'; this.emit('state');
      if (S.prof === 'IFR') return this.handoff('DEPARTURE', S.dep, twr ? u : null, ''); return;
    }
    /* reapareceu noutro lugar: parado no chão com fase de voo, ou no ar com fase de solo */
    const solo = ['ATIS_DEP', 'CLEARANCE', 'PUSH_START', 'TAXI_OUT', 'TAXI_IN'].includes(S.phase), ar = ['DEPARTURE', 'CRUISE', 'ATIS_ARR', 'APPROACH'].includes(S.phase);
    if (!S.em && (t.onGround && t.gsKt < 3 && ar || !t.onGround && t.aglFt > 1500 && solo)) { if (!D.fora) D.fora = now; else if (now - D.fora > 6000) { const l = S.last; this.S = fresh(); this.S.last = l; this.begin(); return this.emit('state'); } } else D.fora = 0;
    /* táxi: ponto de espera e pista no caminho */
    if (t.onGround && (S.phase === 'TAXI_OUT' || S.phase === 'TAXI_IN') && u && !falando) {
      const ic = S.phase === 'TAXI_OUT' ? S.dep : u.icao;
      if (S.holdX) { const r = w.rwy(ic, S.holdX); if (r && w.toRunway(r.r, t.lat, t.lon) < 140 && (u.fac === 'GROUND' || twr) && now - (D.xT || 0) > 12000) { const o = w.occupied(ic, S.holdX); if (!o || !D.xW) { D.xW = o ? 1 : 0; D.xT = now; return this.on_req_cross({}, u); } D.xT = now; } }
      else if (S.phase === 'TAXI_OUT' && !D.twr && S.rw && S.prof !== 'HELI') { const r = w.rwy(S.dep, S.rw); if (r && w.toRunway(r.r, t.lat, t.lon) < 170 && distNm(t.lat, t.lon, r.lat, r.lon) < .5) { D.twr = 1; if (u.fac === 'GROUND') return this.handoff('TOWER', S.dep, u, 'TAKEOFF'); this.go('TAKEOFF'); } }
    }
    /* decolagem: libera quando o tráfego sai; percebe a aborta */
    if (S.phase === 'TAKEOFF' && t.onGround && twr) {
      if (S.clr.wait && !falando && now - (D.lnT || 0) > 9000 && !w.occupied(S.dep, S.rw)) { D.lnT = now; return this.takeoff(u, false); }
      if (S.clr.tk && t.gsKt > 45) D.fast = Math.max(D.fast || 0, t.gsKt); if (D.fast && t.gsKt < Math.min(35, D.fast - 15) && t.lever < 25) { D.fast = 0; return this.on_rto({}, u); }
    } else D.fast = 0;
    if (S.em) { if (t.onGround && t.gsKt < 50 && !t.wasG) { S.phase = 'TAXI_IN'; } return; }
    if (S.prof === 'IFR') this.tickIfr(u, falando, now);
    /* tocou o chão */
    if (S.phase === 'LANDING' && t.onGround) {
      if (S.clr.tng && t.lever > 60) return; if (t.gsKt < 50 && !D.vac) { D.vac = 1; this.drop(); S.clr = {}; if (S.prof === 'HELI') { this.go('TAXI_IN'); return; } const ic = twr ? u.icao : S.arr || w.nearest(), n = w.unit(ic, 'GROUND'); if (n) S.next = { icao: ic, fac: 'GROUND', freq: n.freq }; if (twr && n && !km(n, u)) return this.say('VACATE', { un: n.name, freq: n.freq }, u, 'TAXI_IN'); this.go('TAXI_IN'); }
      return;
    }
    if (!t.onGround) D.vac = 0;
    /* pouso: libera, ou manda arremeter */
    if (S.phase === 'LANDING' && twr && S.prof !== 'HELI') {
      const r = w.rwy(u.icao, S.rwA); if (r) {
        const d = distNm(t.lat, t.lon, r.lat, r.lon), o = D.ld ? w.occupied(u.icao, S.rwA) : '';
        if (S.clr.cont && !o && !falando) return this.landing(u, !!S.clr.tng);
        if (D.ld && o === 'rwy' && d < 1.3 && t.aglFt > 60 && !D.ga) { D.ga = 1; this.drop(); S.clr = {}; const a = w.apt(u.icao), al = Math.ceil(((a ? a.el : 0) + 3000) / 500) * 500; S.alt = al; this.say('GA_ORDER', { why: 'rwy', altitude: al }, u); D.ld = 0; if (S.prof === 'IFR') { D.app = 1; return this.handoff('APPROACH', u.icao, u, 'APPROACH'); } return; }
        if (d > 3) D.ga = 0;
      }
      /* arremeteu sem avisar */
      if (t.vsFpm < -300 && t.aglFt < 1500) D.desc = 1; if (D.desc && t.vsFpm > 900 && t.aglFt > 150 && t.lever > 70 && S.clr.ld && !S.clr.tng) { D.desc = 0; return this.on_go_around({}, u); }
    } else D.desc = 0;
    if (u && !falando) this.cross(u, now);
  }
  tickIfr(u, falando, now) {
    const S = this.S, w = this.w, t = w.tel, D = S.done, P = w.plan(), crz = P.crz || 35000; if (t.onGround) return; const d = S.arr ? w.distTo(S.arr) : 1e9;
    if (S.phase === 'DEPARTURE') {
      const radar = u && (u.fac === 'DEPARTURE' || u.fac === 'APPROACH');
      if (D.radar && !D.hand && t.altFt > Math.min(S.alt, crz) - 1800 && !falando) { D.hand = 1; if (d < 70) { D.tod = 1; S.phase = 'ATIS_ARR'; return this.emit('state'); } if (radar) return this.handoff('CENTER', '', u, 'CRUISE'); }
      if (t.altFt > 20000) this.go('CRUISE'); return;
    }
    if (S.phase === 'CRUISE') {
      const a = w.apt(S.arr), el = a ? a.el : 0; if (!D.ctr && !S.next && !(u && u.fac === 'CENTER')) { const c = w.center(); S.next = { icao: c.icao, fac: 'CENTER', freq: c.freq }; }
      if (u && u.fac === 'CENTER' && D.ctr && !falando && !S.next) { const c = w.center(); if (Math.abs(c.freq - u.freq) > 5) { if (!D.ctT) D.ctT = now; else if (now - D.ctT > 12000 && (D.tod || d > (t.altFt - el - 3000) / 1000 * 3 + 30)) { D.ctT = 0; D.ctr = 0; return this.handoff('CENTER', '', u, 'CRUISE'); } } else D.ctT = 0; }
      if (!D.tod && d < (t.altFt - el - 3000) / 1000 * 3 + 18) { if (u && u.fac === 'CENTER' && !falando) return this.descend(u); if (d < 45) { D.tod = 1; this.go('ATIS_ARR'); } } return;
    }
    if (S.phase === 'ATIS_ARR' && (d < 65 || t.altFt < S.alt + 3000 && d < 90) && !falando) { const k = u && u.fac === 'CENTER' ? u : null; return this.handoff('APPROACH', S.arr, k, 'APPROACH'); }
    if (S.phase === 'APPROACH') {
      const r = S.rwA && w.rwy(S.arr, S.rwA), app = u && (u.fac === 'APPROACH' || u.fac === 'DEPARTURE') && u.icao === S.arr || u && km(u, w.unit(S.arr, 'APPROACH'));
      if (app && D.app && !S.clr.app && d < 32 && !falando) { const o = w.occupied(S.arr, S.rwA); if (o && !D.spd && d > 12) { D.spd = 1; S.spd = 180; return this.say('SPEED', { speed: 180, seq: 2 }, u); } return this.on_req_approach({}, u); }
      if (S.clr.app && !D.twrA && !falando && (t.loc && d < 14 || d < 7)) return app ? this.on_established({}, u) : (D.twrA = 1, this.handoff('TOWER', S.arr, null, 'LANDING'));
    }
  }
  /* clima, pista e tráfego: avisos proativos, um por vez */
  cross(u, now) {
    const S = this.S, w = this.w, t = w.tel, D = S.done, loc = ['GROUND', 'TOWER', 'APPROACH', 'DEPARTURE', 'DELIVERY'].includes(u.fac); if (now - (D.cT || 0) < 6000) return; D.cT = now; if (!S.seen[u.icao + u.fac]) return;
    const x = w.wx(u.icao), k = u.icao + x.s;
    if (loc && D.wx !== k) {
      const q = D.wxQ, ant = D.wx && D.wx.slice(0, 4) === u.icao; D.wx = k; D.wxQ = x.qnh;
      if (ant) {
        const arr = ['APPROACH', 'ATIS_ARR', 'LANDING'].includes(S.phase), id = arr ? 'rwA' : 'rw';
        if (S[id] && !S.clr.app && !S.clr.tk && !S.clr.ld && S.phase !== 'TAKEOFF') { const r = w.runway(u.icao, ''); if (r && r.id !== S[id]) { const old = w.rwy(u.icao, S[id]), tail = old ? x.wind[1] * Math.cos((x.wind[0] - old.hdg) * Math.PI / 180) : 0; if (tail < -4) { S[id] = r.id; S.sid = ''; return this.say('RWY_CHG', { runway: r.id, wind: x.wind, qnh: x.qnh }, u); } } }
        if (q && q !== x.qnh && t.altFt < w.ta(u.icao)) return this.say('QNH_NEW', { qnh: x.qnh }, u);
      }
    }
    if (loc && x.lvp && !D.lvp) { D.lvp = 1; return this.say('LVP', { vis: x.vis, rvr: x.rvr }, u); }
    if (!t.onGround && !S.dev && now - (D.stT || -1e9) > 480000) { const n = w.storm(); if (n && n < 35) { D.stT = now; return this.say('WX_AVISO', { nm: n }, u); } }
    if (!t.onGround && u.fac !== 'GROUND') { const c = w.conflict(); if (c && (D.trI !== c.id || now - (D.trT || 0) > 90000)) { D.trI = c.id; D.trT = now; if (S.phase === 'APPROACH' && c.nm < 2.5 && Math.abs(c.dft) < 700 && !S.clr.app) return this.say('ORBIT', { t: c }, u); return this.say('TRAFFIC', { t: c }, u); } }
  }

  /* ---- menu de 3 a 4 botões, sempre coerente com a fase e com quem está na frequência ---- */
  buttons(u) {
    const S = this.S, w = this.w, t = w.tel, L = [], lang = u ? u.lang : w.lang(w.nearest()), i = lang === 'pt' ? 0 : 1;
    const add = (it, pl, tx) => { if (L.length < 4 && !L.some(b => b.intent === it && (it !== 'tune' || b.payload.freq === pl.freq))) L.push({ id: it, label: tx || LAB[it][i], intent: it, payload: pl || {} }); };
    const tune = n => { if (!n || u && km(u, n)) return false; const q = n.name ? n : w.unit(n.icao, n.fac) || n; const c = n.fac === 'CENTER' ? w.named({ ...w.center() }) : q; if (u && km(u, c)) return false; add('tune', { freq: c.freq }, `${c.name || ''} ${(c.freq / 1000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '.0')}`.trim()); return true; };
    const go = (it, pl) => { /* oferece o pedido, ou a frequência de quem o atende */ const ic = this.field(it) || w.nearest(), n = ORG[it] && w.unit(ic, ORG[it]); if (!u || n && !km(u, n) && !(ORG[it] === 'DELIVERY' && km(u, w.unit(ic, 'GROUND'))) && u.fac !== 'AFIS' && u.fac !== 'UNICOM') { if (n) tune(n); } else add(it, pl); };
    if (S.exp && u && km(u, S.expU)) { add('readback', { auto: true }); if (S.lk !== 'VOICE') return L; if (S.exp.act === 'tkof') add('rto'); if (S.exp.act === 'land') add('go_around'); return L; }
    if (S.next) tune(S.next);
    const ph = S.phase || (t.onGround ? 'ATIS_DEP' : 'CRUISE'), ic = this.field('req_taxi') || w.nearest(), heli = S.prof === 'HELI' || !S.on && w.heli, ifr = S.on ? S.prof === 'IFR' : !heli && !!w.plan().arr;
    if (S.em) { go('req_land'); add('emerg_end'); return L; }
    if (heli) {
      if (t.onGround) { if (ph === 'TAXI_IN') { go('req_gnd'); go('heli_dep'); } else { if (ph !== 'TAXI_OUT') go('heli_taxi'); go('heli_dep'); } if (!w.wx(ic).vmc) go('req_svfr'); }
      else { if (ph === 'LANDING') go('rep_final'); if (u) add('heli_in'); go('leave'); if (!u) tune(w.unit(w.nearest(), 'TOWER')); } return L;
    }
    const at = w.unit(ic, 'ATIS');
    if (ph === 'ATIS_DEP' || ph === 'CLEARANCE') { if (ifr) { go('req_clearance'); if (u && u.fac !== 'AFIS' && u.fac !== 'UNICOM' && u.fac !== 'ATIS') add('req_pdc'); } else { go('req_taxi_vfr'); go('req_push'); if (!w.wx(ic).vmc) go('req_svfr'); } if (at && w.kind(ic) === 'TWR' && ph === 'ATIS_DEP' && !(u && u.fac === 'ATIS')) tune(at); if (ifr) go('req_taxi_vfr'); }
    else if (ph === 'PUSH_START') { go('req_push'); go('req_start'); go('req_taxi'); }
    else if (ph === 'TAXI_OUT') { if (S.holdX) add('req_cross', { rw: S.holdX }, LAB.req_cross[i] + ' ' + S.holdX); go('req_taxi'); go('ready'); }
    else if (ph === 'TAKEOFF') { if (S.clr.tk) { add('rto'); } else { go('ready'); if (u && u.fac === 'TOWER') add('req_lineup'); } }
    else if (ph === 'DEPARTURE') { if (u && !S.done.radar && u.fac !== 'TOWER') add('checkin'); if (u) { add('req_level'); add('req_dev'); } if (!S.next && !u) tune(w.unit(S.dep, 'DEPARTURE')); }
    else if (ph === 'CRUISE' && ifr) { if (!u) tune(w.named(w.center())); else { if (!S.done.ctr) add('checkin'); if (S.dev) add('clear_wx'); add('req_descent'); add('req_level'); if (!S.dev) add('req_dev'); if (t.altFt > 24000) add('cpdlc_level'); } }
    else if (ph === 'CRUISE') { if (u) { add('inbound', { nm: Math.round(w.distTo(u.icao)) }); if (u.fac === 'TOWER') { add('rep_downwind', { rw: S.rwA || S.rw }); add('leave'); } } else tune(w.unit(w.nearest(), 'TOWER')); }
    else if (ph === 'ATIS_ARR') { const a = w.unit(S.arr, 'ATIS'); if (a && w.kind(S.arr) === 'TWR') tune(a); if (!S.next) tune(w.unit(S.arr, 'APPROACH')); if (u && (u.fac === 'APPROACH')) add('checkin'); if (u) add('req_dev'); }
    else if (ph === 'APPROACH') { if (u && !S.done.app) add('checkin'); if (!S.clr.app) go('req_approach'); else go('established'); if (u && !S.clr.app) add('req_dev'); add('go_around'); }
    else if (ph === 'LANDING') { if (ifr) { if (!S.done.ld) { if (u && u.fac === 'TOWER') add('checkin'); go('req_land'); } go('req_tng'); } else { go('rep_downwind'); go('rep_final'); go('req_tng'); } if (u) add('go_around'); }
    else if (ph === 'TAXI_IN') { if (S.holdX) add('req_cross', { rw: S.holdX }, LAB.req_cross[i] + ' ' + S.holdX); go('req_taxi_in'); go('req_gnd'); }
    if (!L.length && u) add('checkin');
    return L;
  }
  more(u) { const S = this.S, i = (u ? u.lang : 'pt') === 'pt' ? 0 : 1, air = !this.w.tel.onGround, L = ['radio_check', 'req_altimeter']; if (air) L.push('req_direct', 'req_dev', 'divert', 'go_around'); L.push(...(S.em ? ['emerg_end'] : ['panpan', 'mayday'])); const X = { ...LAB, req_altimeter: ['Pedir QNH', 'Request QNH'] }; return L.map(k => ({ id: k, label: X[k][i], intent: k, payload: {} })); }
  label(it, lang) { return (LAB[it] || ['', ''])[lang === 'pt' ? 0 : 1]; }

  /* estado enxuto para a tripulação */
  dump() { return this.S; }
  load(o) { if (!o || typeof o !== 'object') return; this.S = Object.assign(fresh(), o); for (const k of ['clr', 'seen', 'done']) if (!this.S[k] || typeof this.S[k] !== 'object') this.S[k] = {}; }
}
function S_HELI(m) { return m.S.prof === 'HELI'; }
