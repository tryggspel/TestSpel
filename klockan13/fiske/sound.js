/* Ljudlandskap, syntetiserat i webbläsaren (inga inspelningar): regn, vind, bäck, droppar, fågel, uggla, ett lågt Myst-sus, fotsteg.
   Varje plats har ett zonläge som blandar lagren. Ljud startar vid första tryck och kan stängas med knappen Ljud. */
(function () {
  "use strict";
  var AC = window.AudioContext || window.webkitAudioContext, A = null, on = false, zone = "parking", timers = [];
  var MIX = {                                                   // regn, vind, bäck, droppar/s, fågel/s, uggla/s, sus
    parking: [0.9, 0.25, 0, 0.5, 0.03, 0, 0], forest: [0.7, 0.22, 0.04, 1.4, 0.07, 0.01, 0], creek: [0.55, 0.15, 0.85, 1.0, 0.04, 0, 0], ravine: [0.4, 0.18, 1.0, 0.8, 0.0, 0.01, 0.35],
    cabin: [1.0, 0.1, 0.3, 2.6, 0.03, 0, 0.3], ridge: [0.5, 0.95, 0, 0.3, 0.0, 0, 0], giant: [0.55, 0.2, 0, 1.6, 0.0, 0.03, 0.4], road: [0.65, 0.3, 0.05, 1.0, 0.05, 0.01, 0],
    stones: [0.0, 0.0, 0, 0.12, 0.0, 0.02, 1.0], sign: [0.65, 0.22, 0, 1.2, 0.05, 0.01, 0.1], shore: [0.8, 0.45, 0, 0.2, 0.0, 0, 0],
    summer: [0.0, 0.35, 0.1, 0.0, 0.32, 0, 0],                      // sommarvattnet bortom tidsmaskinen: inget regn, vind i gräset och mycket fågel
    snow: [0.0, 0.16, 0.0, 0.0, 0.0, 0.03, 0.55], jungle: [0.45, 0.08, 0.12, 1.3, 0.55, 0, 0.12], steppe: [0.0, 0.95, 0.04, 0.0, 0.16, 0, 0.05],   // vinternatten i Lappland, Rio Negro, Mongoliets stäpp
    shrine: [0.55, 0.14, 0.45, 1.3, 0.08, 0, 0.3], hall: [0.35, 0.05, 0.0, 2.4, 0.0, 0.01, 0.55], spring: [0.8, 0.1, 0.5, 2.0, 0.0, 0, 0.6],
    ice: [0.0, 0.5, 0.15, 0.3, 0.0, 0, 0.45], night: [0.0, 0.08, 0.08, 0.25, 0.02, 0.3, 0.22] };   // varma lagunen på Island, månskensnatt   // den röda porten, det dränkta biblioteket, Regnets källa
  function noiseBuf(ctx, seconds, brown) {
    var n = ctx.sampleRate * seconds, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), l = 0;
    for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; if (brown) { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; }
    return b;
  }
  function loop(buf) { var s = A.ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; }
  function chain(src, nodes, dest) { var prev = src; nodes.forEach(function (n) { prev.connect(n); prev = n; }); prev.connect(dest); }
  function filt(type, f, q) { var n = A.ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; }
  function gain(v) { var g = A.ctx.createGain(); g.gain.value = v; return g; }
  function lfo(freq, depth, target) { var o = A.ctx.createOscillator(), g = gain(depth); o.frequency.value = freq; o.connect(g); g.connect(target); o.start(); return o; }
  function build() {
    var ctx = new AC(); A = { ctx: ctx }; var out = gain(0.0); out.connect(ctx.destination); A.master = out;
    var verb = ctx.createConvolver(), ir = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
    verb.buffer = ir; var vg = gain(0.55); verb.connect(vg); vg.connect(out); A.verb = verb;
    var white = noiseBuf(ctx, 3, false), brown = noiseBuf(ctx, 6, true);
    A.rain = gain(0); chain(loop(white), [filt("highpass", 1200), filt("lowpass", 8500)], A.rain); A.rain.connect(out);             // regnets sus
    var rain2 = gain(0.35); chain(loop(white), [filt("bandpass", 420, 0.6)], rain2); rain2.connect(A.rain);                           // dovare spatter på löv
    A.wind = gain(0); var wg = gain(0.5); chain(loop(brown), [filt("lowpass", 520), wg], A.wind); lfo(0.07, 0.35, wg.gain); lfo(0.19, 0.15, wg.gain); A.wind.connect(out);
    A.creek = gain(0); var cg1 = gain(0.5), cg2 = gain(0.4); chain(loop(white), [filt("bandpass", 950, 1.4), cg1], A.creek); chain(loop(white), [filt("bandpass", 2100, 2.2), cg2], A.creek);
    lfo(3.1, 0.22, cg1.gain); lfo(5.7, 0.18, cg2.gain); lfo(1.3, 0.16, cg1.gain); A.creek.connect(out);
    A.drone = gain(0); [110, 110.9, 165.2, 220.4].forEach(function (f, k) { var o = ctx.createOscillator(), g = gain(0.14 / (1 + k * 0.5)); o.type = k === 2 ? "triangle" : "sine"; o.frequency.value = f; o.connect(g); g.connect(A.drone); o.start(); lfo(0.05 + k * 0.013, 0.05, g.gain); });
    var df = filt("lowpass", 700); A.drone.connect(df); df.connect(out); df.connect(verb);
    A.lake = gain(0); var lg = gain(0.4); chain(loop(brown), [filt("lowpass", 380), lg], A.lake); lfo(0.13, 0.3, lg.gain); A.lake.connect(out);
    A.blip = gain(0.9); A.blip.connect(out); A.blip.connect(verb);
  }
  function ping(f, dur, vol, sweep) { var c = A.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.frequency.setValueAtTime(f, t); if (sweep) o.frequency.exponentialRampToValueAtTime(f * sweep, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(A.blip); o.start(t); o.stop(t + dur + 0.05); }
  function burst(f, dur, vol, type) { var c = A.ctx, s = c.createBufferSource(), g = c.createGain(), fl = filt(type || "bandpass", f, 0.9), t = c.currentTime; s.buffer = noiseBuf(c, 0.4, false); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(A.blip); s.start(t); s.stop(t + dur + 0.05); }
  function bird() { var base = 2400 + Math.random() * 1800, n = 2 + Math.floor(Math.random() * 4), t = 0; for (var i = 0; i < n; i++) { (function (k) { setTimeout(function () { if (on) ping(base * (1 + 0.08 * k), 0.11, 0.05, 1.5 + Math.random() * 0.5); }, t); })(i); t += 120 + Math.random() * 90; } }
  function owl() { ping(330, 0.55, 0.07, 0.86); setTimeout(function () { if (on) ping(310, 0.8, 0.06, 0.82); }, 650); }
  function tick() {                                           // slumpade enstaka ljud efter zonens täthet
    if (!on || !A) return; var m = MIX[zone] || MIX.forest, dt = 0.25;
    if (Math.random() < m[3] * dt) ping(800 + Math.random() * 1700, 0.05 + Math.random() * 0.05, 0.05 + Math.random() * 0.07, 0.8);
    if (Math.random() < m[4] * dt) bird();
    if (Math.random() < m[5] * dt) owl();
  }
  function mixTo(z) {
    zone = MIX[z] ? z : "forest"; if (!A) return; var m = MIX[zone], t = A.ctx.currentTime;
    A.rain.gain.setTargetAtTime(0.16 * m[0], t, 1.2); A.wind.gain.setTargetAtTime(0.5 * m[1], t, 1.2); A.creek.gain.setTargetAtTime(0.12 * m[2], t, 1.0); A.drone.gain.setTargetAtTime(0.5 * m[6], t, 2.0); A.lake.gain.setTargetAtTime(zone === "shore" ? 0.22 : 0, t, 1.5);
  }
  function start() {
    if (!AC) return; try { if (!A) { build(); timers.push(setInterval(tick, 250)); } A.ctx.resume(); on = true; A.master.gain.setTargetAtTime(0.85, A.ctx.currentTime, 0.6); mixTo(zone); } catch (e) {}
  }
  function stop() { on = false; if (A) A.master.gain.setTargetAtTime(0, A.ctx.currentTime, 0.3); }
  function step(surface) {                                    // fotsteg vid förflyttning
    if (!on || !A) return; var n = 4, kinds = { gravel: [1800, 0.1, "bandpass"], turn: [600, 0.08, "lowpass"], earth: [420, 0.12, "lowpass"], wood: [220, 0.14, "bandpass"], water: [700, 0.2, "bandpass"], rock: [1100, 0.08, "bandpass"] }, k = kinds[surface] || kinds.earth;
    for (var i = 0; i < n; i++) (function (j) { setTimeout(function () { if (on) { burst(k[0] * (0.85 + Math.random() * 0.3), k[1], 0.5, k[2]); if (surface === "wood") ping(110, 0.18, 0.25); } }, j * 330); })(i);
  }
  function btn() {
    var b = document.getElementById("btnSound"); if (!b) return;
    b.addEventListener("click", function () { var want = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(want)); if (want) start(); else stop(); userSet = true; });
  }
  var userSet = false;
  function firstGesture(e) { if (userSet) return; if (e && e.target && e.target.closest && e.target.closest("#btnSound")) return; var b = document.getElementById("btnSound"); if (b) b.setAttribute("aria-pressed", "true"); start(); }
  window.addEventListener("pointerdown", function once(e) { if (e.target && e.target.closest && e.target.closest("#btnSound")) { window.removeEventListener("pointerdown", once, true); return; } window.removeEventListener("pointerdown", once, true); firstGesture(e); }, true);
  btn();
  function thud() { if (!on || !A) return; burst(160, 0.18, 0.7, "lowpass"); ping(90, 0.25, 0.2, 0.7); }
  function rise(big) { if (!on || !A) return; burst(big ? 520 : 900, big ? 0.22 : 0.12, big ? 0.55 : 0.32, "bandpass"); ping(big ? 260 : 420, 0.14, big ? 0.12 : 0.07, 0.6); }   // vak: ett litet plopp, större fisk djupare ljud
  function swish() { if (!on || !A) return; burst(1800, 0.16, 0.18, "highpass"); }                                                     // linan i luften
  /* ---------- filmmusik (cine.js): en långsam stråkmatta per stämning, djupa slag och klang ---------- */
  var CH = { mist: [38, 45, 52, 53, 57, 64], moose: [36, 43, 50, 52, 55, 62], raven: [40, 47, 50, 55, 59], hatch: [45, 52, 57, 59, 64, 68], grey: [39, 46, 51, 54, 58], dawn: [38, 45, 50, 54, 57, 64, 66], fight: [33, 40, 45, 48, 52, 55] }, pad = null, FB = null;   // tonerna som midinummer
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function score(mood) {
    if (!on || !A) return; scoreOff(1.2); var c = A.ctx, t = c.currentTime, out = gain(0), lp = filt("lowpass", 520, 0.6), oscs = [];
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.2, t + 5); lp.connect(out); out.connect(A.master); out.connect(A.verb);
    function osc(type, f, g, dest) { var o = c.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); g.connect(dest); o.start(t); oscs.push(o); return o; }
    osc("sine", 0.06, gain(240), lp.frequency);                                                       // filtret andas långsamt
    (CH[mood] || CH.mist).forEach(function (m, k) { [-7, 7].forEach(function (cents) { var g = gain(0.045 / (1 + k * 0.3)), o = osc(k < 2 ? "triangle" : "sawtooth", mtof(m), g, lp); o.detune.value = cents + (Math.random() - 0.5) * 5; osc("sine", 0.08 + Math.random() * 0.15, gain(0.012), g.gain); }); });
    var sub = gain(0); osc("sine", mtof((CH[mood] || CH.mist)[0] - 12), sub, out); sub.gain.setValueAtTime(0, t); sub.gain.linearRampToValueAtTime(0.18, t + 7);
    pad = { out: out, oscs: oscs };
  }
  function scoreOff(sec) { if (!pad || !A) return; var p = pad, t = A.ctx.currentTime; pad = null; p.out.gain.cancelScheduledValues(t); p.out.gain.setValueAtTime(p.out.gain.value, t); p.out.gain.linearRampToValueAtTime(0, t + (sec || 2)); setTimeout(function () { p.oscs.forEach(function (o) { try { o.stop(); } catch (e) {} }); }, (sec || 2) * 1000 + 400); }
  function fx(kind) {
    if (!on || !A) return; var c = A.ctx, t = c.currentTime;
    if (kind === "boom") { var o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(72, t); o.frequency.exponentialRampToValueAtTime(34, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.55, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2); o.connect(g); g.connect(A.blip); o.start(t); o.stop(t + 3.3); burst(140, 1.6, 0.5, "lowpass"); }
    else if (kind === "hum") [55, 110.4].forEach(function (f, k) { var ho = c.createOscillator(), hg = c.createGain(); ho.frequency.value = f; hg.gain.setValueAtTime(0, t); hg.gain.linearRampToValueAtTime(k ? 0.05 : 0.12, t + 1.4); hg.gain.setValueAtTime(k ? 0.05 : 0.12, t + 3.2); hg.gain.exponentialRampToValueAtTime(0.0001, t + 5.0); ho.connect(hg); hg.connect(A.blip); ho.start(t); ho.stop(t + 5.1); });   // Taosbrummet: en låg ton som man känner mer än hör
    else if (kind === "chime") [0, 7, 12, 16, 19].forEach(function (s, k) { setTimeout(function () { if (on) ping(mtof(74 + s), 2.8, 0.035, 1.0); }, k * 140); });
    else if (kind === "drops") for (var i = 0; i < 9; i++) (function (k) { setTimeout(function () { if (on) ping(900 + Math.random() * 1600, 0.08, 0.08, 0.7); }, k * 170 + Math.random() * 120); })(i);
    else if (kind === "splash") rise(true);
    else if (kind === "steps") step("earth");
    else if (kind === "moose") { var mo = c.createOscillator(), mf = filt("bandpass", 380, 2.5), mg = c.createGain(); mo.type = "sawtooth"; mo.frequency.setValueAtTime(118, t); mo.frequency.linearRampToValueAtTime(96, t + 1.1); mo.frequency.linearRampToValueAtTime(82, t + 2.0);
      mg.gain.setValueAtTime(0, t); mg.gain.linearRampToValueAtTime(0.22, t + 0.35); mg.gain.linearRampToValueAtTime(0.16, t + 1.3); mg.gain.exponentialRampToValueAtTime(0.0001, t + 2.2); mo.connect(mf); mf.connect(mg); mg.connect(A.blip); mo.start(t); mo.stop(t + 2.3); }
    else if (kind === "raven") [0, 330, 640].forEach(function (d) { setTimeout(function () { if (!on) return; var tt = c.currentTime, ro = c.createOscillator(), rf = filt("bandpass", 1050, 3), rg = c.createGain(); ro.type = "square"; ro.frequency.setValueAtTime(360, tt); ro.frequency.linearRampToValueAtTime(300, tt + 0.2);
      rg.gain.setValueAtTime(0, tt); rg.gain.linearRampToValueAtTime(0.09, tt + 0.02); rg.gain.exponentialRampToValueAtTime(0.0001, tt + 0.24); ro.connect(rf); rf.connect(rg); rg.connect(A.blip); ro.start(tt); ro.stop(tt + 0.26); burst(1300, 0.18, 0.12); }, d); });
    else if (kind === "loon") {                                          // lommens klagande rop: en ton som glider upp, håller och faller, långt bort
      var lo = c.createOscillator(), lv = c.createOscillator(), lvg = c.createGain(), lg = c.createGain(); lo.type = "sine"; lo.frequency.setValueAtTime(540, t); lo.frequency.linearRampToValueAtTime(900, t + 0.7); lo.frequency.setValueAtTime(900, t + 1.6); lo.frequency.linearRampToValueAtTime(760, t + 2.6);
      lv.frequency.value = 5.5; lvg.gain.value = 14; lv.connect(lvg); lvg.connect(lo.frequency); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(0.07, t + 0.4); lg.gain.setValueAtTime(0.07, t + 2.2); lg.gain.exponentialRampToValueAtTime(0.0001, t + 3.0);
      lo.connect(lg); lg.connect(A.blip); lo.start(t); lv.start(t); lo.stop(t + 3.1); lv.stop(t + 3.1);
    }
    else if (kind === "mooseTalk") {                                     // älgen talar: en djup, mullrande röst med stavelser och vokalformanter (inga riktiga ord, texten står i rutan)
      var n = 3 + Math.floor(Math.random() * 3), vo = c.createOscillator(), vg = c.createGain(), f1 = filt("bandpass", 420, 3), mixg = c.createGain(); vo.type = "sawtooth"; vo.frequency.setValueAtTime(64, t);   // lågt och sparsamt: ett mullrande andetag, inte pladder
      vg.gain.setValueAtTime(0, t); vo.connect(f1); f1.connect(vg); vg.connect(mixg); mixg.gain.value = 0.45; mixg.connect(A.blip);
      for (var si = 0; si < n; si++) { var t0 = t + si * (0.42 + Math.random() * 0.18), d = 0.3 + Math.random() * 0.2, F1 = [380, 460, 340][si % 3] * (0.92 + Math.random() * 0.16);
        vg.gain.linearRampToValueAtTime(0.0, t0); vg.gain.linearRampToValueAtTime(0.06, t0 + 0.12); vg.gain.linearRampToValueAtTime(0.0, t0 + d); f1.frequency.setValueAtTime(F1, t0); vo.frequency.setValueAtTime(60 + Math.random() * 8, t0); }
      vo.start(t); vo.stop(t + n * 0.62 + 0.5);
    }
    else if (kind === "hiss") { burst(5200, 2.6, 0.22, "highpass"); setTimeout(function () { if (on) burst(3800, 1.8, 0.14, "highpass"); }, 900); }     // vatten på heta stenar: ånga
    else if (kind === "bell") [1, 2.4, 3.8].forEach(function (r, k) { ping(mtof(46) * r, 5.8 - k, 0.055 / (1 + k), 1.0); });                              // en tempelklocka, lång klang
    else if (kind === "wind") burst(420, 3.2, 0.3, "lowpass");                                                                                          // en vindpust
    else if (kind === "engine") {                                        // sjöflygplanets motor: ett brummande som tar sig, stiger och ebbar ut i fjärran
      var eo = c.createOscillator(), et = c.createOscillator(), etg = c.createGain(), eg = c.createGain(), ef = filt("lowpass", 520); eo.type = "sawtooth"; eo.frequency.setValueAtTime(38, t); eo.frequency.linearRampToValueAtTime(92, t + 2.2); eo.frequency.linearRampToValueAtTime(104, t + 5);
      et.frequency.setValueAtTime(9, t); et.frequency.linearRampToValueAtTime(26, t + 2.2); etg.gain.value = 0.05; et.connect(etg); etg.connect(eg.gain);
      eg.gain.setValueAtTime(0, t); eg.gain.linearRampToValueAtTime(0.11, t + 0.6); eg.gain.setValueAtTime(0.11, t + 3.6); eg.gain.exponentialRampToValueAtTime(0.0001, t + 6.5); eo.connect(ef); ef.connect(eg); eg.connect(A.blip); eo.start(t); et.start(t); eo.stop(t + 6.6); et.stop(t + 6.6);
    }
    else if (kind === "croak") [0, 260].forEach(function (d) { setTimeout(function () { if (!on) return; var tt = c.currentTime, ho = c.createOscillator(), hf = filt("bandpass", 600, 2), hg = c.createGain(); ho.type = "sawtooth"; ho.frequency.setValueAtTime(150, tt); ho.frequency.linearRampToValueAtTime(110, tt + 0.22);   // hägerns hesa kraxande
      hg.gain.setValueAtTime(0, tt); hg.gain.linearRampToValueAtTime(0.1, tt + 0.03); hg.gain.exponentialRampToValueAtTime(0.0001, tt + 0.3); ho.connect(hf); hf.connect(hg); hg.connect(A.blip); ho.start(tt); ho.stop(tt + 0.32); }, d); });
  }
  var HB = { t: 0, on: false };
  function heart(rate, vol) {                                            // ett hjärta: dunk-dunk, ju snabbare desto mer spänt
    if (!on || !A) return; var nw = performance.now(); if (nw - HB.t < 1000 / Math.max(0.5, rate)) return; HB.t = nw;
    ping(58, 0.17, vol, 0.7); setTimeout(function () { if (on && A) ping(52, 0.14, vol * 0.65, 0.7); }, 150);
  }
  function suspense(level) {                                             // innan hugget: regnet tystnar medan fisken närmar sig, och ett hjärta slår allt fortare
    if (!A || !on) return; var lv = Math.max(0, Math.min(1, level || 0)), t = A.ctx.currentTime;
    if (lv > 0.04) { HB.on = true; A.rain.gain.setTargetAtTime(0.16 * (MIX[zone] || MIX.forest)[0] * (1 - 0.65 * lv), t, 0.3); if (lv > 0.2) heart(0.9 + 1.9 * lv, 0.1 + 0.2 * lv); }
    else if (HB.on) { HB.on = false; A.rain.gain.setTargetAtTime(0.16 * (MIX[zone] || MIX.forest)[0], t, 0.5); }
  }
  function fight(p) {                                                    // drillningen: rullens klick, bromsens skrik när linan rinner, och ett lågt brum som stiger med spänningen
    if (!A) return; var c = A.ctx, t = c.currentTime;
    if (!p || !on) { if (FB) { var fb = FB; FB = null; fb.out.gain.setTargetAtTime(0, t, 0.15); setTimeout(function () { fb.nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); }, 1200); } return; }
    if (!FB) { var out = gain(0.9), zg = gain(0), hg = gain(0), src = loop(noiseBuf(c, 2, false)), hum = c.createOscillator(); out.connect(A.master); chain(src, [filt("bandpass", 3400, 4), zg], out);
      hum.type = "sawtooth"; hum.frequency.value = 70; chain(hum, [filt("lowpass", 320), hg], out); hum.start(); FB = { out: out, zg: zg, hg: hg, hum: hum, nodes: [src, hum], tick: 0 }; }
    FB.zg.gain.setTargetAtTime(0.11 * (p.pay || 0), t, 0.04); FB.hum.frequency.setTargetAtTime(60 + 80 * Math.min(1.3, p.tau || 0), t, 0.1); FB.hg.gain.setTargetAtTime(0.16 * Math.max(0, (p.tau || 0) - 0.75), t, 0.08);
    if ((p.danger || 0) > 0.15) heart(1.6 + 2.4 * p.danger, 0.14 + 0.22 * p.danger);                  // tafsen på gränsen: hjärtat slår i örat
    var nw = performance.now(), rate = p.reel ? 15 : (p.pay || 0) > 0.05 ? 34 * p.pay : 0;
    if (rate && nw - FB.tick > 1000 / rate) { FB.tick = nw; ping(p.reel ? 2300 + Math.random() * 200 : 3100, 0.018, p.reel ? 0.05 : 0.035, 0.9); }
  }
  window.SOUND = { rise: rise, swish: swish, thud: thud, zone: mixTo, step: step, start: start, stop: stop, score: score, scoreOff: scoreOff, fx: fx, fight: fight, suspense: suspense, isOn: function () { return on; } };
})();
