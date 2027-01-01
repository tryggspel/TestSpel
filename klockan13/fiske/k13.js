/* Klockan 13 ovanpå Sutherlands fiske. Här finns det som hör till platsen:
   handkontrollen (som trycker där ett finger skulle ha tryckt), det som sitter på kroken, det som försvinner på andra sidan vattnet och vägen tillbaka till berättelsen.
   Vid tjärnen (?p=t) går granarna in i dimman, en i taget. Vid älven slocknar hotellets fönster.
   Adressen bär läget: ?n=antal fångster hittills, ?fri=1 fritt fiske (bara fisk), ?muted=1 tyst. */
(function () {
  "use strict";
  var P = window.PLATE, G = window.GAME, HK = G.hooks, SO = window.SOUND, $ = function (id) { return document.getElementById(id); };
  var TJ = !!(window.K13F && window.K13F.TJARN);
  var q = new URLSearchParams(location.search), FRI = q.get("fri") === "1", MUTED = q.get("muted") === "1";
  var K = { n: FRI ? 0 : Math.max(0, Math.min(5, +(q.get("n") || 0))), got: [], cur: null, card: null, done: false };
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function out(result) { if (K.done) return; K.done = true; var msg = { k13fiske: 1, result: result, n: K.n, got: K.got }; window.K13RES = msg; try { if (SO) SO.stop(); } catch (e) {} try { parent.postMessage(msg, "*"); } catch (e) {} }
  $("k13Out").addEventListener("click", function () { out("klev"); });
  window.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (K.card) cardNext(); else out("klev"); } else if ((e.key === "Enter" || e.key === " ") && K.card) { e.preventDefault(); e.stopPropagation(); cardNext(); } }, true);

  /* ---------- vad som sitter på kroken ---------- */
  // De två första är fisk. Sedan drar det nedåt, och det du får upp är sådant någon har tappat. Den sista gången håvar du inte.
  var PLAN = ["fisk", "fisk", "vante", "nyckel", "slut"];
  function kindNow() { return FRI ? "fisk" : PLAN[Math.min(K.n, PLAN.length - 1)]; }
  var CARDS = {
    vante: ["Det som ligger i håven är ingen fisk.", "En vante. Barnstorlek, stickad, stel av is. Flugan sitter i tummen.", "Den är torr på insidan."],
    nyckel: ["Det väger mer än det borde.", "En nyckel på en mässingsbricka, av den sort hotellet har. Siffrorna är nötta, men du känner dem med tummen: <em>313</em>.", "Den är varm."],
    slut: ["Det slutar dra. Linan slaknar och blir liggande på vattnet.", "Sedan hör du isen. Långa toner som kommer närmare, in mot kajen, under ringarna.", "Det knackar. Underifrån, mot kajstenen alldeles nedanför dina fötter."]
  };
  if (TJ) CARDS.slut = ["Det slutar dra. Linan slaknar och blir liggande på vattnet.", "Sedan lyfter den. Rakt upp ur tjärnen, in i dimman ovanför dig, och där uppe spänns den.", "Det knackar. Ovanifrån."];
  var AFTER = ["Den var kall som sten i handen.", "Den här kämpade knappt. Som om något redan hade tröttat ut den."];
  var startFight0 = HK.startFight;
  HK.startFight = function (rise) {
    var st = G.st(), f = st.rise && G.fish()[st.rise.fish], kind = kindNow(); K.cur = kind;
    if (f) { if (kind === "fisk") { if (!FRI) { f.species = "Öring"; f.size = Math.min(f.size, 1.15); f.big = false; } } else { f.species = "Det"; f.size = kind === "slut" ? 2.5 : 1.8; f.big = true; } }
    startFight0(rise);
    if (kind !== "fisk") G.say("<b>Något sitter.</b> Det rusar inte utåt. Det drar nedåt, tungt och jämnt. Håll Rulla och håll nålen i det gröna.");
    if (kind !== "fisk") lightsOut(kind === "slut" ? 3 : kind === "nyckel" ? 2 : 1);
  };
  var say0 = G.say;
  G.say = function (m) {
    if (m != null) m = TJ ? m.replace("gick in bland stenarna", "gick ner i det djupa") : m.replace("gick in bland stenarna", "gick in under iskanten").replace("drev in mot land och fastnade", "drev in mot iskanten och fastnade");
    if (m != null && K.cur && K.cur !== "fisk" && /i håven/.test(m)) m = "<b>Det ligger i håven.</b>";
    if (m != null && K.cur && K.cur !== "fisk") m = m.replace(/<b>Fisken[^<]*<\/b>/, "<b>Det ger sig inte.</b>").replace(/[Ff]isken/g, function (s) { return s.charAt(0) === "F" ? "Det" : "det"; });
    if (m != null && K.cur === "fisk" && !FRI && /^<b>Återsatt/.test(m) && AFTER[K.n]) m = m.replace(" Kasta igen.", " " + AFTER[K.n]);
    return say0(m);
  };
  function hardReset() {                                         // tar över från drillningen utan att håva: allt tillbaka till läget före kastet
    var st = G.st(); st.phase = "ready"; st.land = null; st.rise = null; st.approach = null; st.aim = null; st.lineOut = 9; document.body.classList.remove("fightcine");
    Array.prototype.forEach.call(document.querySelectorAll(".brake"), function (b) { b.style.display = "none"; });
    try { if (SO) { SO.fight(null); SO.scoreOff(1.5); } } catch (e) {}
    P.fit(); G.setBtn(); G.drawFlies();
  }
  function showCard(kind) {
    var beats = CARDS[kind], i = 0, box = $("k13Card"), p = $("k13CardText");
    K.card = { kind: kind, i: 0, beats: beats }; p.innerHTML = beats[0]; box.hidden = false; box.classList.add("in"); rumble(0.3, 0.8, 260);
  }
  function cardNext() {
    var C = K.card; if (!C) return; C.i++;
    if (C.i < C.beats.length) { $("k13CardText").innerHTML = C.beats[C.i]; if (C.kind === "slut") { rumble(0.2 + 0.3 * C.i, 0.5 + 0.25 * C.i, 400); if (C.i === 1 && TJ) $("k13Upp").classList.add("on"); if (C.i === 2) knock(); } return; }
    $("k13Card").hidden = true; $("k13Card").classList.remove("in"); K.card = null;
    if (C.kind === "slut") { out("slut"); return; }
    say0(TJ ? "Du lägger det i gräset bredvid dig. Linan är hel. Flugan är hel." : "Du lägger det på kajstenen bredvid dig. Linan är hel. Flugan är hel.");
  }
  $("k13Card").addEventListener("click", cardNext);
  function knock() { try { var A = new (window.AudioContext || window.webkitAudioContext)(); if (MUTED) return; [0, 0.42, 0.84].forEach(function (d) { var o = A.createOscillator(), g = A.createGain(), t = A.currentTime + d; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 0.35); }); } catch (e) {} }
  var lastRel = G.st().released;
  function watch() {                                              // följer fisket utifrån: en fångst, eller det ögonblick då det inte är en fisk
    var st = G.st(), b = $("castBtn");
    if (!K.card && K.cur && K.cur !== "fisk") {
      if (K.cur === "slut" && st.phase === "fight" && b.textContent === "Håva!") { hardReset(); K.got.push("slut"); K.n++; K.cur = null; showCard("slut"); }
      else if (st.phase === "handling") { var k = K.cur; hardReset(); K.got.push(k); K.n++; K.cur = null; showCard(k); }
      else if (st.phase === "ready") K.cur = null;                 // det slet sig
    }
    if (st.released > lastRel) { lastRel = st.released; if (K.cur === "fisk") { K.got.push("fisk"); if (!FRI) K.n++; K.cur = null; } }
    if (st.phase === "ready" && K.cur === "fisk") K.cur = null;
  }

  /* ---------- hotellets fönster: först slocknar de i spegelbilden, medan de riktiga lyser. Till sist slocknar huset också, utom ett fönster på tredje våningen ---------- */
  // varje ruta: [x, y, bredd, höjd, nivå, väntan i sekunder]. Bilden med de släckta fönstren är genomskinlig överallt utom i fönstren.
  var WIN = [], cols = [840, 922, 1010, 1100, 1190, 1278, 1372, 1472], w1 = [2.6, 0, 4.4, 1.2, 6.1, 3.3, 5.2], w2 = [1.4, 5.0, 0, 3.6, 2.3, 6.2, 4.4];
  for (var ci = 0; ci < 7; ci++) { var xa = cols[ci], xb = cols[ci + 1], sy = Math.round(788 - ((xa + xb) / 2 - 800) * 31 / 680); WIN.push([xa, sy, xb - xa, 900 - sy, 1, w1[ci]]); WIN.push([xa, 655, xb - xa, sy - 655, 2, w2[ci]]); }
  [[155, 190, 50, 60, 0.8], [900, 250, 50, 60, 2.4], [950, 250, 50, 60, 0], [1062, 176, 46, 60, 5.6], [1066, 330, 50, 76, 3.4], [1330, 192, 40, 54, 1.6], [1382, 192, 38, 54, 4.5], [1422, 194, 40, 54, 6.4]].forEach(function (r) { WIN.push([r[0], r[1], r[2], r[3], 3, r[4]]); });
  var lamps = WIN.map(function (r) { var d = document.createElement("i"); d.className = "k13Dark"; d.style.cssText = "left:" + r[0] + "px;top:" + r[1] + "px;width:" + r[2] + "px;height:" + r[3] + "px;background-position:" + -r[0] + "px " + -r[1] + "px"; $("stage").appendChild(d); return d; }), lightLevel = 0;
  var fogs = TJ ? [1, 2, 3].map(function (i) { var d = document.createElement("i"); d.className = "k13Fog"; d.style.backgroundImage = "url(img/tjarn_dimma" + i + ".webp)"; $("stage").appendChild(d); return d; }) : [];
  function lightsOut(n, now) { lightLevel = n; if (TJ) { fogs.forEach(function (d, i) { d.classList.toggle("now", !!now); d.classList.toggle("on", i < n); }); return; } lamps.forEach(function (d, i) { var on = WIN[i][4] <= n; d.style.transitionDelay = on && !now ? WIN[i][5] + "s" : "0s"; d.classList.toggle("on", on); }); }
  lightsOut(FRI ? 0 : K.n >= 4 ? 2 : K.n >= 3 ? 1 : 0, true);

  /* ---------- det som inte hör hemma vid älven göms: väder, andra vatten, kastsätt ---------- */
  function tidy() { Array.prototype.forEach.call($("flies").children, function (b) { if (/^(Förhållanden|Andra vatten|Kast:|Foto:)/.test(b.textContent)) b.style.display = "none"; }); }
  new MutationObserver(tidy).observe($("flies"), { childList: true }); tidy();

  /* ---------- handkontrollen: ett sikte på vattnet, och knappar som trycker där ett finger skulle ha tryckt ---------- */
  var cur = { x: innerWidth * 0.5, y: innerHeight * 0.4, on: false }, pb = {}, ret = $("k13Ret"), keysDown = {}, padId = 77001;
  function pads() { return Array.prototype.filter.call(navigator.getGamepads ? navigator.getGamepads() : [], function (p) { return p && p.connected; }); }
  function rumble(w, s, ms) { pads().forEach(function (gp) { var va = gp.vibrationActuator; if (va && va.playEffect) try { va.playEffect("dual-rumble", { duration: ms || 80, weakMagnitude: clamp(w, 0, 1), strongMagnitude: clamp(s, 0, 1) }); } catch (e) {} }); }
  try { navigator.vibrate = function (p) { var ms = Array.isArray(p) ? p.reduce(function (a, b) { return a + b; }, 0) : +p || 0; rumble(ms > 60 ? 0.9 : 0.4, ms > 60 ? 1 : 0.4, clamp(ms * 2.5, 60, 600)); return true; }; } catch (e) {}
  function ev(x, y) { return { clientX: x, clientY: y, pointerId: padId, pointerType: "pad", preventDefault: function () {}, target: $("viewer") }; }
  function key(k, down) { if (!!keysDown[k] === down) return; keysDown[k] = down; window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { key: k, bubbles: true })); }
  function btnEv(type) { $("castBtn").dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: 10, clientY: 10, pointerId: 1 })); }
  function dz(v) { return Math.abs(v) < 0.16 ? 0 : Math.sign(v) * (Math.abs(v) - 0.16) / 0.84; }
  var lastT = performance.now(), heldA = false;
  function pad(dt) {
    var ps = pads(); if (!ps.length) { if (cur.on) { cur.on = false; ret.hidden = true; } return; }
    var gp = ps[0], b = function (i) { return gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.4) ? 1 : 0; }, edge = function (i) { var on = b(i), was = pb[i]; pb[i] = on; return on && !was ? 1 : !on && was ? -1 : 0; };
    var st = G.st(), ph = st.phase, lx = dz(gp.axes[0] || 0), ly = dz(gp.axes[1] || 0);
    if (!cur.on) { cur.on = true; ret.hidden = false; $("k13Keys").hidden = false; if (!MUTED && SO) { try { SO.start(); SO.zone(TJ ? "stones" : "snow"); } catch (e) {} } }
    var eA = edge(0), eB = edge(1), eX = edge(2), eY = edge(3), eL = edge(4), eR = edge(5), eS = edge(9), eDL = edge(14), eDR = edge(15), rt = b(7), lt = b(6);
    if (K.card) { if (eA === 1 || eB === 1) cardNext(); return; }
    if (eS === 1) { out("klev"); return; }
    if (ph === "fight") {                                          // drillningen: vänster spak är staven, A eller RT rullar, B eller LT bromsar
      ret.hidden = true; var W = innerWidth, H = innerHeight;
      HK.pointer({ clientX: W / 2 + lx * 0.34 * W, clientY: (0.22 + 0.55 * (0.5 + 0.5 * ly)) * H, pointerType: "mouse" }, "move");
      key(" ", !!(b(0) || rt)); key("b", !!(b(1) || lt));
      if (eY === 1) { var pw = document.querySelector("#flies .chip.power"); if (pw) pw.click(); }
      if (eDL === 1 || eDR === 1) { var ch = Array.prototype.filter.call($("flies").children, function (c) { return /^Broms:/.test(c.textContent); }), i = ch.findIndex(function (c) { return c.getAttribute("aria-pressed") === "true"; }), j = clamp(i + (eDR === 1 ? 1 : -1), 0, ch.length - 1); if (ch[j]) ch[j].click(); }
      return;
    }
    key(" ", false); key("b", false);
    if (ph === "handling" || ph === "net") { ret.hidden = true; if (eA === 1) btnEv("pointerdown"); if (eA === -1) btnEv("pointerup"); return; }
    ret.hidden = false; var sp = (b(10) ? 1500 : 760) * dt * (innerWidth / 1920);
    cur.x = clamp(cur.x + lx * sp, 8, innerWidth - 8); cur.y = clamp(cur.y + ly * sp, 8, innerHeight - 8); ret.style.transform = "translate(" + (cur.x - 16) + "px," + (cur.y - 16) + "px)";
    if (heldA && P.hooks.move) P.hooks.move(ev(cur.x, cur.y));
    if (eA === 1) { heldA = true; P.hooks.down(ev(cur.x, cur.y)); }
    if (eA === -1 && heldA) { heldA = false; window.dispatchEvent(new PointerEvent("pointerup", { clientX: cur.x, clientY: cur.y, pointerId: padId })); }
    if ((eL === 1 || eR === 1) && (ph === "drift" || ph === "rise")) { P.hooks.down(ev(cur.x, cur.y)); window.dispatchEvent(new PointerEvent("pointerup", { clientX: cur.x + (eR === 1 ? 150 : -150), clientY: cur.y, pointerId: padId })); }
    if (eX === 1 && ph === "drift") btnEv("pointerup");
    if (eY === 1 && ph === "ready") { var ty = Array.prototype.find.call($("flies").children, function (c) { return /^Titta på ytan/.test(c.textContent); }); if (ty) ty.click(); }
    if (eB === 1 && ph === "ready" && !st.aim) {}
  }
  function hint() { var el = $("k13Keys"), ph = G.st().phase; var t = ph === "fight" ? "Vänster spak: staven · A eller RT: rulla · B eller LT: broms · styrkors: bromsens hårdhet · Y: krafttag" : ph === "handling" ? "Håll A" : ph === "drift" || ph === "rise" ? "A: mothugg när den tar · LB RB: lägg om linan · X: lyft flugan" : "Vänster spak: siktet · A: kasta dit, och A igen när ringarna möts · Y: titta på ytan · Start: gå därifrån"; if (el.textContent !== t) el.textContent = t; }
  function loop(now) { var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; try { pad(dt); watch(); hint(); } catch (e) { console.error(e); } requestAnimationFrame(loop); }

  if (MUTED && SO) { SO.start = function () {}; }
  else if (SO) { var z0 = SO.start; SO.start = function () { z0(); try { SO.zone(TJ ? "stones" : "snow"); } catch (e) {} }; }
  window.K13 = { out: out, K: K, cur: cur, lightsOut: lightsOut, kindNow: kindNow };
  P.fit(); if (P.hooks.onEnter) P.hooks.onEnter();
  if (TJ) say0("<b>Tjärnen.</b> Här snöar det inte. Ingen vind, ingen fågel. En mätsticka står i det svarta vattnet, och granarna på andra sidan står alldeles stilla. Sikta och kasta.");
  else say0("<b>Klarälven.</b> Spöet låg på kajkanten, riggat, med flugan blöt. Vattnet är öppet ända fram till isen. Sikta på det svarta och kasta.");
  requestAnimationFrame(loop);
})();
