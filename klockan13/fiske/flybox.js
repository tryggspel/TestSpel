/* Flugasken: femton riktiga, kända mönster (bara de som det finns ett foto av som liknar mönstret), fotograferade (genererade bilder av flugor bundna efter mönstrens recept, scripts/queue_flies.json).
   Varje fluga imiterar något: en grupp i kläckningsreglerna (dagsländor, nattsländor, fjädermygg, landinsekter) eller inget särskilt (attraktorer,
   streamers). Chansen kommer från dagens förhållanden; under en kläckning spelar det roll att flugan liknar det som kläcks (game.js: matchning och
   vägran). Torrflugor tas i ytan med vak, nymfer och streamers under ytan (linan stannar). Streamers och stora landinsekter lockar större fisk.
   Ritad reservbild om fotot saknas. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var C = {
    dun: { body: "#7c7f82", hackle: "#9a8f80", wing: "#e8ebee", tail: "#8a8f94" }, caddis: { body: "#a07c46", hackle: "#6a4a28", wing: "#c8a566" }, ant: { body: "#15171a" },
    puppa: { body: "#232824", rib: "#c9c9bb", gill: "#f4f4ee" }, nymph: { body: "#7a4a2a", tail: "#8a5a34", case: "#2b2420" }, bugger: { body: "#3b4a2c", hackle: "#14170f", tail: "#1b1f14", bead: "#c9a24a" },
    coach: { body: "#3a2a22", band: "#b3261e", wing: "#f1f1ec", hackle: "#5a3a22" }
  };
  function F(id, name, type, group, mul, kind, sub, more) { return Object.assign({ id: id, name: name, type: type, group: group, mul: mul, kind: kind, sub: sub, photo: "img/flyp_" + id + ".jpg", c: C[kind] }, more || {}); }
  var FLIES = [
    F("bwo", "Blue Winged Olive #18", "Torrfluga", "baetis", 1.0, "dun", "Liten olivgrå dagslända. Höst- och vårkläckningarna av Baetis i Olympic-vattnen."),
    F("caddis", "Elk Hair Caddis #14", "Torrfluga", "caddis", 1.0, "caddis", "Al Troth, 1957. Vuxen nattslända av älghår, flyter högt i strömmen och på kvällen."),
    F("stimulator", "Stimulator #10", "Torrfluga", "caddis", 0.7, "caddis", "Randall Kaufmann. Stor stenfluga eller nattslända; drar upp större fisk i strömt vatten.", { big: 1.3, river: 1.2 }),
    F("wulff", "Royal Wulff #12", "Attraktorfluga", null, 0.26, "coach", "Lee Wulff, 1930. Liknar inget särskilt men syns och flyter i forsande vatten.", { river: 1.25 }),
    F("gnat", "Griffith's Gnat #20", "Torrfluga", "midge", 0.85, "puppa", "George Griffith. Påfågelsherl och grizzlyhackel: en klump fjädermygg i ytan."),
    F("ant", "Svart myra #14", "Landinsekt", "terrestrial", 1.0, "ant", "Myror som blåst ut över vattnet. Fisken tar dem hela sommaren när det blåser."),
    F("hopper", "Dave's Hopper #10", "Landinsekt", "terrestrial", 0.8, "caddis", "Dave Whitlock. Gräshoppa av hjorthår och kalkonfjäder; stor fisk tar den med ett plask.", { big: 1.4 }),
    F("hare", "Gold-Ribbed Hare's Ear #14", "Nymf", "caddis", 0.8, "nymph", "Ett av de äldsta mönstren: harpäls och guldtinsel. Liknar både nattsländelarver och dagsländenymfer.", { deep: true }),
    F("copperjohn", "Copper John #16", "Nymf", null, 0.28, "nymph", "John Barr, 1990-talet. Tung koppar som sjunker fort ner där fisken står i strömmen.", { deep: true, river: 1.2 }),
    F("zebra", "Zebra Midge #18", "Puppa", "midge", 0.9, "puppa", "Svart tråd och silvertråd. Fjädermyggens puppa, för kalla dagar och lugnt vatten.", { deep: true }),
    F("chiro", "Chironomid #16", "Puppa", "midge", 1.0, "puppa", "Sjöflugfiskets viktigaste fluga i nordvästra USA och Kanada. Hängs långsamt på djupet.", { deep: true, lake: 1.25 }),
    F("spratley", "Doc Spratley #10", "Våtfluga", null, 0.27, "puppa", "Dick Prankard, British Columbia, 1949. Klassisk sjöfluga som dras långsamt; liknar sländor och skalbaggar.", { deep: true, lake: 1.2 }),
    F("coachman", "Royal Coachman #12", "Våtfluga", null, 0.25, "coach", "John Haily, 1878. Rött band och vita vingar; en gammal fiskares favorit.", { deep: true }),
    F("bugger", "Woolly Bugger #8", "Streamer", null, 0.24, "bugger", "Russell Blessing, 1967. Marabou och kenilj, liknar igel eller småfisk. Den stora fisken jagar den.", { deep: true, big: 1.7 }),
    F("muddler", "Muddler Minnow #8", "Streamer", null, 0.22, "bugger", "Don Gapen, 1937. Ett simpa-huvud av hjorthår som trycker vatten; för stora öringar.", { deep: true, big: 1.6, river: 1.15 })
  ];
  var RAIN = { id: "rain", name: "Regnflugan", type: "Egen fluga", group: null, base: 0.3, kind: "coach", photo: "img/cs_fly.jpg", sub: "Bunden vid städet av hår, fjäder, silke och en gammal krok. Den enda fluga Gamla Grå har tagit.", c: C.coach, own: true };
  var sel = 0; try { var sv = localStorage.getItem("sutherland.fly"); FLIES.forEach(function (f, i) { if (f.id === sv) sel = i; }); } catch (e) {}
  var ELSIE = { id: "elsie", name: "Elsies fluga", type: "Våtfluga", group: null, base: 0.32, kind: "coach", photo: "img/cs_tinbox.jpg", sub: "Grå hönsfjäder och rött ullgarn, som Aelianus beskrev för nästan 1 800 år sedan. Från plåtasken på toppen. Tar fisk i alla vatten, bäst i Kvarndammen och Molnsjön.", c: C.coach, own: true, home: [26, 27] };
  function all() { var J = window.JOURNAL, L = FLIES.slice(); if (J && J.flag && J.flag("fly_rain")) L.push(RAIN); if (J && J.flag && J.flag("fly_elsie")) L.push(ELSIE); return L; }
  function groupP(group) {
    var cs = window.WORLD && window.WORLD.current && window.WORLD.current(); if (cs && cs.spot && cs.spot.fliesP) return cs.spot.fliesP[group] != null ? cs.spot.fliesP[group] : 0.1; if (cs && cs.spot && cs.spot.summer) return { terrestrial: 0.75, caddis: 0.55, baetis: 0.3, midge: 0.15 }[group];   // patagonisk sommar: gräshoppor, skalbaggar och nattsländor
    var c = window.COND && window.COND.cur; if (!c) return null;
    for (var i = 0; i < c.flies.length; i++) if (c.flies[i].group === group) return c.flies[i].p;
    return null;
  }
  function water() { var cs = window.WORLD && window.WORLD.current && window.WORLD.current(); return cs && cs.spot && [10, 11, 12, 13].indexOf(cs.spot.id) >= 0 ? "river" : "lake"; }   // bäckarna och älvhöljorna är strömt vatten
  function pOf(f) {
    var gp = f.group ? groupP(f.group) : null, p = gp != null ? Math.min(0.95, gp * (f.mul || 1)) : (f.base != null ? f.base : f.mul || 0.2);
    var w = water(); if (w === "river" && f.river) p *= f.river; if (w === "lake" && f.lake) p *= f.lake;
    var cs = window.WORLD && window.WORLD.current && window.WORLD.current(); if (f.home && cs && cs.spot && f.home.indexOf(cs.spot.id) >= 0) p *= 1.35; return Math.min(0.95, p);
  }
  function current() { var L = all(), f = L[Math.min(sel, L.length - 1)]; return { id: f.id, name: f.name, p: pOf(f), type: f.type, group: f.group, deep: !!f.deep, big: f.big || 1, emerger: !!f.emerger, own: !!f.own }; }
  function bestFor(group) { return FLIES.filter(function (f) { return f.group === group; }).sort(function (a, b) { return (b.mul || 0) - (a.mul || 0); }).map(function (f) { return f.name; }); }

  /* ---------- ritade flugor ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function paint(cv, f, seed) {
    var W = cv.width = 480, H = cv.height = 360, g = cv.getContext("2d"), R = rng(seed || 7), c = f.c;
    g.scale(1.5, 1.5);                                          // ritas i 320 x 240
    var bg = g.createRadialGradient(150, 120, 10, 160, 130, 220); bg.addColorStop(0, "#3a443f"); bg.addColorStop(1, "#0f1513"); g.fillStyle = bg; g.fillRect(0, 0, 320, 240);
    g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(160, 196, 100, 9, 0, 0, 6.3); g.fill();
    g.translate(160, 124); g.scale(1.38, 1.38); g.translate(-176, -152);                 // flugan fyller bilden
    function fibres(cx, cy, n, len, ang0, ang1, col, lw, alpha) {
      g.lineWidth = lw; g.lineCap = "round";
      for (var i = 0; i < n; i++) { var a = ang0 + (ang1 - ang0) * R(), l = len * (0.7 + 0.5 * R()); g.strokeStyle = col; g.globalAlpha = alpha * (0.5 + 0.5 * R()); g.beginPath(); g.moveTo(cx + R() * 6 - 3, cy); g.quadraticCurveTo(cx + Math.sin(a) * l * 0.5, cy - Math.cos(a) * l * 0.55, cx + Math.sin(a) * l, cy - Math.cos(a) * l); g.stroke(); }
      g.globalAlpha = 1;
    }
    function body(x0, x1, w0, w1, c0, c1, ribCol) {
      var yc = 150, gr = g.createLinearGradient(0, yc - w1, 0, yc + w1); gr.addColorStop(0, c1); gr.addColorStop(0.45, c0); gr.addColorStop(1, "#0b0b0a");
      g.fillStyle = gr; g.beginPath(); g.moveTo(x0, yc - w0 / 2); g.quadraticCurveTo((x0 + x1) / 2, yc - (w0 + w1) / 2 * 0.62, x1, yc - w1 / 2); g.lineTo(x1, yc + w1 / 2); g.quadraticCurveTo((x0 + x1) / 2, yc + (w0 + w1) / 2 * 0.62, x0, yc + w0 / 2); g.closePath(); g.fill();
      if (ribCol) { g.strokeStyle = ribCol; g.lineWidth = 0.9; g.globalAlpha = 0.8; for (var x = x0 + 4; x < x1; x += 6) { g.beginPath(); g.moveTo(x, yc - (w0 + (w1 - w0) * (x - x0) / (x1 - x0)) / 2 + 1); g.lineTo(x + 3, yc + (w0 + (w1 - w0) * (x - x0) / (x1 - x0)) / 2 - 1); g.stroke(); } g.globalAlpha = 1; }
    }
    function hook() {
      var gr = g.createLinearGradient(0, 146, 0, 156); gr.addColorStop(0, "#f2f5f7"); gr.addColorStop(0.5, "#79828a"); gr.addColorStop(1, "#cfd5da");
      g.strokeStyle = gr; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); g.moveTo(80, 150); g.lineTo(206, 150); g.stroke();
      g.beginPath(); g.arc(206, 168, 18, -Math.PI / 2, Math.PI * 0.58); g.lineTo(197, 156); g.stroke();
      g.beginPath(); g.arc(75, 150, 5.5, 0, 6.3); g.lineWidth = 2; g.stroke();
    }
    function head(x, r, col) { var gr = g.createRadialGradient(x - 2, 147, 1, x, 150, r); gr.addColorStop(0, "#fff8"); gr.addColorStop(0.3, col); gr.addColorStop(1, "#050505"); g.fillStyle = gr; g.beginPath(); g.arc(x, 150, r, 0, 6.3); g.fill(); }
    function tails(x, n, len, col) { g.strokeStyle = col; g.lineWidth = 1.2; g.lineCap = "round"; for (var i = 0; i < n; i++) { var s = (i - (n - 1) / 2) * 0.12; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x, 150); g.quadraticCurveTo(x + len * 0.5, 148 + s * 30, x + len, 154 + s * 70); g.stroke(); } g.globalAlpha = 1; }
    if (f.kind === "dun") {
      hook(); tails(205, 4, 52, c.tail); body(100, 205, 9, 5, c.body, "#a2ac90", "rgba(255,255,255,.25)");
      fibres(112, 150, 70, 40, -1.5, 1.5, c.hackle, 0.9, 0.9);
      g.fillStyle = c.wing; g.globalAlpha = 0.72; g.beginPath(); g.moveTo(108, 146); g.bezierCurveTo(104, 100, 118, 84, 134, 90); g.bezierCurveTo(138, 112, 130, 134, 120, 148); g.closePath(); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 0.7; for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(112 + i, 142); g.quadraticCurveTo(114 + i * 3, 110, 128 + i * 1.6, 92); g.stroke(); }
      head(96, 6, "#2a1f18");
    } else if (f.kind === "caddis") {
      hook(); body(100, 200, 10, 8, c.body, "#c9a063", "rgba(40,20,0,.3)");
      fibres(112, 150, 40, 20, -1.6, 1.6, c.hackle, 0.9, 0.9);
      g.strokeStyle = c.wing; g.lineWidth = 1.3; for (var j = 0; j < 90; j++) { var y0 = 146 - R() * 8, l = 92 + R() * 8; g.globalAlpha = 0.55 + 0.4 * R(); g.beginPath(); g.moveTo(108, y0); g.quadraticCurveTo(150, y0 - 14 - R() * 5, 108 + l, y0 + 6 + R() * 6); g.stroke(); } g.globalAlpha = 1;
      head(95, 6.5, "#241912");
    } else if (f.kind === "ant") {
      hook(); [[112, 150, 15, 13], [162, 152, 27, 20]].forEach(function (e) { var gr = g.createRadialGradient(e[0] - 6, e[1] - 8, 2, e[0], e[1], e[2]); gr.addColorStop(0, "#6a7078"); gr.addColorStop(0.25, c.body); gr.addColorStop(1, "#050506"); g.fillStyle = gr; g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3], 0, 0, 6.3); g.fill(); });
      g.strokeStyle = "#0d0e10"; g.lineWidth = 1.1; for (var k = 0; k < 6; k++) { var xx = 128 + k * 3; g.beginPath(); g.moveTo(xx, 154); g.lineTo(xx - 8 + (k % 2) * 16, 184); g.stroke(); }
    } else if (f.kind === "puppa") {
      hook(); body(104, 200, 8, 4.5, c.body, "#3d4a3d", c.rib);
      var th = g.createRadialGradient(118, 144, 2, 118, 150, 12); th.addColorStop(0, "#5a5f52"); th.addColorStop(1, "#141613"); g.fillStyle = th; g.beginPath(); g.ellipse(116, 150, 13, 10, 0, 0, 6.3); g.fill();
      fibres(94, 148, 26, 16, -1.3, 0.2, c.gill, 1.1, 0.95); head(92, 5.6, "#0d0d0d");
    } else if (f.kind === "nymph") {
      hook(); tails(204, 3, 34, c.tail); body(104, 200, 8, 4.5, c.body, "#b27a4c", "rgba(210,160,80,.5)");
      var cs = g.createRadialGradient(120, 142, 2, 122, 150, 14); cs.addColorStop(0, "#58463a"); cs.addColorStop(1, c.case); g.fillStyle = cs; g.beginPath(); g.ellipse(124, 148, 17, 11, 0, 0, 6.3); g.fill();
      g.strokeStyle = c.tail; g.lineWidth = 1.1; for (var m = 0; m < 6; m++) { g.beginPath(); g.moveTo(112 + m * 4, 156); g.lineTo(100 + m * 8, 176 + (m % 2) * 3); g.stroke(); }
      head(94, 5.6, "#8a5a2a");
    } else if (f.kind === "bugger") {
      hook(); g.strokeStyle = c.tail; g.lineCap = "round"; for (var q = 0; q < 26; q++) { g.lineWidth = 2 + R() * 2; g.globalAlpha = 0.6 + 0.4 * R(); var w = (R() - 0.5) * 26; g.beginPath(); g.moveTo(204, 150); g.bezierCurveTo(230, 150 + w * 0.5, 256, 150 - w, 290 + R() * 14, 150 + w * 1.4); g.stroke(); } g.globalAlpha = 1;
      body(104, 204, 14, 12, c.body, "#6a7f4a"); g.strokeStyle = "rgba(160,190,110,.5)"; g.lineWidth = 0.9; for (var z = 0; z < 140; z++) { var bx = 106 + R() * 98; g.beginPath(); g.moveTo(bx, 150 + (R() - 0.5) * 11); g.lineTo(bx + 1.5, 150 + (R() - 0.5) * 17); g.stroke(); }
      g.strokeStyle = c.hackle; g.lineWidth = 1; for (var h = 0; h < 22; h++) { var hx = 108 + h * 4.4; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(hx, 150); g.lineTo(hx - 6, 130 - R() * 6); g.moveTo(hx, 150); g.lineTo(hx - 5, 170 + R() * 6); g.stroke(); } g.globalAlpha = 1;
      var bd = g.createRadialGradient(90, 146, 1, 94, 150, 9); bd.addColorStop(0, "#fff6c8"); bd.addColorStop(0.35, c.bead); bd.addColorStop(1, "#5a4210"); g.fillStyle = bd; g.beginPath(); g.arc(94, 150, 9, 0, 6.3); g.fill();
    } else {                                                    // Royal Coachman, reservritning
      hook(); tails(205, 3, 40, "#f0e6d0");
      body(104, 205, 9, 9, c.body, "#6a4a3a"); g.fillStyle = c.band; g.fillRect(138, 143, 22, 14);
      fibres(112, 150, 60, 36, -1.4, 1.4, c.hackle, 0.9, 0.9);
      g.fillStyle = c.wing; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(112, 146); g.lineTo(150, 112); g.lineTo(158, 146); g.closePath(); g.fill(); g.globalAlpha = 1; head(96, 6, "#1d1410");
    }
  }

  /* ---------- asken ---------- */
  var IMIT = { baetis: "dagsländor", caddis: "nattsländor", midge: "fjädermygg", terrestrial: "landinsekter" };
  function open() {
    var grid = $("boxGrid"), hk = window.GAME && window.GAME.hatchKind ? window.GAME.hatchKind() : null; grid.textContent = "";
    $("boxNote").textContent = (hk ? "Det kläcker " + IMIT[hk] + " just nu: en fluga som liknar dem tas, andra torrflugor vägras ofta. " : "") + "Femton kända mönster, fotograferade. Chansen kommer från dagens förhållanden vid vattnet. Torrflugor tas med vak i ytan, nymfer och streamers under ytan: där ser du bara att linan stannar.";
    all().forEach(function (f, i) {
      var b = document.createElement("button"); b.type = "button"; b.className = "fly"; b.setAttribute("aria-pressed", String(i === sel));
      var pic;
      if (f.photo) { pic = document.createElement("img"); pic.alt = f.name; pic.loading = "lazy"; pic.src = f.photo; pic.onerror = function () { var cv = document.createElement("canvas"); pic.replaceWith(cv); paint(cv, f, i + 3); }; }
      else { pic = document.createElement("canvas"); paint(pic, f, i + 3); }
      b.appendChild(pic);
      var tag = f.group ? "Imiterar " + IMIT[f.group] : f.own ? "Din egen" : f.big ? "Lockar stor fisk" : "Attraktor", match = hk && f.group === hk && !f.deep;
      b.insertAdjacentHTML("beforeend", "<b>" + f.name + "</b><span>" + f.type + " · " + tag + ". " + f.sub + "</span><em>" + (match ? "Matchar kläckningen · " : "") + "Chans nu: " + Math.round(pOf(f) * 100) + " %</em>");
      b.addEventListener("click", function () {
        sel = i; $("boxSheet").hidden = true; try { localStorage.setItem("sutherland.fly", f.id); } catch (e) {}
        if (window.GAME) { window.GAME.drawFlies(); window.GAME.say("Du knöt på <b>" + f.name + "</b>" + (f.deep ? ". Den fiskas under ytan: håll ögonen på linan." : ".")); }
      });
      grid.appendChild(b);
    });
    $("boxSheet").hidden = false;
  }
  $("boxClose").addEventListener("click", function () { $("boxSheet").hidden = true; });
  $("boxSheet").addEventListener("click", function (e) { if (e.target === $("boxSheet")) $("boxSheet").hidden = true; });
  $("mBox").addEventListener("click", open);
  window.FLYBOX = { current: current, open: open, list: FLIES, p: pOf, bestFor: bestFor, imit: IMIT };
})();
