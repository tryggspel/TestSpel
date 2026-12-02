// Provstycke steg 2: bygger klockan13/world-steg2.json ur plan.json.
// Varje punkt och riktning är en egen plats. W/framåt går till nästa punkt i samma riktning, A/D vänder på stället, bakåt vänder om.
// Vändningar har uttalad riktning (rel), eftersom platserna står på samma ställe och inte kan räknas fram ur kameraprojektionen.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const plan = JSON.parse(fs.readFileSync(path.join(here, 'plan.json'), 'utf8'));
const out = path.resolve(here, '../../../klockan13/world-steg2.json');
const N = {};
for (const n of plan.nodes) N[n.id] = n;
const id = (i, k) => `s2_${String(i).padStart(2, '0')}_${k}`;
const last = plan.points.length - 1, CORNER = 2;
const has = (i, k) => !!N[id(i, k)];
const TITLE = i => i === 0 ? 'Stora Torget' : i < CORNER ? 'Mot Kungsgatan' : i === CORNER ? 'Hörnet vid Kungsgatan' : i === last ? 'Stadshotellet' : 'Kungsgatan';
const ZONE = i => i < CORNER ? 'torg' : 'gata';

// Vänster/höger räknas ur kamerans högervektor r = (cos yaw, -sin yaw) i x/z.
function side(from, to) {
  const ps = from.yaw * Math.PI / 180, rx = Math.cos(ps), rz = -Math.sin(ps);
  const tp = to.yaw * Math.PI / 180, fx = -Math.sin(tp), fz = -Math.cos(tp);
  const ownF = [-Math.sin(ps), -Math.cos(ps)];
  if (fx * ownF[0] + fz * ownF[1] < -0.7) return 'back';
  return fx * rx + fz * rz > 0 ? 'right' : 'left';
}
const nodes = {}, edges = [];
for (const n of plan.nodes) {
  const ex = [];
  const ahead = (() => {
    if (n.key === 'f') return n.i === CORNER ? null : n.i === last ? null : (n.i + 1 === CORNER ? id(CORNER, 'f') : id(n.i + 1, 'f'));
    if (n.key === 'w') return id(CORNER + 1, 'f');
    if (n.key === 'r') return n.i === 0 ? null : n.i === CORNER + 1 ? id(CORNER, 'e') : id(n.i - 1, 'r');
    return null; // e (österut, utanför provet) och h (hotellets fasad)
  })();
  if (ahead) ex.push({ to: ahead });
  // vändningar på samma punkt
  for (const o of plan.nodes) if (o.i === n.i && o.id !== n.id) ex.push({ to: o.id, rel: side(n, o) });
  nodes[n.id] = { id: n.id, title: TITLE(n.i), zone: ZONE(n.i), img: n.id, cam: { x: n.x, y: 0, z: n.z, yaw: n.yaw, pitch: plan.pitch }, exits: ex };
  if (ahead) edges.push([n.id, ahead]);
}
// Två vändningar åt samma håll (t.ex. två till vänster vid hörnet): behåll den som ligger närmast 90 grader.
for (const n of Object.values(nodes)) {
  const by = {};
  for (const e of n.exits.filter(e => e.rel)) {
    const d = Math.abs(((N[e.to].yaw - n.cam.yaw + 540) % 360) - 180);
    const want = e.rel === 'back' ? 180 : 90, score = Math.abs(d - want);
    if (!by[e.rel] || score < by[e.rel].score) by[e.rel] = { e, score };
  }
  n.exits = n.exits.filter(e => !e.rel || by[e.rel].e === e);
}
fs.writeFileSync(out, JSON.stringify({ start: id(0, 'f'), nodes, edges }));
for (const n of Object.values(nodes)) console.log(n.id, n.exits.map(e => (e.rel || 'ahead') + '>' + e.to).join('  '));
