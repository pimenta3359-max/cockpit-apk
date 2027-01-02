/* ATC por voz: fiscal de telemetria. Roda 1 a 2 vezes por segundo, só com números guardados (não cria objetos no laço). */
import { TOL } from './ATCConfig.js';

const A_HOLD = 1, A_ALT = 2, A_STD = 3, A_QNH = 4;
export class ATCTelemetryWatchdog {
  constructor(world, fsm) { this.w = world; this.f = fsm; this.reset(); }
  reset() { this.inR = null; this.lev = 0; this.la = 0; this.bad = 0; this.tr = 0; this.std = 0; this.qn = 0; this.id = 0; this.n = 0; this.t = 0; this.lock = 0; this.ult = 0; this.first = true; }
  /* repete a advertência; na terceira vez seguida ignorada, avisa do desvio de piloto */
  warn(id, now, u) {
    if (now < this.lock) return 0; if (this.id === id && now - this.t < 13000) return 0; if (this.id !== id || now - this.t > 60000) this.n = 0; this.id = id; this.t = now; this.n++;
    if (this.n > 2) { this.n = 0; this.lock = now + 300000; this.f.S.done.dev = 1; this.f.say('W_DEV', {}, u); return 2; } return 1;
  }
  step(u) {
    const S = this.f.S, w = this.w, t = w.tel; if (!S.on || S.em || !u || u.fac === 'ATIS' || u.fac === 'AFIS' || u.fac === 'UNICOM' || !S.seen[u.icao + u.fac]) { this.first = true; return; } const now = w.raw.now();
    if (t.onGround) { this.lev = 0; this.tr = 0; if (S.prof !== 'HELI') this.runway(u, S, w, t, now); return; }
    this.inR = null; this.first = true; if (S.dev || S.prof !== 'IFR') return; const ta = w.ta(S.phase === 'DEPARTURE' || S.phase === 'TAKEOFF' ? S.dep : S.arr || S.dep), al = t.std || S.alt > ta ? t.paFt : t.altFt;
    /* altitude autorizada, depois de nivelar */
    if (S.alt !== this.la) { this.la = S.alt; this.lev = 0; this.bad = 0; }
    if (S.alt > 0 && !S.exp) { const d = Math.abs(al - S.alt); if (!this.lev) { if (d < 150 && Math.abs(t.vsFpm) < 400) this.lev = 1; } else if (d > TOL.ALT_DEVIATION_FT) { if (++this.bad > 4 && this.warn(A_ALT, now, u) === 1) this.f.say('W_ALT', { altitude: S.alt, ind: al }, u); } else this.bad = 0; }
    /* altímetro na transição */
    if (t.altFt > ta + 400 && !t.std) { this.qn = 0; if (++this.std === 6) this.f.say('W_STD', {}, u); } else if (t.altFt < ta - 400 && t.std && t.vsFpm < 300) { this.std = 0; if (++this.qn === 6 && !S.exp) this.f.say('W_QNH', { qnh: w.wx(S.arr || u.icao).qnh }, u); } else if (t.std === t.altFt > ta) { this.std = 0; this.qn = 0; }
  }
  runway(u, S, w, t, now) {
    const ic = u.icao, a = w.apt(ic); if (!a) return; let r = null; for (let i = 0; i < a.rw.length; i++) if (w.toRunway(a.rw[i], t.lat, t.lon) < TOL.HOLD_SHORT_MARGIN_M) { r = a.rw[i]; break; }
    if (this.first) { this.first = false; this.inR = r; return; } if (!r) { this.inR = null; return; }
    const c = S.clr, x = c.x, ok = (c.ln || c.tk || c.rto) && (r.a === S.rw || r.b === S.rw) || S.phase === 'LANDING' || x && (x.indexOf(r.a) >= 0 || x.indexOf(r.b) >= 0); if (ok) { this.inR = r; return; }
    if (this.inR === r && this.id !== A_HOLD) return; if (t.gsKt < 2 && this.inR === r) return; this.inR = r; if (this.warn(A_HOLD, now, u) === 1) this.f.say('W_HOLD', { runway: S.holdX && (r.a === S.holdX || r.b === S.holdX) ? S.holdX : r.a === S.rw || r.b === S.rw ? S.rw : r.a }, u);
  }
}
