// Steg 2: vyer, utgångar och kedjor ur gångnätet.
// En vy per punkt och riktning mot en granne (id v<punkt>_<granne>, aldrig '_b' i slutet).
// Framåt: till grannens vy som fortsätter rakast i samma riktning. Vändningar: närmaste vy åt vänster/höger, bakåt = motsatt.
// prev: den vy man kommer rakt ifrån (används som andra referensbild så att gatan hänger ihop).
// node plan.mjs [net=net-inner.json]  -> views.json (för refs-local.mjs) och plan.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const NET = JSON.parse(fs.readFileSync(path.join(here, process.argv[2] || 'net-inner.json'), 'utf8'));
const N = NET.nodes, LOOK = 30, PITCH = 3;
const adj = {}; for (const k in N) adj[k] = [];
for (const [a, b] of NET.edges) { adj[a].push(b); adj[b].push(a); }
const r1 = v => Math.round(v * 10) / 10;
const dirOf = (a, b) => { const dx = N[b].x - N[a].x, dz = N[b].z - N[a].z, L = Math.hypot(dx, dz); return [dx / L, dz / L]; };
const yawOf = d => r1(Math.atan2(-d[0], -d[1]) * 180 / Math.PI);
const ang = (d1, d2) => Math.acos(Math.max(-1, Math.min(1, d1[0] * d2[0] + d1[1] * d2[1]))) * 180 / Math.PI;
const cross = (d1, d2) => d1[0] * d2[1] - d1[1] * d2[0]; // >0: d2 åt höger om d1 (z nedåt i kartan)
const vid = (a, b) => `v${a.slice(1)}_${b.slice(1)}`;

const V = {};
for (const a in N) for (const b of adj[a]) {
  const d = dirOf(a, b);
  V[vid(a, b)] = { id: vid(a, b), at: a, to: b, x: N[a].x, z: N[a].z, d, yaw: yawOf(d), names: [...new Set([...N[a].names, ...N[b].names])], bridge: N[a].bridge && N[b].bridge };
}
// framåt
for (const v of Object.values(V)) {
  const m = v.to, cand = adj[m].filter(q => q !== v.at);
  let best = null, ba = 999;
  for (const q of cand) { const a = ang(v.d, dirOf(m, q)); if (a < ba) { ba = a; best = q; } }
  if (best) { v.ahead = vid(m, best); v.straight = ba < 50; }
  else { v.ahead = vid(m, v.at); v.straight = false; } // återvändsgränd: vänd om
}
// vändningar på samma punkt
for (const v of Object.values(V)) {
  v.turns = {};
  const others = adj[v.at].filter(q => q !== v.to).map(q => V[vid(v.at, q)]);
  let back = null, left = null, right = null;
  for (const o of others) {
    const a = ang(v.d, o.d), c = cross(v.d, o.d);
    if (a > 115 && (!back || a > ang(v.d, back.d))) back = o;
    else if (a >= 30) { const s = Math.abs(a - 90); if (c > 0) { if (!right || s < Math.abs(ang(v.d, right.d) - 90)) right = o; } else { if (!left || s < Math.abs(ang(v.d, left.d) - 90)) left = o; } }
  }
  if (back) v.turns.back = back.id; if (left) v.turns.left = left.id; if (right) v.turns.right = right.id;
}
// prev: vyn man kommer rakt ifrån (bästa kandidat om flera)
for (const v of Object.values(V)) if (v.straight) { const t = V[v.ahead]; if (!t.prev || ang(V[t.prev].d, t.d) > ang(v.d, t.d)) t.prev = v.id; }
const views = Object.values(V).map(v => [v.id, r1(v.x), r1(v.z), r1(v.x + v.d[0] * LOOK), r1(v.z + v.d[1] * LOOK), PITCH, 0]);
fs.writeFileSync(path.join(here, 'views.json'), JSON.stringify(views));
fs.writeFileSync(path.join(here, 'plan.json'), JSON.stringify({ look: LOOK, pitch: PITCH, views: Object.values(V).map(({ d, ...v }) => v) }));
const vs = Object.values(V);
console.log('vyer', vs.length, '| med prev', vs.filter(v => v.prev).length, '| rötter', vs.filter(v => !v.prev).length, '| rakt fram', vs.filter(v => v.straight).length);
console.log('vändningar: vänster', vs.filter(v => v.turns.left).length, 'höger', vs.filter(v => v.turns.right).length, 'bakåt', vs.filter(v => v.turns.back).length);
