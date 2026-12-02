// Steg 2: gångnät ur OSM (Node-version av tools/k13/scripts/net_u.py, bara innerstaden).
// node net.mjs [avstånd=25] [ut=net-inner.json]
// Gator (primary..pedestrian, namngivna gångvägar) klipps till innerstadens låda, delas vid korsningar och får
// jämnt fördelade punkter. Punkter närmare än halva avståndet slås ihop. Största sammanhängande delen behålls.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const R = path.resolve(here, '../../../playcanvas-karlstad-2.11/data');
const O = [59.380767, 13.50295], c = Math.cos(O[0] * Math.PI / 180);
const P = g => [(g.lon - O[1]) * 111320 * c, -(g.lat - O[0]) * 110540];
const SP = +(process.argv[2] || 25), OUT = process.argv[3] || path.join(here, 'net-inner.json');
const MAIN = new Set(['primary', 'secondary', 'tertiary', 'residential', 'living_street', 'pedestrian']);
const SOFT = new Set(['footway', 'cycleway', 'path']);
const keep = t => MAIN.has(t.highway) || (SOFT.has(t.highway) && !!t.name);
const BOX = [-360, 620, -880, 320]; // x0,x1,z0,z1 (innerstaden, samma som net_u.py)
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const lines = [];
for (const e of JSON.parse(fs.readFileSync(path.join(R, 'osm-roads.json'), 'utf8')).elements) {
  const t = e.tags || {};
  if (!keep(t) || t.access === 'private' || t.service || !e.geometry) continue;
  let cur = [];
  for (const g of e.geometry) {
    const p = P(g);
    if (p[0] >= BOX[0] && p[0] <= BOX[1] && p[1] >= BOX[2] && p[1] <= BOX[3]) cur.push(p);
    else { if (cur.length > 1) lines.push({ pts: cur, t }); cur = []; }
  }
  if (cur.length > 1) lines.push({ pts: cur, t });
}
const key = p => Math.round(p[0] / 1.5) + ',' + Math.round(p[1] / 1.5);
const cnt = new Map();
for (const { pts } of lines) pts.forEach((p, i) => cnt.set(key(p), (cnt.get(key(p)) || 0) + (i === 0 || i === pts.length - 1 ? 2 : 1)));
const chains = [];
for (const { pts, t } of lines) {
  let cur = [pts[0]];
  for (let i = 1; i < pts.length; i++) { cur.push(pts[i]); if (cnt.get(key(pts[i])) > 1 || i === pts.length - 1) { chains.push({ pts: cur, t }); cur = [pts[i]]; } }
}
const nodes = new Map(), edges = new Set();
const nid = p => { const k = key(p); if (!nodes.has(k)) nodes.set(k, { x: p[0], z: p[1], tags: [] }); return k; };
let mid = 0;
for (const { pts, t } of chains) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + dist(pts[i - 1], pts[i]));
  const n = Math.max(1, Math.round(L.at(-1) / SP)), ks = [nid(pts[0])];
  for (let j = 1; j < n; j++) {
    const s = L.at(-1) * j / n; let i = 1; while (L[i] < s) i++;
    const f = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
    const k = 'm' + (mid++); nodes.set(k, { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, z: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f, tags: [] }); ks.push(k);
  }
  ks.push(nid(pts.at(-1)));
  for (const k of ks) nodes.get(k).tags.push(t);
  for (let i = 1; i < ks.length; i++) if (ks[i] !== ks[i - 1]) edges.add([ks[i - 1], ks[i]].sort().join('|'));
}
// slå ihop punkter närmare än halva avståndet
const par = new Map([...nodes.keys()].map(k => [k, k]));
const F = k => { while (par.get(k) !== k) { par.set(k, par.get(par.get(k))); k = par.get(k); } return k; };
const grid = new Map(), gk = (x, z) => Math.floor(x / SP) + ',' + Math.floor(z / SP);
for (const [k, n] of nodes) { const g = gk(n.x, n.z); if (!grid.has(g)) grid.set(g, []); grid.get(g).push(k); }
for (const [k, n] of nodes) {
  const gx = Math.floor(n.x / SP), gz = Math.floor(n.z / SP);
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (const o of grid.get((gx + dx) + ',' + (gz + dz)) || [])
    if (o !== k && dist([n.x, n.z], [nodes.get(o).x, nodes.get(o).z]) < SP * 0.5) par.set(F(o), F(k));
}
const groups = new Map();
for (const k of nodes.keys()) { const r = F(k); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(k); }
const N = new Map();
for (const [r, g] of groups) {
  const x = g.reduce((s, k) => s + nodes.get(k).x, 0) / g.length, z = g.reduce((s, k) => s + nodes.get(k).z, 0) / g.length;
  N.set(r, { x, z, tags: g.flatMap(k => nodes.get(k).tags) });
}
const E2 = new Set();
for (const e of edges) { const [u, v] = e.split('|'), a = F(u), b = F(v); if (a !== b) E2.add([a, b].sort().join('|')); }
// största sammanhängande delen
const adj = new Map([...N.keys()].map(k => [k, new Set()]));
for (const e of E2) { const [a, b] = e.split('|'); adj.get(a).add(b); adj.get(b).add(a); }
const comp = new Map(); let cid = 0;
for (const k of N.keys()) { if (comp.has(k)) continue; const st = [k]; comp.set(k, cid); while (st.length) { const u = st.pop(); for (const v of adj.get(u)) if (!comp.has(v)) { comp.set(v, cid); st.push(v); } } cid++; }
const sizes = new Map(); for (const v of comp.values()) sizes.set(v, (sizes.get(v) || 0) + 1);
const big = [...sizes].sort((a, b) => b[1] - a[1])[0][0];
// numrera om: korta id n0, n1, ...
const keepK = [...N.keys()].filter(k => comp.get(k) === big), idx = new Map(keepK.map((k, i) => [k, 'n' + i]));
const outNodes = {};
for (const k of keepK) {
  const n = N.get(k);
  outNodes[idx.get(k)] = { x: Math.round(n.x * 10) / 10, z: Math.round(n.z * 10) / 10, names: [...new Set(n.tags.map(t => t.name).filter(Boolean))].sort(), hw: [...new Set(n.tags.map(t => t.highway))].sort(), bridge: n.tags.some(t => t.bridge) };
}
const outEdges = [...E2].map(e => e.split('|')).filter(([a, b]) => idx.has(a) && idx.has(b)).map(([a, b]) => [idx.get(a), idx.get(b)]);
fs.writeFileSync(OUT, JSON.stringify({ spacing: SP, nodes: outNodes, edges: outEdges }));
const deg = {}; for (const [a, b] of outEdges) { deg[a] = (deg[a] || 0) + 1; deg[b] = (deg[b] || 0) + 1; }
const views = Object.values(deg).reduce((s, d) => s + d, 0);
const lens = outEdges.map(([a, b]) => dist([outNodes[a].x, outNodes[a].z], [outNodes[b].x, outNodes[b].z]));
console.log('punkter', keepK.length, 'av', N.size, '| kanter', outEdges.length, '| delar', sizes.size, '| vyer (en per riktning)', views);
console.log('kantlängd min/median/max', Math.min(...lens).toFixed(1), lens.sort((a, b) => a - b)[lens.length >> 1].toFixed(1), Math.max(...lens).toFixed(1));
