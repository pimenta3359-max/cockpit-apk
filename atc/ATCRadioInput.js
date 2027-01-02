/* ATC por voz: PTT, normalizador aeronáutico bilíngue, extrator de dados e classificador de intenções. Sem DOM, sem three.js. */
import { NUM, FON } from './ATCConfig.js';

const limpa = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const FONW = {}; for (const k in FON) FONW[limpa(FON[k]).replace('-', ' ')] = k.toLowerCase();
Object.assign(FONW, { alpha: 'a', eco: 'e', fox: 'f', golfe: 'g', juliet: 'j', julieta: 'j', quilo: 'k', mique: 'm', novembro: 'n', quebeque: 'q', romeu: 'r', uniforme: 'u', vitor: 'v', uisque: 'w', whisky: 'w', xray: 'x', zulo: 'z', iankee: 'y' });
const LADO = { direita: 'R', right: 'R', esquerda: 'L', left: 'L', central: 'C', centro: 'C', center: 'C', centre: 'C' };
/* erros comuns do reconhecimento de voz em fraseologia */
const FIX = [
  [/\bpara o (meu|mel|romeu)\b/g, 'papa romeo'], [/\bpapai? (romeu|meu)\b/g, 'papa romeo'], [/\btaxis\b|\btaxe\b|\btaxei\b|\btaxy\b/g, 'taxi'], [/\bx ray\b|\bxis\b/g, 'xray'],
  [/\b(q|que|ke|qui|cue) ?(n|ene|an) ?(h|aga|age|eight)\b|\bq ?n ?h\b|\bquenia\b/g, 'qnh'], [/\b(i ?l ?s|ai el es|i ele esse)\b/g, 'ils'], [/\bmay day\b|\bmei ?dei\b|\bmedei\b/g, 'mayday'], [/\bpam pam\b|\bpampam\b|\bpane? pane?\b/g, 'pan pan'],
  [/\b(push ?back|puxe beque|push beck|pusheback)\b/g, 'pushback'], [/\bstart ?up\b/g, 'startup'], [/\b(squak|squak|skwak|escoque|squat|esquoque)\b/g, 'squawk'], [/\brun way\b/g, 'runway'], [/\bclear(ed)? (two|too) land\b/g, 'cleared to land'], [/\btake off\b/g, 'takeoff'],
  [/\b(decima[lr]|virgula|ponto|point)\b/g, 'decimal'], [/\bf l (?=\d|\w)/g, 'fl '], [/\bwill co\b|\bwillco\b/g, 'wilco'], [/\bvetor(es)?\b/g, 'vetoracao'], [/\bcotej[a-z]+ (correto|certo)\b/g, '']
];
/* quantos algarismos cabem depois de cada palavra */
const LIM = { pista: 2, runway: 2, rwy: 2, cabeceira: 2, qnh: 4, altimetro: 4, altimeter: 4, ajuste: 4, transponder: 4, squawk: 4, codigo: 4, proa: 3, heading: 3, nivel: 3, level: 3, fl: 3 };

export function normalize(txt, lang) {
  let s = ' ' + limpa(txt).replace(/(\d)[.,](\d{3})(?!\d)/g, (m, a, b) => m.replace(/[.,]/, '§')).replace(/(\d{1,3})§(\d{3})/g, (m, a, b) => +a >= 118 && +a <= 136 ? a + '.' + b : a + b).replace(/(\d),(\d)/g, '$1.$2').replace(/[^a-z0-9. ]+/g, ' ').replace(/\.(?!\d)/g, ' ') + ' ';
  for (const f of FIX) s = s.replace(f[0], f[1]);
  s = s.replace(/(\d)([lrc])\b/g, (m, a, b) => a + ' ' + { l: 'left', r: 'right', c: 'center' }[b]).replace(/\s+/g, ' ');
  const T = s.trim().split(' '), N = NUM[lang] || NUM.en, out = [], nums = [], alt = []; let g = null, lim = 0;
  const val = t => t in N ? N[t] : undefined, dig = t => /^\d+(\.\d+)?$/.test(t);
  const close = () => { if (!g) return; let v = g.mil !== null ? String(g.mil * 1000 + (g.s ? +g.s : 0)) : g.s; if (v) { out.push(v); nums.push(v); if (g.mil !== null) alt.push(+v); } g = null; };
  for (let i = 0; i < T.length; i++) {
    let t = T[i]; if (!t) continue; const nx = T[i + 1] || '';
    if (lang !== 'pt' && g && g.u && (t === 'to' || t === 'too' || t === 'for') && (val(nx) !== undefined && val(nx) < 10)) t = t === 'for' ? 'four' : 'two';
    let v = val(t), lit = false; if (v === undefined && dig(t)) { lit = true; v = +t; }
    if (v !== undefined) {
      if (g && lim && g.mil === null && g.s.replace('.', '').length >= lim && !(g.t && v < 10 && v > 0 && g.s.length <= lim)) { close(); lim = 0; }
      if (lit && t.length > 1) { if (g && !(lim && g.s.length + t.length <= lim) && g.s.slice(-1) !== '.') close(); if (!g) g = { s: '', mil: null, t: 0, u: 0 }; g.s += t; g.t = 0; g.u = 0; continue; }
      if (!g) g = { s: '', mil: null, t: 0, u: 0 };
      if (v < 10) { if (g.t === 100 || g.t === 10 && v > 0) g.s = String(+g.s + v).padStart(g.s.length, '0'); else g.s += v; g.t = 0; g.u = 1; }
      else if (v < 20) { if (g.t === 100) g.s = String(+g.s + v); else g.s += v; g.t = 0; g.u = 0; }
      else if (v < 100) { if (g.t === 100) g.s = String(+g.s + v); else g.s += v; g.t = 10; g.u = 0; }
      else { g.s = g.mil !== null ? String(v) : g.s + v; g.t = 100; g.u = 0; }
      continue;
    }
    if (t === 'mil' || t === 'thousand') { if (g && g.mil === null && g.s.indexOf('.') < 0) { g.mil = +g.s || 1; g.s = ''; g.t = 0; } else { close(); g = { s: '', mil: 1, t: 0, u: 0 }; } lim = 0; continue; }
    if (t === 'hundred' && g && g.s) { g.s = String(+g.s * 100); g.t = 100; continue; }
    if (t === 'decimal' && g && g.mil === null) { g.s += '.'; g.t = 0; lim = 0; continue; }
    if ((t === 'e' || t === 'and') && g && (g.t || g.mil !== null) && (val(nx) !== undefined || dig(nx))) continue;
    if (LADO[t] && g && g.mil === null && /^\d{1,2}$/.test(g.s)) { const r = g.s.padStart(2, '0') + LADO[t]; out.push(r); nums.push(r); g = null; lim = 0; continue; }
    close(); lim = LIM[t] || (lim && /^(de|em|a|of|is|set|hectopascal)$/.test(t) ? lim : 0); out.push(t);
  }
  close();
  return { s: ' ' + out.join(' ') + ' ', nums, alt };
}
/* junta letras do alfabeto fonético: "papa romeo golf" vira "prg" */
function junta(s) { let r = '', b = ''; for (const t of s.trim().split(' ')) { const l = FONW[t] || (/^[a-z]$/.test(t) && b ? t : ''); if (l) b += l; else { if (b) { r += b + ' '; b = ''; } r += t + ' '; } } return ' ' + r + b + ' '; }

const ALVO = [['qnh', /qnh|altimetro|altimeter|ajuste/], ['runway', /pista|runway/], ['squawk', /squawk|transponder|codigo/], ['freq', /frequencia|frequency/], ['wind', /vento|wind/], ['heading', /proa|heading/], ['speed', /velocidade|speed/], ['altitude', /altitude|nivel|level/]];

/* a ordem importa: prioridades globais primeiro */
const I = [
  ['emerg_end', /cancel\w* (a |the )?(emerg|mayday|pan)|emergencia cancelada/], ['mayday', /mayday|socorro|declar\w+ emerg|emergencia/], ['panpan', /pan pan|urgencia/],
  ['req_tng', /toque e arremet|touch and go|toca e arremet/], ['rto', /abort\w*|(cancel|interromp)\w* (a )?decol\w*|rejeit\w*|rejected takeoff|stopping/], ['go_around', /arremet|go(ing)? around|aproximacao perdida|missed approach/],
  ['say_again', /\brepit|\brepet|nao (copiei|entendi|recebi)|diga (novamente|de novo)|say again|\brepeat|^ ?confirm[ea] (a |o )?(pista|qnh|altimetro|transponder|frequencia|altitude|nivel|proa|vento)|^ ?confirm (the )?(runway|altimeter|qnh|squawk|frequency|altitude|level|heading|wind)|(did ?n ?t|did not|negative) cop/], ['radio_check', /teste? de radio|cheque de radio|radio check|como (me )?copia|how do you (read|copy)/],
  ['phone', /pronto para copiar|ready to copy/], ['traffic_sight', /trafego (a|na|em) vista|avist|traffic in sight|visual com o trafego/],
  ['clear_wx', /(livre|fora|clear) (do|da|of) (mau tempo|tempo|tempestade|formac|weather)/], ['req_dev', /desvi|deviat/], ['divert', /altern(ar|ando|o)\b|divert|prosseguir para o alternativo/],
  ['req_svfr', /(vfr|visual) especial|special vfr/], ['req_pdc', /\bpdc\b|data ?link/], ['cpdlc_level', /cpdlc/], ['req_altimeter', /(solicit|request|inform|pe[cd]).*(qnh|altimet)/],
  ['req_push', /pushback|push and start|push/], ['req_start', /acionament|acionar|startup|start engines|girar os motores/],
  ['req_cross', /cruzar|cruzamento|(request|ready to) cross/], ['req_lineup', /(solicit|request|pront|ready).*(alinh|line ?up)/],
  ['heli_taxi', /taxi aereo|hover ?taxi|air taxi|pairado/], ['heli_dep', /posicao presente|present position|decola\w+ do (heliponto|patio)/], ['heli_in', /(pouso|pousar|para|land\w*|inbound).*(heliponto|helipad)/],
  ['req_taxi_vfr', /taxi.*(visual|vfr)|(visual|vfr).*taxi/], ['req_taxi_in', /(pista livre|livre (a|da) pista|livramos|livrou|vacated|clear of).*taxi|taxi.*(estacionament|portao|gate|stand)/], ['vacated', /pista livre|livre (a|da) pista|livramos|(runway|rwy).*vacated|vacated|clear of (the )?runway/],
  ['req_taxi', /(pront[oa]|ready) (para|pro|pra|to|for)( o)? taxi/], ['ready', /pronto.*(decol|partida)?|ponto de espera|ready (for|to)|\bready\b|(solicit|request).*(decol|takeoff|departure)/], ['req_taxi', /\btaxi/],
  ['req_clearance', /(solicit|request|pe[cd]).*(autoriz|clearance|plano)|autorizacao (de )?(plano|trafego)|ifr clearance/],
  ['req_descent', /(solicit|request|pront).*(desc|descent|descend)|ponto ideal|top of descent/], ['req_level', /(solicit|request).*(nivel|level|altitude|subi|climb|cruz|higher|lower)/], ['req_direct', /(solicit|request).*(diret|direct)/],
  ['req_approach', /(solicit|request|para).*(aproxim|approach|ils|rnp|vor)/], ['established', /estabelecid|established|localizador capturado/],
  ['rep_downwind', /perna do vento|downwind/], ['rep_base', /perna base|\bbase\b/], ['rep_final', /\bfinal\b/], ['leave', /livrando a zona|abandon|leaving (the )?(zone|frequency)|frequency change/], ['inbound', /para pouso visual|ingress|inbound|para pouso/],
  ['req_land', /(solicit|request).*(pous|land)|pouso|landing/], ['req_gnd', /encerr|estacionad|closing down|on (stand|blocks)|parked/],
  ['roger', /^ *(\w+ )?(ciente|roger|wilco|copiado|copied|afirm|entendido|ok|positivo)\b/]
];

export class ATCRadioInput {
  /* native: reconhecimento do aparelho {start(lang, onText, onErr), stop()} quando o navegador não tem */
  constructor({ native, onState, onText } = {}) { this.native = native || null; this.onState = onState || (() => 0); this.onText = onText || (() => 0); this.rec = null; this.on = false; this.txt = ''; this.fin = ''; this.tm = 0; this.mute = false; }
  get SR() { return typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null; }
  get supported() { return !this.mute && !!(this.native || this.SR); }
  emit(x) { this.onState({ active: this.on, supported: this.supported, lang: this.lang, transcriptPreview: this.txt, ...x }); }
  startPTT(lang) {
    if (this.on) return true; if (!this.supported) { this.emit({ error: 'sem-microfone' }); return false; }
    this.lang = lang; this.txt = this.fin = ''; this.on = true; this.pend = true; clearTimeout(this.tm);
    const go = (t, f) => { if (!this.pend) return; this.txt = t; if (f) this.fin = t; this.emit(); if (f && !this.on) this.done(); };
    const er = c => { if (!this.pend) return; if (/not-allowed|service-not|permiss/.test(c)) { this.mute = true; this.cancel(); this.emit({ error: /service-not/.test(c) ? 'sem-microfone' : 'negado' }); } else if (!this.on) this.done(); else this.err = c; };
    if (this.native) this.native.start(lang, go, er);
    else try {
      const r = this.rec = new this.SR(); r.lang = lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
      r.onresult = e => { let a = '', f = true; for (let i = 0; i < e.results.length; i++) { a += e.results[i][0].transcript + ' '; f = f && e.results[i].isFinal; } go(a.trim(), f); };
      r.onerror = e => er(e.error || ''); r.onend = () => { if (this.pend && !this.on) this.done(); }; r.start();
    } catch (e) { this.cancel(); return false; }
    this.emit(); return true;
  }
  stopPTT() {
    if (!this.on) return; this.on = false; this.emit();
    try { this.native ? this.native.stop() : this.rec && this.rec.stop(); } catch (e) { }
    clearTimeout(this.tm); if (this.fin && this.fin === this.txt && this.native) { this.done(); return; } this.tm = setTimeout(() => this.done(), 2200);
  }
  done() { if (!this.pend) return; this.pend = false; clearTimeout(this.tm); const t = (this.txt || this.fin).trim(); this.rec = null; this.onText(t, this.lang); }
  cancel() { this.pend = false; this.on = false; clearTimeout(this.tm); try { this.native ? this.native.stop() : this.rec && this.rec.abort(); } catch (e) { } this.rec = null; }
  dispose() { this.cancel(); this.onState = this.onText = () => 0; }

  /* ctx: { lang:'pt'|'en', cs:{text,pt,en}, pending:boolean, phase, cities:[[icao,nome]] } */
  parse(txt, ctx) {
    const lang = ctx.lang || 'pt', n = normalize(txt, lang), s = n.s, j = junta(s), e = { raw: s, nums: n.nums, runways: [] }; let m;
    /* indicativo: inteiro, ou só o fim dele */
    const C = ctx.cs || {}, k = x => junta(normalize(x || '', lang).s).replace(/ /g, ''), all = j.replace(/ /g, ''), a = k(C[lang]), b = k(C.text); if (a && all.includes(a) || b && all.includes(b) || b.length > 4 && all.includes(b.slice(-3))) e.callsign = C.text;
    for (const r of n.nums) if (/^\d{2}[LRC]$/.test(r)) e.runways.push(r); const rx = /(?:pista|runway|rwy|cabeceira) (\d{1,2})([LRC]?)\b/g; while ((m = rx.exec(s))) { const r = m[1].padStart(2, '0') + m[2]; if (!e.runways.includes(r)) e.runways.push(r); }
    for (const r of n.nums) if (/^(0[1-9]|[12]\d|3[0-6])$/.test(r) && !e.runways.includes(r)) e.runways.push(r); e.runway = e.runways[0];
    if ((m = /(?:nivel(?: de voo)?|flight level|\bfl|level) (\d{2,3})\b/.exec(s))) e.flightLevel = +m[1]; if ((m = /\b(\d{3,5}) (?:pes|ft|feet|foot|pe)\b/.exec(s))) e.altitudeFt = +m[1]; else if (n.alt.length && !e.flightLevel) e.altitudeFt = n.alt[0];
    if ((m = /(?:proa|heading|rumo) (\d{1,3})\b/.exec(s))) e.headingDeg = +m[1]; if ((m = /\b(\d{2,3}) (?:nos|knots|kt)\b/.exec(s)) || (m = /(?:velocidade|speed) (?:de |to )?(\d{2,3})\b/.exec(s))) e.speedKt = +m[1];
    if ((m = /(?:qnh|altimetro|altimeter|ajuste)(?: de| em| is)? (\d{3,4})\b/.exec(s))) e.qnh = +m[1] > 2700 && +m[1] < 3200 ? Math.round(+m[1] * .338639) : +m[1]; if ((m = /(?:transponder|squawk|codigo)(?: em| de)? ([0-7]{4})\b/.exec(s))) e.squawk = m[1];
    if ((m = /\b(1[123]\d\.\d{1,3})\b/.exec(s))) e.frequency = Math.round(parseFloat(m[1]) * 1000); else for (const x of n.nums) if (/^1[123]\d{4}$/.test(x) || /^1[123]\d{2}[1-9]$/.test(x)) { e.frequency = x.length === 6 ? +x : +x * 10; break; }
    if ((m = /\b(\d{1,3}) (?:milhas|milha|miles|mile|nm)\b/.exec(s))) e.deviationMiles = Math.min(100, +m[1]); if ((m = /\b(direita|right|esquerda|left)\b/.exec(s))) e.deviationSide = /d|r/.test(m[1][0]) ? 'R' : 'L';
    if ((m = /(?:informacao|information|atis) (\w+)/.exec(s))) { const l = FONW[m[1]] || (/^[a-z]$/.test(m[1]) ? m[1] : ''); if (l) e.atisLetter = l.toUpperCase(); }
    /* intenção */
    let it = ''; for (const r of I) if (r[1].test(s)) { it = r[0]; break; }
    if (it === 'say_again') for (const r of ALVO) if (r[1].test(s)) { e.repeatTarget = r[0]; break; }
    if (it === 'divert') { const w = j.trim().split(' ').filter(x => /^[a-z]{4}$/.test(x)).map(x => x.toUpperCase()); for (const c of ctx.cities || []) if (w.includes(c[0]) || s.includes(' ' + limpa(c[1]) + ' ')) { e.alternateIcao = c[0]; break; } }
    if (it === 'req_direct' && (m = /(?:direto|direct)(?: to| para| a)? (.+)$/.exec(s))) { const w = junta(m[1]).trim().split(' ')[0]; if (/^[a-z]{2,5}$/.test(w)) e.fix = w.toUpperCase(); }
    if (ctx.pending && !['mayday', 'panpan', 'emerg_end', 'say_again', 'radio_check', 'go_around'].includes(it) && !(it === 'rto' && /abort/.test(s)) && !/solicit|request/.test(s)) { it = s.trim() ? 'readback' : 'garbled'; e.any = it === 'readback'; }
    if (!it) it = e.callsign || /\b(passando|subindo|descendo|mantendo|passing|climbing|descending|maintaining|solo|torre|controle|centro|trafego|patio|radio|ground|tower|approach|departure|delivery|control|radar|apron)\b/.test(s) ? 'checkin' : e.runways.length && ctx.phase === 'LANDING' ? 'req_land' : 'garbled';
    e.intent = it; return e;
  }
}
