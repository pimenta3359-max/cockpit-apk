/* ATC por voz: leitura do mundo do simulador (só lê, nunca escreve na física). `raw` é a ponte que o jogo entrega. */
import { TOL, FACILITIES, genFreq, hash, isBrazil, transitionAlt } from './ATCConfig.js';

const RAD = Math.PI / 180;
export function distNm(a, b, c, d) { const x = (d - b) * Math.cos((a + c) / 2 * RAD), y = c - a; return Math.hypot(x, y) * 60; }
export function brg(a, b, c, d) { return (Math.atan2((d - b) * Math.cos((a + c) / 2 * RAD), c - a) / RAD + 360) % 360; }
export const dif = (a, b) => ((a - b + 540) % 360) - 180;

/* alcance útil de cada órgão (NM) */
const ALC = { ATIS: 90, DELIVERY: 12, APRON: 12, GROUND: 12, TOWER: 45, DEPARTURE: 90, APPROACH: 90, AFIS: 60, UNICOM: 40, CENTER: 400 };
const LET = { a: 'ATIS', d: 'DELIVERY', p: 'APRON', g: 'GROUND', t: 'TOWER', s: 'DEPARTURE', r: 'APPROACH', c: 'CENTER', f: 'AFIS', u: 'UNICOM' };

export class ATCWorldContext {
  constructor(raw) {
    this.raw = raw; this.db = null; this.fq = new Map(); this.rwA = new Map(); this.wxc = new Map(); this.cel = new Map();
    this.tel = { lat: 0, lon: 0, altFt: 0, aglFt: 0, gsKt: 0, iasKt: 0, hdgDeg: 0, vsFpm: 0, onGround: true, enginesRunning: false, altimeterHpa: 1013, std: false, squawk: '2000', lever: 0, loc: false };
    this.trf = []; this.force = { final: false, storm: 0 }; this.forceEnglish = false; this.vic = []; this.vicT = -1e9; this.st = { k: -1, t: -1e9, u: null };
  }
  read() { this.raw.tel(this.tel); return this.tel; }
  get heli() { return !!this.raw.heli(); }
  callsign() { return this.raw.cs(); }
  plan() { return this.raw.plan(); }
  apt(ic) { return ic ? this.raw.apt(ic) : null; }
  city(ic) { const a = this.apt(ic), d = this.db && this.db[ic]; return a && a.city || d && d.split('|')[0] || ic; }
  lang(ic) { return isBrazil(ic) && !this.forceEnglish ? 'pt' : 'en'; }
  ta(ic) { const a = this.apt(ic); return transitionAlt(ic, a ? a.el : 0); }
  near() { /* aeródromos próximos, recalculado no máximo a cada 4 s */
    const t = this.raw.now(); if (t - this.vicT > 4000) { this.vicT = t; this.vic = this.raw.near(this.tel.lat, this.tel.lon, 8); } return this.vic;
  }
  nearest() { return this.near()[0] || ''; }
  distTo(ic) { const a = this.apt(ic); return a ? distNm(this.tel.lat, this.tel.lon, a.lat, a.lon) : 1e9; }

  /* frequências: 1) publicação brasileira já no jogo 2) base mundial 3) gerador fixo */
  freqs(ic) {
    let o = this.fq.get(ic); if (o) return o;
    o = {}; const d = this.db && this.db[ic], b = this.raw.brf(ic) || {};
    if (d) for (const x of d.split('|').slice(1)) o[LET[x[0]]] = Math.round(parseFloat(x.slice(1)) * 1000);
    for (const k in b) if (b[k]) o[k] = b[k];
    const afis = b.AFIS || o.AFIS && !o.TOWER;
    o.kind = afis ? 'AFIS' : o.TOWER || o.GROUND || o.APPROACH && !o.UNICOM ? 'TWR' : 'UNICOM';
    if (o.kind === 'TWR') {
      if (!o.TOWER) o.TOWER = genFreq(ic, 'GROUND') - 3000; if (!o.GROUND) o.GROUND = o.TOWER; if (!o.DELIVERY) o.DELIVERY = o.GROUND;
      if (!o.APPROACH) o.APPROACH = o.DEPARTURE || genFreq(ic, 'APPROACH'); if (!o.DEPARTURE) o.DEPARTURE = o.APPROACH; if (!o.ATIS) o.ATIS = genFreq(ic, 'ATIS');
    } else if (o.kind === 'UNICOM' && !o.UNICOM) o.UNICOM = 123450;
    if (this.db) this.fq.set(ic, o);
    return o;
  }
  kind(ic) { return ic ? this.freqs(ic).kind : 'UNICOM'; }
  center() { /* centro de área da posição atual */
    return this.centerOf(this.nearest());
  }
  centerOf(ic) { /* nome e frequência não mudam dentro da mesma área */
    const b = this.raw.acc(ic, this.tel.lat, this.tel.lon); if (b && b.nome) return { icao: ic, fac: 'CENTER', freq: b.freq || genFreq(b.nome, 'CENTER'), city: b.nome, nome: b.nome };
    const k = Math.round(this.tel.lat / 8) + ',' + Math.round(this.tel.lon / 10); let c = this.cel.get(k); if (!c) this.cel.set(k, c = { icao: ic, fac: 'CENTER', freq: genFreq(k, 'CENTER'), city: this.city(ic), nome: '' }); return { ...c };
  }
  unit(ic, fac) {
    if (fac === 'CENTER') return this.named(this.center());
    const o = this.freqs(ic); let k = fac;
    if (o.kind !== 'TWR' && fac !== 'ATIS') k = o.kind;
    else if (fac === 'APRON' && !o.APRON) k = 'GROUND';
    if (k === 'DELIVERY' && o.DELIVERY === o.GROUND) k = 'GROUND';
    if (k === 'GROUND' && o.GROUND === o.TOWER) k = 'TOWER';
    const freq = o[k]; if (!freq) return null;
    return this.named({ icao: ic, fac: k, freq, city: this.city(ic) });
  }
  named(u) {
    const pt = this.lang(u.icao) === 'pt', f = FACILITIES[u.fac]; u.lang = pt ? 'pt' : 'en';
    const app = (u.fac === 'APPROACH' || u.fac === 'DEPARTURE') && this.raw.appName(u.icao); const c = app || u.city;
    u.name = u.fac === 'CENTER' && u.nome && pt ? 'Centro ' + u.nome : u.fac === 'AFIS' && pt ? (this.raw.afisName(u.icao) || 'Rádio ' + c) : pt ? f.pt + ' ' + c : c + ' ' + f.en;
    return u;
  }
  /* quem responde na frequência sintonizada */
  station(khz) {
    const t = this.raw.now(), S = this.st; if (S.k === khz && t - S.t < 1500) return S.u;
    S.k = khz; S.t = t; S.u = null; const P = this.plan(), L = this.near().slice(); if (P.dep) L.push(P.dep); if (P.arr) L.push(P.arr);
    let best = null, bd = 1e9; const gnd = this.tel.onGround;
    for (const ic of L) {
      const o = this.freqs(ic), d = this.distTo(ic);
      for (const k in ALC) {
        if (k === 'CENTER' || o[k] === undefined || Math.abs(o[k] - khz) > 5 || d > ALC[k]) continue;
        /* mesma frequência para vários órgãos: o que faz sentido no chão ou no ar */
        const pr = (k === 'DEPARTURE' ? .02 : 0) + (k === 'DELIVERY' ? .01 : 0) + (k === 'TOWER' && gnd && o.GROUND === o.TOWER ? -.01 : 0), q = d + pr;
        if (q < bd) { bd = q; best = { icao: ic, fac: k === 'DELIVERY' && o.DELIVERY === o.GROUND ? 'GROUND' : k === 'GROUND' && o.GROUND === o.TOWER ? 'TOWER' : k, freq: khz, city: this.city(ic), dist: d }; }
      }
    }
    /* centro: o da posição atual e os dos aeródromos em volta, para não perder a chamada na divisa */
    if (!best) for (const ic of L) { const c = this.centerOf(ic); if (Math.abs(c.freq - khz) <= 5) { best = c; best.dist = Math.min(60, this.distTo(c.icao)); break; } }
    if (!best && this.ctr && Math.abs(this.ctr.freq - khz) <= 5 && this.distTo(this.ctr.icao) < ALC.CENTER) best = { ...this.ctr, dist: 90 };
    if (best && best.fac === 'CENTER') this.ctr = { ...best };
    if (!best && khz === 121500) { const ic = this.nearest(); if (ic) best = { icao: ic, fac: 'APPROACH', freq: khz, city: this.city(ic), dist: this.distTo(ic) }; }
    return S.u = best ? this.named(best) : null;
  }

  /* tempo do aeródromo, com a mesma leitura de METAR do jogo */
  wx(ic) {
    const s = this.raw.metar(ic) || '', c = this.wxc.get(ic); if (c && c.s === s && (s || this.raw.now() - c.t < 15000)) return c.v;
    const g = this.raw.parse(s), v = { s, wind: [g.w[0], g.w[1], g.g || 0], vis: g.vis, ts: !!g.ts, rain: /RA|DZ|SH/.test(g.pr || ''), fg: !!g.fg, clouds: (g.L || []).slice(0, 3).map(l => ({ c: l.c, b: l.b, cb: l.t === 'CB' })), qnh: 1013, temp: null, dew: null, rvr: 0 };
    const q = /\bQ(\d{4})\b/.exec(s), a = /\bA(\d{4})\b/.exec(s), t = /(?:^|\s)(M?\d{2})\/(M?\d{2})(?:\s|$)/.exec(s), r = /\bR\d{2}[LRC]?\/[PM]?(\d{4})/.exec(s), n = x => (x[0] === 'M' ? -1 : 1) * +x.replace('M', '');
    if (q) v.qnh = +q[1]; else if (a) v.qnh = Math.round(+a[1] / 100 * 33.8639); else v.qnh = this.raw.qnh() || 1013;
    if (t) { v.temp = n(t[1]); v.dew = n(t[2]); } if (r) v.rvr = +r[1];
    v.lvp = v.vis < 800 || v.rvr && v.rvr < 600; v.ceil = v.clouds.reduce((m, l) => l.c >= 6 ? Math.min(m, l.b) : m, 99999); v.vmc = v.vis >= 5000 && v.ceil >= 1500; v.ws = v.ts || v.wind[2] - v.wind[1] > 15;
    const h = new Date(this.raw.now()); v.letter = String.fromCharCode(65 + (h.getUTCHours() + hash(ic || '') % 26) % 26);
    this.wxc.set(ic, { s, v, t: this.raw.now() }); return v;
  }
  /* pista em uso: vento primeiro, comprimento depois; troca só quando a outra fica 4 kt melhor */
  runway(ic, pref) {
    const a = this.apt(ic); if (!a || !a.rw.length) return null; const w = this.wx(ic).wind, min = this.heli ? 0 : 3000; let b = null, bs = -1e9; const at = this.rwA.get(ic);
    for (const r of a.rw) for (let k = 0; k < 2; k++) {
      const h = k ? (r.hdg + 180) % 360 : r.hdg, id = k ? r.b : r.a; if (r.len < min && a.rw.some(q => q.len >= min)) continue;
      const hw = w[1] * Math.cos((w[0] - h) * RAD), s = hw + r.len / 2500 + (id === pref && hw > -5 ? 6 : 0) + (at === id ? 4 : 0);
      if (s > bs) { bs = s; b = { id, hdg: h, len: r.len, lat: k ? r.lb : r.la, lon: k ? r.mb : r.ma, far: k ? [r.la, r.ma] : [r.lb, r.mb], r }; }
    }
    if (b) this.rwA.set(ic, b.id); return b;
  }
  rwy(ic, id) { const a = this.apt(ic); if (a) for (const r of a.rw) { if (r.a === id) return { id, hdg: r.hdg, len: r.len, lat: r.la, lon: r.ma, far: [r.lb, r.mb], r }; if (r.b === id) return { id, hdg: (r.hdg + 180) % 360, len: r.len, lat: r.lb, lon: r.mb, far: [r.la, r.ma], r }; } return null; }
  /* posição em relação a uma pista: [ao longo, lateral] em metros a partir da cabeceira `a` */
  onR(r, lat, lon, o) {
    const k = Math.cos(r.la * RAD) * 111320, x = (lon - r.ma) * k, y = (lat - r.la) * 110540, ex = (r.mb - r.ma) * k, ey = (r.lb - r.la) * 110540, L = Math.hypot(ex, ey) || 1;
    o[0] = (x * ex + y * ey) / L; o[1] = (x * ey - y * ex) / L; o[2] = L; return o;
  }
  /* distância (m) até a faixa da pista; negativa = dentro */
  toRunway(r, lat, lon) { const o = this.onR(r, lat, lon, TMP), m = (r.w || 150) * .1524, a = Math.max(-o[0], o[0] - o[2], 0), b = Math.abs(o[1]) - m; return a > 0 ? Math.hypot(a, Math.max(b, 0)) : b; }
  /* pista paralela/cruzada no meio do caminho até a cabeceira de destino */
  crossing(ic, lat, lon, lat2, lon2, except) {
    const a = this.apt(ic); if (!a) return null;
    for (const r of a.rw) {
      if (r.a === except || r.b === except || r.len < 2500) continue;
      if (this.toRunway(r, lat, lon) < 30) continue;
      let in_ = false; for (let i = 1; i < 40 && !in_; i++) in_ = this.toRunway(r, lat + (lat2 - lat) * i / 40, lon + (lon2 - lon) * i / 40) < 0;
      if (in_) { const w = this.wx(ic).wind, h = Math.cos((w[0] - r.hdg) * RAD) >= 0; return { id: h ? r.a : r.b, r }; }
    }
    return null;
  }
  traffic() { this.trf.length = 0; this.raw.traffic(this.trf); return this.trf; }
  /* '' livre · 'rwy' alguém na pista · 'final' alguém na final curta */
  occupied(ic, id) {
    if (this.force.final) return 'final'; const q = this.rwy(ic, id); if (!q) return ''; const el = (this.apt(ic) || {}).el || 0; let f = '';
    for (const t of this.traffic()) {
      if (t.gnd) { if (this.toRunway(q.r, t.lat, t.lon) < 5) return 'rwy'; continue; }
      const d = distNm(t.lat, t.lon, q.lat, q.lon); if (d < 5 && t.altFt - el < 2500 && Math.abs(dif(brg(t.lat, t.lon, q.lat, q.lon), q.hdg)) < 25 && Math.abs(dif(t.hdg, q.hdg)) < 40) f = 'final';
    }
    return f;
  }
  conflict() { /* tráfego mais próximo que interessa */
    const T = this.tel; let b = null;
    for (const t of this.traffic()) {
      if (t.gnd) continue; const d = distNm(T.lat, T.lon, t.lat, t.lon), a = t.altFt - T.altFt; if (d > TOL.TRAFFIC_NM || Math.abs(a) > TOL.TRAFFIC_FT || b && d > b.nm) continue;
      const k = Math.round(((brg(T.lat, T.lon, t.lat, t.lon) - T.hdgDeg + 360) % 360) / 30) || 12; b = { id: t.id, nm: d, dft: a, clock: k };
    }
    return b;
  }
  storm() { return this.force.storm || this.raw.storm(); }
  /* aeroporto de alternativa: o mais próximo com pista suficiente */
  alternate(except) {
    for (const ic of this.near()) { const a = this.apt(ic); if (ic !== except && a && a.rw.some(r => r.len >= (this.heli ? 500 : 5000))) return ic; }
    return this.near().find(ic => { const a = this.apt(ic); return a && a.rw.length; }) || '';
  }
}
const TMP = [0, 0, 0];
