/* Klockan 13: det som Sutherlands fiske behöver runt omkring sig. Fiskets egna filer (game.js, fight.js, flybox.js, gear.js, fishai.js, sound.js)
   är kopior med två ändringar i game.js: linan under drivningen lyfter nu mot stavtoppen (den lyfte vid flugan), och staven har en ljusare kärna så att den syns mot nattvattnet. Här finns plåten (älven framför Stadshotellet), ståndplatsen med vattenmask och kamera, och den del av världen som fisket frågar efter. */
(function () {
  "use strict";
  var IMG_W = 1920, IMG_H = 1080, stage = document.getElementById("stage"), viewer = document.getElementById("viewer");
  stage.style.width = IMG_W + "px"; stage.style.height = IMG_H + "px";
  var view = { s: 1, tx: 0, ty: 0, flip: false };
  function vw() { return window.innerWidth; } function vh() { return window.innerHeight; }
  function coverScale() { return Math.max(vw() / IMG_W, vh() / IMG_H); }
  function clamp() { var min = coverScale(); view.s = Math.min(Math.max(view.s, min), min * 2.2); var w = IMG_W * view.s, h = IMG_H * view.s; view.tx = Math.min(0, Math.max(vw() - w, view.tx)); view.ty = Math.min(0, Math.max(vh() - h, view.ty)); }
  function apply() { clamp(); stage.style.transform = "translate3d(" + view.tx + "px," + view.ty + "px,0) scale(" + view.s + ")"; }
  function fit() { view.s = coverScale(); view.tx = (vw() - IMG_W * view.s) / 2; view.ty = (vh() - IMG_H * view.s) * 0.35; apply(); }
  var PLATE = window.PLATE = { view: view, hooks: {}, fit: fit, apply: apply, coverScale: coverScale, metrics: { casts: 0, fights: 0 }, getNode: function () { return "fish"; } };
  window.addEventListener("resize", fit);

  /* ståndplatsen: kajkanten vid Klarälven, mitt emot Stadshotellet. Öppet vatten hela vägen fram till fötterna; isen ligger längre ut, och ekan och flaken räknas som land. */
  var STANCE = { eye: 1.6, camCy: 468, bearing: 90, snags: [],
    maskPoly: [[0, 860], [160, 835], [330, 805], [460, 790], [455, 735], [640, 705], [800, 690], [1140, 645], [1500, 650], [1920, 660], [1920, 1080], [0, 1080]],
    rocks: [[[798, 598], [1140, 598], [1122, 670], [818, 670]], [[90, 968], [500, 962], [505, 1014], [90, 1016]]] };
  var SPOT = { id: 913, name: "Klarälven", species: "Öring", mix: [["Öring", 0.7], ["Gädda", 0.3]], bug: "midge",
    climate: "December, strax efter midnatt: minus sex grader, vattnet en grad, vindstilla" };
  function rasterPoly(poly, w, h) { var a = new Uint8Array(w * h), bw = 1920 / w, bh = 1080 / h;
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) { var x = (c + 0.5) * bw, y = (r + 0.5) * bh, inside = false;
      for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) if (((poly[i][1] > y) !== (poly[j][1] > y)) && (x < (poly[j][0] - poly[i][0]) * (y - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0])) inside = !inside;
      a[r * w + c] = inside ? 1 : 0; } return a; }
  window.WORLD = { ready: true, data: null, pages: {}, onChange: [], openSpots: function () { return []; },
    current: function () { return { spot: SPOT, stance: STANCE, index: 0 }; },
    mask: function (st) { if (st._mask) return st._mask; var w = 240, h = 135, ma = rasterPoly(st.maskPoly, w, h); (st.rocks || []).forEach(function (rp) { var ra = rasterPoly(rp, w, h); for (var i = 0; i < ma.length; i++) if (ra[i]) ma[i] = 0; }); st._mask = { w: w, h: h, a: ma }; return st._mask; } };
  window.K13F = { STANCE: STANCE, SPOT: SPOT };
  viewer.addEventListener("pointerdown", function (e) { if (PLATE.hooks.down) PLATE.hooks.down(e); });
  viewer.addEventListener("pointermove", function (e) { if (PLATE.hooks.move) PLATE.hooks.move(e); });
  viewer.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  fit();
})();
