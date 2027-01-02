/* ATC por voz: fachada única. Junta os módulos, guarda as 10 últimas mensagens e avisa a interface por eventos. Sem DOM. */
import { TOL, resolveATCProfile } from './ATCConfig.js';
import { ATCWorldContext } from './ATCWorldContext.js';
import { ATCPhraseologyEngine } from './ATCPhraseologyEngine.js';
import { ATCFlightStateMachine } from './ATCFlightStateMachine.js';
import { ATCTelemetryWatchdog } from './ATCTelemetryWatchdog.js';
import { ATCRadioInput } from './ATCRadioInput.js';
import { ATCVHFAudioEngine } from './ATCVHFAudioEngine.js';

const ATO = { req_taxi: ['iniciando o táxi para a pista', 'taxiing to the runway'], ready: ['alinhando e decolando', 'lining up and departing'], rep_downwind: ['perna do vento', 'on downwind'], rep_base: ['perna base', 'on base'], rep_final: ['na final', 'on final'], req_land: ['na final para pouso completo', 'on final, full stop'], req_tng: ['na final para toque e arremetida', 'on final, touch and go'], go_around: ['arremetendo', 'going around'], req_taxi_in: ['livrando a pista', 'runway vacated'], inbound: ['aproximando para pouso', 'inbound for landing'], leave: ['deixando o circuito', 'leaving the circuit'], req_gnd: ['estacionado', 'parked'], heli_dep: ['decolando da posição presente', 'departing from present position'], heli_in: ['aproximando do heliponto', 'inbound to the helipad'] };

export class ATCManager extends EventTarget {
  /* raw: ponte só de leitura · audio:{ctx,vol} · native:{synth,stop,rec} · hooks:{tune,standby,plan,squawk,sync} */
  constructor({ raw, audio, native, hooks, freqUrl, debug }) {
    super(); this.raw = raw; this.h = hooks || {}; this.url = freqUrl; this.log = []; this.seq = 0; this.hint = null; this.mode = 'AUTO'; this.dl = null; this.dbg = null; this.sb = ''; this.ss = ''; this.sAtis = ''; this.timers = []; this.u = null; this.dead = false;
    this.world = new ATCWorldContext(raw); this.phr = new ATCPhraseologyEngine(); this.fsm = new ATCFlightStateMachine(this.world, this.phr, (k, v) => this.onFsm(k, v)); this.dog = new ATCTelemetryWatchdog(this.world, this.fsm);
    this.audio = new ATCVHFAudioEngine({ ...(audio || {}), native: native && native.synth ? native : null });
    this.input = new ATCRadioInput({ native: native && native.rec, onState: s => this.fire('atc:pttState', s), onText: t => this.heard(t) });
  }
  fire(k, d) { if (!this.dead) this.dispatchEvent(new CustomEvent(k, { detail: d })); }
  async start() {
    this.timers.push(setInterval(() => this.step(), TOL.WATCHDOG_MS)); this.step();
    try { const r = await fetch(this.url); if (r.ok && !this.dead) { this.world.db = await r.json(); this.world.fq.clear(); this.world.st.t = -1e9; this.step(true); } } catch (e) { }
  }
  unit() { const d = this.dbg; if (d) { const u = this.world.unit(d.icao, d.fac); if (u) u.dist = 5; return u; } return this.world.station(this.raw.com()); }
  setLanguageMode(m) { this.mode = m === 'FORCE_ENGLISH' || m === 'EN' ? 'FORCE_ENGLISH' : 'AUTO'; this.world.forceEnglish = this.mode === 'FORCE_ENGLISH'; this.world.st.t = -1e9; this.sAtis = ''; this.audio.setAtis(null); this.step(true); }

  /* laço de 0,7 s */
  step(force) {
    if (this.dead || !this.raw.ok()) { if (this.audio.atis) this.audio.setAtis(null); return; } const t = this.world.read(); this.phr.setCallsign(this.world.callsign()); const u = this.unit(), k = u ? u.icao + u.fac + u.lang : '', now = this.raw.now(); if (k !== this.uk) { this.uk = k; force = true; if (u) this.audio.useLang(u.lang); } this.u = u;
    if (u && u.fac === 'ATIS') { const x = this.world.wx(u.icao), id = k + x.letter + x.s; if (this.sAtis !== id) { this.sAtis = id; this.audio.setAtis(null); this.audio.setAtis(() => this.atisMsg(u), u.dist); const m = this.atisMsg(u); this.push({ sender: 'ATIS', unit: u, lang: u.lang, text: m.text, phraseId: 'ATIS' }); } } else if (this.sAtis) { this.sAtis = ''; this.audio.setAtis(null); }
    if (this.raw.leader()) { this.fsm.sync(); if (!this.input.pend) { if (!this.nt || now - this.nt > 950) { this.nt = now; if (!this.audio.busy || this.fsm.S.phase === 'LANDING') this.fsm.tick(u); } this.dog.step(u); } }
    t.wasG = t.onGround; this.view(force);
  }
  atisMsg(u) { const w = this.world, x = w.wx(u.icao), r = w.runway(u.icao); return this.phr.atis({ letter: x.letter, city: w.city(u.icao), runway: r ? r.id : '—', wind: x.wind, vis: x.vis, ts: x.ts, rain: x.rain, clouds: x.clouds, temp: x.temp, dew: x.dew, qnh: x.qnh, lvp: x.lvp, ws: x.ws }, u.lang, resolveATCProfile(u.icao, 'ATIS', w.forceEnglish)); }
  view(force) { /* só avisa a interface quando muda */
    const S = this.fsm.S, u = this.u, B = this.fsm.buttons(u), k = B.map(b => b.label).join('|') + (u ? u.lang : '') + (this.hint ? 'h' : ''), s = [S.prof, S.phase, u && u.name, u && u.freq, S.expId, S.rw, S.rwA].join('|'); this.bt = B;
    if (force || k !== this.sb) { this.sb = k; const pt = (u ? u.lang : this.world.lang(this.world.nearest())) === 'pt'; this.fire('atc:contextButtons', { lang: pt ? 'pt' : 'en', buttons: B, fixed: { id: 'say_again', label: pt ? 'Repita' : 'Say again', intent: 'say_again', payload: {} }, more: this.fsm.more(u) }); }
    if (force || s !== this.ss) { this.ss = s; if (!S.exp && this.hint) { this.hint = null; this.fire('atc:readbackHint', null); } const p = u ? resolveATCProfile(u.icao, u.fac, this.world.forceEnglish) : null; this.fire('atc:stateChange', { profile: S.prof, phase: S.phase, facility: u ? u.fac : '', name: u ? u.name : '', icao: u ? u.icao : '', freq: u ? u.freq : this.raw.com(), lang: u ? u.lang : 'pt', locale: p ? p.locale : 'pt-BR', activeRunway: this.fsm.depOrArr(), expected: S.exp }); }
  }

  /* mensagens */
  push(m) {
    const o = { id: ++this.seq, sender: m.sender, facility: m.unit ? m.unit.name : '', freq: m.unit ? m.unit.freq : this.raw.com(), lang: m.lang, text: m.text, timestamp: this.raw.now(), phraseId: m.phraseId || '' }; this.log.push(o); if (this.log.length > 10) this.log.shift(); this.fire('atc:message', o); return o;
  }
  onFsm(k, v) {
    if (k === 'msg') {
      if (v.channel !== 'VOICE') { this.dl = { type: v.channel, text: v.text, actions: v.actions }; this.push({ ...v, sender: 'CPDLC' }); this.fire('atc:cpdlcMessage', this.dl); }
      else { const d = v.unit && v.unit.dist || 0, pr = v.phraseId === 'W_HOLD' || v.phraseId === 'GA_ORDER'; this.audio.enqueue(v, { dist: d, prio: pr, delay: pr ? 60 : undefined, onstart: () => this.push({ ...v, sender: 'ATC' }) }); }
      this.out = { i: v.phraseId, x: v.text, s: v.spokenText, l: v.lang, c: v.channel, v: v.voiceProfile, r: v.rateMultiplier, f: v.unit.freq, u: v.unit.name, d: Math.round(v.unit.dist || 0), a: v.actions }; this.dirty();
    } else if (k === 'hint') { this.hint = v; this.fire('atc:readbackHint', v); } else if (k === 'rbok') { if (this.dl) { this.dl = null; this.fire('atc:cpdlcMessage', null); } if (this.hint) { this.hint = null; this.fire('atc:readbackHint', null); } } else if (k !== 'state' && this.h[k]) this.h[k](v);
  }

  /* entrada: fala reconhecida, botão ou datalink */
  startPTT() { if (this.raw.ro && this.raw.ro()) return false; this.audio.q.length || this.audio.cur && !this.audio.cur.atis ? 0 : this.audio.stop(); const u = this.u; return this.input.startPTT(u && u.lang === 'en' ? 'en-US' : u ? 'pt-BR' : this.world.lang(this.world.nearest()) === 'pt' ? 'pt-BR' : 'en-US'); }
  stopPTT() { this.input.stopPTT(); }
  heard(t) { if (!t) { this.fire('atc:notice', { code: 'vazio' }); return; } this.speech(t); }
  speech(text) {
    this.step(); const u = this.u, S = this.fsm.S, lang = u ? u.lang : 'pt'; const P = this.raw.plan(), near = this.world.near().concat([P.arr, P.alt]).filter(Boolean);
    const e = this.input.parse(text, { lang, cs: this.phr.cs, pending: !!S.exp, phase: S.phase, cities: near.map(i => [i, this.world.city(i)]) }); this.push({ sender: 'PILOT', unit: u, lang, text }); this.pout = { x: text, l: lang, f: this.raw.com() }; return this.run(e.intent, e, u);
  }
  press(b) {
    const it = b.intent, e = { ...(b.payload || {}) }; if (it === 'tune') { if (this.h.tune) this.h.tune(e.freq); this.world.st.t = -1e9; setTimeout(() => this.step(true), 350); return 'tune'; }
    this.step(); const u = this.u, S = this.fsm.S, lang = u ? u.lang : 'pt', pt = lang === 'pt'; if (!S.on) this.fsm.begin(); let tx;
    if (it === 'readback' && S.exp) { tx = this.phr.readback(S.exp, lang).text; e.auto = true; } else if (it === 'wilco') tx = 'WILCO'; else {
      const w = this.world, P = this.raw.plan(), t = w.tel, a = it === 'req_level' || it === 'cpdlc_level' ? P.crz || 35000 : t.altFt, al = this.phr.f(lang, false).alt(a, w.ta(u ? u.icao : w.nearest())), un = u && u.fac === 'UNICOM';
      tx = un ? this.phr.pilot('blind', { city: u.city, ato: (ATO[it] || ATO.req_taxi)[pt ? 0 : 1] }, lang) : this.phr.pilot(it, { un: u ? u.name : '', dest: it === 'divert' ? w.city(w.alternate(S.arr)) : w.city(S.arr), info: u ? w.wx(u.icao).letter : '', rw: e.rw || (this.fsm.S.prof === 'HELI' ? '' : this.fsm.depOrArr()), altTxt: it === 'checkin' && t.onGround ? '' : al, nm: u ? Math.round(w.distTo(u.icao)) : 0, miles: 15, side: 'R', city: u ? u.city : '' }, lang);
      if (un && !ATO[it]) tx = ''; if (!u && tx) tx = tx.replace(/^[,\s]+/, '');
    }
    if (tx && tx !== 'ATIS') { this.push({ sender: 'PILOT', unit: u, lang, text: tx }); this.pout = { x: tx, l: lang, f: this.raw.com() }; } e.callsign = this.phr.cs.text; return this.run(it, e, u);
  }
  datalink(a) { /* WILCO, UNABLE, STANDBY */ const S = this.fsm.S; if (!this.dl) return; if (a === 'STANDBY') return; const u = S.expU || this.u; this.dl = null; this.fire('atc:cpdlcMessage', null); this.push({ sender: 'PILOT', unit: this.u, lang: 'en', text: a }); if (a === 'WILCO' && S.exp) this.fsm.readback({ auto: true }, this.u || this.world.unit(u.icao, u.fac)); else this.fsm.drop(); this.dirty(); this.view(true); }
  run(it, e, u) {
    const r = this.fsm.handle(it, e, u); if (r === 'nostation') this.fire('atc:notice', { code: 'ninguem', freq: this.raw.com() }); else if (r === 'atis') this.fire('atc:notice', { code: 'atis' }); this.dirty(); this.view(true); return r;
  }

  /* tripulação e frequência: só um JSON pequeno, nunca áudio */
  dirty() { if (this.dt) return; this.dt = setTimeout(() => { this.dt = 0; if (this.h.sync && !this.dead) { const o = { v: 2, t: this.raw.now(), n: (this.sn = (this.sn || 0) + 1), id: this.raw.me(), S: this.fsm.dump(), m: this.out || null, p: this.pout || null, d: this.dl }; this.out = this.pout = null; this.h.sync(JSON.parse(JSON.stringify(o))); } }, 60); }
  receive(o, outro) { /* outro=true: aeronave diferente na mesma frequência */
    if (!o || o.v !== 2 || this.dead) return; const k = o.id + ':' + o.n; if (o.id === this.raw.me() || this.rk === k) return; const ant = this.rk; this.rk = k; if (!outro) { this.fsm.load(o.S); this.dl = o.d || null; if (this.dl) this.fire('atc:cpdlcMessage', this.dl); }
    const perto = f => !outro || Math.abs(f - this.raw.com()) <= 5; if (!(this.raw.now() - (o.t || 0) < 15000)) { if (!outro) this.view(true); return; } /* quem entra depois recebe só o estado, sem a fala antiga */ if (o.p && perto(o.p.f)) this.push({ sender: 'PILOT', unit: { name: '', freq: o.p.f }, lang: o.p.l, text: o.p.x }); const m = o.m; if (m && perto(m.f)) { const un = { name: m.u, freq: m.f }; if (m.c !== 'VOICE') { if (!outro) this.push({ sender: 'CPDLC', unit: un, lang: m.l, text: m.x }); } else this.audio.enqueue({ spokenText: m.s, lang: m.l, voiceProfile: m.v, rateMultiplier: m.r }, { dist: m.d, onstart: () => this.push({ sender: 'ATC', unit: un, lang: m.l, text: m.x, phraseId: m.i }) }); }
    if (!outro) this.view(true);
  }
  reset() { this.audio.clear(); this.fsm.reset(); this.dog.reset(); this.log.length = 0; this.dl = this.hint = null; this.sAtis = ''; this.audio.setAtis(null); this.fire('atc:cpdlcMessage', null); this.fire('atc:readbackHint', null); this.dirty(); this.view(true); }

  debugApi() {
    const S = this; return { simulatePilotSpeech: t => S.speech(t), press: it => S.press({ intent: it, payload: {} }), setAirport: (icao, fac) => { S.dbg = icao ? { icao, fac: fac || 'GROUND' } : null; if (icao && (!S.fsm.S.on || S.fsm.S.dep !== icao)) { S.fsm.reset(); S.fsm.begin(); S.fsm.S.dep = icao; S.fsm.S.phase = 'ATIS_DEP'; } S.step(true); return S.u; }, forceTrafficOnFinal: v => { S.world.force.final = !!v; }, forceWeatherAlert: nm => { S.world.force.storm = nm === false ? 0 : nm || 20; S.fsm.S.done.stT = -1e9; }, dumpState: () => ({ unit: S.u, fsm: S.fsm.S, tel: { ...S.world.tel }, buttons: S.bt, log: S.log.slice(), mode: S.mode }), manager: S };
  }
  disposeAll() { if (this.dead) return; this.dead = true; for (const t of this.timers) clearInterval(t); this.timers.length = 0; clearTimeout(this.dt); this.input.dispose(); this.audio.dispose(); this.world.fq.clear(); this.world.wxc.clear(); this.world.db = null; this.log.length = 0; this.h = {}; this.fsm.emit = () => 0; }
}
