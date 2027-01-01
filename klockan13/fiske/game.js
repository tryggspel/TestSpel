/* Spelet vid vattnet: sikta, kasta med riktig flugkastteknik, flugan landar, mendning, nafs, mothugg, drillning (fight.js), håvning och återsättning.
   Kameramodellen matchar Blender-plåten (30 mm på 36 mm sensor, 1 graders lutning, linsskift -0,04); ögonhöjden över vattnet kommer från lidar för varje ståndplats,
   så varje avstånd är verkliga meter på sjön. Vattnet läses ur en mask renderad ur samma scen. Siffrorna i kastet är ett första utkast för en fiskeexpert att granska. */
(function () {
  "use strict";
  var GAME_PRESSURE = null, P = window.PLATE, $ = function (id) { return document.getElementById(id); }, RAD = Math.PI / 180;
  var cv = $("cv"), g = cv.getContext("2d"), dpr = 1;
  function sizeCanvas() { dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
  window.addEventListener("resize", sizeCanvas); sizeCanvas();
  function clampN(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* ---------- kameramodell: plåtpixlar <-> meter på vattnet ---------- */
  var CAM = { f: 1600, cx: 960, cy: 540 - 76.8, h: 1.8, th: RAD };
  var S = Math.sin(CAM.th), C0 = Math.cos(CAM.th);
  function proj(x, y, z) {
    var fw = y * C0 - (z - CAM.h) * S; if (fw < 0.3) return null;
    var dn = -y * S - (z - CAM.h) * C0;
    return { u: CAM.cx + CAM.f * x / fw, v: CAM.cy + CAM.f * dn / fw, d: fw };
  }
  function unproj(u, v) {
    var a = (u - CAM.cx) / CAM.f, b = (v - CAM.cy) / CAM.f, den = S + b * C0;
    if (den <= 0.004) return null;
    var t = CAM.h / den; return { x: t * a, y: t * (C0 - b * S) };
  }
  function scr(p) { if (!p) return null; var V = P.view; return { x: V.tx + p.u * V.s, y: V.ty + p.v * V.s, d: p.d }; }
  function plateAt(sx, sy) { var V = P.view; return { u: (sx - V.tx) / V.s, v: (sy - V.ty) / V.s }; }

  /* ---------- ståndplatsen: vattenmask, fria meter bakom dig, fiskar ---------- */
  var STANCE = null, SPOT = null, MASK = null, BEHIND = 12, FISH = [], SPECIES = "Regnbåge";
  function maskCell(mx, my) { return MASK.a[my * MASK.w + mx]; }
  function castable(u, v) {                                   // öppet vatten, minst en maskcell (8 px) från land
    if (v < 440) return false;
    if (MASK) {
      var mx = Math.floor(u / 8), my = Math.floor(v / 8), w = MASK.w, h = MASK.h;
      if (mx < 1 || my < 1 || mx >= w - 1 || my >= h - 1) return false;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (!maskCell(mx + dx, my + dy)) return false;
    }
    var wp = unproj(u, v); if (!wp) return false;
    var d = Math.hypot(wp.x, wp.y); return d >= 2.5 && d <= 70;
  }
  function snagAt(x, y) {                                      // fisken eller flugan vid en stock i vattnet ("log"), eller vid en sten eller stranden ("land")
    if (logAt(x, y)) return "log";
    var p = proj(x, y, 0); if (!p || !MASK) return false;
    var mx = Math.floor(p.u / 8), my = Math.floor(p.v / 8);
    if (mx < 0 || mx >= MASK.w || my < 0 || my >= MASK.h) return false;
    return maskCell(mx, my) ? false : "land";
  }
  var SNAGS = [];                                              // stockar och nedfallna träd som syns i vattnet (plåtpixlar, ståndplatsens snags)
  function inPoly(u, v, Q) { var c = false; for (var i = 0, j = Q.length - 1; i < Q.length; j = i++) { var a = Q[i], b = Q[j]; if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  function logAt(x, y) { if (!SNAGS.length) return false; var p = proj(x, y, 0); if (!p) return false; for (var i = 0; i < SNAGS.length; i++) if (inPoly(p.u, p.v, SNAGS[i])) return true; return false; }
  function waterRow(v) { if (!MASK) return null; var my = clampN(Math.floor(v / 8), 0, MASK.h - 1), a = -1, b = -1; for (var mx = 0; mx < MASK.w; mx++) if (maskCell(mx, my)) { if (a < 0) a = mx; b = mx; } return a < 0 ? null : [a * 8, b * 8 + 8]; }
  function waterTop() {                                        // bortre stranden: första raden där vattnet tar en tolftedel av bredden
    if (!MASK) return 440; if (MASK.top != null) return MASK.top;
    for (var my = 0; my < MASK.h; my++) { var n = 0; for (var mx = 0; mx < MASK.w; mx++) if (maskCell(mx, my)) n++; if (n > MASK.w / 12) return (MASK.top = my * 8); }
    return (MASK.top = 440);
  }
  function cellsAround(x, y, r, want) {                        // finns (want 1) eller saknas (want 0) vatten i någon maskcell inom r celler från punkten
    var p = proj(x, y, 0); if (!p || !MASK) return want === 0; var mx = Math.floor(p.u / 8), my = Math.floor(p.v / 8);
    for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) { var X = mx + dx, Y = my + dy, c = X >= 0 && Y >= 0 && X < MASK.w && Y < MASK.h ? maskCell(X, Y) : 0; if (c === want) return true; }
    return false;
  }
  function inWater(x, y) {                                     // fisken under drillningen: mitten och cellerna runt den ska vara vatten, och den ska synas i bilden
    var p = proj(x, y, 0); if (!p || p.u < 30 || p.u > 1890 || p.v > 1070) return false; return !cellsAround(x, y, 1, 0);
  }
  function shoreNear(x, y) { return cellsAround(x, y, 3, 0); }   // stenarna och strandkanten nära fisken (tre celler): fara i drillningen, men fisken stannar i vattnet
  function nearWater(x, y) {                                   // högst två maskceller från vatten: fisken kan stå i strandkanten men inte gå upp på land
    var p = proj(x, y, 0); if (!p || p.u < 24 || p.u > 1896 || p.v > 1076) return false; if (!MASK) return true; var mx = Math.floor(p.u / 8), my = Math.floor(p.v / 8);   // och inte ut ur bilden
    for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) { var X = mx + dx, Y = my + dy; if (X >= 0 && Y >= 0 && X < MASK.w && Y < MASK.h && maskCell(X, Y)) return true; }
    return false;
  }

  /* ---------- dagen: förhållanden, fluga, fiskar ---------- */
  var MOD = { act: 1, wary: 1, cross: 0, head: 0, fightS: 1, reviveMul: 1 };
  var R0 = { x: 0.12, y: 1.6, z: 1.35 };                       // stavtopp i vila
  var DRIFT = { x: -0.05, y: 0.02, windX: 0 };                 // vinddrift på ytan, m/s
  var MAXD = 28, st, HK = {}, C = null;                        // C = pågående kast
  var GEAR0 = { maxAir: 22, gain: 2.6, tempo: 1, shoot: 1, soft: 1, acc: 1, fight: 1, drag: 1, wind: 1, name: "Allroundsetet" };
  function gear() { return (window.GEAR && window.GEAR.current()) || GEAR0; }
  var CASTMODE = "sikt"; try { CASTMODE = localStorage.getItem("sutherland.cast2") || "sikt"; } catch (x) {}   // sikt: tryck på vattnet och sedan i ringen, rytm: håll och släpp i takt, klocka: dra staven själv
  function applyGear() { var G = gear(); MAXAIR = G.maxAir; MAXD = G.maxAir + 6; MOD.gearFight = G.fight; MOD.gearDrag = G.drag; if (st && st.phase === "ready") { drawFlies(); say(); } }
  function now() { return performance.now() / 1000; }
  function curFly() { return window.FLYBOX ? window.FLYBOX.current() : { name: "Dun #18", p: 0.4, type: "dry" }; }
  function reset(keep) {
    var k = keep || {};
    st = { fly: curFly().name, phase: "ready", aim: k.aim || null, cast: null, land: null, q: 0, rings: [], rise: null, msg: "", casts: k.casts || 0, rises: k.rises || 0, hooked: k.hooked || 0, released: k.released || 0,
      busy: {}, flash: 0, streak: k.streak || 0, lineOut: k.lineOut || 9, drag: 0, reach: 0, mends: k.mends || 0, spook: 0, lastMend: 0 };
    C = null; drawFlies(); setBtn(); say();
  }
  function say(m) {
    if (m != null) st.msg = m;
    if (P.getNode() !== "fish") return;
    var base = st.msg;
    if (!base && CASTMODE === "sikt") base = st.hatch ? "<b>Det kläcker " + BUGINFO[st.hatchKind || "baetis"].n + "!</b> Fisken tar det som kläcks. " + (curFly().group === st.hatchKind && !curFly().deep ? "Din fluga liknar dem: kasta mot vaken." : "Din fluga liknar dem inte: byt i flugasken, eller tryck Titta på ytan.") :"Titta efter <b>vak</b> och insekter på ytan. <b>Tryck på vattnet</b> för att kasta dit, och tryck igen när ringen möter målringen.";
    if (!base) base = CASTMODE === "rytm" ? (!st.aim ? "Titta efter <b>vak</b>, ringarna där fisken äter. Tryck på vattnet där flugan ska landa." : "Mål " + Math.round(st.aim.dist) + " m. <b>Håll Kasta</b>: staven går fram och tillbaka och linan blir längre. <b>Släpp i det gröna</b> när mätaren når målet.") : !st.aim ? "Tryck på vattnet där flugan ska landa. Håll <b>Kasta</b> och dra uppåt: bakkast." : "Mål " + Math.round(st.aim.dist) + " m. Håll <b>Kasta</b>, dra uppåt för bakkast, stanna vid klockan ett, vänta på slingan och dra nedåt.";
    var dl = window.JOURNAL && window.JOURNAL.dailyLine ? window.JOURNAL.dailyLine() : "";
    $("cap").innerHTML = base + (dl ? "<br><span style=\"color:#dfb572\">" + dl + "</span>" : "") + "<br><span style=\"color:#8fa39b\">" + gear().name + " · " + condLine() + "<br>Kast " + st.casts + (st.streak > 1 ? " · Svit " + st.streak : "") + " · Hugg " + st.rises + " · Mothugg " + st.hooked + " · Återsatta " + st.released + " · Mendningar " + st.mends + "</span>";
  }
  function condLine() {
    if (SPOT && (SPOT.summer || SPOT.climate)) return (SPOT.climate || "Patagonien i januari, mitt i sommaren: sol, 21 °C i luften, vattnet 13 °C, svag västlig vind") + (SPOT.quota ? " · kvoterat vatten, högst " + SPOT.quota + " fiskar per spö och dag" : "");
    var c = window.COND && window.COND.cur;
    return c ? ("kl " + c.localText.split(" ")[1] + " lokal tid · " + window.Conditions.summary(c) + " <span style=\"opacity:.75\">(" + window.COND.tag() + ")</span>" + (c.light.dim >= 0.6 ? "<br>Mörkt där nu: välj Middag under Förhållanden." : "")) : "Antagna förhållanden (inte live): regn, vind 2 m/s, vatten 11 °C";
  }
  function applyCond() {
    if (SPOT && SPOT.summer) {                                    // sommarvattnet bortom tidsmaskinen har sitt eget väder: sol, värme och en svag västlig vind, inget regn
      DRIFT.x = 0.025; DRIFT.y = 0.01; DRIFT.windX = 1; MOD.cross = 1.4; MOD.head = 0; MOD.act = 1.15; MOD.wary = 0.92; MOD.fightS = 1.1; MOD.reviveMul = 1.1;
      document.body.style.setProperty("--dim", "0"); fxState.rate = 0; fxState.type = "none"; pickFish(); if (st && st.phase === "ready") { drawFlies(); say(); } return;
    }
    var c = window.COND && window.COND.cur; if (!c) return;
    var w = c.weather;
    if (STANCE && w.windMs != null && w.windFromDeg != null) {                // vindens drift i ståndplatsens egen bildriktning
      var vb = STANCE.bearing * RAD, to = (w.windFromDeg + 180) * RAD, e = Math.sin(to), n = Math.cos(to), x = e * Math.cos(vb) - n * Math.sin(vb), y = e * Math.sin(vb) + n * Math.cos(vb), sp = 0.03 * w.windMs;
      DRIFT.x = x * sp; DRIFT.y = y * sp; DRIFT.windX = x; MOD.cross = Math.abs(x) * w.windMs; MOD.head = Math.max(0, -y) * w.windMs;
    } else { DRIFT.x = c.wind.drift.x; DRIFT.y = c.wind.drift.y; MOD.cross = c.wind.crossMs; MOD.head = c.wind.headMs; DRIFT.windX = DRIFT.x ? Math.sign(DRIFT.x) : 0; }
    MOD.act = c.activity; MOD.wary = c.light.wary;
    var mill = null; try { mill = localStorage.getItem("sutherland.mill"); } catch (e) {} if (SPOT && SPOT.id === 26 && mill === new Date().toDateString()) MOD.act *= 1.35; if (STANCE && STANCE.craft && window.CRAFTS && window.CRAFTS[STANCE.craft]) MOD.act *= window.CRAFTS[STANCE.craft].act || 1;   // kvarnen gick i dag: dammen kläcker och fisken tar
    var tw = c.water.c; MOD.fightS = 0.85 + 0.3 * Math.min(1, Math.max(0, (tw - 6) / 12)); MOD.reviveMul = 1 + 0.1 * Math.max(0, tw - 14);
    document.body.style.setProperty("--dim", String(c.light.dim));
    fxState.rate = w.rate; fxState.type = w.type;
    pickFish();
    if (st && st.phase === "ready") { drawFlies(); say(); }
  }
  function pickFish() {                                          // fiskarnas lägen ur Fish-AI:s förslag på den uppskattade botten, plus ett par slumpade
    if (!STANCE || !window.FishAI) return;
    var res = window.FishAI.suggest(STANCE, SPECIES, window.COND, { range: 28, sep: 6, max: 5, minDist: 6, sector: { half: 32, centre: 0 } });
    FISH = res.suggestions.map(function (s) { return { x: s.x, y: s.y, depth: s.depth }; });
    var tries = 0;
    while (FISH.length < 4 && tries++ < 400) {
      var u = 300 + Math.random() * 1320, v = 470 + Math.random() * 400; if (!castable(u, v)) continue;
      var wp = unproj(u, v); if (wp && Math.hypot(wp.x, wp.y) > 8 && Math.hypot(wp.x, wp.y) < 26) FISH.push({ x: wp.x, y: wp.y, depth: 2 });
    }
    SNAGS.forEach(function (Q) {                                  // fisken står vid stocken: skydd och mat, och ofta de större fiskarna
      var cu = 0, cv = 0; Q.forEach(function (q) { cu += q[0]; cv += q[1]; }); cu /= Q.length; cv /= Q.length;
      for (var k = 0; k < 30; k++) { var u = cu + (Math.random() - 0.5) * 280, v = cv + 15 + Math.random() * 90; if (!castable(u, v) || inPoly(u, v, Q)) continue; var wp = unproj(u, v); if (wp && Math.hypot(wp.x, wp.y) > 5) { FISH.push({ x: wp.x, y: wp.y, depth: 2, structure: true }); break; } }
    });
    var t0 = now(); FISH.forEach(function (f) { f.next = t0 + 1.5 + Math.random() * 7; f.lastRise = -99; f.spook = 0; f.active = Math.random() < 0.7; fishProps(f); if (f.structure && !f.big) { f.size = Math.min(1.6, f.size * 1.25); f.active = true; } });
    st && (st.bigOut = FISH.some(function (f) { return f.big; }));
    st && (st.busy = {});
  }
  function laneUV() {                                            // matstråket: ett band över vattnet där strömmen samlar insekterna
    if (!st.lane) { for (var k = 0; k < 40 && !st.lane; k++) { var a = { u: 300 + Math.random() * 1300, v: 480 + Math.random() * 380 }, b = { u: 300 + Math.random() * 1300, v: 480 + Math.random() * 380 }; if (Math.hypot(a.u - b.u, a.v - b.v) > 500 && castable(a.u, a.v) && castable(b.u, b.v)) st.lane = { a: a, b: b }; } if (!st.lane) st.lane = { none: true }; }
    if (st.lane.none) return null; var k2 = Math.random(); return { u: st.lane.a.u + (st.lane.b.u - st.lane.a.u) * k2 + (Math.random() - 0.5) * 90, v: st.lane.a.v + (st.lane.b.v - st.lane.a.v) * k2 + (Math.random() - 0.5) * 50 };
  }
  function riseFx(x, y, size, big) {                             // vaket: ringar, ryggen som bryter ytan och stänk från stora fiskar
    st.backs = st.backs || []; st.backs.push({ x: x, y: y, t0: now(), size: size || 1 });
    if (big || size > 1.15) { st.splashes = st.splashes || []; st.splashes.push({ x: x, y: y, t0: now() }); }
  }
  function pickSpecies() {                                       // vattnets artblandning, annars regnbåge och cutthroat
    var mix = SPOT && SPOT.mix; if (mix && mix.length) { var r = Math.random(), acc = 0; for (var i = 0; i < mix.length; i++) { acc += mix[i][1]; if (r <= acc) return mix[i][0]; } return mix[0][0]; }
    if (SPOT && SPOT.species) return Math.random() < 0.85 ? SPOT.species : "Regnbåge"; return Math.random() < 0.65 ? "Regnbåge" : "Cutthroat";
  }
  function fishProps(f) {                                        // storleken har lång svans: de flesta är lagom, några är stora, en enda kan vara en storfisk
    f.species = pickSpecies(); f.size = 0.65 + 0.8 * Math.pow(Math.random(), 1.7);
    var bigChance = (SPOT && SPOT.bigLake ? 0.16 : 0.07) * (inBoat() ? 1.8 : 1);
    if (SPOT && SPOT.allBig) { f.size = 1.6 + 1.0 * Math.pow(Math.random(), 0.8); f.active = Math.random() < 0.85; bigChance = 0.45; }   // avelsdammen: bara stora fiskar, ättlingar till den gamla odlingens moderfiskar
    if (st && !st.bigOut && Math.random() < bigChance) { f.big = true; f.size = SPOT && SPOT.allBig ? 2.6 + Math.random() * 0.8 : 1.75 + Math.random() * (SPOT && SPOT.bigLake ? 1.2 : 0.8); f.active = true; st.bigOut = true; }
    return f;
  }
  function spawnFish(t) {                                        // ny fisk simmar in där vattnet är öppet
    for (var k = 0; k < 30; k++) { var lp = laneUV(), u = lp && Math.random() < 0.5 ? lp.u : 260 + Math.random() * 1400, v = lp && u === lp.u ? lp.v : 470 + Math.random() * 440; if (!castable(u, v)) continue; var w = unproj(u, v); if (!w) continue; var d = Math.hypot(w.x, w.y); if (d < 6 || d > 26) continue;
      FISH.push(fishProps({ x: w.x, y: w.y, depth: 2, next: t + 0.5 + Math.random() * 4, lastRise: -99, spook: 0, active: Math.random() < 0.8 })); return; }
  }
  var BUGINFO = { baetis: { n: "dagsländor", d: "en liten olivgrå dagslända, 5 till 8 mm, med vingarna rakt upp som ett segel" }, caddis: { n: "nattsländor", d: "en brunaktig nattslända, 8 till 12 mm, med vingarna lagda som ett tält över ryggen" },
    midge: { n: "fjädermygg", d: "pyttesmå fjädermyggor, 3 till 6 mm, som kläcks ur ytfilmen i klungor" }, terrestrial: { n: "landinsekter", d: "en svart myra som blåst ut från stranden och ligger fast i ytan" } };
  function topGroup() {                                          // det som kläcks: den vattenlevande grupp som förhållandena gynnar mest, i strömt vatten annars nattsländor
    if (SPOT && SPOT.bug) return SPOT.bug;                       // vattnets egen kläckning (harren i Lappland tar fjädermygg, tucunarén landinsekter)
    if (SPOT && SPOT.summer) return "caddis";                   // patagonisk sommarkväll: nattsländor
    var c = window.COND && window.COND.cur, best = null; (c && c.flies || []).forEach(function (f) { if (f.group !== "terrestrial" && (!best || f.p > best.p)) best = f; });
    return best && best.p > 0.05 ? best.group : SPOT && [10, 11, 12, 13].indexOf(SPOT.id) >= 0 ? "caddis" : "baetis";
  }
  function bugKind() { if (st.hatch) return st.hatchKind; if (SPOT && SPOT.bug) return SPOT.bug; if (SPOT && SPOT.summer) return Math.random() < 0.55 ? "terrestrial" : "caddis"; var c = window.COND && window.COND.cur, tp = 0; (c && c.flies || []).forEach(function (f) { if (f.group === "terrestrial") tp = f.p; }); return Math.random() < tp * 0.8 ? "terrestrial" : topGroup(); }
  function riseTick(t) {                                         // fiskarna vakar: ringar på ytan visar var de står, oftare när det kläcker
    var hy = SPOT && SPOT.hatchy; if (!st.hatchNext) st.hatchNext = t + (hy ? 6 + Math.random() * 6 : 15 + Math.random() * 20);   // Kvällshöljan kläcker oftare
    if (!st.hatch && t >= st.hatchNext) { st.hatch = t + 30 + Math.random() * 18; st.hatchLen = st.hatch - t; st.hatchFx = []; st.hatchKind = topGroup(); pop("KLÄCKNING: " + BUGINFO[st.hatchKind].n.toUpperCase() + "!", null, "#f3f0b8"); vibrate([20, 40, 20]); if (window.CINE && window.CINE.once("klackning")) { var tf = now(); window.CINE.play("klackning").then(function () { var dd = now() - tf; if (st.hatch) { st.hatch += dd; st.hatchLen += dd; } }); } else if (window.JOURNAL && window.JOURNAL.banner) window.JOURNAL.banner(Math.random() < 0.5 ? "cs_hatch" : "cs_dun", "KLÄCKNING!", ["Dagsländorna lyfter från ytan.", "Fisken blir galen. Kasta mot vaken nu!"], 4200); if (st.phase === "ready") say(); }
    if (st.hatch && t > st.hatch) { st.hatch = 0; st.hatchKind = null; st.hatchNext = t + (hy ? 25 + Math.random() * 20 : 55 + Math.random() * 55); pop("Kläckningen ebbar ut", null, "#cfe6dc"); if (st.phase === "ready") say(); }
    var alive = 0; FISH.forEach(function (f, i) { if (!st.busy[i] && t >= f.spook) alive++; });
    if (alive < (st.hatch ? 11 : 8) && t >= (st.spawnAt || 0)) { st.spawnAt = t + (st.hatch ? 1.2 : 4 + Math.random() * 5); spawnFish(t); }
    if (!st.jumpAt) st.jumpAt = t + 20 + Math.random() * 30;
    if (t >= st.jumpAt) { st.jumpAt = t + (st.hatch ? 5 + Math.random() * 8 : 25 + Math.random() * 40); var jf = FISH.filter(function (f, i) { return !st.busy[i]; }); if (jf.length) { var J = jf[Math.floor(Math.random() * jf.length)]; ring(J.x, J.y, 0.7, 1.8, 0.9); ring(J.x, J.y, 1.2, 2.4, 0.6); st.splashes = st.splashes || []; st.splashes.push({ x: J.x, y: J.y, t0: t, jump: true }); pop("Plask!", J, "#ffffff"); if (window.SOUND && window.SOUND.rise) window.SOUND.rise(true); } }
    FISH.forEach(function (f, i) {
      if (st.busy[i] || t < f.spook || t < f.next) return;
      var hatch = !!st.hatch, iv = f.big ? 12 + Math.random() * 14 : hatch ? 1.2 + Math.random() * 2.2 : f.active ? 4 + Math.random() * 5 : 10 + Math.random() * 12;
      f.next = t + iv / Math.max(0.35, MOD.act); if (!hatch && !f.active && Math.random() < 0.35) return;
      if (f.big) { f.lastRise = t; ring(f.x, f.y, 1.1, 2.4, 1); ring(f.x, f.y, 0.5, 1.4, 1); ring(f.x, f.y, 1.7, 3, 0.6); riseFx(f.x, f.y, 2.2, true); if (Math.random() < 0.5) pop("STOR FISK!", f, "#ffd98a"); if (window.SOUND && window.SOUND.rise) window.SOUND.rise(true); vibrate(14); return; }
      if (Math.random() < 0.25) { var a = Math.random() * 6.28, mx = f.x + Math.cos(a) * 0.6, my = f.y + Math.sin(a) * 0.6, mp = proj(mx, my, 0); if (mp && castable(mp.u, mp.v)) { f.x = mx; f.y = my; } }
      f.lastRise = t; ring(f.x, f.y, 0.5 + 0.3 * f.size, 1.9, 1); ring(f.x, f.y, 0.14, 0.8, 0.85); riseFx(f.x, f.y, f.size, false); if (window.SOUND && window.SOUND.rise) window.SOUND.rise(f.size > 1.2);
    });
  }
  function bugsTick(t, dt) {                                     // dagsländor driver på ytan; fisken under äter dem (vaken syns där insekterna är)
    st.bugs = st.bugs || []; var hatch = !!st.hatch, rate = hatch ? 7 : 0.7; st.bugAcc = (st.bugAcc || 0) + dt * rate;
    while (st.bugAcc >= 1) { st.bugAcc -= 1; if (st.bugs.length > (hatch ? 80 : 14)) break;
      for (var k = 0; k < 8; k++) { var lq = Math.random() < 0.65 ? laneUV() : null, u = lq ? lq.u : 140 + Math.random() * 1640, v = lq ? lq.v : 455 + Math.random() * 520; if (!castable(u, v)) continue; var w = unproj(u, v); if (w && Math.hypot(w.x, w.y) < 28) { st.bugs.push({ x: w.x, y: w.y, t0: t, life: 6 + Math.random() * 9, ph: Math.random() * 6, kind: bugKind() }); break; } } }
    var cx = DRIFT.x * 1.2 + 0.02, cy = DRIFT.y * 1.2 - 0.04;
    st.bugs.forEach(function (b) { if (b.fly) { b.z = (b.z || 0) + 1.1 * dt; b.x += 0.3 * dt; } else { b.x += cx * dt; b.y += cy * dt; if (Math.random() < (hatch ? 0.05 : 0.02) * dt) b.fly = t; } });
    FISH.forEach(function (f, i) {
      if (st.busy[i] || t < f.spook || (st.approach && st.approach.fish === i)) return;
      for (var j = 0; j < st.bugs.length; j++) { var b = st.bugs[j]; if (b.fly || b.eaten) continue; if (Math.abs(b.x - f.x) > 1.3 || Math.abs(b.y - f.y) > 1.3) continue;
        if (Math.random() < (hatch ? 2.2 : 0.55) * dt) { b.eaten = true; f.x = b.x; f.y = b.y; f.lastRise = t; f.next = t + 1 + Math.random() * 3; ring(b.x, b.y, 0.5 + 0.3 * f.size, 1.8, 1); ring(b.x, b.y, 0.13, 0.8, 0.85); riseFx(b.x, b.y, f.size, false); if (window.SOUND && window.SOUND.rise) window.SOUND.rise(f.size > 1.2); break; } }
    });
    st.bugs = st.bugs.filter(function (b) { return !b.eaten && t - b.t0 < b.life && (!b.fly || t - b.fly < 1.6); });
  }
  function lookSurface() {                                       // matcha kläckningen: kupa handen i ytan och se vad som driver (kunskap som öppnar fisket, som i Outer Wilds)
    if (st.phase !== "ready") { say("Vänta tills flugan är inne."); return; }
    var kind = st.hatch ? st.hatchKind : bugKind(), B = BUGINFO[kind], fl = curFly(), best = window.FLYBOX && window.FLYBOX.bestFor ? window.FLYBOX.bestFor(kind).slice(0, 3) : [], J = window.JOURNAL;
    if (J && J.setFlag && J.setFlag("bug_" + kind) && J.add) J.add(5, "du läste vattnet: " + B.n);
    say("<b>Du kupar handen i ytan.</b> I den ligger " + B.d + (st.hatch ? ". Det är det som kläcks just nu." : ".") + (best.length ? " I asken liknar " + best.join(", ") + " den mest." : "") + (fl.group === kind ? " Din " + fl.name + " är rätt val." : ""));
  }
  /* ---------- livet vid vattnet: det händer saker även när du står still (djurlivet i Red Dead Redemption 2), och det säger något om fisket ---------- */
  function shoreish(w) { return [[4, 0], [-4, 0], [0, 4]].some(function (d) { var p = proj(w.x + d[0], w.y + d[1], 0); return p && !castable(p.u, p.v); }); }
  function waterPt(dMin, dMax, shore) {
    for (var k = 0; k < 80; k++) { var u = 200 + Math.random() * 1520, v = 450 + Math.random() * 540; if (!castable(u, v)) continue; var w = unproj(u, v); if (!w) continue; var d = Math.hypot(w.x, w.y); if (d < dMin || d > dMax || shore && !shoreish(w)) continue; return w; }
    return null;
  }
  function notice(text) { st.notice = { text: text, t0: now() }; }
  function scare(w, r, s) { var t = now(); FISH.forEach(function (fh, i) { if (!st.busy[i] && Math.hypot(fh.x - w.x, fh.y - w.y) < r) fh.spook = Math.max(fh.spook, t + s); }); }
  var LIFE = {                                                   // art: [text, ljud, skrämselradie (0 = inget plask)]
    hessljus: ["Ett av ljusen över dalen delar sig i två, och de två glider isär utan ett ljud, stannar, och blir ett igen. Snön under dem lyser gult en stund.", "chime", 0],
    eldkula: ["En röd kula stiger ur vattnet ute på floden, långsamt, som en bubbla av glöd, och fortsätter rakt upp tills den är en stjärna bland de andra. Folket på stranden säger inget.", null, 0],
    sandsang: ["Vinden drar sand över dynens krön, och berget börjar sjunga, en låg och lång ton som du känner i bröstet. Ytan på sjön skälver i ringar.", "wind", 0],
    glorian: ["Din skugga på dimbanken lyfter spöet när du lyfter ditt, och regnbågsringen runt huvudet lyser starkare en stund. Sedan drar dimman vidare.", null, 0],
    brum: ["Det låga brummet kommer tillbaka, så lågt att du inte vet om du hör det eller känner det. Fisken står stilla och lyssnar, och det gör du med.", "hum", 0],
    rullmoln: ["Rullmolnet går förbi rakt ovanför, och vinden vänder på en sekund. Mangroven susar, vattnet krusar sig, och fåglarna lyfter på en gång.", "wind", 0],
    tystnad: ["Ingenting händer, länge. Det är så tyst att du hör ditt eget hjärta och linan som torkar i luften. Sedan går en ring ut från ingenstans.", null, 0],
    kittel: ["Bredvid dig delar sig forsen runt en klippa. Den ena halvan rinner vidare. Den andra störtar ned i ett runt svart hål och tystnar, som om någon hade lagt på luren.", "drops", 0],
    eldfall: ["Bakom vattenfallet fladdrar den lilla lågan i sin grotta. Vattnet rinner rakt framför den, och den slocknar inte.", "chime", 0],
    lysvatten: ["En fisk vänder under ytan, och vattnet runt den flammar upp i blått, som om någon hade strött gnistor i viken. Linan drar ett lysande streck efter sig.", "chime", 0],
    nerpa: ["En nerpa lyfter huvudet ur råken, ser på dig med stora svarta ögon och sjunker utan ett ljud. Isen knäpper långt borta.", "drops", 0],
    anga: ["Ångan lättar ett ögonblick över den heta floden. En groda som hoppar fel kommer aldrig upp igen. Där kallt möter varmt står fisken.", "drops", 0],
    sandfall: ["Ute vid revkanten ser det ut som om havet rinner ned i djupet, ett vattenfall under vattnet. Det är sanden som faller, men ögat vägrar tro det.", "wind", 0],
    lindans: ["Högt över ravinen går en tunn tråd från klippa till klippa, och någon går på den, mycket långsamt, med en lång stång. Det droppar från tråden ned i forsen.", "wind", 0],
    fallmoln: ["Dimman från fallen driver nedför ravinen, och i den står en regnbåge som följer med dig när du går.", "drops", 0],
    kaniner: ["Tre kaniner hoppar fram till stenmuren och sätter sig och tittar på dig. En fjärde kommer. Sedan tjugo till.", null, 0],
    tranbat: ["En liten färja tutar ute i sundet, och alla kaniner på stranden lyfter öronen samtidigt.", "bell", 0],
    fiskkast: ["Bakom dig på marknaden flyger en hel lax genom luften, och en man i gummiförkläde fångar den i ett papper, och alla klappar.", "chime", 0],
    masar: ["En trut landar på pålen bredvid dig och tittar på din fluga med stort intresse.", null, 0],
    flygfisk: ["Tre flygfiskar lyfter ur vågen och glider tjugo meter på utspända fenor innan de dyker ned igen.", "drops", 0],
    pelikan: ["En pelikan störtdyker i viken, plask, och kommer upp med påsen full och ser förvånad ut.", "drops", 0],
    elefanter: ["Ute på floden går elefanterna över i rad, och den minsta håller i svansen på den framför med snabeln.", null, 0],
    flodhast: ["Två öron och två näsborrar sticker upp ur vattnet en bit bort. Flodhästen fnyser och sjunker.", "drops", 0],
    clownfisk: ["I anemonen under dig kikar en orange och vit fisk ut, och in, och ut igen, som en clown bakom en ridå.", null, 0],
    skoldpadda: ["En havssköldpadda kommer upp för att andas, ser på dig med ett gammalt öga och glider ned i blått.", "drops", 0],
    cirkusmarsch: ["Inifrån tältet hörs marschen, trumvirvlar och ett tuthorn, och sedan ett jubel som går över hela sjön.", "chime", 0],
    karusell: ["Karusellen på stranden snurrar ett varv till av sig själv, och hästarna går upp och ned i lampljuset.", "bell", 0],
    coraclesnurr: ["Coraclen snurrar ett halvt varv av sig själv i strömmen, och plötsligt kastar du åt andra hållet. Fisken där verkar lika förvånad som du.", "drops", 0],
    utter: ["En utter dyker upp vid bropelaren med en fisk i munnen, lägger sig på rygg och äter, och tittar på dig som om du vore den konstiga.", "drops", 0],
    korgdans: ["Fiskaren längre bort står på kanten av sin korgbåt och gungar den runt, fortare och fortare, som en snurra. Han vinkar varje varv.", "chime", 0],
    batogon: ["En båt med målade ögon i fören glider förbi, och ögonen tittar på dig hela vägen. Sedan blinkar de. Det gör de inte.", null, 0],
    klostret: ["Från klostret på ön slår en klocka, sakta. Munkarna har inte bråttom någonstans, och klockan har det inte heller.", "bell", 0],
    isberg: ["Ett isberg knakar och vänder sig långsamt, ett halvt varv, och visar en blå undersida som ingen har sett på tusen år.", "wind", 0],
    valblast: ["Långt ute i fjorden blåser en val, en vit fontän mot de svarta bergen, och ljudet kommer en stund efteråt.", "drops", 0],
    badkarslopp: ["Runt udden kommer tre badkar med motor i full fart, i bredd, med förare i badmössa. Den sista vinkar åt dig och sjunker långsamt.", "bell", 0],
    sjolejon: ["Ett sjölejon lägger sig på pålen vid bogserbåten och skäller tre gånger åt gummiankan. Ankan svarar inte.", null, 0],
    angbat: ["Långt nedför floden visslar en hjulångare, två långa och en kort, och hjulet slår vattnet till skum.", "bell", 0],
    syrsor: ["Syrsorna i träden går i gång alla på en gång, som om någon hade slagit på en strömbrytare.", null, 0],
    fyrljus: ["Fyrljuset sveper förbi, och för ett ögonblick ser du hela vattnet under dig, varje sten och varje fisk, som på ett fotografi.", "chime", 0],
    elsie: ["Det plaskar en bit bort, som när någon backar fram i en flytring. Men det finns ingen där. Bara ringar på vattnet, på väg mot dig.", "drops", 0],
    salar: ["En säl lyfter huvudet ur vattnet bredvid dig och tittar, länge, med stora svarta ögon. Sedan nyser den.", "drops", 0],
    kyrkbat: ["Långt ute på sjön glider en kyrkbåt förbi, tjugo åror i takt, och sången från roddarna når dig en lång stund efter att du har sett deras munnar röra sig.", "chime", 0],
    timmer: ["En stock kommer flytande nedför älven, långsamt, vänder sig ett varv i strömmen och fortsätter. Fisken under den skjuter undan som en skugga.", "drops", 3],
    kulning: ["Uppe på fäboden kallar någon på korna, en hög och ljus ton som studsar mellan fjällen och kommer tillbaka tre gånger. Korna svarar med sina klockor.", "chime", 0],
    issag: ["Isen knakar och sjunger, en lång ton som går under hela floden. Någonstans långt bort sågar någon is, ett jämnt raspande i kylan.", "wind", 0],
    sikhav: ["På fiskebryggan mitt i forsen svingar någon en lång håv i en båge mot strömmen och lyfter den full av silver. Forsen dånar och skummar runt pålarna.", "drops", 4],
    kraftlykta: ["En papperslykta tänds på bryggan, sedan en till, och en till, tills hela stranden är full av små månar. Vattnet under dem är svart och stilla.", null, 0],
    kvarnhjul: ["Kvarnhjulet knarrar och tar ett varv till, och vattnet som rinner av skovlarna glittrar i ljuset. Det låter som en klocka som tickar mycket långsamt.", "drops", 3],
    aror: ["Från viken hörs årtag, jämna och lugna, och sedan en röst som räknar. Ingen båt syns, men ringarna från årorna kommer ända fram till dig.", "drops", 2],
    bisurr: ["Ett moln av bin drar över vattnet, lågt, med ett surr som får luften att darra. Ett av dem faller i ytan, och en ring går ut där en fisk tog det.", "wind", 0],
    hagring: ["Vid horisonten står en stad upp och ned i luften, med torn och broar, och löses långsamt upp. Under den speglar sig himlen i en himmel.", "chime", 0],
    laxlek: ["I grundet nedanför höljan har två röda laxar gjort en grop i gruset. Hanen jagar bort en mindre hane, och honan slår med stjärten. Det är början på nästa år.", "splash", 4],
    aurora: ["Norrskenet flammar upp över skogen, grönt och rörligt, och speglas i den ångande älven. Allt blir tyst en stund.", "wind", 0],
    rav: ["En rödräv smyger längs strandkanten i snön, stannar och tittar på dig med huvudet på sned, och försvinner mellan granarna.", null, 0],
    boto: ["Två rosa ryggfenor bryter ytan: en flodens delfin, boto, simmar långsamt förbi. Fisken drar sig undan där den passerar.", "splash", 6],
    arar: ["En flock röda araor skriker förbi högt över trädtopparna, och det ekar långt över vattnet.", "croak", 0],
    hastar: ["Fem vilda hästar kommer ner till floden och dricker på andra stranden. De är det enda som rör sig i hela dalen.", "wind", 0],
    orn2: ["En stäppörn står på en sten på andra sidan och ser på vattnet, helt stilla, och lyfter när du rör dig.", null, 0],
    flodhast: ["Långt ner i floden höjer en flodhäst huvudet, gäspar och sjunker igen. Vibrationen skrämmer fisken en stund.", "splash", 7],
    fiskorn: ["En afrikansk fiskörn ropar från en död gren, ett gällt rop som du känner igen utan att veta varifrån.", "croak", 0],
    rocka: ["En stor stingrocka glider över sanden, en skugga med vingspetsar. Fisken slutar äta tills den har passerat.", null, 5],
    trana: ["En ensam trana står i grundvattnet på andra sidan, vit som papper, och lyfter utan ett ljud.", "croak", 0],
    klocka: ["En klocka slår tre slag någonstans bakom träden. Vattnet skälver i ringar, och fisken slutar äta ett ögonblick.", "bell", 5],
    droppe: ["En droppe faller från taket, och ringar sprider sig över hela sjön. Glödmaskarna blinkar i takt med den.", "drops", 4],
    lax: ["Nedströms kastar sig en lax ur vattnet, tung och silvrig, och faller tillbaka med ett plask. Det betyder att de är på väg upp.", "splash", 5],
    strom: ["En strömstare sitter på en sten mitt i forsen, nickar och går under vattnet för att leta efter larver, och kommer upp lika torr som förut.", null, 0],
    kronhjort: ["En kronhjort ryter på andra sidan dalen, ett långt, hest rop som får fåglarna att tystna.", "wind", 0],
    sprut: ["Ångan från lagunen driver förbi som en ridå, och för en stund syns varken fisk eller strand. Allt luktar svavel och regn.", "wind", 0],
    bjorn: ["På andra stranden står en brunbjörn i grundvattnet och slår efter lax. Den bryr sig inte om dig, men fisken i närheten blir skygg.", "splash", 7],
    tag: ["Långt borta tutar ett tåg, fast det inte finns någon järnväg här. Fisken står stilla och lyssnar.", "chime", 0],
    flagga: ["En rad bönflaggor rasslar i vinden över floden, och en klocka ringer en enda gång högre upp i dalen.", "bell", 0],
    ugglan: ["En uggla ropar över vattnet, två toner, och en annan svarar från andra sidan. Sedan är det tyst.", "croak", 0],
    flugor: ["Eldflugorna över strandkanten blinkar i takt, som om de hör samma musik. Fisken tar det som ramlar i vattnet.", null, 0],
    soluppgang: ["Solen når över trädtopparna, och dimman lyfter i långa remsor från vattnet. Fisken börjar äta.", "chime", 0],
    kondor: ["En ensam kondor cirklar högt över dalen utan att slå en enda vingslag, och försvinner bakom åsen.", "wind", 0],
    stjarna: ["Ett stjärnskott drar över himlen, och för en sekund är regnet i molnet ovanför rakt och tyst.", "chime", 0],
    flamingo: ["En flock rosa flamingos lyfter från lagunen med ett prasslande ljud, och ytan skälver i långa ringar efter dem.", "croak", 0],
    pelikan: ["En pelikan störtdyker ett stenkast bort, vecklar ihop vingarna och slår i vattnet med en smäll. Fisken står blick stilla en stund.", "splash", 6],
    hajfena: ["En svart fena skär genom grundet, lugn och rak, och försvinner mot revet. Allt liv på flaket tystnar.", null, 7],
    tern: ["Tärnorna hänger i luften över flaket och dyker, en efter en, med skrik som skär genom blåsten.", "croak", 0],
    kapybara: ["En familj kapybaror vadar ut i lagunen och glider ner i vattnet utan ett ljud. Bara nosar och ögon syns, i rad.", "splash", 4],
    kaiman: ["Två ögon i vattnet, en liten bit från vassen. De försvinner utan en krusning, och fisken blir ängslig en lång stund.", null, 8],
    kakadua: ["En vit kakadua-flock skriker över billabongen och lyfter som ett moln av papper från paperbark-träden.", "croak", 0],
    krokodil: ["En stock som inte var en stock glider ut i vattnet på andra sidan. Fisken försvinner under vattenliljorna.", "splash", 9],
    ljusstrale: ["En stråle av solljus glider långsamt över vattnet när molnet ovanför hålet flyttar sig. Fisken följer ljuset.", "chime", 0],
    fladdermus: ["Fladdermöss lämnar grottans tak i en tyst ström, ett svart band mot det blå ljuset.", null, 0],
    nerpa: ["Ett runt huvud med stora ögon bryter ytan: en nerpa, Bajkals säl, tittar på dig och sjunker lugnt igen.", "splash", 6],
    valbla: ["Långt ute bland dimman blåser en val, ett vitt andetag som hänger kvar över vattnet innan det sprids.", "wind", 0],
    mas: ["Måsarna skriker över stranden, och i vågens fradga gnistrar något silverfärgat: laxen är på väg in.", "croak", 0],
    regnbage: ["Ett svagt regnbågsljus ligger över dammen när solen bryter igenom, och dropparna från grenarna glittrar i ringarna.", "chime", 0],
    lov: ["Ett gult blad lossnar och seglar ner på vattnet, och en ring går ut runt det som om fisken ville smaka.", null, 0],
    kelpiehov: ["Ett hovslag, ett enda, hörs från andra sidan sjön, och en ring går ut över vattnet. Det finns inget djur där, bara dimma.", "drops", 4],
    makak: ["En japansk makak sitter på en sten vid stranden med snö på huvudet, tittar på dig med sina röda ansikte och återgår till att tvätta en potatis.", null, 0],
    delfin: ["En delfin bryter ytan i bukten, böjer ryggen och försvinner, och ett par ringar sprider sig mot klipporna.", "splash", 5],
    sal: ["Ett runt grått huvud med stora ögon tittar upp ur vattnet, så nära att du kan se vattendroppar på mustaschen. Sedan sjunker det utan ett ljud.", "splash", 5],
    lunnefagel: ["En lunnefågel landar på klippan med fisk i näbben, och tre till kommer efter, blixtsnabba. De ser ut som ett litet gäng med färgglada näsor.", "croak", 0],
    stork: ["En vit stork står på ett ben i grundet, orörlig, och slår plötsligt ner mot vattnet. Fisken försvinner under vassen.", "splash", 5],
    tui: ["En tui sjunger från en tree fern, ett konstigt knarrande, klockrent och pipigt ljud på en gång. Det ekar över floden.", "chime", 0],
    fiolton: ["En enda ton hörs från någonstans bakom träden, som från en stråke som just lyfts. Ytan ringlar svagt, och fisken stannar för att lyssna.", "chime", 0],
    alvring: ["Dimman rör sig i en cirkel runt svamparna i gräset, långsamt, som om någon dansade där, ett steg i taget.", "chime", 0],
    trollsten: ["En av stenarna rör sig, tror du, bara en liten bit, och mossan på den skakar av sig en droppe. Ingen annan har sett det.", "drops", 3],
    kallbubbla: ["Bubblor stiger från källans sandbotten i rader, och det droppar av klarhet. Vattnet är så rent att man hör sina egna tankar.", "drops", 3],
    dimtuta: ["Ur dimman hörs en dov tuta, långt borta, som från ett fartyg som aldrig kommer. Allt är tyst efteråt.", "bell", 0],
    bjorkvind: ["Björklöven rasslar som tusen små mynt, och några gula blad faller på vattnet och snurrar långsamt iväg.", "wind", 0],
    morkervatten: ["Vattnet är så svart att du inte ser din egen spegelbild, bara två ljusa ringar där ögonen borde vara.", null, 0],
    hagelsmatter: ["Det prasslar till i lövverket, och några hagel studsar över mossan som små vita pärlor, innan allt blir tyst igen.", "drops", 4],
    manring: ["Månen står innanför en blek ring, så stor och klar att man hör tystnaden. De gamla säger: ring runt månen, regn i morgon.", null, 0],
    stormstam: ["Någonstans i skogen knarrar en stor stam, långsamt, som en dörr. Sedan blir det tyst, och en kotte faller i vattnet.", "wind", 0],
    makrillmoln: ["Himlen är full av små vita vågor, som ett makrillskinn. Man säger: makrillhimmel, regn i kväll. Fisken hoppar i alla fall.", null, 0],
    rodnad: ["Himlen glöder röd över granarna, så röd att vattnet ser blodrött ut. Röd himmel på morgonen, säger man, ger regn.", null, 0],
    glasknak: ["En gren knäcks av isens tyngd med ett klingande, glasklart ljud som ekar mellan stammarna, och några isbitar regnar ner i vattnet.", "chime", 0],
    flamingo: ["En flock rosa flamingor står på ett ben i lagunen med huvudena under vingarna, tills vinden vänder sig och alla lyfter samtidigt.", "splash", 5],
    vithast: ["En vit häst står i vattnet till knäna med manen vriden av vinden. Den dricker utan att titta upp och går sedan långsamt tillbaka mot vassen.", "splash", 5],
    blixtflash: ["Bakom molnen blinkar det tyst, utan åska, igen och igen. Himlen bygger en stad av ljus och river den.", "boom", 0],
    lama: ["En lama sticker fram huvudet ur gräset vid stranden, tuggar och stirrar på dig med lugn tillförsikt, som en som sett allt.", null, 0],
    kondor: ["En kondor glider över sjön på tre meters vingspann, utan ett enda vingslag, och dess skugga drar över vattnet.", "wind", 0],
    kungsfiskare: ["En blå kungsfiskare sitter på en påle och stirrar ner, dyker och kommer upp med ingenting, och ser helt nöjd ut.", "splash", 5],
    husbat: ["Från en husbåt hörs ett lågt tutande genom regnet, och kråkor svarar från kokospalmerna.", "bell", 0],
    isbergsdan: ["Ett dån rullar över fjorden. Långt borta har ett isberg kalvat, och vågorna kommer långsamt och lyfter och sänker alla ringar.", "boom", 0],
    tukan: ["En tukan hoppar mellan grenarna med sin jättenäbb, skriker en gång och försvinner in i dimman.", "croak", 0],
    regnbagsdimma: ["I dimman från fallen står en regnbåge, hel och rund, så nära att man nästan kan nudda den med flugspöet.", "chime", 0],
    solstralar: ["Solen skär genom dimman och lägger en varm strimma över vattnet. Det är första gången på länge du känner värme mot kinderna.", "chime", 0],
    stjarnfall: ["Ett streck av ljus drar över himlen, kort och vitt, och försvinner bakom granarna. Dammen speglar det en sekund senare, och en ring går ut.", "chime", 0],
    skordemane: ["Månen hänger orange och tung över granarna, och vattnet under den ligger som smält koppar. En uggla svarar långt borta på något som aldrig sagts.", null, 0],
    solskaror: ["Alla små solskäror på marken rör sig på en gång, i takt, som när någon vecklar ihop dem. Det är första gången i dag som något rör sig.", null, 0],
    blatimme: ["Allt har blivit blått, och dimman rör sig inte. Någonstans slår en klocka ett enda slag och tystnar, och vattnet håller andan.", "bell", 0],
    aftonstjarna: ["Planeten lyser låg och stadig över granarna, utan att blinka, och dess strimma i vattnet skälver när en fisk vakar.", null, 0],
    stjarnspar: ["Himlen går sakta runt Polstjärnan, och man hör nästan hur den vrider sig. Dammen vrider sig tyst med den.", "wind", 0],
    honu: ["En grön havssköldpadda glider förbi muren med huvudet över ytan, tittar på dig med ett gammalt öga och dyker lugnt.", "splash", 5],
    hegre: ["En vit hegre står stilla på stenmuren med en fot upp, och slår plötsligt ner i vattnet och kommer upp med en liten silverfisk.", "splash", 5],
    lyktor: ["Små pappersljus driver över vattnet, ett och ett, och varje flamma har sin egen lilla måne under sig.", "chime", 0],
    tempelklocka: ["Långt borta slår en tempelklocka, ett enda dovt slag, och ringarna i vattnet pulserar i samma takt.", "bell", 0],
    eldflugor: ["Tusentals eldflugor blinkar på en gång i träden, och tystnar och tänds igen, som ett enda hjärta av ljus.", "chime", 0],
    silverapa: ["En liten apa med silvergrå päls sitter på en gren över floden, tittar på dig med stora, runda ögon och klättrar bort tyst.", null, 0],
    trummor: ["Från byarna runt kraterkanten hörs trummor, långt och mjukt, i en rytm som fyller hela dalen och ekar tillbaka från sjön.", "boom", 0],
    papegoja: ["En grå papegoja med röd stjärt flyger över kraterkanten med ett vasst skrik och försvinner mot dimman.", "croak", 0],
    gam: ["En lammgam glider över bergskammen på bred vinge i månljuset, och dess skugga drar över hela sjön, långsamt, som ett moln.", "wind", 0],
    murmeldjur: ["Ett vasst, gällt visslande hörs bland stenarna. Ett murmeldjur står på bakbenen vid ett block, tittar på dig och försvinner i sin håla.", "croak", 0],
    gassflock: ["Hundratals gäss sorlar på dammen, och en enda gås reser sig på vattnet och slår med vingarna, och alla andra tystnar och tittar. Sedan fortsätter sorlet.", null, 0],
    glasal: ["I kanten av bäcken rör sig en tunn, genomskinlig strimma av små fiskar uppströms, tätt, tätt, och försvinner under en rot.", null, 0],
    monark: ["En orange fjäril lyfter från en gren och landar på flugan, bara en sekund, och lyfter igen. Hela granen skälver av vingar.", null, 0],
    tranor: ["Högt över dammen ropar tranorna, långa, rullande rop som ekar mot himlen, och de glider i spiral åt samma håll allihop.", "wind", 0],
    tarnor: ["En silvertärna hänger stilla i luften över fjorden, rör bara vingspetsarna, och slår ned i vattnet som en vit pil. Den kommer upp med en liten fisk.", "splash", 5],
    isflak: ["Ett isflak knakar och vänder sig sakta, och en tunn, klar kant sjunker i vattnet och lyfter en ring över hela viken.", "drops", 0],
    tundra: ["Vinden går genom det gula gräset med ett långt, torrt sus, och en fjällripa lyfter från en tuva och landar tio meter bort.", "wind", 0],
    bjorn: ["Långt borta på stranden rör sig något stort och vitt, så långt bort att det lika gärna kan vara en sten. Det stannar, vänder på huvudet och går vidare.", "wind", 0],
    laxhopp: ["En röd lax kastar sig upp ur forsen, hänger en sekund i luften och faller tillbaka med ett platt, tungt plask.", "splash", 5],
    bjornfors: ["En brunbjörn står stilla på en sten vid forsen med öppen mun, och slår plötsligt till i vattnet och kommer upp med en stor, silverröd fisk.", "splash", 5],
    lunnor: ["Svartvita fåglar med orange näbbar flyger i raka rader förbi klippan, tio, tjugo, och landar på kanten med ett kort, rasslande fladder.", "croak", 0],
    gaser: ["Ett V av gäss går över himlen, och bakifrån hörs rop som uppmuntran. Ledaren byter plats med den bakom sig utan att flocken tappar takten.", "wind", 0],
    kvarn: ["En väderkvarn långt bort vrider sakta sina vingar i vinden, och dess skugga drar över fältet som en långsam klocka.", null, 0],
    alsjo: ["En lång, mörk skugga ringlar sig under ytan, och försvinner. Linan rycker till en hundradels sekund och är stilla igen.", "drops", 0],
    karibuflock: ["Tusentals karibuer korsar floden långt bort, med horn som en skog som går, och dånet av hovar kommer sent över vattnet.", "boom", 0],
    albatross: ["En enorm vit fågel glider lågt över vattnet utan ett vingslag, tittar på dig med ett gammalt öga och stiger sedan med vinden.", "wind", 0],
    hemfaglar: ["Fåglar landar på dammen, en och en, tysta efter en lång resa. Någon står kvar på ett ben och sover redan med huvudet under vingen.", null, 0],
    mammut: ["Långt borta över isfältet rör sig något stort och lurvigt, så långt bort att det lika gärna kan vara en sten. Det stannar och tittar, och går vidare.", "wind", 0],
    isras: ["Ett block lossnar från glaciären och faller i sjön med ett dån som rullar över vattnet. Ringarna når hela vägen in till stranden.", "boom", 6],
    dinoljud: ["Ett långt, lågt ljud, som en orgelton, rullar över träsket från något mycket stort. Ormbunkarna rör sig i takt med det.", "wind", 3],
    flygskugga: ["En stor skugga med vingar glider över dimman, för stor för att vara en fågel. Den är borta innan du hinner se vad den var.", null, 0],
    havsorn: ["En havsörn svävar högt över fjorden och slår ner mot vattnet med utsträckta klor. Fisken drar sig ner mot djupet.", "splash", 6],
    kaskad: ["Vattenfallet på andra sidan fjorden brusar upp en stund, som om någon öppnat en sluss, och tystnar sedan. Dånet ligger kvar i bergen.", "wind", 0],
    skarv: ["Skarvarna sitter på varsin bambuflotte med utsträckta vingar och torkar, orörliga som statyer. En av dem duckar och försvinner under ytan.", "splash", 3],
    drone: ["En liten drönare med blinkande lampa surrar förbi över vattnet och försvinner mellan husen. Ingen har skickat den på mycket länge.", "chime", 0],
    museiekot: ["Från museets hall hörs steg, långt borta och lugna, trots att ingen går där. De stannar vid en monter och fortsätter sedan.", "bell", 0],
    snoflinga: ["Snöflingorna landar på ytan och försvinner utan att göra några ringar, en efter en, som om vattnet svalde dem hela.", "chime", 0],
    svamplukt: ["Det luktar jord och smör av kantareller, och i skuggan under en gran lyser något rött och vitprickigt som en liten lykta.", null, 0],
    solstrale: ["Solen bryter igenom mellan två stammar och lägger en gyllene stig över vattnet, rakt mot dig. Fisken står stilla i den.", "chime", 0],
    utter: ["En utter glider ner i vattnet vid stenmuren och försvinner utan en krusning. Efter en stund kommer en ring upp, långt därifrån.", "splash", 5],
    svan: ["En vit svan seglar förbi, långsamt, med halsen i en S-kurva, och lämnar efter sig två långa rader av ringar.", null, 0],
    alligator: ["En lång skugga glider ut från rötterna, två ögon över vattenytan och sedan ingenting. Fisken försvinner under andmaten.", "splash", 9],
    ibis: ["En flock vita ibisar landar i kronorna på cypresserna och skriker, och Spanska mossan rör sig som om den andades.", "croak", 0],
    tancho: ["Två japanska tranor med röda hjässor dansar i grundet på andra sidan, böjer sig och hoppar, och ångan lägger sig om dem som en filt.", "chime", 0],
    kungsfiskare: ["En kungsfiskare blixtrar förbi, turkos som en sten ur en bäck, och försvinner i skuggan under bron.", null, 0],
    elefant: ["En elefantfamilj korsar kanalen på andra sidan, en efter en, med snablarna upp som periskop. Vattnet kluckar långt in i kvällen.", "splash", 6],
    jattutter: ["En familj jätteutrar kommer upp ur svartvattnet och tittar på dig med stora ögon, visslande, innan de dyker och tar fisken med sig.", "splash", 7],
    lom: ["Långt borta ropar en lom, ett långdraget jämrande skratt som studsar över vattnet. Det är tyst en stund efteråt.", "croak", 0],
    gok: ["En gök ropar från andra stranden, tolv gånger, och det är ljust fast klockan är långt över bäddtid.", "chime", 0],
    askmuller: ["Det mullrar långt borta, och vattnet skälver i ringar utan att något har rört det. Fisken står stilla med nosen mot strömmen.", "boom", 3],
    rimknaster: ["Isen i dammens kant knastrar och spricker i en lång, tunn linje, och ljudet bär över hela vattnet.", "chime", 2],
    daggfall: ["En droppe lossnar från spindelväven, faller och ringar vattnet, och alla trådar i närheten darrar i samma ögonblick.", "drops", 3],
    trollslanda: ["En blå trollslända landar på spetsen av spöet, vilar en stund med blanka vingar och lyfter sedan utan ett ljud.", null, 0],
    snosmalt: ["En klump snö glider ner från bankens kant och slår i bäcken, och fisken skjuter iväg som en pil.", "splash", 5]
  };
  function lifeTick(t) {
    if (!STANCE || !SPOT) return; if (!st.lifeAt) st.lifeAt = t + 18 + Math.random() * 22;
    if (st.lifeFish && t >= st.lifeFish.t) { var lf = st.lifeFish; st.lifeFish = null; var nf = fishProps({ x: lf.x, y: lf.y, depth: 2, next: t + 1, lastRise: t, spook: 0, active: true }); FISH.push(nf); ring(lf.x, lf.y, 0.6, 1.9, 1); riseFx(lf.x, lf.y, nf.size, false); pop(lf.say, lf, "#bfe3d6"); if (window.SOUND && window.SOUND.rise) window.SOUND.rise(false); }
    if (st.otter) { var o = st.otter, k = (t - o.t0) / o.dur; if (k >= 1) st.otter = null; else { o.x = o.x0 + (o.x1 - o.x0) * k; o.y = o.y0 + (o.y1 - o.y0) * k; scare(o, 4, 15); } }
    if (t < st.lifeAt || st.phase === "cast" || st.phase === "rise") return; st.lifeAt = t + 45 + Math.random() * 60;
    if (SPOT.life) {                                                // vattnen bortom skogen har eget djurliv: SPOT.life = [[art, vikt], ...], texterna står i LIFE
      var lt = 0, lr, lk = null, SO = window.SOUND; SPOT.life.forEach(function (e) { lt += e[1]; }); lr = Math.random() * lt; SPOT.life.some(function (e) { lr -= e[1]; if (lr < 0) { lk = e[0]; return true; } return false; });
      var LD = LIFE[lk]; if (LD) { var lw = LD[2] ? waterPt(8, 24) : null; if (lw) { ring(lw.x, lw.y, 1.2, 2.2, 1); st.splashes = st.splashes || []; st.splashes.push({ x: lw.x, y: lw.y, t0: t }); scare(lw, LD[2], 16); } if (LD[1] && SO && SO.fx) SO.fx(LD[1]); notice(LD[0]); } return;
    }
    var river = [10, 11, 12, 13].indexOf(SPOT.id) >= 0, boat = !!STANCE.boat, ev = [["gjuse", 3], ["hager", boat ? 0.5 : 2], ["bever", SPOT.id === 15 ? 5 : river ? 0.4 : 1], ["lom", river ? 0 : SPOT.id === 17 ? 5 : 1.5], ["utter", 1.2], ["orn", 1], ["kungs", river ? 2 : 0.6]], tot = 0, r, kind = null, w, S = window.SOUND;
    ev.forEach(function (e) { tot += e[1]; }); r = Math.random() * tot; ev.some(function (e) { r -= e[1]; if (r < 0) { kind = e[0]; return true; } return false; });
    if (kind === "gjuse" && (w = waterPt(14, 30))) { ring(w.x, w.y, 1.4, 2.2, 1); ring(w.x, w.y, 0.6, 1.4, 1); st.splashes = st.splashes || []; st.splashes.push({ x: w.x, y: w.y, t0: t }); pop("PLASK!", w, "#ffffff"); scare(w, 5, 16); if (S && S.fx) S.fx("splash");
      notice("En fiskgjuse störtdyker där ute och lyfter tom. Fisken står högt i vattnet där, men den är skrämd en stund."); st.lifeFish = { x: w.x, y: w.y, t: t + 20, say: "Fisken är tillbaka där gjusen dök" }; }
    else if (kind === "hager" && (w = waterPt(4, 12, true))) { if (S && S.fx) S.fx("croak"); notice("En häger lyfter tungt ur strandkanten. Där den stod går småfisken, och öringen jagar dem nära land."); st.lifeFish = { x: w.x, y: w.y, t: t + 7, say: "Vak i strandkanten" }; }
    else if (kind === "bever" && (w = waterPt(5, 14, true))) { ring(w.x, w.y, 1.6, 2.4, 1); st.splashes = st.splashes || []; st.splashes.push({ x: w.x, y: w.y, t0: t }); scare(w, 7, 20); if (S && S.fx) S.fx("splash"); notice("Bävern slår med svansen i vattnet. Fisken i närheten blir skygg en stund."); }
    else if (kind === "lom") { if (S && S.fx) S.fx("loon"); notice("Lommen ropar långt ute på sjön. Ljudet bär över vattnet i dimman."); }
    else if (kind === "utter" && (w = waterPt(6, 14, true))) { var dx = (w.x > 0 ? -1 : 1) * 9; st.otter = { x0: w.x, y0: w.y, x1: w.x + dx, y1: w.y + 1.5, x: w.x, y: w.y, t0: t, dur: 9 }; notice("En utter simmar längs stranden och jagar. Fisken drar sig undan där den passerar."); }
    else if (kind === "orn") notice("En havsörn glider lågt över vattnet och försvinner in i dimman.");
    else if (kind === "kungs" && (w = waterPt(3, 9, true))) { ring(w.x, w.y, 0.3, 0.9, 0.8); if (S && S.fx) S.fx("drops"); notice("En kungsfiskare skriker och störtdyker efter småfisk i strandkanten."); st.lifeFish = { x: w.x, y: w.y, t: t + 5, say: "Öringen jagar småfisk här" }; }
  }
  function pop(text, at, col) { if (!st) return; st.pops = st.pops || []; st.pops.push({ text: text, x: at ? at.x : null, y: at ? at.y : null, t0: now(), col: col || "#f0dca6" }); }

  /* ---------- regn och snö ovanpå plåten ---------- */
  var fxState = { rate: 0, type: "none", rings: [], flakes: [], acc: 0, t: 0 };
  function fxDraw(t) {
    var dt = Math.min(0.05, t - (fxState.t || t)); fxState.t = t;
    if (fxState.type === "rain" && fxState.rate > 0) {
      fxState.acc += dt * (3 + 36 * fxState.rate);
      while (fxState.acc >= 1) {
        fxState.acc -= 1;
        if (fxState.rings.length < 70) for (var k = 0; k < 8; k++) {
          var u = Math.random() * 1920, v = 452 + 560 * Math.pow(Math.random(), 0.75);
          if (!castable(u, v)) continue; var wp = unproj(u, v);
          if (wp) { fxState.rings.push({ x: wp.x, y: wp.y, t0: t, dur: 0.8 + Math.random() * 0.5, r: 0.08 + Math.random() * 0.14 }); break; }
        }
      }
    }
    fxState.rings = fxState.rings.filter(function (r) { return t - r.t0 < r.dur; });
    fxState.rings.forEach(function (r) {
      var kk = (t - r.t0) / r.dur, rad = r.r * (0.2 + 1.4 * kk), a = 0.5 * (1 - kk), first = true;
      g.beginPath();
      for (var i = 0; i <= 14; i++) { var an = i / 14 * Math.PI * 2, s = scr(proj(r.x + Math.cos(an) * rad, r.y + Math.sin(an) * rad, 0)); if (!s) return; if (first) { g.moveTo(s.x * dpr, s.y * dpr); first = false; } else g.lineTo(s.x * dpr, s.y * dpr); }
      g.strokeStyle = "rgba(236,242,238," + a.toFixed(3) + ")"; g.lineWidth = 1.2 * dpr; g.stroke();
    });
    if (fxState.type === "snow" && fxState.rate > 0) {
      var want = Math.round(20 + 90 * fxState.rate);
      while (fxState.flakes.length < want) fxState.flakes.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight * 0.8, vy: 18 + Math.random() * 26, vx: -6 + Math.random() * 12, r: 0.8 + Math.random() * 1.4 });
      g.fillStyle = "rgba(245,248,250,0.78)";
      fxState.flakes.forEach(function (f) { f.y += f.vy * dt; f.x += f.vx * dt; if (f.y > innerHeight * 0.85) { f.y = -4; f.x = Math.random() * innerWidth; } g.beginPath(); g.arc(f.x * dpr, f.y * dpr, f.r * dpr, 0, 6.3); g.fill(); });
    } else fxState.flakes = [];
  }

  /* ---------- knappar: fluga, lina, kast ---------- */
  function drawFlies() {
    var box = $("flies"); box.textContent = "";
    function ch(label, fn, cls) { var b = document.createElement("button"); b.className = "chip" + (cls ? " " + cls : ""); b.type = "button"; b.textContent = label; b.addEventListener("click", fn); box.appendChild(b); return b; }
    ch(curFly().name, function () { if (st.phase === "ready" && window.FLYBOX) window.FLYBOX.open(); });
    ch("Titta på ytan", lookSurface);
    ch("Lina " + Math.round(st.lineOut) + " m · dra in", function () { if (st.phase === "ready") { st.lineOut = Math.max(3, st.lineOut - 2); drawFlies(); say("Du drog in lina. Nu ligger " + Math.round(st.lineOut) + " m ute."); } });
    ch("Förhållanden", function () { if (window.COND) window.COND.open(); });
    ch("Andra vatten", function () { if (window.WORLD && window.WORLD.openSpots) window.WORLD.openSpots(); });
    ch({ sikt: "Kast: sikt", rytm: "Kast: rytm", klocka: "Kast: klocka" }[CASTMODE], function () { if (st.phase !== "ready") return; CASTMODE = { sikt: "rytm", rytm: "klocka", klocka: "sikt" }[CASTMODE]; try { localStorage.setItem("sutherland.cast2", CASTMODE); } catch (x) {} drawFlies(); say({ sikt: "Siktkast: tryck på vattnet, och tryck igen när ringen möter målet.", rytm: "Rytmkast: håll Kasta och släpp i det gröna.", klocka: "Klockkast: styr staven själv, dra upp till ett och ner till halv elva." }[CASTMODE]); });
  }
  function setBtn() {
    var b = $("castBtn"), ph = st.phase;
    if (HK.label && HK.label(ph, b)) return;
    b.className = "cast" + (ph === "cast" ? " live" : "");
    b.textContent = ph === "ready" ? "Kasta" : ph === "cast" ? (C && C.sikt ? "Tryck i ringen" : C && C.rhythm ? "Släpp i grönt" : "Håll") : ph === "flight" ? "…" : ph === "rise" ? "MOTHUGG!" : "Lyft staven";
    if (ph === "rise") b.className = "cast live";
    b.style.fontSize = "";
  }

  /* ---------- sikta och mende: tryck på vattnet, svep över linan ---------- */
  function aimAt(e) {
    if (st.phase !== "ready" && st.phase !== "drift") return;
    var p = plateAt(e.clientX, e.clientY);
    if (!castable(p.u, p.v)) { say("Där går det inte att kasta. Sikta på öppet vatten."); return; }
    var w = unproj(p.u, p.v); if (!w) return;
    var tt = now(), near = null; FISH.forEach(function (f) { if (tt - f.lastRise < 8 && Math.hypot(f.x - w.x, f.y - w.y) < 2.2 && (!near || Math.hypot(f.x - w.x, f.y - w.y) < Math.hypot(near.x - w.x, near.y - w.y))) near = f; });
    if (near) { w = { x: near.x - DRIFT.x * 6, y: near.y - DRIFT.y * 6 + 0.3 }; pop("Sikte på vaket", w, "#bfe3d6"); }   // lite uppströms så att flugan driver ner över fisken
    if (CASTMODE === "sikt") { if (st.phase === "drift") { tooEarly(); st.phase = "ready"; st.land = null; st.approach = null; } siktBegin(w); return; }
    setAim(w.x, w.y);
    if (st.phase === "ready") say(st.aim.dist > MAXD ? "Mål " + Math.round(st.aim.dist) + " m är för långt. Längsta kastet är " + MAXD + " m." : null);
  }
  function setAim(x, y) { st.aim = { x: x, y: y, dist: Math.hypot(x, y) }; }
  var sw = null;
  function aimPoint(cx, cy) {                                     // var fingret pekar på vattnet, och om det fäster på ett färskt vak
    var p = plateAt(cx, cy), ok = castable(p.u, p.v), w = unproj(p.u, p.v); if (!w) return null;
    var tt = now(), near = null; FISH.forEach(function (f) { if (tt - f.lastRise < 8 && Math.hypot(f.x - w.x, f.y - w.y) < 2.2 && (!near || Math.hypot(f.x - w.x, f.y - w.y) < Math.hypot(near.x - w.x, near.y - w.y))) near = f; });
    var D = Math.hypot(w.x - R0.x, w.y - R0.y), maxD = predD(gear().maxAir);
    return { x: near ? near.x : w.x, y: near ? near.y : w.y, ok: ok && D <= maxD, far: D > maxD, snap: !!near, D: near ? Math.hypot(near.x - R0.x, near.y - R0.y) : D };
  }
  P.hooks.down = function (e) {
    if (HK.pointer && HK.pointer(e, "down")) return;
    if (st.phase === "cast" && C && C.sikt) { siktJudge(); sw = null; return; }          // siktkastet: tryck var som helst när ringen möter målet
    if (st.phase === "rise") { lift(); sw = null; return; }                             // vak på flugan: mothugg direkt när fingret når skärmen
    sw = { x: e.clientX, y: e.clientY, t: now(), id: e.pointerId, aim: st.phase === "ready" && CASTMODE === "sikt" };
    if (sw.aim) st.pressAim = aimPoint(e.clientX, e.clientY);
  };
  P.hooks.move = function (e) { if (HK.pointer && HK.pointer(e, "move")) return; if (sw && sw.aim && sw.id === e.pointerId && st.phase === "ready") { var a = aimPoint(e.clientX, e.clientY); if (a && st.pressAim && a.snap && !st.pressAim.snap) vibrate(6); st.pressAim = a; } };
  window.addEventListener("pointerup", function (e) {
    if (HK.pointer) HK.pointer(e, "up");
    if (!sw || sw.id !== e.pointerId) return;
    var dx = e.clientX - sw.x, dy = e.clientY - sw.y, dt = now() - sw.t, held = sw.aim && st.phase === "ready"; sw = null; st.pressAim = null;
    if (held) { aimAt(e); return; }                                                     // siktet: släpp där du vill kasta
    if (st.phase === "rise") { lift(); return; }                                       // vak på flugan: tryck var som helst för mothugg
    if ((st.phase === "drift" || st.phase === "rise") && Math.abs(dx) > 60 && Math.abs(dx) > 2.2 * Math.abs(dy) && dt < 0.7) { mend(dx > 0 ? 1 : -1); return; }
    if (Math.hypot(dx, dy) < 14) aimAt(e);
  });
  P.hooks.canMove = function () { return st.phase === "ready"; };
  P.hooks.onEnter = function () { enterStance(); };

  var SPOT_PAGE = { 1: 1, 2: 5, 3: 4, 4: 6, 5: 2 };                       // vilken fältbokssida som hör till vilken plats
  function spotTip() {
    var n = SPOT_PAGE[SPOT.id], P = window.WORLD && window.WORLD.pages && window.WORLD.pages[n];
    return window.JOURNAL && P && window.JOURNAL.found(n) ? "<br><span style=\"color:#dfb572\">Fältboken: " + P.tip + "</span>" : "";
  }
  function enterStance() {
    var cur = window.WORLD && window.WORLD.current && window.WORLD.current(); if (!cur) return;
    sizeCanvas(); $("hint").classList.add("gone");
    SPOT = cur.spot; STANCE = cur.stance; MASK = window.WORLD.mask(STANCE); SNAGS = STANCE.snags || [];
    CAM.h = STANCE.eye; R0.z = STANCE.eye - 0.45; CAM.cy = STANCE.camCy || (540 - 76.8);
    if (STANCE.maskPoly && !STANCE.bed) STANCE.bed = window.FishAI.makeBed(STANCE);
    BEHIND = 9 + ((SPOT.id * 7 + cur.index * 5) % 5) * 2.5;                // spelregel: fria meter bakom ståndplatsen
    if (STANCE.boat) BEHIND = 40;                                          // i båten är det öppet vatten bakom dig
    var k = st ? { casts: st.casts, rises: st.rises, hooked: st.hooked, released: st.released, mends: st.mends, streak: st.streak } : {};
    reset(k); applyGear(); applyCond(); pickFish(); if (HK.stance) HK.stance(SPOT);
    ["cs_hatch", "cs_dun", "fish_rb", "fish_ct", "fish_big", "fish_bk", "fish_dv", "fish_bt", "fish_trophy"].forEach(function (nm) { var im = new Image(); im.src = "img/" + nm + ".jpg"; });   // korten ska ha sina bilder direkt
    var CRf = STANCE.craft && window.CRAFTS && window.CRAFTS[STANCE.craft]; if (CRf) say(CRf.txt.replace("{s}", SPOT.name) + spotTip()); else say(STANCE.canoe ? "<b>I kanoten ute på " + SPOT.name + ".</b> Elsies kanot ligger lätt i vattnet. Du sitter på knä och kastar från sidan. Tryck på vattnet för att sikta." + spotTip() : STANCE.tube ? "<b>I flytringen ute på " + SPOT.name + ".</b> Du sitter med vattnet till midjan och styr med fenorna. Ingen ser dig här ute, och fisken står nära. Tryck på vattnet för att sikta." + spotTip() : STANCE.boat ? "<b>I båten ute på " + SPOT.name + ".</b> Du sitter på toften med vatten åt alla håll, så baksvingen har fritt. Här har ingen kastat på länge. Tryck på vattnet för att sikta." + spotTip() : "<b>" + SPOT.name + ", ståndplats " + (cur.index + 1) + ".</b> Du står " + STANCE.eye.toString().replace(".", ",") + " m över vattnet. Fritt bakom dig: ungefär " + Math.round(BEHIND) + " m. Tryck på vattnet för att sikta." + spotTip());
    if (!running) { running = true; last = now(); requestAnimationFrame(frame); }
  }

  var btn = $("castBtn");
  btn.addEventListener("pointerdown", function (e) {
    e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) {}
    if (HK.btnDown && HK.btnDown(e)) return;
    if (C && C.sikt) { siktJudge(); return; }
    if (st.phase === "ready") {
      if (!st.aim) { say(CASTMODE === "sikt" ? "Tryck på vattnet där du vill kasta." : "Sikta först: tryck på vattnet."); return; }
      if (CASTMODE === "sikt") { siktBegin({ x: st.aim.x, y: st.aim.y }); return; }
      castBegin(e);
    }
  });
  btn.addEventListener("pointermove", function (e) { if (C) castMove(e); });
  btn.addEventListener("pointerup", function (e) {
    e.preventDefault();
    if (HK.btnUp && HK.btnUp(e)) return;
    if (st.phase === "cast") { if (!(C && C.sikt)) castRelease(e); }
    else if (st.phase === "drift" || st.phase === "rise") lift();
  });
  btn.addEventListener("pointercancel", function () { if (st.phase === "cast") abortCast("Kastet avbröts."); });
  btn.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  function vibrate(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (x) {} }

  /* ---------- flugkastet ----------
     Spelarens tumme styr stavens vinkel i en lodrät plan, som en klocka: 12 är rakt upp, 1–2 bakåt, 10–11 framåt.
     Dra uppåt = bakkast. Stanna skarpt vid cirka klockan ett. Vänta tills slingan rullat ut bakom dig (ringen). Dra nedåt = framkast,
     stanna skarpt vid halv elva. Dra uppåt igen utan att släppa = falskkast: mer lina i luften. Släpp fingret efter framkastet = skjut ut linan.
     Rullkast: lyft och kasta framåt direkt, utan paus, med linan kvar på vattnet. Allt bakkast kräver fritt utrymme bakom dig. */
  var A_REST = -62, PXDEG = 2.3, A_BACK = 42, A_FWD = -40, MAXAIR = 22;
  function tUnroll(L) { return 0.30 + 0.045 * L; }                   // sekunder för slingan att rulla ut bakom dig
  /* siktkast: som tidsringarna i rytmspel. En ring krymper mot målringen medan staven går bak och fram; tryck när de möts.
     Tydlig träffzon (ringen blir grön), kortare tid och svårare ju längre kastet är. */
  var castCam = null, c0Rise = null;
  function castCamStart(tgt) { var V = P.view, p = proj(tgt.x, tgt.y, 0); if (!p) return; castCam = { V0: { s: V.s, tx: V.tx, ty: V.ty }, u: p.u, v: p.v, t0: now(), back: 0 }; }
  function castCamStep(t) {                                       // in mot målet medan linan går ut, ut igen när flugan ligger
    if (!castCam) { if (st.phase === "rise" && st.rise) castCamStart(st.rise); if (!castCam) return; } if (st.phase === "fight" || st.phase === "net" || st.phase === "handling") { P.homeView = castCam.V0; castCam = null; return; }   // drillningens kamera tar över och ska återvända hit
    if (st.phase === "rise" && st.rise && c0Rise !== st.rise) { c0Rise = st.rise; var rp = proj(st.rise.x, st.rise.y, 0); if (rp) { castCam.u = rp.u; castCam.v = rp.v; castCam.t0 = t; castCam.zmax = 0.16; castCam.dur = 0.4; castCam.back = 0; } }   // vaket: snabbt in mot flugan
    var c = castCam, V = P.view, k = st.phase === "cast" || st.phase === "flight" || st.phase === "rise" ? Math.min(1, (t - c.t0) / (c.dur || 1.6)) : 0, z, zm = c.zmax || 0.08;
    if (k > 0) { c.k = k; z = 1 + zm * (k * k * (3 - 2 * k)); } else { c.back = Math.min(1, c.back + 0.016 / 1.1); var kb = 1 - c.back; z = 1 + zm * (c.k || 0) * kb * kb * (3 - 2 * kb); if (c.back >= 1) { V.s = c.V0.s; V.tx = c.V0.tx; V.ty = c.V0.ty; P.apply(); castCam = null; return; } }
    var s1 = c.V0.s * z, W = innerWidth, H = innerHeight, sx = c.V0.tx + c.u * c.V0.s, sy = c.V0.ty + c.v * c.V0.s;
    V.s = s1; V.tx = Math.min(0, Math.max(W - 1920 * s1, sx - c.u * s1 + (W / 2 - sx) * (z - 1) * 0.6)); V.ty = Math.min(0, Math.max(H - 1080 * s1, sy - c.v * s1 + (H * 0.5 - sy) * (z - 1) * 0.6)); P.apply();
  }
  function siktBegin(tgt) {
    var G = gear(), D = Math.hypot(tgt.x - R0.x, tgt.y - R0.y), maxD = predD(G.maxAir);
    if (D > maxD) { pop("För långt", tgt, "#e3b0a0"); say("Dit når du inte med " + G.name + ". Längsta kastet är ungefär " + Math.round(maxD) + " m."); return; }
    if (!castCam) castCamStart(tgt);
    setAim(tgt.x, tgt.y); st.phase = "cast"; st.approach = null;
    C = { sikt: true, t0: now(), T: 0.8 + 0.018 * D, D: D, tgt: { x: tgt.x, y: tgt.y }, x0: 0, a: A_FWD, w: 0, k: 0, judged: false };
    setBtn(); say("Tryck när den krympande ringen möter målringen och blir grön."); if (window.SOUND && window.SOUND.swish) window.SOUND.swish();
  }
  function siktStep(t) {
    var k = (t - C.t0) / C.T; C.k = k;
    C.a = k < 0.45 ? A_FWD + (A_BACK - A_FWD) * Math.sin(Math.PI / 2 * k / 0.45) : A_BACK + (A_FWD - A_BACK) * Math.min(1, (k - 0.45) / 0.55);
    if (k > 0.45 && !C.swished) { C.swished = true; if (window.SOUND && window.SOUND.swish) window.SOUND.swish(); }
    if (k > 1.32 && !C.judged) siktJudge();
  }
  function siktJudge() {
    if (!C || !C.sikt || C.judged) return; C.judged = true; C.k = (now() - C.t0) / C.T;   // tiden räknas i trycket, inte vid senaste bildrutan
    var G = gear(), e = Math.abs(C.k - 1) / G.acc, grade = e < 0.07 ? "perfekt" : e < 0.15 ? "bra" : e < 0.27 ? "okej" : "miss";
    var q = { perfekt: 1, bra: 0.82, okej: 0.58, miss: 0.22 }[grade], D = C.D, tgt = C.tgt;
    if (grade === "miss") D *= C.k < 1 ? 0.75 : 1.12;
    pop({ perfekt: "Perfekt!", bra: "Bra kast", okej: "Okej", miss: C.k < 1 ? "För tidigt" : "För sent" }[grade], tgt, grade === "miss" ? "#e3b0a0" : grade === "perfekt" ? "#f0dca6" : "#cfe6dc");
    if (grade === "miss" && C.D > BEHIND + 8 && Math.random() < 0.5) { snagBehind(); return; }           // ett missat långt kast kan fastna i träden bakom
    C.last = { q: q, vq: 0.55 + 0.45 * q, crispF: q, aF: q > 0.5 ? -36 : -60, sf: 1 }; C.Lair = C.D / 1.15; C.roll = false;
    st.siktGrade = grade;
    if (grade === "perfekt") { st.perfects = (st.perfects || 0) + 1; st.combo = (st.combo || 0) + 1; vibrate(12); if (st.combo >= 2) pop("Kombo x" + st.combo + "!", { x: tgt.x, y: tgt.y + 0.8 }, "#ffe9a8"); if (window.JOURNAL && window.JOURNAL.mission) window.JOURNAL.mission("perfect"); }
    else if (grade !== "bra") st.combo = 0;
    deliver(0, D);
    if (grade === "perfekt" && st.cast && !st.cast.onLand) { st.cast.L = { x: tgt.x + (Math.random() - 0.5) * 0.2, y: tgt.y + (Math.random() - 0.5) * 0.2 }; st.cast.splash = false; st.cast.soft = true; }
  }
  function rhythmBegin(e) {                                       // rytmkast: staven pendlar av sig själv, linan växer för varje slag, släpp i det gröna
    st.phase = "cast"; C = { rhythm: true, t0: now(), L: clampN(st.lineOut, 4, 9), cycles: 0, x0: e.clientX, a: A_FWD, w: 0, ph: 0, T: 0.8, backCyc: -1, tLast: now() };
    setBtn(); say("Håll kvar. Varje gång staven går bak och fram blir linan längre. Släpp när staven är i det gröna och mätaren når målet.");
  }
  function predD(L) { var G = gear(); return L * 1.12 + Math.min(4.5, 0.25 * L) * G.shoot; }
  function rhythmStep(t) {
    var G = gear(), T = (0.6 + 0.022 * C.L) * G.tempo, el = t - C.t0, cyc = Math.floor(el / T), ph = (el / T) % 1; C.T = T;
    var dt0 = Math.min(0.1, Math.max(0, t - C.tLast)); if (el > T * 0.5) C.L = Math.min(G.maxAir, C.L + G.gain * (1 - 0.3 * C.L / G.maxAir) * dt0 / T);   // linan växer jämnt så länge du håller, efter första bakkastet
    if (cyc > C.cycles) { C.cycles = cyc; vibrate(5); }
    if (C.backCyc !== cyc && ph > 0.3 && ph < 0.4 && window.SOUND && window.SOUND.swish) { if (C.swishCyc !== cyc) { C.swishCyc = cyc; window.SOUND.swish(); } }
    var a = A_FWD + (A_BACK - A_FWD) * (1 - Math.cos(2 * Math.PI * ph)) / 2, dtt = Math.max(1e-3, t - C.tLast); C.w = (a - C.a) / dtt; C.a = a; C.tLast = t; C.ph = ph;
    if (ph > 0.46 && ph < 0.56 && C.backCyc !== cyc) { C.backCyc = cyc; if (C.L > BEHIND + 1.5) snagBehind(); }   // bakkastet når träden bakom dig
  }
  function rhythmRelease(e) {
    var t = now(), ph = C.ph, d = Math.min(ph, 1 - ph), q = clampN(1 - (d - 0.04) / 0.16, 0, 1), roll = t - C.t0 < C.T * 0.5, wrong = d > 0.25;
    if (roll) q = Math.max(q, 0.62); if (wrong && !roll) q = 0.15;
    var aimD = Math.max(0.5, Math.hypot(st.aim.x, st.aim.y)), D = roll ? Math.min(12, C.L * 0.95) : predD(C.L) * (0.72 + 0.28 * q);
    if (!roll && q > 0.6 && Math.abs(D - aimD) < 0.2 * aimD) D = aimD + (D - aimD) * 0.3;          // bra rytm och rätt längd: flugan hamnar nära målet
    C.last = { q: q, vq: 0.55 + 0.45 * q, crispF: q, aF: wrong ? -62 : q > 0.45 ? -36 : -14, sf: 1 }; C.Lair = C.L; C.roll = roll;
    if (q > 0.85 && !roll) pop("Perfekt kast!", null, "#f0dca6"); else if (wrong) pop("Fel i takten", null, "#e3b0a0");
    deliver(e.clientX - C.x0, D);
  }
  function castBegin(e) {
    if (CASTMODE === "rytm") { rhythmBegin(e); return; }
    st.phase = "cast"; C = { y0: e.clientY, x0: e.clientX, a: A_REST, w: 0, t: now(), tMove: now(), stage: "rest", peak: 0, pf: 0, t70: 0, t70f: 0, Lair: st.lineOut, cycles: 0, last: null, msgs: [], fastLift: false, aB: A_REST, aF: A_FWD,
      tStop: 0, tStopF: 0, tBack: 0, crispB: 0, crispF: 0, roll: false, r: 1 };
    setBtn(); say("Dra uppåt för bakkast. Rulla ut slingan bakom dig och stanna skarpt vid klockan ett.");
  }
  function castMove(e) {
    if (C.rhythm || C.sikt) return; var t = now(), dt = Math.max(1e-3, t - C.t), a = clampN(A_REST + (C.y0 - e.clientY) / PXDEG, -80, 85), w = (a - C.a) / dt;
    C.w = 0.55 * C.w + 0.45 * w; C.a = a; C.t = t; C.tMove = t;
  }
  function abortCast(msg) { C = null; st.phase = "ready"; setBtn(); say(msg); }
  function crispOf(t, t70) { return clampN(1 - (t - t70 - 0.05) / 0.28, 0, 1); }
  function timingScore() { var r = C.r; if (C.roll) return 1; return r < 0.85 ? clampN(1 - (0.85 - r) / 0.6, 0, 1) : r > 1.25 ? clampN(1 - (r - 1.25) / 0.8, 0, 1) : 1; }
  function castStep(t) {
    if (!C) return; if (C.sikt) { siktStep(t); return; } if (C.rhythm) { rhythmStep(t); return; }
    if (t - C.tMove > 0.07) C.w = 0;
    var a = C.a, w = C.w;
    if (C.stage === "rest") {
      if (a > -45 && w > 35) { C.stage = "back"; C.peak = w; C.t70 = t; C.tBack = t; C.fastLift = w > 650; }
    } else if (C.stage === "back") {
      if (w > C.peak) { C.peak = w; C.t70 = t; } else if (w >= 0.7 * C.peak) C.t70 = t;
      C.aB = a;
      if (a > 6 && t - C.tBack > 0.12 && w < Math.max(18, 0.2 * C.peak)) {                            // skarpt stopp: bakkastet
        C.stage = "pause"; C.tStop = t; C.crispB = crispOf(t, C.t70);
        say(C.crispB > 0.55 ? "Stopp. Vänta tills slingan rullat ut bakom dig (ringen)." : "Mjukt stopp: slingan blir bred. Vänta på ringen.");
      } else if (w < -45 && a < 0) { C.stage = "rest"; C.fastLift = false; }
    } else if (C.stage === "pause") {
      if (w > 45 && a > C.aB + 3) { C.stage = "back"; C.peak = w; C.t70 = t; C.tBack = t; }
      else if (w < -35 && a < C.aB - 3) startForward(t);
    } else if (C.stage === "fwd") {
      if (-w > C.pf) { C.pf = -w; C.t70f = t; } else if (-w >= 0.7 * C.pf) C.t70f = t;
      if ((a < 0 && -w < Math.max(18, 0.2 * C.pf) && t - C.tFwd > 0.1) || a <= -78) endForward(t);
      else if (w > 70 && a > C.aStartF - 6) { C.stage = "back"; C.peak = w; C.t70 = t; C.tBack = t; }
    } else if (C.stage === "stopF") {
      if (w > 45 && a > C.aF + 4) falseCast(t);
      else if (t - C.tStopF > 2.4) { st.lineOut = Math.max(5, C.Lair * 0.6); abortCast("Linan hann falla i vattnet framför dig. Släpp fingret direkt efter framkastet."); }
    }
  }
  function startForward(t) {
    var pauseT = t - C.tStop, T = tUnroll(C.Lair); C.r = pauseT / T;
    C.roll = C.cycles === 0 && pauseT < 0.32;
    if (!C.roll) {
      var ext = C.Lair * Math.min(1, pauseT / T);
      if (ext > BEHIND && C.aB > 18) { snagBehind(); return; }
    }
    C.stage = "fwd"; C.tFwd = t; C.pf = Math.max(1, -C.w); C.t70f = t; C.aStartF = C.a;
    C.msgs = [C.roll ? "Rullkast" : (C.aB > 58 ? "Bakkast för långt bak (vid två): bred slinga" : C.aB < 26 ? "Bakkast för kort" : "Bakkast ✓"),
      C.roll ? "ingen paus" : (C.r < 0.7 ? "för tidigt: piskknäpp i linan" : C.r > 1.6 ? "för lång paus: linan sjönk" : "paus ✓")];
  }
  function snagBehind() {
    var L = C.Lair; st.lineOut = 9; C = null; st.phase = "ready"; st.spook = now() + 4; setBtn();
    say("<b>Bakkastet fastnade i träden bakom dig.</b> Du har ungefär " + Math.round(BEHIND) + " m fritt men hade " + Math.round(L) + " m lina i luften. Kasta kortare eller gör ett rullkast.");
    vibrate([30, 40, 30]); drawFlies();
  }
  function endForward(t) {
    C.stage = "stopF"; C.tStopF = t; C.aF = C.a; C.crispF = crispOf(t, C.t70f);
    var sb = C.roll ? 1 : 1 - clampN(Math.max(0, Math.abs(C.aB - A_BACK) - 10) / 30, 0, 1), sf = 1 - clampN(Math.max(0, Math.abs(C.aF - A_FWD) - 14) / 35, 0, 1);
    var tim = timingScore(), tight = 0.5 * C.crispF + 0.5 * (C.roll ? C.crispF : C.crispB);
    var q = clampN(0.4 * tim + 0.35 * tight + 0.25 * sb * sf, 0, 1);
    if (C.fastLift && C.cycles === 0) { q *= 0.85; C.msgs.push("lyftet var för hårt (plask)"); st.spook = now() + 5; }
    var vq = clampN(C.pf / 420, 0, 1) * (0.55 + 0.45 * C.crispF);
    C.last = { q: q, vq: vq, sf: sf, aF: C.aF, crispF: C.crispF };
    C.msgs.push(C.aF > -12 ? "framkast stoppade för högt" : C.aF < -58 ? "framkast stoppade för lågt: linan slår i ytan" : (C.crispF > 0.5 ? "framkast ✓ skarpt stopp" : "framkast: mjukt stopp"));
    say("<b>" + C.msgs.join(" · ") + ".</b> Kvalitet " + Math.round(q * 100) + " %. Släpp fingret för att skjuta ut linan, eller dra uppåt igen för falskkast (" + (C.roll ? "rullkast kan inte falskkastas" : Math.round(C.Lair) + " m lina i luften") + ").");
    vibrate(10);
  }
  function falseCast(t) {
    if (C.roll) { C.roll = false; }
    var l = C.last || { q: 0.4, vq: 0.4 }, gain = 0.6 + 3.4 * l.q * l.vq;
    C.Lair = Math.min(MAXAIR, C.Lair + gain); C.cycles++; C.stage = "back"; C.peak = Math.max(60, C.w); C.t70 = t; C.tBack = t; C.last = null;
    say("<b>Falskkast " + C.cycles + ".</b> " + Math.round(C.Lair) + " m lina i luften. Stanna vid ett, vänta på ringen, kasta framåt.");
  }
  function castRelease(e) {
    if (!C) return; if (C.rhythm) { rhythmRelease(e); return; }
    var t = now();
    if (C.stage === "fwd" && C.a < 0) endForward(t);
    if (C.stage === "stopF") { deliver(e.clientX - C.x0); return; }
    abortCast(C.stage === "rest" ? "Du släppte utan att kasta." : "Du släppte för tidigt. Håll fingret nere genom hela kastet och släpp efter framkastet.");
  }
  function deliver(dxPx, Dset) {
    var cy = C.last, L = C.Lair, roll = C.roll, D, notes = [], G = gear();
    if (Dset != null) D = Dset;
    else if (roll) D = Math.min(14, L * 0.9 * (0.6 + 0.4 * cy.crispF) + 1.0);
    else D = L * (0.92 + 0.22 * cy.vq * cy.q) + Math.min(9, 0.45 * L * cy.vq * cy.q);
    D = Math.max(2.5, D - 0.5 * MOD.head / G.wind * (D / 12));
    var late = cy.aF > -12, slap = cy.aF < -58;
    if (late) D *= 0.8;
    var aimD = Math.max(0.5, Math.hypot(st.aim.x, st.aim.y)), dir = { x: st.aim.x / aimD, y: st.aim.y / aimD };
    var miss = ((1 - cy.q) * 0.1 * D + 0.25 + 0.07 * MOD.cross / G.wind * D / 10) / G.acc, ang = Math.random() * Math.PI * 2, rr = miss * Math.sqrt(Math.random());
    var Lp = { x: dir.x * D + Math.cos(ang) * rr, y: dir.y * D + Math.sin(ang) * rr };
    var reach = Math.abs(dxPx) > 55 ? Math.sign(dxPx) : 0;
    var dist = Math.hypot(Lp.x - R0.x, Lp.y - R0.y);
    st.q = cy.q; st.casts++; P.metrics.casts = st.casts;
    var pp = proj(Lp.x, Lp.y, 0), onWater = pp && castable(pp.u, pp.v) || (pp && MASK && !snagAt(Lp.x, Lp.y));
    st.cast = { t0: now(), Tf: Math.min(1.7, 0.55 + dist / 24), L: Lp, dist: dist, H: (0.6 + 0.07 * dist) * (0.55 + clampN((cy.aF + 60) / 60, 0, 1) * 0.9), splash: slap || cy.q < 0.35 || (G.soft < 1 && cy.q < 0.6 && Math.random() > G.soft), onLand: !onWater, soft: !slap && cy.aF > -45 && cy.aF < -18 && (G.soft >= 1 || Math.random() < G.soft), roll: roll };
    st.reach = reach ? 6 : 0; st.drag = 0;
    st.lineOut = Math.min(MAXAIR + 8, dist); C = null; st.phase = "flight"; st.land = null; setBtn();
    say((roll ? "<b>Rullkast</b>" : "<b>Kast</b>") + " " + Math.round(dist) + " m" + (Math.abs(dist - aimD) > 2 ? " (målet var " + Math.round(aimD) + " m)" : "") + (late ? ", slingan föll kort" : "") + (slap ? ", linan slog i ytan" : "") + (reach ? ", reachkast: linan lagd mot " + (reach > 0 ? "höger" : "vänster") : "") + ".");
    vibrate(18);
  }
  function mend(dir) {
    if (st.drag <= 0.05 && now() - st.lastMend < 2) { say("Linan ligger redan rak. Ingen mendning behövs."); return; }
    st.mends++; st.lastMend = now(); st.mendFx = { t0: now(), dir: dir }; st.drag = Math.max(0, st.drag - 0.75);
    say("<b>Mendning.</b> Du lade bukten uppvinds. Flugan driver naturligt igen."); vibrate(10);
  }
  function pathPos(tau) {
    var c = st.cast; tau = Math.max(0, Math.min(1, tau));
    return { x: R0.x + (c.L.x - R0.x) * tau, y: R0.y + (c.L.y - R0.y) * tau, z: R0.z * (1 - tau) + 4 * c.H * tau * (1 - tau) };
  }
  function land() {
    var c = st.cast; st.land = { x: c.L.x, y: c.L.y, t: now() };
    if (!c.onLand && logAt(c.L.x, c.L.y)) {                       // rakt på stocken: flugan fastnar, och ryck loss skrämmer fisken som står där
      st.phase = "ready"; st.land = null; st.lineOut = 9; setBtn(); drawFlies(); vibrate([20, 30, 20]); ring(c.L.x, c.L.y, 0.4, 1, 0.7);
      var tl0 = now(); FISH.forEach(function (fh, i) { if (!st.busy[i] && Math.hypot(fh.x - c.L.x, fh.y - c.L.y) < 5) fh.spook = tl0 + 14; });
      say("<b>Flugan fastnade i stocken.</b> Du ryckte loss den, men vattnet runt stocken är skrämt en stund. Lägg flugan strax intill stocken: där står fisken."); return;
    }
    if (c.onLand) {
      st.phase = "ready"; st.land = null; st.lineOut = 9; setBtn(); drawFlies(); vibrate(14);
      say("<b>Flugan landade på land eller på en sten.</b> Linan hann inte ut över vatten. Sikta längre ut."); return;
    }
    st.phase = "drift"; ring(c.L.x, c.L.y, c.splash ? 1.2 : 0.55, c.splash ? 1.5 : 1.1, 0.9);
    vibrate(8); setBtn(); st.interest = null; st.idle = false; st.approach = null; st.noticeAt = now() + 1.2;
    var tl = now(), scared = 0;
    FISH.forEach(function (fh, i) { if (c.splash && !st.busy[i] && Math.hypot(fh.x - c.L.x, fh.y - c.L.y) < 2.6) { fh.spook = tl + 18; scared++; } });   // plasket skrämmer fisken nära flugan
    if (scared) pop("Plasket skrämde fisken", { x: c.L.x, y: c.L.y }, "#e3b0a0");
    st.hotFish = null; FISH.forEach(function (fh, i) { if (!st.busy[i] && tl - fh.lastRise < 4 && Math.hypot(fh.x - c.L.x, fh.y - c.L.y) < 1.1 && !c.splash) st.hotFish = fh; });
    if (st.hotFish) pop(st.hotFish.big ? "Mitt på storfisken!" : "Mitt i vaket!", { x: c.L.x, y: c.L.y }, "#ffe9a8");
    if (now() >= st.spook) tryAttract(st.hotFish ? 1.5 : 1);
    st.say = c.splash ? "Flugan landade hårt och skrämde vattnet." : c.soft ? "Mjuk landning med slack i linan." : "Flugan ligger i ytan.";
    say(st.say + " Vänta och håll koll på linans buk. Svep åt sidan för att menda, lyft staven om flugan försvinner.");
  }
  function ring(x, y, r, dur, a) { st.rings.push({ x: x, y: y, r: r, dur: dur, a: a, t0: now() }); }
  function inBoat() { var cs = window.WORLD && window.WORLD.current && window.WORLD.current(); return !!(cs && cs.stance && cs.stance.boat); }
  function pressure() {                                             // fångster här den senaste timmen: fisken blir skygg, och spelet tipsar om andra vatten
    var J = window.JOURNAL && window.JOURNAL.state && window.JOURNAL.state(), cs = window.WORLD && window.WORLD.current && window.WORLD.current(); if (!J || !cs || !cs.spot) return 1;
    var t = Date.now(), ib = !!(cs.stance && cs.stance.boat), n = (J.catches || []).filter(function (c) { return c.spot === cs.spot.id && !!c.boat === ib && t - c.t < 3600000; }).length;   // båten och stranden räknas var för sig
    if (cs.spot.quota) {                                            // kvoterat vatten: dagens kvot per spö, sedan tar fisken knappt (estancians regel)
      var day = new Date().toDateString(), nd = (J.catches || []).filter(function (c) { return c.spot === cs.spot.id && new Date(c.t).toDateString() === day; }).length;
      if (nd >= cs.spot.quota) { if (st && !st.quotaSaid) { st.quotaSaid = true; notice("Dagens kvot är fiskad: " + cs.spot.quota + " fiskar per spö och dag. Guiden från estancian vinkar från stranden. Kom tillbaka i morgon."); } return 0.25; }
    }
    return Math.max(0.5, 1 - 0.08 * Math.max(0, n - 3));
  }
  GAME_PRESSURE = pressure;
  function takeP(fh, d, R) {                                     // hur villig en fisk är: flugan, ljuset, kastet, vaket, kläckningen och utrustningen
    var f = curFly(), G = gear(), t = now(), riser = t - fh.lastRise < 10, hatch = !!st.hatch;
    var p = 0.5 * (0.55 + 0.6 * f.p) * (0.55 + 0.45 * Math.min(1.4, MOD.act)) * (0.7 + 0.3 * MOD.wary) * (0.6 + 0.4 * st.q) * (1 - 0.6 * d / R) * (riser ? 1.35 : 1) * (hatch ? 1.8 : 1) * (0.85 + 0.15 * G.soft) * (st.cast && st.cast.soft ? 1.1 : 1);
    var hk = hatch ? st.hatchKind : null; if (hk) p *= f.group === hk ? (f.deep ? 1.15 : 1.55) * (f.emerger ? 1.1 : 1) : f.deep ? 0.85 : 0.55;   // under en kläckning tittar fisken uppåt och väljer det som kläcks
    if (fh.big) p *= (st.siktGrade === "perfekt" || st.hotFish === fh ? 0.95 : 0.4) * (f.big || 1);   // streamers och stora landinsekter lockar storfisken
    if (st.hotFish === fh) p *= 1.6;
    p *= 1 + 0.1 * Math.min(4, Math.max(0, (st.combo || 0) - 1));
    var Jm = window.JOURNAL && window.JOURNAL.state && window.JOURNAL.state(); if (Jm && Jm.medals && Jm.medals[fh.species] >= 3) p *= 1.1;   // guld på arten: du vet hur den vill ha det
    p *= pressure();
    return Math.max(0.08, Math.min(0.97, p));
  }
  function tryAttract(mul) {                                     // anropas vid landningen och sedan med jämna mellanrum medan flugan driver
    if (!st.land || st.approach) return false; var t = now(), R = st.hatch ? 6.5 : 4.5, best = null;
    FISH.forEach(function (fh, i) {
      if (st.busy[i] || t < fh.spook) return; var d = Math.hypot(fh.x - st.land.x, fh.y - st.land.y), Ri = R + (t - fh.lastRise < 10 ? 1.2 : 0);
      if (d > Ri) return; if (Math.random() < takeP(fh, d, Ri) * mul && (!best || d < best.d)) best = { i: i, d: d };
    });
    if (st.hotFish && !best) { var hi = FISH.indexOf(st.hotFish); if (hi >= 0 && !st.busy[hi] && t >= st.hotFish.spook && Math.random() < takeP(st.hotFish, 0.5, R) * mul) best = { i: hi, d: 0.5 }; }
    if (!best) return false; var fh = FISH[best.i], hatch = !!st.hatch;
    st.approach = { fish: best.i, state: "wait", start: t + (hatch ? 0.15 : 0.3) + Math.random() * (hatch ? 0.4 : 1.1), dur: (hatch ? 0.6 : 1.1) + Math.random() * (hatch ? 0.5 : 1.2), x: fh.x, y: fh.y, x0: fh.x, y0: fh.y, noses: hatch ? (Math.random() < 0.7 ? 0 : 1) : Math.floor(Math.random() * 3) };
    return true;
  }
  function tooEarly() {                                          // du lyfte eller kastade om medan fisken var på väg
    var A = st.approach; if (!A || A.state === "wait") return false;
    var fh = FISH[A.fish]; if (fh) fh.spook = now() + 10; st.approach = null; pop("För tidigt! Fisken försvann", st.land, "#e3b0a0"); return true;
  }
  function approachStep(t) {                                     // skuggan simmar fram, nosar på flugan och tar den (efter Animal Crossings skugga och nafs)
    var A = st.approach, fl = st.land; if (!A || !fl || st.phase !== "drift") return; var fh = FISH[A.fish]; if (!fh) { st.approach = null; return; }
    if (A.state === "wait") { if (t >= A.start) { A.state = "swim"; A.ts = t; A.x0 = fh.x; A.y0 = fh.y; } return; }
    if (A.state === "swim") {
      var k = Math.min(1, (t - A.ts) / A.dur), e = k * k * (3 - 2 * k); A.x = A.x0 + (fl.x - A.x0) * e; A.y = A.y0 + (fl.y + 0.3 - A.y0) * e; A.h = Math.atan2(fl.y - A.y, fl.x - A.x);
      if (k >= 1) {
        if (st.drag > 0.45 && Math.random() < 0.75 * st.drag) { A.state = "turn"; A.ts = t; fh.spook = t + 6; pop("Vände: linan drog flugan, menda!", fl, "#e3b0a0"); return; }
        var cf = curFly(), hk = st.hatch ? st.hatchKind : null;
        if (hk && !cf.deep && cf.group !== hk && Math.random() < 0.5) {                   // vägran: fisken kommer upp under flugan, tittar och vänder (ett svall utan hugg)
          A.state = "turn"; A.ts = t; fh.spook = t + 4; ring(fl.x, fl.y, 0.32, 0.9, 0.55); pop("Vägrade! Den tittade och vände", fl, "#e3b0a0"); vibrate(8);
          if (!st.refHint) { st.refHint = true; say("<b>Fisken kom upp under flugan men vände.</b> Den äter " + BUGINFO[hk].n + ". Tryck <b>Titta på ytan</b> och byt till en fluga som liknar dem."); }
          return;
        }
        A.state = A.noses > 0 ? "nose" : "take"; A.tn = t + 0.3 + Math.random() * 0.5;
      }
    } else if (A.state === "nose") {
      A.x = fl.x + Math.cos(t * 7) * 0.04; A.y = fl.y + 0.28;
      if (t >= A.tn) { ring(fl.x, fl.y, 0.16, 0.6, 0.85); pop("nosar…", fl, "#cfe6dc"); vibrate(6); A.wig = t; A.noses--; A.tn = t + 0.5 + Math.random() * 0.7; if (A.noses <= 0) { A.state = "take"; A.tn = t + 0.35 + Math.random() * 0.6; } }
    } else if (A.state === "take") {
      A.x = fl.x; A.y = fl.y + 0.2;
      if (t >= A.tn) {
        st.phase = "rise"; st.rises++; st.rise = { t0: t, fish: A.fish, x: fl.x, y: fl.y }; fh.lastRise = t;
        if (curFly().deep) {                                                              // under ytan: inget vak, bara att linan stannar och rycker till
          ring(fl.x, fl.y, 0.18, 0.7, 0.6); say("<b>Linan stannade!</b> Något tog flugan under ytan. Mothugg!"); setBtn(); vibrate([18, 20, 18]); pop("LINAN STANNAR!", fl, "#ffffff"); st.approach = null;
        } else {
          ring(fl.x, fl.y, 0.5, 1.2, 1); ring(fl.x, fl.y, 0.95, 1.8, 0.75); riseFx(fl.x, fl.y, fh.size, true);
          say("<b>VAK på flugan!</b> Tryck nu: mothugg!"); setBtn(); vibrate([25, 30, 25]); if (window.SOUND && window.SOUND.rise) window.SOUND.rise(true); pop("VAK!", fl, "#ffffff"); st.approach = null;
        }
      }
    } else if (A.state === "turn") {
      var kt = (t - A.ts) / 1.2; A.x += Math.cos(A.h + Math.PI) * 0.03; A.y += Math.sin(A.h + Math.PI) * 0.03; if (kt > 1) st.approach = null;
    }
  }
  function lift() {
    var t = now();
    if (st.phase === "rise") {
      if (t >= st.rise.t0 + 0.08 && t <= st.rise.t0 + 1.05) {
        st.rise.q = t - st.rise.t0 <= 0.55 ? 2 : 1; st.phase = "fight"; st.hooked++; st.busy[st.rise.fish] = true; vibrate([30, 40, 30]); var hf = FISH[st.rise.fish]; if (hf && hf.big) { pop("STOR FISK PÅ!", { x: st.rise.x, y: st.rise.y }, "#ffd98a"); vibrate([60, 40, 60, 40, 90]); } else pop(st.rise.q === 2 ? "Perfekt mothugg!" : "Krokad!", { x: st.rise.x, y: st.rise.y }, st.rise.q === 2 ? "#ffe8a0" : "#bfe3d6");
        if (HK.startFight) HK.startFight(st.rise);
        setBtn();
      } else { pop(t < st.rise.t0 + 0.1 ? "För tidigt" : "För sent", { x: st.rise.x, y: st.rise.y }, "#e3b0a0"); say(t < st.rise.t0 + 0.1 ? "För tidigt: fisken hann inte ta." : "För sent: fisken hade vänt."); st.phase = "ready"; st.lineOut = Math.hypot(st.rise.x, st.rise.y); setBtn(); st.rise = null; st.land = null; drawFlies(); }
    } else if (st.phase === "drift") {
      st.lineOut = Math.min(24, Math.hypot(st.land.x - R0.x, st.land.y - R0.y));
      var early = tooEarly(); say(early ? "Du lyfte medan fisken var på väg. Vänta på vaket nästa gång." : "Du plockade upp flugan. Tryck på vattnet för att kasta igen.");
      st.phase = "ready"; st.interest = null; st.approach = null; st.land = null; setBtn(); drawFlies();
    }
  }
  function letGo() { st.released++; st.phase = "ready"; st.land = null; st.rise = null; st.lineOut = 9; setBtn(); drawFlies(); say("Återsatt varsamt. Fisken simmar iväg."); vibrate(12); }

  /* ---------- bildloop ---------- */
  var running = false, last = 0;
  function frame() {
    if (P.getNode() !== "fish") { running = false; g.clearRect(0, 0, cv.width, cv.height); return; }
    var t = now(), dt = Math.min(0.05, t - last); last = t;
    step(t, dt); draw(t);
    requestAnimationFrame(frame);
  }
  function suspenseLevel(t) {                                      // hur spänt det är just nu: skuggan närmar sig, nosar och tar, och sedan vaket där hugget ska sitta
    if (st.phase === "rise") return 1;
    var A = st.approach; if (st.phase !== "drift" || !A) return 0;
    return A.state === "wait" ? 0.15 : A.state === "swim" ? 0.3 + 0.4 * Math.min(1, (t - A.ts) / A.dur) : A.state === "nose" ? 0.78 : A.state === "take" ? 0.92 : 0;
  }
  function step(t, dt) {
    castCamStep(t);
    var sl = suspenseLevel(t); st.susp = (st.susp || 0) + (sl - (st.susp || 0)) * Math.min(1, dt * (sl > (st.susp || 0) ? 2.5 : 4)); if (window.SOUND && window.SOUND.suspense) window.SOUND.suspense(st.susp);
    if (st.phase === "cast") castStep(t);
    if (st.phase !== "fight" && st.phase !== "net" && st.phase !== "handling") { riseTick(t); bugsTick(t, dt); lifeTick(t); }
    if (st.phase === "fight" || st.phase === "net" || st.phase === "handling") {
      if (HK.step) HK.step(t, dt);
      st.rings = st.rings.filter(function (r) { return t - r.t0 < r.dur + 0.1; }); return;
    }
    if (st.phase === "flight") { if ((t - st.cast.t0) / st.cast.Tf >= 1) land(); }
    else if (st.phase === "drift" || st.phase === "rise") {
      st.land.x += DRIFT.x * dt; st.land.y += DRIFT.y * dt;
      if (st.reach > 0) st.reach -= dt; else st.drag = Math.min(1, st.drag + dt * (0.03 + 0.07 * MOD.cross));      // vinden bygger buk på linan
      if (st.phase === "drift") { approachStep(t); if (!st.approach && t >= (st.noticeAt || 0) && t >= st.spook) { st.noticeAt = t + (st.hatch ? 0.6 : 1.4); tryAttract(st.hatch ? 0.8 : 0.45); } }
      if (st.phase === "rise" && t > st.rise.t0 + 1.1) {
        say("Fisken tog flugan men du var för sen. Kasta igen."); st.phase = "ready"; st.lineOut = Math.hypot(st.land.x, st.land.y); st.land = null; st.rise = null; setBtn(); drawFlies();
      } else if (st.phase === "drift" && !st.approach && t - st.land.t > 12 && !st.idle) { st.idle = true; say("Inget nappar här. Kasta mot ett vak eller där insekterna driver."); }
      var sk = st.land && st.phase === "drift" ? snagAt(st.land.x, st.land.y) : false;
      if (sk) { st.phase = "ready"; st.land = null; st.lineOut = 9; setBtn(); drawFlies(); say(sk === "log" ? "Flugan drev in under stocken och fastnade. Kasta igen, lite längre ifrån." : "Flugan drev in mot land och fastnade. Kasta igen."); }
    }
    st.rings = st.rings.filter(function (r) { return t - r.t0 < r.dur + 0.1; });
  }

  /* ---------- rita ---------- */
  function drawSuspense(t) {                                       // kanterna mörknar och flugan pulserar medan fisken närmar sig; vid vaket krymper en ring: mothugget sitter bäst tidigt i den
    var s = st.susp || 0; if (s < 0.03 || (st.phase !== "drift" && st.phase !== "rise")) return;
    var W = cv.width, Hh = cv.height, gr = g.createRadialGradient(W / 2, Hh * 0.55, Math.min(W, Hh) * 0.32, W / 2, Hh * 0.55, Math.max(W, Hh) * 0.78);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(3,7,7," + (0.5 * s).toFixed(3) + ")"); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    var p = st.phase === "rise" && st.rise ? st.rise : st.land; if (!p) return; var fq = scr(proj(p.x, p.y, 0)); if (!fq) return;
    if (st.phase === "rise" && st.rise) {
      var k = Math.max(0, Math.min(1, (t - st.rise.t0) / 1.05)), perfect = (t - st.rise.t0) <= 0.55, rr = (62 - 46 * k) * dpr;
      g.lineWidth = (perfect ? 4 : 2.4) * dpr; g.strokeStyle = perfect ? "rgba(255,232,160," + (0.95 - 0.2 * k).toFixed(2) + ")" : "rgba(238,150,120," + (0.8 * (1 - k) + 0.15).toFixed(2) + ")";
      g.beginPath(); g.arc(fq.x * dpr, fq.y * dpr, rr, 0, 6.3); g.stroke();
      g.beginPath(); g.arc(fq.x * dpr, fq.y * dpr, 12 * dpr, 0, 6.3); g.setLineDash([3 * dpr, 4 * dpr]); g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 1.4 * dpr; g.stroke(); g.setLineDash([]);
      return;
    }
    var beat = 0.5 + 0.5 * Math.sin(t * (5 + 11 * s)); g.lineWidth = 2 * dpr; g.strokeStyle = "rgba(255,214,150," + (0.15 + 0.5 * s * beat).toFixed(2) + ")";
    g.beginPath(); g.arc(fq.x * dpr, fq.y * dpr, (12 + 14 * beat * s) * dpr, 0, 6.3); g.stroke();
  }
  function ringPath(x, y, r) {
    g.beginPath();
    for (var i = 0; i <= 36; i++) { var a = i / 36 * Math.PI * 2, p = scr(proj(x + Math.cos(a) * r, y + Math.sin(a) * r, 0)); if (!p) return false; if (i) g.lineTo(p.x * dpr, p.y * dpr); else g.moveTo(p.x * dpr, p.y * dpr); }
    return true;
  }
  function line(points, w, col) {
    g.beginPath(); var started = false;
    for (var i = 0; i < points.length; i++) { var p = scr(proj(points[i].x, points[i].y, points[i].z)); if (!p) continue; if (!started) { g.moveTo(p.x * dpr, p.y * dpr); started = true; } else g.lineTo(p.x * dpr, p.y * dpr); }
    g.lineWidth = w * dpr; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke();
  }
  function flyPos(t) {
    if (st.phase === "flight") return pathPos((t - st.cast.t0) / st.cast.Tf);
    if (st.land) return { x: st.land.x, y: st.land.y, z: 0.02 };
    return null;
  }
  function tipScreen() {                                       // stavtoppens läge i bild ur klockvinkeln
    var rest = scr(proj(R0.x, R0.y, R0.z)) || { x: innerWidth * 0.55, y: innerHeight * 0.55 };
    var a = C ? C.a : A_REST, k = clampN((a - A_REST) / 82, 0, 1);
    return { x: rest.x + (innerWidth * 0.68 - rest.x) * k, y: rest.y + (-innerHeight * 0.2 - rest.y) * k };
  }
  function drawDial(t) {
    var r = btn.getBoundingClientRect(), R = 58, cx = Math.min(innerWidth - R - 14, r.left + r.width / 2 - 6), cy = r.top - 20 - 4;
    cx *= dpr; cy *= dpr; R *= dpr;
    g.save();
    g.fillStyle = "rgba(11,16,15,0.55)"; g.beginPath(); g.arc(cx, cy, R + 6 * dpr, Math.PI, 2 * Math.PI); g.closePath(); g.fill();
    function arc(a0, a1, col, w) { g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2 + a0 * RAD, -Math.PI / 2 + a1 * RAD); g.strokeStyle = col; g.lineWidth = w * dpr; g.stroke(); }
    arc(-80, 80, "rgba(232,238,235,0.28)", 2);
    arc(A_BACK - 12, A_BACK + 12, "rgba(141,187,174,0.85)", 6); arc(A_FWD - 14, A_FWD + 14, "rgba(141,187,174,0.85)", 6);
    g.fillStyle = "#a4b3ad"; g.font = "600 " + 10 * dpr + "px system-ui, sans-serif"; g.textAlign = "center";
    [[-60, "10"], [-30, "11"], [0, "12"], [30, "1"], [60, "2"]].forEach(function (m) { g.fillText(m[1], cx + Math.sin(m[0] * RAD) * (R + 11 * dpr), cy - Math.cos(m[0] * RAD) * (R + 11 * dpr) + 3 * dpr); });
    var a = C ? C.a : A_REST;
    g.strokeStyle = "#dfb572"; g.lineWidth = 3 * dpr; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a * RAD) * R, cy - Math.cos(a * RAD) * R); g.stroke();
    if (C && C.stage === "pause") {                           // slingan rullar ut: ringen fylls, grönt fönster = bra start
      var T = tUnroll(C.Lair), f = clampN((t - C.tStop) / (T * 1.6), 0, 1);
      g.beginPath(); g.arc(cx, cy, R + 16 * dpr, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); g.strokeStyle = "rgba(232,238,235,0.85)"; g.lineWidth = 4 * dpr; g.stroke();
      var w0 = 0.85 / 1.6, w1 = 1.25 / 1.6; g.beginPath(); g.arc(cx, cy, R + 16 * dpr, -Math.PI / 2 + w0 * Math.PI * 2, -Math.PI / 2 + w1 * Math.PI * 2); g.strokeStyle = "#dfb572"; g.lineWidth = 7 * dpr; g.stroke();
    }
    g.fillStyle = "#cfdad5"; g.font = "600 " + 11 * dpr + "px system-ui, sans-serif";
    var hint = !C ? "Håll Kasta, dra upp" : C.stage === "rest" ? "Dra uppåt" : C.stage === "back" ? "Stanna vid 1" : C.stage === "pause" ? "Vänta på ringen" : C.stage === "fwd" ? "Stanna vid 10:30" : "Släpp = skjut · upp = falskkast";
    g.fillText(hint, cx, cy + 16 * dpr);
    if (C) g.fillText(Math.round(C.Lair) + " m lina i luften", cx, cy + 30 * dpr);
    g.restore();
  }
  function drawPressAim(t) {
    var a = st.pressAim, col = !a.ok ? "rgba(238,140,120,0.95)" : a.snap ? "rgba(255,227,160,0.98)" : "rgba(232,238,235,0.95)", c = scr(proj(a.x, a.y, 0)); if (!c) return;
    var pulse = 0.85 + 0.15 * Math.sin(t * 8), r0 = 0.7 * pulse;
    g.setLineDash([]); g.lineWidth = 2.2 * dpr; g.strokeStyle = col; if (ringPath(a.x, a.y, r0)) g.stroke(); if (ringPath(a.x, a.y, r0 * 0.25)) g.stroke();
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var p1 = scr(proj(a.x + d[0] * r0 * 1.15, a.y + d[1] * r0 * 1.15, 0)), p2 = scr(proj(a.x + d[0] * r0 * 1.7, a.y + d[1] * r0 * 1.7, 0)); if (!p1 || !p2) return; g.beginPath(); g.moveTo(p1.x * dpr, p1.y * dpr); g.lineTo(p2.x * dpr, p2.y * dpr); g.stroke(); });
    var tip = { x: R0.x, y: R0.y, z: R0.z }, H = 0.3 + 0.035 * a.D; g.setLineDash([4 * dpr, 6 * dpr]); g.lineWidth = 1.5 * dpr; g.strokeStyle = col.replace("0.9", "0.6"); g.beginPath();   // kastbågen dit flugan ska
    for (var i = 4; i <= 24; i++) { var k = i / 24, p = scr(proj(tip.x + (a.x - tip.x) * k, tip.y + (a.y - tip.y) * k, tip.z * (1 - k) + 4 * H * k * (1 - k))); if (!p) continue; if (i > 4) g.lineTo(p.x * dpr, p.y * dpr); else g.moveTo(p.x * dpr, p.y * dpr); } g.stroke(); g.setLineDash([]);
    g.font = "700 " + 15 * dpr + "px system-ui, sans-serif"; g.textAlign = "center"; g.lineWidth = 4 * dpr; g.strokeStyle = "rgba(0,0,0,0.7)"; var tx = (a.far ? "För långt · " : "") + Math.round(a.D) + " m" + (a.snap ? " · på vaket" : "") + (a.ok ? " · släpp för att kasta" : "");
    g.strokeText(tx, c.x * dpr, (c.y - 26) * dpr); g.fillStyle = col; g.fillText(tx, c.x * dpr, (c.y - 26) * dpr);
  }
  function drawCastLoop(t) {                                      // linan i luften under siktkastet: bakåt över axeln, sedan en ögla som rullar ut mot målet
    var k = C.k || 0, tip = tipScreen(), tg = scr(proj(C.tgt.x, C.tgt.y, 0)); if (!tg) return;
    var back = { x: innerWidth * 0.95, y: -innerHeight * 0.1 }, f = k < 0.45 ? 0 : Math.min(1, (k - 0.45) / 0.6), e = f * f * (3 - 2 * f);
    var head = { x: back.x + (tg.x - back.x) * e, y: back.y + (tg.y - back.y) * e - Math.sin(Math.PI * e) * innerHeight * 0.12 }, loop = 26 * (1 - e) + 6;
    g.beginPath(); g.moveTo(tip.x * dpr, tip.y * dpr);
    if (k < 0.45) { var kb = k / 0.45; g.quadraticCurveTo((tip.x + back.x) / 2 * dpr, (tip.y - 60 - 120 * kb) * dpr, (tip.x + (back.x - tip.x) * kb) * dpr, (tip.y + (back.y - tip.y) * kb) * dpr); }
    else { var mx = (tip.x + head.x) / 2, my = Math.min(tip.y, head.y) - 40 - loop; g.quadraticCurveTo(mx * dpr, my * dpr, head.x * dpr, head.y * dpr); g.quadraticCurveTo((head.x + loop) * dpr, (head.y - loop) * dpr, (head.x + loop * 1.6) * dpr, (head.y + loop * 0.2) * dpr); }
    g.lineWidth = 3.2 * dpr; g.strokeStyle = "rgba(0,0,0,0.25)"; g.stroke(); g.lineWidth = 1.7 * dpr; g.strokeStyle = "rgba(240,232,200,0.95)"; g.stroke();
  }
  function draw(t) {
    g.clearRect(0, 0, cv.width, cv.height);
    fxDraw(t); drawSuspense(t);
    var casting = st.phase === "cast" && C && !C.sikt;
    // sikte och räckvidd
    if (st.aim && (st.phase === "ready" || st.phase === "cast" || st.phase === "drift")) {
      g.setLineDash([6 * dpr, 6 * dpr]); g.strokeStyle = "rgba(223,181,114,0.95)"; g.lineWidth = 1.6 * dpr;
      if (ringPath(st.aim.x, st.aim.y, 0.7)) g.stroke(); g.setLineDash([]);
      var ap = scr(proj(st.aim.x, st.aim.y, 0));
      if (ap) { g.font = "600 " + 13 * dpr + "px system-ui, sans-serif"; g.fillStyle = "rgba(223,181,114,0.98)"; g.textAlign = "center"; g.fillText(Math.round(st.aim.dist) + " m", ap.x * dpr, (ap.y - 14) * dpr); }
    }
    if (st.phase === "ready" || casting) {                    // vad linan i luften räcker till just nu
      var Lc = casting ? C.Lair : st.lineOut, Dr = Lc * 1.12 + Math.min(4, 0.3 * Lc), first = true;
      g.beginPath();
      for (var k = -34; k <= 34; k += 4) { var pr = scr(proj(Dr * Math.sin(k * RAD), Dr * Math.cos(k * RAD), 0)); if (!pr) continue; if (first) { g.moveTo(pr.x * dpr, pr.y * dpr); first = false; } else g.lineTo(pr.x * dpr, pr.y * dpr); }
      g.setLineDash([3 * dpr, 7 * dpr]); g.strokeStyle = "rgba(141,187,174,0.7)"; g.lineWidth = 1.6 * dpr; g.stroke(); g.setLineDash([]);
      var lp = scr(proj(0, Dr, 0)); if (lp) { g.font = "600 " + 11 * dpr + "px system-ui, sans-serif"; g.fillStyle = "rgba(141,187,174,0.95)"; g.textAlign = "center"; g.fillText("räcker ≈ " + Math.round(Dr) + " m", lp.x * dpr, (lp.y - 6) * dpr); }
    }
    st.rings.forEach(function (r) {
      var k = (t - r.t0) / r.dur; if (k < 0 || k > 1) return;
      for (var j = 0; j < 3; j++) {
        var kk = k - j * 0.18; if (kk <= 0) continue;
        var rad = r.r * (0.15 + 1.6 * kk), a = r.a * (1 - kk) * (1 - j * 0.28);
        g.strokeStyle = "rgba(240,246,242," + Math.max(0, a * 0.95).toFixed(3) + ")"; g.lineWidth = (2.6 - j * 0.6) * dpr;
        if (ringPath(r.x, r.y, rad)) g.stroke();
      }
    });
    if (HK.draw && (st.phase === "fight" || st.phase === "net" || st.phase === "handling")) { HK.draw(t); drawExtras(t); return; }
    if (st.pressAim && st.phase === "ready") drawPressAim(t);
    if (st.phase === "cast" && C && C.sikt) drawCastLoop(t);
    // lina och fluga
    var pts = [], i, N = 40, fp = flyPos(t);
    if (st.phase === "flight") {
      var tau = (t - st.cast.t0) / st.cast.Tf;
      for (i = 0; i <= N; i++) pts.push(pathPos(tau * (1 - i / N)));
    } else if (st.land && (st.phase === "drift" || st.phase === "rise")) {
      var dd = Math.hypot(st.land.x - R0.x, st.land.y - R0.y), belly = (st.drag * 1.8 + (st.cast && st.cast.soft ? 0.5 * Math.max(0, 1 - (t - st.land.t) / 6) : 0)) * Math.sign(DRIFT.windX || 1);
      var mf = st.mendFx && t - st.mendFx.t0 < 0.9 ? 1 - (t - st.mendFx.t0) / 0.9 : 0;
      for (i = 0; i <= N; i++) {
        var s2 = i / N, dr = (1 - s2) * dd, z = dr < 3.5 ? R0.z * (1 - dr / 3.5) + 0.02 * (dr / 3.5) : 0.02;
        pts.push({ x: st.land.x + (R0.x - st.land.x) * s2 + (belly * Math.sin(Math.PI * s2) + mf * 1.4 * (st.mendFx ? st.mendFx.dir : 0) * Math.sin(Math.PI * s2 * 2)) * Math.min(1, dd / 8), y: st.land.y + (R0.y - st.land.y) * s2, z: z });
      }
    } else if (st.phase === "ready" && st.aim) {              // linan som ligger ute på vattnet
      var ax = st.aim.x / Math.max(0.5, st.aim.dist), ay = st.aim.y / Math.max(0.5, st.aim.dist);
      for (i = 0; i <= N; i++) { var s3 = i / N, dd2 = s3 * st.lineOut, zz = dd2 < 3.5 ? R0.z * (1 - dd2 / 3.5) + 0.02 * (dd2 / 3.5) : 0.02; pts.push({ x: R0.x + ax * st.lineOut * s3 + 0.5 * Math.sin(Math.PI * s3 * 2) * 0.3, y: R0.y + ay * st.lineOut * s3, z: zz }); }
      fp = { x: R0.x + ax * st.lineOut, y: R0.y + ay * st.lineOut, z: 0.02 };
    }
    if (pts.length) { line(pts, 2.6, "rgba(20,26,24,0.35)"); line(pts, 1.5, "rgba(236,230,205,0.96)"); }
    if (fp) { var fpp = scr(proj(fp.x, fp.y, fp.z)); if (fpp) { g.fillStyle = "#e4b070"; g.beginPath(); g.arc(fpp.x * dpr, fpp.y * dpr, Math.max(1.6, 5 / Math.max(fpp.d, 1) * 6) * dpr * 0.6, 0, 6.3); g.fill(); } }
    if (st.phase === "drift" && st.drag > 0.35) {              // flugan släpar: V-vak bakom den
      var fq = scr(proj(st.land.x, st.land.y, 0)); if (fq) { g.strokeStyle = "rgba(236,242,238," + (0.25 + 0.4 * st.drag).toFixed(2) + ")"; g.lineWidth = 1.3 * dpr; g.beginPath(); g.moveTo((fq.x - 14) * dpr, (fq.y + 8) * dpr); g.lineTo(fq.x * dpr, fq.y * dpr); g.lineTo((fq.x + 14) * dpr, (fq.y + 8) * dpr); g.stroke(); g.font = "600 " + 11 * dpr + "px system-ui, sans-serif"; g.fillStyle = "rgba(223,181,114,0.95)"; g.textAlign = "center"; g.fillText("Flugan släpar: svep för att menda", fq.x * dpr, (fq.y - 16) * dpr); }
    }
    // stav: handtag nere i bilden, topp efter klockvinkeln
    var tp = tipScreen();
    var hx = innerWidth * 0.78, hy = innerHeight + 30, bend = casting ? -26 * clampN(Math.abs(C.w) / 400, 0, 1) : 12;
    g.beginPath(); g.moveTo(hx * dpr, hy * dpr); g.quadraticCurveTo(((hx + tp.x) / 2 + bend) * dpr, ((hy + tp.y) / 2) * dpr, tp.x * dpr, tp.y * dpr);
    g.lineWidth = 4.2 * dpr; g.strokeStyle = "#171a18"; g.lineCap = "round"; g.stroke(); g.lineWidth = 1.3 * dpr; g.strokeStyle = "#8a7556"; g.stroke();
    if ((st.phase === "ready" || casting) && CASTMODE !== "sikt") { if (CASTMODE === "rytm") drawRhythm(t); else drawDial(t); }
    if (HK.drawRelease) HK.drawRelease(t);
    drawExtras(t);
  }
  function drawRhythm(t) {                                       // rytmkastets mätare: staven, det gröna fönstret och hur långt kastet når
    var r = btn.getBoundingClientRect(), R = 54, cx = Math.min(innerWidth - R - 14, r.left + r.width / 2 - 6), cy = r.top - 22;
    g.save(); g.scale(dpr, dpr);
    g.fillStyle = "rgba(11,16,15,0.58)"; g.beginPath(); g.arc(cx, cy, R + 6, Math.PI, 2 * Math.PI); g.closePath(); g.fill();
    function arc(a0, a1, col, w) { g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2 + a0 * RAD, -Math.PI / 2 + a1 * RAD); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
    arc(-80, 80, "rgba(232,238,235,0.25)", 2);
    var inG = !!(C && C.rhythm && Math.min(C.ph, 1 - C.ph) < 0.09); arc(A_FWD - 13, A_FWD + 13, inG ? "#9ff0b8" : "rgba(120,210,150,0.75)", inG ? 9 : 6);
    var a = C ? C.a : A_REST; g.strokeStyle = "#dfb572"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a * RAD) * R, cy - Math.cos(a * RAD) * R); g.stroke();
    var bw = Math.min(220, innerWidth * 0.5), bx = cx - bw / 2, by = cy - R - 26, L = C && C.rhythm ? C.L : st.lineOut, Dp = predD(L), aimD = st.aim ? st.aim.dist : 0;
    g.fillStyle = "rgba(11,16,15,0.6)"; g.fillRect(bx - 4, by - 4, bw + 8, 16); g.fillStyle = "rgba(141,187,174,0.9)"; g.fillRect(bx, by, bw * clampN(Dp / MAXD, 0, 1), 8);
    if (aimD) { var ax = bx + bw * clampN(aimD / MAXD, 0, 1); g.fillStyle = "#dfb572"; g.fillRect(ax - 1.5, by - 5, 3, 18); }
    g.fillStyle = "#cfdad5"; g.font = "600 11px system-ui, sans-serif"; g.textAlign = "center";
    g.fillText(C && C.rhythm ? (inG ? "SLÄPP NU" : "vänta på det gröna") : "Håll Kasta", cx, cy + 16);
    g.fillText("räcker ≈ " + Math.round(Dp) + " m" + (aimD ? " · mål " + Math.round(aimD) + " m" : ""), cx, by - 8);
    g.restore();
  }
  function drawWater(t) {
    g.save(); g.scale(dpr, dpr);
    (st.bugs || []).forEach(function (b) {                     // dagsländor: små uppåtstående vingar på ytan
      var p = scr(proj(b.x, b.y, b.fly ? 0.02 + (b.z || 0) : 0.02)); if (!p) return; var sz = Math.max(2.4, Math.min(10, 64 / Math.max(p.d || 10, 1))), a = b.fly ? Math.max(0, 1 - (t - b.fly) / 1.6) : Math.min(1, (t - b.t0) * 2);
      g.globalAlpha = 0.9 * a;
      if (b.kind === "caddis") { g.fillStyle = "#a88a5a"; g.beginPath(); g.moveTo(p.x - sz * 0.7, p.y); g.lineTo(p.x - sz * 0.1, p.y - sz * 0.55); g.lineTo(p.x + sz * 0.6, p.y); g.closePath(); g.fill(); }   // nattslända: vingarna som ett tält
      else if (b.kind === "midge") { g.fillStyle = "#2a2c28"; for (var mi = 0; mi < 3; mi++) { g.beginPath(); g.arc(p.x + (mi - 1) * sz * 0.35, p.y - sz * 0.1 * (mi % 2), Math.max(0.8, sz * 0.14), 0, 6.3); g.fill(); } }   // fjädermygg: små klungor i ytfilmen
      else if (b.kind === "terrestrial") { g.fillStyle = "#111214"; g.beginPath(); g.ellipse(p.x - sz * 0.2, p.y, sz * 0.22, sz * 0.16, 0, 0, 6.3); g.ellipse(p.x + sz * 0.25, p.y, sz * 0.3, sz * 0.2, 0, 0, 6.3); g.fill(); }
      else { g.fillStyle = "#d9dccd"; g.beginPath(); g.moveTo(p.x - sz * 0.25, p.y); g.lineTo(p.x + sz * 0.15, p.y - sz * (1.3 + 0.15 * Math.sin(t * 9 + b.ph))); g.lineTo(p.x + sz * 0.45, p.y); g.closePath(); g.fill();
        g.fillStyle = "#3d3a30"; g.fillRect(p.x - sz * 0.6, p.y - sz * 0.12, sz * 1.3, Math.max(1, sz * 0.25)); }
    });
    g.globalAlpha = 1;
    if (st.otter) { var oo = st.otter, op = scr(proj(oo.x, oo.y, 0)), ob = scr(proj(oo.x - (oo.x1 - oo.x0) * 0.08, oo.y - 0.3, 0)); if (op && ob) { var ow = Math.max(3, 40 / Math.max(op.d || 8, 1));   // uttern: ett mörkt huvud och ett V i vattnet bakom det
      g.strokeStyle = "rgba(236,242,238,0.55)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ob.x - ow * 2.2, ob.y + ow * 0.6); g.lineTo(op.x, op.y); g.lineTo(ob.x - ow * 2.2, ob.y - ow * 0.6 + ow * 1.6); g.stroke();
      g.fillStyle = "rgba(22,20,16,0.92)"; g.beginPath(); g.ellipse(op.x, op.y - ow * 0.2, ow * 0.7, ow * 0.45, 0, 0, 6.3); g.fill(); } }
    function fishShape(x, y, h, size, alpha) {                  // en fiskskugga under ytan
      var L = 0.22 + 0.24 * size, W = 0.06 + 0.04 * size, ok = true; g.beginPath();
      for (var i = 0; i <= 18; i++) { var ph = i / 18 * Math.PI * 2, lx = Math.cos(ph) * L * (ph < Math.PI ? 1 : 0.85), ly = Math.sin(ph) * W * (1 - 0.4 * Math.max(0, -Math.cos(ph))), wx = x + lx * Math.cos(h) - ly * Math.sin(h), wy = y + lx * Math.sin(h) + ly * Math.cos(h), q = scr(proj(wx, wy, 0)); if (!q) { ok = false; break; } if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }
      if (!ok) return; g.closePath(); g.fillStyle = "rgba(8,16,14," + alpha.toFixed(2) + ")"; g.fill();
    }
    var A = st.approach; if (A && A.state !== "wait" && FISH[A.fish] && FISH[A.fish].big && A.state === "swim" && !A.warned) { A.warned = true; pop("Något stort kommer…", st.land, "#ffd98a"); }
    if (A && A.state !== "wait" && FISH[A.fish]) { var al = A.state === "turn" ? 0.35 * Math.max(0, 1 - (t - A.ts) / 1.2) : 0.5; fishShape(A.x, A.y, A.h || -Math.PI / 2, FISH[A.fish].size, al); }
    st.backs = (st.backs || []).filter(function (bk) { return t - bk.t0 < 0.45; });
    st.backs.forEach(function (bk) { var k = (t - bk.t0) / 0.45, c = scr(proj(bk.x, bk.y, 0)); if (!c) return; var rx = Math.max(3, 60 * (0.12 + 0.1 * bk.size) / Math.max(c.d || 8, 1) * 6), ry = rx * 0.42 * Math.sin(Math.PI * k);
      g.fillStyle = "rgba(24,30,27," + (0.8 * (1 - k)).toFixed(2) + ")"; g.beginPath(); g.ellipse(c.x, c.y, rx, Math.max(1, ry), 0, Math.PI, 2 * Math.PI); g.fill(); });
    if (C && C.sikt) {                                           // siktkastets ringar: målringen och den krympande ringen
      var k2 = C.k || 0, rt = 0.55, ra = k2 < 1 ? rt + 2.8 * (1 - k2) : rt * Math.max(0, 1 - (k2 - 1) / 0.32), G = gear(), e2 = Math.abs(k2 - 1) / G.acc;
      g.save(); g.scale(1 / dpr, 1 / dpr);
      if (ringPath(C.tgt.x, C.tgt.y, rt)) { g.strokeStyle = "rgba(223,181,114,0.95)"; g.lineWidth = 3 * dpr; g.stroke(); }
      if (ringPath(C.tgt.x, C.tgt.y, ra)) { g.strokeStyle = e2 < 0.07 ? "#9ff0b8" : e2 < 0.15 ? "rgba(170,235,190,0.95)" : "rgba(240,244,240,0.85)"; g.lineWidth = (e2 < 0.15 ? 5 : 2.5) * dpr; g.stroke(); }
      g.restore();
    }
    if (st.hatch) {                                              // kläckningen: en banderoll med tiden som är kvar
      var left = Math.max(0, st.hatch - t), frac = st.hatchLen ? left / st.hatchLen : 0, bw = Math.min(300, innerWidth * 0.7), bx = (innerWidth - bw) / 2, by = 64;
      g.fillStyle = "rgba(11,16,15,0.72)"; g.fillRect(bx, by, bw, 30); g.fillStyle = "rgba(223,233,170,0.85)"; g.fillRect(bx, by + 26, bw * frac, 4);
      g.fillStyle = "#f3f0c8"; g.font = "700 13px system-ui, sans-serif"; g.textAlign = "center"; g.fillText("KLÄCKNING · fisken är galen", innerWidth / 2, by + 18);
    }
    g.restore();
  }
  function drawExtras(t) {
    drawWater(t);
    g.save(); g.scale(dpr, dpr);
    if (st.hatch) { st.hatchFx = st.hatchFx || []; if (st.hatchFx.length < 28 && Math.random() < 0.4) { var u = 200 + Math.random() * 1520, v = 470 + Math.random() * 380; if (castable(u, v)) { var w = unproj(u, v); if (w) st.hatchFx.push({ x: w.x, y: w.y, t0: t, dur: 2 + Math.random() * 2 }); } }
      st.hatchFx = st.hatchFx.filter(function (h) { return t - h.t0 < h.dur; }); g.fillStyle = "rgba(230,232,215,0.85)";
      st.hatchFx.forEach(function (h) { var k = (t - h.t0) / h.dur, p = scr(proj(h.x + Math.sin(k * 9) * 0.2, h.y, 0.1 + k * 1.6)); if (p) { g.globalAlpha = Math.sin(Math.PI * k); g.beginPath(); g.arc(p.x, p.y, 1.6, 0, 6.3); g.fill(); } }); g.globalAlpha = 1; }
    (st.splashes || []).forEach(function (sp) { var k = (t - sp.t0) / (sp.jump ? 0.9 : 0.6); if (sp.jump && k <= 1) { var jp = scr(proj(sp.x, sp.y, 0)); if (jp) { var hgt = 40 * Math.sin(Math.PI * k) / Math.max(1, (jp.d || 10) / 10); g.fillStyle = "rgba(30,36,32,0.85)"; g.beginPath(); g.ellipse(jp.x, jp.y - hgt, 9 / Math.max(1, (jp.d || 10) / 10), 3.5 / Math.max(1, (jp.d || 10) / 10), -0.5 + k, 0, 6.3); g.fill(); } } if (k > 1) return; var p = scr(proj(sp.x, sp.y, 0)); if (!p) return; g.fillStyle = "rgba(240,246,244," + (0.8 * (1 - k)).toFixed(2) + ")"; for (var j = 0; j < 7; j++) { var an = j / 7 * Math.PI - Math.PI, rr = 6 + 22 * k; g.beginPath(); g.arc(p.x + Math.cos(an) * rr, p.y + Math.sin(an) * rr * 0.8 - 10 * Math.sin(Math.PI * k), 1.8, 0, 6.3); g.fill(); } });
    st.splashes = (st.splashes || []).filter(function (sp) { return t - sp.t0 < (sp.jump ? 1.0 : 0.7); });
    if (st.notice && t - st.notice.t0 < 7) {                    // det som händer runt vattnet: en rad överst som tonar bort
      var nk = (t - st.notice.t0) / 7, na = Math.min(1, nk * 6, (1 - nk) * 4), nw = Math.min(560, innerWidth - 32), ny = st.hatch ? 102 : 70;
      g.font = "italic 14px Georgia, serif"; var lines = [], cl = ""; st.notice.text.split(" ").forEach(function (wd) { var tst = cl ? cl + " " + wd : wd; if (cl && g.measureText(tst).width > nw - 28) { lines.push(cl); cl = wd; } else cl = tst; }); if (cl) lines.push(cl); lines = lines.slice(0, 3);
      g.globalAlpha = na; g.fillStyle = "rgba(11,16,15,0.7)"; g.fillRect((innerWidth - nw) / 2, ny, nw, 14 + 19 * lines.length); g.fillStyle = "#e6ece8"; g.textAlign = "center";
      lines.forEach(function (ln, li) { g.fillText(ln, innerWidth / 2, ny + 22 + 19 * li); }); g.globalAlpha = 1;
    }
    st.pops = (st.pops || []).filter(function (pp) { return t - pp.t0 < 1.5; });
    st.pops.forEach(function (pp, i) { var k = (t - pp.t0) / 1.5, p = pp.x != null ? scr(proj(pp.x, pp.y, 0)) : null, x = p ? p.x : innerWidth / 2, y = (p ? p.y - 26 : innerHeight * 0.36) - 30 * k - i * 4;
      g.globalAlpha = Math.min(1, 3 * (1 - k)); g.font = "700 " + (pp.text === "VAK!" ? 26 : 17) + "px system-ui, sans-serif"; g.textAlign = "center"; g.lineWidth = 4; g.strokeStyle = "rgba(0,0,0,0.7)"; g.strokeText(pp.text, x, y); g.fillStyle = pp.col; g.fillText(pp.text, x, y); });
    g.globalAlpha = 1; g.restore();
  }
  window.GAME = { applyGear: applyGear, gear: gear, hooks: HK, st: function () { return st; }, say: say, setBtn: setBtn, ring: ring, proj: proj, scr: scr, snagAt: snagAt, R0: R0, vibrate: vibrate, now: now,
    g: g, dpr: function () { return dpr; }, btn: btn, drawFlies: drawFlies, metrics: P.metrics, mod: MOD, setAim: setAim, unproj: unproj, castable: castable,
    logAt: logAt, snags: function () { return SNAGS; }, waterTop: waterTop, waterRow: waterRow, nearWater: nearWater, inWater: inWater, shoreNear: shoreNear, hatchKind: function () { return st && st.hatch ? st.hatchKind : null; },
    fish: function () { return FISH; }, pressure: function () { return GAME_PRESSURE ? GAME_PRESSURE() : 1; }, species: function (s) { if (s) { SPECIES = s; pickFish(); } return SPECIES; }, stance: function () { return STANCE; },
    tick: function (n) { for (var i = 0; i < (n || 1); i++) step(now(), 0.016); },                  // för test när fliken inte ritar
    cdbg: function () { return { C: C, st: st, BEHIND: BEHIND, MOD: MOD, DRIFT: DRIFT }; } };
  if (window.COND) window.COND.onChange(applyCond);
  reset();
})();
