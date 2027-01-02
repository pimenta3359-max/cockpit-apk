/* ATC por voz: todas as frases, em português (DECEA) e inglês (ICAO). Cada frase é montada duas vezes:
   uma para ler na tela e outra para falar (números e letras na fonia). Sem DOM, sem three.js. */
import { DIG, FACILITIES, digits, fqTxt } from './ATCConfig.js';

const p3 = n => String(Math.round(((n % 360) + 360) % 360) || 360).padStart(3, '0');
const LADO = { pt: { L: 'esquerda', R: 'direita', C: 'central' }, en: { L: 'left', R: 'right', C: 'center' } };
const PHRASE_ID = { v: 0 };

/* formatador: fala=false escreve, fala=true pronuncia */
function fmt(lang, fala, csT, csS) {
  const pt = lang === 'pt', d = s => digits(s, lang);
  const mil = n => { /* altitude em pés, falada */
    const m = Math.floor(n / 1000), c = Math.round(n % 1000 / 100), L = DIG[lang];
    const a = m ? (m > 9 ? d(m) : pt && m === 1 ? '' : L[m]) + (pt ? ' mil' : ' thousand') : '';
    const CE = ['', 'cem', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
    const b = c ? pt ? (m ? ' e ' : '') + CE[c] : ' ' + L[c] + ' hundred' : '';
    return (a + b).trim() || L[0];
  };
  return {
    pt, lang, fala,
    cs: fala ? csS : csT,
    rw: r => !fala ? r : d(String(r).replace(/[LRC]$/, '')) + (/[LRC]$/.test(r) ? ' ' + LADO[lang][r.slice(-1)] : ''),
    alt: (ft, ta) => {
      if (ft > ta) { const n = String(Math.round(ft / 100)).padStart(3, '0'); return fala ? (pt ? 'nível ' : 'flight level ') + d(n) : pt ? 'FL' + n : 'FL' + n; }
      const r = Math.round(ft / 100) * 100;
      return fala ? mil(r) + (pt ? ' pés' : ' feet') : String(r).replace(/\B(?=(\d{3})+$)/g, pt ? '.' : ',') + (pt ? ' pés' : ' ft');
    },
    hdg: h => fala ? d(p3(h)) : p3(h) + (pt ? '°' : ''),
    n: v => fala ? d(Math.round(v)) : String(Math.round(v)),
    num: v => String(Math.round(v)),
    sq: s => fala ? d(s) : s,
    qnh: q => 'QNH ' + (fala ? d(q) : q),
    fq: k => { const t = fqTxt(k).replace(/0+$/, '').replace(/\.$/, '.0'); return fala ? d(t) : t; },
    lst: a => !a || !a.length ? '' : fala ? a.map(x => d(x)).join(', ') : a.join(', '),
    let: l => fala ? digits(l, lang) : l,
    /* vento "000 graus 00 nós" */
    wind: w => {
      if (!w || w[1] < 2) return pt ? 'vento calmo' : 'wind calm';
      const a = fala ? d(p3(w[0])) : p3(w[0]), b = Math.round(w[1]), g = w[2] > w[1] + 4 ? Math.round(w[2]) : 0;
      return pt ? `vento ${a} graus, ${b} nós${g ? `, rajadas de ${g}` : ''}` : `wind ${a} degrees ${b} knots${g ? `, gusting ${g}` : ''}`;
    },
    name: s => fala ? String(s).replace(/\b(ILS|VOR|RNP|RNAV|NDB|LOC)\b/g, m => m.split('').join(' ')).replace(/\b(\d)([A-Z])\b/g, (m, a, b) => d(a) + ' ' + d(b)) : s
  };
}

export function unitName(lang, facility, city) { const f = FACILITIES[facility] || FACILITIES.GROUND; return lang === 'pt' ? f.pt + ' ' + city : city + ' ' + f.en; }

const rel = (f, t) => { /* tráfego relativo */
  const h = t.clock, d = Math.max(1, Math.round(t.nm)), a = Math.round(Math.abs(t.dft) / 100) * 100, s = t.dft > 0;
  if (f.pt) return `tráfego às ${h} horas, ${d} ${d > 1 ? 'milhas' : 'milha'}, ${a < 200 ? 'mesma altitude' : (f.fala ? f.alt(a, 9e9) : f.alt(a, 9e9)) + (s ? ' acima' : ' abaixo')}`;
  return `traffic ${h} o'clock, ${d} ${d > 1 ? 'miles' : 'mile'}, ${a < 200 ? 'same altitude' : f.alt(a, 9e9) + (s ? ' above' : ' below')}`;
};

/* p: parâmetros · f: formatador. Cada entrada devolve [pt, en] preguiçosos */
const T = {
  CHECK_OK: [(f, p) => `${f.cs}, ${p.un}, prossiga.`, (f, p) => `${f.cs}, ${p.un}, go ahead.`],
  CLR: [
    (f, p) => `${f.cs}, autorizado para ${p.dest}${p.sid ? `, saída ${f.name(p.sid)}` : ', proa da rota'}, pista ${f.rw(p.runway)}, suba inicialmente para ${f.alt(p.altitude, p.ta)}, transponder ${f.sq(p.squawk)}${p.info ? `. Informação ${f.let(p.info)} em vigor` : ''}.`,
    (f, p) => `${f.cs}, cleared to ${p.dest}${p.sid ? ` via ${f.name(p.sid)} departure` : ', as filed'}, runway ${f.rw(p.runway)}, initial climb ${f.alt(p.altitude, p.ta)}, squawk ${f.sq(p.squawk)}${p.info ? `. Information ${f.let(p.info)} is current` : ''}.`],
  RB_OK: [(f, p) => `${f.cs}, cotejamento correto.${p.mais ? ' ' + p.mais(f) : ''}`, (f, p) => `${f.cs}, readback correct.${p.mais ? ' ' + p.mais(f) : ''}`],
  PUSH: [
    (f, p) => `${f.cs}, pushback e acionamento aprovados, ${f.qnh(p.qnh)}. Reporte pronto para o táxi.`,
    (f, p) => `${f.cs}, pushback and start-up approved, ${f.qnh(p.qnh)}. Report ready to taxi.`],
  START: [
    (f, p) => `${f.cs}, acionamento aprovado, ${f.qnh(p.qnh)}. Reporte pronto.`,
    (f, p) => `${f.cs}, start-up approved, ${f.qnh(p.qnh)}. Report ready.`],
  TAXI: [
    (f, p) => `${f.cs}, taxie para o ponto de espera da pista ${f.rw(p.runway)}${p.via && p.via.length ? ' via ' + f.lst(p.via) : ''}${p.holdX ? `, mantenha posição antes da pista ${f.rw(p.holdX)}` : ''}, ${f.qnh(p.qnh)}.`,
    (f, p) => `${f.cs}, taxi to holding point runway ${f.rw(p.runway)}${p.via && p.via.length ? ' via ' + f.lst(p.via) : ''}${p.holdX ? `, hold short of runway ${f.rw(p.holdX)}` : ''}, ${f.qnh(p.qnh)}.`],
  CROSS: [(f, p) => `${f.cs}, cruze a pista ${f.rw(p.runway)}, reporte livre.`, (f, p) => `${f.cs}, cross runway ${f.rw(p.runway)}, report vacated.`],
  HOLDSHORT: [
    (f, p) => `${f.cs}, mantenha posição antes da pista ${f.rw(p.runway)}${p.trf ? ', ' + p.trf(f) : ''}.`,
    (f, p) => `${f.cs}, hold short of runway ${f.rw(p.runway)}${p.trf ? ', ' + p.trf(f) : ''}.`],
  LINEUP: [
    (f, p) => `${f.cs}, alinhe e mantenha, pista ${f.rw(p.runway)}.`,
    (f, p) => `${f.cs}, line up and wait, runway ${f.rw(p.runway)}.`],
  LINEUP_COND: [
    (f, p) => `${f.cs}, após o tráfego na final, alinhe e mantenha pista ${f.rw(p.runway)}, após o tráfego.`,
    (f, p) => `${f.cs}, behind the landing traffic, line up and wait runway ${f.rw(p.runway)}, behind.`],
  TKOF: [
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, pista ${f.rw(p.runway)}, autorizado decolar.`,
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, runway ${f.rw(p.runway)}, cleared for take-off.`],
  TKOF_VFR: [
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, pista ${f.rw(p.runway)}, autorizado decolar, ${p.leave ? 'reporte livre da zona' : 'circuito de tráfego, reporte perna do vento'}.`,
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, runway ${f.rw(p.runway)}, cleared for take-off, ${p.leave ? 'report leaving the zone' : 'join the traffic circuit, report downwind'}.`],
  RTO_ACK: [
    (f, p) => `${f.cs}, ciente, decolagem abortada. Livre a pista quando possível. Necessita de assistência?`,
    (f, p) => `${f.cs}, roger, take-off aborted. Vacate when able. Do you require assistance?`],
  CONTACT: [
    (f, p) => `${f.cs}, chame ${p.un}, ${f.fq(p.freq)}.`,
    (f, p) => `${f.cs}, contact ${p.un}, ${f.fq(p.freq)}.`],
  RADAR_CLIMB: [
    (f, p) => `${f.cs}, contato radar, suba para ${f.alt(p.altitude, p.ta)}${p.sid ? `, prossiga na saída ${f.name(p.sid)}` : ''}.`,
    (f, p) => `${f.cs}, radar contact, climb to ${f.alt(p.altitude, p.ta)}${p.sid ? `, continue on ${f.name(p.sid)} departure` : ''}.`],
  CLIMB: [(f, p) => `${f.cs}, suba para ${f.alt(p.altitude, p.ta)}.`, (f, p) => `${f.cs}, climb to ${f.alt(p.altitude, p.ta)}.`],
  DESCEND: [
    (f, p) => `${f.cs}, desça para ${f.alt(p.altitude, p.ta)}${p.qnh && p.altitude <= p.ta ? ', ' + f.qnh(p.qnh) : ''}${p.star ? `, chegada ${f.name(p.star)}` : ''}, pista ${f.rw(p.runway)} em ${p.dest}.`,
    (f, p) => `${f.cs}, descend to ${f.alt(p.altitude, p.ta)}${p.qnh && p.altitude <= p.ta ? ', ' + f.qnh(p.qnh) : ''}${p.star ? `, ${f.name(p.star)} arrival` : ''}, expect runway ${f.rw(p.runway)} at ${p.dest}.`],
  LEVEL: [(f, p) => `${f.cs}, mantenha ${f.alt(p.altitude, p.ta)}.`, (f, p) => `${f.cs}, maintain ${f.alt(p.altitude, p.ta)}.`],
  ENR: [(f, p) => `${f.cs}, contato radar, mantenha ${f.alt(p.altitude, p.ta)}, prossiga conforme plano.`, (f, p) => `${f.cs}, radar contact, maintain ${f.alt(p.altitude, p.ta)}, proceed as filed.`],
  DIRECT: [(f, p) => `${f.cs}, autorizado direto ${f.let(p.to)}.`, (f, p) => `${f.cs}, cleared direct ${f.let(p.to)}.`],
  ARR_INFO: [
    (f, p) => `${f.cs}, contato radar, espere aproximação ${f.name(p.iac)}, pista ${f.rw(p.runway)}, ${f.qnh(p.qnh)}${p.altitude ? `, desça para ${f.alt(p.altitude, p.ta)}` : ''}.`,
    (f, p) => `${f.cs}, radar contact, expect ${f.name(p.iac)} approach, runway ${f.rw(p.runway)}, ${f.qnh(p.qnh)}${p.altitude ? `, descend to ${f.alt(p.altitude, p.ta)}` : ''}.`],
  SPEED: [(f, p) => `${f.cs}, reduza para ${f.n(p.speed)} nós${p.seq ? `, número ${f.num(p.seq)} na sequência` : ''}.`, (f, p) => `${f.cs}, reduce speed ${f.n(p.speed)} knots${p.seq ? `, number ${f.num(p.seq)} in sequence` : ''}.`],
  VECTOR: [(f, p) => `${f.cs}, voe proa ${f.hdg(p.heading)}, vetoração para a pista ${f.rw(p.runway)}.`, (f, p) => `${f.cs}, fly heading ${f.hdg(p.heading)}, vectors runway ${f.rw(p.runway)}.`],
  ORBIT: [(f, p) => `${f.cs}, faça uma órbita pela direita para separação, ${rel(f, p.t)}.`, (f, p) => `${f.cs}, orbit right for spacing, ${rel(f, p.t)}.`],
  APP_CLR: [
    (f, p) => `${f.cs}, autorizado aproximação ${f.name(p.iac)}, pista ${f.rw(p.runway)}, mantenha ${f.alt(p.altitude, p.ta)} até estabelecido. Reporte estabelecido.`,
    (f, p) => `${f.cs}, cleared ${f.name(p.iac)} approach, runway ${f.rw(p.runway)}, maintain ${f.alt(p.altitude, p.ta)} until established. Report established.`],
  LAND: [
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, pista ${f.rw(p.runway)}, autorizado pouso.`,
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, runway ${f.rw(p.runway)}, cleared to land.`],
  TNG: [
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, pista ${f.rw(p.runway)}, autorizado toque e arremetida.`,
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, runway ${f.rw(p.runway)}, cleared touch and go.`],
  CONT_APP: [
    (f, p) => `${f.cs}, continue a aproximação, pista ${f.rw(p.runway)}, número dois, tráfego ${p.occ === 'rwy' ? 'na pista' : 'na final'}.`,
    (f, p) => `${f.cs}, continue approach, runway ${f.rw(p.runway)}, number two, traffic ${p.occ === 'rwy' ? 'on the runway' : 'on final'}.`],
  GA_ORDER: [
    (f, p) => `${f.cs}, arremeta, arremeta imediatamente, ${p.why === 'rwy' ? 'pista ocupada' : 'sem autorização de pouso'}. Proa da pista, suba para ${f.alt(p.altitude, p.ta)}.`,
    (f, p) => `${f.cs}, go around, I say again, go around, ${p.why === 'rwy' ? 'runway occupied' : 'no landing clearance'}. Runway heading, climb to ${f.alt(p.altitude, p.ta)}.`],
  GA_ACK: [
    (f, p) => `${f.cs}, ciente da arremetida. Mantenha a proa da pista, suba para ${f.alt(p.altitude, p.ta)}, chame ${p.un}, ${f.fq(p.freq)}.`,
    (f, p) => `${f.cs}, roger, going around. Runway heading, climb to ${f.alt(p.altitude, p.ta)}, contact ${p.un}, ${f.fq(p.freq)}.`],
  GA_VFR: [
    (f, p) => `${f.cs}, ciente da arremetida. Reingresse no circuito da pista ${f.rw(p.runway)}, reporte perna do vento.`,
    (f, p) => `${f.cs}, roger, going around. Rejoin the circuit runway ${f.rw(p.runway)}, report downwind.`],
  VACATE: [
    (f, p) => `${f.cs}, livre a pista quando possível e chame ${p.un}, ${f.fq(p.freq)}.`,
    (f, p) => `${f.cs}, vacate when able, contact ${p.un}, ${f.fq(p.freq)}.`],
  TAXI_IN: [
    (f, p) => `${f.cs}, taxie para ${p.gate ? 'a posição ' + f.let(p.gate) : 'o pátio'}${p.via && p.via.length ? ' via ' + f.lst(p.via) : ''}${p.holdX ? `, mantenha posição antes da pista ${f.rw(p.holdX)}` : ''}.`,
    (f, p) => `${f.cs}, taxi to ${p.gate ? 'stand ' + f.let(p.gate) : 'the apron'}${p.via && p.via.length ? ' via ' + f.lst(p.via) : ''}${p.holdX ? `, hold short of runway ${f.rw(p.holdX)}` : ''}.`],
  BYE: [(f, p) => `${f.cs}, bem-vindo a ${p.dest}. Plano encerrado, bom descanso.`, (f, p) => `${f.cs}, welcome to ${p.dest}. Flight plan closed, good day.`],
  /* VFR e SVFR */
  VFR_JOIN: [
    (f, p) => `${f.cs}, ingresse na perna do vento da pista ${f.rw(p.runway)}, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}. Reporte perna do vento.`,
    (f, p) => `${f.cs}, join downwind runway ${f.rw(p.runway)}, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}. Report downwind.`],
  VFR_DOWN: [
    (f, p) => `${f.cs}, ciente, número ${f.num(p.seq)}${p.seq > 1 ? ', siga o tráfego na final' : ''}. Reporte na final, pista ${f.rw(p.runway)}.`,
    (f, p) => `${f.cs}, roger, number ${f.num(p.seq)}${p.seq > 1 ? ', follow traffic on final' : ''}. Report final, runway ${f.rw(p.runway)}.`],
  VFR_LEAVE: [
    (f, p) => `${f.cs}, abandono da frequência aprovado, transponder ${f.sq('2000')}. Bom voo.`,
    (f, p) => `${f.cs}, frequency change approved, squawk ${f.sq('7000')}. Good day.`],
  SVFR: [
    (f, p) => `${f.cs}, autorizado VFR especial na zona de controle, mantenha condições visuais, não acima de ${f.alt(p.altitude, 9e9)}, pista ${f.rw(p.runway)}, ${f.qnh(p.qnh)}.`,
    (f, p) => `${f.cs}, cleared special VFR within the control zone, maintain visual conditions, not above ${f.alt(p.altitude, 9e9)}, runway ${f.rw(p.runway)}, ${f.qnh(p.qnh)}.`],
  VMC_NO: [
    (f, p) => `${f.cs}, aeródromo abaixo dos mínimos visuais. Solicite VFR especial ou plano por instrumentos.`,
    (f, p) => `${f.cs}, aerodrome below visual minima. Request special VFR or an instrument flight plan.`],
  /* helicóptero */
  HELI_TAXI: [
    (f, p) => `${f.cs}, autorizado táxi aéreo até ${p.to === 'FATO' ? 'a área de decolagem' : 'o pátio'}, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}.`,
    (f, p) => `${f.cs}, air taxi to ${p.to === 'FATO' ? 'the departure area' : 'the apron'} approved, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}.`],
  HELI_TKOF: [
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, autorizado decolar da posição presente${p.cross ? `, cruze a pista ${f.rw(p.cross)} a ${f.alt(500, 9e9)}` : ''}, prossiga pelo corredor visual, não acima de ${f.alt(p.altitude, 9e9)}.`,
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, cleared for take-off from present position${p.cross ? `, cross runway ${f.rw(p.cross)} at ${f.alt(500, 9e9)}` : ''}, proceed via helicopter route, not above ${f.alt(p.altitude, 9e9)}.`],
  HELI_IN: [
    (f, p) => `${f.cs}, prossiga pelo corredor visual para ${p.pad}, não acima de ${f.alt(p.altitude, 9e9)}, ${f.qnh(p.qnh)}. Reporte na final.`,
    (f, p) => `${f.cs}, proceed via helicopter route to ${p.pad}, not above ${f.alt(p.altitude, 9e9)}, ${f.qnh(p.qnh)}. Report final.`],
  HELI_LAND: [
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, autorizado pouso, ${p.pad}.`,
    (f, p) => `${f.cs}, ${f.wind(p.wind)}, cleared to land at ${p.pad}.`],
  HELI_FREE: [
    (f, p) => `${f.cs}, ${p.pad} fora da zona de controle, pouso e decolagem a seu critério, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}.`,
    (f, p) => `${f.cs}, ${p.pad} is outside controlled airspace, land and depart at your discretion, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}.`],
  /* AFIS e frequência livre: só informação, nunca autorização */
  AFIS: [
    (f, p) => `${f.cs}, ${p.un}, pista preferencial ${f.rw(p.runway)}, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}, ${p.trf ? p.trf(f) : 'sem tráfego conhecido'}. ${p.ato || 'Prossiga a seu critério.'}`,
    (f, p) => `${f.cs}, ${p.un}, preferred runway ${f.rw(p.runway)}, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}, ${p.trf ? p.trf(f) : 'no reported traffic'}. ${p.ato || 'Proceed at your discretion.'}`],
  /* clima, altímetro e alternativo */
  QNH_NEW: [(f, p) => `${f.cs}, ${f.qnh(p.qnh)}.`, (f, p) => `${f.cs}, ${f.qnh(p.qnh)}.`],
  RWY_CHG: [
    (f, p) => `${f.cs}, mudança de pista. Pista em uso agora ${f.rw(p.runway)}, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}.`,
    (f, p) => `${f.cs}, runway change. Runway in use now ${f.rw(p.runway)}, ${f.wind(p.wind)}, ${f.qnh(p.qnh)}.`],
  LVP: [
    (f, p) => `${f.cs}, procedimentos de baixa visibilidade em vigor, visibilidade ${f.num(p.vis)} metros${p.rvr ? `, R V R ${f.num(p.rvr)} metros` : ''}.`,
    (f, p) => `${f.cs}, low visibility procedures in force, visibility ${f.num(p.vis)} metres${p.rvr ? `, R V R ${f.num(p.rvr)} metres` : ''}.`],
  DEV_OK: [
    (f, p) => `${f.cs}, desvio de ${f.num(p.miles)} milhas à ${p.side === 'L' ? 'esquerda' : 'direita'} da rota aprovado. Reporte livre do mau tempo.`,
    (f, p) => `${f.cs}, deviation ${f.num(p.miles)} miles ${p.side === 'L' ? 'left' : 'right'} of track approved. Report clear of weather.`],
  DEV_END: [(f, p) => `${f.cs}, ciente, retome a navegação própria.`, (f, p) => `${f.cs}, roger, resume own navigation.`],
  WX_AVISO: [
    (f, p) => `${f.cs}, atividade de tempestade à frente, ${f.num(p.nm)} milhas. Informe suas intenções.`,
    (f, p) => `${f.cs}, thunderstorm activity ahead, ${f.num(p.nm)} miles. Advise intentions.`],
  DIVERT: [
    (f, p) => `${f.cs}, ciente, alternando ${p.dest}. Autorizado direto ${f.let(p.icao)}, proa ${f.hdg(p.heading)}, distância ${f.num(p.nm)} milhas, mantenha ${f.alt(p.altitude, p.ta)}.`,
    (f, p) => `${f.cs}, roger, diverting to ${p.dest}. Cleared direct ${f.let(p.icao)}, heading ${f.hdg(p.heading)}, distance ${f.num(p.nm)} miles, maintain ${f.alt(p.altitude, p.ta)}.`],
  /* prioridade */
  MAYDAY: [
    (f, p) => `${f.cs}, recebido o seu MAYDAY. Transponder ${f.sq('7700')}, altitude e proa a seu critério. Aeroporto mais próximo ${p.dest}, proa ${f.hdg(p.heading)}, ${f.num(p.nm)} milhas, pista ${f.rw(p.runway)}, ${f.wind(p.wind)}. Todas as estações, mantenham silêncio nesta frequência.`,
    (f, p) => `${f.cs}, roger MAYDAY. Squawk ${f.sq('7700')}, altitude and heading at your discretion. Nearest airport ${p.dest}, heading ${f.hdg(p.heading)}, ${f.num(p.nm)} miles, runway ${f.rw(p.runway)}, ${f.wind(p.wind)}. All stations, stop transmitting, MAYDAY.`],
  PANPAN: [
    (f, p) => `${f.cs}, recebido PAN PAN. Prioridade concedida. Aeroporto mais próximo ${p.dest}, proa ${f.hdg(p.heading)}, ${f.num(p.nm)} milhas. Informe suas intenções.`,
    (f, p) => `${f.cs}, roger PAN PAN. You have priority. Nearest airport ${p.dest}, heading ${f.hdg(p.heading)}, ${f.num(p.nm)} miles. Advise intentions.`],
  EMERG_END: [(f, p) => `${f.cs}, ciente, emergência cancelada. Reassuma a navegação.`, (f, p) => `${f.cs}, roger, emergency cancelled. Resume normal navigation.`],
  RADIO: [(f, p) => `${f.cs}, ${p.un}, cópia cinco de cinco.`, (f, p) => `${f.cs}, ${p.un}, read you five by five.`],
  /* cotejamento */
  RB_BAD: [
    (f, p) => `Negativo, ${f.cs}. Corrijo: ${p.itens(f)}. Confirme.`,
    (f, p) => `Negative, ${f.cs}. Readback incorrect: ${p.itens(f)}. Confirm.`],
  GARBLED: [(f, p) => `${p.semCs ? 'Estação chamando' : f.cs}, última transmissão ininteligível, repita.`, (f, p) => `${p.semCs ? 'Station calling' : f.cs}, unreadable, say again.`],
  WRONG_UNIT: [
    (f, p) => `${f.cs}, para isso chame ${p.un}, ${f.fq(p.freq)}.`,
    (f, p) => `${f.cs}, for that contact ${p.un}, ${f.fq(p.freq)}.`],
  NOT_YET: [(f, p) => `${f.cs}, negativo. ${p.pq}`, (f, p) => `${f.cs}, negative. ${p.pq}`],
  STANDBY: [(f, p) => `${f.cs}, aguarde.`, (f, p) => `${f.cs}, stand by.`],
  ROGER: [(f, p) => `${f.cs}, ciente.`, (f, p) => `${f.cs}, roger.`],
  TRAFFIC: [(f, p) => `${f.cs}, ${rel(f, p.t)}. Informe se avistar.`, (f, p) => `${f.cs}, ${rel(f, p.t)}. Report in sight.`],
  PART: [(f, p) => `${f.cs}, repito, ${p.itens(f)}.`, (f, p) => `${f.cs}, I say again, ${p.itens(f)}.`],
  /* fiscal de telemetria */
  W_HOLD: [
    (f, p) => `${f.cs}, mantenha posição imediatamente! Você não tem autorização para ingressar na pista ${f.rw(p.runway)}!`,
    (f, p) => `${f.cs}, stop immediately! You are not cleared to enter runway ${f.rw(p.runway)}!`],
  W_ALT: [
    (f, p) => `${f.cs}, verifique altitude. Autorizado ${f.alt(p.altitude, p.ta)}, seu transponder indica ${f.alt(p.ind, p.ta)}.`,
    (f, p) => `${f.cs}, check altitude. Cleared ${f.alt(p.altitude, p.ta)}, your transponder shows ${f.alt(p.ind, p.ta)}.`],
  W_STD: [(f, p) => `${f.cs}, confirme altímetro em ${f.n(1013)}, passando a altitude de transição.`, (f, p) => `${f.cs}, confirm altimeter ${f.n(1013)}, passing transition altitude.`],
  W_QNH: [(f, p) => `${f.cs}, abaixo do nível de transição, ajuste ${f.qnh(p.qnh)}.`, (f, p) => `${f.cs}, below transition level, set ${f.qnh(p.qnh)}.`],
  W_DEV: [
    (f, p) => `${f.cs}, possível desvio de piloto. Avise quando estiver pronto para copiar um número de telefone.`,
    (f, p) => `${f.cs}, possible pilot deviation. Advise ready to copy a phone number.`]
};

/* itens cotejáveis, na ordem em que se fala */
const ITEM = {
  act: (f, v) => { const L = { tkof: ['autorizado decolar', 'cleared for take-off'], land: ['autorizado pouso', 'cleared to land'], tng: ['autorizado toque e arremetida', 'cleared touch and go'], lineup: ['alinhar e manter', 'line up and wait'], lineupc: ['após o tráfego, alinhar e manter', 'behind the traffic, line up and wait'], cross: ['cruzar', 'cross'], hold: ['manter posição antes', 'hold short'] }; return L[v] ? L[v][f.pt ? 0 : 1] : ''; },
  runway: (f, v) => (f.pt ? 'pista ' : 'runway ') + f.rw(v),
  altitude: (f, v, p) => f.alt(v, p.ta), heading: (f, v) => (f.pt ? 'proa ' : 'heading ') + f.hdg(v), speed: (f, v) => f.n(v) + (f.pt ? ' nós' : ' knots'),
  qnh: (f, v) => f.qnh(v), squawk: (f, v) => (f.pt ? 'transponder ' : 'squawk ') + f.sq(v), freq: (f, v) => f.fq(v),
  holdX: (f, v) => (f.pt ? 'mantendo antes da pista ' : 'holding short of runway ') + f.rw(v)
};
const ORDEM = ['act', 'holdX', 'runway', 'heading', 'altitude', 'speed', 'qnh', 'squawk', 'freq'];

/* quais itens cada frase exige no cotejamento */
const RB = {
  CLR: p => ({ runway: p.runway, altitude: p.altitude, squawk: p.squawk }),
  PUSH: p => ({ qnh: p.qnh }), START: p => ({ qnh: p.qnh }),
  TAXI: p => p.holdX ? { runway: p.runway, holdX: p.holdX, qnh: p.qnh } : { runway: p.runway, qnh: p.qnh },
  TAXI_IN: p => p.holdX ? { holdX: p.holdX } : null,
  CROSS: p => ({ act: 'cross', runway: p.runway }), HOLDSHORT: p => ({ act: 'hold', runway: p.runway }),
  LINEUP: p => ({ act: 'lineup', runway: p.runway }), LINEUP_COND: p => ({ act: 'lineupc', runway: p.runway }),
  TKOF: p => ({ act: 'tkof', runway: p.runway }), TKOF_VFR: p => ({ act: 'tkof', runway: p.runway }),
  CONTACT: p => ({ freq: p.freq }), GA_ACK: p => ({ altitude: p.altitude, freq: p.freq }), VACATE: p => ({ freq: p.freq }),
  RADAR_CLIMB: p => ({ altitude: p.altitude }), CLIMB: p => ({ altitude: p.altitude }), LEVEL: p => ({ altitude: p.altitude }), ENR: p => ({ altitude: p.altitude }),
  DESCEND: p => p.qnh && p.altitude <= p.ta ? { altitude: p.altitude, qnh: p.qnh, runway: p.runway } : { altitude: p.altitude, runway: p.runway },
  ARR_INFO: p => p.altitude ? { runway: p.runway, qnh: p.qnh, altitude: p.altitude } : { runway: p.runway, qnh: p.qnh },
  SPEED: p => ({ speed: p.speed }), VECTOR: p => ({ heading: p.heading }),
  APP_CLR: p => ({ runway: p.runway, altitude: p.altitude }), LAND: p => ({ act: 'land', runway: p.runway }), TNG: p => ({ act: 'tng', runway: p.runway }),
  CONT_APP: p => ({ runway: p.runway }), VFR_JOIN: p => ({ runway: p.runway, qnh: p.qnh }), VFR_DOWN: p => ({ runway: p.runway }),
  SVFR: p => ({ altitude: p.altitude, runway: p.runway, qnh: p.qnh }),
  HELI_TAXI: p => ({ qnh: p.qnh }), HELI_TKOF: p => ({ act: 'tkof', altitude: p.altitude }), HELI_IN: p => ({ altitude: p.altitude, qnh: p.qnh }), HELI_LAND: () => ({ act: 'land' }),
  QNH_NEW: p => ({ qnh: p.qnh }), RWY_CHG: p => ({ runway: p.runway, qnh: p.qnh }), DIVERT: p => ({ heading: p.heading, altitude: p.altitude }), W_QNH: p => ({ qnh: p.qnh })
};

export class ATCPhraseologyEngine {
  /* cs: {text, pt, en} escrito e falado em cada idioma */
  constructor() { this.cs = { text: '', pt: '', en: '' }; }
  setCallsign(c) { this.cs = c; }
  f(lang, fala) { return fmt(lang, fala, this.cs.text, this.cs[lang] || this.cs.text); }

  build(id, p, lang, voice) {
    const t = T[id]; if (!t) throw new Error('frase sem modelo: ' + id);
    const k = lang === 'pt' ? 0 : 1, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const exp = RB[id] ? RB[id](p) : null;
    return { phraseId: id, n: ++PHRASE_ID.v, text: cap(t[k](this.f(lang, false), p)), spokenText: t[k](this.f(lang, true), p), audioTokens: [], lang, voiceProfile: voice || null, expectedReadback: exp ? { ...exp, ta: p.ta } : null, channel: 'VOICE' };
  }
  items(exp, keys) { return f => ORDEM.filter(k => keys.includes(k) && exp[k] !== undefined).map(k => ITEM[k](f, exp[k], exp)).filter(Boolean).join(', '); }
  /* cotejamento que o piloto deveria falar */
  readback(exp, lang) {
    const k = ORDEM.filter(x => exp[x] !== undefined), g = this.items(exp, k), mk = fala => { const f = this.f(lang, fala), s = g(f); return s.charAt(0).toUpperCase() + s.slice(1) + ', ' + f.cs + '.'; };
    return { text: mk(false), spokenText: mk(true) };
  }

  atis(p, lang, voice) {
    const mk = fala => {
      const f = this.f(lang, fala), x = [], tp = v => (v < 0 ? (f.pt ? 'menos ' : 'minus ') : '') + Math.abs(Math.round(v));
      const nb = f.pt ? { 2: 'poucas nuvens', 4: 'nuvens esparsas', 6: 'nublado', 8: 'encoberto' } : { 2: 'few clouds', 4: 'scattered clouds', 6: 'broken', 8: 'overcast' };
      if (f.pt) {
        x.push(`Informação ${f.let(p.letter)}, aeroporto de ${p.city}`, `Pista em uso ${f.rw(p.runway)}`, f.wind(p.wind).replace(/^v/, 'V'), `Visibilidade ${p.vis >= 9999 ? '10 quilômetros ou mais' : f.num(p.vis) + ' metros'}`);
        if (p.ts) x.push('Trovoada no aeródromo'); if (p.rain) x.push('Chuva');
        x.push(p.clouds.length ? p.clouds.map(c => `${nb[c.c] || 'nuvens'} a ${f.alt(c.b, 9e9)}${c.cb ? ', cumulonimbus' : ''}`).join(', ') : 'Sem nuvens significativas');
        if (p.temp !== null) x.push(`Temperatura ${tp(p.temp)}, ponto de orvalho ${tp(p.dew)}`);
        x.push(f.qnh(p.qnh)); if (p.lvp) x.push('Procedimentos de baixa visibilidade em vigor'); if (p.ws) x.push('Cuidado com tesoura de vento');
        x.push(`No contato inicial, informe ter recebido a informação ${f.let(p.letter)}`);
      } else {
        x.push(`${p.city} information ${f.let(p.letter)}`, `Runway in use ${f.rw(p.runway)}`, f.wind(p.wind).replace(/^w/, 'W'), `Visibility ${p.vis >= 9999 ? '10 kilometres or more' : f.num(p.vis) + ' metres'}`);
        if (p.ts) x.push('Thunderstorm'); if (p.rain) x.push('Rain');
        x.push(p.clouds.length ? p.clouds.map(c => `${nb[c.c] || 'clouds'} ${f.alt(c.b, 9e9)}${c.cb ? ', cumulonimbus' : ''}`).join(', ') : 'No significant clouds');
        if (p.temp !== null) x.push(`Temperature ${tp(p.temp)}, dew point ${tp(p.dew)}`);
        x.push(f.qnh(p.qnh)); if (p.lvp) x.push('Low visibility procedures in force'); if (p.ws) x.push('Caution wind shear');
        x.push(`Advise on first contact you have information ${f.let(p.letter)}`);
      }
      return x.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('. ') + '.';
    };
    return { phraseId: 'ATIS', n: ++PHRASE_ID.v, text: mk(false), spokenText: mk(true), audioTokens: [], lang, voiceProfile: voice || null, expectedReadback: null, channel: 'VOICE' };
  }

  /* PDC e CPDLC: texto de datalink, sempre em inglês abreviado, como no avião */
  pdc(p) {
    const f = this.f('en', false);
    return { phraseId: 'PDC', n: ++PHRASE_ID.v, channel: 'PDC', lang: 'en', voiceProfile: null, audioTokens: [], spokenText: '', text: `PDC ${f.cs} CLRD TO ${p.icao} ${p.sid ? 'VIA ' + p.sid + ' ' : ''}RWY ${p.runway} CLB ${p.altitude > p.ta ? 'FL' + Math.round(p.altitude / 100) : p.altitude + 'FT'} EXP ${p.crz > p.ta ? 'FL' + Math.round(p.crz / 100) : p.crz + 'FT'} 10MIN AFT DEP SQUAWK ${p.squawk}${p.info ? ' ATIS ' + p.info : ''}`, expectedReadback: { runway: p.runway, altitude: p.altitude, squawk: p.squawk, ta: p.ta }, actions: ['WILCO', 'UNABLE', 'STANDBY'] };
  }
  cpdlc(kind, p) {
    const fl = a => 'FL' + String(Math.round(a / 100)).padStart(3, '0'), x = { CLIMB: () => 'CLIMB TO AND MAINTAIN ' + fl(p.altitude), DESCEND: () => 'DESCEND TO AND MAINTAIN ' + fl(p.altitude), CONTACT: () => `CONTACT ${p.un.toUpperCase()} ${fqTxt(p.freq)}`, UNABLE: () => 'UNABLE DUE TO ' + p.why, DEV: () => `CLEARED TO DEVIATE UP TO ${p.miles} NM ${p.side === 'L' ? 'LEFT' : 'RIGHT'} OF ROUTE` }[kind]();
    const exp = kind === 'CONTACT' ? { freq: p.freq } : p.altitude ? { altitude: p.altitude, ta: p.ta } : null;
    return { phraseId: 'CPDLC_' + kind, n: ++PHRASE_ID.v, channel: 'CPDLC', lang: 'en', voiceProfile: null, audioTokens: [], spokenText: '', text: x, expectedReadback: exp, actions: ['WILCO', 'UNABLE', 'STANDBY'] };
  }

  /* o que o piloto diz quando usa os botões (registro e, se quiser, treino) */
  pilot(intent, p, lang) {
    const f = this.f(lang, false), u = p.un || '', pt = f.pt, cs = f.cs;
    const L = {
      checkin: pt ? `${u}, ${cs}${p.altTxt ? ', ' + p.altTxt : ''}.` : `${u}, ${cs}${p.altTxt ? ', ' + p.altTxt : ''}.`,
      req_clearance: pt ? `${u}, ${cs}, solicita autorização para ${p.dest}${p.info ? ', informação ' + p.info : ''}.` : `${u}, ${cs}, request clearance to ${p.dest}${p.info ? ', information ' + p.info : ''}.`,
      req_pdc: pt ? 'PDC solicitado por datalink.' : 'PDC requested via datalink.', cpdlc_level: pt ? `Nível ${p.altTxt} solicitado por datalink.` : `${p.altTxt} requested via datalink.`,
      req_push: pt ? `${u}, ${cs}, solicita pushback e acionamento.` : `${u}, ${cs}, request pushback and start-up.`,
      req_start: pt ? `${u}, ${cs}, solicita acionamento.` : `${u}, ${cs}, request start-up.`,
      req_taxi: pt ? `${u}, ${cs}, solicita táxi.` : `${u}, ${cs}, request taxi.`,
      req_taxi_vfr: pt ? `${u}, ${cs}, solicita táxi para voo visual.` : `${u}, ${cs}, request taxi, VFR flight.`,
      req_svfr: pt ? `${u}, ${cs}, solicita VFR especial.` : `${u}, ${cs}, request special VFR.`,
      ready: pt ? `${u}, ${cs}, pronto para decolagem${p.rw ? ', pista ' + p.rw : ''}.` : `${u}, ${cs}, ready for departure${p.rw ? ', runway ' + p.rw : ''}.`,
      req_lineup: pt ? `${cs}, solicita alinhar.` : `${cs}, request line up.`, rto: pt ? `${cs}, abortando a decolagem!` : `${cs}, stopping, aborting take-off!`,
      req_cross: pt ? `${cs}, solicita cruzar a pista ${p.rw}.` : `${cs}, request cross runway ${p.rw}.`,
      vacated: pt ? `${cs}, pista livre.` : `${cs}, runway vacated.`,
      req_level: pt ? `${cs}, solicita ${p.altTxt || 'nível de cruzeiro'}.` : `${cs}, request ${p.altTxt || 'cruise level'}.`, req_descent: pt ? `${cs}, solicita descida.` : `${cs}, request descent.`,
      req_approach: pt ? `${cs}, solicita aproximação.` : `${cs}, request approach.`, established: pt ? `${cs}, estabelecido, pista ${p.rw}.` : `${cs}, established, runway ${p.rw}.`,
      req_dev: pt ? `${cs}, solicita desvio de ${p.miles} milhas à ${p.side === 'L' ? 'esquerda' : 'direita'} por mau tempo.` : `${cs}, request ${p.miles} miles ${p.side === 'L' ? 'left' : 'right'} deviation due weather.`,
      clear_wx: pt ? `${cs}, livre do mau tempo.` : `${cs}, clear of weather.`, req_direct: pt ? `${cs}, solicita direto.` : `${cs}, request direct.`,
      divert: pt ? `${cs}, alternando para ${p.dest}.` : `${cs}, diverting to ${p.dest}.`, req_land: pt ? `${cs}, na final, pista ${p.rw}.` : `${cs}, final, runway ${p.rw}.`,
      req_tng: pt ? `${cs}, solicita toque e arremetida.` : `${cs}, request touch and go.`, go_around: pt ? `${cs}, arremetendo!` : `${cs}, going around!`,
      req_taxi_in: pt ? `${u}, ${cs}, pista livre, solicita táxi.` : `${u}, ${cs}, runway vacated, request taxi.`, req_gnd: pt ? `${cs}, estacionado, encerrando.` : `${cs}, on stand, closing down.`,
      rep_downwind: pt ? `${cs}, perna do vento, pista ${p.rw}.` : `${cs}, downwind, runway ${p.rw}.`, rep_base: pt ? `${cs}, perna base.` : `${cs}, base.`, rep_final: pt ? `${cs}, na final${p.rw ? ', pista ' + p.rw : ''}.` : `${cs}, final${p.rw ? ', runway ' + p.rw : ''}.`,
      inbound: pt ? `${u}, ${cs}, ${p.nm || ''} milhas, para pouso visual.` : `${u}, ${cs}, ${p.nm || ''} miles out, inbound for landing.`, leave: pt ? `${cs}, livrando a zona, solicita abandono da frequência.` : `${cs}, leaving the zone, request frequency change.`,
      heli_taxi: pt ? `${u}, ${cs}, helicóptero, solicita táxi aéreo.` : `${u}, ${cs}, helicopter, request air taxi.`, heli_dep: pt ? `${u}, ${cs}, solicita decolagem da posição presente.` : `${u}, ${cs}, request departure from present position.`,
      heli_in: pt ? `${u}, ${cs}, para pouso no heliponto.` : `${u}, ${cs}, inbound to the helipad.`, mayday: `MAYDAY, MAYDAY, MAYDAY, ${cs}!`, panpan: `PAN PAN, PAN PAN, PAN PAN, ${cs}.`, emerg_end: pt ? `${cs}, cancela a emergência.` : `${cs}, cancel emergency.`,
      radio_check: pt ? `${u}, ${cs}, teste de rádio.` : `${u}, ${cs}, radio check.`, say_again: pt ? `${cs}, repita.` : `${cs}, say again.`, traffic_sight: pt ? `${cs}, tráfego à vista.` : `${cs}, traffic in sight.`, roger: pt ? `Ciente, ${cs}.` : `Roger, ${cs}.`, atis: 'ATIS',
      blind: pt ? `Tráfego ${p.city}, ${cs}, ${p.ato}.` : `${p.city} traffic, ${cs}, ${p.ato}.`, phone: pt ? `${cs}, pronto para copiar.` : `${cs}, ready to copy.`
    };
    return L[intent] || (pt ? `${cs}.` : `${cs}.`);
  }
}
export { T as TEMPLATES };
