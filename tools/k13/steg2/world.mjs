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
// copies.json (copies.mjs): bilder som bara är kopior av en grannbild visar inte sin plats och hoppas över tills de är omgjorda
const CP = path.join(here, 'copies.json'), copies = fs.existsSync(CP) ? JSON.parse(fs.readFileSync(CP, 'utf8')) : {};
const ok = id => !!S.done[id] && !copies[id];
const views = plan.views.filter(v => ok(v.id));
const at = {}; for (const v of views) (at[v.at] = at[v.at] || []).push(v);
const fwd = v => { const a = v.yaw * Math.PI / 180; return [-Math.sin(a), -Math.cos(a)]; };
const ang = (a, b) => { const d = Math.abs(((b.yaw - a.yaw) % 360 + 540) % 360 - 180); return d; };
const right = (a, b) => { const f = fwd(a), g = fwd(b); return f[0] * g[1] - f[1] * g[0] > 0; }; // samma konvention som plan.mjs (z nedåt)
const net = JSON.parse(fs.readFileSync(path.join(here, 'net-inner.json'), 'utf8'));
const story = JSON.parse(fs.readFileSync(path.resolve(here, '../../../klockan13/world.json'), 'utf8'));
const clean = s => s && !/tillf.llig|^Rondell$/i.test(s);
// namnet på gatan man går längs: det namn som både punkten och nästa punkt har, annars punktens första
const title = v => { const a = (net.nodes[v.at]?.names || v.names).filter(clean), b = (net.nodes[v.to]?.names || []).filter(clean);
  return a.find(n => b.includes(n)) || b[0] || a[0] || (v.bridge ? 'Bron' : 'Innerstaden'); };
const zone = v => v.bridge ? 'alv' : v.names.some(n => /Torget/.test(n)) ? 'torg' : 'gata';

const nodes = {}, edges = [];
let dead = 0;
for (const v of views) {
  const ex = [];
  // framåt: planens vy vid nästa punkt; saknas den (ingen bild eller kopia), den klara vyn där som fortsätter rakast;
  // finns ingen alls, vidare längs gatan (högst fyra punkter) så att steget ändå går framåt på kartan
  let ahead = null;
  for (let cur = v, h = 0; cur && h < 4 && !ahead; h++) {
    if (ok(cur.ahead)) { ahead = cur.ahead; break; }
    let best = null, ba = 60;
    for (const o of at[cur.to] || []) { if (o.to === cur.at) continue; const a = ang(cur, o); if (a < ba) { ba = a; best = o; } }
    if (best) { ahead = best.id; break; }
    cur = V[cur.ahead];
  }
  // fortfarande ingen väg: närmaste klara vy framför dig (inom 80 m, högst 50 grader åt sidan) som tittar ungefär samma håll,
  // så att man aldrig står i en återvändsgränd där bara "Vänd om" finns
  for (const [R, SIDE, YAW] of [[80, 50, 70], [130, 80, 110]]) { if (ahead) break;
    const f = fwd(v); let best = null, bd = R;
    for (const o of views) { if (o.at === v.at) continue; const dx = o.x - v.x, dz = o.z - v.z, d = Math.hypot(dx, dz); if (d < 8 || d > bd) continue;
      const side = Math.abs(Math.atan2(f[0] * dz - f[1] * dx, f[0] * dx + f[1] * dz) * 180 / Math.PI); if (side > SIDE || ang(v, o) > YAW) continue; bd = d; best = o; }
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
  // saknas bilden bakåt på samma punkt: vänd om till närmaste vy bakom dig som tittar åt andra hållet (högst 60 m bort),
  // så att man alltid kan gå åt båda hållen
  if (!pick.back) { const f = fwd(v); let best = null, bd = 60;
    for (const o of views) { if (o.at === v.at || ang(v, o) < 135) continue; const dx = o.x - v.x, dz = o.z - v.z, d = Math.hypot(dx, dz); if (d > bd) continue;
      if (d > 3 && f[0] * dx + f[1] * dz > 0) continue; bd = d; best = o; }
    if (best) { ex.push({ to: best.id, rel: 'back', flip: 1 }); edges.push([v.id, best.id]); } }
  for (const rel of ['left', 'right', 'back']) if (pick[rel]) ex.push({ to: pick[rel].id, rel });
  nodes[v.id] = { id: v.id, title: title(v), zone: zone(v), img: 'inner/' + v.id, cam: { x: v.x, y: 0, z: v.z, yaw: v.yaw, pitch: plan.pitch }, exits: ex };
}
// Finns ingen bild åt andra hållet alls (gatan är bara gjord åt ett håll än): backa till förra bilden längs gatan (rev),
// så att man alltid kan gå åt båda hållen. Spelet visar det som "Tillbaka" med en rörelse bakåt.
for (const id in nodes) {
  const n = nodes[id]; if (n.exits.some(e => e.rel === 'back')) continue;
  let best = null, bd = 1e9;
  for (const strict of [true, false]) { if (best) break; // först den som går rakt hit, annars den du kom ifrån på annat sätt
    for (const pid in nodes) { const p = nodes[pid]; if (pid === id || !p.exits.some(e => e.to === id && (!strict || !e.rel))) continue;
      const d = Math.hypot(p.cam.x - n.cam.x, p.cam.z - n.cam.z); if (d < bd) { bd = d; best = pid; } } }
  if (best) { n.exits.push({ to: best, rel: 'back', rev: 1 }); edges.push([id, best]); }
}
// Berättelsens platser (world.json: torget, Rådhuset, Domkyrkan, älven, Sandgrund …) läggs in oförändrade, med sina bilder,
// händelsebilder, stigar och utgångar. Varje plats utomhus kopplas till närmaste gångpunkt (högst 45 m): därifrån kan man
// svänga ut på gatorna, och från gatorna vid den punkten kan man svänga in till platsen. Sådana utgångar har turn: markören
// står som vid en vändning på stället. Spelet startar på Stora Torget, som vanliga spelet.
const relOf = (from, to) => { const a = ang(from, to); return a < 45 ? 'ahead' : a > 135 ? 'back' : right(from, to) ? 'right' : 'left'; };
let links = 0;
for (const n of Object.values(story.nodes)) {
  nodes[n.id] = JSON.parse(JSON.stringify(n));
  for (const e of n.exits) edges.push([n.id, e.to]);
}
for (const n of Object.values(story.nodes)) {
  if (n.cam.x > 1000 || n.zone === 'mall' || n.zone === 'ol') continue;
  const s = { x: n.cam.x, z: n.cam.z, yaw: n.cam.yaw };
  let best = null, bd = 45;
  for (const p in at) { const v = at[p][0], d = Math.hypot(v.x - s.x, v.z - s.z); if (d < bd) { bd = d; best = p; } }
  if (!best) continue;
  const pick = {};
  for (const v of at[best]) { // ut från platsen: en gata per riktning, närmast rak vinkel
    const rel = relOf(s, v), a = ang(s, v), score = Math.abs(a - ({ ahead: 0, back: 180 }[rel] ?? 90));
    if (!pick[rel] || score < pick[rel].score) pick[rel] = { id: v.id, score };
    // riktningen in mot platsen räknas på bäringen dit, inte på åt vilket håll platsens bild tittar
    const f = fwd(v), dx = s.x - v.x, dz = s.z - v.z, b = Math.atan2(f[0] * dz - f[1] * dx, f[0] * dx + f[1] * dz) * 180 / Math.PI;
    const relIn = Math.abs(b) < 45 ? 'ahead' : Math.abs(b) > 135 ? 'back' : b > 0 ? 'right' : 'left';
    nodes[v.id].exits.push({ to: n.id, rel: relIn, turn: 1 }); edges.push([v.id, n.id]); links++; // in till platsen
  }
  for (const rel in pick) { nodes[n.id].exits.push({ to: pick[rel].id, rel, turn: 1 }); edges.push([n.id, pick[rel].id]); }
}
const start = 'torget';
// gatukartan till vägvisaren: varje gatstump i gångnätet med sitt gatunamn (det namn båda ändarna har)
const names = [], ni = s => { let i = names.indexOf(s); if (i < 0) { i = names.length; names.push(s); } return i; };
const streets = net.edges.map(([a, b]) => { const A = net.nodes[a], B = net.nodes[b], nm = (A.names || []).filter(clean).find(n => (B.names || []).includes(n));
  return [Math.round(A.x), Math.round(A.z), Math.round(B.x), Math.round(B.z), nm ? ni(nm) : -1, A.bridge && B.bridge ? 1 : 0]; });
fs.writeFileSync(out, JSON.stringify({ start, nodes, edges, map: { names, streets } }));
console.log('berättelsens platser', Object.keys(story.nodes).length, '| kopplingar in från gatorna', links);
const noTurn = Object.values(nodes).filter(n => !n.exits.some(e => e.rel)).length;
console.log('platser', views.length, 'av', plan.views.length, '| start', start, '| utan framåt', dead, '| utan vändning', noTurn, '| ->', path.relative(process.cwd(), out));
