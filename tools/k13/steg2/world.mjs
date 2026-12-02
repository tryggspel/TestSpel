// Steg 2: bygger klockan13/world-inner.json för hela innerstadens gångnät ur plan.json och de klara bilderna (state.json).
// Varje punkt och riktning är en egen plats (img inner/<vy-id>). Framåt går till vyn på nästa punkt som fortsätter rakast
// (planens val om den är klar, annars närmaste klara inom 60 grader). Vänster/höger/bakåt vänder på stället bland klara vyer.
// Vyer utan bild tas inte med; kör om när fler bilder är klara.  node world.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const plan = JSON.parse(fs.readFileSync(path.join(here, 'plan.json'), 'utf8'));
const S = JSON.parse(fs.readFileSync(path.join(here, 'state.json'), 'utf8'));
const out = path.resolve(here, '../../../klockan13/world-inner.json');
const V = Object.fromEntries(plan.views.map(v => [v.id, v]));
const ok = id => !!S.done[id];
const views = plan.views.filter(v => ok(v.id));
const at = {}; for (const v of views) (at[v.at] = at[v.at] || []).push(v);
const fwd = v => { const a = v.yaw * Math.PI / 180; return [-Math.sin(a), -Math.cos(a)]; };
const ang = (a, b) => { const d = Math.abs(((b.yaw - a.yaw) % 360 + 540) % 360 - 180); return d; };
const right = (a, b) => { const f = fwd(a), g = fwd(b); return f[0] * g[1] - f[1] * g[0] > 0; }; // samma konvention som plan.mjs (z nedåt)
const clean = s => s && !/tillf.llig|^Rondell$/i.test(s);
const title = v => (v.names.filter(clean)[0]) || (v.bridge ? 'Bron' : 'Innerstaden');
const zone = v => v.bridge ? 'alv' : v.names.some(n => /Torget/.test(n)) ? 'torg' : 'gata';

const nodes = {}, edges = [];
let dead = 0;
for (const v of views) {
  const ex = [];
  let ahead = ok(v.ahead) ? v.ahead : null;
  if (!ahead) { // planens framåtvy saknar bild: ta den klara vyn vid nästa punkt som fortsätter rakast
    let best = null, ba = 60;
    for (const o of at[v.to] || []) { if (o.to === v.at) continue; const a = ang(v, o); if (a < ba) { ba = a; best = o; } }
    ahead = best && best.id;
  }
  if (ahead) { ex.push({ to: ahead }); edges.push([v.id, ahead]); } else dead++;
  // vändningar på samma punkt: bakåt (>115 grader), annars vänster/höger närmast 90 grader
  const pick = {};
  for (const o of at[v.at]) {
    if (o.id === v.id) continue;
    const a = ang(v, o);
    const rel = a > 115 ? 'back' : a >= 30 ? (right(v, o) ? 'right' : 'left') : null;
    if (!rel) continue;
    const score = Math.abs(a - (rel === 'back' ? 180 : 90));
    if (!pick[rel] || score < pick[rel].score) pick[rel] = { id: o.id, score };
  }
  for (const rel of ['left', 'right', 'back']) if (pick[rel]) ex.push({ to: pick[rel].id, rel });
  nodes[v.id] = { id: v.id, title: title(v), zone: zone(v), img: 'inner/' + v.id, cam: { x: v.x, y: 0, z: v.z, yaw: v.yaw, pitch: plan.pitch }, exits: ex };
}
// start: vyn närmast Stora Torget (25, 15) som tittar norrut mot Kungsgatan
const start = views.filter(v => nodes[v.id].exits.length >= 3).reduce((b, v) => {
  const s = Math.hypot(v.x - 25, v.z - 15) + Math.abs(((v.yaw + 540) % 360) - 180) * 0.2;
  return !b || s < b.s ? { id: v.id, s } : b;
}, null).id;
fs.writeFileSync(out, JSON.stringify({ start, nodes, edges }));
const noTurn = Object.values(nodes).filter(n => !n.exits.some(e => e.rel)).length;
console.log('platser', views.length, 'av', plan.views.length, '| start', start, '| utan framåt', dead, '| utan vändning', noTurn, '| ->', path.relative(process.cwd(), out));
