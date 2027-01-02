/* ATC por voz: som do rádio VHF. Filtro de banda, compressor, saturação, estática e cliques gerados por conta própria.
   Fontes da voz, sempre gratuitas: 1) pacote de clipes registrado 2) voz do aparelho pelo app (passa no filtro) 3) speechSynthesis do navegador. */
const clampA = (v, a, b) => v < a ? a : v > b ? b : v;

export class ATCVHFAudioEngine {
  /* ctx(): AudioContext já liberado pelo jogo · vol(): 0..1 · native: {synth(txt, locale, pitch, rate, slot) → Promise<ArrayBuffer>, stop()} */
  constructor({ ctx, vol, native } = {}) { this.getCtx = ctx || (() => null); this.vol = vol || (() => 1); this.native = native || null; this.q = []; this.cur = null; this.n = null; this.packs = {}; this.pack = null; this.atis = null; this.tm = 0; this.dead = false; this.cache = new Map(); this.onBusy = null; }

  chain() {
    const c = this.getCtx(); if (!c) return null; if (this.n && this.n.c === c) return this.n; this.undo();
    const hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), co = c.createDynamicsCompressor(), ws = c.createWaveShaper(), g = c.createGain(), ng = c.createGain(), nf = c.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 320; lp.type = 'lowpass'; lp.frequency.value = 2850; co.threshold.value = -24; co.ratio.value = 8; co.attack.value = .004; co.release.value = .18;
    const cv = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(2.2 * x) / Math.tanh(2.2); } ws.curve = cv;
    hp.connect(lp); lp.connect(co); co.connect(ws); ws.connect(g); nf.type = 'bandpass'; nf.frequency.value = 1700; nf.Q.value = .5; nf.connect(ng); ng.connect(g); g.connect(c.destination); ng.gain.value = 0;
    const nb = c.createBuffer(1, Math.round(c.sampleRate * 1.5), c.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = w * .5 + b * 4; }
    return this.n = { c, hp, lp, co, ws, g, ng, nf, nb, ns: null };
  }
  undo() { const n = this.n; if (!n) return; this.hiss(0); for (const k of ['hp', 'lp', 'co', 'ws', 'nf', 'ng', 'g']) try { n[k].disconnect(); } catch (e) { } this.n = null; }

  /* estática durante a transmissão, mais forte perto do limite do alcance */
  hiss(on, q) {
    const n = this.n; if (!n) return; const t = n.c.currentTime;
    if (on) { if (!n.ns) { const s = n.c.createBufferSource(); s.buffer = n.nb; s.loop = true; s.connect(n.nf); s.start(); n.ns = s; } n.ng.gain.cancelScheduledValues(t); n.ng.gain.setTargetAtTime(.018 + .16 * (1 - q) * (1 - q), t, .015); }
    else if (n.ns) { const s = n.ns; n.ns = null; n.ng.gain.cancelScheduledValues(t); n.ng.gain.setTargetAtTime(0, t, .012); try { s.stop(t + .08); } catch (e) { } s.onended = () => s.disconnect(); }
  }
  click(up) { /* abertura e fechamento do silenciador */
    const n = this.n; if (!n) return; const t = n.c.currentTime, s = n.c.createBufferSource(), g = n.c.createGain(); s.buffer = n.nb; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(up ? .3 : .42, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + (up ? .05 : .11)); s.connect(g); g.connect(n.hp); s.start(t, Math.random()); s.stop(t + .14); s.onended = () => { s.disconnect(); g.disconnect(); };
  }

  /* dist em NM; prio fura a fila */
  enqueue(m, o = {}) { if (this.dead) return; const it = { m, dist: o.dist || 0, delay: o.delay === undefined ? 900 : o.delay, start: o.onstart, end: o.onend }; if (this.cur && this.cur.atis) this.stop(); if (o.prio) { this.q.unshift(it); if (this.cur) this.stop(); } else this.q.push(it); this.pump(); }
  setAtis(fn, dist) { if (!fn && !this.atis) return; this.atis = fn ? { fn, dist: dist || 0 } : null; if (!fn && this.cur && this.cur.atis) this.stop(); this.pump(); }
  get busy() { return !!this.cur || this.q.length > 0; }
  pump() {
    if (this.dead || this.cur) return; let it = this.q.shift(); if (!it && this.atis) { const m = this.atis.fn(); if (m) it = { m, dist: this.atis.dist, delay: 1400, atis: true }; } if (!it) return;
    this.cur = it; this.tm = setTimeout(() => this.play(it), it.delay);
  }
  play(it) {
    if (this.cur !== it) return; if (it.start) it.start(); const v = this.vol(), n = v > 0 ? this.chain() : null, q = clampA(1 - it.dist / 180, .05, 1);
    if (n) { n.g.gain.value = v * (.55 + .45 * q); this.click(true); this.hiss(true, q); }
    const fim = () => { if (this.cur !== it) return; clearTimeout(this.tm); this.cur = null; if (n) { this.click(false); this.hiss(false); } if (it.end) it.end(); this.pump(); };
    const txt = it.m.spokenText || '', est = 900 + txt.length * 72; if (!txt || v <= 0) { this.tm = setTimeout(fim, Math.min(est, 5000)); return; }
    this.tm = setTimeout(fim, est * 2.2 + 4000); this.voz(it, fim, est, v);
  }
  async voz(it, fim, est, v) {
    const p = it.m.voiceProfile || { locale: it.m.lang === 'pt' ? 'pt-BR' : 'en-US', pitch: 1, rate: 1, voiceSlot: 0 }, rate = p.rate * (it.m.rateMultiplier || 1);
    try { const P = this.pack; if (P && P.lang === it.m.lang) { const L = P.tokens(it.m.spokenText); if (L) return this.seq(it, L, fim); } } catch (e) { }
    if (this.native && this.n) {
      try {
        const k = p.locale + p.voiceSlot + '|' + rate.toFixed(2) + '|' + it.m.spokenText; let b = this.cache.get(k);
        if (!b) { b = await this.n.c.decodeAudioData(await this.native.synth(it.m.spokenText, p.locale, p.pitch, rate, p.voiceSlot)); this.cache.set(k, b); if (this.cache.size > 3) this.cache.delete(this.cache.keys().next().value); }
        if (this.cur === it) this.seq(it, [b], fim); return;
      } catch (e) { if (this.cur !== it) return; this.natErr = String(e && e.message || e).slice(0, 80); }
    }
    const S = typeof window !== 'undefined' && window.speechSynthesis; if (!S || typeof SpeechSynthesisUtterance === 'undefined') { clearTimeout(this.tm); this.tm = setTimeout(fim, est); return; }
    const vo = this.voice(p), F = it.m.spokenText.match(/[^.!?]+[.!?]*/g) || [it.m.spokenText]; let left = F.length; it.ut = [];
    try { S.cancel(); } catch (e) { }
    for (const f of F) { const u = new SpeechSynthesisUtterance(f.trim()); u.lang = vo ? vo.lang : p.locale; if (vo) u.voice = vo; u.pitch = p.pitch; u.rate = rate * 1.04; u.volume = clampA(v, 0, 1); u.onend = u.onerror = () => { if (--left <= 0) fim(); }; it.ut.push(u); S.speak(u); }
  }
  seq(it, L, fim) { /* clipes em sequência, dentro do filtro */
    const n = this.n; let t = n.c.currentTime + .05; it.src = []; for (const b of L) { const s = n.c.createBufferSource(); s.buffer = b; s.connect(n.hp); s.start(t); t += b.duration; it.src.push(s); }
    const u = it.src[it.src.length - 1]; if (!u) return fim(); u.onended = () => { for (const s of it.src) s.disconnect(); fim(); };
  }
  /* vozes do navegador: idioma exato, depois o mesmo idioma; cada órgão cai sempre na mesma */
  voice(p) {
    let V = []; try { V = window.speechSynthesis.getVoices(); } catch (e) { } const L = p.locale.toLowerCase(), f = v => (v.lang || '').toLowerCase().replace('_', '-'); let a = V.filter(v => f(v) === L); if (!a.length) a = V.filter(v => f(v).startsWith(L.slice(0, 2)));
    return a.length ? a[p.voiceSlot % a.length] : null;
  }
  stop() { const it = this.cur; if (!it) return; this.cur = null; clearTimeout(this.tm); if (it.src) for (const s of it.src) { s.onended = null; try { s.stop(); } catch (e) { } s.disconnect(); } if (it.ut) { for (const u of it.ut) u.onend = u.onerror = null; try { window.speechSynthesis.cancel(); } catch (e) { } } this.hiss(false); if (it.end) it.end(); }
  clear() { this.q.length = 0; this.stop(); }

  /* Modo B: manifesto {"palavra ou frase": "arquivo.ogg", ...}. Só o idioma em uso fica na memória */
  registerVoicePack(lang, url) { this.packs[lang] = url; if (this.lang === lang) this.useLang(lang, true); }
  async useLang(lang, force) {
    if (this.lang === lang && !force) return; this.lang = lang; if (this.pack) { this.pack.buf.clear(); this.pack = null; } const url = this.packs[lang], n = url && this.chain(); if (!n) return;
    try {
      const M = await (await fetch(url)).json(), base = url.replace(/[^/]*$/, ''), buf = new Map(); await Promise.all(Object.keys(M).map(async k => buf.set(k.toLowerCase(), await n.c.decodeAudioData(await (await fetch(base + M[k])).arrayBuffer()))));
      if (this.lang !== lang || this.dead) return;
      this.pack = { lang, buf, tokens(t) { const w = t.toLowerCase().replace(/[.,!?:]/g, '').split(/\s+/), o = []; for (let i = 0; i < w.length;) { let k = Math.min(6, w.length - i), b = null; for (; k > 0; k--) if ((b = buf.get(w.slice(i, i + k).join(' ')))) break; if (!b) return null; o.push(b); i += k; } return o; } };
    } catch (e) { }
  }
  dispose() { this.dead = true; this.atis = null; this.clear(); clearTimeout(this.tm); this.cache.clear(); if (this.pack) this.pack.buf.clear(); this.pack = null; this.packs = {}; if (this.native && this.native.stop) try { this.native.stop(); } catch (e) { } this.undo(); }
}
