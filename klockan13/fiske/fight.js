/* Drillningen som filmscen, och varsam återsättning. Lärdomar från andra fiskespel (docs/drillningen.md): en tydlig spänningsbåge med ett grönt
   läge och ett grepp som växer när man håller det (Fishing Clash), dra åt motsatt håll mot fisken (Sea of Thieves), arter med egen kampstil
   (Stardew Valley), en varning före varje utbrott, slowmotion och filminslag när fisken hoppar, en kamera som följer fisken men alltid går att läsa,
   och flugfiskets egna grepp: låt den rusa, sidtryck, buga för hoppet, pumpa upp en fisk som går på djupet.
   Kraftmodellen räknar i tafsens brottgräns (1,0 = tafsen går). Alla siffror är spelets egna. */
(function () {
  "use strict";
  var G = window.GAME, HK = G.hooks, g = G.g, R0 = G.R0, PL = window.PLATE, $ = function (id) { return document.getElementById(id); };
  var DRAG = [{ n: "Lätt", v: 0.6 }, { n: "Medel", v: 0.78 }, { n: "Hård", v: 0.95 }], TH = 1.3;
  var STYLE = {
    "Det": { run: 0.5, jump: 0, shake: 1.0, toward: 0.4, sulk: 5, speed: 0.8 },                                                      // hur ofta varje art gör vad: regnbågen hoppar, cutthroaten skakar, rödingen och dollyn går på djupet
    "Regnbåge": { run: 3, jump: 3, shake: 2, toward: 1.2, sulk: 0.5, speed: 1.15 },
    "Cutthroat": { run: 2, jump: 1.2, shake: 3.6, toward: 1.2, sulk: 1, speed: 0.95 },
    "Bäckröding": { run: 2, jump: 0.8, shake: 2, toward: 1, sulk: 2.6, speed: 0.9 },
    "Dolly Varden": { run: 2.4, jump: 0.4, shake: 1.6, toward: 0.7, sulk: 3.6, speed: 1.0 },
    "Guldöring": { run: 1.8, jump: 2.6, shake: 2.2, toward: 1.2, sulk: 0.6, speed: 1.2 },               // guldöringen i fjällsjön: liten, snabb och full av hopp
    "Öring": { run: 2.6, jump: 1.2, shake: 2.8, toward: 1, sulk: 2.0, speed: 1.05 },                // brunöringen i Nya Zeeland: tung, envis, går mot botten och skakar
    "Yamame": { run: 2.4, jump: 1.6, shake: 2, toward: 1, sulk: 1, speed: 1.1 },                    // japansk bäcklax: liten, kvick och full av rusningar
    "Harr": { run: 2, jump: 0.8, shake: 2.4, toward: 1.5, sulk: 1.3, speed: 1.0 },                  // harren: mjuk i munnen, vänder mot dig, ryggfenan som ett segel
    "Tucunaré": { run: 3.2, jump: 2.4, shake: 3, toward: 0.8, sulk: 1, speed: 1.3 },                // påfågelabborren: hugger som en hammare och går rakt mot rötterna
    "Taimen": { run: 2.8, jump: 0.3, shake: 2.4, toward: 0.6, sulk: 3.2, speed: 0.95 },             // sibirisk taimen: en jätte som går på djupet och tröttnar sent
    "Bonefish": { run: 4, jump: 0.2, shake: 1.2, toward: 0.8, sulk: 0.4, speed: 1.5 },               // benfisken på flaket: ett skott över sanden, den snabbaste av dem alla
    "Tigerfisk": { run: 2.4, jump: 3, shake: 3.2, toward: 0.9, sulk: 0.8, speed: 1.25 },             // tigerfisken i Zambezi: hopp, huvudskak och tänder
    "Atlantlax": { run: 3.6, jump: 2.2, shake: 1.6, toward: 0.8, sulk: 2.0, speed: 1.3 },
    "Fjällröding": { run: 1.8, jump: 0.5, shake: 1.6, toward: 1.2, sulk: 2.6, speed: 0.95 },        // fjällrödingen: lugn och tung, går på djupet
    "Leopardöring": { run: 3, jump: 2.8, shake: 2.2, toward: 1, sulk: 1.2, speed: 1.2 },             // kamtjatkaregnbågen: hoppar och rusar
    "Mahseer": { run: 3.4, jump: 0.6, shake: 2.6, toward: 0.6, sulk: 2.8, speed: 1.2 },              // mahseer: kraftig, tar lina och gnisslar
    "Rödlax": { run: 3.4, jump: 1.6, shake: 1.4, toward: 1, sulk: 1.6, speed: 1.25 },                // rödlaxen: långa rusningar uppströms
    "Marmorforell": { run: 2.2, jump: 0.8, shake: 2.4, toward: 1.4, sulk: 2.2, speed: 1.0 },         // marmorforellen: klok och envis
    "Havsöring": { run: 3.2, jump: 2, shake: 2, toward: 0.8, sulk: 2.4, speed: 1.2 },
    "Tarpon": { run: 3.6, jump: 3.4, shake: 2.8, toward: 0.7, sulk: 1.2, speed: 1.3 },               // silverkungen: höga hopp, huvudskak och långa rusningar
    "Jättetrevally": { run: 4, jump: 0.2, shake: 2.2, toward: 0.4, sulk: 3, speed: 1.4 },            // trevallyn: ren kraft, rusar mot revet och sulkar djupt
    "Dorado": { run: 2.6, jump: 3.2, shake: 3, toward: 0.9, sulk: 0.9, speed: 1.2 },                 // dorado: flodens tiger, hoppar och skakar
    "Barramundi": { run: 2.4, jump: 2.8, shake: 3.2, toward: 1, sulk: 1.2, speed: 1.15 },            // barramundi: hopp och rasslande gälar
    "Snook": { run: 3, jump: 1.6, shake: 1.8, toward: 1.2, sulk: 1.6, speed: 1.2 },
    "Omul": { run: 1.6, jump: 0.4, shake: 1.2, toward: 1.6, sulk: 1.8, speed: 0.9 },                 // omuln: lätt och kvick, vänder mot dig
    "Silverlax": { run: 3.6, jump: 2.4, shake: 1.6, toward: 0.8, sulk: 1.8, speed: 1.3 },
    "Ferox": { run: 2.4, jump: 0.6, shake: 2.6, toward: 0.8, sulk: 2.8, speed: 1.05 },                // feroxen: tung och gammal, sulkar djupt
    "Rödfisk": { run: 3.4, jump: 0.3, shake: 2, toward: 0.7, sulk: 1.8, speed: 1.2 },                // rödfisken: bulldoggens rusningar
    "Körsbärslax": { run: 3, jump: 2.6, shake: 1.8, toward: 0.9, sulk: 1.2, speed: 1.25 },
    "Huchen": { run: 3.2, jump: 0.8, shake: 2.4, toward: 0.6, sulk: 2.6, speed: 1.15 },
    "Tilapia": { run: 1.8, jump: 0.5, shake: 1.8, toward: 1.4, sulk: 2, speed: 0.95 },
    "Arapaima": { run: 3, jump: 1.6, shake: 2.2, toward: 0.5, sulk: 3.2, speed: 1.0 },               // arapaiman: en jätte som går på djupet och kommer upp för luft
    "Gädda": { run: 2.8, jump: 2, shake: 3, toward: 0.9, sulk: 1.2, speed: 1.15 },
    "Kanadaröding": { run: 1.8, jump: 0.3, shake: 1.6, toward: 1.2, sulk: 3, speed: 0.9 },           // kanadarödingen: går på djupet och tröttnar sent
    "Alligatorgädda": { run: 2.2, jump: 0.4, shake: 3, toward: 0.7, sulk: 2.6, speed: 1.0 },         // alligatorgäddan: ett levande fossil, huvudskak och tyngd
    "Nilabborre": { run: 3, jump: 0.5, shake: 2.2, toward: 0.6, sulk: 3, speed: 1.1 },
    "Makrill": { run: 3.6, jump: 1, shake: 1.2, toward: 1, sulk: 0.4, speed: 1.4 },                  // makrillen: snabb och liten, ger aldrig upp
    "Ormhuvud": { run: 2.6, jump: 1.8, shake: 3, toward: 0.8, sulk: 1.4, speed: 1.15 },
    "Havsabborre": { run: 3.2, jump: 1.4, shake: 2, toward: 1, sulk: 1.4, speed: 1.2 },
    "Powan": { run: 1.4, jump: 0.5, shake: 1.2, toward: 1.6, sulk: 1.2, speed: 0.85 },               // powanen: lugn sik som vänder mot dig
    "Ayu": { run: 2.8, jump: 1.2, shake: 1, toward: 1.2, sulk: 0.5, speed: 1.3 },                    // ayun: liten och snabb, hoppar
    "Bonito": { run: 3.8, jump: 1.2, shake: 1.2, toward: 0.6, sulk: 0.6, speed: 1.45 },              // bonito: pilsnabb
    "Sej": { run: 3, jump: 0.6, shake: 1.6, toward: 0.9, sulk: 2.4, speed: 1.1 },
    "Karp": { run: 3.2, jump: 0.3, shake: 2.4, toward: 0.7, sulk: 2.2, speed: 1.1 },                 // karpen: tung och envis
    "Kahawai": { run: 3.4, jump: 2.6, shake: 1.6, toward: 0.8, sulk: 0.8, speed: 1.3 },              // kahawain: kampens fisk, hoppar
    "Mal": { run: 2.2, jump: 0, shake: 2.6, toward: 0.5, sulk: 2.8, speed: 0.9 },                  // malen: tung bottenfisk som sulkar
    "Corvina": { run: 3, jump: 0.4, shake: 1.4, toward: 0.9, sulk: 1.8, speed: 1.1 },
    "Pejerrey": { run: 2.8, jump: 1.4, shake: 1, toward: 1.2, sulk: 0.6, speed: 1.3 },               // pejerreyn: smal silverfisk som hoppar
    "Karimeen": { run: 2, jump: 0.4, shake: 2, toward: 1.2, sulk: 1.8, speed: 1 },
    "Torsk": { run: 2.4, jump: 0, shake: 1.6, toward: 1.2, sulk: 2.4, speed: 0.95 },                 // torsken: dras tungt rakt upp
    "Surubí": { run: 3.4, jump: 0.6, shake: 2.2, toward: 0.6, sulk: 2.2, speed: 1.15 },
    "Snöforell": { run: 2.6, jump: 0.8, shake: 1.2, toward: 1, sulk: 1, speed: 1.1 },
    "Awa": { run: 3.6, jump: 1.8, shake: 1, toward: 0.7, sulk: 0.5, speed: 1.35 },                 // awan: spänstig mjölkfisk som rusar och hoppar
    "Gräskarp": { run: 2.4, jump: 0.6, shake: 1.8, toward: 0.9, sulk: 2, speed: 1 },
    "Skyttefisk": { run: 2.2, jump: 1.6, shake: 1, toward: 1.2, sulk: 0.4, speed: 1.3 },            // skyttefisken: liten, kvick, hoppar
    "Malawicikliden": { run: 1.8, jump: 0.5, shake: 1.8, toward: 1.2, sulk: 1.4, speed: 1 },
    "Kungslax": { run: 3.4, jump: 2.4, shake: 1.8, toward: 0.7, sulk: 1, speed: 1.25 },             // kungslaxen: kraftig, hoppar högt
    "Ål": { run: 2.2, jump: 0, shake: 3.2, toward: 0.6, sulk: 2.4, speed: 1 },                    // ålen: slingrar, skakar och sulkar, och försöker nå botten
    "Sutare": { run: 1.6, jump: 0.3, shake: 1.4, toward: 1.4, sulk: 1.8, speed: 0.85 }              // tigerfisken i Zambezi: hopp, huvudskak och tänder
  };
  var MOVE = {
    run: { tell: 0.5, len: [1.0, 1.8], pull: 1.0, word: "DEN RUSAR!", tip: "Släpp rullen och låt den ta lina", col: "#f1c78a" },
    jump: { tell: 0.8, len: [1.0, 1.0], pull: 0.25, word: "DEN KOMMER UPP!", tip: "Buga när den hoppar: tryck", col: "#ffe3a0" },
    shake: { tell: 0.35, len: [0.8, 1.4], pull: 0.6, word: "HUVUDSKAK", tip: "Håll jämnt, rulla inte", col: "#f1c78a" },
    toward: { tell: 0.35, len: [1.0, 1.6], pull: 0.06, word: "DEN VÄNDER MOT DIG!", tip: "Rulla fort", col: "#bfe3d6" },
    sulk: { tell: 0.5, len: [2.2, 3.4], pull: 0.72, word: "DEN GÅR PÅ DJUPET", tip: "Pumpa: lyft staven, rulla på vägen ner", col: "#bfe3d6" },
    hold: { tell: 0, len: [0.8, 1.6], pull: 0.42 }
  };
  var SPLEN = { "Det": [60, 30], "Yamame": [14, 9], "Harr": [22, 14], "Tucunaré": [30, 22], "Taimen": [30, 38], "Bonefish": [28, 10], "Tigerfisk": [28, 18], "Atlantlax": [30, 28], "Fjällröding": [24, 18], "Leopardöring": [28, 18], "Mahseer": [32, 26], "Rödlax": [30, 20], "Marmorforell": [30, 24], "Havsöring": [34, 28], "Tarpon": [40, 60], "Jättetrevally": [40, 45], "Dorado": [30, 30], "Barramundi": [35, 35], "Snook": [25, 28], "Omul": [24, 10], "Silverlax": [32, 22], "Ferox": [38, 34], "Rödfisk": [32, 30], "Körsbärslax": [28, 22], "Huchen": [45, 45], "Tilapia": [22, 16], "Arapaima": [60, 70], "Gädda": [36, 36], "Kanadaröding": [38, 40], "Alligatorgädda": [60, 60], "Nilabborre": [55, 60], "Makrill": [22, 14], "Ormhuvud": [38, 38], "Havsabborre": [36, 30], "Powan": [24, 12], "Ayu": [16, 8], "Bonito": [40, 25], "Sej": [35, 30], "Karp": [40, 35], "Kahawai": [30, 25], "Sutare": [30, 20], "Mal": [60, 90], "Corvina": [32, 40], "Pejerrey": [20, 22], "Karimeen": [20, 20], "Torsk": [45, 60], "Surubí": [55, 80], "Snöforell": [25, 25], "Awa": [45, 50], "Gräskarp": [50, 70], "Skyttefisk": [10, 12], "Malawicikliden": [10, 14], "Kungslax": [50, 60], "Ål": [45, 50] };   // längd i cm = bas + storlek × faktor (standard 26 + 16)
  var JUMPIMG = { "Regnbåge": "fx_jump_rb", "Cutthroat": "fx_jump_ct", "Bäckröding": "fx_jump_bk", "Dolly Varden": "fx_jump_big", "Öring": "fx_jump_big", "Guldöring": "fx_jump_rb", "Yamame": "fx_jump_ct", "Harr": "fx_jump_bk", "Tucunaré": "fx_jump_rb", "Taimen": "fx_jump_big", "Bonefish": "fx_jump_rb", "Tigerfisk": "fx_jump_rb", "Atlantlax": "fx_jump_big", "Fjällröding": "fx_jump_bk", "Leopardöring": "fx_jump_rb", "Mahseer": "fx_jump_big", "Rödlax": "fx_jump_rb", "Marmorforell": "fx_jump_ct", "Havsöring": "fx_jump_big", "Tarpon": "fx_jump_big", "Jättetrevally": "fx_jump_big", "Dorado": "fx_jump_rb", "Barramundi": "fx_jump_big", "Snook": "fx_jump_ct", "Omul": "fx_jump_bk", "Silverlax": "fx_jump_rb", "Ferox": "fx_jump_big", "Rödfisk": "fx_jump_ct", "Körsbärslax": "fx_jump_rb", "Huchen": "fx_jump_big", "Tilapia": "fx_jump_bk", "Arapaima": "fx_jump_big", "Gädda": "fx_jump_ct", "Kanadaröding": "fx_jump_bk", "Alligatorgädda": "fx_jump_big", "Nilabborre": "fx_jump_big", "Makrill": "fx_jump_rb", "Ormhuvud": "fx_jump_ct", "Havsabborre": "fx_jump_rb", "Powan": "fx_jump_bk", "Ayu": "fx_jump_ct", "Bonito": "fx_jump_rb", "Sej": "fx_jump_ct", "Karp": "fx_jump_bk", "Kahawai": "fx_jump_rb", "Sutare": "fx_jump_bk", "Mal": "fx_jump_bk", "Corvina": "fx_jump_ct", "Pejerrey": "fx_jump_rb", "Karimeen": "fx_jump_bk", "Torsk": "fx_jump_ct", "Surubí": "fx_jump_bk", "Snöforell": "fx_jump_rb", "Awa": "fx_jump_rb", "Gräskarp": "fx_jump_bk", "Skyttefisk": "fx_jump_ct", "Malawicikliden": "fx_jump_bk", "Kungslax": "fx_jump_rb", "Ål": "fx_jump_bk" };
  var F = null, H = null, CAM = null, PARTS = [], visitFights = 0;
  var S = function () { return G.st(); };
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function C() { return window.CINE; }
  function pop(text, col, at) { var st = S(); st.pops = st.pops || []; st.pops.push({ text: text, x: at ? at.x : null, y: at ? at.y : null, t0: G.now(), col: col || "#f0dca6" }); }
  function snd(fn, a) { if (window.SOUND && window.SOUND[fn]) window.SOUND[fn](a); }

  /* ---------- knappar: broms, krafttag, foto ---------- */
  function chips() {
    var box = $("flies"); box.textContent = ""; if (!F) return;
    DRAG.forEach(function (d, i) {
      var b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.textContent = "Broms: " + d.n; b.setAttribute("aria-pressed", String(i === F.drag));
      b.addEventListener("click", function () { if (F && S().phase === "fight") { F.drag = i; chips(); } });
      box.appendChild(b);
    });
    if (F.power) { var p = document.createElement("button"); p.className = "chip power"; p.type = "button"; p.textContent = "KRAFTTAG!"; p.addEventListener("click", function () { if (F && F.power) powerPull(); }); box.appendChild(p); }
  }
  function photoChip() {
    var box = $("flies"); box.textContent = "";
    var b = document.createElement("button"); b.className = "chip"; b.type = "button"; b.textContent = "Foto: " + (H.photo ? "på" : "av"); b.setAttribute("aria-pressed", String(H.photo));
    b.addEventListener("click", function () { if (H && !H.photoDone) { H.photo = !H.photo; photoChip(); } });
    box.appendChild(b);
  }
  HK.label = function (ph, b) {
    if (ph === "fight") { b.className = "cast" + (F.reeling ? " live" : "") + (F.mv.k === "run" && F.mv.go ? " warn" : ""); b.textContent = F.ready ? "Håva!" : F.mv.k === "run" && F.mv.go ? "Släpp!" : F.mv.k === "toward" && F.mv.go ? "Rulla!" : "Rulla"; b.style.fontSize = ""; return true; }
    if (ph === "net") { b.className = "cast"; b.textContent = "…"; b.style.fontSize = ""; return true; }
    if (ph === "handling") { b.className = "cast" + (H.holding ? " live" : ""); b.textContent = H.step === 0 ? "Blöt handen" : H.step === 1 ? "Ta ur kroken" : "Vagga fisken"; b.style.fontSize = "14px"; return true; }
    return false;
  };
  HK.pointer = function (e, kind) {                                  // fingret över bilden: upp/ner är staven, åt sidan är sidtryck
    var ph = S().phase;
    if (ph !== "fight") return ph === "net" || ph === "handling";
    if (kind === "down" && F.jumpAir && !F.jumpAir.done) { bowTap(); return true; }
    if (kind === "up") return true;
    if (e.pointerType && e.pointerType !== "mouse") return true;
    F.aT = 1 - clamp((e.clientY - 0.22 * innerHeight) / (0.55 * innerHeight), 0, 1);
    F.sT = clamp((e.clientX - innerWidth / 2) / (innerWidth * 0.34), -1, 1);
    return true;
  };
  HK.btnDown = function (e) {
    var ph = S().phase;
    if (ph === "fight") { if (F.jumpAir && !F.jumpAir.done) { bowTap(); return true; } F.origin = { x: e.clientX, y: e.clientY, a: F.aT, s: F.sT }; if (!F.ready) { F.reeling = true; G.setBtn(); } return true; }
    if (ph === "handling") { H.holding = H.step >= 1; G.setBtn(); return true; }
    return ph === "net";
  };
  HK.btnUp = function () {
    var ph = S().phase;
    if (ph === "fight") { F.reeling = false; F.origin = null; if (F.ready) net(); else G.setBtn(); return true; }
    if (ph === "handling") {
      if (H.step === 0) { H.wet = true; H.step = 1; G.say("<b>Handen är blöt.</b> Håll Ta ur kroken. Fisken ligger kvar i håven i vattnet."); }
      H.holding = false; G.setBtn(); return true;
    }
    return ph === "net";
  };
  G.btn.addEventListener("pointermove", function (e) {
    if (S().phase === "fight" && F && F.origin) { var o = F.origin; F.aT = clamp(o.a + (o.y - e.clientY) / 130, 0, 1); F.sT = clamp(o.s + (e.clientX - o.x) / 90, -1, 1); }
  });
  var PAD = null;
  function padMake() {                                               // bara Broms-knappen: staven styrs med fingret som håller Rulla (dra upp och ner för höjden, åt sidan för sidtryck), ingen styrspak
    padKill(); var brake = document.createElement("button");
    brake.className = "brake"; brake.type = "button"; brake.textContent = "Broms"; document.body.appendChild(brake);
    function palm(on) { if (F) F.palm = on; brake.classList.toggle("on", on); }
    brake.addEventListener("pointerdown", function (e) { e.preventDefault(); e.stopPropagation(); try { brake.setPointerCapture(e.pointerId); } catch (x) {} palm(true); });
    brake.addEventListener("pointerup", function () { palm(false); }); brake.addEventListener("pointercancel", function () { palm(false); });
    PAD = { brake: brake };
  }
  function padKill() { if (!PAD) return; PAD.brake.remove(); PAD = null; }
  window.addEventListener("keydown", function (e) {
    if (!F || S().phase !== "fight" || (window.CINE && window.CINE.busy())) return; var k = e.key;
    if (k === " " || k === "Enter") { e.preventDefault(); if (F.jumpAir && !F.jumpAir.done) { bowTap(); return; } if (F.ready) { net(); return; } if (!F.reeling) { F.reeling = true; G.setBtn(); } }
    else if (k === "b" || k === "B") { F.palm = true; if (PAD) PAD.brake.classList.add("on"); }
    else if (k === "ArrowUp") { e.preventDefault(); F.aT = clamp(F.aT + 0.12, 0, 1); } else if (k === "ArrowDown") { e.preventDefault(); F.aT = clamp(F.aT - 0.12, 0, 1); }
    else if (k === "ArrowLeft") { e.preventDefault(); F.sT = clamp(F.sT - 0.25, -1, 1); } else if (k === "ArrowRight") { e.preventDefault(); F.sT = clamp(F.sT + 0.25, -1, 1); }
  });
  window.addEventListener("keyup", function (e) {
    if (!F) return; if (e.key === " " || e.key === "Enter") { F.reeling = false; G.setBtn(); } else if (e.key === "b" || e.key === "B") { F.palm = false; if (PAD) PAD.brake.classList.remove("on"); }
  });
  HK.stance = function (spot) {                                       // bilderna till filminslagen laddas i förväg, så att de kan visas direkt
    visitFights = 0; cardKill(); REL = null; var c = C(); if (!c || !c.prefetch) return;
    var sp = [spot && spot.species || "Regnbåge"].concat(((spot && spot.mix) || []).map(function (m) { return m[0] || m.species || m; })).filter(function (x) { return typeof x === "string"; });
    var names = ["fx_strike", "fx_net"]; sp.forEach(function (x) { var j = JUMPIMG[x]; if (j && names.indexOf(j) < 0) names.push(j); }); if (spot && spot.legend) names.push("fx_jump_grey"); if (spot && spot.bigLake) names.push("fx_jump_big");
    names.push("fx_deep", "fx_run"); c.prefetch(names.slice(0, 7)); if (c.keepVid) { c.keepVid("v_strike"); c.keepVid("v_net"); c.keepVid("v_run"); if (names.indexOf("fx_jump_rb") >= 0) c.keepVid("v_jump"); }
  };

  /* ---------- kampen ---------- */
  HK.startFight = function () {
    var st = S(), t = G.now(), rf = st.rise && G.fish && G.fish()[st.rise.fish], size = rf && rf.size ? rf.size * (0.94 + Math.random() * 0.12) : rnd(0.7, 1.4);   // fisken du såg vaka är den som sitter
    var d0 = Math.hypot(st.land.x - R0.x, st.land.y - R0.y);
    var species = rf && rf.species ? rf.species : (function () { var cs = window.WORLD && window.WORLD.current && window.WORLD.current(); if (cs && cs.spot && cs.spot.species) return Math.random() < 0.85 ? cs.spot.species : "Regnbåge"; return Math.random() < 0.65 ? "Regnbåge" : "Cutthroat"; })();
    F = { clk: 0, ts: 1, t0: t, size: size, S: (0.75 + 0.45 * Math.min(1.7, (size - 0.7) / 0.7)) * ((G.mod && G.mod.fightS) || 1) / ((G.mod && G.mod.gearFight) || 1), cm: Math.round((SPLEN[species] || [26, 16])[0] + size * (SPLEN[species] || [26, 16])[1]), species: species,
      stam: 1, d: d0, lat: st.land.x - R0.x, a: 0.5, aT: 0.5, s: 0, sT: 0, drag: 1, reeling: false, tau: 0.3, mv: { k: "hold", go: true, end: rnd(1.6, 2.6) }, own: 0, hd: Math.PI / 2,
      hi: 0, slack: 0, snag: 0, edge: -99, logNear: 0, logWarned: false, spike: 0, grip: 0, power: false, punch: 0, lastJump: -99, lastInsert: -99, bows: 0, good: 0, pumpUp: false, ready: false, paying: false, origin: null, fx: 0, fy: 0, px: 0, py: 0, spd: 0,
      banner: null, jumpAir: null, pause: false, spool: 0, lastEarly: -99, boss: false, seen: {} };
    F.fx = R0.x + F.lat; F.fy = R0.y + Math.sqrt(Math.max(0.01, F.d * F.d - F.lat * F.lat)); F.px = F.fx; F.py = F.fy;
    var csL = window.WORLD && window.WORLD.current && window.WORLD.current(), Jl = window.JOURNAL;
    if (Jl && csL && csL.spot && csL.spot.legend && Jl.flag("fly_rain") && !Jl.flag("caught_grey")) { F.size = 1.9; F.S *= 1.35; F.cm = 81; F.species = "Gamla Grå (regnbåge)"; F.boss = true; }   // första fisken i höljan med Regnflugan
    else if (Jl && Jl.legend() && Math.random() < 0.2) { F.size = 1.9; F.S *= 1.35; F.cm = 78; F.species = "Gamla Grå (regnbåge)"; F.boss = true; }
    F.style = STYLE[F.boss ? "Regnbåge" : F.species] || STYLE["Regnbåge"]; F.big = F.size > 1.35 || F.boss; if (st.rise && st.rise.q === 2) F.grip = 0.4;   // ett perfekt mothugg: kroken sitter hårt och du har redan grepp om fisken
    var V = PL.view; CAM = { V0: PL.homeView || { s: V.s, tx: V.tx, ty: V.ty }, u: 960, v: 700, z: 1, home: 0 }; PL.homeView = null;
    document.body.classList.add("fightcine"); chips(); padMake(); G.setBtn(); G.metrics.fights = (G.metrics.fights || 0) + 1; visitFights++;
    snd("score", F.boss ? "grey" : "fight");
    G.say("<b>Fisken sitter!</b> Håll Rulla och dra med samma finger: uppåt lyfter staven, nedåt sänker den, åt sidan ger sidtryck (dra åt motsatt håll mot fisken). Broms bromsar linan när fisken rusar. Håll nålen i det gröna.");
    var c = C(), big = F.big;
    if (c && c.ready && c.ready("fx_strike") && (visitFights === 1 || big || Math.random() < 0.3)) {        // hugget i slowmotion
      F.pause = true;
      c.insert({ img: "fx_strike", vid: c.vidReady && c.vidReady("v_strike") ? "v_strike" : null, dur: 1.5, a: [0.5, 0.5, 1.0, 0, 0.006, 0], b: [0.5, 0.48, 1.14, 0, -0.004, 0.16], rain: 0.5, lens: 0.45, fog: 0.25, water: [0, 0.5, 1, 1], focus: 0.6,
        title: { h: big ? "Stor fisk!" : "Fisken sitter!", p: F.boss ? "Gamla Grå" : "", at: 0.2, len: 1.1 } }, { speed: 0.85 }).then(function () { if (F) { F.pause = false; F.punch = 1; } });
    }
  };
  function lose(msg) {
    var st = S(); st.phase = "ready"; st.land = null; st.rise = null; F = null; if (st.streak > 1) msg += " Fångstsviten på " + st.streak + " bröts."; st.streak = 0;
    camHomeTween(); padKill(); snd("fight", null); snd("scoreOff", 1.5); document.body.classList.remove("fightcine");
    G.drawFlies(); G.setBtn(); G.say(msg + " Kasta igen."); G.vibrate([40, 30, 40]);
  }
  function banner(k, text, tip, col) { F.banner = { k: k, text: text, tip: tip || "", col: col || "#f1c78a", t0: F.clk }; }
  function nextMove() {
    var w = F.style, c = F.clk, k = "hold", cand;
    if (F.boss) {                                                     // Gamla Grå i tre akter: mot stocken, hopp på hopp, sedan djupet
      cand = F.stam > 0.66 ? { run: 4, shake: 1, hold: 1.2 } : F.stam > 0.33 ? { jump: c - F.lastJump > 3.5 ? 4 : 0, run: 1.5, shake: 1, hold: 1 } : { sulk: 4, toward: 1, hold: 1 };
    } else cand = { run: w.run * (0.5 + F.stam), jump: F.stam > 0.35 && c - F.lastJump > 5 ? w.jump : 0, shake: w.shake, toward: F.d > 6 ? w.toward : 0, sulk: F.stam < 0.85 ? w.sulk : 0, hold: 2.2 };
    if (F.mv.k !== "hold") { k = "hold"; }                            // mellan utbrotten: en stund där fisken bara drar
    else { var tot = 0, r; Object.keys(cand).forEach(function (n) { tot += cand[n]; }); r = Math.random() * tot; Object.keys(cand).some(function (n) { r -= cand[n]; if (r < 0) { k = n; return true; } return false; }); }
    var M = MOVE[k], len = rnd(M.len[0], M.len[1]) * (k === "run" ? 0.55 + 0.45 * F.stam : 1);
    var hasLog = G.snags && G.snags().length, toLog = k === "run" && hasLog && Math.random() < (F.big || F.boss ? 0.6 : 0.35) ? logSide() : 0;   // en krokad fisk söker skydd: rusar mot stocken om det finns en
    F.mv = { k: k, go: !M.tell, tellEnd: c + M.tell, end: c + M.tell + len, dir: k === "run" ? (toLog || (F.boss && F.stam > 0.66 ? snagSide() : Math.random() < 0.5 ? -1 : 1)) : 0, reeled: 0, reelT: 0 };
    if (M.tell) { banner(k, M.word, M.tip, M.col); G.vibrate(k === "jump" ? [15, 30, 15] : 12); if (k === "jump") snd("fx", "drops"); }
  }
  function logSide() { for (var i = 2; i < 16; i += 2) for (var dy = -3; dy <= 3; dy += 3) { if (G.logAt(F.fx - i, F.fy + dy)) return -1; if (G.logAt(F.fx + i, F.fy + dy)) return 1; } return 0; }
  function snagSide() { for (var i = 2; i < 12; i += 2) { if (G.snagAt(F.fx - i, F.fy)) return -1; if (G.snagAt(F.fx + i, F.fy)) return 1; } return Math.random() < 0.5 ? -1 : 1; }
  function moveGo() {                                                // varningen är över: fisken gör det den varnade för
    var m = F.mv, c = C(); m.go = true; G.setBtn();
    var ins = m.k === "run" && F.big ? "fx_run" : m.k === "sulk" ? "fx_deep" : null;                 // första rusningen hos en stor fisk och första gången den går på djupet: ett kort filminslag
    if (ins && !F.seen[ins] && c && c.ready && c.ready(ins)) { F.seen[ins] = 1; F.pause = true;
      c.insert(ins === "fx_run" ? { img: ins, vid: c.vidReady && c.vidReady("v_run") ? "v_run" : null, dur: 1.5, a: [0.4, 0.5, 1.0, -0.016, 0, 0], b: [0.6, 0.5, 1.08, 0.016, 0, 0.06], rain: 0.6, lens: 0.35, fog: 0.3, water: [0, 0.45, 1, 1], title: { h: "Den rusar!", p: "släpp rullen", at: 0.15, len: 1.2 } }
        : { img: ins, dur: 1.7, a: [0.5, 0.45, 1.0, 0, 0.01, 0], b: [0.5, 0.55, 1.12, 0, -0.01, 0.14], rain: 0, fog: 0.5, bugs: 0.4, title: { h: "På djupet", p: "pumpa upp den", at: 0.2, len: 1.3 } },
        { speed: 0.85, pin: { k: "cut" } }).then(function () { if (F) F.pause = false; }); }
    if (m.k === "run") { G.vibrate([25, 20, 40]); snd("fx", "splash"); burst(F.fx, F.fy, 10, 1.2); }
    if (m.k === "jump") { F.banner = null; startJump(); }
    if (m.k === "shake") G.vibrate([10, 30, 10, 30, 10]);
  }
  function moveEnd() {                                               // belöning för rätt svar på utbrottet
    var m = F.mv, ok = false;
    if (m.k === "run") { ok = m.reeled < 0.25; if (ok) praise("Bra! Du lät den rusa"); else pop("Du rullade mot rusningen", "#e3b0a0"); }
    else if (m.k === "shake") { ok = m.reeled < 0.3; if (ok) praise("Du höll emot jämnt"); }
    else if (m.k === "toward") { ok = m.reelT > 0.6 * (m.end - m.tellEnd); if (ok) praise("Du höll linan sträckt"); else pop("Slak lina!", "#e3b0a0"); }
    if (!ok && (m.k === "run" || m.k === "toward")) F.grip = Math.max(0, F.grip - 0.2);
    F.banner = null; nextMove();
  }
  function praise(txt) { F.grip = Math.min(1, F.grip + 0.25); F.good++; pop(txt, "#bfe3d6", { x: F.fx, y: F.fy }); }

  /* hoppet: filminslag i slowmotion med ett tryck för att buga, eller hoppet ritat i bilden med slowmotion */
  function startJump() {
    F.lastJump = F.clk; var c = C(), img = F.boss ? "fx_jump_grey" : F.big && c && c.ready && c.ready("fx_jump_big") ? "fx_jump_big" : JUMPIMG[F.species] || "fx_jump_rb";
    var film = c && c.ready && c.ready(img) && (F.clk - F.lastInsert > 9 || F.boss);
    G.vibrate([30, 20, 60]); snd("fx", "splash"); burst(F.fx, F.fy, 26, 2.2);
    if (film) {
      F.pause = true; F.lastInsert = F.clk; var res = null;
      c.insert({ img: img, vid: img === "fx_jump_rb" && c.vidReady && c.vidReady("v_jump") ? "v_jump" : null, dur: 2.0, a: [0.5, 0.52, 1.0, 0.012, 0.01, 0], b: [0.5, 0.46, 1.16, -0.01, -0.012, 0.2], rain: 0.55, lens: 0.5, fog: 0.2, focus: 0.62, shake: 1.2 },
        { speed: 0.62, pin: { k: "white", len: 0.3 }, qte: { text: "BUGA!", from: 0.55, to: 1.45 }, onTap: function (ok) { res = ok; } }).then(function (v) {
        if (!F) return; F.pause = false; if (v === null) { F.jumpAir = { t0: F.clk, dur: 0.9, done: false, ok: null, h: 0.55 + 0.35 * Math.min(1.5, F.S) }; return; } jumpResult(res === true); });
    } else { F.jumpAir = { t0: F.clk, dur: 0.9, done: false, ok: null, h: 0.55 + 0.35 * Math.min(1.5, F.S) }; F.ts = 0.42; }
  }
  function bowTap() { var J = F.jumpAir; if (!J || J.done) return; var k = (F.clk - J.t0) / J.dur; J.ok = k > 0.2 && k < 0.92; J.done = true; }
  function jumpResult(ok) {
    burst(F.fx, F.fy, 30, 2.6); snd("thud"); G.ring(F.fx, F.fy, 0.9, 1.6, 1); G.ring(F.fx, F.fy, 1.6, 2.4, 0.7); F.punch = 1;
    if (ok) { F.bows++; F.stam = Math.max(0, F.stam - 0.06); praise("BUGADE! Perfekt"); }
    else if (Math.random() < (F.a > 0.55 ? 0.55 : 0.35) * (F.boss ? 0.6 : 1)) { lose("Fisken hoppade och du bugade inte: kroken släppte i luften."); return; }
    else { F.spike = 0.55; F.grip = Math.max(0, F.grip - 0.3); pop("TUNGT RYCK", "#e3b0a0", { x: F.fx, y: F.fy }); }
    F.mv.end = Math.min(F.mv.end, F.clk + 0.05);
  }
  function powerPull() {                                              // krafttaget: ett långt, lågt drag med stavens ryggrad
    F.power = false; F.grip = 0; F.stam = Math.max(0, F.stam - 0.22 / Math.max(1, F.S * 0.85) / (F.boss ? 1.3 : 1)); F.d = Math.max(1, F.d - 2.2); F.spike = 0.26; F.punch = 1.4;
    G.vibrate([50, 30, 80]); snd("fx", "boom"); pop("KRAFTTAG!", "#ffd98a", { x: F.fx, y: F.fy }); burst(F.fx, F.fy, 14, 1.4); chips();
  }
  function fightStep(t, dt) {
    F.ts += ((F.jumpAir && !F.jumpAir.end ? 0.42 : 1) - F.ts) * Math.min(1, dt * 6);
    camStep(dt);
    if (F.pause) return;
    var fdt = dt * F.ts; F.clk += fdt; var c = F.clk, m = F.mv;
    F.a += (F.aT - F.a) * Math.min(1, dt * 8); F.s += (F.sT - F.s) * Math.min(1, dt * 8); F.punch *= Math.exp(-dt * 3);
    if (F.jumpAir) { var J = F.jumpAir, kj = (c - J.t0) / J.dur; if (kj >= 1 && !J.end) { J.end = true; F.jumpAir = null; jumpResult(J.ok === true); if (!F) return; } }
    if (!m.go && c >= m.tellEnd) moveGo();
    if (m.go && c >= m.end && !F.jumpAir) moveEnd();
    m = F.mv; var M = MOVE[m.k], live = m.go;
    if (F.reeling && live) { m.reeled += fdt; if (m.k === "toward") m.reelT += fdt; }
    // fiskens drag i det här ögonblicket
    var pull = !live ? 0.32 + 0.4 * (M.pull || 0.4) : m.k === "run" ? 1.0 + 0.12 * Math.sin(c * 9) : m.k === "shake" ? 0.55 + 0.42 * Math.abs(Math.sin(c * 13)) : m.k === "jump" ? 0.2 : M.pull;
    var Pf = F.S * pull * (0.3 + 0.7 * F.stam);
    var damp = 0.12 + 0.38 * F.a; if (F.a > 0.88) damp -= (F.a - 0.88) * 3.5;    // en stav som hålls för högt har ingen böj kvar att ge
    var snag = G.logAt && G.logAt(F.fx, F.fy) ? "log" : G.shoreNear ? (F.d > 6.5 && !F.ready && G.shoreNear(F.fx, F.fy) ? "land" : false) : G.snagAt(F.fx, F.fy);   // stenarna: när fisken drar ut mot en strand eller en sten, inte när du tar in den framför dig
    if (!snag && G.logAt) for (var lk = 0.3; lk < 0.95; lk += 0.15) if (G.logAt(R0.x + (F.fx - R0.x) * lk, R0.y + (F.fy - R0.y) * lk)) { snag = "log"; break; }   // fisken har gått in bakom stocken: linan ligger över den och skaver
    var pre = Pf * (1 - damp) + (F.reeling ? 0.18 : 0) + (snag ? 0.16 : 0) + F.spike + (F.reeling && live && m.k === "run" ? 0.34 : 0) + (F.reeling && live && m.k === "shake" ? 0.22 * Math.abs(Math.sin(c * 13)) : 0);
    if (live && m.k === "toward") pre = F.reeling ? 0.32 + Pf * 0.6 : Pf * 0.3;
    F.spike *= Math.exp(-dt * 6);
    var D = DRAG[F.drag].v + (F.palm ? 0.16 : 0), tau;
    if (pre > D) { F.d += (0.5 + 3.2 * (pre - D) + (live && m.k === "run" ? 1.1 : 0)) * fdt; tau = D + 0.03 * Math.sin(t * 20); F.paying = true; }
    else { tau = pre; F.paying = false; if (F.reeling) F.d -= (2.7 * (1 - 0.55 * Math.min(1, Pf / D)) + (live && m.k === "toward" ? 1.1 : 0)) * fdt; }
    if (live && m.k === "toward") F.d -= 2.0 * F.style.speed * fdt;
    F.tau = tau;
    // i sidled: fiskens egen riktning, och ditt sidtryck som styr den
    var own = live && m.k === "run" ? m.dir * (1.6 + 1.3 * F.S) * (0.4 + 0.6 * F.stam) * F.style.speed : 0.5 * Math.sin(c * 0.9 + F.t0); F.own = own;
    var vx = own + F.s * 2.4 * (1 - 0.5 * F.a) * (0.35 + Math.min(1, tau));
    F.lat += vx * fdt; F.d = clamp(F.d, 0.8, 40); var lim = Math.min(14, F.d - 0.3); F.lat = clamp(F.lat, -lim, lim);
    // fisken stannar i vattnet: går nästa läge upp på land, en sten eller ut ur bilden prövas bara sidled eller bara avstånd, annars står den kvar.
    // Står den mot strandkanten närmast dig medan du rullar (bilden visar strand ända fram), räknas den som inne vid håven (F.edge).
    var inW = function (lt, dd) { return !G.inWater || G.inWater(R0.x + lt, R0.y + Math.sqrt(Math.max(0.01, dd * dd - lt * lt))); };
    var lat0 = F.fx - R0.x, d0 = Math.max(0.8, Math.hypot(F.fx - R0.x, F.fy - R0.y)), wasIn = !G.inWater || G.inWater(F.fx, F.fy);
    if (!inW(F.lat, F.d) && (wasIn || (G.nearWater && !G.nearWater(R0.x + F.lat, R0.y + Math.sqrt(Math.max(0.01, F.d * F.d - F.lat * F.lat)))))) {
      if (inW(lat0, F.d)) F.lat = lat0; else if (inW(F.lat, d0)) { if (F.d < d0) F.edge = F.clk; F.d = d0; } else { if (F.d < d0) F.edge = F.clk; F.lat = lat0; F.d = d0; }
    }
    var nx = R0.x + F.lat, ny = R0.y + Math.sqrt(Math.max(0.01, F.d * F.d - F.lat * F.lat));
    F.px = F.fx; F.py = F.fy; F.fx = nx; F.fy = ny;
    var mvx = F.fx - F.px, mvy = F.fy - F.py, sp = Math.hypot(mvx, mvy) / Math.max(1e-4, fdt); F.spd += (sp - F.spd) * Math.min(1, dt * 5);
    if (sp * fdt > 0.002) { var hd = Math.atan2(mvy, mvx), dh = Math.atan2(Math.sin(hd - F.hd), Math.cos(hd - F.hd)); F.hd += dh * Math.min(1, dt * 4); }
    // motdrag: sidtryck åt motsatt håll mot fisken tröttar den mest
    F.opp = Math.abs(F.s) > 0.35 && Math.abs(own) > 0.3 && Math.sign(F.s) === -Math.sign(own);
    var zone = clamp((tau - 0.25) / 0.3, 0, 1) * (tau <= 1 ? 1 : 0);
    F.stam = clamp(F.stam - 0.055 * zone * (1.2 / Math.max(0.75, F.S)) * (1.25 - 0.55 * F.a) * (F.opp ? 1.7 : 1) * (live && m.k === "sulk" ? 0.15 : 1) / (F.boss ? 1.3 : 1) * fdt + (tau < 0.2 ? 0.012 * fdt : 0), 0, 1);
    // greppet: håll nålen i det gröna så växer det, och fullt grepp ger ett krafttag
    var sweet = tau >= 0.45 && tau <= 0.88 && !F.paying;
    F.grip = clamp(F.grip + (sweet ? 0.13 + (F.opp ? 0.05 : 0) : tau > 0.95 || tau < 0.2 ? -0.12 : 0) * fdt, 0, 1);
    if (F.grip >= 1 && !F.power) { F.power = true; chips(); pop("Fullt grepp: KRAFTTAG!", "#ffd98a"); G.vibrate(20); }
    // pumpning när fisken står på djupet
    if (live && m.k === "sulk") { if (F.a > 0.72) F.pumpUp = true; if (F.pumpUp && F.reeling && F.a < 0.42) { F.pumpUp = false; F.d = Math.max(1, F.d - 1.6); F.stam = Math.max(0, F.stam - 0.06); F.grip = Math.min(1, F.grip + 0.2); pop("Pump!", "#bfe3d6", { x: F.fx, y: F.fy }); G.vibrate(12); } }
    // det som kan gå fel
    F.hi = tau > 1 ? F.hi + fdt : Math.max(0, F.hi - fdt * 0.5);
    var gd = (G.mod && G.mod.gearDrag) || 1;                          // en jämn broms tål toppar bättre
    if (F.hi > 0.35 * gd || tau > TH * gd) { lose("Tafsen gick: spänningen blev för hög."); return; }
    F.slack = (tau < 0.12 && F.stam > 0.25 && !F.jumpAir) ? F.slack + fdt : Math.max(0, F.slack - fdt * 2);
    if (F.slack > 1.5) { lose("Slak lina: den hullingslösa kroken släppte."); return; }
    F.snag = snag ? F.snag + fdt : Math.max(0, F.snag - fdt * 1.5);
    var ln = 0; if (G.logAt) [[0, 0], [1.5, 0], [-1.5, 0], [3, 0], [-3, 0], [0, 2], [0, -2]].forEach(function (o) { if (G.logAt(F.fx + o[0], F.fy + o[1])) ln = Math.max(ln, 1 - Math.hypot(o[0], o[1]) / 4.5); });
    F.logNear += (ln - F.logNear) * Math.min(1, dt * 4);
    if (F.logNear > 0.45 && !snag && !F.banner && !F.logWarned) { F.logWarned = true; banner("snag", "MOT STOCKEN!", "Sidtryck åt andra hållet, nu", "#ee9a80"); G.vibrate([15, 25, 15]); }
    if (F.logNear < 0.15) F.logWarned = false;
    if (snag && F.snag > 0.1 && !F.banner) banner("snag", snag === "log" ? "STOCKEN!" : "STENARNA!", snag === "log" ? "Dra ut den innan den rundar stocken" : "Sidtryck åt andra hållet", "#ee9a80");
    if (snag === "log" && F.snag > 1.8) { lose("Fisken rundade stocken och tafsen fastnade i grenarna. Den är borta."); return; }
    if (F.snag > 2.6) { lose("Fisken gick in bland stenarna och tafsen skavdes av."); return; }
    if (F.d >= 39.5) { lose("Linan tog slut: fisken tog all lina och backing."); return; }
    // vatten: ringar och stänk där fisken bråkar
    if (live && (m.k === "run" || m.k === "shake") && Math.random() < fdt * (m.k === "shake" ? 9 : 5)) { G.ring(F.fx, F.fy, 0.22 + 0.18 * F.S, 0.8, 0.75); burst(F.fx, F.fy, 3, 0.9); }
    var rdy = 0.36 + 0.24 * clamp((1.25 - F.S) / 0.5, 0, 1), close = F.d < 4.5 || F.clk - (F.edge || -99) < 1.2, ready = close && F.stam < rdy;   // en liten fisk är färdig tidigare; vid strandkanten framför dig räcker det att den är där
    F.readyT = ready ? (F.readyT || 0) + fdt : 0; if (!ready) F.warnedReady = false;
    if (ready && F.readyT > 3.2) { F.stam = Math.min(1, F.stam + 0.1 * fdt); if (!F.warnedReady) { F.warnedReady = true; banner("run", "DEN SAMLAR KRAFT!", "Håva nu, innan den hämtar sig", "#f1c78a"); G.vibrate([12, 30, 12]); } }   // dröj inte: en fisk som får vila kommer tillbaka
    if (ready !== F.ready) { F.ready = ready; G.setBtn(); if (ready) { G.say("<b>Fisken är trött och ligger på sidan.</b> Tryck Håva!"); banner("ready", "HÅVA!", "Fisken är trött", "#ffe3a0"); } }
    if (close && F.stam >= rdy + 0.04 && c - F.lastEarly > 4) { F.lastEarly = c; F.mv = { k: "run", go: true, tellEnd: c, end: c + 1.4, dir: Math.random() < 0.5 ? -1 : 1, reeled: 0, reelT: 0 }; F.d += 3.5; banner("run", "INTE FÄRDIG!", "Den rusar igen", "#f1c78a"); }
    snd("fight", { reel: F.reeling && !F.paying, pay: F.paying ? clamp((pre - D) * 2 + 0.4, 0, 1) : 0, tau: tau, danger: clamp((tau - 0.85) / 0.15, 0, 1) });
  }

  /* ---------- kameran: följer fisken, kliver in när den kommer nära, darrar när det drar ---------- */
  function camStep(dt) {
    if (!F || !CAM) return; var V = PL.view, W = innerWidth, Hh = innerHeight, fp = G.proj(F.fx, F.fy, 0), m = F.mv;
    var fu = fp ? fp.u : 960, fv = fp ? fp.v : 640, tu = fu * 0.62 + 960 * 0.38, tv = fv * 0.65 + 700 * 0.35;
    var sw = CAM.V0.s * CAM.z, vwP = W / sw, vhP = Hh / sw, top = G.waterTop ? G.waterTop() : 440;   // kameran stannar över vattnet: bildens överkant högst lite ovanför bortre stranden, i sidled inom vattnet på fiskens rad
    tv = Math.max(tv, top + vhP * 0.36);
    var row = G.waterRow ? G.waterRow(clamp(fv, top + 8, 1070)) : null; if (row) { var lo = row[0] + vwP * 0.32, hi = row[1] - vwP * 0.32; tu = lo < hi ? clamp(tu, lo, hi) : (row[0] + row[1]) / 2; }
    var zt = 1.16 + (m.k === "run" && m.go ? -0.1 : 0) + (m.k === "toward" ? 0.1 : 0) + (m.k === "sulk" ? 0.06 : 0) + (m.k === "jump" && !m.go ? 0.14 : 0) + (F.ready ? 0.16 : 0) + 0.06 * F.punch + (F.jumpAir ? 0.12 : 0);
    CAM.z += (zt - CAM.z) * Math.min(1, dt * 1.8); CAM.u += (tu - CAM.u) * Math.min(1, dt * 2.2); CAM.v += (tv - CAM.v) * Math.min(1, dt * 2.2);
    var t = G.now(), A = 1.2 + 9 * Math.max(0, F.tau - 0.8) + (m.k === "shake" && m.go ? 4 : 0) + 10 * F.punch, sx = A * (Math.sin(t * 23.1) * 0.6 + Math.sin(t * 37.7) * 0.4), sy = A * (Math.sin(t * 19.3 + 1) * 0.6 + Math.sin(t * 31.9) * 0.4);
    var s = CAM.V0.s * CAM.z, tx = W / 2 - CAM.u * s + sx, ty = Hh * 0.52 - CAM.v * s + sy;
    V.s = s; V.tx = clamp(tx, W - 1920 * s, 0); V.ty = clamp(ty, Hh - 1080 * s, 0); PL.apply();
  }
  function camHomeTween() {
    if (!CAM) return; var V = PL.view, from = { s: V.s, tx: V.tx, ty: V.ty }, to = CAM.V0, t0 = performance.now(); CAM = null;
    (function tick(t) { if (CAM) return; var k = Math.min(1, ((t || performance.now()) - t0) / 750), e = 1 - Math.pow(1 - k, 3); V.s = from.s + (to.s - from.s) * e; V.tx = from.tx + (to.tx - from.tx) * e; V.ty = from.ty + (to.ty - from.ty) * e; PL.apply(); if (k < 1) requestAnimationFrame(tick); })(t0);
  }
  function burst(x, y, n, pow) { for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, v = (0.6 + Math.random()) * pow; PARTS.push({ x: x, y: y, z: 0.05, vx: Math.cos(a) * v * 0.5, vy: Math.sin(a) * v * 0.5, vz: v * (1.2 + Math.random()), t: 0, life: 0.6 + Math.random() * 0.6 }); } if (PARTS.length > 260) PARTS.splice(0, PARTS.length - 260); }

  /* ---------- håven och den varsamma återsättningen ---------- */
  /* fångstkortet: ett foto av arten, längd, vikt och kamplängd direkt när fisken ligger i håven, och en fisk som lever upp och simmar iväg när den släpps */
  var CC = null, REL = null, WKG = { "Ål": 0.0000035, "Gädda": 0.0000072, "Alligatorgädda": 0.000008, "Mal": 0.000006, "Arapaima": 0.000009, "Makrill": 0.000009, "Taimen": 0.0000085, "Huchen": 0.0000085, "Bonefish": 0.0000085, "Tarpon": 0.000012, "Karp": 0.000018, "Gräskarp": 0.000013, "Torsk": 0.000011 };
  function escH(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; }); }
  function kgText(sp, cm) { var kg = (WKG[String(sp).replace(/ \(.*/, "")] || 0.0000105) * cm * cm * cm; return kg < 1 ? Math.max(10, Math.round(kg * 100) * 10) + " g" : (Math.round(kg * 10) / 10).toString().replace(".", ",") + " kg"; }
  function anchorWorld() {                                           // en plats i bilden där fisken alltid syns (mitt i vattnet, lite under mitten), oavsett var kameran står
    var V = PL.view, p = G.unproj((innerWidth * 0.5 - V.tx) / V.s, (innerHeight * 0.62 - V.ty) / V.s); return p ? { x: p.x, y: p.y } : null;
  }
  function cardKill() { if (CC) { CC.remove(); CC = null; } }
  function cardOut() { if (CC) { var d = CC; CC = null; d.classList.add("out"); setTimeout(function () { d.remove(); }, 900); } }
  function cardShow() {
    cardKill(); var J = window.JOURNAL; if (!J || !H) return; var boss = !!(H.fish && H.fish.boss), sp = H.species, cm = H.cm;
    var img = boss ? "cs_grey" : J.fishImg ? J.fishImg(sp, cm) : null, med = J.medalOf ? J.medalOf(sp, cm) : 0, rec = J.recordOf ? J.recordOf(sp) : 0, names = J.medals || [];
    var d = document.createElement("div"); d.className = "catchcard"; d.setAttribute("aria-hidden", "true");
    d.innerHTML = "<div class=\"ph\"" + (img ? " style=\"background-image:url(img/" + img + ".jpg)\"" : "") + "><i class=\"tint\"></i>" + (med >= 1 ? "<span class=\"medal m" + med + "\">" + escH(String(names[med] || "").toUpperCase()) + "MEDALJ</span>" : "") + "</div>" +
      "<div class=\"tx\"><b class=\"sp\">" + (boss ? "GAMLA GRÅ" : escH(sp.toUpperCase())) + "</b><div class=\"big\">" + cm + " cm <small>· ca " + kgText(sp, cm) + "</small></div>" +
      "<div class=\"sub\">Kampen tog " + Math.round(H.fightSec) + " s" + (H.bow ? " · bugade " + H.bow + (H.bow > 1 ? " gånger" : " gång") : "") + (H.good ? " · " + H.good + " rätta svar" : "") + "</div>" +
      (cm > rec ? "<div class=\"rec\">" + (rec ? "NYTT REKORD · förra " + rec + " cm" : "NY ART I FÄLTBOKEN") + "</div>" : "") + "</div>";
    var fl = document.createElement("div"); fl.className = "ccflash"; document.body.appendChild(fl); setTimeout(function () { fl.remove(); }, 500);   // blixten när bilden tas
    document.body.appendChild(d); CC = d; snd("fx", "chime");
  }
  function relStart(care) {                                          // fisken tar fart bort från dig: stänk, ringar och ett kölvatten, och ordet ÅTERSATT
    var f0 = H.fish; if (!f0) return; var t0 = G.now();
    REL = { t0: t0, last: t0, sp: H.species, cm: H.cm, care: care, fish: { fx: f0.fx, fy: f0.fy, hd: Math.PI / 2 + (Math.random() - 0.5) * 0.5, cm: f0.cm, tone: "rgba(214,232,224,0.9)", spd: 1, mv: { k: "run", go: true }, stam: 1, ready: false, paying: false } };
    burst(f0.fx, f0.fy, 30, 2.3); G.ring(f0.fx, f0.fy, 0.9, 1.8, 1); G.ring(f0.fx, f0.fy, 1.7, 2.4, 0.7); G.ring(f0.fx, f0.fy, 2.6, 3.0, 0.45); snd("fx", "splash");
  }
  HK.drawRelease = function (t) {
    var Rl = REL; if (!Rl) return; var now = G.now(), k = (now - Rl.t0) / 3.2; if (k >= 1) { REL = null; return; }
    var dt = Math.min(0.05, now - Rl.last), dpr = G.dpr(), ff = Rl.fish, v = 0.4 + 3.4 * k * k; Rl.last = now;
    ff.fx += Math.cos(ff.hd) * v * dt; ff.fy += Math.sin(ff.hd) * v * dt; ff.spd = 0.8 + 2.4 * k; partsStep(dt); drawParts(dpr);
    g.save(); g.globalAlpha = clamp(1 - (k - 0.4) / 0.6, 0, 1); var sv = F; F = ff; try { wake(dpr); fishBody(t, dpr, 0); } catch (e) {} F = sv; g.restore();
    var a = k < 0.1 ? k / 0.1 : k > 0.78 ? clamp((1 - k) / 0.22, 0, 1) : 1, W = innerWidth * dpr, y = innerHeight * dpr * 0.3;
    g.save(); g.globalAlpha = a; g.textAlign = "center"; g.lineJoin = "round"; g.font = "700 " + 46 * dpr + "px 'Barlow Condensed', system-ui, sans-serif"; g.lineWidth = 7 * dpr; g.strokeStyle = "rgba(0,0,0,0.65)"; g.strokeText("ÅTERSATT", W / 2, y); g.fillStyle = "#bfe3d6"; g.fillText("ÅTERSATT", W / 2, y);
    g.font = "600 " + 18 * dpr + "px 'Barlow Condensed', system-ui, sans-serif"; g.lineWidth = 4 * dpr; var sub = Rl.sp.replace(/ \(.*/, "") + " · " + Rl.cm + " cm · omsorg " + Rl.care + " %"; g.strokeText(sub.toUpperCase(), W / 2, y + 30 * dpr); g.fillStyle = "#e8eeeb"; g.fillText(sub.toUpperCase(), W / 2, y + 30 * dpr); g.restore();
  };
  HK.dbgH = function () { return H ? { fish: H.fish, step: H.step, revP: H.revP } : REL; };
  HK.devLand = function () { if (F && S().phase === "fight") { F.stam = 0.05; F.d = 2.5; F.lat = clamp(F.lat, -1.5, 1.5); F.fx = R0.x + F.lat; F.fy = R0.y + Math.sqrt(Math.max(0.01, F.d * F.d - F.lat * F.lat)); F.ready = true; net(); } };   // för test: landa fisken direkt
  function net() {
    var st = S(), t = G.now(), c = C();
    st.phase = "net"; snd("fight", null); padKill();
    var go = function () {
      st.phase = "handling";
      H = { step: 0, wet: false, hookP: 0, revP: 0, photo: false, photoDone: false, air: 0, holding: false, e: 1 - F.stam, reviveNeed: (2 + 7 * (1 - F.stam)) * ((G.mod && G.mod.reviveMul) || 1), fightSec: t - F.t0, species: F.species, cm: F.cm, bow: F.bows, good: F.good };
      H.fish = F; H.fish.cm *= 1.8; H.fish.spd = 0.3; H.fish.mv = { k: "hold", go: false }; H.fish.ready = false; H.fish.paying = false; F = null; photoChip(); G.setBtn(); cardShow();
      G.say("<b>" + H.species + " " + H.cm + " cm i håven, kvar i vattnet.</b> Steg 1: tryck Blöt handen. Foto är valfritt och kostar fiskens ork.");
      G.vibrate(20);
    };
    if (c && c.ready && c.ready("fx_net")) c.insert({ img: "fx_net", dur: 2.4, a: [0.5, 0.5, 1.08, 0, 0.006, 0], b: [0.5, 0.52, 1.0, 0, -0.006, -0.08], rain: 0.45, lens: 0.25, fog: 0.15, water: [0, 0.3, 1, 1], focus: 0.6,
      vid: c.vidReady && c.vidReady("v_net") ? "v_net" : null, title: { h: "I håven", p: F.species + " · " + F.cm + " cm", at: 0.35, len: 1.7 } }, { pin: { k: "white", len: 0.4 } }).then(go);
    else go();
  }
  function handleStep(t, dt) {
    if (CAM && !F) { CAM.home = 1; }
    var vit = H.step === 2 ? H.revP : H.step === 1 ? 0.1 + 0.2 * H.hookP : 0.1;
    if (H.fish) { H.fish.spd += ((0.25 + 2.2 * vit) - H.fish.spd) * Math.min(1, dt * 3); H.fish.stam = vit; }   // fisken lever upp medan du vaggar den
    if (CC) CC.style.setProperty("--tired", (0.6 * (1 - vit)).toFixed(3));
    H.ringT = (H.ringT || 0) + dt; if (H.fish && H.ringT > (H.step === 2 ? 0.5 : 1.1)) { H.ringT = 0; G.ring(H.fish.fx, H.fish.fy, H.step === 2 ? 0.4 + 0.5 * vit : 0.25, 1.5, H.step === 0 ? 0.3 : 0.6); }
    if (H.holding && H.step === 1) {
      H.hookP += dt / 1.0;
      if (H.hookP >= 1) {
        H.step = 2; H.holding = false;
        if (H.photo) { H.photoDone = true; H.air += 3.2; }
        G.say("<b>Kroken ur." + (H.photoDone ? " Du lyfte fisken 3 s för foto." : "") + "</b> Steg 3: håll Vagga fisken tills den får kraft att simma själv. Det tar " + Math.round(H.reviveNeed) + " s efter den här kampen.");
        G.setBtn();
      }
    } else if (H.holding && H.step === 2) {
      H.revP += dt / H.reviveNeed;
      if (H.revP >= 1) finish();
    }
  }
  function finish() {
    var st = S(), care = 100;
    if (!H.wet) care -= 25;
    care -= 11 * H.air;
    care -= 18 * Math.max(0, H.e - 0.55);
    if (H.fightSec > 100) care -= 10;
    care = Math.round(clamp(care, 0, 100));
    var txt = care >= 80 ? "Fisken simmade iväg kraftigt." : care >= 50 ? "Fisken simmade iväg men var trött." : "Fisken tog skada. Återsätt snabbare och med blöta händer nästa gång.";
    st.released++; st.careSum = (st.careSum || 0) + care; st.phase = "ready"; st.land = null; st.rise = null;
    var species = H.species + " " + H.cm + " cm", fs = Math.round(H.fightSec), skill = (H.bow ? " Bugade " + H.bow + " gång" + (H.bow > 1 ? "er" : "") + "." : "") + (H.good ? " " + H.good + " rätta svar på fiskens utbrott." : "");
    if (window.JOURNAL) window.JOURNAL.catchFish(H.species, H.cm, care);
    if (H.good >= 3 && window.JOURNAL) setTimeout(function () { window.JOURNAL.add(Math.min(12, 2 * H.good), "skicklig drillning"); }, 2400);
    st.streak = (st.streak || 0) + 1; if (window.JOURNAL && window.JOURNAL.mission) window.JOURNAL.mission("streak", st.streak); if (st.streak >= 2 && window.JOURNAL) setTimeout(function () { window.JOURNAL.add(2 * Math.min(st.streak, 6), "fångstsvit " + st.streak + " i rad"); }, 1200);   // fisk efter fisk utan att tappa någon ger extra
    relStart(care); cardOut(); H = null; camHomeTween(); document.body.classList.remove("fightcine"); snd("scoreOff", 2.5); G.drawFlies(); G.setBtn();
    var shy = G.pressure ? G.pressure() : 1;
    G.say("<b>Återsatt: " + species + ".</b> " + txt + " Omsorg " + care + " %. Kampen tog " + fs + " s." + skill + (shy < 0.9 ? " <span style=\"color:#9fc7d8\">Fisken här har blivit skygg efter alla fångster. Tryck Andra vatten för vägen till ett nytt vatten.</span>" : " Kasta igen."));
    G.vibrate(14);
  }

  HK.step = function (t, dt) { var ph = S().phase; if (ph === "fight") fightStep(t, dt); else if (ph === "handling") handleStep(t, dt); partsStep(dt); };
  function partsStep(dt) { PARTS = PARTS.filter(function (p) { p.t += dt; p.vz -= 9.8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; return p.t < p.life && p.z > -0.05; }); }

  /* ---------- bilden: band, fisken under ytan, kölvatten, lina, stav, rulle och mätare ---------- */
  function P2S(x, y, z) { return G.scr(G.proj(x, y, z)); }
  function bars(dpr) {                                               // svarta filmband som tonar in under kampen
    var W = innerWidth * dpr, Hh = innerHeight * dpr, b = Hh * 0.055, gr = g.createLinearGradient(0, 0, 0, b * 1.6);
    gr.addColorStop(0, "rgba(0,0,0,0.92)"); gr.addColorStop(0.62, "rgba(0,0,0,0.85)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, b * 1.6);
    gr = g.createLinearGradient(0, Hh, 0, Hh - b * 1.6); gr.addColorStop(0, "rgba(0,0,0,0.9)"); gr.addColorStop(0.62, "rgba(0,0,0,0.8)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, Hh - b * 1.6, W, b * 1.6);
  }
  function fishBody(t, dpr, air) {                                   // fiskens kropp längs ryggraden med stjärtslag, mörk under ytan och silver när den vänder
    var L = F.cm / 100 * 1.25, N = 14, hd = F.hd, beat = (F.mv.k === "shake" && F.mv.go ? 13 : 6 + 4 * Math.min(1, F.spd / 2)), amp = 0.05 + 0.06 * Math.min(1, F.spd / 2) + (F.mv.k === "shake" && F.mv.go ? 0.05 : 0);
    var deep = F.mv.k === "sulk" && F.mv.go ? 1 : 0, z = air ? air : 0, left = [], right = [];
    for (var i = 0; i <= N; i++) {
      var k = i / N, along = (0.5 - k) * L, off = Math.sin(t * beat - k * 3.4) * amp * L * Math.pow(k, 1.4), w = L * 0.11 * Math.sin(Math.PI * Math.pow(k, 0.62)) * (k > 0.86 ? 1.6 : 1);
      var cx = F.fx + Math.cos(hd) * along - Math.sin(hd) * off, cy = F.fy + Math.sin(hd) * along + Math.cos(hd) * off, nx = -Math.sin(hd), ny = Math.cos(hd);
      var a = P2S(cx + nx * w, cy + ny * w, z), b = P2S(cx - nx * w, cy - ny * w, z); if (!a || !b) return; left.push(a); right.push(b);
    }
    g.beginPath(); left.forEach(function (p, j) { if (j) g.lineTo(p.x * dpr, p.y * dpr); else g.moveTo(p.x * dpr, p.y * dpr); }); for (var j = right.length - 1; j >= 0; j--) g.lineTo(right[j].x * dpr, right[j].y * dpr); g.closePath();
    if (air) { var gr = g.createLinearGradient(left[3].x * dpr, left[3].y * dpr, right[3].x * dpr, right[3].y * dpr); gr.addColorStop(0, "#3b4a44"); gr.addColorStop(0.5, "#dfe6e0"); gr.addColorStop(1, "#c9a4a8"); g.fillStyle = gr; g.fill(); return; }
    var mid = left[Math.round(N * 0.4)], mr = right[Math.round(N * 0.4)], hx = (mid.x + mr.x) / 2, hy = (mid.y + mr.y) / 2, hr = Math.max(14, Math.hypot(left[0].x - left[N].x, left[0].y - left[N].y) * 0.9);
    g.save(); g.translate(hx * dpr, hy * dpr); g.scale(1, 0.42); var halo = g.createRadialGradient(0, 0, 0, 0, 0, hr * dpr); halo.addColorStop(0, "rgba(215,232,226," + (deep ? 0.05 : 0.13) + ")"); halo.addColorStop(1, "rgba(215,232,226,0)");   // ytan bucklar sig över fisken
    g.fillStyle = halo; g.beginPath(); g.arc(0, 0, hr * dpr, 0, 6.3); g.fill(); g.restore();
    g.beginPath(); left.forEach(function (p, j2) { if (j2) g.lineTo(p.x * dpr, p.y * dpr); else g.moveTo(p.x * dpr, p.y * dpr); }); for (j = right.length - 1; j >= 0; j--) g.lineTo(right[j].x * dpr, right[j].y * dpr); g.closePath();
    g.fillStyle = F.tone || "rgba(14,24,19," + ((0.55 + 0.25 * F.stam) * (deep ? 0.45 : 1)).toFixed(2) + ")"; g.fill(); g.lineWidth = 1 * dpr; g.strokeStyle = "rgba(200,214,206," + (deep ? 0.08 : 0.22) + ")"; g.stroke();
    var flash = (F.mv.k === "shake" && F.mv.go ? 0.35 * Math.abs(Math.sin(t * 13)) : 0) + (F.ready ? 0.4 + 0.15 * Math.sin(t * 3) : 0);
    if (flash > 0.02) { g.fillStyle = "rgba(225,232,226," + flash.toFixed(2) + ")"; g.fill(); }
  }
  function wake(dpr) {                                               // kölvatten: ett V bakom fisken när den går fort i ytan
    if (F.spd < 0.9 || (F.mv.k === "sulk" && F.mv.go)) return; var a = Math.min(0.55, (F.spd - 0.9) * 0.3), back = F.hd + Math.PI, Lw = 1.2 + F.spd * 0.8;
    [-0.34, 0.34].forEach(function (o) { var p0 = P2S(F.fx + Math.cos(F.hd) * F.cm / 200, F.fy + Math.sin(F.hd) * F.cm / 200, 0), p1 = P2S(F.fx + Math.cos(back + o) * Lw, F.fy + Math.sin(back + o) * Lw, 0); if (!p0 || !p1) return;
      var gr = g.createLinearGradient(p0.x * dpr, p0.y * dpr, p1.x * dpr, p1.y * dpr); gr.addColorStop(0, "rgba(235,242,238," + a + ")"); gr.addColorStop(1, "rgba(235,242,238,0)"); g.strokeStyle = gr; g.lineWidth = 2 * dpr; g.beginPath(); g.moveTo(p0.x * dpr, p0.y * dpr); g.lineTo(p1.x * dpr, p1.y * dpr); g.stroke(); });
  }
  function rodAndLine(t, dpr) {
    var W = innerWidth, Hh = innerHeight, tp3 = { x: R0.x + 0.45 * F.s, y: R0.y - 0.35 * (F.a - 0.3), z: 0.95 + 0.85 * F.a }, tip = P2S(tp3.x, tp3.y, tp3.z);
    if (!tip) return; var ent = P2S(F.fx - Math.cos(F.hd) * 0.1, F.fy - Math.sin(F.hd) * 0.1, 0.01) || tip, hot = F.tau > 0.88, red = F.tau > 0.98;
    // linan: hänger när den är slak, vibrerar när den är spänd
    var N = 26, pts = [], vib = Math.max(0, F.tau - 0.82) * 5, sag = (1 - Math.min(1, F.tau / 0.6)) * 0.32 * Math.hypot(ent.x - tip.x, ent.y - tip.y);
    var nx = -(ent.y - tip.y), ny = ent.x - tip.x, nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    for (var i = 0; i <= N; i++) { var k = i / N, s = Math.sin(Math.PI * k), wob = vib * s * Math.sin(t * 61 + k * 18) * 2.2; pts.push({ x: tip.x + (ent.x - tip.x) * k + nx * wob, y: tip.y + (ent.y - tip.y) * k + s * sag + ny * wob }); }
    function stroke(w, col) { g.beginPath(); pts.forEach(function (p, j) { if (j) g.lineTo(p.x * dpr, p.y * dpr); else g.moveTo(p.x * dpr, p.y * dpr); }); g.lineWidth = w * dpr; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); }
    stroke(5, red ? "rgba(238,110,90,0.22)" : hot ? "rgba(241,199,138,0.2)" : "rgba(236,230,205,0.14)"); stroke(1.6, red ? "#f08a74" : hot ? "#f1c78a" : "rgba(240,236,214,0.96)");
    if (F.spd > 1.2 || F.paying) { g.strokeStyle = "rgba(240,246,242,0.7)"; g.lineWidth = 1.5 * dpr; for (var qi = 0; qi < 3; qi++) { var ox = (Math.random() - 0.5) * 14, oy = (Math.random() - 0.5) * 4; g.beginPath(); g.moveTo((ent.x + ox) * dpr, (ent.y + oy) * dpr); g.lineTo((ent.x + ox - nx * 10) * dpr, (ent.y + oy - 6) * dpr); g.stroke(); } }
    // staven: från handtaget nere till höger, böjd mot linan
    var hx = W * (W < 700 ? 0.7 : 0.8), hy = Hh + 24, dx = ent.x - tip.x, dy = ent.y - tip.y, dl = Math.hypot(dx, dy) || 1, bend = (16 + 70 * Math.min(1.25, F.tau)) * (1 + 0.15 * F.punch);
    var cx = (hx + tip.x) / 2 + bend * dx / dl, cy = (hy + tip.y) / 2 + bend * dy / dl;
    function q(k) { var a = 1 - k; return { x: a * a * hx + 2 * a * k * cx + k * k * tip.x, y: a * a * hy + 2 * a * k * cy + k * k * tip.y }; }
    for (i = 0; i < 18; i++) { var p0 = q(i / 18), p1 = q((i + 1) / 18), wd = 9 - 6.8 * i / 18; g.beginPath(); g.moveTo(p0.x * dpr, p0.y * dpr); g.lineTo(p1.x * dpr, p1.y * dpr); g.lineCap = "round";
      g.lineWidth = (wd + 2.4) * dpr; g.strokeStyle = "rgba(0,0,0,0.45)"; g.stroke(); g.lineWidth = wd * dpr; g.strokeStyle = i < 3 ? "#9a7a52" : "#2b302d"; g.stroke(); }
    g.beginPath(); for (i = 3; i <= 18; i++) { var pp = q(i / 18); if (i === 3) g.moveTo(pp.x * dpr - 1.6 * dpr, pp.y * dpr - 0.8 * dpr); else g.lineTo(pp.x * dpr - 1.6 * dpr, pp.y * dpr - 0.8 * dpr); } g.lineWidth = 1.3 * dpr; g.strokeStyle = "rgba(225,232,228,0.55)"; g.stroke();   // kantljus från himlen
    [0.35, 0.52, 0.68, 0.82, 0.93].forEach(function (k) { var gp = q(k); g.beginPath(); g.arc(gp.x * dpr, gp.y * dpr, 2.2 * dpr, 0, 6.3); g.strokeStyle = "#9aa39e"; g.lineWidth = 1 * dpr; g.stroke(); });
    // rullen snurrar när du rullar, och spinner baklänges när linan rinner
    var rp = q(0.1), R = 24; F.spool += (F.reeling && !F.paying ? 14 : F.paying ? -26 : 0) * 0.016;
    g.beginPath(); g.arc(rp.x * dpr, rp.y * dpr, R * dpr, 0, 6.3); g.fillStyle = "#1c1f1e"; g.fill(); g.lineWidth = 3 * dpr; g.strokeStyle = "#7d7f84"; g.stroke();
    for (i = 0; i < 3; i++) { var an = F.spool + i * 2.094; g.beginPath(); g.moveTo(rp.x * dpr, rp.y * dpr); g.lineTo((rp.x + Math.cos(an) * R * 0.8) * dpr, (rp.y + Math.sin(an) * R * 0.8) * dpr); g.lineWidth = 2.4 * dpr; g.strokeStyle = "#5d6064"; g.stroke(); }
    g.beginPath(); g.arc(rp.x * dpr, rp.y * dpr, 5 * dpr, 0, 6.3); g.fillStyle = "#b6aa8c"; g.fill();
  }
  function drawParts(dpr) {
    g.fillStyle = "rgba(240,246,244,0.85)";
    PARTS.forEach(function (p) { var s = P2S(p.x, p.y, Math.max(0, p.z)); if (!s) return; var r = Math.max(0.8, 2.6 * 10 / Math.max(4, s.d || 10)); g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.beginPath(); g.arc(s.x * dpr, s.y * dpr, r * dpr, 0, 6.3); g.fill(); });
    g.globalAlpha = 1;
  }
  function airJump(t, dpr) {                                         // hoppet ritat i bilden: fisken i en båge ovanför vattnet, i slowmotion
    var J = F.jumpAir; if (!J) return; var k = clamp((F.clk - J.t0) / J.dur, 0, 1), z = 4 * J.h * k * (1 - k);
    var save = F.hd; F.hd = save + (k - 0.5) * 1.2; fishBody(t, dpr, Math.max(0.02, z)); F.hd = save;
    if (Math.random() < 0.6) PARTS.push({ x: F.fx, y: F.fy, z: z, vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8, vz: Math.random() * 0.5, t: 0, life: 0.6 });
    if (!J.done) { var W = innerWidth * dpr, y = innerHeight * dpr * 0.5, r = 58 * dpr; g.lineWidth = 5 * dpr; g.strokeStyle = "rgba(255,227,160,0.9)"; g.beginPath(); g.arc(W / 2, y, r, -Math.PI / 2, -Math.PI / 2 + (1 - k) * Math.PI * 2); g.stroke();
      g.font = "700 " + 30 * dpr + "px 'Barlow Condensed', system-ui, sans-serif"; g.textAlign = "center"; g.lineWidth = 5 * dpr; g.strokeStyle = "rgba(0,0,0,0.7)"; g.strokeText("BUGA!", W / 2, y + 10 * dpr); g.fillStyle = "#ffe3a0"; g.fillText("BUGA!", W / 2, y + 10 * dpr); }
  }
  function hud(t, dpr) {
    var dg = clamp((F.tau - 0.85) / 0.2, 0, 1);
    if (dg > 0.02) { var Wd = innerWidth * dpr, Hd = innerHeight * dpr, pu = 0.7 + 0.3 * Math.sin(t * (10 + 10 * dg)), gv = g.createRadialGradient(Wd / 2, Hd * 0.5, Math.min(Wd, Hd) * 0.3, Wd / 2, Hd * 0.5, Math.max(Wd, Hd) * 0.75); gv.addColorStop(0, "rgba(120,0,0,0)"); gv.addColorStop(1, "rgba(150,10,10," + (0.5 * dg * pu).toFixed(3) + ")"); g.fillStyle = gv; g.fillRect(0, 0, Wd, Hd); }
    var W = innerWidth, top = innerWidth < 700 ? 96 : 64, R = Math.min(128, W * 0.3, innerHeight * 0.22), cx = W / 2, cy = top + R, ends = cy - 0.556 * R;
    // spänningsbågen: slak till vänster, grönt i mitten, rött till höger
    var a0 = Math.PI * 1.18, a1 = Math.PI * 1.82, A = function (v) { return a0 + (a1 - a0) * clamp(v / TH, 0, 1); };
    function arc(v0, v1, col, w) { g.beginPath(); g.arc(cx * dpr, cy * dpr, R * dpr, A(v0), A(v1)); g.strokeStyle = col; g.lineWidth = w * dpr; g.lineCap = "butt"; g.stroke(); }
    g.beginPath(); g.arc(cx * dpr, cy * dpr, R * dpr, a0 - 0.05, a1 + 0.05); g.strokeStyle = "rgba(8,12,11,0.6)"; g.lineWidth = 16 * dpr; g.stroke();
    arc(0, 0.2, "rgba(120,140,150,0.55)", 9); arc(0.2, 0.45, "rgba(141,187,174,0.35)", 9); arc(0.45, 0.88, "rgba(120,214,160,0.85)", 9); arc(0.88, 0.98, "rgba(223,181,114,0.9)", 9); arc(0.98, TH, "rgba(238,110,90,0.95)", 9);
    var dA = A(DRAG[F.drag].v); g.beginPath(); g.moveTo((cx + Math.cos(dA) * (R - 9)) * dpr, (cy + Math.sin(dA) * (R - 9)) * dpr); g.lineTo((cx + Math.cos(dA) * (R + 9)) * dpr, (cy + Math.sin(dA) * (R + 9)) * dpr); g.strokeStyle = "#cfe6dc"; g.lineWidth = 2 * dpr; g.stroke();
    var nA = A(F.tau), danger = F.tau > 0.98 ? 0.5 + 0.5 * Math.sin(t * 22) : 0;
    g.beginPath(); g.moveTo((cx + Math.cos(nA) * (R - 20)) * dpr, (cy + Math.sin(nA) * (R - 20)) * dpr); g.lineTo((cx + Math.cos(nA) * (R + 8)) * dpr, (cy + Math.sin(nA) * (R + 8)) * dpr); g.strokeStyle = danger ? "rgba(255," + Math.round(140 - 80 * danger) + ",110,1)" : "#f3ead8"; g.lineWidth = 3.6 * dpr; g.lineCap = "round"; g.stroke();
    g.font = "600 " + 12 * dpr + "px 'Barlow Condensed', system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = F.tau > 0.98 || F.tau < 0.2 ? "#f1c78a" : "rgba(232,238,235,0.85)";
    g.fillText(F.tau < 0.2 ? "SLAK LINA" : F.tau > 0.98 ? "FÖR HÅRT!" : F.palm ? "BROMSAR" : F.paying ? "LINAN RINNER" : "SPÄNNING", cx * dpr, (top + R * 0.3) * dpr);
    // ork och greppet
    var bw = R * 1.7, bx = cx - bw / 2, by = ends + 24, sp = F.boss ? "GAMLA GRÅ" : F.species.toUpperCase(), wt = F.boss ? "urgammal" : F.size > 1.45 ? "mycket tung" : F.size > 1.1 ? "tung" : "pigg";
    g.fillStyle = "rgba(8,12,11,0.62)"; g.fillRect(bx * dpr, by * dpr, bw * dpr, 7 * dpr); g.fillStyle = "#dfb572"; g.fillRect(bx * dpr, by * dpr, bw * F.stam * dpr, 7 * dpr);
    g.fillStyle = "rgba(8,12,11,0.62)"; g.fillRect(bx * dpr, (by + 11) * dpr, bw * dpr, 4 * dpr); g.fillStyle = F.power ? "rgba(255,217,138," + (0.7 + 0.3 * Math.sin(t * 8)).toFixed(2) + ")" : "#8dbbae"; g.fillRect(bx * dpr, (by + 11) * dpr, bw * F.grip * dpr, 4 * dpr);
    g.textAlign = "left"; g.fillStyle = "rgba(232,238,235,0.88)"; g.fillText(sp + " · " + wt.toUpperCase(), bx * dpr, (by + 28) * dpr);
    g.textAlign = "right"; g.fillStyle = F.power ? "#ffd98a" : "rgba(232,238,235,0.88)"; g.fillText(F.power ? "KRAFTTAG KLART" : "ORK · GREPP", (bx + bw) * dpr, (by + 28) * dpr);
    // linan ute, staven och sidtrycket
    g.textAlign = "center"; g.font = "600 " + 12 * dpr + "px 'Barlow Condensed', system-ui, sans-serif"; g.fillStyle = F.d > 28 ? "#f1c78a" : F.opp ? "#8fe0b0" : "rgba(232,238,235,0.8)";
    g.fillText(Math.round(F.d) + " m ute" + (F.d > 28 ? " · BACKING!" : "") + " · stav " + (F.a > 0.65 ? "hög" : F.a < 0.35 ? "låg" : "mitt") + (F.opp ? " · MOTDRAG ✓" : ""), cx * dpr, (by + 44) * dpr);
    // pil vid fisken: åt vilket håll den drar, grön när du drar emot
    var fp = P2S(F.fx, F.fy, 0); if (fp && Math.abs(F.own) > 0.3) { var dir = Math.sign(F.own), x0 = fp.x + dir * 26, y0 = fp.y - 18; g.beginPath(); g.moveTo((x0 - dir * 14) * dpr, y0 * dpr); g.lineTo((x0 + dir * 4) * dpr, y0 * dpr); g.lineTo((x0 - dir * 4) * dpr, (y0 - 7) * dpr); g.moveTo((x0 + dir * 4) * dpr, y0 * dpr); g.lineTo((x0 - dir * 4) * dpr, (y0 + 7) * dpr); g.strokeStyle = F.opp ? "#8fe0b0" : "#f1c78a"; g.lineWidth = 3 * dpr; g.lineCap = "round"; g.stroke(); }
    // varningen: stor text med ett råd under
    var B = F.banner; if (B) { var age = F.clk - B.t0, sc = 1 + 0.25 * Math.max(0, 1 - age * 5), pulse = !F.mv.go && B.k === F.mv.k ? 0.75 + 0.25 * Math.sin(t * 16) : 1, y = Math.max(innerHeight * 0.38, by + 96);
      g.save(); g.translate(cx * dpr, y * dpr); g.scale(sc, sc); g.globalAlpha = Math.min(1, age * 6) * pulse; g.font = "700 " + 34 * dpr + "px 'Barlow Condensed', system-ui, sans-serif"; g.textAlign = "center"; g.lineWidth = 6 * dpr; g.strokeStyle = "rgba(0,0,0,0.72)"; g.strokeText(B.text, 0, 0); g.fillStyle = B.col; g.fillText(B.text, 0, 0);
      if (B.tip) { g.font = "600 " + 15 * dpr + "px 'Barlow Condensed', system-ui, sans-serif"; g.lineWidth = 4 * dpr; g.strokeText(B.tip.toUpperCase(), 0, 24 * dpr); g.fillStyle = "#e8eeeb"; g.fillText(B.tip.toUpperCase(), 0, 24 * dpr); } g.restore(); }
    // ring runt Rulla-knappen: greppet, eller guld när fisken kan håvas
    var r = G.btn.getBoundingClientRect(); g.lineWidth = 4 * dpr; g.strokeStyle = F.ready ? "#dfb572" : F.reeling ? "#8dbbae" : "rgba(232,238,235,0.25)"; g.beginPath(); g.arc((r.left + r.width / 2) * dpr, (r.top + r.height / 2) * dpr, (r.width / 2 + 8) * dpr, 0, Math.PI * 2); g.stroke();
  }
  function drawFight(t) {
    var dpr = G.dpr(); if (!F) return;
    snagGlow(t, dpr); wake(dpr); if (!F.jumpAir) fishBody(t, dpr, 0); rodAndLine(t, dpr); airJump(t, dpr); drawParts(dpr); bars(dpr); hud(t, dpr);
  }
  function snagGlow(t, dpr) {                                        // stocken lyser svagt rött när fisken är på väg dit, så att faran går att läsa i bilden
    var L = G.snags ? G.snags() : []; if (!L.length || F.logNear <= 0.02) return; var V = PL.view, a = F.logNear * (0.45 + 0.35 * Math.sin(t * 9));
    L.forEach(function (Q) { g.beginPath(); Q.forEach(function (q, i) { var x = (V.tx + q[0] * V.s) * dpr, y = (V.ty + q[1] * V.s) * dpr; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath();
      g.lineWidth = 3 * dpr; g.strokeStyle = "rgba(238,120,96," + a.toFixed(2) + ")"; g.stroke(); g.fillStyle = "rgba(238,120,96," + (a * 0.18).toFixed(3) + ")"; g.fill(); });
  }
  function drawHandling(t) {
    var dpr = G.dpr(), r = G.btn.getBoundingClientRect(), cx = (r.left + r.width / 2) * dpr, cy = (r.top + r.height / 2) * dpr, rad = (r.width / 2 + 9) * dpr;
    if (H && H.fish) {                                                // fisken ligger i håven i vattnet: en grön glöd och ett svansslag som blir kraftigare när den lever upp
      var vv = H.step === 2 ? H.revP : H.step === 1 ? 0.1 + 0.2 * H.hookP : 0.1, svF = F, aw = anchorWorld(); if (aw) { H.fish.fx = aw.x; H.fish.fy = aw.y; } H.fish.tone = "rgba(" + Math.round(60 + 140 * vv) + "," + Math.round(90 + 135 * vv) + "," + Math.round(86 + 124 * vv) + ",0.82)"; F = H.fish;
      try { var fp0 = P2S(F.fx, F.fy, 0); if (fp0) { var rr0 = (70 + 50 * vv) * dpr, gr0 = g.createRadialGradient(fp0.x * dpr, fp0.y * dpr, 0, fp0.x * dpr, fp0.y * dpr, rr0); gr0.addColorStop(0, "rgba(160,235,200," + (0.10 + 0.24 * vv * (0.7 + 0.3 * Math.sin(t * 5))).toFixed(3) + ")"); gr0.addColorStop(1, "rgba(160,235,200,0)"); g.fillStyle = gr0; g.beginPath(); g.arc(fp0.x * dpr, fp0.y * dpr, rr0, 0, 6.3); g.fill(); } fishBody(t, dpr, 0); } catch (e0) {}
      F = svF;
    }
    drawParts(dpr); bars(dpr); if (!H) return;
    var frac = H.step === 1 ? H.hookP : H.step === 2 ? H.revP : 0;
    g.lineWidth = 5 * dpr; g.strokeStyle = "rgba(232,238,235,0.25)"; g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.stroke();
    if (frac > 0) { g.strokeStyle = "#8dbbae"; g.beginPath(); g.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); g.stroke(); }
    var vit = H.step === 2 ? H.revP : H.step === 1 ? 0.1 + 0.2 * H.hookP : 0.1, W = innerWidth, bw = Math.min(240, W * 0.6), x = (W - bw) / 2, y = 120;
    g.fillStyle = "rgba(8,12,11,0.62)"; g.fillRect(x * dpr, y * dpr, bw * dpr, 7 * dpr); g.fillStyle = "#8dbbae"; g.fillRect(x * dpr, y * dpr, bw * clamp(vit, 0, 1) * dpr, 7 * dpr);
    g.fillStyle = "rgba(232,238,235,0.85)"; g.font = "600 " + 12 * dpr + "px 'Barlow Condensed', system-ui, sans-serif"; g.textAlign = "center";
    g.fillText("FISKENS KRAFT · " + (H.wet ? "BLÖT HAND" : "TORR HAND") + (H.air ? " · LUFT " + H.air.toFixed(1) + " S" : ""), W / 2 * dpr, (y - 6) * dpr);
  }
  HK.draw = function (t) { var ph = S().phase; if (ph === "fight") drawFight(t); else drawHandling(t); };
  G.dbg = function () { return { F: F, H: H, CAM: CAM, parts: PARTS.length }; };     // för test
  G.fightTest = { move: function (k) { if (!F) return; F.mv = { k: "hold", go: true, end: 0 }; var cand = k; F.mv.end = F.clk; var M = MOVE[cand]; F.mv = { k: cand, go: !M.tell, tellEnd: F.clk + M.tell, end: F.clk + M.tell + M.len[0], dir: 1, reeled: 0, reelT: 0 }; if (M.tell) banner(cand, M.word, M.tip, M.col); }, power: function () { if (F) { F.grip = 1; } } };
})();
