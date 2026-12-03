// Steg 2: hittar bilder som är kopior av en grannbild (föregående bild på gatan eller en annan riktning på samma punkt).
// Sådana bilder visar inte sin egen plats, så man går 25 m på kartan men ser samma sak. De tas bort ur världen (world.mjs)
// och görs om senare. Mått: skillnadshash 33x18 mellan bilderna; under GRANS räknas som kopia. Av ett par tas den bort som
// liknar sin egen referens (3D-staden) minst.
//   IMG=<mapp med *_m.jpg> REF=<mapp med referenser *.png> node copies.mjs   -> copies.json
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const IMG = process.env.IMG || path.resolve(here, '../../../klockan13/img/inner'), REF = process.env.REF || 'D:/Develop/Mauritz/_k13gen/ref-inner';
const MAGICK = process.env.MAGICK || 'D:/Develop/Mauritz/_tools/imagemagick/magick.exe', GRANS = +(process.env.GRANS || 100);
const plan = JSON.parse(fs.readFileSync(path.join(here, 'plan.json'), 'utf8'));
const W = 33, H = 18, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'k13c-'));
const thumb = f => { const o = path.join(tmp, path.basename(f) + '.raw'); execFileSync(MAGICK, [f, '-crop', '92%x92%+0+0', '-resize', `${W}x${H}!`, '-colorspace', 'gray', '-depth', '8', 'gray:' + o]); return fs.readFileSync(o); };
const dh = p => { const b = []; for (let y = 0; y < H; y++) for (let x = 0; x < W - 1; x++) b.push(p[y * W + x] < p[y * W + x + 1]); return b; };
const hd = (a, b) => a.reduce((s, v, i) => s + (v !== b[i]), 0);
function edges(p) { const e = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) e.push(Math.hypot(p[y * W + x + 1] - p[y * W + x - 1], p[(y + 1) * W + x] - p[(y - 1) * W + x]));
  const m = e.reduce((a, b) => a + b) / e.length, s = Math.sqrt(e.reduce((a, b) => a + (b - m) ** 2, 0) / e.length) || 1; return e.map(v => (v - m) / s); }
const corr = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0) / a.length;
const G = {}, R = {};
for (const v of plan.views) { const f = path.join(IMG, v.id + '_m.jpg'); if (!fs.existsSync(f)) continue; G[v.id] = thumb(f); const r = path.join(REF, v.id + '.png'); if (fs.existsSync(r)) R[v.id] = thumb(r); }
const own = id => R[id] ? corr(edges(G[id]), edges(R[id])) : 0;
const pairs = [];
for (const v of plan.views) { if (!G[v.id]) continue;
  const nb = [v.prev, ...plan.views.filter(o => o.at === v.at && o.id !== v.id).map(o => o.id)].filter(x => x && G[x]);
  for (const o of nb) if (o > v.id || o === v.prev) pairs.push({ a: v.id, b: o, d: hd(dh(G[v.id]), dh(G[o])) }); }
pairs.sort((x, y) => x.d - y.d);
const drop = {};
for (const p of pairs) { if (p.d >= GRANS || drop[p.a] || drop[p.b]) continue; const k = own(p.a) < own(p.b) ? p.a : p.b; drop[k] = { like: k === p.a ? p.b : p.a, d: p.d }; }
fs.writeFileSync(path.join(here, 'copies.json'), JSON.stringify(drop, null, 1));
fs.rmSync(tmp, { recursive: true, force: true });
console.log('bilder', Object.keys(G).length, '| kopior (under', GRANS + ')', Object.keys(drop).length, '-> copies.json');
