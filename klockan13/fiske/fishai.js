/* Fish-AI i spelet: en JavaScript-port av förslagsmotorn i flugfiskeappen (packages/underwater/src/fish-ai.ts och fishing.ts).
   Samma regler: bottenstruktur (kant och hylla), önskat djupintervall som flyttas av vattentemperaturen, ljus, vinddrift mot lä-stranden.
   Samma ärlighet: förslagen är sökområden på en UPPSKATTAD botten (appens motor vägrar annars syntetiska data, spelet visar dem märkta).
   Alla vikter är appens uttalade antaganden och ska granskas av en fiskeexpert. Ren funktion: samma indata ger samma svar. */
(function () {
  "use strict";
  var PROFILES = {
    "Regnbåge": { min: 1, max: 5, fly: "Fjädermygg, nymf eller Woolly Bugger", method: "Prova en grund hylla först och sök sedan djupare med samma fluga.", why: "Djupövergångar är ett sökområde; utsättning, temperatur och föda kan vara viktigare än bottenformen." },
    "Öring": { min: 1, max: 5, fly: "Nymf eller liten streamer; torrfluga vid observerat vak", method: "Sök övergången mellan grunt och djupt. Anpassa valet till föda du faktiskt ser.", why: "En strandnära djupövergång kan samla föda och ge öring en väg mellan födosök och djup." }
  };
  var THERMAL = { "Regnbåge": { lo: 9, hi: 17 }, "Öring": { lo: 6, hi: 14 } };       // grova tumregler, som i appen
  var LAKE_CENTRE = { E: 447546, N: 5325244 };                                       // mitten av sjöns omslutande ruta (lidar)
  var LIGHT_LABEL = { "bright-sun": "starkt solljus", overcast: "mulet", "low-light": "lågt ljus", dark: "mörkt" };
  function f1(n) { return (Math.round(n * 10) / 10).toString().replace(".", ","); }

  function lightClass(sunElev, cloudOctas) {
    if (sunElev < -6) return "dark";
    if (sunElev < 8) return "low-light";
    return cloudOctas >= 6 ? "overcast" : "bright-sun";
  }
  function band(species, waterC, trust) {
    var p = PROFILES[species], t = THERMAL[species];
    if (waterC == null) return { min: p.min, max: p.max, shift: 0 };
    var raw = waterC > t.hi ? Math.min(4, (waterC - t.hi) * 0.5) : waterC < t.lo ? -Math.min(1, (t.lo - waterC) * 0.25) : 0;
    var shift = Math.round(raw * trust * 10) / 10, mn = Math.max(0.4, p.min + shift);
    return { min: mn, max: Math.max(mn + 0.5, p.max + shift), shift: shift };
  }
  function ctxFrom(cond) {
    cond = cond || {};
    var c = cond.cur || cond;
    var out = { waterC: null, sunElev: null, cloudOctas: null, windMs: null, windFrom: null };
    if (c && c.water) {
      out.waterC = c.water.c; out.sunElev = c.light ? c.light.sunElev : null; out.cloudOctas = c.weather ? c.weather.cloudPct / 12.5 : null;
      out.windMs = c.weather ? c.weather.windMs : null; out.windFrom = c.weather ? c.weather.windFromDeg : null;
    }
    return out;
  }
  function depthAt(bed, ix, iy) { if (ix < 0 || iy < 0 || ix >= bed.n || iy >= bed.n) return null; var v = bed.dm[iy * bed.n + ix]; return v < 0 ? null : v / 10; }
  function cellXY(bed, ix, iy) { return { x: -bed.half + (ix + 0.5) * bed.cell, y: -bed.half + (iy + 0.5) * bed.cell }; }
  function toWorld(st, x, y) {               // lokalt (höger, framåt) till öst/nord
    var b = st.bearing * Math.PI / 180, vx = Math.sin(b), vy = Math.cos(b);
    return { E: st.E + x * vy + y * vx, N: st.N - x * vx + y * vy };
  }

  /* opts: range (m), sep (m), max, sector {half: grader, centre: grader relativt framåt}, minDist */
  function suggest(st, species, cond, opts) {
    opts = opts || {};
    var bed = st.bed, ctx = ctxFrom(cond), cs = bed.cell, range = opts.range || 35, minD = opts.minDist == null ? cs / 2 : opts.minDist;
    var b = band(species, ctx.waterC, ctx.waterC == null ? 0 : 0.5);                    // uppskattad temperatur får halv styrka
    var light = ctx.sunElev != null && ctx.cloudOctas != null ? lightClass(ctx.sunElev, ctx.cloudOctas) : null;
    var lowLight = light != null && light !== "bright-sun";
    var windStrength = ctx.windMs != null && ctx.windFrom != null ? Math.min(1, Math.max(0, (ctx.windMs - 2) / 4)) : 0;
    var downwind = ctx.windFrom != null ? (ctx.windFrom + 180) % 360 : null;
    var winMin = Math.max(0.3, b.min * 0.6), winMax = b.max * 1.4, mid = (b.min + b.max) / 2, half = (b.max - b.min) / 2, span = Math.max(0.5, b.max - b.min);
    var cands = [], n = bed.n, prof = PROFILES[species];
    for (var iy = 1; iy < n - 1; iy++) for (var ix = 1; ix < n - 1; ix++) {
      var d = depthAt(bed, ix, iy); if (d == null || d < winMin || d > winMax) continue;
      var w = depthAt(bed, ix - 1, iy), e = depthAt(bed, ix + 1, iy), s = depthAt(bed, ix, iy - 1), nn = depthAt(bed, ix, iy + 1);
      if ((w == null && e == null) || (s == null && nn == null)) continue;
      var dx = e != null && w != null ? (e - w) / (2 * cs) : e != null ? (e - d) / cs : (d - w) / cs;
      var dy = nn != null && s != null ? (nn - s) / (2 * cs) : nn != null ? (nn - d) / cs : (d - s) / cs;
      var ns = [w, e, s, nn].filter(function (v) { return v != null; }), slope = Math.hypot(dx, dy), deeper = Math.max.apply(null, ns) - d;
      if (slope < 0.015 && deeper < 0.5) continue;
      var p = cellXY(bed, ix, iy), dist = Math.hypot(p.x, p.y);
      if (dist > range || dist < minD) continue;
      var bearing = Math.atan2(p.x, p.y) * 180 / Math.PI;                              // grader från framåt, positivt åt höger
      if (opts.sector && Math.abs(bearing - (opts.sector.centre || 0)) > opts.sector.half) continue;
      var structure = Math.min(slope, 0.15) * 15 + Math.min(deeper, 2) * 0.6 - 0.15;       // uppskattad botten räknas som "interpolerad"
      var outside = d < b.min ? b.min - d : d > b.max ? d - b.max : 0;
      var depthDelta = outside === 0 ? 0.4 + 0.2 * (1 - Math.min(1, Math.abs(d - mid) / half)) : -Math.min(1.2, 0.3 * outside);
      var lightDelta = null;
      if (light != null) { var pos = Math.min(1, Math.max(0, (d - b.min) / span)); lightDelta = 0.3 * (lowLight ? 1 - 2 * pos : 2 * pos - 1); }
      var windDelta = null;
      if (windStrength > 0 && downwind != null) {
        var wp = toWorld(st, p.x, p.y), bc = Math.atan2(wp.E - LAKE_CENTRE.E, wp.N - LAKE_CENTRE.N) * 180 / Math.PI;
        windDelta = 0.6 * windStrength * Math.cos((bc - downwind) * Math.PI / 180);
      }
      var score = structure + depthDelta + (lightDelta || 0) + (windDelta || 0);
      cands.push({ x: p.x, y: p.y, depth: d, dist: dist, bearing: bearing, slope: slope, deeper: deeper, score: score, outside: outside, depthDelta: depthDelta, lightDelta: lightDelta, windDelta: windDelta, kind: slope >= 0.03 ? "edge" : "shelf" });
    }
    cands.sort(function (a, c) { return c.score - a.score; });
    var sep = opts.sep || range / 2, max = opts.max || 4, picked = [];
    for (var i = 0; i < cands.length && picked.length < max; i++) {
      var c = cands[i];
      if (picked.every(function (q) { return Math.hypot(q.x - c.x, q.y - c.y) >= sep; })) picked.push(c);
    }
    var suggestions = picked.map(function (c, i) {
      var pos2 = [];
      if (c.outside === 0) pos2.push(f1(c.depth) + " m ligger i det sannolika intervallet " + f1(b.min) + "–" + f1(b.max) + " m" + (b.shift !== 0 ? " (" + (b.shift > 0 ? "flyttat djupare" : "flyttat grundare") + " av vattentemperaturen)" : "") + ".");
      if (c.lightDelta != null && c.lightDelta > 0.05) pos2.push(LIGHT_LABEL[light] + ": " + (lowLight ? "det grundare" : "det djupare") + " i intervallet gynnas.");
      if (c.windDelta != null && c.windDelta > 0.05) pos2.push("Ligger på lä-sidan där vinden kan driva föda mot stranden (hypotes).");
      return { id: "fa" + i + "_" + Math.round(c.x) + "_" + Math.round(c.y), rank: i + 1, x: c.x, y: c.y, depth: c.depth, dist: c.dist, bearing: c.bearing, kind: c.kind, score: Math.round(c.score * 100) / 100,
        confidence: "low", fly: prof.fly, method: prof.method, reason: pos2.join(" ") + " Botten är uppskattad, inte mätt.", species: species };
    });
    return { suggestions: suggestions, band: b, light: light, lightLabel: light ? LIGHT_LABEL[light] : null, ctx: ctx, species: species,
      inputs: { water: ctx.waterC, wind: ctx.windMs } };
  }

  /* Uppskattad botten för påhittade sjöar: rutnätet av celler vars bildpunkt ligger i vattenmasken, djupare ju längre ut. Inte mätt. */
  function makeBed(st) {
    var n = 80, cell = 2.5, half = 100, dm = new Array(n * n), th = Math.PI / 180, S = Math.sin(th), C = Math.cos(th), eye = st.eye || 1.7, cy = st.camCy || 463.2, seed = st.seed || 3;
    function noise(x, y) { var v = Math.sin(x * 0.19 + seed) * Math.cos(y * 0.13 - seed) + 0.6 * Math.sin(x * 0.07 + y * 0.11 + seed * 2); return v / 1.6; }
    function inPoly(u, v, poly) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) if (((poly[i][1] > v) !== (poly[j][1] > v)) && (u < (poly[j][0] - poly[i][0]) * (v - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0])) c = !c; return c; }
    for (var iy = 0; iy < n; iy++) for (var ix = 0; ix < n; ix++) {
      var lx = -half + (ix + 0.5) * cell, ly = -half + (iy + 0.5) * cell, v = -1;
      if (ly > 2.5) { var fw = ly * C + eye * S; if (fw > 0.3) { var dn = -ly * S + eye * C, u = 960 + 1600 * lx / fw, vv = cy + 1600 * dn / fw; if (inPoly(u, vv, st.maskPoly)) { var base = Math.min(9, 0.6 + 0.2 * Math.max(0, ly - 3)); v = Math.max(2, Math.round(10 * Math.max(0.3, base * (1 + 0.35 * noise(lx, ly)) + 0.4 * noise(lx * 1.7, ly * 1.7)))); } } }
      dm[iy * n + ix] = v;
    }
    return { half: half, cell: cell, n: n, dm: dm, dmax: 9, shoreSlope: 0.2 };
  }
  window.FishAI = { makeBed: makeBed, SPECIES: Object.keys(PROFILES), PROFILES: PROFILES, suggest: suggest, band: band, depthAt: depthAt, cellXY: cellXY, f1: f1 };
})();
