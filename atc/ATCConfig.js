/* ATC por voz: constantes, idioma por região, perfil de voz por órgão, números na fonia. Sem DOM, sem three.js. */
export const BR_ICAO_PREFIXES = /^(SB|SD|SI|SJ|SN|SS|SW)/;
export const BR_FIRS = ['SBAZ', 'SBBS', 'SBCW', 'SBRE', 'SBAO'];

export const TOL = {
  ALT_DEVIATION_FT: 300, HDG_DEVIATION_DEG: 20, HOLD_SHORT_MARGIN_M: 18, VHF_MAX_RANGE_NM: 180,
  WATCHDOG_MS: 700, TRAFFIC_NM: 6, TRAFFIC_FT: 2500
};

/* órgãos: nome escrito em cada idioma */
export const FACILITIES = {
  ATIS: { pt: 'ATIS', en: 'ATIS' },
  DELIVERY: { pt: 'Tráfego', en: 'Delivery' },
  APRON: { pt: 'Pátio', en: 'Apron' },
  GROUND: { pt: 'Solo', en: 'Ground' },
  TOWER: { pt: 'Torre', en: 'Tower' },
  DEPARTURE: { pt: 'Controle', en: 'Departure' },
  APPROACH: { pt: 'Controle', en: 'Approach' },
  CENTER: { pt: 'Centro', en: 'Control' },
  AFIS: { pt: 'Rádio', en: 'Information' },
  UNICOM: { pt: 'Tráfego', en: 'Traffic' }
};

/* FNV-1a: o mesmo órgão do mesmo lugar tem sempre a mesma voz, em todos os aparelhos */
export function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
  return h >>> 0;
}

export function isBrazil(icao) { return BR_ICAO_PREFIXES.test(icao || ''); }

export function localeOf(icao) {
  const a = (icao || '')[0] || '';
  if (isBrazil(icao)) return 'pt-BR';
  if (/[KCMTSP]/.test(a)) return 'en-US';
  if (/[ELUBDFGH]/.test(a)) return 'en-GB';
  if (/^(WS|VT|WM)/.test(icao)) return 'en-SG';
  if (/^(W|Y|N|A)/.test(icao)) return 'en-AU';
  if (/^V/.test(icao)) return /^V(I|A|O|E|C|R)/.test(icao) ? 'en-IN' : 'en-GB';
  return 'en-GB';
}

/* voz de cada órgão: índice, tom e ritmo fixos por (aeroporto + órgão) */
export function resolveATCProfile(icao, facility, forceEnglish) {
  const pt = isBrazil(icao) && !forceEnglish, h = hash((icao || '') + ':' + facility);
  const locale = pt ? 'pt-BR' : isBrazil(icao) ? 'en-US' : localeOf(icao);
  return {
    lang: pt ? 'pt' : 'en', locale, voiceSlot: h % 97,
    pitch: +(.90 + (h >>> 7) % 19 / 100).toFixed(2), rate: +(.96 + (h >>> 13) % 17 / 100).toFixed(2)
  };
}

/* altitude de transição (ft). Onde a carta local não está no jogo, vale o valor mais usado da região */
const TA = { WIII: 11000, WIHH: 11000, WADD: 11000, LNMC: 9000, LFMN: 7000, EGLL: 6000, EGLF: 6000, LPPT: 4000, LIRF: 6000, LIRA: 6000, LFPG: 5000, LFPB: 5000, OMDB: 13000, SBBR: 9000, SBGO: 9000 };
const TR = [[/^[KCP]/, 18000], [/^MM/, 18500], [/^S/, 6000], [/^ED/, 5000], [/^LE/, 6000], [/^LP/, 4000], [/^E/, 5000], [/^L/, 6000], [/^O/, 13000], [/^RJ/, 14000], [/^RK/, 14000], [/^VH/, 9000], [/^Y/, 10000], [/^[WV]/, 11000], [/^Z/, 9850]];
export function transitionAlt(icao, elev) {
  let t = TA[icao];
  if (!t) { for (const r of TR) if (r[0].test(icao || '')) { t = r[1]; break; } }
  t = t || 6000;
  const e = elev || 0;
  return t < e + 3000 ? Math.ceil((e + 4000) / 1000) * 1000 : t;
}

/* ---- números e letras na fonia ---- */
export const DIG = {
  pt: ['zero', 'uno', 'dois', 'três', 'quatro', 'cinco', 'meia', 'sete', 'oito', 'nove'],
  en: ['zero', 'one', 'two', 'tree', 'four', 'fife', 'six', 'seven', 'eight', 'niner']
};
export const FON = { A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu' };
export function digits(s, lang) { return String(s).split('').map(c => /\d/.test(c) ? DIG[lang][+c] : c === '.' ? (lang === 'pt' ? 'decimal' : 'decimal') : FON[c.toUpperCase()] || c).join(' '); }

/* palavras que viram número no reconhecimento de voz */
export const NUM = {
  pt: {
    zero: 0, uno: 1, um: 1, uma: 1, hum: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, meia: 6, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19,
    vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, trezentos: 300, quatrocentos: 400, quinhentos: 500, seiscentos: 600, setecentos: 700, oitocentos: 800, novecentos: 900
  },
  en: {
    zero: 0, oh: 0, one: 1, won: 1, two: 2, tree: 3, three: 3, four: 4, fower: 4, fife: 5, five: 5, six: 6, seven: 7, eight: 8, ait: 8, nine: 9, niner: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
    twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90
  }
};

/* canais de 25 kHz dos geradores, por tipo de órgão (só onde a publicação não traz a frequência) */
export const BAND = { ATIS: [126000, 128000], DELIVERY: [121000, 121950], GROUND: [121600, 121975], APPROACH: [119000, 120975], CENTER: [125000, 135975] };
export function genFreq(icao, facility) {
  const b = BAND[facility] || BAND.APPROACH, n = Math.floor((b[1] - b[0]) / 25);
  let k = b[0] + hash(icao + '~' + facility) % n * 25;
  if (k === 121500) k += 100;
  return k;
}
export function fqTxt(khz) { return (khz / 1000).toFixed(3); }
